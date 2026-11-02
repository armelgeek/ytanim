import {getInputProps, staticFile} from 'remotion';

/**
 * Global background-music override, set at render time:
 *   npm run render -- ep07 --no-music            -> no music (add a trending sound in TikTok/CapCut)
 *   npm run render -- ep07 --music ~/my-track.mp3 -> your own (licensed) track instead of ours
 */
export type MusicChoice = {mode: 'default'} | {mode: 'none'} | {mode: 'file'; src: string};

export const musicChoice = (): MusicChoice => {
  const p = getInputProps() as {music?: string};
  if (!p.music) return {mode: 'default'};
  if (p.music === 'none') return {mode: 'none'};
  return {mode: 'file', src: staticFile(p.music)};
};
