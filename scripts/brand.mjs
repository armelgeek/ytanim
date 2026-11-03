// Export the channel brand kit (src/brand/Brand.tsx) as PNG files into out/brand/.
//   node scripts/brand.mjs        (or: npm run brand)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import {browserExecutable, chromiumOptions, ROOT} from './common.mjs';

const FILES = {
  BrandAvatar: 'avatar-trio-1024.png', // profile picture (TikTok, YouTube, Instagram): round-safe
  BrandAvatarCoin: 'avatar-coin-1024.png', // alternative profile picture / watermark
  'BrandWordmark-fr': 'logo-fr.png',
  'BrandWordmark-en': 'logo-en.png',
  'BrandLogo-fr': 'logo-fr-transparent.png', // for thumbnails and overlays
  'BrandLogo-en': 'logo-en-transparent.png',
  'BrandBanner-fr': 'banner-youtube-fr-2560x1440.png',
  'BrandBanner-en': 'banner-youtube-en-2560x1440.png',
  BrandBoard: 'brand-board.png',
};

const serveUrl = await bundle({entryPoint: path.join(ROOT, 'src/index.ts'), publicDir: path.join(ROOT, 'public')});
const outDir = path.join(ROOT, 'out', 'brand');
fs.mkdirSync(outDir, {recursive: true});
for (const [id, file] of Object.entries(FILES)) {
  const composition = await selectComposition({serveUrl, id, browserExecutable, chromiumOptions});
  const output = path.join(outDir, file);
  await renderStill({serveUrl, composition, frame: 0, output, imageFormat: 'png', browserExecutable, chromiumOptions, timeoutInMilliseconds: 240000});
  console.log(output);
}
