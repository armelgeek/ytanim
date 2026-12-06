// The open space of the « IMAGINE… » pilot, drawn like a clean comic panel: white wall, flat colors, black ink
// lines of constant weight, NO drop shadows. World coordinates = the wide shot (1080 x 1920 at zoom 1):
// SARAH (left) and YOU share the front desk, the BOSS sits behind his own desk at the back right.
// Each piece is its own absolutely positioned <svg> so the cast can be layered between them.
import React from 'react';
import {COL, FONT, INK} from './theme';
import {clamp01, ease, popIn} from './kit';

/** ink line weight in world units */
export const LW = 7;

export const OFFICE = {
  you: {x: 558, y: 1247, s: 1.32},
  boss: {x: 878, y: 896, s: 1.05},
  sarah: {x: 196, y: 1134, s: 1.16},
  bossDesk: {x0: 650, top: 873},
  front: {top: 1095, edge: 1217},
  chairYou: {x0: 372, x1: 744, top: 960},
  chairSarah: {x0: 34, x1: 358, top: 940},
  clock: {x: 236, y: 400, r: 62},
  bossPhone: {x: 818, y: 892},
  sarahPhone: {x: 176, y: 1158},
};

/** bean outline factor that gives a LW-wide ink line in world units */
export const worldLine = (s: number) => LW / (10 * s);

const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style}}>
    {children}
  </svg>
);

const C = {
  bossDesk: '#D9C3A3',
  bossTop: '#EADCC6',
  deskTop: '#EFE6D9',
  deskFront: '#F7F2EA',
  drawer: '#FCF9F4',
  chair: '#4A76DE',
  paper: '#FFFFFF',
  binder: '#4F86E6',
  binder2: '#A7C8F3',
  laptop: '#B9BFCA',
  laptopEdge: '#D7DBE2',
};

// ---------------------------------------------------------------- back wall
export const WallClock: React.FC<{t: number; minutes: number}> = ({minutes}) => {
  const {x, y, r} = OFFICE.clock;
  const mA = (minutes / 60) * 360;
  const hA = ((14 + minutes / 60) / 12) * 360;
  return (
    <Svg>
      <circle cx={x} cy={y} r={r} fill={COL.white} stroke={INK} strokeWidth={LW} />
      {Array.from({length: 12}, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={x + Math.sin(a) * r * 0.72} y1={y - Math.cos(a) * r * 0.72} x2={x + Math.sin(a) * r * 0.84} y2={y - Math.cos(a) * r * 0.84} stroke={INK} strokeWidth={i % 3 ? 3 : 5} strokeLinecap="round" />;
      })}
      <line x1={x} y1={y} x2={x + Math.sin((hA * Math.PI) / 180) * r * 0.45} y2={y - Math.cos((hA * Math.PI) / 180) * r * 0.45} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x + Math.sin((mA * Math.PI) / 180) * r * 0.66} y2={y - Math.cos((mA * Math.PI) / 180) * r * 0.66} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <circle cx={x} cy={y} r={6} fill={INK} />
    </Svg>
  );
};

// ---------------------------------------------------------------- the boss's desk (behind)
export const BossDesk: React.FC = () => {
  const {x0, top} = OFFICE.bossDesk;
  const papers = [
    {h: 34, c: C.binder, w: 136, dx: 0},
    {h: 26, c: C.binder2, w: 128, dx: 6},
    {h: 12, c: C.paper, w: 120, dx: 2},
    {h: 12, c: C.paper, w: 120, dx: 9},
    {h: 12, c: C.paper, w: 120, dx: 4},
    {h: 12, c: C.paper, w: 120, dx: 10},
  ];
  let py = top;
  return (
    <Svg>
      <rect x={x0} y={top} width={1100} height={OFFICE.front.top - top + 40} fill={C.bossDesk} stroke={INK} strokeWidth={LW} />
      <rect x={x0} y={top} width={1100} height={30} fill={C.bossTop} stroke={INK} strokeWidth={LW} />
      {/* paper stack */}
      {papers.map((p, i) => {
        py -= p.h;
        return <rect key={i} x={668 + p.dx} y={py} width={p.w} height={p.h} rx={4} fill={p.c} stroke={INK} strokeWidth={5} />;
      })}
      {/* laptop seen from behind (generic, no logo) */}
      <path d={`M 952 ${top} L 968 ${top - 128} L 1150 ${top - 128} L 1166 ${top} Z`} fill={C.laptop} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
      <circle cx={1059} cy={top - 66} r={15} fill={COL.white} stroke={INK} strokeWidth={4} />
      <rect x={930} y={top - 8} width={250} height={14} rx={6} fill={C.laptopEdge} stroke={INK} strokeWidth={5} />
    </Svg>
  );
};

/** a phone lying flat on a desk (seen in perspective), buzzing when asked */
export const LyingPhone: React.FC<{x: number; y: number; t: number; color: string; buzz?: [number, number][]; hidden?: boolean; w?: number}> = ({x, y, t, color, buzz = [], hidden, w = 150}) => {
  if (hidden) return null;
  const on = buzz.some(([a, b]) => t >= a && t <= b);
  const j = on ? Math.sin(t * 95) * 5 : 0;
  const h = w * 0.24;
  return (
    <Svg>
      <g transform={`translate(${x + j} ${y})`}>
        <path d={`M ${-w / 2} ${h / 2} L ${w / 2 - 14} ${h / 2} L ${w / 2} ${-h / 2} L ${-w / 2 + 14} ${-h / 2} Z`} fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M ${-w / 2} ${h / 2} L ${w / 2 - 14} ${h / 2} L ${w / 2 - 14} ${h / 2 + 9} L ${-w / 2} ${h / 2 + 9} Z`} fill={INK} />
      </g>
      {on && <Vibe x={x} y={y - 4} w={w} t={t} size={1.15} />}
    </Svg>
  );
};

// ---------------------------------------------------------------- chairs + front desk
export const Chair: React.FC<{x0: number; x1: number; top: number}> = ({x0, x1, top}) => (
  <Svg>
    <rect x={x0} y={top} width={x1 - x0} height={OFFICE.front.top - top + 60} rx={52} fill={C.chair} stroke={INK} strokeWidth={LW} />
  </Svg>
);

export const FrontDesk: React.FC = () => {
  const {top, edge} = OFFICE.front;
  return (
    <Svg>
      <rect x={-500} y={top} width={2100} height={edge - top} fill={C.deskTop} stroke={INK} strokeWidth={LW} />
      <rect x={-500} y={edge} width={2100} height={1000} fill={C.deskFront} stroke={INK} strokeWidth={LW} />
      {[
        [110, 470],
        [610, 970],
      ].map(([a, b]) => (
        <g key={a}>
          <rect x={a} y={1440} width={b - a} height={640} rx={18} fill={C.drawer} stroke={INK} strokeWidth={LW} />
          <rect x={(a + b) / 2 - 64} y={1500} width={128} height={24} rx={12} fill={INK} />
        </g>
      ))}
    </Svg>
  );
};

// ---------------------------------------------------------------- comic FX (world or screen space)
/** vibration marks (( )) on both sides of an object centred at (x, y) */
export const Vibe: React.FC<{x: number; y: number; w: number; t: number; size?: number; lw?: number}> = ({x, y, w, t, size = 1, lw = LW}) => {
  const j = Math.sin(t * 70) * 3 * size;
  return (
    <g stroke={INK} strokeWidth={lw} strokeLinecap="round" fill="none">
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${x + sd * (w / 2 + 16 * size) + sd * j} ${y})`}>
          <path d={`M 0 ${-18 * size} q ${sd * 10 * size} ${18 * size} 0 ${36 * size}`} />
          <path d={`M ${sd * 16 * size} ${-28 * size} q ${sd * 14 * size} ${28 * size} 0 ${56 * size}`} />
        </g>
      ))}
    </g>
  );
};

/** 3 short strokes that radiate from (x, y): shock / surprise. side 1 = up-right, -1 = up-left */
export const Shock: React.FC<{x: number; y: number; t: number; at: number; out?: number; side?: 1 | -1; size?: number; lw?: number}> = ({x, y, t, at, out = 1e9, side = 1, size = 1, lw = LW}) => {
  if (t < at || t > out) return null;
  const p = popIn(t, at, 0.3);
  const jit = 1 + 0.06 * Math.sin((t - at) * 30);
  const base = side * 40;
  return (
    <g stroke={INK} strokeWidth={lw} strokeLinecap="round">
      {[-38, 0, 38].map((da) => {
        const a = ((base + da) * Math.PI) / 180;
        const r0 = 6 * size;
        const r1 = (r0 + 40 * size * p) * jit;
        return <line key={da} x1={x + Math.sin(a) * r0} y1={y - Math.cos(a) * r0} x2={x + Math.sin(a) * r1} y2={y - Math.cos(a) * r1} />;
      })}
    </g>
  );
};

/** exhale puff that leaves the mouth at (x, y) towards `dir` */
export const Puff: React.FC<{x: number; y: number; t: number; at: number; dir?: 1 | -1; size?: number; lw?: number}> = ({x, y, t, at, dir = 1, size = 1, lw = 5}) => {
  const p = clamp01((t - at) / 1.1);
  if (t < at || p >= 1) return null;
  const k = ease(t, at, 0.6);
  const cx = x + dir * (52 + 70 * k) * size;
  const o = 1 - p * p;
  return (
    <g opacity={o} stroke={INK} strokeWidth={lw} strokeLinecap="round">
      <line x1={x + dir * 14 * size} y1={y - 6 * size} x2={cx - dir * 34 * size} y2={y - 8 * size} />
      <line x1={x + dir * 18 * size} y1={y + 8 * size} x2={cx - dir * 30 * size} y2={y + 10 * size} />
      <g fill={COL.white} transform={`translate(${cx} ${y}) scale(${(0.7 + 0.5 * k) * size})`}>
        <circle cx={-14 * dir} cy={6} r={18} />
        <circle cx={6 * dir} cy={-10} r={20} />
        <circle cx={22 * dir} cy={8} r={16} />
        <circle cx={2 * dir} cy={12} r={14} stroke="none" />
      </g>
    </g>
  );
};

/** cartoon heart that beats out of the chest */
export const BeatingHeart: React.FC<{x: number; y: number; t: number; bpm: number; size?: number; lw?: number}> = ({x, y, t, bpm, size = 1, lw = LW}) => {
  const ph = (t * bpm) / 60;
  const f = ph - Math.floor(ph);
  const beat = f < 0.18 ? Math.sin((f / 0.18) * Math.PI) : 0;
  const sc = size * (1 + 0.28 * beat);
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <path d="M 0 34 C -60 -4 -52 -50 -22 -50 C -8 -50 0 -38 0 -30 C 0 -38 8 -50 22 -50 C 52 -50 60 -4 0 34 Z" fill={COL.red} stroke={INK} strokeWidth={lw / sc} strokeLinejoin="round" />
      <ellipse cx={-22} cy={-30} rx={8} ry={12} fill="#fff" opacity={0.7} transform="rotate(-30 -22 -30)" />
    </g>
  );
};

// ---------------------------------------------------------------- bubbles (HTML, so text wraps)
/** typing indicator « … » above a head; the tail points down to (x, y + gap) */
export const DotsBubble: React.FC<{x: number; y: number; t: number; at: number; out?: number; size?: number; lw?: number; dir?: 1 | -1}> = ({x, y, t, at, out = 1e9, size = 1, lw = LW, dir = -1}) => {
  if (t < at || t > out + 0.2) return null;
  const p = popIn(t, at, 0.3) * (1 - ease(t, out, 0.2));
  const w = 150 * size;
  const h = 84 * size;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <g transform={`translate(${x} ${y}) scale(${p})`}>
        <path d={`M ${-12 * size} ${-2} L ${dir * 26 * size} ${26 * size} L ${12 * size} ${-2} Z`} fill={COL.white} stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
        <rect x={-w / 2} y={-h} width={w} height={h} rx={h / 2} fill={COL.white} stroke={INK} strokeWidth={lw} />
        <rect x={-18 * size} y={-lw - 2} width={28 * size} height={lw + 4} fill={COL.white} />
        {[0, 1, 2].map((i) => {
          const b = Math.max(0, Math.sin(t * 8 - i * 0.9));
          return <circle key={i} cx={(i - 1) * 36 * size} cy={-h / 2 - b * 8 * size} r={11 * size} fill={INK} opacity={0.4 + 0.6 * b} />;
        })}
      </g>
    </svg>
  );
};

/** flat comic speech bubble: box centred on x with its bottom at y, tail to (tx, ty) */
export const Speech: React.FC<{
  t: number;
  at: number;
  out?: number;
  x: number;
  y: number;
  w: number;
  tail: [number, number];
  children: React.ReactNode;
  bg?: string;
  size?: number;
  lw?: number;
  pad?: string;
}> = ({t, at, out = 1e9, x, y, w, tail, children, bg = COL.white, size = 52, lw = LW, pad = '22px 30px 26px'}) => {
  if (t < at || t > out + 0.2) return null;
  const p = popIn(t, at, 0.35) * (1 - ease(t, out, 0.2));
  const [tx, ty] = tail;
  // tail base on the box bottom, offset towards the speaker
  const bx = Math.min(x + w / 2 - 60, Math.max(x - w / 2 + 60, x + (tx - x) * 0.45));
  const at_ = (bxs: number, yy: number) => bxs + ((tx - bxs) * (yy - (y - 4))) / (ty - (y - 4));
  const y0 = y - lw - 1;
  const y1 = y + 1;
  const i = lw * 0.62;
  const patch = `M ${at_(bx - 26, y0) + i} ${y0} L ${at_(bx + 26, y0) - i} ${y0} L ${at_(bx + 26, y1) - i} ${y1} L ${at_(bx - 26, y1) + i} ${y1} Z`;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `${tx}px ${ty}px`, transform: `scale(${p})`}}>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={`M ${bx - 26} ${y - 4} L ${tx} ${ty} L ${bx + 26} ${y - 4} Z`} fill={bg} stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: x - w / 2,
          width: w,
          bottom: 1920 - y,
          background: bg,
          border: `${lw}px solid ${INK}`,
          borderRadius: 40,
          padding: pad,
          boxSizing: 'border-box',
          fontFamily: FONT.ui,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.12,
          color: INK,
          textAlign: 'center',
        }}
      >
        {children}
      </div>
      {/* hide the box outline where the tail joins it */}
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={patch} fill={bg} />
      </svg>
    </div>
  );
};
