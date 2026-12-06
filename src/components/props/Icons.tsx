import React from 'react';
import {C} from '../../theme';

// Small "spending" icons (~90 px, centered on 0,0) that fly away from the money.
const S = {stroke: C.ink, strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

const ICONS = {
  pizza: () => (
    <g>
      <path d="M -36 -30 L 36 -30 L 0 42 Z" fill="#ffcc4d" {...S} />
      <path d="M -40 -34 Q 0 -48 40 -34 L 36 -26 Q 0 -38 -36 -26 Z" fill="#d98b3a" {...S} />
      <circle cx={-10} cy={-12} r={7} fill="#e04b3c" />
      <circle cx={10} cy={0} r={6} fill="#e04b3c" />
      <circle cx={-2} cy={16} r={5} fill="#e04b3c" />
    </g>
  ),
  phone: () => (
    <g>
      <rect x={-24} y={-42} width={48} height={84} rx={9} fill="#2b2e38" {...S} />
      <rect x={-18} y={-32} width={36} height={60} rx={3} fill="#5b8cff" />
      <rect x={-18} y={-32} width={36} height={18} fill="#8fb2ff" />
      <circle cx={0} cy={35} r={3.5} fill="#8a8f9b" />
    </g>
  ),
  bag: () => (
    <g>
      <path d="M -18 -22 Q -18 -46 0 -46 Q 18 -46 18 -22" fill="none" {...S} strokeWidth={6} />
      <path d="M -34 -24 L 34 -24 L 30 40 L -30 40 Z" fill="#ff6fae" {...S} />
      <rect x={-30} y={-6} width={60} height={10} fill="#ffffff55" />
    </g>
  ),
  gamepad: () => (
    <g>
      <path d="M -40 -6 Q -40 -26 -20 -26 L 20 -26 Q 40 -26 40 -6 L 44 18 Q 46 34 32 30 L 18 16 L -18 16 L -32 30 Q -46 34 -44 18 Z" fill="#6b5bff" {...S} />
      <path d="M -24 -10 v 14 M -31 -3 h 14" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      <circle cx={20} cy={-8} r={5} fill="#ff4d4d" />
      <circle cx={30} cy={2} r={5} fill={C.gold} />
    </g>
  ),
  burger: () => (
    <g>
      <path d="M -40 -4 Q -40 -40 0 -40 Q 40 -40 40 -4 Z" fill="#e8a24a" {...S} />
      <rect x={-42} y={-4} width={84} height={10} rx={4} fill="#58c46a" {...S} strokeWidth={3} />
      <rect x={-40} y={6} width={80} height={14} rx={6} fill="#7a3f1d" {...S} />
      <path d="M -40 20 L 40 20 Q 40 36 0 36 Q -40 36 -40 20 Z" fill="#e8a24a" {...S} />
      <circle cx={-12} cy={-26} r={2.5} fill="#fff" />
      <circle cx={8} cy={-30} r={2.5} fill="#fff" />
    </g>
  ),
  coffee: () => (
    <g>
      <path d="M -26 -30 L 26 -30 L 20 40 L -20 40 Z" fill="#f4f1ea" {...S} />
      <rect x={-26} y={-6} width={50} height={22} fill="#9b6a43" />
      <path d="M -26 -30 L 26 -30 L 20 40 L -20 40 Z" fill="none" {...S} />
      <rect x={-31} y={-42} width={62} height={14} rx={5} fill="#3a2a20" {...S} />
    </g>
  ),
  car: () => (
    <g>
      <path d="M -48 14 L -48 -4 Q -46 -12 -36 -14 L -22 -32 L 22 -32 L 36 -14 Q 48 -12 48 -2 L 48 14 Z" fill="#ff4d4d" {...S} />
      <path d="M -16 -26 L 16 -26 L 26 -14 L -26 -14 Z" fill="#9fd4ff" {...S} strokeWidth={3} />
      <circle cx={-26} cy={16} r={11} fill="#2b2e38" {...S} />
      <circle cx={26} cy={16} r={11} fill="#2b2e38" {...S} />
    </g>
  ),
  shoe: () => (
    <g>
      <path d="M -44 10 L -40 -22 L -16 -22 Q -6 -6 18 -4 Q 42 0 44 14 L 44 22 L -44 22 Z" fill="#fff" {...S} />
      <path d="M -44 14 L 44 14" stroke={C.red} strokeWidth={6} />
      <path d="M -26 -12 L -12 -8 M -24 -2 L -8 0" stroke={C.ink} strokeWidth={3} />
    </g>
  ),
  card: () => (
    <g>
      <rect x={-46} y={-30} width={92} height={60} rx={8} fill="#2d6bff" {...S} />
      <rect x={-46} y={-16} width={92} height={12} fill="#14151a" />
      <rect x={-34} y={6} width={20} height={14} rx={3} fill={C.gold} />
      <rect x={4} y={10} width={30} height={6} rx={3} fill="#ffffff88" />
    </g>
  ),
  tv: () => (
    <g>
      <rect x={-48} y={-34} width={96} height={62} rx={6} fill="#2b2e38" {...S} />
      <rect x={-40} y={-26} width={80} height={46} rx={3} fill="#7fb0ff" />
      <path d="M -20 28 L -28 42 M 20 28 L 28 42" {...S} />
    </g>
  ),
  ticket: () => (
    <g>
      <path d="M -44 -24 L 44 -24 L 44 -8 Q 34 0 44 8 L 44 24 L -44 24 L -44 8 Q -34 0 -44 -8 Z" fill={C.gold} {...S} />
      <path d="M -14 -20 L -14 20" stroke={C.ink} strokeWidth={3} strokeDasharray="5 5" />
    </g>
  ),
  bill: () => (
    <g>
      <rect x={-40} y={-26} width={80} height={52} rx={5} fill="#fff" {...S} />
      <path d="M -28 -12 h 40 M -28 0 h 50 M -28 12 h 30" stroke="#9aa0ad" strokeWidth={4} strokeLinecap="round" />
      <text x={30} y={20} fontFamily="Lilita One" fontSize={22} fill={C.red} textAnchor="middle">
        !
      </text>
    </g>
  ),
  house: () => (
    <g>
      <path d="M -40 -2 L 0 -38 L 40 -2" fill="none" {...S} strokeWidth={6} />
      <rect x={-30} y={-6} width={60} height={44} fill="#ffcc80" {...S} />
      <rect x={-8} y={14} width={16} height={24} fill="#8a5a35" {...S} strokeWidth={3} />
    </g>
  ),
  chart: () => (
    <g>
      <rect x={-44} y={-36} width={88} height={72} rx={6} fill="#fff" {...S} />
      <path d="M -32 22 L -12 4 L 4 12 L 30 -22" fill="none" stroke={C.greenDark} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 18 -24 L 32 -24 L 32 -10" fill="none" stroke={C.greenDark} strokeWidth={6} strokeLinecap="round" />
    </g>
  ),
  book: () => (
    <g>
      <path d="M -42 -30 Q -20 -38 0 -28 Q 20 -38 42 -30 L 42 32 Q 20 24 0 34 Q -20 24 -42 32 Z" fill="#fff" {...S} />
      <path d="M 0 -28 L 0 34" stroke={C.ink} strokeWidth={4} />
      <path d="M -32 -14 h 22 M -32 -2 h 22 M 10 -14 h 22 M 10 -2 h 22" stroke="#9aa0ad" strokeWidth={3} strokeLinecap="round" />
    </g>
  ),
  laptop: () => (
    <g>
      <rect x={-38} y={-36} width={76} height={50} rx={5} fill="#2b2e38" {...S} />
      <rect x={-31} y={-29} width={62} height={36} rx={2} fill="#7fb0ff" />
      <path d="M -50 18 L 50 18 L 44 28 L -44 28 Z" fill="#b6bac4" {...S} />
    </g>
  ),
  beer: () => (
    <g>
      <rect x={-24} y={-26} width={48} height={64} rx={6} fill="#ffc532" {...S} />
      <path d="M 24 -12 Q 44 -12 44 8 Q 44 24 24 24" fill="none" {...S} strokeWidth={6} />
      <path d="M -28 -26 Q -28 -44 -10 -40 Q 0 -50 12 -40 Q 30 -44 28 -26 Z" fill="#fff" {...S} />
    </g>
  ),
  plane: () => (
    <g>
      <path d="M -46 0 L 40 -6 Q 50 0 40 6 Z" fill="#fff" {...S} />
      <path d="M -6 -2 L -24 -34 L -12 -34 L 14 -2 M -6 4 L -24 34 L -12 34 L 14 4" fill="#7fb0ff" {...S} />
    </g>
  ),
  headphones: () => (
    <g>
      <path d="M -34 10 Q -36 -40 0 -40 Q 36 -40 34 10" fill="none" stroke={C.ink} strokeWidth={13} strokeLinecap="round" />
      <path d="M -34 10 Q -36 -40 0 -40 Q 36 -40 34 10" fill="none" stroke="#3a3d48" strokeWidth={6} strokeLinecap="round" />
      <rect x={-46} y={-4} width={24} height={40} rx={10} fill="#ff4d4d" {...S} />
      <rect x={22} y={-4} width={24} height={40} rx={10} fill="#ff4d4d" {...S} />
    </g>
  ),
  vacuum: () => (
    <g>
      <path d="M 18 -44 L 4 22" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
      <path d="M 18 -44 L 4 22" stroke="#b6bac4" strokeWidth={5} strokeLinecap="round" />
      <rect x={10} y={-50} width={22} height={12} rx={5} fill="#3a3d48" {...S} />
      <path d="M -40 30 Q -40 4 -12 4 L 14 4 Q 30 4 30 30 Z" fill="#b57bff" {...S} />
      <circle cx={-26} cy={34} r={7} fill="#3a3d48" {...S} strokeWidth={3} />
      <circle cx={18} cy={34} r={7} fill="#3a3d48" {...S} strokeWidth={3} />
    </g>
  ),
  watch: () => (
    <g>
      <rect x={-14} y={-46} width={28} height={92} rx={8} fill="#3a3d48" {...S} />
      <circle r={28} fill="#f4f5f8" {...S} />
      <path d="M 0 0 L 0 -16 M 0 0 L 12 6" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  parcel: () => (
    <g>
      <path d="M -42 -16 L 0 -34 L 42 -16 L 42 28 L 0 44 L -42 28 Z" fill="#c8945a" {...S} />
      <path d="M -42 -16 L 0 2 L 42 -16 M 0 2 L 0 44" fill="none" {...S} />
      <path d="M -22 -25 L 20 -7" stroke="#f2d39c" strokeWidth={8} />
    </g>
  ),
  coat: () => (
    <g>
      <path d="M -16 -40 L -40 -30 L -46 30 L -30 32 L -28 -6 L -26 40 L 26 40 L 28 -6 L 30 32 L 46 30 L 40 -30 L 16 -40 L 0 -24 Z" fill="#a86b3c" {...S} />
      <path d="M 0 -24 L 0 40" stroke={C.ink} strokeWidth={3} />
      <circle cx={6} cy={0} r={3} fill={C.ink} />
      <circle cx={6} cy={16} r={3} fill={C.ink} />
    </g>
  ),
  bike: () => (
    <g>
      <circle cx={-30} cy={16} r={19} fill="#eef3f8" {...S} />
      <circle cx={30} cy={16} r={19} fill="#eef3f8" {...S} />
      <circle cx={-30} cy={16} r={4} fill={C.ink} />
      <circle cx={30} cy={16} r={4} fill={C.ink} />
      <path d="M -30 16 L -12 -12 L 19 -12 L 30 16 M -30 16 L -3 16 L -12 -12 M -3 16 L 19 -12" fill="none" stroke="#8b5cf6" strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
      <path d="M -12 -12 L -15 -22 M 19 -12 L 21 -26 L 31 -27" fill="none" {...S} />
      <path d="M -25 -24 Q -15 -28 -6 -24" fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
    </g>
  ),
  scooter: () => (
    <g>
      <path d="M 26 18 L 18 -34" stroke="#8b8f9a" strokeWidth={8} strokeLinecap="round" />
      <path d="M 9 -36 L 29 -33" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      <rect x={-40} y={10} width={64} height={11} rx={5} fill="#3a3d48" {...S} />
      <circle cx={-34} cy={24} r={10} fill="#2b2e38" {...S} />
      <circle cx={28} cy={24} r={10} fill="#2b2e38" {...S} />
      <rect x={-16} y={2} width={22} height={8} rx={3} fill="#3fbf6a" {...S} strokeWidth={3} />
    </g>
  ),
  scooterDead: () => (
    <g>
      <path d="M 26 18 L 18 -34" stroke="#8b8f9a" strokeWidth={8} strokeLinecap="round" />
      <path d="M 9 -36 L 29 -33" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      <rect x={-40} y={10} width={64} height={11} rx={5} fill="#3a3d48" {...S} />
      <circle cx={-34} cy={24} r={10} fill="#2b2e38" {...S} />
      <circle cx={28} cy={24} r={10} fill="#2b2e38" {...S} />
      <rect x={-16} y={2} width={22} height={8} rx={3} fill="#f2f2f2" {...S} strokeWidth={3} />
      <rect x={-14} y={4} width={4} height={4} fill="#e5484d" />
      <path d="M -30 -20 L -22 -12 M -22 -20 L -30 -12" stroke="#e5484d" strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  cake: () => (
    <g>
      <ellipse cx={0} cy={33} rx={52} ry={8} fill="#e8eaef" {...S} strokeWidth={3} />
      <rect x={-40} y={-4} width={80} height={36} rx={6} fill="#f4a7c6" {...S} />
      <path d="M -40 -4 L 40 -4 L 40 4 Q 30 14 20 4 Q 10 14 0 4 Q -10 14 -20 4 Q -30 14 -40 4 Z" fill="#fff4f8" {...S} strokeWidth={3} />
      <rect x={-26} y={-30} width={52} height={26} rx={5} fill="#f9d6e5" {...S} />
      <rect x={-3} y={-50} width={6} height={20} rx={2} fill="#7bc8ff" {...S} strokeWidth={3} />
      <path d="M 0 -64 Q 7 -56 0 -51 Q -7 -56 0 -64 Z" fill="#ffb02e" />
    </g>
  ),
  tooth: () => (
    <g>
      <path d="M -34 -36 Q -44 -54 -22 -56 Q -10 -56 0 -48 Q 10 -56 22 -56 Q 44 -54 34 -36 Q 30 -16 26 4 L 20 44 Q 15 56 9 44 L 4 14 Q 0 8 -4 14 L -9 44 Q -15 56 -20 44 L -26 4 Q -30 -16 -34 -36 Z" fill="#ffffff" {...S} />
      <path d="M -20 -40 Q -26 -28 -22 -14" fill="none" stroke="#bfe3ff" strokeWidth={6} strokeLinecap="round" />
    </g>
  ),
} as const;

export type IconName = keyof typeof ICONS;
export const ICON_NAMES = Object.keys(ICONS) as IconName[];

export const Icon: React.FC<{name: IconName; x: number; y: number; scale?: number; rot?: number; opacity?: number}> = ({
  name,
  x,
  y,
  scale = 1,
  rot = 0,
  opacity = 1,
}) => {
  const Comp = ICONS[name] ?? ICONS.bag;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`} opacity={opacity}>
      <Comp />
    </g>
  );
};
