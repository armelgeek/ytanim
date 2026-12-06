// Narration of an « IMAGINE… » episode with the cloned ElevenLabs voice: one request per line, cached forever.
//
//   node scripts/uivoice.mjs im01 --estimate        characters (= credits), estimated duration, no API call
//   node scripts/uivoice.mjs im01                   generate the missing lines, then write src/uistory/voice/im01.json
//   node scripts/uivoice.mjs im01 --retake hook,vu  new take of these lines (costs their characters again)
//
// Cost: 1 credit per character with eleven_multilingual_v2. A line that did not change is never paid twice
// (cache key = voice + model + settings + text). The API key is injected by the environment's network proxy
// (header xi-api-key): it never appears in code, files or logs.
// The mp3 files stay in public/uistory/voice/ and are NOT committed (public repo, cloned voice).
import {build} from 'esbuild';
import {execFileSync} from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {ROOT} from './common.mjs';

const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith('--'));
const flag = (n) => {
  const i = args.indexOf(n);
  return i >= 0 ? args[i + 1] : undefined;
};
if (!id) {
  console.error('usage: node scripts/uivoice.mjs <episode> [--estimate] [--retake id,id]');
  process.exit(1);
}
const VOICE_ID = process.env.UI_VOICE_ID ?? 'SF5nKIb9Tiidndfm0RDs';
const MODEL = process.env.UI_VOICE_MODEL ?? 'eleven_multilingual_v2';
// playful narrator: a bit less stable = more expressive; speed 1.05 keeps the episode around 70 s
const SETTINGS = {stability: 0.38, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true, speed: 1.05};
const retake = new Set((flag('--retake') ?? '').split(',').filter(Boolean));

// ---- load the episode script (TypeScript) + timeline helpers through esbuild
const scriptFile = path.join(ROOT, 'src/uistory/episodes', `${id}.script.ts`);
if (!fs.existsSync(scriptFile)) {
  console.error(`missing ${path.relative(ROOT, scriptFile)}`);
  process.exit(1);
}
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'uivoice-'));
const entry = path.join(tmp, 'entry.ts');
fs.writeFileSync(entry, `export * from ${JSON.stringify(scriptFile)};\nexport {spokenText, tokenize, estimateDur, buildTimeline} from ${JSON.stringify(path.join(ROOT, 'src/uistory/timeline.ts'))};\n`);
await build({entryPoints: [entry], bundle: true, platform: 'node', format: 'esm', outfile: path.join(tmp, 'entry.mjs'), logLevel: 'error'});
const mod = await import(path.join(tmp, 'entry.mjs'));
const LINES = Object.values(mod).find((v) => Array.isArray(v) && v.length && v[0].say !== undefined);
const {spokenText, tokenize, estimateDur, buildTimeline} = mod;

const voiceDir = path.join(ROOT, 'public/uistory/voice');
fs.mkdirSync(voiceDir, {recursive: true});
const jsonFile = path.join(ROOT, 'src/uistory/voice', `${id}.json`);
const previous = fs.existsSync(jsonFile) ? JSON.parse(fs.readFileSync(jsonFile, 'utf8')) : {lines: {}};

const keyOf = (text, take = 0) => crypto.createHash('sha1').update(JSON.stringify({v: VOICE_ID, m: MODEL, s: SETTINGS, text, take})).digest('hex').slice(0, 16);

// ---- estimate only
const totalChars = LINES.reduce((n, l) => n + spokenText(l.say).length, 0);
if (args.includes('--estimate')) {
  for (const l of LINES) console.log(`${l.id.padEnd(10)} ${String(spokenText(l.say).length).padStart(4)} chars  ~${estimateDur(spokenText(l.say)).toFixed(1)} s`);
  const tl = buildTimeline(LINES, {lines: {}}, {start: 0.3, tail: 2.4});
  console.log(`\n${totalChars} characters = ${totalChars} credits for a full generation; estimated episode ${tl.dur.toFixed(1)} s`);
  process.exit(0);
}

// ---- generate
const tts = (text, outBase) => {
  const body = path.join(tmp, 'body.json');
  fs.writeFileSync(body, JSON.stringify({text, model_id: MODEL, language_code: 'fr', voice_settings: SETTINGS}));
  const out = path.join(tmp, 'out.json');
  const hdr = path.join(tmp, 'headers.txt');
  const code = execFileSync('curl', ['-s', '-o', out, '-D', hdr, '-w', '%{http_code}', '-X', 'POST', `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}/with-timestamps?output_format=mp3_44100_128`, '-H', 'xi-api-key: proxy-injected', '-H', 'Content-Type: application/json', '--data-binary', `@${body}`], {encoding: 'utf8'}).trim();
  const res = JSON.parse(fs.readFileSync(out, 'utf8'));
  if (code !== '200' || !res.audio_base64) {
    console.error(`ElevenLabs HTTP ${code}: ${JSON.stringify(res.detail ?? res).slice(0, 300)}`);
    process.exit(1);
  }
  fs.writeFileSync(`${outBase}.mp3`, Buffer.from(res.audio_base64, 'base64'));
  fs.writeFileSync(`${outBase}.json`, JSON.stringify(res.alignment));
  const billed = /character-cost:\s*(\d+)/i.exec(fs.readFileSync(hdr, 'utf8'))?.[1];
  return billed ? Number(billed) : text.length;
};

const duration = (file) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], {encoding: 'utf8'}).trim());

let spent = 0;
const lines = {};
for (const L of LINES) {
  const parts = L.say.split('|').map((s) => s.trim());
  const text = spokenText(L.say);
  const take = retake.has(L.id) ? (previous.lines[L.id]?.take ?? 0) + 1 : previous.lines[L.id]?.text === L.say ? previous.lines[L.id]?.take ?? 0 : 0;
  const key = keyOf(text, take);
  const base = path.join(voiceDir, key);
  if (!fs.existsSync(`${base}.mp3`) || !fs.existsSync(`${base}.json`)) {
    process.stdout.write(`${L.id.padEnd(10)} generating ${text.length} chars… `);
    const cost = tts(text, base);
    spent += cost;
    console.log(`ok (${cost} credits)`);
  } else console.log(`${L.id.padEnd(10)} cached`);
  const al = JSON.parse(fs.readFileSync(`${base}.json`, 'utf8'));
  const st = al.character_start_times_seconds;
  const en = al.character_end_times_seconds;
  const n = al.characters.length;
  if (al.characters.join('') !== text) console.warn(`  ! ${L.id}: alignment text differs from the script (mapped by position)`);
  const nonSpace = (i, dir) => {
    while (i >= 0 && i < n && /\s/.test(al.characters[i])) i += dir;
    return Math.min(n - 1, Math.max(0, i));
  };
  // part boundaries in the joined text
  const offs = [];
  let o = 0;
  for (const p of parts) {
    offs.push(o);
    o += p.length + 1;
  }
  const partOf = (i) => offs.filter((x) => x <= i).length - 1;
  const words = tokenize(text).map((w) => ({w: w.w, s: +st[nonSpace(w.a, 1)].toFixed(3), e: +en[nonSpace(w.b - 1, -1)].toFixed(3), p: partOf(w.a)}));
  const cuts = offs.slice(1).map((off) => {
    const lastEnd = en[nonSpace(off - 1, -1)];
    const nextStart = st[nonSpace(off, 1)];
    return +((lastEnd + nextStart) / 2).toFixed(3);
  });
  const dur = duration(`${base}.mp3`);
  lines[L.id] = {
    text: L.say,
    file: `uistory/voice/${key}.mp3`,
    t0: +Math.max(0, st[nonSpace(0, 1)] - 0.06).toFixed(3),
    t1: +Math.min(dur, en[nonSpace(n - 1, -1)] + 0.3).toFixed(3),
    words,
    cuts,
    chars: text.length,
    take,
  };
}
fs.writeFileSync(jsonFile, `${JSON.stringify({model: MODEL, settings: SETTINGS, lines}, null, 1)}\n`);
const tl = buildTimeline(LINES, {lines}, {start: 0.3, tail: 2.4});
console.log(`\n${path.relative(ROOT, jsonFile)} written. Episode: ${tl.dur.toFixed(1)} s. Credits spent now: ${spent} (script total ${totalChars}).`);
fs.rmSync(tmp, {recursive: true, force: true});
