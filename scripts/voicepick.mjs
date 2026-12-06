// Pick a narration voice in the ElevenLabs Voice Library (instead of a cloned voice).
//
//   node scripts/voicepick.mjs                       French voices for storytelling / social media, most used first
//   node scripts/voicepick.mjs --lang en --n 40      other language, longer list
//   node scripts/voicepick.mjs --sample ID,ID,ID     add these library voices to "My Voices" (if needed) and write a
//                                                    short sample of each to out/voicepick/<name>.mp3 (costs ~SAMPLE chars each)
//
// The API key is injected by the environment's network proxy (header xi-api-key): it never appears in code or logs.
// It needs the "Voices" permission (read to list, write to add a library voice) on top of "Text to Speech".
// Voices with a custom credit rate (more expensive than standard) are left out.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const args = process.argv.slice(2);
const flag = (name, def) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : def;
};
const LANG = flag('--lang', 'fr');
const N = parseInt(flag('--n', '25'), 10);
const MODEL = process.env.UI_VOICE_MODEL ?? 'eleven_multilingual_v2';
const SETTINGS = {stability: 0.38, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true, speed: 1.05};
const SAMPLE = flag(
  '--text',
  LANG === 'fr'
    ? 'Imagine. Tu reçois un message de ta banque. Ton compte est bloqué, clique ici. Tu cliques… et c’est là que tout commence.'
    : 'Imagine. Your bank texts you. Your account is locked, tap here. You tap… and that is where it all begins.',
);

const api = (method, url, body) => {
  const a = ['-s', '-w', '\n%{http_code}', '-X', method, `https://api.elevenlabs.io${url}`, '-H', 'xi-api-key: proxy-injected'];
  if (body !== undefined) a.push('-H', 'Content-Type: application/json', '--data-binary', JSON.stringify(body));
  const out = execFileSync('curl', a, {encoding: 'utf8', maxBuffer: 64 << 20});
  const k = out.lastIndexOf('\n');
  const code = parseInt(out.slice(k + 1), 10);
  const text = out.slice(0, k);
  if (code >= 300) {
    let msg = text;
    try {
      msg = JSON.parse(text).detail?.message ?? text;
    } catch {}
    throw new Error(`${method} ${url} -> HTTP ${code}: ${msg}`);
  }
  return JSON.parse(text);
};

const sampleIds = flag('--sample');
if (!sampleIds) {
  // ---- list: library voices in this language, for narration / social media, standard credit rate
  const seen = new Map();
  for (const useCase of ['narrative_story', 'social_media', 'conversational', 'characters_animation']) {
    const q = new URLSearchParams({page_size: '100', language: LANG, use_cases: useCase, sort: 'usage_character_count_1y', include_custom_rates: 'false'});
    for (const v of api('GET', `/v1/shared-voices?${q}`).voices ?? []) if (!seen.has(v.voice_id)) seen.set(v.voice_id, v);
  }
  const list = [...seen.values()]
    .filter((v) => !(v.rate > 1))
    .sort((a, b) => (b.usage_character_count_1y ?? 0) - (a.usage_character_count_1y ?? 0))
    .slice(0, N);
  const out = path.join(ROOT, 'out', 'voicepick');
  fs.mkdirSync(out, {recursive: true});
  fs.writeFileSync(path.join(out, `library-${LANG}.json`), JSON.stringify(list, null, 1));
  for (const v of list)
    console.log(
      [v.voice_id, v.name, v.gender, v.age, v.accent, v.use_case, v.descriptive, `${Math.round((v.usage_character_count_1y ?? 0) / 1e6)}M chars/yr`, (v.description ?? '').replace(/\s+/g, ' ').slice(0, 90)].join(' | '),
    );
  console.log(`\n${list.length} voices -> out/voicepick/library-${LANG}.json`);
} else {
  // ---- samples: add each library voice to "My Voices" when needed, then synthesize the same short text
  const lib = (() => {
    try {
      return JSON.parse(fs.readFileSync(path.join(ROOT, 'out', 'voicepick', `library-${LANG}.json`), 'utf8'));
    } catch {
      return [];
    }
  })();
  const mine = new Set((api('GET', '/v1/voices').voices ?? []).map((v) => v.voice_id));
  const out = path.join(ROOT, 'out', 'voicepick');
  fs.mkdirSync(out, {recursive: true});
  for (const id of sampleIds.split(',')) {
    const v = lib.find((x) => x.voice_id === id);
    let useId = id;
    if (!mine.has(id) && v) useId = api('POST', `/v1/voices/add/${v.public_owner_id}/${id}`, {new_name: `IMAGINE ${v.name}`.slice(0, 60)}).voice_id ?? id;
    const file = path.join(out, `${(v?.name ?? id).replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.mp3`);
    const body = path.join(out, 'body.json');
    fs.writeFileSync(body, JSON.stringify({text: SAMPLE, model_id: MODEL, language_code: LANG, voice_settings: SETTINGS}));
    const code = execFileSync('curl', ['-s', '-o', file, '-w', '%{http_code}', '-X', 'POST', `https://api.elevenlabs.io/v1/text-to-speech/${useId}?output_format=mp3_44100_128`, '-H', 'xi-api-key: proxy-injected', '-H', 'Content-Type: application/json', '--data-binary', `@${body}`], {encoding: 'utf8'}).trim();
    fs.rmSync(body);
    console.log(code === '200' ? `${v?.name ?? id} (${useId}) -> ${path.relative(ROOT, file)}` : `${id}: HTTP ${code} ${fs.readFileSync(file, 'utf8').slice(0, 200)}`);
  }
  console.log(`sample text: ${SAMPLE.length} characters each`);
}
