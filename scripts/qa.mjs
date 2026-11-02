// Automatic defect detection for a 2D series episode, BEFORE rendering.
//   node scripts/qa.mjs s1e1
// Checks every frame: feet below the floor, front arm over the face, heads colliding, money that doesn't add up.
import {build} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {ROOT} from './common.mjs';

const id = process.argv[2] ?? 's1e1';
const epFile = fs.readdirSync(path.join(ROOT, 'src/episodes')).find((f) => f.startsWith(`${id}-`));
if (!epFile) throw new Error(`episode ${id} not found`);
const outDir = path.join(ROOT, 'out', '.qa');
fs.mkdirSync(outDir, {recursive: true});
const outfile = path.join(outDir, `${id}.mjs`);
await build({
  stdin: {
    contents: `export * from './scripts/qa/actors.ts'; export * as EP from './src/episodes/${epFile}';`,
    resolveDir: ROOT,
    loader: 'ts',
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  jsx: 'automatic',
  packages: 'external',
  outfile,
  logLevel: 'error',
});
const m = await import(pathToFileURL(outfile).href);
const issues = m.checkScenes(m.EP.QA_SCENES);
const FPS = 30;
// group consecutive frames of the same issue
const groups = [];
for (const it of issues) {
  const g = groups.find((x) => x.kind === it.kind && x.who === it.who && x.scene === it.scene && it.frame - x.to <= 2);
  if (g) {
    g.to = it.frame;
    g.n++;
  } else groups.push({...it, from: it.frame, to: it.frame, n: 1});
}
const transient = groups.filter((g) => g.kind === 'ARM_OVER_FACE' && g.n <= 2);
for (const g of transient) groups.splice(groups.indexOf(g), 1);
if (transient.length) console.log(`(${transient.length} arm-over-face flicker(s) of 1-2 frames during pose transitions ignored)`);
for (const g of groups) console.log(`${g.kind.padEnd(17)} ${g.scene.padEnd(8)} ${g.who.padEnd(9)} ${(g.from / FPS).toFixed(2)}s-${(g.to / FPS).toFixed(2)}s (${g.n} fr)  ${g.detail}`);
// money
let bad = 0;
if (m.EP.QA_MONEY) {
  const q = m.EP.QA_MONEY;
  for (const k of Object.keys(q.expect)) {
    const ok = q.FINAL[k] === q.expect[k];
    if (!ok) bad++;
    console.log(`${ok ? 'OK ' : 'BAD'} money ${k}: ${q.FINAL[k]} (expected ${q.expect[k]})`);
  }
  const needs = q.rent + q.maxNeeds.reduce((a, b) => a + b.price, 0);
  const ok = needs === q.needs;
  if (!ok) bad++;
  console.log(`${ok ? 'OK ' : 'BAD'} Max needs = ${needs} (budget ${q.needs}); wants spent ${q.maxWants.reduce((a, b) => a + b.price, 0)} / ${q.wants}`);
}
console.log(`\n${groups.length} visual issue group(s), ${bad} money error(s)`);
process.exit(groups.length || bad ? 1 : 0);
