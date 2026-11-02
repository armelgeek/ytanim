import React, {useId} from 'react';
import {C} from '../../theme';
import {rand} from '../../lib/timing';

export const useSafeId = (prefix = 'g') => `${prefix}${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

// ------------------------------------------------------------------ coin
export const Coin: React.FC<{x: number; y: number; r?: number; spin?: number; opacity?: number}> = ({x, y, r = 16, spin = 0, opacity = 1}) => {
  const sx = Math.max(0.15, Math.abs(Math.cos(spin)));
  return (
    <g transform={`translate(${x} ${y}) scale(${sx} 1)`} opacity={opacity}>
      <circle r={r} fill={C.gold} stroke={C.goldDark} strokeWidth={r * 0.22} />
      <circle r={r * 0.58} fill="none" stroke="#ffe48a" strokeWidth={r * 0.14} />
      <path d={`M ${-r * 0.45} ${-r * 0.5} A ${r * 0.7} ${r * 0.7} 0 0 1 ${r * 0.3} ${-r * 0.62}`} stroke="#fff6" strokeWidth={r * 0.16} fill="none" strokeLinecap="round" />
    </g>
  );
};

// ------------------------------------------------------------------ bill (flying banknote)
export const Bill: React.FC<{x: number; y: number; w?: number; rot?: number; opacity?: number; flip?: number; sym?: string}> = ({
  x,
  y,
  w = 90,
  rot = 0,
  opacity = 1,
  flip = 1,
  sym = '$',
}) => {
  const h = w * 0.5;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(1 ${flip})`} opacity={opacity}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={4} fill={C.money} stroke={C.moneyDark} strokeWidth={3} />
      <rect x={-w / 2 + 6} y={-h / 2 + 6} width={w - 12} height={h - 12} rx={2} fill="none" stroke="#2f8f4c" strokeWidth={2} />
      <circle r={h * 0.26} fill={C.moneyLight} stroke={C.moneyDark} strokeWidth={2} />
      <text y={h * 0.11} fontSize={h * 0.34} fontFamily="Lilita One" fill={C.moneyDark} textAnchor="middle">
        {sym}
      </text>
    </g>
  );
};

// ------------------------------------------------------------------ stack of bills (seen from the side)
export const BillStack: React.FC<{x: number; y: number; count: number; w?: number; seed?: number; color?: string; dark?: string}> = ({
  x,
  y,
  count,
  w = 120,
  seed = 1,
  color = C.money,
  dark = C.moneyDark,
}) => {
  const h = 13;
  const n = Math.max(0, Math.round(count));
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({length: n}).map((_, i) => {
        const jx = (rand(seed, i) - 0.5) * 8;
        return (
          <g key={i} transform={`translate(${jx} ${-(i + 1) * h})`}>
            <rect x={-w / 2} y={0} width={w} height={h} rx={2} fill={color} stroke={dark} strokeWidth={2.5} />
            <rect x={-9} y={2.5} width={18} height={h - 5} fill={C.moneyLight} opacity={0.9} />
          </g>
        );
      })}
    </g>
  );
};

// ------------------------------------------------------------------ metal bucket / barrel
export const Bucket: React.FC<{x: number; y: number; w?: number; h?: number; fill?: number; label?: string}> = ({x, y, w = 180, h = 160, fill = 0}) => {
  const id = useSafeId('bk');
  const top = -h;
  const bw = w * 0.86;
  const pile = Math.min(1, Math.max(0, fill));
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <linearGradient id={id} x1="0" x2="1">
          <stop offset="0" stopColor="#4c505b" />
          <stop offset="0.35" stopColor="#8a8f9b" />
          <stop offset="0.6" stopColor="#6b707c" />
          <stop offset="1" stopColor="#3b3e47" />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={6} rx={w * 0.55} ry={14} fill="#000" opacity={0.35} />
      <path
        d={`M ${-w / 2} ${top} L ${-bw / 2} ${-6} Q 0 ${10} ${bw / 2} ${-6} L ${w / 2} ${top} Z`}
        fill={`url(#${id})`}
        stroke={C.ink}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      {[0.3, 0.75].map((k) => (
        <path
          key={k}
          d={`M ${-(w / 2 - (w - bw) / 2 * k)} ${top + h * k} Q 0 ${top + h * k + 14} ${w / 2 - (w - bw) / 2 * k} ${top + h * k}`}
          fill="none"
          stroke="#2c2f36"
          strokeWidth={6}
        />
      ))}
      <ellipse cx={0} cy={top} rx={w / 2} ry={22} fill="#24262c" stroke={C.ink} strokeWidth={5} />
      <ellipse cx={0} cy={top} rx={w / 2 - 7} ry={16} fill="none" stroke="#9aa0ad" strokeWidth={4} />
      {pile > 0.02 && (
        <g>
          <ellipse cx={0} cy={top + 2 - pile * 10} rx={(w / 2 - 12) * Math.min(1, 0.4 + pile)} ry={12 * Math.min(1, 0.4 + pile)} fill={C.gold} stroke={C.goldDark} strokeWidth={3} />
          {Array.from({length: Math.round(pile * 9)}).map((_, i) => (
            <ellipse
              key={i}
              cx={(rand(i, 3) - 0.5) * (w - 50) * Math.min(1, 0.4 + pile)}
              cy={top - pile * 10 + (rand(i, 4) - 0.5) * 10}
              rx={11}
              ry={6}
              fill="#ffd95a"
              stroke={C.goldDark}
              strokeWidth={2}
            />
          ))}
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ savings jar
export const Jar: React.FC<{x: number; y: number; w?: number; h?: number; fill?: number; color?: string}> = ({
  x,
  y,
  w = 120,
  h = 170,
  fill = 0,
  color = C.money,
}) => {
  const f = Math.min(1, Math.max(0, fill));
  const innerH = (h - 34) * f;
  const layers = Math.floor(innerH / 14);
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={4} rx={w * 0.55} ry={10} fill="#000" opacity={0.35} />
      <rect x={-w / 2} y={-h + 18} width={w} height={h - 18} rx={22} fill="#ffffff10" stroke="#cfd6e0" strokeWidth={5} />
      {Array.from({length: layers}).map((_, i) => (
        <g key={i} transform={`translate(0 ${-10 - (i + 1) * 14})`}>
          <rect x={-w / 2 + 10} y={0} width={w - 20} height={13} rx={2} fill={color} stroke={C.moneyDark} strokeWidth={2} />
          <rect x={-7} y={2} width={14} height={9} fill={C.moneyLight} />
        </g>
      ))}
      <rect x={-w / 2 + 12} y={-h + 34} width={10} height={h - 70} rx={5} fill="#ffffff30" />
      <rect x={-w / 2 + 4} y={-h} width={w - 8} height={26} rx={6} fill="#5b5f6b" stroke={C.ink} strokeWidth={4} />
      <rect x={-w / 2 + 12} y={-h + 6} width={w - 24} height={5} rx={2} fill="#ffffff30" />
    </g>
  );
};

// ------------------------------------------------------------------ money tree in a pot
export const MoneyTree: React.FC<{x: number; y: number; growth: number; frame: number; scale?: number; glow?: boolean}> = ({
  x,
  y,
  growth,
  frame,
  scale = 1,
  glow = true,
}) => {
  const id = useSafeId('mt');
  const g = Math.min(1.15, Math.max(0, growth));
  const potW = 150;
  const potH = 110;
  const trunkH = 30 + g * 170;
  const topY = -potH - trunkH;
  const sway = Math.sin(frame / 18) * 2 * g;
  const nBills = Math.floor(g * 52);
  const rx = 30 + g * 120;
  const ry = 20 + g * 80;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor="#4dff9a" stopOpacity={0.45} />
          <stop offset="1" stopColor="#4dff9a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={4} rx={potW * 0.55} ry={12} fill="#000" opacity={0.35} />
      {glow && g > 0.45 && <ellipse cx={0} cy={topY} rx={rx * 1.6} ry={ry * 1.7} fill={`url(#${id})`} opacity={Math.min(1, (g - 0.45) * 2.5)} />}
      {/* trunk + branches */}
      <g transform={`rotate(${sway} 0 ${-potH})`}>
        <path
          d={`M 0 ${-potH + 4} C ${-6} ${-potH - trunkH * 0.4} ${8} ${-potH - trunkH * 0.7} 0 ${topY}`}
          stroke={C.woodDark}
          strokeWidth={10 + g * 14 + 8}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d={`M 0 ${-potH + 4} C ${-6} ${-potH - trunkH * 0.4} ${8} ${-potH - trunkH * 0.7} 0 ${topY}`}
          stroke={C.wood}
          strokeWidth={10 + g * 14}
          fill="none"
          strokeLinecap="round"
        />
        {g > 0.25 &&
          [-1, 1].map((s) => (
            <path
              key={s}
              d={`M 0 ${topY + trunkH * 0.35} Q ${s * rx * 0.4} ${topY + 10} ${s * rx * 0.62} ${topY - ry * 0.25}`}
              stroke={C.wood}
              strokeWidth={6 + g * 6}
              fill="none"
              strokeLinecap="round"
            />
          ))}
        {g < 0.2 && (
          <g transform={`translate(0 ${topY})`}>
            <ellipse cx={-14} cy={0} rx={16} ry={8} fill="#58c46a" stroke={C.ink} strokeWidth={3} transform="rotate(-25 -14 0)" />
            <ellipse cx={14} cy={-4} rx={16} ry={8} fill="#58c46a" stroke={C.ink} strokeWidth={3} transform="rotate(25 14 -4)" />
          </g>
        )}
        {Array.from({length: nBills}).map((_, i) => {
          const a = rand(i, 11) * Math.PI * 2;
          const rr = Math.sqrt(rand(i, 12));
          const bx = Math.cos(a) * rx * rr;
          const by = topY + Math.sin(a) * ry * rr - ry * 0.15;
          const flutter = Math.sin(frame / 6 + i) * 6;
          return (
            <g key={i} transform={`translate(${bx} ${by}) rotate(${rand(i, 13) * 90 - 45 + flutter})`}>
              <rect x={-20} y={-11} width={40} height={22} rx={3} fill={C.money} stroke={C.moneyDark} strokeWidth={2.5} />
              <circle r={5} fill={C.moneyLight} />
            </g>
          );
        })}
      </g>
      {/* pot */}
      <path
        d={`M ${-potW / 2 + 10} ${-potH + 22} L ${-potW / 2 + 26} 0 L ${potW / 2 - 26} 0 L ${potW / 2 - 10} ${-potH + 22} Z`}
        fill={C.pot}
        stroke={C.ink}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <rect x={-potW / 2} y={-potH} width={potW} height={26} rx={5} fill="#d9774c" stroke={C.ink} strokeWidth={5} />
      <rect x={-potW / 2 + 22} y={-potH + 32} width={10} height={60} rx={5} fill="#ffffff22" />
    </g>
  );
};

// ------------------------------------------------------------------ pile of coins (ground)
export const CoinPile: React.FC<{x: number; y: number; amount: number; seed?: number}> = ({x, y, amount, seed = 3}) => {
  const n = Math.round(Math.max(0, Math.min(1, amount)) * 40);
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({length: n}).map((_, i) => {
        const row = Math.floor(Math.sqrt(i * 2));
        const cx = (rand(seed, i) - 0.5) * Math.max(30, 160 - row * 22);
        const cy = -row * 10 - rand(seed, i, 2) * 6;
        return <ellipse key={i} cx={cx} cy={cy} rx={16} ry={7} fill={C.gold} stroke={C.goldDark} strokeWidth={2.5} />;
      })}
    </g>
  );
};
