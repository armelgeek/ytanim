// Measure render cost per frame for a frame range (no audio, no output kept).
//   node scripts/perf.mjs ms01-fr 700 759 [propsJSON] [concurrency]
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {browserExecutable, chromiumOptions, ROOT} from './common.mjs';

const [id, a, b, props = '{}', conc = '4'] = process.argv.slice(2);
const inputProps = JSON.parse(props);
const serveUrl = await bundle({entryPoint: path.join(ROOT, 'src/index.ts'), publicDir: path.join(ROOT, 'public')});
const composition = await selectComposition({serveUrl, id, browserExecutable, chromiumOptions, inputProps});
const out = path.join(os.tmpdir(), `perf-${process.pid}.mp4`);
const t0 = Date.now();
await renderMedia({serveUrl, composition: {...composition, props: {...composition.props, ...inputProps}}, inputProps, browserExecutable, chromiumOptions, codec: 'h264', muted: true, frameRange: [parseInt(a, 10), parseInt(b, 10)], outputLocation: out, concurrency: parseInt(conc, 10), timeoutInMilliseconds: 240000});
const n = parseInt(b, 10) - parseInt(a, 10) + 1;
console.log(`${id} [${a}-${b}] ${props} conc ${conc}: ${((Date.now() - t0) / 1000 / n).toFixed(3)} s/frame`);
fs.rmSync(out, {force: true});
