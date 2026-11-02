// Design tokens shared by every scene. Change here = change the whole channel look.

export const W = 1080;
export const H = 1920;
export const FPS = 30;

export const FONT = {
  /** Chunky rounded display: numbers, titles, bubbles */
  display: 'Lilita One, Inter, sans-serif',
  /** Editorial serif: "90% of people" style lane labels */
  serif: 'DM Serif Display, Georgia, serif',
  /** UI / small caps */
  ui: 'Inter, sans-serif',
};

export const C = {
  ink: '#14151a', // outlines
  white: '#ffffff',
  text: '#f4f5f8',
  muted: '#9aa0ad',
  green: '#3ddc84',
  greenDark: '#1f8f4e',
  money: '#43b863',
  moneyDark: '#1e6b35',
  moneyLight: '#d8f6df',
  red: '#ff4d4d',
  redDark: '#a31f1f',
  gold: '#ffc532',
  goldDark: '#c98a0a',
  orange: '#ff9a1f',
  blue: '#3d7bff',
  blueLight: '#7fb0ff',
  purple: '#b57bff',
  pink: '#ff6fae',
  teal: '#2fd3c6',
  steel: '#7d828f',
  steelDark: '#4b4f5a',
  steelLight: '#b6bac4',
  wood: '#8a5a35',
  woodDark: '#5e3a20',
  pot: '#c8643b',
  potDark: '#8e3f22',
  bgNight: '#0a0d1a',
  bgDark: '#08080b',
};

/** Accent palette for lanes / pipes / tags (picked in order when not specified). */
export const ACCENTS = [C.red, C.gold, C.blue, C.green, C.purple, C.orange, C.pink, C.teal];

/** Safe zone for TikTok / Reels / Shorts UI overlays (px in 1080x1920). */
export const SAFE = {top: 150, bottom: 330, left: 40, right: 140};
