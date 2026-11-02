import {Easing, interpolate, spring} from 'remotion';
import {FPS} from '../theme';

/** seconds -> frames */
export const sec = (s: number) => Math.round(s * FPS);

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const EASE = {
  out: Easing.out(Easing.cubic),
  in: Easing.in(Easing.cubic),
  inOut: Easing.inOut(Easing.cubic),
  back: Easing.out(Easing.back(1.8)),
  expo: Easing.out(Easing.exp),
};

/** 0..1 progress of `frame` inside [start, start+dur], eased. */
export const prog = (frame: number, start: number, dur: number, easing = EASE.out) =>
  interpolate(frame, [start, start + Math.max(1, dur)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });

/** Bouncy 0..1(+overshoot) entrance driven by a spring. */
export const pop = (frame: number, start: number, stiffness = 220, damping = 12) =>
  frame < start ? 0 : spring({frame: frame - start, fps: FPS, config: {stiffness, damping, mass: 0.6}});

/** Scale "kick" that peaks at `amount` right at `start` and settles to 1 (for value changes). */
export const kick = (frame: number, start: number, amount = 0.25, dur = 12) => {
  if (frame < start || frame > start + dur) return 1;
  const t = (frame - start) / dur;
  return 1 + amount * Math.sin(t * Math.PI) * (1 - t);
};

/** Visible window helper: fade in at `start`, fade out at `end`. */
export const windowAlpha = (frame: number, start: number, end: number, fadeIn = 6, fadeOut = 6) => {
  if (frame < start || frame > end) return 0;
  return Math.min(prog(frame, start, fadeIn), 1 - prog(frame, end - fadeOut, fadeOut, EASE.in));
};

/** Deterministic pseudo-random in [0,1) from any number of integer-ish seeds. */
export const rand = (...seeds: number[]) => {
  let h = 2166136261;
  for (const s of seeds) {
    h ^= Math.floor(s * 1000) | 0;
    h = Math.imul(h, 16777619);
    h ^= h >>> 13;
    h = Math.imul(h, 1274126177);
  }
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** Smooth camera shake offset (px) active for `dur` frames after `start`. */
export const shake = (frame: number, start: number, dur = 14, amp = 18) => {
  if (frame < start || frame > start + dur) return {x: 0, y: 0, r: 0};
  const k = 1 - (frame - start) / dur;
  const t = frame - start;
  return {
    x: Math.sin(t * 2.7) * amp * k,
    y: Math.cos(t * 3.3) * amp * 0.7 * k,
    r: Math.sin(t * 1.9) * 0.8 * k,
  };
};

/** Parabolic flight from (x0,y0) to (x1,y1) with apex `arc` px above the straight line. */
export const arcPath = (t: number, x0: number, y0: number, x1: number, y1: number, arc = 120) => ({
  x: lerp(x0, x1, t),
  y: lerp(y0, y1, t) - arc * 4 * t * (1 - t),
});
