import React from 'react';
import {Face, Pose, PoseKey, poseAt, withWalk} from '../components/poses';
import {headTop, Rig, RIG_HEIGHT, solveRig, Stickman} from '../components/Stickman';
import {CastMember, lookOf} from './cast';

// A dynamic 2D actor: pose timeline + layered ACTIONS (talk, jump, dance, tremble, fall, walk, nod, pop)
// with squash & stretch. Everything is a pure function of the frame (deterministic, renders fast).

export type ActionType = 'talk' | 'jump' | 'dance' | 'tremble' | 'fall' | 'walk' | 'nod' | 'pop' | 'sway';
export type Action = {type: ActionType; from: number; to: number; amount?: number};

export type ActorDef = {
  cast: CastMember;
  /** feet position (px) — can move: list of {at, x} keyframes (eased) */
  x: number | {at: number; x: number}[];
  y: number;
  size: number;
  facing?: 1 | -1 | {at: number; f: 1 | -1}[];
  keys: PoseKey[];
  actions?: Action[];
  seed?: number;
  holding?: (r: Rig) => React.ReactNode;
};

const easeIO = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

const xAt = (x: ActorDef['x'], f: number) => {
  if (typeof x === 'number') return x;
  const k = [...x].sort((a, b) => a.at - b.at);
  if (f <= k[0].at) return k[0].x;
  for (let i = 1; i < k.length; i++) {
    if (f <= k[i].at) {
      const t = (f - k[i - 1].at) / Math.max(1, k[i].at - k[i - 1].at);
      return k[i - 1].x + (k[i].x - k[i - 1].x) * easeIO(t);
    }
  }
  return k[k.length - 1].x;
};
const facingAt = (fc: ActorDef['facing'], f: number): 1 | -1 => {
  if (fc === undefined) return 1;
  if (typeof fc === 'number') return fc;
  let cur: 1 | -1 = fc[0]?.f ?? 1;
  for (const k of fc) if (f >= k.at) cur = k.f;
  return cur;
};

export type ActorState = {x: number; y: number; yOff: number; size: number; facing: 1 | -1; pose: Pose; face: Face; tilt: number; sx: number; sy: number; head: {x: number; y: number}};

/** Compute everything about the actor at `frame` (shared by the SVG body and HTML overlays like the wallet). */
export const actorState = (a: ActorDef, frame: number): ActorState => {
  const base = poseAt(frame, a.keys, 7);
  let pose: Pose = {...base.pose};
  const face = base.face;
  let yOff = 0;
  let xOff = 0;
  let tilt = 0;
  let sx = 1;
  let sy = 1;
  const x0 = xAt(a.x, frame);
  const facing = facingAt(a.facing, frame);
  const seed = a.seed ?? 1;
  for (const act of a.actions ?? []) {
    if (frame < act.from || frame > act.to) continue;
    const f = frame - act.from;
    const d = Math.max(1, act.to - act.from);
    const p = f / d;
    const k = act.amount ?? 1;
    // fade actions in/out over 4 frames so they never pop
    const env = Math.min(1, f / 4, (act.to - frame) / 4);
    switch (act.type) {
      case 'talk': {
        // gesticulate with the front arm, but never sweep it across the face:
        // a raised arm (ua1 > 90) only waves a little, a low arm can bend freely.
        const raised = pose.ua1 > 90;
        // an arm already reaching forward (holding, pointing, buying) only moves a little
        const ua1 = pose.ua1 + Math.sin(f / 3.1 + seed) * (raised ? 8 : pose.ua1 > 60 ? 10 : 22) * k * env;
        let la1 = pose.la1 + (raised ? 0 : (Math.sin(f / 2.4 + 1 + seed) * 0.5 + 0.5) * 35 * k * env);
        if (raised && pose.ua1 + pose.la1 <= 175) la1 = Math.min(la1, 175 - ua1);
        // a low arm may bend while talking, but the hand never swings up to the face
        if (!raised) la1 = Math.min(la1, Math.max(pose.la1, 110 - ua1));
        pose = {
          ...pose,
          ua1,
          la1,
          head: pose.head + Math.sin(f / 4.2) * 5 * k * env,
          torso: pose.torso + Math.sin(f / 5) * 2 * k * env,
        };
        break;
      }
      case 'nod':
        pose = {...pose, head: pose.head + Math.sin(f / 2.2) * 9 * k * env};
        break;
      case 'sway':
        tilt += Math.sin(f / 9 + seed) * 3 * k * env;
        break;
      case 'tremble':
        xOff += Math.sin(f * 2.7) * 5 * k * env;
        pose = {...pose, head: pose.head + Math.sin(f * 3.1) * 3 * env};
        break;
      case 'dance': {
        const s = Math.sin(f / 3.3);
        const c = Math.cos(f / 3.3);
        // front arm swings low (25°..85°, bent elbow) and the back arm goes up behind the head: the face stays visible
        pose = {
          ...pose,
          ua1: 55 + s * 30,
          la1: 40 + c * 30,
          ua2: 150 - s * 30,
          la2: 25 - c * 20,
          torso: s * 8,
          head: -6 + c * 6,
          ul1: 12 + Math.max(0, s) * 30,
          ll1: -Math.max(0, s) * 50,
          ul2: -12 + Math.max(0, -s) * 30,
          ll2: -Math.max(0, -s) * 50,
        };
        yOff -= Math.abs(s) * 26 * k;
        tilt += s * 5;
        break;
      }
      case 'jump': {
        // anticipation (squash) -> air (stretch) -> landing (squash)
        const h = 160 * k;
        if (p < 0.18) {
          const q = p / 0.18;
          sy *= 1 - 0.18 * Math.sin(q * Math.PI);
          sx *= 1 + 0.12 * Math.sin(q * Math.PI);
        } else if (p < 0.82) {
          const q = (p - 0.18) / 0.64;
          yOff -= Math.sin(q * Math.PI) * h;
          sy *= 1 + 0.12 * Math.cos(q * Math.PI) * (q < 0.5 ? 1 : -0.5);
          // arms: back arm up (behind the head), front arm forward -> the face stays visible in the air
          pose = {...pose, ua1: 95, la1: 55, ua2: 165, la2: 12, ul1: 30, ll1: -60, ul2: -10, ll2: -40};
        } else {
          const q = (p - 0.82) / 0.18;
          sy *= 1 - 0.2 * Math.sin(q * Math.PI);
          sx *= 1 + 0.14 * Math.sin(q * Math.PI);
        }
        break;
      }
      case 'fall': {
        // tip over like a plank, with a little bounce
        const q = Math.min(1, p * 2.2);
        const bounce = q < 1 ? q * q : 1 - Math.sin((p * 2.2 - 1) * 8) * 0.05 * Math.max(0, 1 - (p * 2.2 - 1));
        tilt += -90 * facing * bounce * k;
        break;
      }
      case 'walk':
        pose = withWalk(pose, f / 16, k);
        yOff -= Math.abs(Math.sin((f / 16) * Math.PI * 2)) * 6;
        break;
      case 'pop': {
        const s = 1 + 0.16 * Math.sin(Math.min(1, p * 2) * Math.PI) * (1 - p);
        sx *= s;
        sy *= s;
        break;
      }
    }
  }
  // living idle: subtle bob so nobody is ever frozen (only upward: feet never sink into the floor)
  yOff -= (1 + Math.sin((frame + seed * 13) / 11)) * 1.5;
  // foot planting: pose blends (ease-out-back overshoot, hip drop before the knees bend…) can push a foot
  // below the floor for a few frames -> lift the whole body so the lowest foot stays ON the floor.
  // (feet are measured AFTER the body tilt: a sway rotates a forward foot into the floor)
  if (Math.abs(pose.rot) < 1) {
    const rig = solveRig(pose);
    const k = a.size / RIG_HEIGHT;
    const tr = (tilt * Math.PI) / 180;
    const footY = (p: {x: number; y: number}) => (Math.sin(tr) * p.x * facing + Math.cos(tr) * p.y) * k * sy;
    const below = Math.max(footY(rig.foot1), footY(rig.foot2));
    if (below > 0) yOff -= below;
  }
  const x = x0 + xOff;
  const ht = headTop(x, a.y + yOff, a.size * sy, pose, facing);
  return {x, y: a.y, yOff, size: a.size, facing, pose, face, tilt, sx, sy, head: ht};
};

/** SVG body of the actor (inside an <svg> 1080x1920). */
export const Actor: React.FC<{a: ActorDef; frame: number; opacity?: number}> = ({a, frame, opacity = 1}) => {
  const s = actorState(a, frame);
  return (
    <g transform={`translate(${s.x} ${s.y + s.yOff}) scale(${s.sx} ${s.sy}) translate(${-s.x} ${-(s.y + s.yOff)})`} opacity={opacity}>
      <ellipse cx={s.x} cy={s.y + 4} rx={(s.size / 360) * 70 * (1 + s.yOff / 600)} ry={(s.size / 360) * 12} fill="#000" opacity={0.28 * (1 + s.yOff / 400)} />
      <Stickman
        x={s.x}
        y={s.y + s.yOff}
        size={s.size}
        facing={s.facing}
        pose={s.pose}
        face={s.face}
        look={lookOf(a.cast)}
        seed={a.seed ?? 1}
        shadow={false}
        tilt={s.tilt}
        holding={a.holding}
      />
    </g>
  );
};
