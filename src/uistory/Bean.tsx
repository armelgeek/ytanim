// The « IMAGINE… » cast: round "bean" people (one rounded body, big expressive face, noodle arms).
// Expressions carry the comedy: cringe teeth, sweat drops, blush, darting eyes. All vector, deterministic.
import React from 'react';
import {rand} from '../lib/timing';
import {COL, FONT, INK} from './theme';

export type BeanFace =
  | 'neutral'
  | 'smile'
  | 'happy'
  | 'shock'
  | 'cringe'
  | 'panic'
  | 'sad'
  | 'smug'
  | 'angry'
  | 'focus'
  | 'deadpan'
  | 'worried'
  | 'puff'
  | 'relief'
  | 'oh'
  | 'tongue';
/** shoulder angle `a` (deg, 0 = hanging down, 90 = horizontal outwards, 160 = raised) + elbow bend `b` (deg) */
export type Arm = {a: number; b?: number};

export type BeanProps = {
  x: number;
  y: number;
  s?: number;
  color: string;
  shade?: string;
  face?: BeanFace;
  look?: [number, number];
  t: number;
  seed?: number;
  sweat?: number;
  blush?: number;
  armL?: Arm;
  armR?: Arm;
  phone?: 'L' | 'R';
  acc?: {tie?: string; bun?: string; curl?: boolean; glasses?: boolean; mustache?: boolean; hair?: string; fangs?: boolean; lashes?: boolean};
  tag?: string;
  tagColor?: string;
  legs?: boolean;
  squash?: number;
  rot?: number;
  opacity?: number;
  /** clean comic look: no hard offset shadow, no side shade */
  flat?: boolean;
  /** body continues straight down to this y (local units, e.g. 900) instead of a rounded bottom: for close-ups cut by the frame */
  ext?: number;
  /** draw only part of the bean (to slip a desk between the body and the arms): body = no arms, arms = arms + item only, hands = item + hands only */
  part?: 'all' | 'body' | 'arms' | 'hands';
  /** outline weight factor (1 = default). Close-ups use < 1 so the ink line keeps a constant weight on screen */
  line?: number;
  /** drawn in local units between the arm strokes and the hands (e.g. the back of a phone held with both hands) */
  item?: React.ReactNode;
};

const BODY = 'M -120 -262 A 120 120 0 0 1 120 -262 L 120 -44 Q 120 0 78 0 L -78 0 Q -120 0 -120 -44 Z';
/** y of the upper lip at x = -15 / +15 for the faces that show the boss's little fangs */
const FANG_Y: Partial<Record<BeanFace, [number, number]>> = {smile: [-179, -179], smug: [-179, -183], neutral: [-181, -181], deadpan: [-182, -182]};
/** upper eyelid: the part of the eye ellipse above y = cy + cut */
const lid = (cx: number, cy: number, rx: number, ry: number, cut: number) => {
  const dx = (rx + 1) * Math.sqrt(Math.max(0, 1 - (cut / (ry + 1)) ** 2));
  return `M ${cx - dx} ${cy + cut} A ${rx + 1} ${ry + 1} 0 0 1 ${cx + dx} ${cy + cut} Z`;
};
const bodyPath = (ext?: number) => (ext ? `M -120 -262 A 120 120 0 0 1 120 -262 L 120 ${ext} L -120 ${ext} Z` : BODY);

const armPts = (side: number, arm: Arm) => {
  const sx = side * 108;
  const sy = -150;
  const a1 = (arm.a * Math.PI) / 180;
  const a2 = ((arm.a - (arm.b ?? 0)) * Math.PI) / 180;
  const ex = sx + side * Math.sin(a1) * 82;
  const ey = sy + Math.cos(a1) * 82;
  const hx = ex + side * Math.sin(a2) * 78;
  const hy = ey + Math.cos(a2) * 78;
  return {sx, sy, ex, ey, hx, hy};
};

export const Bean: React.FC<BeanProps> = ({
  x,
  y,
  s = 1,
  color,
  shade,
  face = 'neutral',
  look = [0, 0],
  t,
  seed = 1,
  sweat = 0,
  blush = 0,
  armL = {a: 12, b: 0},
  armR = {a: 12, b: 0},
  phone,
  acc = {},
  tag,
  tagColor = COL.yellow,
  legs = true,
  squash = 1,
  rot = 0,
  opacity = 1,
  flat = false,
  ext,
  part = 'all',
  item,
  line = 1,
}) => {
  const L = line;
  const body = bodyPath(ext);
  const id = `bean${seed}`;
  const breathe = 1 + 0.018 * Math.sin(t * 2.6 + seed);
  // blink: deterministic, ~every 3 s, 4 frames
  const cycle = 3.1 + seed * 0.37;
  const k = Math.floor(t / cycle);
  const tin = t - k * cycle;
  const blinkAt = 0.4 + rand(k, seed) * (cycle - 1);
  const blink = tin > blinkAt && tin < blinkAt + 0.13 && face !== 'happy' && face !== 'relief';
  const wide = face === 'shock' || face === 'panic' || face === 'cringe' || face === 'puff';
  const erx = wide ? 38 : 33;
  const ery = wide ? 46 : 41;
  const pr = face === 'shock' || face === 'panic' ? 11 : face === 'cringe' ? 13 : 16;
  const lx = look[0] * (erx - pr - 6);
  const ly = look[1] * (ery - pr - 8);
  const sh = shade ?? '#0002';

  const brows = (() => {
    const by = -334;
    switch (face) {
      case 'cringe':
      case 'panic':
      case 'sad':
      case 'worried':
        return [-1, 1].map((sd) => <line key={sd} x1={sd * 22} y1={by - 16} x2={sd * 78} y2={by + 6} stroke={INK} strokeWidth={11 * L} strokeLinecap="round" />);
      case 'angry':
      case 'focus':
      case 'tongue':
        return [-1, 1].map((sd) => <line key={sd} x1={sd * 22} y1={by + 10} x2={sd * 78} y2={by - 10} stroke={INK} strokeWidth={11 * L} strokeLinecap="round" />);
      case 'deadpan':
        return [-1, 1].map((sd) => <line key={sd} x1={sd * 22} y1={by + 14} x2={sd * 80} y2={by + 14} stroke={INK} strokeWidth={11 * L} strokeLinecap="round" />);
      case 'shock':
      case 'puff':
      case 'oh':
        return [-1, 1].map((sd) => <path key={sd} d={`M ${sd * 20} ${by - 22} Q ${sd * 50} ${by - 40} ${sd * 80} ${by - 20}`} stroke={INK} strokeWidth={11 * L} strokeLinecap="round" fill="none" />);
      case 'smug':
        return [
          <line key="l" x1={-78} y1={by - 2} x2={-22} y2={by + 2} stroke={INK} strokeWidth={11 * L} strokeLinecap="round" />,
          <path key="r" d={`M 22 ${by - 10} Q 50 ${by - 34} 80 ${by - 18}`} stroke={INK} strokeWidth={11 * L} strokeLinecap="round" fill="none" />,
        ];
      case 'relief':
        return [-1, 1].map((sd) => <path key={sd} d={`M ${sd * 22} ${by - 4} Q ${sd * 50} ${by - 18} ${sd * 78} ${by - 2}`} stroke={INK} strokeWidth={11 * L} strokeLinecap="round" fill="none" />);
      default:
        return [-1, 1].map((sd) => <line key={sd} x1={sd * 24} y1={by - 4} x2={sd * 76} y2={by - 6} stroke={INK} strokeWidth={11 * L} strokeLinecap="round" />);
    }
  })();

  const eyes = [-1, 1].map((sd) => {
    const cx = sd * 52;
    const cy = -268;
    if (face === 'happy')
      return <path key={sd} d={`M ${cx - 26} ${cy + 8} Q ${cx} ${cy - 26} ${cx + 26} ${cy + 8}`} stroke={INK} strokeWidth={11 * L} strokeLinecap="round" fill="none" />;
    if (face === 'relief')
      return <path key={sd} d={`M ${cx - 26} ${cy - 4} Q ${cx} ${cy + 20} ${cx + 26} ${cy - 4}`} stroke={INK} strokeWidth={11 * L} strokeLinecap="round" fill="none" />;
    return (
      <g key={sd}>
        <ellipse cx={cx} cy={cy} rx={erx} ry={blink ? 4 : ery} fill={COL.white} stroke={INK} strokeWidth={8 * L} />
        {!blink && (
          <>
            <circle cx={cx + lx} cy={cy + ly} r={pr} fill={INK} />
            <circle cx={cx + lx + pr * 0.35} cy={cy + ly - pr * 0.4} r={pr * 0.32} fill={COL.white} />
          </>
        )}
        {acc.lashes && (
          <g stroke={INK} strokeWidth={7 * L} strokeLinecap="round">
            <line x1={cx + sd * erx * 0.62} y1={cy - ery * 0.78} x2={cx + sd * (erx + 10)} y2={cy - ery - 4} />
            <line x1={cx + sd * erx * 0.88} y1={cy - ery * 0.45} x2={cx + sd * (erx + 18)} y2={cy - ery * 0.62} />
          </g>
        )}
        {face === 'deadpan' && !blink && <path d={lid(cx, cy, erx, ery, 2)} fill={color} stroke={INK} strokeWidth={8 * L} strokeLinejoin="round" />}
        {face === 'smug' && !blink && <path d={lid(cx, cy, erx, ery, -4)} fill={color} stroke={INK} strokeWidth={8 * L} strokeLinejoin="round" />}
      </g>
    );
  });

  const mouth = (() => {
    const my = -186;
    switch (face) {
      case 'smile':
        return <path d={`M -40 ${my - 8} Q 0 ${my + 28} 40 ${my - 8}`} stroke={INK} strokeWidth={10 * L} strokeLinecap="round" fill="none" />;
      case 'happy':
        return (
          <g>
            <path d={`M -48 ${my - 12} Q 0 ${my + 58} 48 ${my - 12} Z`} fill="#5B1B24" stroke={INK} strokeWidth={9 * L} strokeLinejoin="round" />
            <ellipse cx={0} cy={my + 22} rx={18} ry={8} fill="#FF7A8F" />
          </g>
        );
      case 'shock':
        return <ellipse cx={0} cy={my + 4} rx={22} ry={30} fill="#3B1218" stroke={INK} strokeWidth={8 * L} />;
      case 'cringe':
        return (
          <g>
            <rect x={-60} y={my - 22} width={120} height={46} rx={14} fill={COL.white} stroke={INK} strokeWidth={8 * L} />
            <line x1={-60} y1={my + 1} x2={60} y2={my + 1} stroke={INK} strokeWidth={5 * L} />
            {[-30, 0, 30].map((d) => (
              <line key={d} x1={d} y1={my - 22} x2={d} y2={my + 24} stroke={INK} strokeWidth={5 * L} />
            ))}
          </g>
        );
      case 'panic':
        return <path d={`M -52 ${my} q 13 -15 26 0 t 26 0 t 26 0 t 26 0`} stroke={INK} strokeWidth={9 * L} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
      case 'sad':
        return <path d={`M -34 ${my + 12} Q 0 ${my - 16} 34 ${my + 12}`} stroke={INK} strokeWidth={10 * L} strokeLinecap="round" fill="none" />;
      case 'smug':
        return <path d={`M -30 ${my + 4} Q 8 ${my + 16} 40 ${my - 14}`} stroke={INK} strokeWidth={10 * L} strokeLinecap="round" fill="none" />;
      case 'angry':
        return <path d={`M -34 ${my + 10} Q 0 ${my - 6} 34 ${my + 10}`} stroke={INK} strokeWidth={10 * L} strokeLinecap="round" fill="none" />;
      case 'focus':
        return <line x1={-16} y1={my + 2} x2={16} y2={my + 2} stroke={INK} strokeWidth={10 * L} strokeLinecap="round" />;
      case 'deadpan':
        return <line x1={-34} y1={my + 4} x2={34} y2={my + 4} stroke={INK} strokeWidth={10 * L} strokeLinecap="round" />;
      case 'worried':
        return <path d={`M -26 ${my + 8} Q 0 ${my - 8} 26 ${my + 8}`} stroke={INK} strokeWidth={10 * L} strokeLinecap="round" fill="none" />;
      case 'oh':
        return <ellipse cx={0} cy={my + 2} rx={15} ry={19} fill="#3B1218" stroke={INK} strokeWidth={7 * L} />;
      case 'relief':
        return <ellipse cx={4} cy={my + 2} rx={11} ry={14} fill="#3B1218" stroke={INK} strokeWidth={7 * L} />;
      case 'tongue':
        return (
          <g>
            <path d={`M 34 ${my + 6} q 6 26 -10 28 q -16 0 -12 -26 Z`} fill="#FF7A8F" stroke={INK} strokeWidth={7 * L} strokeLinejoin="round" />
            <path d={`M -26 ${my + 2} Q 4 ${my + 12} 38 ${my - 2}`} stroke={INK} strokeWidth={10 * L} strokeLinecap="round" fill="none" />
          </g>
        );
      case 'puff':
        return (
          <g>
            {[-1, 1].map((sd) => (
              <circle key={sd} cx={sd * 80} cy={my - 10} r={34} fill={color} stroke={INK} strokeWidth={8 * L} />
            ))}
            <ellipse cx={0} cy={my + 2} rx={11} ry={8} fill={INK} />
          </g>
        );
      default:
        return <path d={`M -26 ${my} Q 0 ${my + 8} 26 ${my}`} stroke={INK} strokeWidth={10 * L} strokeLinecap="round" fill="none" />;
    }
  })();

  const drops = [
    [116, -332],
    [-114, -318],
    [94, -392],
  ]
    .slice(0, Math.round(sweat))
    .map(([dx, dy], i) => {
      const p = ((t + i * 0.37 + seed * 0.11) % 1.1) / 1.1;
      const o = p < 0.15 ? p / 0.15 : p > 0.75 ? (1 - p) / 0.25 : 1;
      return (
        <path key={i} transform={`translate(${dx} ${dy + p * 70}) scale(${0.9 + 0.3 * p})`} d="M 0 -22 Q 16 4 0 14 Q -16 4 0 -22 Z" fill="#9AD8FF" stroke={INK} strokeWidth={5 * L} opacity={o} />
      );
    });

  const armStroke = (side: number, a: Arm) => {
    const p = armPts(side, a);
    const d = `M ${p.sx} ${p.sy} Q ${p.ex} ${p.ey} ${p.hx} ${p.hy}`;
    return (
      <g key={`s${side}`}>
        <path d={d} stroke={INK} strokeWidth={18 + 16 * L} strokeLinecap="round" fill="none" />
        <path d={d} stroke={color} strokeWidth={18} strokeLinecap="round" fill="none" />
      </g>
    );
  };
  const hand = (side: number, a: Arm, holding: boolean) => {
    const p = armPts(side, a);
    return (
      <g key={`h${side}`}>
        {holding && (
          <g transform={`translate(${p.hx} ${p.hy - 34}) rotate(${side * -8})`}>
            <rect x={-30} y={-52} width={60} height={104} rx={12} fill={INK} />
            <rect x={-22} y={-42} width={44} height={80} rx={6} fill="#A9DCFF" />
          </g>
        )}
        <circle cx={p.hx} cy={p.hy} r={19} fill={color} stroke={INK} strokeWidth={7 * L} />
      </g>
    );
  };

  // tag above the head
  const tagW = tag ? tag.length * 30 + 44 : 0;

  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity}}>
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={body} />
        </clipPath>
      </defs>
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s}) scale(${1 / Math.sqrt(squash)} ${squash * breathe})`}>
        {(part === 'all' || part === 'body') && (
          <>
        {/* bun behind the head */}
        {acc.bun && <circle cx={58} cy={-388} r={46} fill={acc.bun} stroke={INK} strokeWidth={9 * L} />}
        {/* legs */}
        {legs &&
          [-1, 1].map((sd) => (
            <g key={sd}>
              <line x1={sd * 52} y1={-10} x2={sd * 56} y2={52} stroke={INK} strokeWidth={18 + 16 * L} strokeLinecap="round" />
              <line x1={sd * 52} y1={-10} x2={sd * 56} y2={52} stroke={color} strokeWidth={18} strokeLinecap="round" />
              <ellipse cx={sd * 66} cy={62} rx={40} ry={20} fill={INK} />
            </g>
          ))}
        {/* hard shadow + body */}
        {!flat && <path d={body} fill={INK} transform="translate(12 10)" />}
        <path d={body} fill={color} />
        <g clipPath={`url(#${id}-clip)`}>
          {!flat && <ellipse cx={150} cy={-180} rx={80} ry={300} fill={sh} />}
          {acc.hair && <path d="M -130 -250 L -130 -400 L 130 -400 L 130 -250 Q 96 -322 44 -306 Q 0 -340 -46 -306 Q -98 -322 -130 -250 Z" fill={acc.hair} stroke={INK} strokeWidth={8 * L} />}
        </g>
        <path d={body} fill="none" stroke={INK} strokeWidth={10 * L} />
        {!flat && <ellipse cx={-66} cy={-318} rx={14} ry={26} fill="#fff" opacity={0.45} transform="rotate(-25 -66 -318)" />}
        {acc.curl && <path d="M 0 -378 q 26 -54 -10 -70 q -26 -8 -14 22" stroke={INK} strokeWidth={10 * L} strokeLinecap="round" fill="none" />}
        {/* tie / collar */}
        {acc.tie && (
          <g>
            <path d="M -46 -136 L 0 -112 L -30 -96 Z" fill={COL.white} stroke={INK} strokeWidth={6 * L} strokeLinejoin="round" />
            <path d="M 46 -136 L 0 -112 L 30 -96 Z" fill={COL.white} stroke={INK} strokeWidth={6 * L} strokeLinejoin="round" />
            <path d="M -16 -116 L 16 -116 L 10 -96 L 26 -34 L 0 -8 L -26 -34 L -10 -96 Z" fill={acc.tie} stroke={INK} strokeWidth={6 * L} strokeLinejoin="round" />
          </g>
        )}
        {/* face */}
        {brows}
        {eyes}
        {acc.glasses && (
          <g fill="none" stroke={INK} strokeWidth={8 * L}>
            <rect x={-96} y={-312} width={88} height={86} rx={22} />
            <rect x={8} y={-312} width={88} height={86} rx={22} />
            <line x1={-8} y1={-276} x2={8} y2={-276} />
          </g>
        )}
        {blush > 0 &&
          [-1, 1].map((sd) => <ellipse key={sd} cx={sd * 86} cy={-208} rx={26} ry={13} fill="#FF6F9F" opacity={0.75 * blush} />)}
        {acc.mustache && <path d="M -46 -214 q 22 -20 46 -2 q 24 -18 46 2 q -20 26 -46 8 q -26 18 -46 -8 Z" fill={INK} />}
        {mouth}
        {acc.fangs && FANG_Y[face] && (
          <g fill={COL.white} stroke={INK} strokeWidth={5 * L} strokeLinejoin="round">
            {[-15, 15].map((fx, i) => (
              <path key={fx} d={`M ${fx - 8} ${FANG_Y[face]![i]} L ${fx + 8} ${FANG_Y[face]![i]} L ${fx} ${FANG_Y[face]![i] + 17} Z`} />
            ))}
          </g>
        )}
        {drops}
          </>
        )}
        {/* arms (in front) */}
        {(part === 'all' || part === 'arms') && [armStroke(-1, armL), armStroke(1, armR)]}
        {part !== 'body' && item}
        {part !== 'body' && [hand(-1, armL, phone === 'L'), hand(1, armR, phone === 'R')]}
        {/* tag */}
        {tag && part !== 'arms' && part !== 'hands' && (
          <g transform={`translate(0 ${acc.bun ? -500 : -470})`}>
            <path d="M -18 44 L 0 70 L 18 44 Z" fill={INK} />
            <rect x={-tagW / 2 + 8} y={-36} width={tagW} height={80} rx={16} fill={INK} />
            <rect x={-tagW / 2} y={-44} width={tagW} height={80} rx={16} fill={tagColor} stroke={INK} strokeWidth={7 * L} />
            <text x={0} y={14} textAnchor="middle" fontFamily={FONT.title} fontSize={46} fill={INK}>
              {tag}
            </text>
          </g>
        )}
      </g>
    </svg>
  );
};

// ------------------------------------------------------------------ inverse kinematics
const DEG = 180 / Math.PI;
/** arm angles that put the hand at local (hx, hy). bend +1 = elbow on the outer/lower side, -1 = the other way. */
export const reach = (side: 1 | -1, hx: number, hy: number, bend: 1 | -1 = 1): Arm => {
  const L1 = 82;
  const L2 = 78;
  let xo = (hx - side * 108) * side;
  let yd = hy + 150;
  const d0 = Math.hypot(xo, yd) || 1;
  const d = Math.min(Math.max(d0, Math.abs(L1 - L2) + 1), L1 + L2 - 0.5);
  xo *= d / d0;
  yd *= d / d0;
  const a1 = Math.atan2(xo, yd) + bend * Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
  const a2 = Math.atan2(xo - Math.sin(a1) * L1, yd - Math.cos(a1) * L1);
  return {a: a1 * DEG, b: (a1 - a2) * DEG};
};

// ------------------------------------------------------------------ arm poses
export const POSE = {
  rest: {armL: {a: 12, b: 0}, armR: {a: 12, b: 0}},
  /** phone in the right hand, near the chest */
  phone1: {armL: {a: 18, b: 40}, armR: {a: 22, b: 172}},
  /** phone held with both hands in front of the belly (typing) */
  phone2: {armL: {a: -20, b: 100}, armR: {a: -20, b: 100}},
  wave: {armL: {a: 150, b: 30}, armR: {a: 18, b: 20}},
  shrug: {armL: {a: 70, b: -60}, armR: {a: 70, b: -60}},
  handsUp: {armL: {a: 150, b: -10}, armR: {a: 150, b: -10}},
} satisfies Record<string, {armL: Arm; armR: Arm}>;

/** small thumb jitter for typing: returns the two arms */
export const typingArms = (t: number, on: boolean) => ({
  armL: {a: -20, b: 100 + (on ? Math.sin(t * 26) * 7 : 0)},
  armR: {a: -20, b: 100 + (on ? Math.sin(t * 26 + 2) * 7 : 0)},
});

// ------------------------------------------------------------------ the recurring cast of the pilot
export const CAST = {
  you: {color: '#FF9A3D', shade: '#00000022'},
  boss: {color: '#A9AEEA', shade: '#00000026'},
  colleague: {color: '#5BD8B0', shade: '#00000022'},
};
