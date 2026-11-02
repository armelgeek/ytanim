// Generate the soundtrack of a series-engine episode from its script (scenes -> music styles, stops, hits).
//   node scripts/series-music.mjs ms01      -> public/music/series/score_ms01.mp3
import {build} from 'esbuild';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {ROOT} from './common.mjs';

const id = process.argv[2];
const epFile = fs.readdirSync(path.join(ROOT, 'src/episodes')).find((f) => f.startsWith(`${id}-`));
if (!epFile) throw new Error(`episode ${id} not found`);
const outDir = path.join(ROOT, 'out', '.qa');
fs.mkdirSync(outDir, {recursive: true});
const outfile = path.join(outDir, `${id}-sheet.mjs`);
await build({
  stdin: {contents: `export {buildSheet} from './src/series/engine/build.tsx'; export * as EP from './src/episodes/${epFile}';`, resolveDir: ROOT, loader: 'ts'},
  bundle: true,
  platform: 'node',
  format: 'esm',
  jsx: 'automatic',
  packages: 'external',
  outfile,
  logLevel: 'error',
});
const m = await import(pathToFileURL(outfile).href);
const sheet = m.buildSheet(m.EP.PLAN);
const sheetFile = path.join(outDir, `${id}-music.json`);
fs.writeFileSync(sheetFile, JSON.stringify(sheet, null, 1));
const mp3 = path.join(ROOT, 'public', 'music', 'series', `score_${id}.mp3`);
fs.mkdirSync(path.dirname(mp3), {recursive: true});
execFileSync('python3', [path.join(ROOT, 'scripts', 'score.py'), '--sheet', sheetFile, '--out', mp3], {stdio: 'inherit'});
