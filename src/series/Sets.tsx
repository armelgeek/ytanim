import React from 'react';
import {rand} from '../lib/timing';
import {FLOOR_Y} from './LivingRoom';

// =====================================================================================
// Flat 2D sets of the series (same style as the living room): every scene happens WHERE the action is.
// Deliberately desaturated so the yellow / blue / green characters stay the only saturated things.
// The middle band (x 140-940, y 650-1460) stays calm: characters, items and price tags live there.
// =====================================================================================

export type SetName = 'shop' | 'street' | 'bedroom' | 'garage' | 'clinic' | 'kitchen' | 'office' | 'bank' | 'supermarket' | 'restaurant' | 'studio' | 'cafe';
export const SET_NAMES: SetName[] = ['shop', 'street', 'bedroom', 'garage', 'clinic', 'kitchen', 'office', 'bank', 'supermarket', 'restaurant', 'studio', 'cafe'];

const ink = '#14151a';
const SW = 6;

const Wall: React.FC<{top: string; bottom: string; floor: string; floorLine?: string; tiles?: boolean; baseboard?: string}> = ({top, bottom, floor, floorLine, tiles, baseboard = '#f2ede6'}) => (
  <>
    <defs>
      <linearGradient id={`w-${top.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={top} />
        <stop offset="1" stopColor={bottom} />
      </linearGradient>
    </defs>
    <rect width={1080} height={FLOOR_Y} fill={`url(#w-${top.slice(1)})`} />
    <rect y={FLOOR_Y} width={1080} height={1920 - FLOOR_Y} fill={floor} />
    {tiles
      ? [
          ...Array.from({length: 8}).map((_, i) => {
            const y = FLOOR_Y + 30 * i + 6 * i * i;
            return <line key={`h${i}`} x1={0} y1={y} x2={1080} y2={y} stroke={floorLine ?? '#0002'} strokeWidth={3} />;
          }),
          ...Array.from({length: 17}).map((_, i) => {
            const k = i - 8;
            return <line key={`v${i}`} x1={540 + k * 80} y1={FLOOR_Y} x2={540 + k * 260} y2={1920} stroke={floorLine ?? '#0002'} strokeWidth={3} />;
          }),
        ]
      : Array.from({length: 9}).map((_, i) => <line key={i} x1={0} y1={FLOOR_Y + 40 + i * 64} x2={1080} y2={FLOOR_Y + 40 + i * 64} stroke={floorLine ?? '#0002'} strokeWidth={4} />)}
    <rect y={FLOOR_Y - 10} width={1080} height={14} fill={baseboard} stroke={ink} strokeWidth={4} />
  </>
);

// ------------------------------------------------------------------ SHOP (Black Friday store)
const Shop: React.FC<{frame: number}> = ({frame}) => {
  const boxColors = ['#c9b8a6', '#a9b6c8', '#c8a9a9', '#b4c4b0', '#d6c7a1', '#b9aecb'];
  return (
    <>
      <Wall top="#dfe3ea" bottom="#cfd5de" floor="#c9c4bb" floorLine="#b3ada3" tiles />
      {/* hanging SALE banners: shapes only (no text, works in every language) */}
      {[150, 930].map((x, i) => {
        const sway = Math.sin(frame / 20 + i) * 3;
        return (
          <g key={x} transform={`translate(0 280) rotate(${sway} ${x} 120)`}>
            <line x1={x} y1={-280} x2={x} y2={150} stroke="#555" strokeWidth={4} />
            <path d={`M ${x - 110} 150 L ${x + 110} 150 L ${x + 110} 290 L ${x} 330 L ${x - 110} 290 Z`} fill="#e04b4b" stroke={ink} strokeWidth={SW} />
            <circle cx={x - 34} cy={205} r={18} fill="none" stroke="#fff" strokeWidth={9} />
            <circle cx={x + 34} cy={262} r={18} fill="none" stroke="#fff" strokeWidth={9} />
            <line x1={x + 40} y1={190} x2={x - 40} y2={278} stroke="#fff" strokeWidth={10} strokeLinecap="round" />
          </g>
        );
      })}
      {/* shelves with boxes */}
      {[0, 1, 2].map((r) => (
        <g key={r}>
          <rect x={60} y={760 + r * 200} width={960} height={18} fill="#9a8f84" stroke={ink} strokeWidth={5} />
          {Array.from({length: 9}).map((_, i) => {
            const w = 70 + rand(i, r) * 40;
            const h = 80 + rand(i, r, 2) * 80;
            const x = 80 + i * 104;
            return <rect key={i} x={x} y={760 + r * 200 - h} width={w} height={h} rx={6} fill={boxColors[(i + r * 2) % boxColors.length]} stroke={ink} strokeWidth={4} />;
          })}
        </g>
      ))}
      {/* checkout counter (right) */}
      <rect x={760} y={1150} width={320} height={230} fill="#b7aea4" stroke={ink} strokeWidth={SW} />
      <rect x={740} y={1130} width={360} height={30} rx={6} fill="#8c8278" stroke={ink} strokeWidth={SW} />
      <rect x={880} y={1040} width={110} height={90} rx={8} fill="#5d6270" stroke={ink} strokeWidth={5} />
      <rect x={895} y={1052} width={80} height={46} rx={4} fill="#9fd0a8" />
    </>
  );
};

// ------------------------------------------------------------------ STREET (shops, sidewalk)
const Street: React.FC<{frame: number}> = ({frame}) => (
  <>
    <defs>
      <linearGradient id="st-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#bcd8f0" />
        <stop offset="1" stopColor="#e6eef5" />
      </linearGradient>
    </defs>
    <rect width={1080} height={FLOOR_Y} fill="url(#st-sky)" />
    {/* clouds */}
    {[0, 1].map((i) => {
      const x = ((frame * 0.4 + i * 600) % 1400) - 200;
      return <ellipse key={i} cx={x} cy={210 + i * 90} rx={120} ry={34} fill="#fff" opacity={0.85} />;
    })}
    {/* facades */}
    {[
      {x: -20, w: 380, h: 1050, c: '#d9cbb8'},
      {x: 360, w: 360, h: 1150, c: '#c9cfd8'},
      {x: 720, w: 380, h: 1000, c: '#d8c2c0'},
    ].map((b, i) => (
      <g key={i}>
        <rect x={b.x} y={FLOOR_Y - b.h} width={b.w} height={b.h} fill={b.c} stroke={ink} strokeWidth={SW} />
        {Array.from({length: 6}).map((_, r) =>
          [0, 1, 2].map((c) => (r < 4 ? <rect key={`${r}-${c}`} x={b.x + 40 + c * 110} y={FLOOR_Y - b.h + 50 + r * 120} width={70} height={84} fill="#9fb3c8" stroke={ink} strokeWidth={4} /> : null)),
        )}
        {/* shop front + striped awning */}
        <rect x={b.x + 30} y={FLOOR_Y - 330} width={b.w - 60} height={330} fill="#f4f1ec" stroke={ink} strokeWidth={SW} />
        <rect x={b.x + 50} y={FLOOR_Y - 300} width={b.w - 100} height={190} fill="#cfe0ee" stroke={ink} strokeWidth={4} />
        {Array.from({length: 6}).map((_, k) => (
          <path key={k} d={`M ${b.x + 20 + k * ((b.w - 40) / 6)} ${FLOOR_Y - 400} l ${(b.w - 40) / 6} 0 l 0 60 q ${-(b.w - 40) / 12} 26 ${-(b.w - 40) / 6} 0 Z`} fill={k % 2 ? '#f4f1ec' : ['#c96b6b', '#6b8fc9', '#7aa86f'][i]} stroke={ink} strokeWidth={4} />
        ))}
      </g>
    ))}
    {/* street lamp */}
    <rect x={1000} y={700} width={14} height={FLOOR_Y - 700} fill="#3a3d48" stroke={ink} strokeWidth={4} />
    <path d="M 970 700 L 1044 700 L 1030 650 L 984 650 Z" fill="#f3e6cc" stroke={ink} strokeWidth={5} />
    {/* sidewalk + curb */}
    <rect y={FLOOR_Y} width={1080} height={1920 - FLOOR_Y} fill="#c9c4bb" />
    {Array.from({length: 11}).map((_, i) => <line key={i} x1={i * 110} y1={FLOOR_Y} x2={i * 110} y2={1700} stroke="#b0aaa0" strokeWidth={4} />)}
    <rect y={1700} width={1080} height={26} fill="#a39d93" stroke={ink} strokeWidth={4} />
    <rect y={1726} width={1080} height={194} fill="#5d6270" />
  </>
);

// ------------------------------------------------------------------ BEDROOM (late night, laptop)
const Bedroom: React.FC<{frame: number}> = ({frame}) => (
  <>
    <Wall top="#2e3448" bottom="#262b3c" floor="#3a3330" floorLine="#2c2624" baseboard="#22252f" />
    {/* window + moon */}
    <rect x={620} y={300} width={360} height={400} rx={10} fill="#0d1326" stroke={ink} strokeWidth={SW} />
    <circle cx={880} cy={390} r={40} fill="#f3efe0" />
    {Array.from({length: 14}).map((_, i) => (
      <circle key={i} cx={640 + rand(i, 1) * 320} cy={320 + rand(i, 2) * 360} r={2 + rand(i, 3) * 2} fill="#fff" opacity={0.5 + 0.5 * Math.sin(frame / 10 + i)} />
    ))}
    <rect x={792} y={300} width={16} height={400} fill="#3a3f50" stroke={ink} strokeWidth={4} />
    {/* posters */}
    <rect x={110} y={330} width={180} height={240} rx={6} fill="#4a4f66" stroke={ink} strokeWidth={5} />
    <circle cx={200} cy={430} r={50} fill="#6a5f8a" />
    <rect x={330} y={380} width={150} height={190} rx={6} fill="#3f5a66" stroke={ink} strokeWidth={5} />
    {/* bed (left, behind) */}
    <rect x={-40} y={1130} width={430} height={170} rx={20} fill="#5a5f7a" stroke={ink} strokeWidth={SW} />
    <rect x={-40} y={1060} width={110} height={320} rx={16} fill="#4b4f66" stroke={ink} strokeWidth={SW} />
    <rect x={80} y={1090} width={150} height={70} rx={30} fill="#d8d6e6" stroke={ink} strokeWidth={5} />
    <path d="M 120 1180 L 390 1180 L 390 1300 L 120 1300 Z" fill="#7a6f9a" stroke={ink} strokeWidth={5} />
    {/* desk + glowing laptop (right) */}
    <rect x={720} y={1100} width={360} height={24} fill="#6b5a4a" stroke={ink} strokeWidth={5} />
    <rect x={740} y={1124} width={20} height={256} fill="#6b5a4a" stroke={ink} strokeWidth={4} />
    <rect x={1040} y={1124} width={20} height={256} fill="#6b5a4a" stroke={ink} strokeWidth={4} />
    <ellipse cx={890} cy={1040} rx={220} ry={120} fill="#7fb0ff" opacity={0.18 + 0.04 * Math.sin(frame / 7)} />
    <rect x={820} y={990} width={150} height={100} rx={6} fill="#2b2e38" stroke={ink} strokeWidth={5} />
    <rect x={832} y={1000} width={126} height={78} fill="#9fc4ff" />
  </>
);

// ------------------------------------------------------------------ GARAGE (car on a lift)
const Garage: React.FC<{frame: number}> = () => (
  <>
    <Wall top="#bfc3c9" bottom="#aeb3ba" floor="#8e9097" floorLine="#7c7e85" tiles baseboard="#d9dbe0" />
    {/* hazard stripe */}
    <g>
      {Array.from({length: 20}).map((_, i) => (
        <path key={i} d={`M ${i * 60} 980 l 30 0 l -30 40 l -30 0 Z`} fill={i % 2 ? '#2b2e38' : '#e0b43a'} />
      ))}
      <rect y={980} width={1080} height={40} fill="none" stroke={ink} strokeWidth={4} />
    </g>
    {/* pegboard with tools */}
    <rect x={70} y={330} width={420} height={330} rx={8} fill="#c9a77c" stroke={ink} strokeWidth={SW} />
    {Array.from({length: 40}).map((_, i) => <circle key={i} cx={95 + (i % 10) * 40} cy={355 + Math.floor(i / 10) * 80} r={4} fill="#8a6b4a" />)}
    <path d="M 130 400 l 0 160 M 112 400 l 36 0" stroke="#5d6270" strokeWidth={14} strokeLinecap="round" />
    <path d="M 220 420 a 26 26 0 1 1 0.1 0 M 220 446 l 0 120" stroke="#5d6270" strokeWidth={12} fill="none" strokeLinecap="round" />
    <path d="M 320 410 l 60 140 M 380 410 l -60 140" stroke="#c96b6b" strokeWidth={12} strokeLinecap="round" />
    {/* car on lift (back, right) */}
    <rect x={600} y={820} width={30} height={160} fill="#e0b43a" stroke={ink} strokeWidth={4} />
    <rect x={960} y={820} width={30} height={160} fill="#e0b43a" stroke={ink} strokeWidth={4} />
    <rect x={570} y={800} width={450} height={24} fill="#5d6270" stroke={ink} strokeWidth={5} />
    <path d="M 580 790 L 600 700 Q 640 640 720 630 L 880 630 Q 950 640 990 700 L 1010 790 Z" fill="#9aa6b8" stroke={ink} strokeWidth={SW} />
    <path d="M 650 700 L 690 650 L 790 650 L 790 700 Z M 810 700 L 810 650 L 900 650 L 950 700 Z" fill="#cfe0ee" stroke={ink} strokeWidth={4} />
    <circle cx={660} cy={790} r={34} fill="#2b2e38" stroke={ink} strokeWidth={5} />
    <circle cx={930} cy={790} r={34} fill="#2b2e38" stroke={ink} strokeWidth={5} />
  </>
);

// ------------------------------------------------------------------ CLINIC (dentist)
const Clinic: React.FC<{frame: number}> = ({frame}) => (
  <>
    <Wall top="#e6f0ef" bottom="#d3e3e1" floor="#c8d6d4" floorLine="#b3c4c1" tiles baseboard="#f4f8f8" />
    <rect y={560} width={1080} height={16} fill="#9fc8c2" />
    {/* teeth chart */}
    <rect x={110} y={320} width={260} height={200} rx={8} fill="#fff" stroke={ink} strokeWidth={5} />
    {Array.from({length: 7}).map((_, i) => (
      <path key={i} d={`M ${140 + i * 32} 390 q 12 -24 24 0 l -4 50 q -8 10 -16 0 Z`} fill="#f4f1ec" stroke={ink} strokeWidth={3} />
    ))}
    {/* dental chair (back right) */}
    <path d="M 680 1050 L 980 1000 L 1000 1040 L 720 1100 Z" fill="#6fb3a8" stroke={ink} strokeWidth={SW} />
    <path d="M 660 1060 L 610 900 L 650 890 L 710 1050 Z" fill="#6fb3a8" stroke={ink} strokeWidth={SW} />
    <rect x={800} y={1080} width={40} height={300} fill="#b6bac4" stroke={ink} strokeWidth={5} />
    <rect x={720} y={1350} width={200} height={30} rx={8} fill="#8c9099" stroke={ink} strokeWidth={5} />
    {/* lamp arm */}
    <path d="M 1080 520 L 900 640 L 860 760" fill="none" stroke="#8c9099" strokeWidth={14} strokeLinecap="round" />
    <path d="M 820 760 L 900 760 L 880 800 L 840 800 Z" fill="#f3e6cc" stroke={ink} strokeWidth={5} />
    <ellipse cx={860} cy={830} rx={90} ry={40} fill="#fff8d8" opacity={0.3 + 0.05 * Math.sin(frame / 9)} />
    {/* cabinet (left) */}
    <rect x={40} y={1120} width={260} height={260} fill="#f4f8f8" stroke={ink} strokeWidth={SW} />
    <line x1={170} y1={1120} x2={170} y2={1380} stroke={ink} strokeWidth={4} />
    <rect x={60} y={1080} width={60} height={40} rx={6} fill="#9fc8c2" stroke={ink} strokeWidth={4} />
  </>
);

// ------------------------------------------------------------------ KITCHEN (washing machine)
const Kitchen: React.FC<{frame: number}> = ({frame}) => (
  <>
    <Wall top="#efe8dc" bottom="#e2d9cb" floor="#b9a58f" floorLine="#a48f78" tiles />
    {/* tiles backsplash */}
    {Array.from({length: 8}).map((_, i) => (
      <line key={i} x1={0} y1={820 + i * 40} x2={1080} y2={820 + i * 40} stroke="#d6cbb9" strokeWidth={3} />
    ))}
    {/* upper cabinets */}
    {[60, 300, 540].map((x) => (
      <g key={x}>
        <rect x={x} y={420} width={220} height={260} rx={8} fill="#c9b79e" stroke={ink} strokeWidth={SW} />
        <circle cx={x + 190} cy={560} r={8} fill={ink} />
      </g>
    ))}
    {/* window */}
    <rect x={790} y={380} width={240} height={300} rx={8} fill="#bcd8f0" stroke={ink} strokeWidth={SW} />
    <line x1={910} y1={380} x2={910} y2={680} stroke={ink} strokeWidth={5} />
    {/* counter (left) */}
    <rect x={-20} y={1100} width={560} height={280} fill="#c9b79e" stroke={ink} strokeWidth={SW} />
    <rect x={-30} y={1080} width={580} height={28} rx={6} fill="#8c7f72" stroke={ink} strokeWidth={SW} />
    <rect x={120} y={1020} width={70} height={60} rx={8} fill="#e0b43a" stroke={ink} strokeWidth={4} />
    {/* fridge */}
    <rect x={590} y={720} width={180} height={660} rx={14} fill="#e6e8ec" stroke={ink} strokeWidth={SW} />
    <line x1={590} y1={980} x2={770} y2={980} stroke={ink} strokeWidth={5} />
    <rect x={740} y={800} width={10} height={120} rx={5} fill="#9aa0ad" />
    {/* washing machine (right) */}
    <rect x={820} y={1090} width={240} height={290} rx={14} fill="#f4f5f8" stroke={ink} strokeWidth={SW} />
    <rect x={820} y={1090} width={240} height={50} rx={10} fill="#dfe2e8" stroke={ink} strokeWidth={5} />
    <circle cx={940} cy={1250} r={80} fill="#9fc4e8" stroke={ink} strokeWidth={SW} />
    <path d={`M ${940 + Math.cos(frame / 6) * 40} ${1250 + Math.sin(frame / 6) * 40} a 40 40 0 0 0 ${-Math.cos(frame / 6) * 80} ${-Math.sin(frame / 6) * 80}`} fill="none" stroke="#fff" strokeWidth={8} opacity={0.6} />
    <circle cx={1020} cy={1115} r={10} fill="#c96b6b" />
  </>
);

// ------------------------------------------------------------------ OFFICE
const Office: React.FC<{frame: number}> = ({frame}) => (
  <>
    <Wall top="#e3e6ea" bottom="#d4d9df" floor="#9aa0ad" floorLine="#8a909c" />
    {/* blinds window */}
    <rect x={80} y={300} width={920} height={420} rx={8} fill="#cfe0ee" stroke={ink} strokeWidth={SW} />
    {Array.from({length: 13}).map((_, i) => <rect key={i} x={84} y={306 + i * 32} width={912} height={18} fill="#f4f5f8" opacity={0.9} />)}
    {/* desks with monitors */}
    {[0, 1].map((k) => (
      <g key={k} transform={`translate(${k ? 640 : -60} 0)`}>
        <rect x={60} y={1090} width={420} height={22} fill="#b9a58f" stroke={ink} strokeWidth={5} />
        <rect x={80} y={1112} width={18} height={268} fill="#8c9099" stroke={ink} strokeWidth={4} />
        <rect x={442} y={1112} width={18} height={268} fill="#8c9099" stroke={ink} strokeWidth={4} />
        <rect x={180} y={960} width={190} height={120} rx={8} fill="#2b2e38" stroke={ink} strokeWidth={5} />
        <rect x={192} y={972} width={166} height={92} fill={k ? '#9fd0a8' : '#9fc4ff'} opacity={0.85 + 0.15 * Math.sin(frame / 11 + k)} />
        <rect x={262} y={1080} width={26} height={12} fill="#5d6270" />
      </g>
    ))}
    {/* plant + clock */}
    <circle cx={540} cy={820} r={46} fill="#fff" stroke={ink} strokeWidth={5} />
    <path d={`M 540 820 L 540 790 M 540 820 L ${540 + Math.cos(frame / 30) * 22} ${820 + Math.sin(frame / 30) * 22}`} stroke={ink} strokeWidth={5} strokeLinecap="round" />
  </>
);

// ------------------------------------------------------------------ BANK
const Bank: React.FC<{frame: number}> = ({frame}) => (
  <>
    <Wall top="#e9e4d8" bottom="#dcd5c6" floor="#cbc2b0" floorLine="#b5ad9b" tiles />
    {/* columns */}
    {[90, 990].map((x) => (
      <g key={x}>
        <rect x={x - 50} y={240} width={100} height={FLOOR_Y - 240} fill="#f2ede4" stroke={ink} strokeWidth={SW} />
        <rect x={x - 70} y={220} width={140} height={34} fill="#e2dacb" stroke={ink} strokeWidth={SW} />
        {[0, 1, 2].map((k) => <line key={k} x1={x - 25 + k * 25} y1={270} x2={x - 25 + k * 25} y2={FLOOR_Y - 20} stroke="#d6cdbb" strokeWidth={5} />)}
      </g>
    ))}
    {/* logo coin */}
    <circle cx={830} cy={560} r={70} fill="#d9b44a" stroke={ink} strokeWidth={SW} />
    <circle cx={830} cy={560} r={45} fill="none" stroke="#f2d77a" strokeWidth={8} />
    {/* counter with glass */}
    <rect x={160} y={1090} width={760} height={290} fill="#8a6f55" stroke={ink} strokeWidth={SW} />
    <rect x={150} y={1070} width={780} height={28} rx={6} fill="#6b5640" stroke={ink} strokeWidth={SW} />
    <rect x={180} y={820} width={720} height={250} fill="#cfe0ee" opacity={0.35} stroke={ink} strokeWidth={4} />
    {/* ATM screen glow */}
    <rect x={190} y={560} width={200} height={140} rx={10} fill="#3a3d48" stroke={ink} strokeWidth={5} />
    <rect x={206} y={575} width={168} height={92} fill="#9fd0a8" opacity={0.8 + 0.2 * Math.sin(frame / 8)} />
  </>
);

// ------------------------------------------------------------------ SUPERMARKET
const Supermarket: React.FC<{frame: number}> = () => {
  const colors = ['#e2a7a7', '#a7c4e2', '#e2d5a7', '#a7e2b8', '#d0a7e2'];
  return (
    <>
      <Wall top="#eef0f2" bottom="#e1e4e8" floor="#d8d6d0" floorLine="#c4c1ba" tiles baseboard="#f4f5f8" />
      {/* shelves left & right with products */}
      {[
        [30, 380],
        [700, 380],
      ].map(([x0, w], s) => (
        <g key={s}>
          <rect x={x0} y={420} width={w} height={960} fill="#c9ccd2" stroke={ink} strokeWidth={SW} />
          {[0, 1, 2, 3].map((r) => (
            <g key={r}>
              <rect x={x0 + 10} y={600 + r * 200} width={w - 20} height={14} fill="#9aa0ad" />
              {Array.from({length: 7}).map((_, i) => (
                <rect key={i} x={x0 + 20 + i * ((w - 40) / 7)} y={600 + r * 200 - 60 - rand(s, r, i) * 50} width={(w - 40) / 7 - 8} height={60 + rand(s, r, i) * 50} rx={5} fill={colors[(i + r + s) % colors.length]} stroke={ink} strokeWidth={3} />
              ))}
            </g>
          ))}
        </g>
      ))}
    </>
  );
};

// ------------------------------------------------------------------ RESTAURANT
const Restaurant: React.FC<{frame: number}> = ({frame}) => (
  <>
    <Wall top="#5a4a44" bottom="#4a3c37" floor="#6b5240" floorLine="#584232" baseboard="#3a2e28" />
    {/* string lights */}
    <path d="M 0 300 Q 540 420 1080 300" fill="none" stroke="#2a2220" strokeWidth={4} />
    {Array.from({length: 11}).map((_, i) => {
      const x = i * 108;
      const y = 300 + 120 * Math.sin((x / 1080) * Math.PI) * 0.9;
      return <circle key={i} cx={x} cy={y + 14} r={12} fill="#ffd28a" opacity={0.7 + 0.3 * Math.sin(frame / 6 + i)} />;
    })}
    {/* menu board */}
    <rect x={340} y={460} width={400} height={300} rx={10} fill="#2f3a34" stroke="#8a6b4a" strokeWidth={14} />
    {[0, 1, 2, 3].map((k) => <line key={k} x1={380} y1={520 + k * 60} x2={700 - rand(k) * 120} y2={520 + k * 60} stroke="#e8e4d8" strokeWidth={8} strokeLinecap="round" opacity={0.8} />)}
    {/* tables */}
    {[180, 900].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={1120} rx={150} ry={34} fill="#c9a77c" stroke={ink} strokeWidth={SW} />
        <rect x={x - 12} y={1140} width={24} height={240} fill="#3a2e28" />
        <rect x={x - 40} y={1060} width={22} height={50} rx={6} fill="#e8e4d8" stroke={ink} strokeWidth={3} />
        <ellipse cx={x + 40} cy={1100} rx={40} ry={10} fill="#f4f1ec" stroke={ink} strokeWidth={3} />
      </g>
    ))}
  </>
);


// ------------------------------------------------------------------ STUDIO (TV game show)
const Studio: React.FC<{frame: number}> = ({frame}) => (
  <>
    <defs>
      <linearGradient id="studio-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1b1446" />
        <stop offset="1" stopColor="#2b1d5e" />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#studio-bg)" />
    {/* moving spotlight beams */}
    {[0, 1, 2, 3].map((i) => {
      const a = Math.sin(frame / 30 + i * 1.7) * 18;
      const x = 120 + i * 280;
      return <path key={i} d={`M ${x} -20 L ${x - 160} 1380 L ${x + 160} 1380 Z`} fill={['#ffd23f', '#3ddc84', '#4d8dff', '#ff6fae'][i]} opacity={0.07} transform={`rotate(${a} ${x} -20)`} />;
    })}
    {/* big screen (top) */}
    <rect x={230} y={430} width={620} height={250} rx={20} fill="#0d0a24" stroke="#ffd23f" strokeWidth={10} />
    {Array.from({length: 24}).map((_, i) => (
      <circle key={i} cx={250 + (i % 12) * 52} cy={i < 12 ? 418 : 692} r={8} fill="#ffd23f" opacity={0.5 + 0.5 * Math.sin(frame / 4 + i)} />
    ))}
    {/* stage floor */}
    <rect y={FLOOR_Y} width={1080} height={1920 - FLOOR_Y} fill="#3a2a6e" />
    {Array.from({length: 9}).map((_, i) => <line key={i} x1={0} y1={FLOOR_Y + 30 + i * 60} x2={1080} y2={FLOOR_Y + 30 + i * 60} stroke="#4a3a86" strokeWidth={4} />)}
    <ellipse cx={540} cy={FLOOR_Y + 120} rx={500} ry={70} fill="#ffd23f" opacity={0.1} />
  </>
);

// ------------------------------------------------------------------ CAFE (morning coffee counter)
const Cafe: React.FC<{frame: number}> = ({frame}) => (
  <>
    <Wall top="#f1e6d6" bottom="#e6d6c0" floor="#a07b5a" floorLine="#8c6a4c" />
    {/* menu board */}
    <rect x={120} y={360} width={360} height={260} rx={12} fill="#2f3a34" stroke="#8a6b4a" strokeWidth={12} />
    {[0, 1, 2, 3].map((k) => (
      <g key={k}>
        <line x1={150} y1={420 + k * 52} x2={340 - rand(k, 9) * 60} y2={420 + k * 52} stroke="#e8e4d8" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
        <circle cx={440} cy={420 + k * 52} r={9} fill="#ffd23f" opacity={0.85} />
      </g>
    ))}
    {/* hanging lamps */}
    {[640, 860].map((x, i) => (
      <g key={x}>
        <line x1={x} y1={0} x2={x} y2={300} stroke="#555" strokeWidth={4} />
        <path d={`M ${x - 50} 340 L ${x + 50} 340 L ${x + 30} 296 L ${x - 30} 296 Z`} fill="#c96b3b" stroke={ink} strokeWidth={5} />
        <ellipse cx={x} cy={380} rx={90} ry={40} fill="#ffe2a8" opacity={0.25 + 0.05 * Math.sin(frame / 9 + i)} />
      </g>
    ))}
    {/* counter + espresso machine (right) */}
    <rect x={600} y={1110} width={500} height={270} fill="#8a5a35" stroke={ink} strokeWidth={SW} />
    <rect x={580} y={1090} width={520} height={28} rx={6} fill="#5e3a20" stroke={ink} strokeWidth={SW} />
    <rect x={780} y={930} width={190} height={160} rx={14} fill="#b6bac4" stroke={ink} strokeWidth={SW} />
    <rect x={800} y={950} width={150} height={44} rx={6} fill="#3a3d48" />
    <circle cx={835} cy={972} r={10} fill="#ff4d4d" />
    <circle cx={875} cy={972} r={10} fill="#3ddc84" />
    <rect x={820} y={1040} width={30} height={30} rx={4} fill="#f4f1ec" stroke={ink} strokeWidth={3} />
    {[0, 1, 2].map((k) => (
      <path key={k} d={`M ${835 + Math.sin(frame / 8 + k) * 6} ${1030 - k * 22} q 8 -10 0 -20`} fill="none" stroke="#fff" strokeWidth={4} opacity={0.5} />
    ))}
    {/* small round table (left) */}
    <ellipse cx={180} cy={1150} rx={120} ry={28} fill="#c9a77c" stroke={ink} strokeWidth={SW} />
    <rect x={170} y={1170} width={20} height={210} fill="#3a2e28" />
  </>
);

const SETS: Record<SetName, React.FC<{frame: number}>> = {
  shop: Shop,
  street: Street,
  bedroom: Bedroom,
  garage: Garage,
  clinic: Clinic,
  kitchen: Kitchen,
  office: Office,
  bank: Bank,
  supermarket: Supermarket,
  restaurant: Restaurant,
  studio: Studio,
  cafe: Cafe,
};


// ------------------------------------------------------------------ set parts drawn IN FRONT of the actors
/** Game-show podiums (contestants left/right, host desk in the middle) — legs behind a podium is staging, not a bug. */
const StudioFront: React.FC<{frame: number; who?: {x: number; color: string}[]}> = ({frame, who = []}) => (
  <>
    {who.map((w, i) => (
      <g key={i}>
        <path d={`M ${w.x - 120} 1190 L ${w.x + 120} 1190 L ${w.x + 105} 1460 L ${w.x - 105} 1460 Z`} fill="#241a52" stroke="#14151a" strokeWidth={6} />
        <rect x={w.x - 120} y={1180} width={240} height={26} rx={8} fill={w.color} stroke="#14151a" strokeWidth={5} />
        <rect x={w.x - 80} y={1250} width={160} height={70} rx={12} fill="#0d0a24" stroke={w.color} strokeWidth={5} />
        <circle cx={w.x} cy={1172} r={18} fill="#ff4d4d" stroke="#14151a" strokeWidth={4} opacity={0.6 + 0.4 * Math.sin(frame / 6 + i)} />
      </g>
    ))}
  </>
);
export const SET_FRONT: Partial<Record<SetName, React.FC<{frame: number; who?: {x: number; color: string}[]}>>> = {studio: StudioFront};

/** A set behind the actors, with an optional colored spotlight on the floor (character identity). */
export const SetView: React.FC<{name: SetName; frame: number; night?: boolean; spot?: string}> = ({name, frame, night, spot}) => {
  const S = SETS[name];
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <S frame={frame} />
      {night && <rect width={1080} height={1920} fill="#0b1030" opacity={0.42} />}
      {spot && (
        <>
          <ellipse cx={540} cy={1456} rx={400} ry={66} fill={spot} opacity={0.22} />
          <ellipse cx={540} cy={1456} rx={400} ry={66} fill="none" stroke={spot} strokeWidth={4} opacity={0.4} />
        </>
      )}
    </svg>
  );
};
