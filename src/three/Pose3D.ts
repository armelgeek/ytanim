import * as THREE from 'three';

// Procedural poses for the Mixamo skeleton, layered OVER the mocap (idle keeps breathing alive).
// Each entry aims a bone segment (bone -> its child) toward a direction given in CHARACTER space:
// +z = where the character faces, +y = up, +x = the character's LEFT side.
// Works whatever the bones' local axes are (shortest-arc world rotation, converted back to local).

type V3 = [number, number, number];

export type Pose3D = {
  /** meters: lower the hips (sitting ~0.5) */
  hipsDrop?: number;
  /** meters: move the hips forward (+) / back (-) */
  hipsShift?: number;
  spine?: V3;
  head?: V3;
  armL?: V3;
  foreArmL?: V3;
  handL?: V3;
  armR?: V3;
  foreArmR?: V3;
  handR?: V3;
  upLegL?: V3;
  legL?: V3;
  footL?: V3;
  upLegR?: V3;
  legR?: V3;
  footR?: V3;
};

// Calibrated on the X Bot (measured with the DebugSit composition): hips joint 0.56 m from the floor,
// buttocks ~0.38 m (sits ON a 0.40 m seat, 2 cm cushion compression), thighs horizontal, shins vertical,
// shins angled ~28° forward, feet flat on the floor. Seat your character on a surface whose top is ~0.40 m.
const SIT_LEGS: Pose3D = {
  hipsDrop: 0.47,
  hipsShift: -0.04,
  upLegL: [0.1, -0.02, 1],
  legL: [0.03, -0.886, 0.46],
  footL: [0, -0.22, 1],
  upLegR: [-0.1, -0.02, 1],
  legR: [-0.03, -0.886, 0.46],
  footR: [0, -0.22, 1],
};
/** Height of the seat surface the sitting poses are calibrated for (meters). */
export const SEAT_HEIGHT = 0.4;

export const POSES3D = {
  sit: {...SIT_LEGS, spine: [0, 1, -0.1], head: [0, 1, 0.05], armL: [0.25, -0.85, 0.35], foreArmL: [0.05, -0.3, 1], armR: [-0.25, -0.85, 0.35], foreArmR: [-0.05, -0.3, 1]},
  /** sitting, phone in both hands, head down */
  sitPhone: {...SIT_LEGS, spine: [0, 1, 0.08], head: [0, 0.72, 0.7], armL: [0.18, -0.9, 0.35], foreArmL: [-0.45, 0.45, 0.8], handL: [-0.2, 0.5, 0.85], armR: [-0.18, -0.9, 0.35], foreArmR: [0.45, 0.45, 0.8], handR: [0.2, 0.5, 0.85]},
  /** sitting, elbows on knees, head in hands */
  headInHands: {...SIT_LEGS, hipsShift: 0.02, spine: [0, 0.72, 0.7], head: [0, 0.45, 0.9], armL: [0.12, -0.55, 0.85], foreArmL: [-0.25, 0.92, 0.25], handL: [-0.2, 0.9, 0.2], armR: [-0.12, -0.55, 0.85], foreArmR: [0.25, 0.92, 0.25], handR: [0.2, 0.9, 0.2]},
  /** sitting back, head up (thinking / relieved) */
  sitBack: {...SIT_LEGS, hipsShift: -0.08, spine: [0, 1, -0.3], head: [0, 1, -0.15], armL: [0.45, -0.85, -0.1], foreArmL: [0.15, -0.6, 0.8], armR: [-0.45, -0.85, -0.1], foreArmR: [-0.15, -0.6, 0.8]},
  /** standing, phone in both hands */
  standPhone: {spine: [0, 1, 0.06], head: [0, 0.72, 0.7], armL: [0.16, -0.92, 0.3], foreArmL: [-0.45, 0.45, 0.8], handL: [-0.2, 0.5, 0.85], armR: [-0.16, -0.92, 0.3], foreArmR: [0.45, 0.45, 0.8], handR: [0.2, 0.5, 0.85]},
  /** standing, hands in pockets, head slightly down */
  pockets: {spine: [0, 1, 0], head: [0, 1, 0.12], armL: [0.18, -1, -0.05], foreArmL: [-0.15, -0.85, 0.5], handL: [-0.1, -0.9, 0.4], armR: [-0.18, -1, -0.05], foreArmR: [0.15, -0.85, 0.5], handR: [0.1, -0.9, 0.4]},
  /** typing on an ATM keypad with the right hand */
  atm: {spine: [0, 1, 0.12], head: [0, 0.92, 0.4], armR: [-0.12, -0.55, 0.82], foreArmR: [0.08, 0.15, 1], armL: [0.2, -1, 0.05], foreArmL: [0.1, -0.8, 0.6]},
  /** sitting, both arms up (good news on the phone) */
  sitCheer: {...SIT_LEGS, spine: [0, 1, -0.15], head: [0, 1, -0.25], armL: [0.55, 0.8, 0.2], foreArmL: [0.15, 1, 0.15], armR: [-0.55, 0.8, 0.2], foreArmR: [-0.15, 1, 0.15]},
  /** both arms up — victory */
  cheer: {spine: [0, 1, -0.12], head: [0, 1, -0.3], armL: [0.55, 0.82, 0.12], foreArmL: [0.15, 1, 0.1], armR: [-0.55, 0.82, 0.12], foreArmR: [-0.15, 1, 0.1]},
  /** hands on the head — panic */
  handsOnHead: {spine: [0, 1, -0.05], head: [0, 1, 0.1], armL: [0.75, 0.45, 0.35], foreArmL: [-0.65, 0.55, -0.1], armR: [-0.75, 0.45, 0.35], foreArmR: [0.65, 0.55, -0.1]},
  /** chest out, looking a bit up — confident */
  proud: {spine: [0, 1, -0.08], head: [0, 1, -0.1], armL: [0.28, -0.95, -0.05], foreArmL: [0.18, -0.9, 0.2], armR: [-0.28, -0.95, -0.05], foreArmR: [-0.18, -0.9, 0.2]},
} satisfies Record<string, Pose3D>;
export type Pose3DName = keyof typeof POSES3D;

const CHAINS: [keyof Pose3D, string, string][] = [
  ['spine', 'Spine', 'Spine1'],
  ['spine', 'Spine1', 'Spine2'],
  ['spine', 'Spine2', 'Neck'],
  ['head', 'Neck', 'Head'],
  ['head', 'Head', 'HeadTop_End'],
  ['armL', 'LeftArm', 'LeftForeArm'],
  ['foreArmL', 'LeftForeArm', 'LeftHand'],
  ['handL', 'LeftHand', 'LeftHandMiddle1'],
  ['armR', 'RightArm', 'RightForeArm'],
  ['foreArmR', 'RightForeArm', 'RightHand'],
  ['handR', 'RightHand', 'RightHandMiddle1'],
  ['upLegL', 'LeftUpLeg', 'LeftLeg'],
  ['legL', 'LeftLeg', 'LeftFoot'],
  ['footL', 'LeftFoot', 'LeftToeBase'],
  ['upLegR', 'RightUpLeg', 'RightLeg'],
  ['legR', 'RightLeg', 'RightFoot'],
  ['footR', 'RightFoot', 'RightToeBase'],
];

export type BoneMap = Record<string, THREE.Object3D>;
export const mapBones = (root: THREE.Object3D): BoneMap => {
  const m: BoneMap = {};
  root.traverse((o) => {
    if (o.name.startsWith('mixamorig')) m[o.name.replace(/^mixamorig:?/, '')] = o;
  });
  return m;
};

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _qw = new THREE.Quaternion();
const _qp = new THREE.Quaternion();
const _id = new THREE.Quaternion();
const _rootQ = new THREE.Quaternion();

const aim = (bone: THREE.Object3D, child: THREE.Object3D, dirWorld: THREE.Vector3, w: number) => {
  bone.getWorldPosition(_a);
  child.getWorldPosition(_b);
  const cur = _b.sub(_a).normalize();
  _q.setFromUnitVectors(cur, dirWorld);
  if (w < 1) _q.copy(_id.clone().slerp(_q, w));
  bone.getWorldQuaternion(_qw);
  _qw.premultiply(_q);
  bone.parent!.getWorldQuaternion(_qp);
  bone.quaternion.copy(_qp.invert().multiply(_qw));
  bone.updateMatrixWorld(true);
};

/** Blend a pose over the current (mocap) skeleton state. Call after mixer.update + root.updateMatrixWorld. */
export const applyPose3D = (root: THREE.Object3D, bones: BoneMap, pose: Pose3D, w: number) => {
  if (w <= 0) return;
  root.getWorldQuaternion(_rootQ);
  const hips = bones.Hips;
  if (hips && (pose.hipsDrop || pose.hipsShift)) {
    // hips live in the armature space (cm, armature scale 0.01): convert meters -> local units
    const s = new THREE.Vector3();
    hips.parent!.getWorldScale(s);
    hips.position.y -= ((pose.hipsDrop ?? 0) * w) / s.y;
    hips.position.z += ((pose.hipsShift ?? 0) * w) / s.z;
    hips.updateMatrixWorld(true);
  }
  for (const [key, b, c] of CHAINS) {
    const d = pose[key] as V3 | undefined;
    if (!d || !bones[b] || !bones[c]) continue;
    const dir = new THREE.Vector3(...d).normalize().applyQuaternion(_rootQ);
    aim(bones[b], bones[c], dir, w);
  }
};

/** Pose timeline: [{at (s), pose}] -> blended pose + weight at time t (crossfade `fade` seconds). */
export const poseTrack3D = (t: number, keys: {at: number; pose: Pose3DName | null}[], fade = 0.45): {pose: Pose3D; weight: number}[] => {
  const sorted = [...keys].sort((a, b) => a.at - b.at);
  let i = -1;
  sorted.forEach((k, j) => {
    if (t >= k.at) i = j;
  });
  if (i < 0) return [];
  const cur = sorted[i];
  const prev = sorted[i - 1];
  const p = Math.min(1, (t - cur.at) / fade);
  const e = p * p * (3 - 2 * p);
  const out: {pose: Pose3D; weight: number}[] = [];
  if (prev?.pose && e < 1) out.push({pose: POSES3D[prev.pose], weight: 1 - e});
  if (cur.pose) out.push({pose: POSES3D[cur.pose], weight: prev ? e : 1});
  return out;
};
