// Render frames (PNG) of a composition to check a design quickly — no need to render the video.
//   node scripts/still.mjs <compositionId> [times] [--sheet]
//   node scripts/still.mjs ep01-fr 4.5s            -> one frame at 4.5 s
//   node scripts/still.mjs ep01-fr 1s,3s,6s,9s --sheet   -> several frames + a contact sheet
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {browserExecutable, chromiumOptions, ROOT} from './common.mjs';

const args = process.argv.slice(2);
const sheet = args.includes('--sheet');
const [id, at = '0'] = args.filter((a) => !a.startsWith('--'));
if (!id) {
  console.error('usage: node scripts/still.mjs <compositionId> [1s,2.5s,40] [--sheet]');
  process.exit(1);
}
const serveUrl = await bundle({entryPoint: path.join(ROOT, 'src/index.ts'), publicDir: path.join(ROOT, 'public')});
const composition = await selectComposition({serveUrl, id, browserExecutable, chromiumOptions});
// 2D episodes declare a faster software GL backend (see scripts/render.mjs)
const chromium = composition.props.gl && !process.env.REMOTION_GL ? {...chromiumOptions, gl: composition.props.gl} : chromiumOptions;
const outDir = path.join(ROOT, 'out', 'stills');
fs.mkdirSync(outDir, {recursive: true});
const files = [];
for (const t of at.split(',')) {
  const frame = Math.min(composition.durationInFrames - 1, t.endsWith('s') ? Math.round(parseFloat(t) * composition.fps) : parseInt(t, 10));
  const output = path.join(outDir, `${id}-${String(frame).padStart(4, '0')}.png`);
  await renderStill({serveUrl, composition, frame, output, browserExecutable, chromiumOptions: chromium, timeoutInMilliseconds: 240000});
  files.push(output);
  console.log(output);
}
if (sheet && files.length > 1) {
  const out = path.join(outDir, `${id}-sheet.png`);
  const inputs = files.flatMap((f) => ['-i', f]);
  const cols = Math.min(files.length, 4);
  const rows = Math.ceil(files.length / cols);
  const layout = files.map((_, i) => `${(i % cols) * 540}_${Math.floor(i / cols) * 960}`).join('|');
  const scaled = files.map((_, i) => `[${i}:v]scale=540:960[s${i}]`).join(';');
  const pads = files.length < cols * rows ? `` : '';
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', `${scaled};${files.map((_, i) => `[s${i}]`).join('')}xstack=inputs=${files.length}:layout=${layout}:fill=black${pads}`, out]);
  console.log(out);
}
