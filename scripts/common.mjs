import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Use a local Chromium headless shell when available (cloud containers / CI), else let Remotion download its own.
const candidates = [
  process.env.REMOTION_BROWSER,
  '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',
].filter(Boolean);
export const browserExecutable = candidates.find((p) => fs.existsSync(p)) ?? null;

// WebGL backend for 3D scenes: 'angle' uses the GPU (Mac/Windows/Linux with GPU),
// 'swangle' = software rendering (servers / cloud containers without GPU).
export const gl = process.env.REMOTION_GL ?? (browserExecutable ? 'swangle' : 'angle');
export const chromiumOptions = {gl};
