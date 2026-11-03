// Uniform covers of series episodes for the profile grid (episode number + title on the frozen hook frame).
//   node scripts/covers.mjs ms01 ms02 --lang fr,en     -> out/<id>-<lang>/<id>-<lang>.jpg
//   node scripts/covers.mjs ms03-fr                    -> one composition
// scripts/render.mjs makes the same cover automatically; this script redoes covers without re-rendering videos.
import {bundle} from '@remotion/bundler';
import {getCompositions, renderStill} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import {browserExecutable, chromiumOptions, ROOT} from './common.mjs';

const args = process.argv.slice(2);
const li = args.indexOf('--lang');
const langs = li >= 0 ? args[li + 1].split(',') : ['fr', 'en'];
const targets = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--lang');
const ids = targets.flatMap((t) => (/-(en|fr|es)$/.test(t) ? [t] : langs.map((l) => `${t}-${l}`)));

const serveUrl = await bundle({entryPoint: path.join(ROOT, 'src/index.ts'), publicDir: path.join(ROOT, 'public')});
const all = await getCompositions(serveUrl, {browserExecutable, chromiumOptions});
for (const id of ids) {
  const composition = all.find((c) => c.id === id);
  if (!composition) throw new Error(`unknown composition ${id}`);
  const dir = path.join(ROOT, 'out', id);
  fs.mkdirSync(dir, {recursive: true});
  const at = composition.props.post?.coverAt ?? 1.6;
  const frame = Math.min(composition.durationInFrames - 1, Math.round(at * composition.fps));
  const chromium = composition.props.gl ? {...chromiumOptions, gl: composition.props.gl} : chromiumOptions;
  const output = path.join(dir, `${id}.jpg`);
  await renderStill({serveUrl, composition, frame, output, imageFormat: 'jpeg', jpegQuality: 90, inputProps: {cover: true}, browserExecutable, chromiumOptions: chromium, timeoutInMilliseconds: 240000});
  console.log(output);
}
