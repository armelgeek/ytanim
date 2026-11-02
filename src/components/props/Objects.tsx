import React from 'react';
import {C} from '../../theme';
import {clamp, EASE, prog, rand} from '../../lib/timing';
import {Coin, useSafeId} from './Money';

// ------------------------------------------------------------------ income pipes
export type PipeSpec = {color: string; cutAt?: number; startAt?: number};

/**
 * Vertical income pipes coming from the top of the frame, ending above a container.
 * Coins fall from every running pipe. `cutAt` (frame) = scissors cut, lower part falls, flow stops.
 */
export const Pipes: React.FC<{
  x: number; // center of the bundle
  topY: number;
  outletY: number;
  landY: number; // where coins disappear (container mouth)
  pipes: PipeSpec[];
  frame: number;
  gap?: number;
  w?: number;
}> = ({x, topY, outletY, landY, pipes, frame, gap = 36, w = 26}) => {
  const n = pipes.length;
  return (
    <g>
      {pipes.map((p, i) => {
        const px = x + (i - (n - 1) / 2) * gap;
        const grow = p.startAt === undefined ? 1 : prog(frame, p.startAt, 14, EASE.back);
        const curOutlet = topY + (outletY - topY) * grow;
        const cut = p.cutAt !== undefined && frame >= p.cutAt;
        const cutY = outletY - 120;
        const fallT = p.cutAt !== undefined ? clamp((frame - p.cutAt) / 26) : 0;
        const running = grow >= 1 && !cut;
        return (
          <g key={i}>
            {/* upper pipe */}
            <PipeSeg x={px} y0={topY - 20} y1={cut ? cutY : curOutlet} w={w} color={p.color} spout={!cut && grow >= 1} />
            {cut && <rect x={px - w / 2 - 2} y={cutY - 6} width={w + 4} height={10} rx={3} fill="#1a1b20" />}
            {/* falling lower segment */}
            {cut && fallT < 1 && (
              <g
                transform={`translate(${px + fallT * 40} ${fallT * fallT * 500}) rotate(${fallT * 50} ${px} ${(cutY + outletY) / 2})`}
                opacity={1 - fallT}
              >
                <PipeSeg x={px} y0={cutY + 6} y1={outletY} w={w} color={p.color} spout />
              </g>
            )}
            {/* coins */}
            <CoinFlow x={px} y0={outletY + 14} y1={landY} frame={frame} seed={i} stopAt={p.cutAt} startAt={running || cut ? (p.startAt ?? -999) + 14 : 1e9} />
          </g>
        );
      })}
    </g>
  );
};

const PipeSeg: React.FC<{x: number; y0: number; y1: number; w: number; color: string; spout?: boolean}> = ({x, y0, y1, w, color, spout}) => {
  if (y1 <= y0) return null;
  return (
    <g>
      <rect x={x - w / 2} y={y0} width={w} height={y1 - y0} fill={color} stroke={C.ink} strokeWidth={4} />
      <rect x={x - w / 2 + 5} y={y0} width={6} height={y1 - y0} fill="#ffffff55" />
      <rect x={x + w / 2 - 8} y={y0} width={5} height={y1 - y0} fill="#00000030" />
      {spout && (
        <g>
          <rect x={x - w / 2 - 5} y={y1 - 16} width={w + 10} height={20} rx={4} fill="#5d616c" stroke={C.ink} strokeWidth={4} />
          <rect x={x - w / 2 - 1} y={y1 - 12} width={6} height={12} fill="#ffffff40" />
        </g>
      )}
    </g>
  );
};

/** Deterministic stream of coins falling from (x, y0) to y1. */
export const CoinFlow: React.FC<{x: number; y0: number; y1: number; frame: number; seed?: number; startAt?: number; stopAt?: number; rate?: number}> = ({
  x,
  y0,
  y1,
  frame,
  seed = 0,
  startAt = -999,
  stopAt,
  rate = 5,
}) => {
  const g = 2.2; // px / frame²
  const D = Math.max(10, y1 - y0);
  const life = Math.sqrt((2 * D) / g);
  const n = Math.ceil(life / rate) + 1;
  const items: React.ReactNode[] = [];
  for (let k = 0; k < n; k++) {
    const spawn = Math.floor((frame - seed * 2) / rate) * rate - k * rate + seed * 2;
    const age = frame - spawn;
    if (spawn < startAt || (stopAt !== undefined && spawn > stopAt) || age < 0 || age > life) continue;
    const y = y0 + 0.5 * g * age * age;
    const dx = (rand(seed, spawn) - 0.5) * 16;
    items.push(<Coin key={spawn} x={x + dx} y={y} r={13} spin={age * 0.35 + spawn} />);
  }
  return <g>{items}</g>;
};

// ------------------------------------------------------------------ scissors (snip)
export const Scissors: React.FC<{x: number; y: number; open: number; scale?: number; rot?: number; opacity?: number}> = ({
  x,
  y,
  open,
  scale = 1,
  rot = 0,
  opacity = 1,
}) => {
  const a = open * 22;
  const blade = (sgn: number) => (
    <g transform={`rotate(${sgn * a})`}>
      <path d={`M 0 0 L -120 ${sgn * -6} L -118 ${sgn * 6} L 0 ${sgn * 10} Z`} fill="#e9ecf2" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M 0 ${sgn * 4} Q 22 ${sgn * 18} 44 ${sgn * 20}`} stroke={C.red} strokeWidth={12} fill="none" strokeLinecap="round" />
      <circle cx={52} cy={sgn * 24} r={18} fill="none" stroke={C.red} strokeWidth={10} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`} opacity={opacity}>
      {blade(1)}
      {blade(-1)}
      <circle r={6} fill={C.ink} />
    </g>
  );
};

// ------------------------------------------------------------------ ball & chain (debt)
export const BallChain: React.FC<{
  ax: number;
  ay: number; // anchor (ankle) world position
  bx: number;
  by: number; // ball ground point
  r: number;
  label?: string;
  breakAt?: number;
  frame: number;
}> = ({ax, ay, bx, by, r, label = '$', breakAt, frame}) => {
  const id = useSafeId('bc');
  const cy = by - r;
  const broken = breakAt !== undefined && frame >= breakAt;
  const bt = breakAt !== undefined ? clamp((frame - breakAt) / 20) : 0;
  const links = 9;
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#6d717d" />
          <stop offset="0.55" stopColor="#3a3d46" />
          <stop offset="1" stopColor="#1b1c21" />
        </radialGradient>
      </defs>
      {Array.from({length: links}).map((_, i) => {
        const t = (i + 0.5) / links;
        const sx = ax + (bx - r * 0.7 - ax) * t;
        const sag = Math.sin(t * Math.PI) * 26;
        const sy = ay + (cy - ay) * t + sag;
        const ang = Math.atan2(cy - ay, bx - ax) * (180 / Math.PI);
        const fly = broken ? {x: (rand(i, 7) - 0.5) * 300 * bt, y: -200 * bt + 500 * bt * bt} : {x: 0, y: 0};
        return (
          <ellipse
            key={i}
            cx={sx + fly.x}
            cy={sy + fly.y}
            rx={13}
            ry={i % 2 ? 4 : 8}
            transform={`rotate(${ang + (broken ? bt * 300 * (rand(i) - 0.5) : 0)} ${sx + fly.x} ${sy + fly.y})`}
            fill="none"
            stroke={broken ? '#9aa0ad' : '#8a8f9b'}
            strokeWidth={5}
            opacity={broken ? 1 - bt : 1}
          />
        );
      })}
      <g opacity={broken ? 1 - bt : 1} transform={broken ? `translate(${(bx > ax ? 1 : -1) * bt * 160} 0) rotate(${(bx > ax ? 1 : -1) * bt * 200} ${bx} ${cy})` : undefined}>
        <ellipse cx={bx} cy={by + 4} rx={r * 1.05} ry={r * 0.18} fill="#000" opacity={0.4} />
        <circle cx={bx} cy={cy} r={r} fill={`url(#${id})`} stroke={C.ink} strokeWidth={5} />
        <ellipse cx={bx - r * 0.35} cy={cy - r * 0.4} rx={r * 0.22} ry={r * 0.12} fill="#ffffff40" transform={`rotate(-30 ${bx - r * 0.35} ${cy - r * 0.4})`} />
        <text x={bx} y={cy + r * 0.22} textAnchor="middle" fontFamily="Lilita One" fontSize={r * 0.62} fill={C.red} stroke={C.ink} strokeWidth={r * 0.06} paintOrder="stroke">
          {label}
        </text>
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ pile of empty coffee cups
export const CupPile: React.FC<{x: number; y: number; count: number; scale?: number}> = ({x, y, count, scale = 1}) => {
  const n = Math.max(0, Math.round(count));
  const cupW = 44;
  const cupH = 56;
  const rows = [6, 5, 4, 3, 2, 1];
  const cups: {cx: number; cy: number; i: number}[] = [];
  let i = 0;
  rows.forEach((cap, r) => {
    for (let k = 0; k < cap && i < n; k++, i++) {
      cups.push({cx: (k - (cap - 1) / 2) * (cupW + 4) + (rand(i, 5) - 0.5) * 6, cy: -r * (cupH - 6), i});
    }
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={4} rx={165} ry={14} fill="#000" opacity={0.35} />
      {cups.map(({cx, cy, i: idx}) => (
        <g key={idx} transform={`translate(${cx} ${cy}) rotate(${(rand(idx, 9) - 0.5) * 10})`}>
          <path d={`M ${-cupW / 2} ${-cupH} L ${cupW / 2} ${-cupH} L ${cupW / 2 - 6} 0 L ${-cupW / 2 + 6} 0 Z`} fill="#f4f1ea" stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round" />
          <path d={`M ${-cupW / 2 + 2} ${-cupH + 18} L ${cupW / 2 - 2} ${-cupH + 18} L ${cupW / 2 - 4} ${-cupH + 36} L ${-cupW / 2 + 4} ${-cupH + 36} Z`} fill="#9b6a43" />
          <rect x={-cupW / 2 - 4} y={-cupH - 9} width={cupW + 8} height={11} rx={4} fill="#3a2a20" stroke={C.ink} strokeWidth={3} />
        </g>
      ))}
    </g>
  );
};

// ------------------------------------------------------------------ furniture
export const Desk: React.FC<{x: number; y: number; w?: number; screenOn?: boolean; frame?: number}> = ({x, y, w = 230, screenOn = true, frame = 0}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-118} width={w} height={16} rx={4} fill={C.wood} stroke={C.ink} strokeWidth={4} />
    <rect x={-w / 2 + 12} y={-102} width={12} height={102} fill={C.woodDark} stroke={C.ink} strokeWidth={4} />
    <rect x={w / 2 - 24} y={-102} width={12} height={102} fill={C.woodDark} stroke={C.ink} strokeWidth={4} />
    {/* laptop (screen faces left, toward a character sitting on the left) */}
    <g transform={`translate(${-w / 2 + 70} -118)`}>
      <path d="M -40 0 L 30 0 L 30 -6 L -40 -6 Z" fill="#b6bac4" stroke={C.ink} strokeWidth={3.5} />
      <path d="M 26 -6 L 46 -76 L 52 -74 L 34 -6 Z" fill="#2b2e38" stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round" />
      {screenOn && <path d="M 40 -16 L 50 -60" stroke="#7fb0ff" strokeWidth={4} opacity={0.6 + 0.4 * Math.sin(frame / 4)} />}
    </g>
    {/* mug */}
    <g transform={`translate(${w / 2 - 50} -118)`}>
      <rect x={-12} y={-26} width={24} height={26} rx={3} fill="#f4f1ea" stroke={C.ink} strokeWidth={3.5} />
      <path d="M 12 -20 Q 22 -20 22 -12 Q 22 -4 12 -4" fill="none" stroke={C.ink} strokeWidth={3.5} />
    </g>
  </g>
);

export const Chair: React.FC<{x: number; y: number; facing?: 1 | -1}> = ({x, y, facing = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${facing} 1)`}>
    <rect x={-70} y={-200} width={16} height={130} rx={6} fill="#3a3d46" stroke={C.ink} strokeWidth={4} />
    <rect x={-70} y={-82} width={90} height={16} rx={6} fill="#3a3d46" stroke={C.ink} strokeWidth={4} />
    <rect x={-22} y={-66} width={10} height={50} fill="#2a2c33" stroke={C.ink} strokeWidth={3} />
    <path d="M -50 -6 L 20 -6" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
  </g>
);

export const Bed: React.FC<{x: number; y: number; w?: number; blanket?: string}> = ({x, y, w = 300, blanket = '#2b3f7a'}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-200} width={22} height={200} rx={6} fill={C.wood} stroke={C.ink} strokeWidth={4} />
    <rect x={w / 2 - 18} y={-120} width={18} height={120} rx={6} fill={C.wood} stroke={C.ink} strokeWidth={4} />
    <rect x={-w / 2 + 10} y={-104} width={w - 20} height={44} rx={8} fill="#e9e6df" stroke={C.ink} strokeWidth={4} />
    <rect x={-w / 2 + 26} y={-128} width={70} height={30} rx={14} fill="#fff" stroke={C.ink} strokeWidth={4} />
    <path d={`M ${-w / 2 + 70} -104 Q ${-w / 2 + 90} -150 ${-w / 2 + 160} -130 L ${w / 2 - 10} -120 L ${w / 2 - 10} -64 L ${-w / 2 + 70} -64 Z`} fill={blanket} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

/** Rising line chart inside a whiteboard (progress visual). */
export const Board: React.FC<{x: number; y: number; progress: number; w?: number; h?: number; color?: string}> = ({
  x,
  y,
  progress,
  w = 200,
  h = 140,
  color = C.greenDark,
}) => {
  const pts = [0, 0.12, 0.08, 0.3, 0.25, 0.5, 0.62, 0.58, 0.85, 1];
  const n = Math.max(2, Math.ceil(progress * pts.length));
  const d = pts
    .slice(0, n)
    .map((v, i) => `${i ? 'L' : 'M'} ${-w / 2 + 20 + (i / (pts.length - 1)) * (w - 40)} ${-30 - v * (h - 60)}`)
    .join(' ');
  return (
    <g transform={`translate(${x} ${y - 70})`}>
      <path d={`M ${-w / 2 + 20} 0 L ${-w / 2 + 6} 70 M ${w / 2 - 20} 0 L ${w / 2 - 6} 70`} stroke="#5b5f6b" strokeWidth={6} />
      <rect x={-w / 2} y={-h} width={w} height={h} rx={6} fill="#f4f5f8" stroke={C.ink} strokeWidth={5} />
      <path d={d} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};
