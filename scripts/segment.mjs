// Render a short low-res MUTED segment to check motion/continuity (stills cannot reveal temporal bugs).
//   node scripts/segment.mjs ep07-fr 100 240 out/seg.mp4
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import {browserExecutable, chromiumOptions, ROOT} from './common.mjs';
const [id, a, b, out] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.join(ROOT, 'src/index.ts'), publicDir: path.join(ROOT, 'public')});
const composition = await selectComposition({serveUrl, id, browserExecutable, chromiumOptions});
await renderMedia({serveUrl, composition, codec: 'h264', muted: true, frameRange: [Number(a), Number(b)], outputLocation: out, browserExecutable, chromiumOptions, timeoutInMilliseconds: 240000, concurrency: 4, scale: 0.5});
console.log('ok', out);
