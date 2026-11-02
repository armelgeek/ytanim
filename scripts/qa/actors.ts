// Frame-by-frame QA of a 2D "series" episode: detects the defects that make a video look amateur.
// Bundled and run by scripts/qa.mjs. Pure geometry: same rig math as the renderer (solveRig).
import {POSES, Pose} from '../../src/components/poses';
import {RIG_HEIGHT, solveRig} from '../../src/components/Stickman';
import {actorState, ActorDef} from '../../src/series/Actor';

type Pt = {x: number; y: number};
type Scene = {name: string; from: number; to: number; roles: (f: number) => {a: ActorDef; from?: number; to?: number}[]};
export type Issue = {kind: string; scene: string; who: string; frame: number; detail: string};

const HEAD_R = 46;
const ARM_HALF = (28 - 1) / 2 + 5.5; // front arm half thickness incl. outline (local px)
const INTENTIONAL_FACE_TOUCH = new Set(['handsOnHead', 'facepalm', 'think']);

const rot = (p: Pt, deg: number, c: Pt = {x: 0, y: 0}): Pt => {
  const a = (deg * Math.PI) / 180;
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  return {x: c.x + dx * Math.cos(a) - dy * Math.sin(a), y: c.y + dx * Math.sin(a) + dy * Math.cos(a)};
};
const segDist = (p: Pt, a: Pt, b: Pt) => {
  const vx = b.x - a.x;
  const vy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * vx + (p.y - a.y) * vy) / (vx * vx + vy * vy || 1)));
  return Math.hypot(p.x - a.x - vx * t, p.y - a.y - vy * t);
};

/** Same breathing as <Stickman idle>. */
const breathe = (pose: Pose, frame: number, seed: number): Pose => {
  const br = Math.sin((frame + seed * 37) / 16);
  return {...pose, torso: pose.torso + br * 1.2, head: pose.head + br * 1.5, ua1: pose.ua1 + br * 2, ua2: pose.ua2 - br * 2};
};

const keyName = (a: ActorDef, f: number) => {
  const ks = [...a.keys].sort((x, y) => x.at - y.at).filter((k) => k.at <= f);
  const k = ks[ks.length - 1] ?? a.keys[0];
  return typeof k?.pose === 'string' ? k.pose : 'custom';
};

export const checkScenes = (scenes: Scene[]): Issue[] => {
  const issues: Issue[] = [];
  for (const sc of scenes) {
    for (let f = sc.from; f <= sc.to; f++) {
      const roles = sc.roles(f).filter((r) => (r.from === undefined || f >= r.from) && (r.to === undefined || f <= r.to));
      const heads: {who: string; c: Pt; r: number}[] = [];
      const hands: {who: string; p: Pt}[] = [];
      for (const ro of roles) {
        const a = ro.a;
        const st = actorState(a, f);
        const pose = breathe(st.pose, f, a.seed ?? 1);
        const rig = solveRig(pose);
        const s = st.size / RIG_HEIGHT;
        const Y = st.y + st.yOff;
        const world = (p: Pt): Pt => {
          const p1 = rot(p, pose.rot, rig.hip);
          const q = rot({x: p1.x * s * st.facing, y: p1.y * s}, st.tilt);
          return {x: st.x + (q.x) * st.sx, y: Y + q.y * st.sy};
        };
        const who = a.cast.name;
        // 1. feet must never go below the floor (allow 3 px)
        for (const foot of [rig.foot1, rig.foot2]) {
          const w = world(foot);
          if (w.y > a.y + 3) issues.push({kind: 'FOOT_BELOW_FLOOR', scene: sc.name, who, frame: f, detail: `${(w.y - a.y).toFixed(0)} px`});
        }
        // 2. front arm over the eyes / mouth (unless the pose is meant to touch the face)
        if (!INTENTIONAL_FACE_TOUCH.has(keyName(a, f))) {
          const facePts = [
            {x: 4, y: -4},
            {x: 26, y: -4},
            {x: 19, y: 20},
          ].map((p) => {
            const r2 = rot(p, rig.headAngle);
            return {x: rig.head.x + r2.x, y: rig.head.y + r2.y};
          });
          const arm = [rig.shoulder, rig.elbow1, rig.hand1];
          for (const fp of facePts) {
            const d = Math.min(segDist(fp, arm[0], arm[1]), segDist(fp, arm[1], arm[2]));
            if (d < ARM_HALF + 6) {
              issues.push({kind: 'ARM_OVER_FACE', scene: sc.name, who, frame: f, detail: `pose ${keyName(a, f)}`});
              break;
            }
          }
        }
        heads.push({who, c: world(rig.head), r: HEAD_R * s});
        hands.push({who, p: world(rig.hand1)}, {who, p: world(rig.hand2)});
      }
      // 3b. a hand inside SOMEONE ELSE's face (crowded staging)
      for (const h of hands)
        for (const hd of heads) {
          if (h.who === hd.who) continue;
          const d = Math.hypot(h.p.x - hd.c.x, h.p.y - hd.c.y);
          if (d < hd.r + 6) issues.push({kind: 'HAND_IN_OTHER_FACE', scene: sc.name, who: `${h.who}->${hd.who}`, frame: f, detail: `${d.toFixed(0)} px`});
        }
      // 3. heads colliding (characters merging into each other)
      for (let i = 0; i < heads.length; i++)
        for (let j = i + 1; j < heads.length; j++) {
          const d = Math.hypot(heads[i].c.x - heads[j].c.x, heads[i].c.y - heads[j].c.y);
          if (d < (heads[i].r + heads[j].r) * 0.95) issues.push({kind: 'HEADS_COLLIDE', scene: sc.name, who: `${heads[i].who}+${heads[j].who}`, frame: f, detail: `${d.toFixed(0)} px`});
        }
    }
  }
  return issues;
};

export {POSES};
