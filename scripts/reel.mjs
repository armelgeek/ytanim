// LinkedIn showcase reel (src/brand/Reel.tsx): 4:5 video of real moments of the series + brand cards.
//   node scripts/reel.mjs [fr,en]   -> out/linkedin/reel-<lang>.mp4
// Rendered muted, then one continuous music track (an episode score) is laid under it and normalized to -14 LUFS.
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {browserExecutable, chromiumOptions, ROOT} from './common.mjs';

const langs = (process.argv[2] ?? 'fr,en').split(',');
const music = path.join(ROOT, 'public/music/series/score_ms01.mp3');
const outDir = path.join(ROOT, 'out', 'linkedin');
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.join(ROOT, 'src/index.ts'), publicDir: path.join(ROOT, 'public')});
for (const lang of langs) {
  const composition = await selectComposition({serveUrl, id: `LinkedInReel-${lang}`, browserExecutable, chromiumOptions});
  const silent = path.join(outDir, `reel-${lang}.silent.mp4`);
  await renderMedia({serveUrl, composition, codec: 'h264', crf: 18, pixelFormat: 'yuv420p', muted: true, outputLocation: silent, concurrency: 4, browserExecutable, chromiumOptions: {...chromiumOptions, gl: 'swiftshader'}, timeoutInMilliseconds: 240000});
  const dur = composition.durationInFrames / composition.fps;
  const out = path.join(outDir, `reel-${lang}.mp4`);
  if (fs.existsSync(music)) {
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', silent, '-i', music, '-filter_complex', `[1:a]atrim=0:${dur},afade=t=in:d=0.3,afade=t=out:st=${dur - 2}:d=2,loudnorm=I=-14:TP=-1.5:LRA=11[a]`, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-shortest', '-movflags', '+faststart', out]);
    fs.rmSync(silent);
  } else fs.renameSync(silent, out);
  console.log(out);
}
