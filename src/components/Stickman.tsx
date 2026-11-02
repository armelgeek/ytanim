import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {rand} from '../lib/timing';
import {Face, Pose, POSES} from './poses';

// ---------------------------------------------------------------- rig dimensions (local px)
const LEG_U = 72;
const LEG_L = 74;
const LEGS = LEG_U + LEG_L;
const TORSO = 116;
const NECK = 8;
const HEAD_R = 46;
const ARM_U = 62;
const ARM_L = 60;
const LIMB = 28;
const TORSO_W = 40;
const OUT = 5.5;
/** Standing height in local units (feet to top of head). */
export const RIG_HEIGHT = LEGS + TORSO + NECK + HEAD_R * 2;

export type Look = {
  body: string;
  shade: string;
  head?: string;
  outline?: string;
  scarf?: string;
  cape?: string;
  glasses?: boolean;
  tie?: string;
  shoes?: string;
  crown?: boolean;
};

export const LOOKS = {
  /** The "smart one": white, blue scarf */
  hero: {body: '#f6f6f8', shade: '#cfd2db', scarf: C.blue, shoes: '#23252d'},
  /** Hero + cape (the 1%) */
  heroCape: {body: '#f6f6f8', shade: '#cfd2db', scarf: C.blue, cape: C.blue, shoes: '#23252d'},
  /** Average person: grey */
  average: {body: '#a9abb4', shade: '#868893'},
  /** Broke / struggling: dark hoodie, pale head */
  broke: {body: '#4a4c57', shade: '#363841', head: '#b8bac3'},
  /** Rich: white + gold scarf + shades */
  rich: {body: '#f6f6f8', shade: '#cfd2db', scarf: C.gold, glasses: true, shoes: '#23252d'},
  /** Office worker: grey + red tie */
  worker: {body: '#a9abb4', shade: '#868893', tie: '#d33b3b'},
  /** Villain / debt collector */
  dark: {body: '#26272e', shade: '#1b1c21', head: '#3a3b44', glasses: true},
} satisfies Record<string, Look>;

export type LookName = keyof typeof LOOKS;

type Pt = {x: number; y: number};
const rad = (d: number) => (d * Math.PI) / 180;
const dirDown = (a: number): Pt => ({x: Math.sin(rad(a)), y: Math.cos(rad(a))});
const add = (p: Pt, d: Pt, k: number): Pt => ({x: p.x + d.x * k, y: p.y + d.y * k});
const pts = (...p: Pt[]) => p.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' ');

/** Forward kinematics: joint positions in local space (ground = y 0, x 0 = feet center). */
export const solveRig = (pose: Pose) => {
  const hip: Pt = {x: pose.x, y: -LEGS + pose.y};
  const up: Pt = {x: Math.sin(rad(pose.torso)), y: -Math.cos(rad(pose.torso))};
  const neck = add(hip, up, TORSO);
  const shoulder = add(hip, up, TORSO * 0.9);
  const headUp: Pt = {x: Math.sin(rad(pose.torso + pose.head)), y: -Math.cos(rad(pose.torso + pose.head))};
  const head = add(neck, headUp, NECK + HEAD_R - 6);
  const sh2 = {x: shoulder.x - 5, y: shoulder.y + 2};
  const hip2 = {x: hip.x - 5, y: hip.y};
  const elbow1 = add(shoulder, dirDown(pose.ua1), ARM_U);
  const hand1 = add(elbow1, dirDown(pose.ua1 + pose.la1), ARM_L);
  const elbow2 = add(sh2, dirDown(pose.ua2), ARM_U);
  const hand2 = add(elbow2, dirDown(pose.ua2 + pose.la2), ARM_L);
  const knee1 = add(hip, dirDown(pose.ul1), LEG_U);
  const foot1 = add(knee1, dirDown(pose.ul1 + pose.ll1), LEG_L);
  const knee2 = add(hip2, dirDown(pose.ul2), LEG_U);
  const foot2 = add(knee2, dirDown(pose.ul2 + pose.ll2), LEG_L);
  return {
    hip,
    hip2,
    neck,
    shoulder,
    sh2,
    head,
    headAngle: pose.torso + pose.head,
    elbow1,
    hand1,
    elbow2,
    hand2,
    knee1,
    foot1,
    knee2,
    foot2,
    shin1: pose.ul1 + pose.ll1,
    shin2: pose.ul2 + pose.ll2,
  };
};
export type Rig = ReturnType<typeof solveRig>;

const Chain: React.FC<{points: Pt[]; w: number; color: string; outline: string}> = ({points, w, color, outline}) => (
  <>
    <polyline points={pts(...points)} fill="none" stroke={outline} strokeWidth={w + OUT * 2} strokeLinecap="round" strokeLinejoin="round" />
    <polyline points={pts(...points)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  </>
);

const Shoe: React.FC<{at: Pt; shin: number; color: string; outline: string}> = ({at, shin, color, outline}) => {
  // toe direction = shin direction rotated 90° forward
  const a = -shin; // svg rotation: shin 0 -> foot horizontal
  return (
    <g transform={`translate(${at.x} ${at.y}) rotate(${a})`}>
      <ellipse cx={8} cy={2} rx={20} ry={11} fill={color} stroke={outline} strokeWidth={OUT} />
    </g>
  );
};

// ---------------------------------------------------------------- face
type EyeSpec = {cx: number; cy: number; outer: 1 | -1};

const lidPath = (cx: number, cy: number, rx: number, ry: number, depth: number) => {
  const ly = cy - ry + depth;
  const k = Math.min(1, Math.abs(ly - cy) / ry);
  const w = rx * Math.sqrt(1 - k * k);
  const large = ly > cy ? 1 : 0;
  return {d: `M ${cx - w} ${ly} A ${rx} ${ry} 0 ${large} 1 ${cx + w} ${ly} Z`, ly, w};
};

const Eye: React.FC<{e: EyeSpec; face: Face; skin: string; ink: string; blink: boolean; look: number}> = ({
  e,
  face,
  skin,
  ink,
  blink,
  look,
}) => {
  const {cx, cy, outer} = e;
  if (face === 'happy' || (face === 'wink' && outer === 1)) {
    return <path d={`M ${cx - 9} ${cy + 4} Q ${cx} ${cy - 10} ${cx + 9} ${cy + 4}`} fill="none" stroke={ink} strokeWidth={4.5} strokeLinecap="round" />;
  }
  if (face === 'sleep' || blink) {
    return <path d={`M ${cx - 9} ${cy + 1} Q ${cx} ${cy + 8} ${cx + 9} ${cy + 1}`} fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" />;
  }
  const big = face === 'shock';
  const rx = big ? 11.5 : 9.5;
  const ry = big ? 13.5 : 11;
  const pr = big ? 3.2 : 4.8;
  const lid =
    face === 'smug' ? 0.5 : face === 'tired' ? 0.62 : face === 'sad' || face === 'angry' ? 0.38 : 0;
  const slant = face === 'sad' ? 16 * outer : face === 'angry' ? -20 * outer : 0;
  const lp = lid ? lidPath(cx, cy, rx + 1.5, ry + 1.5, lid * (ry + 1.5) * 2) : null;
  const pupilDy = face === 'sad' || face === 'tired' ? 3 : face === 'smug' ? 3 : 0;
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" stroke={ink} strokeWidth={3} />
      <circle cx={cx + 2.5 + look} cy={cy + 1 + pupilDy} r={pr} fill={ink} />
      {lp && (
        <g transform={`rotate(${slant} ${cx} ${cy})`}>
          <path d={lp.d} fill={skin} />
          <line x1={cx - lp.w} y1={lp.ly} x2={cx + lp.w} y2={lp.ly} stroke={ink} strokeWidth={3.6} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

const FaceView: React.FC<{face: Face; skin: string; ink: string; blink: boolean; glasses?: boolean; look: number}> = ({
  face,
  skin,
  ink,
  blink,
  glasses,
  look,
}) => {
  const eyes: EyeSpec[] = [
    {cx: 4, cy: -4, outer: -1},
    {cx: 26, cy: -4, outer: 1},
  ];
  return (
    <g>
      {glasses ? (
        <g>
          <path d="M -8 -12 L 38 -12 L 37 -2 Q 34 6 27 6 Q 20 6 17 -3 L 13 -3 Q 10 6 3 6 Q -5 6 -7 -2 Z" fill={ink} />
          <path d="M 22 -9 L 30 -9" stroke="#ffffff55" strokeWidth={2.5} strokeLinecap="round" />
          <path d="M -8 -11 L -30 -16" stroke={ink} strokeWidth={4} strokeLinecap="round" />
        </g>
      ) : (
        eyes.map((e) => <Eye key={e.cx} e={e} face={face} skin={skin} ink={ink} blink={blink} look={look} />)
      )}
      {face === 'happy' && <path d="M 6 16 Q 19 32 33 13 Z" fill={ink} stroke={ink} strokeWidth={3} strokeLinejoin="round" />}
      {face === 'shock' && <ellipse cx={19} cy={24} rx={6} ry={8} fill={ink} />}
      {face === 'sad' && <path d="M 8 26 Q 18 18 29 25" fill="none" stroke={ink} strokeWidth={3.5} strokeLinecap="round" />}
      {face === 'angry' && <path d="M 9 24 L 28 21" stroke={ink} strokeWidth={3.5} strokeLinecap="round" />}
      {face === 'wink' && <path d="M 9 19 Q 19 27 30 18" fill="none" stroke={ink} strokeWidth={3.5} strokeLinecap="round" />}
      {(face === 'shock' || face === 'tired') && (
        <path d="M -30 -30 Q -24 -18 -30 -14 Q -36 -18 -30 -30 Z" fill="#7fd0ff" stroke={ink} strokeWidth={2.5} />
      )}
    </g>
  );
};

// ---------------------------------------------------------------- component
export type StickmanProps = {
  /** ground point (between the feet) in parent coordinates */
  x: number;
  y: number;
  /** standing height in px (default 360) */
  size?: number;
  facing?: 1 | -1;
  pose?: Pose;
  face?: Face;
  look?: LookName | Look;
  /** breathing / blinking */
  idle?: boolean;
  seed?: number;
  opacity?: number;
  shadow?: boolean;
  /** pupils offset (-3..3) */
  gaze?: number;
  /** render something in the hand: receives the rig (local coords) */
  holding?: (rig: Rig) => React.ReactNode;
  /** extra rotation of the whole character (deg) around the feet */
  tilt?: number;
};

export const Stickman: React.FC<StickmanProps> = ({
  x,
  y,
  size = 360,
  facing = 1,
  pose = POSES.stand,
  face = 'smug',
  look = 'hero',
  idle = true,
  seed = 1,
  opacity = 1,
  shadow = true,
  gaze = 0,
  holding,
  tilt = 0,
}) => {
  const frame = useCurrentFrame();
  const L: Look = typeof look === 'string' ? LOOKS[look] : look;
  const ink = L.outline ?? C.ink;
  const skin = L.head ?? L.body;
  const s = size / RIG_HEIGHT;

  // idle life: breathing + blink
  const br = idle ? Math.sin((frame + seed * 37) / 16) : 0;
  const pz: Pose = {
    ...pose,
    torso: pose.torso + br * 1.2,
    head: pose.head + br * 1.5,
    ua1: pose.ua1 + br * 2,
    ua2: pose.ua2 - br * 2,
  };
  const r = solveRig(pz);
  const period = 95 + Math.floor(rand(seed) * 60);
  const blink = idle && (frame + Math.floor(rand(seed, 2) * period)) % period < 4;

  // cape wave
  const wave = Math.sin((frame + seed * 13) / 7) * 10;

  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s * facing} ${s})`} opacity={opacity}>
      {shadow && Math.abs(pose.rot) < 30 && <ellipse cx={r.hip.x} cy={4} rx={70} ry={12} fill="#000" opacity={0.35} />}
      <g transform={`rotate(${pose.rot} ${r.hip.x} ${r.hip.y})`}>
        {L.cape && (
          <path
            d={`M ${r.neck.x + 6} ${r.neck.y + 4}
                Q ${r.neck.x - 40 - wave} ${r.hip.y - 30} ${r.hip.x - 78 - wave * 1.6} ${r.hip.y + 64}
                Q ${r.hip.x - 40 - wave} ${r.hip.y + 52} ${r.hip.x - 8} ${r.hip.y + 40}
                Q ${r.neck.x - 4} ${r.hip.y - 30} ${r.neck.x + 14} ${r.neck.y + 10} Z`}
            fill={L.cape}
            stroke={ink}
            strokeWidth={OUT}
            strokeLinejoin="round"
          />
        )}
        {/* back limbs */}
        <Chain points={[r.hip2, r.knee2, r.foot2]} w={LIMB} color={L.shade} outline={ink} />
        {L.shoes && <Shoe at={r.foot2} shin={r.shin2} color={L.shoes} outline={ink} />}
        <Chain points={[r.sh2, r.elbow2, r.hand2]} w={LIMB - 1} color={L.shade} outline={ink} />
        {/* front leg + torso merged silhouette */}
        <polyline points={pts(r.hip, r.knee1, r.foot1)} fill="none" stroke={ink} strokeWidth={LIMB + OUT * 2} strokeLinecap="round" strokeLinejoin="round" />
        <line x1={r.hip.x} y1={r.hip.y} x2={r.neck.x} y2={r.neck.y} stroke={ink} strokeWidth={TORSO_W + OUT * 2} strokeLinecap="round" />
        <polyline points={pts(r.hip, r.knee1, r.foot1)} fill="none" stroke={L.body} strokeWidth={LIMB} strokeLinecap="round" strokeLinejoin="round" />
        <line x1={r.hip.x} y1={r.hip.y} x2={r.neck.x} y2={r.neck.y} stroke={L.body} strokeWidth={TORSO_W} strokeLinecap="round" />
        {L.shoes && <Shoe at={r.foot1} shin={r.shin1} color={L.shoes} outline={ink} />}
        {L.tie && (
          <g transform={`rotate(${pose.torso} ${r.neck.x} ${r.neck.y})`}>
            <path
              d={`M ${r.neck.x + 10} ${r.neck.y + 10} l 9 0 l -2 8 l 6 44 l -9 12 l -6 -12 l 4 -44 Z`}
              fill={L.tie}
              stroke={ink}
              strokeWidth={3}
              strokeLinejoin="round"
            />
          </g>
        )}
        {/* head */}
        <g transform={`translate(${r.head.x} ${r.head.y}) rotate(${r.headAngle})`}>
          <circle r={HEAD_R} fill={skin} stroke={ink} strokeWidth={OUT} />
          <path d={`M ${-HEAD_R + 10} ${10} A ${HEAD_R - 6} ${HEAD_R - 6} 0 0 0 ${8} ${HEAD_R - 7}`} fill="none" stroke="#00000014" strokeWidth={10} strokeLinecap="round" />
          <FaceView face={face} skin={skin} ink={ink} blink={blink} glasses={L.glasses} look={gaze} />
          {L.crown && (
            <path d="M -26 -36 L -30 -66 L -14 -52 L 0 -72 L 14 -52 L 30 -66 L 26 -36 Z" fill={C.gold} stroke={ink} strokeWidth={4} strokeLinejoin="round" />
          )}
        </g>
        {/* scarf */}
        {L.scarf && (
          <g transform={`rotate(${pose.torso} ${r.neck.x} ${r.neck.y})`}>
            <path
              d={`M ${r.neck.x - 6} ${r.neck.y + 4} q ${-18 - wave * 0.6} 16 ${-30 - wave} 48 l 16 4 q 8 -24 ${22 + wave * 0.3} -40 Z`}
              fill={L.scarf}
              stroke={ink}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
            <rect x={r.neck.x - 30} y={r.neck.y - 12} width={62} height={24} rx={12} fill={L.scarf} stroke={ink} strokeWidth={OUT} />
            <path d={`M ${r.neck.x - 20} ${r.neck.y - 4} L ${r.neck.x + 20} ${r.neck.y - 4}`} stroke="#ffffff44" strokeWidth={4} strokeLinecap="round" />
          </g>
        )}
        {/* front arm */}
        <Chain points={[r.shoulder, r.elbow1, r.hand1]} w={LIMB - 1} color={L.body} outline={ink} />
        {holding && holding(r)}
      </g>
    </g>
  );
};

/** Where a point of the rig lands in parent coordinates (to attach bubbles, particles…). */
export const rigToWorld = (p: Pt, x: number, y: number, size = 360, facing: 1 | -1 = 1): Pt => {
  const s = size / RIG_HEIGHT;
  return {x: x + p.x * s * facing, y: y + p.y * s};
};

export const headTop = (x: number, y: number, size = 360, pose: Pose = POSES.stand, facing: 1 | -1 = 1): Pt => {
  const r = solveRig(pose);
  return rigToWorld({x: r.head.x, y: r.head.y - HEAD_R}, x, y, size, facing);
};
