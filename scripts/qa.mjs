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
    contents: `export * from './scripts/qa/actors.ts'; export * as EP from './src/episodes/${epFile}'; export {sceneRoles as SR} from './src/series/engine/build.tsx'; export {actorState as AS} from './src/series/Actor.tsx'; export {RIG_HEIGHT as RH} from './src/components/Stickman.tsx';`,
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
const QA = m.EP.QA ?? {scenes: m.EP.QA_SCENES, money: m.EP.QA_MONEY};
const issues = m.checkScenes(QA.scenes);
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
const transient = groups.filter((g) => (g.kind === 'ARM_OVER_FACE' && g.n <= 3) || (g.kind === 'HAND_IN_OTHER_FACE' && g.n <= 2));
for (const g of transient) groups.splice(groups.indexOf(g), 1);
if (transient.length) console.log(`(${transient.length} transient flicker(s) (arm 1-3 fr, hand 1-2 fr) during moves ignored)`);
for (const g of groups) console.log(`${g.kind.padEnd(17)} ${g.scene.padEnd(8)} ${g.who.padEnd(9)} ${(g.from / FPS).toFixed(2)}s-${(g.to / FPS).toFixed(2)}s (${g.n} fr)  ${g.detail}`);
// money: the story must end exactly on the announced balances
let bad = 0;
if (QA.money) {
  const q = QA.money;
  for (const k of Object.keys(q.expect)) {
    const ok = q.FINAL[k] === q.expect[k];
    if (!ok) bad++;
    console.log(`${ok ? 'OK ' : 'BAD'} money ${k}: ${q.FINAL[k]} (expected ${q.expect[k]})`);
  }
  for (const c of q.checks ?? []) {
    if (!c.ok) bad++;
    console.log(`${c.ok ? 'OK ' : 'BAD'} ${c.label}`);
  }
}
// reading time: every text must stay on screen long enough to be read
let shortTexts = 0;
for (const t of QA.texts ?? []) {
  const shown = t.to - t.from;
  if (shown + 0.02 < t.need) {
    shortTexts++;
    console.log(`TEXT_TOO_SHORT    ${t.scene.padEnd(8)} ${t.kind.padEnd(12)} ${shown.toFixed(2)}s < ${t.need.toFixed(2)}s  «${t.text}»`);
  }
}
if (QA.texts) console.log(`${shortTexts ? 'BAD' : 'OK '} reading time: ${QA.texts.length - shortTexts}/${QA.texts.length} texts readable`);
bad += shortTexts;
// two bottom texts (caption / diary) on screen at the same time = unreadable mix
let overlaps = 0;
const bottoms = (QA.texts ?? []).filter((t) => t.kind === 'caption' || t.kind === 'diary' || t.kind === 'hook question').sort((a, b) => a.from - b.from);
for (let i = 1; i < bottoms.length; i++) {
  const a = bottoms[i - 1];
  const b = bottoms[i];
  if (b.from < a.to - 0.05) {
    overlaps++;
    console.log(`TEXTS_OVERLAP     ${b.scene.padEnd(8)} ${(a.to - b.from).toFixed(2)}s  «${a.text}» / «${b.text}»`);
  }
}
bad += overlaps;
// bubbles stacked above another one (long simultaneous dialogue) must not climb into the label / HUD band
let stacked = 0;
if (m.EP.PLAN && m.SR) {
  const P = m.EP.PLAN;
  for (const p of P.scenes) {
    const f0 = Math.round(p.from * 30);
    const roles = m.SR(P, p, f0);
    const all = [];
    for (const ro of roles)
      for (const l of ro.lines) {
        const s0 = m.AS(ro.a, Math.round(l.from * 30));
        const R = (46 * ro.a.size) / m.RH;
        const x = s0.head.x + s0.facing * R * 0.3;
        const text = typeof l.text === 'string' ? l.text : [l.text.en, l.text.fr, l.text.es].sort((a, b) => b.length - a.length)[0];
        const size = Math.min(52, Math.floor((900 - 60) / (text.length * 0.52)));
        const w = text.length * size * 0.52 + 58;
        const side = l.side ?? (x > 600 ? -1 : 1);
        const left = Math.max(40, Math.min(940 - w, side === 1 ? x - 46 : x - w + 46));
        all.push({text, a: Math.round(l.from * 30), b: Math.round(l.to * 30), left, right: left + w, y: ro.a.y - ro.a.size - 8});
      }
    all.sort((u, v) => u.a - v.a);
    for (let k = 0; k < all.length; k++)
      for (let j = 0; j < k; j++) {
        const u = all[j];
        const v = all[k];
        if (v.a <= u.b && v.left < u.right + 12 && u.left < v.right + 12 && Math.abs(v.y - u.y) < 100) {
          if (u.b - v.a <= 14 && !process.env.OLDSTACK) u.b = v.a - 1;
          else { v.y = u.y - 112; if (process.env.OLDSTACK) console.log(`STACKED s${p.i + 1} «${v.text}»`); }
        }
      }
    for (const v of all) {
      const top = v.y - 26 - 90;
      const labelBand = p.sc.label || p.sc.title ? 660 : 430;
      if (top < labelBand) {
        stacked++;
        console.log(`BUBBLE_UNDER_LABEL s${p.i + 1}      top ${top.toFixed(0)}px  «${v.text}»`);
      }
    }
  }
}
bad += stacked;
// series episodes must last more than 1 minute (TikTok Creator Rewards)
if (m.EP.PLAN) {
  const ok = m.EP.PLAN.end >= 61;
  if (!ok) bad++;
  console.log(`${ok ? 'OK ' : 'BAD'} duration ${m.EP.PLAN.end.toFixed(1)} s (needs >= 61 s for monetization)`);
}
console.log(`\n${groups.length} visual issue group(s), ${bad} other error(s) (money, reading time, duration)`);
process.exit(groups.length || bad ? 1 : 0);
