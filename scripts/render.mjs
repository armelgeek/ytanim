// Render episodes to social-ready MP4s.
//
//   node scripts/render.mjs --list                 list compositions
//   node scripts/render.mjs ep01                   all languages of ep01
//   node scripts/render.mjs ep01 ep03 --lang fr    only French
//   node scripts/render.mjs ep02-en                one composition
//   node scripts/render.mjs all --lang fr,en
//
// Output per composition (out/<id>/):
//   <id>.mp4      1080x1920 H.264, audio normalized to -14 LUFS (TikTok/Reels/Shorts target)
//   <id>.jpg      cover frame
//   <id>.txt      title + caption + hashtags ready to paste
import {bundle} from '@remotion/bundler';
import {getCompositions, renderMedia, renderStill} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {browserExecutable, chromiumOptions, ROOT} from './common.mjs';

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const langs = flag('--lang')?.split(',');
const targets = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--lang');
const quick = args.includes('--quick');

const serveUrl = await bundle({entryPoint: path.join(ROOT, 'src/index.ts'), publicDir: path.join(ROOT, 'public')});
const comps = (await getCompositions(serveUrl, {browserExecutable, chromiumOptions})).filter((c) => /^ep/.test(c.id));

if (args.includes('--list') || targets.length === 0) {
  for (const c of comps) console.log(`${c.id.padEnd(14)} ${(c.durationInFrames / c.fps).toFixed(1)}s  ${c.props.post?.title ?? ''}`);
  if (targets.length === 0) console.log('\nusage: node scripts/render.mjs <ep01|ep01-fr|all> [--lang fr,en] [--quick]');
  process.exit(0);
}

const selected = comps.filter((c) => {
  const [ep, lang] = c.id.split('-');
  const hit = targets.includes('all') || targets.includes(c.id) || targets.includes(ep);
  return hit && (!langs || langs.includes(lang));
});
if (!selected.length) {
  console.error('No composition matches', targets, langs ?? '');
  process.exit(1);
}

for (const composition of selected) {
  const dir = path.join(ROOT, 'out', composition.id);
  fs.mkdirSync(dir, {recursive: true});
  const raw = path.join(dir, `${composition.id}.raw.mp4`);
  const final = path.join(dir, `${composition.id}.mp4`);
  const t0 = Date.now();
  let last = -1;
  await renderMedia({
    serveUrl,
    composition,
    codec: 'h264',
    crf: quick ? 28 : 17,
    audioCodec: 'aac',
    audioBitrate: '192k',
    pixelFormat: 'yuv420p',
    outputLocation: raw,
    browserExecutable,
    chromiumOptions,
    timeoutInMilliseconds: 240000,
    concurrency: 4,
    scale: quick ? 0.5 : 1,
    onProgress: ({progress}) => {
      const p = Math.floor(progress * 10);
      if (p !== last) {
        last = p;
        process.stdout.write(`\r${composition.id} ${p * 10}%`);
      }
    },
  });
  // loudness normalization (-14 LUFS integrated, -1.5 dBTP), video stream copied untouched
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-movflags', '+faststart', final]);
  fs.rmSync(raw);
  const post = composition.props.post ?? {};
  const coverFrame = Math.min(composition.durationInFrames - 1, Math.round((post.coverAt ?? (composition.durationInFrames / composition.fps) * 0.7) * composition.fps));
  await renderStill({serveUrl, composition, frame: coverFrame, output: path.join(dir, `${composition.id}.jpg`), imageFormat: 'jpeg', jpegQuality: 90, browserExecutable, chromiumOptions, timeoutInMilliseconds: 240000, scale: quick ? 0.5 : 1});
  fs.writeFileSync(path.join(dir, `${composition.id}.txt`), `${post.title ?? ''}\n\n${post.caption ?? ''}\n\n${post.hashtags ?? ''}\n`);
  console.log(`\r${composition.id} done in ${((Date.now() - t0) / 1000).toFixed(0)}s -> ${path.relative(ROOT, final)}`);
}
