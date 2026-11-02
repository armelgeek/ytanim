// Pose library for the rigged stickman.
//
// Angle conventions (degrees, character facing RIGHT; mirroring is handled by `facing`):
//   arms  ua*  world angle of the upper arm: 0 = hanging down, 90 = pointing forward, 180 = straight up, <0 = backward
//         la*  elbow bend relative to the upper arm (+ = forearm swings further forward/up)
//   legs  ul*  world angle of the thigh: 0 = down, + = forward
//         ll*  knee bend relative to the thigh (- = shin goes back, the natural direction)
//   torso      lean: 0 = upright, + = leaning forward
//   head       tilt relative to the torso: + = looking down / forward
//   y          hip drop in px (sitting / kneeling), x = hip shift
//   rot        whole-body rotation around the hip (lying down = ±90)
//   1 = front limb (drawn over the body), 2 = back limb (drawn behind, slightly darker)

export type Face = 'smug' | 'neutral' | 'happy' | 'sad' | 'shock' | 'sleep' | 'angry' | 'tired' | 'wink';

export type Pose = {
  x: number;
  y: number;
  rot: number;
  torso: number;
  head: number;
  ua1: number;
  la1: number;
  ua2: number;
  la2: number;
  ul1: number;
  ll1: number;
  ul2: number;
  ll2: number;
};

const base: Pose = {
  x: 0,
  y: 0,
  rot: 0,
  torso: 0,
  head: 0,
  ua1: 8,
  la1: 10,
  ua2: -8,
  la2: 12,
  ul1: 5,
  ll1: -3,
  ul2: -5,
  ll2: -3,
};

const p = (o: Partial<Pose>): Pose => ({...base, ...o});

export const POSES = {
  stand: p({}),
  relaxed: p({ua1: 4, la1: 30, ua2: -4, la2: 32, head: 4}),
  proud: p({torso: -5, head: -8, ua1: -30, la1: 112, ua2: -35, la2: 115}),
  cheer: p({torso: -6, head: -12, ua1: 128, la1: 28, ua2: 155, la2: 12, ul1: 10, ul2: -10}),
  oneArmUp: p({torso: -3, head: -10, ua1: 132, la1: 30, ua2: -10, la2: 15}),
  point: p({ua1: 92, la1: 0, head: -2}),
  shrug: p({ua1: 22, la1: 75, ua2: 18, la2: 80, head: 6}),
  handsOnHead: p({torso: -4, head: -6, ua1: 150, la1: 64, ua2: 160, la2: 50}),
  facepalm: p({torso: 6, head: 12, ua1: 100, la1: 100, ua2: -6, la2: 10}),
  think: p({head: -4, ua1: 30, la1: 140, ua2: 5, la2: 105}),
  sad: p({torso: 12, head: 22, ua1: 2, la1: 4, ua2: -2, la2: 4}),
  tired: p({torso: 22, head: 26, ua1: 8, la1: 5, ua2: 2, la2: 5, ul1: 8, ll1: -10}),
  shock: p({torso: -10, head: -8, ua1: 55, la1: 70, ua2: 45, la2: 75}),
  crossArms: p({head: -4, ua1: 18, la1: 112, ua2: 14, la2: 118}),
  thumbsUp: p({ua1: 30, la1: 105, head: -4}),
  phone: p({head: 22, torso: 6, ua1: 28, la1: 95, ua2: 20, la2: 100}),
  throw: p({torso: 8, ua1: 125, la1: 18, ua2: -35, la2: 20, ul1: 18, ll1: -10, ul2: -15}),
  spend: p({torso: 4, head: -4, ua1: 70, la1: 40, ua2: -20, la2: 20}),
  push: p({torso: 35, head: -20, ua1: 82, la1: 12, ua2: 75, la2: 18, ul1: 28, ll1: -35, ul2: -38, ll2: -6}),
  kneel: p({y: 72, torso: 26, head: 28, ua1: 10, la1: 22, ua2: 4, la2: 18, ul1: 88, ll1: -88, ul2: 0, ll2: -92}),
  kneelBeg: p({y: 72, torso: 10, head: -10, ua1: 120, la1: 30, ua2: 110, la2: 35, ul1: 88, ll1: -88, ul2: 0, ll2: -92}),
  sit: p({y: 72, torso: 4, ua1: 30, la1: 60, ua2: 24, la2: 62, ul1: 90, ll1: -90, ul2: 86, ll2: -86}),
  sitType: p({y: 72, torso: 12, head: 8, ua1: 45, la1: 50, ua2: 38, la2: 55, ul1: 90, ll1: -90, ul2: 86, ll2: -86}),
  sitSlump: p({y: 72, torso: 32, head: 34, ua1: 18, la1: 20, ua2: 10, la2: 20, ul1: 90, ll1: -90, ul2: 86, ll2: -86}),
  floorSit: p({y: 140, torso: 22, head: 24, ua1: 62, la1: 30, ua2: 55, la2: 35, ul1: 125, ll1: -118, ul2: 115, ll2: -112}),
  lie: p({rot: -90, y: 120, head: 0, ua1: 8, la1: 10, ua2: -8, la2: 12}),
  run: p({torso: 14, head: -6, ua1: 60, la1: 80, ua2: -50, la2: 70, ul1: 50, ll1: -40, ul2: -30, ll2: -70}),
  victory: p({torso: -8, head: -14, ua1: 140, la1: 30, ua2: -40, la2: 20, ul1: 14, ul2: -14}),
} satisfies Record<string, Pose>;

export type PoseName = keyof typeof POSES;

/** Default facial expression when a pose is set without an explicit face. */
export const POSE_FACE: Partial<Record<PoseName, Face>> = {
  cheer: 'happy',
  victory: 'happy',
  oneArmUp: 'happy',
  thumbsUp: 'happy',
  sad: 'sad',
  tired: 'tired',
  kneel: 'sad',
  kneelBeg: 'sad',
  floorSit: 'sad',
  sitSlump: 'tired',
  shock: 'shock',
  handsOnHead: 'shock',
  facepalm: 'sad',
  lie: 'sleep',
};

export const lerpPose = (a: Pose, b: Pose, t: number): Pose => {
  const o = {} as Pose;
  (Object.keys(a) as (keyof Pose)[]).forEach((k) => {
    o[k] = a[k] + (b[k] - a[k]) * t;
  });
  return o;
};

export const resolvePose = (p: PoseName | Pose): Pose => (typeof p === 'string' ? POSES[p] : p);

export type PoseKey = {at: number; pose: PoseName | Pose; face?: Face};

/**
 * Pose timeline: give keys `{at: frame, pose}` and get the blended pose for `frame`.
 * Transitions take `blend` frames with an ease-out-back for a snappy cartoon feel.
 */
export const poseAt = (frame: number, keys: PoseKey[], blend = 7): {pose: Pose; face: Face} => {
  const sorted = [...keys].sort((a, b) => a.at - b.at);
  if (sorted.length === 0) return {pose: POSES.stand, face: 'smug'};
  let i = sorted.findIndex((k) => k.at > frame) - 1;
  if (i === -2) i = sorted.length - 1; // all keys are in the past
  if (i < 0) {
    const k = sorted[0];
    return {pose: resolvePose(k.pose), face: k.face ?? faceOf(k.pose)};
  }
  const cur = sorted[i];
  const prev = sorted[i - 1];
  const target = resolvePose(cur.pose);
  const face = cur.face ?? faceOf(cur.pose);
  if (!prev) return {pose: target, face};
  const t0 = Math.min(1, Math.max(0, (frame - cur.at) / blend));
  // ease-out-back
  const c1 = 1.4;
  const t = 1 + (c1 + 1) * Math.pow(t0 - 1, 3) + c1 * Math.pow(t0 - 1, 2);
  return {pose: lerpPose(resolvePose(prev.pose), target, t), face};
};

const faceOf = (p: PoseName | Pose): Face => (typeof p === 'string' ? POSE_FACE[p] ?? 'smug' : 'smug');

/** Procedural walk cycle layered over a pose. `phase` in cycles (frame / framesPerCycle). */
export const withWalk = (pose: Pose, phase: number, amount = 1): Pose => {
  if (!amount) return pose;
  const s = Math.sin(phase * Math.PI * 2);
  const c = Math.cos(phase * Math.PI * 2);
  return {
    ...pose,
    y: pose.y - Math.abs(c) * 6 * amount,
    ul1: pose.ul1 + s * 28 * amount,
    ll1: pose.ll1 - Math.max(0, -s) * 40 * amount,
    ul2: pose.ul2 - s * 28 * amount,
    ll2: pose.ll2 - Math.max(0, s) * 40 * amount,
    ua1: pose.ua1 - s * 22 * amount,
    ua2: pose.ua2 + s * 22 * amount,
  };
};
