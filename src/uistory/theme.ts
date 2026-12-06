// « IMAGINE… » — a narrated motion-design series (French): awkward everyday situations, told in the second person
// by a cloned voice, with a real lesson in each episode. Look: neo-brutalist pop (thick black outlines, hard
// shadows, flat bright colors, halftone dots), deliberately unlike MÊME SALAIRE (stickmen) and dark survival stories.
import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const INK = '#151515';
export const PAPER = '#FFF7EC';

export const COL = {
  ink: INK,
  paper: PAPER,
  white: '#FFFFFF',
  yellow: '#FFE14D',
  red: '#FF4040',
  green: '#2BD576',
  blue: '#2F7BFF',
  grey: '#9AA0AA',
  pink: '#FF8FB8',
  orange: '#FF8A3D',
  lilac: '#B9A4FF',
  mint: '#7FE6C8',
  sky: '#8FCBFF',
};

/** Scene backgrounds: base color + halftone dot color. */
export const BG = {
  pink: ['#FFC2D6', '#FFA5C2'],
  yellow: ['#FFE98A', '#FFD84D'],
  lilac: ['#D4C8FF', '#BFAEFF'],
  mint: ['#B5F2DE', '#8FE6CA'],
  sky: ['#BFE3FF', '#9BD2FF'],
  red: ['#FF8A80', '#FF6B60'],
  cream: ['#FFF3DF', '#FFE6BF'],
  night: ['#2A2440', '#352D52'],
} as const;
export type BgName = keyof typeof BG;

export const FONT = {
  title: '"Archivo Black", "Inter", sans-serif',
  ui: '"Bricolage Grotesque", "Inter", sans-serif',
};

/** Hard "neo-brutalist" drop shadow. */
export const hard = (d = 12, c = INK) => `${d}px ${d}px 0 ${c}`;

/** Safe zones of a 9:16 short (TikTok UI): keep text between these. */
export const SAFE = {top: 150, bottom: 1600, right: 940, left: 60};

let loaded = false;
export const ensureStoryFonts = () => {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  loadFont({family: 'Archivo Black', url: staticFile('fonts/ArchivoBlack.woff2'), weight: '400'});
  loadFont({family: 'Bricolage Grotesque', url: staticFile('fonts/Bricolage-700.woff2'), weight: '700'});
  loadFont({family: 'Bricolage Grotesque', url: staticFile('fonts/Bricolage-800.woff2'), weight: '800'});
  loadFont({family: 'Inter', url: staticFile('fonts/Inter-800.woff2'), weight: '800'});
  loadFont({family: 'Inter', url: staticFile('fonts/Inter-900.woff2'), weight: '900'});
};
