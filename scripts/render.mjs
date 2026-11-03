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
//
// Long videos (> 30 s, e.g. the 3D films) render in 30 s chunks kept in out/<id>/chunks/ — if the machine
// restarts, run the same command again and it resumes. The audio is rendered from the `<id>-audio`
// composition (fast, no 3D), then everything is concatenated and loudness-normalized.
// --fresh deletes the cached chunks (do it after changing the episode).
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
const targets = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--lang' && args[i - 1] !== '--music');
const quick = args.includes('--quick');
// background music override: --no-music  |  --music path/to/track.mp3 (copied into public/music/user/)
let inputProps = {};
let suffix = '';
if (args.includes('--no-music')) {
  inputProps = {music: 'none'};
  suffix = '.nomusic';
} else if (flag('--music')) {
  const src = path.resolve(flag('--music'));
  const dest = path.join(ROOT, 'public', 'music', 'user', path.basename(src));
  fs.mkdirSync(path.dirname(dest), {recursive: true});
  fs.copyFileSync(src, dest);
  inputProps = {music: `music/user/${path.basename(src)}`};
  suffix = `.${path.basename(src).replace(/\.[^.]+$/, '').replace(/[^a-z0-9]+/gi, '-')}`;
}

// series-engine episodes: generate their soundtrack from the script BEFORE bundling (public/ is copied at bundle time)
for (const t of targets) {
  const epId = t.split('-')[0];
  const file = fs.readdirSync(path.join(ROOT, 'src/episodes')).find((f) => f.startsWith(`${epId}-`));
  if (file && fs.readFileSync(path.join(ROOT, 'src/episodes', file), 'utf8').includes('series/engine/view')) {
    execFileSync('node', [path.join(ROOT, 'scripts', 'series-music.mjs'), epId], {stdio: 'inherit'});
  }
}
const serveUrl = await bundle({entryPoint: path.join(ROOT, 'src/index.ts'), publicDir: path.join(ROOT, 'public')});
const comps = (await getCompositions(serveUrl, {browserExecutable, chromiumOptions, inputProps})).filter((c) => /^[a-z0-9]+-(en|fr|es)(-audio)?$/.test(c.id)); // episodes (ep01-fr, s1e1-fr…), not the Lab comps

if (args.includes('--list') || targets.length === 0) {
  for (const c of comps) console.log(`${c.id.padEnd(14)} ${(c.durationInFrames / c.fps).toFixed(1)}s  ${c.props.post?.title ?? ''}`);
  if (targets.length === 0) console.log('\nusage: node scripts/render.mjs <ep01|ep01-fr|all> [--lang fr,en] [--quick]');
  process.exit(0);
}

const selected = comps.filter((c) => {
  if (c.id.endsWith('-audio')) return false;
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
  const raw = path.join(dir, `${composition.id}${suffix}.raw.mp4`);
  const final = path.join(dir, `${composition.id}${suffix}.mp4`);
  const t0 = Date.now();
  let last = -1;
  const progress = (label) => ({progress}) => {
    const p = Math.floor(progress * 10);
    if (p !== last) {
      last = p;
      process.stdout.write(`\r${label} ${p * 10}%`);
    }
  };
  // 2D episodes declare gl 'swiftshader' (software GL that is ~7x faster than 'swangle' for DOM/SVG)
  const chromium = composition.props.gl && !process.env.REMOTION_GL ? {...chromiumOptions, gl: composition.props.gl} : chromiumOptions;
  const common = {
    serveUrl,
    composition: {...composition, props: {...composition.props, ...inputProps}},
    inputProps,
    browserExecutable,
    chromiumOptions: chromium,
    timeoutInMilliseconds: 240000,
    concurrency: 4,
  };
  const CHUNK = 1350;
  // 3D films: 2 parallel renders (memory/CPU safe without GPU). 2D episodes declare `concurrency: 4`.
  const ci = args.indexOf('--concurrency');
  const chunkConc = ci >= 0 ? parseInt(args[ci + 1], 10) : composition.props.concurrency ?? 2;
  const audioComp = comps.find((c) => c.id === `${composition.id}-audio`) ?? null;
  if (composition.durationInFrames > 900 && audioComp && !quick) {
    // ---- chunked, resumable video + separate audio
    const cdir = path.join(dir, 'chunks');
    if (args.includes('--fresh')) fs.rmSync(cdir, {recursive: true, force: true});
    fs.mkdirSync(cdir, {recursive: true});
    const n = Math.ceil(composition.durationInFrames / CHUNK);
    const files = [];
    for (let i = 0; i < n; i++) {
      const start = i * CHUNK;
      const end = Math.min(composition.durationInFrames - 1, start + CHUNK - 1);
      const file = path.join(cdir, `chunk-${String(i).padStart(2, '0')}.mp4`);
      files.push(file);
      if (fs.existsSync(file)) {
        console.log(`${composition.id} chunk ${i + 1}/${n} cached`);
        continue;
      }
      last = -1;
      const tmp = file.replace('.mp4', '.tmp.mp4');
      // 3D films: 2 tabs are faster than 4 (software WebGL already uses every core); crf 20 keeps 90 s under ~60 MB
      await renderMedia({...common, concurrency: chunkConc, codec: 'h264', crf: 20, pixelFormat: 'yuv420p', muted: true, frameRange: [start, end], outputLocation: tmp, onProgress: progress(`${composition.id} chunk ${i + 1}/${n}`)});
      fs.renameSync(tmp, file);
      console.log(`\r${composition.id} chunk ${i + 1}/${n} done (${((Date.now() - t0) / 60000).toFixed(1)} min)`);
    }
    const audio = path.join(dir, `audio${suffix}.wav`);
    await renderMedia({...common, composition: {...audioComp, props: {...audioComp.props, ...inputProps}}, codec: 'wav', outputLocation: audio});
    const list = path.join(cdir, 'list.txt');
    fs.writeFileSync(list, files.map((f) => `file '${f}'`).join('\n'));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-i', audio, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-shortest', '-movflags', '+faststart', final]);
  } else {
    await renderMedia({
      ...common,
      codec: 'h264',
      crf: quick ? 28 : 17,
      audioCodec: 'aac',
      audioBitrate: '192k',
      pixelFormat: 'yuv420p',
      outputLocation: raw,
      scale: quick ? 0.5 : 1,
      onProgress: progress(composition.id),
    });
  // loudness normalization (-14 LUFS integrated, -1.5 dBTP), video stream copied untouched
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-movflags', '+faststart', final]);
    fs.rmSync(raw);
  }
  const post = composition.props.post ?? {};
  const coverFrame = Math.min(composition.durationInFrames - 1, Math.round((post.coverAt ?? (composition.durationInFrames / composition.fps) * 0.7) * composition.fps));
  // series episodes get the uniform cover (episode number + title, see src/series/engine/Cover.tsx)
  const coverProps = composition.props.series ? {...inputProps, cover: true} : inputProps;
  await renderStill({serveUrl, composition, frame: coverFrame, output: path.join(dir, `${composition.id}.jpg`), imageFormat: 'jpeg', jpegQuality: 90, inputProps: coverProps, browserExecutable, chromiumOptions, timeoutInMilliseconds: 240000, scale: quick ? 0.5 : 1});
  fs.writeFileSync(path.join(dir, `${composition.id}.txt`), `${post.title ?? ''}\n\n${post.caption ?? ''}\n\n${post.hashtags ?? ''}\n`);
  console.log(`\r${composition.id} done in ${((Date.now() - t0) / 1000).toFixed(0)}s -> ${path.relative(ROOT, final)}`);
}
