// The story world of « IMAGINE… » #1: an open space seen from the front, wider than the frame (x −600…1700) so the
// camera can pan between YOU (foreground), the BOSS (behind his glass wall) and SARAH (next desk).
// Layers are separate components so characters can be sandwiched between them. All in world coordinates
// (= frame coordinates when the camera is at zoom 1, no pan).
import React from 'react';
import {COL, FONT, hard, INK} from './theme';
import {clamp01, ease, popIn} from './kit';

const ol = {stroke: INK, strokeWidth: 8, strokeLinejoin: 'round' as const};
const WORLD = {x: -600, w: 2300};
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={WORLD.w} height={1920} viewBox={`${WORLD.x} 0 ${WORLD.w} 1920`} style={{position: 'absolute', left: WORLD.x, top: 0, overflow: 'visible'}}>
    {children}
  </svg>
);

export const GLASS = {x0: 560, x1: 1300, y0: 360, floor: 1250};
export const SPOT = {
  you: {x: 430, y: 1360},
  boss: {x: 880, y: 1120},
  sarah: {x: -190, y: 1360},
};

/** wall, floor, window, clock, and the inside of the boss's glass office */
export const OfficeBack: React.FC<{t: number; clock?: string}> = ({t, clock = '14:02'}) => {
  const [hh, mm] = clock.split(':').map(Number);
  const ma = (mm / 60) * 360;
  const ha = ((hh % 12) / 12) * 360 + mm / 2;
  return (
    <Svg>
      <defs>
        <pattern id="osDots" width={40} height={40} patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
          <circle cx={10} cy={10} r={5} fill="#FFDDA8" />
          <circle cx={30} cy={30} r={5} fill="#FFDDA8" />
        </pattern>
      </defs>
      <rect x={WORLD.x} y={0} width={WORLD.w} height={1250} fill="#FFE9C7" />
      <rect x={WORLD.x} y={0} width={WORLD.w} height={1250} fill="url(#osDots)" />
      {/* window (left, behind Sarah) */}
      <g transform="translate(-560 400)">
        <rect x={10} y={10} width={320} height={360} rx={18} fill={INK} />
        <rect width={320} height={360} rx={18} fill="#9FD8FF" {...ol} />
        <path d="M 8 360 L 8 240 L 60 240 L 60 190 L 110 190 L 110 270 L 160 270 L 160 160 L 220 160 L 220 250 L 270 250 L 270 210 L 312 210 L 312 360 Z" fill="#6FB6E8" />
        {Array.from({length: 6}).map((_, i) => (
          <rect key={i} x={6} y={18 + i * 34} width={308} height={16} rx={4} fill="#ffffffcc" stroke={INK} strokeWidth={4} />
        ))}
      </g>
      {/* wall clock */}
      <g transform="translate(300 520)">
        <circle cx={8} cy={8} r={80} fill={INK} />
        <circle r={80} fill={COL.white} {...ol} />
        {Array.from({length: 12}).map((_, i) => (
          <line key={i} x1={0} y1={-64} x2={0} y2={-54} stroke={INK} strokeWidth={6} transform={`rotate(${i * 30})`} strokeLinecap="round" />
        ))}
        <line x1={0} y1={0} x2={0} y2={-40} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${ha})`} />
        <line x1={0} y1={0} x2={0} y2={-58} stroke={INK} strokeWidth={7} strokeLinecap="round" transform={`rotate(${ma})`} />
        <line x1={0} y1={0} x2={0} y2={-60} stroke={COL.red} strokeWidth={4} strokeLinecap="round" transform={`rotate(${(t * 6) % 360})`} />
        <circle r={8} fill={INK} />
      </g>
      {/* boss office: inside */}
      <rect x={GLASS.x0} y={GLASS.y0} width={GLASS.x1 - GLASS.x0} height={GLASS.floor - GLASS.y0} fill="#FFD9A6" />
      <g transform="translate(640 470)">
        <rect x={8} y={8} width={190} height={150} rx={10} fill={INK} />
        <rect width={190} height={150} rx={10} fill={COL.white} {...ol} />
        <polyline points="22,120 62,92 96,104 140,52 168,36" fill="none" stroke={COL.green} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        <text x={95} y={34} textAnchor="middle" fontFamily={FONT.title} fontSize={22} fill={INK}>
          OBJECTIFS
        </text>
      </g>
      <g transform="translate(1180 900)">
        {[-30, 0, 30].map((a, i) => (
          <path key={i} d={`M 0 0 Q ${a} -90 ${a * 1.8} -150`} stroke="#2FA85E" strokeWidth={16} fill="none" strokeLinecap="round" />
        ))}
        <path d="M -50 0 L 50 0 L 40 100 L -40 100 Z" fill={COL.blue} {...ol} />
      </g>
    </Svg>
  );
};

/** the boss's desk (covers his lower body) with a name plate */
export const BossDesk: React.FC = () => (
  <Svg>
    <rect x={712} y={1042} width={360} height={210} fill={INK} />
    <rect x={700} y={1030} width={360} height={220} rx={10} fill="#C98B55" {...ol} />
    <rect x={700} y={1030} width={360} height={40} rx={10} fill="#E0A56E" {...ol} />
    <g transform="translate(880 1150)">
      <rect x={-90} y={-30} width={180} height={60} rx={10} fill={INK} />
      <text x={0} y={12} textAnchor="middle" fontFamily={FONT.title} fontSize={30} fill={COL.yellow}>
        LE CHEF
      </text>
    </g>
  </Svg>
);

/** glass pane + frame + door of the boss's office (drawn over the boss) */
export const GlassFront: React.FC = () => {
  const {x0, x1, y0, floor} = GLASS;
  return (
    <Svg>
      <rect x={x0} y={y0} width={x1 - x0} height={floor - y0} fill="#CDEBFF" opacity={0.22} />
      <path d={`M ${x0 + 40} ${floor} L ${x0 + 260} ${y0} L ${x0 + 330} ${y0} L ${x0 + 110} ${floor} Z`} fill="#fff" opacity={0.28} />
      <path d={`M ${x0 + 160} ${floor} L ${x0 + 380} ${y0} L ${x0 + 405} ${y0} L ${x0 + 185} ${floor} Z`} fill="#fff" opacity={0.25} />
      <rect x={x0} y={y0} width={x1 - x0} height={floor - y0} fill="none" stroke={INK} strokeWidth={12} />
      <line x1={1130} y1={y0} x2={1130} y2={floor} stroke={INK} strokeWidth={10} />
      <circle cx={1150} cy={880} r={12} fill={INK} />
      <g transform={`translate(${x0 + 40} ${y0 - 70}) rotate(-2)`}>
        <rect x={6} y={6} width={250} height={58} rx={10} fill={INK} />
        <rect width={250} height={58} rx={10} fill={COL.white} {...ol} />
        <text x={125} y={42} textAnchor="middle" fontFamily={FONT.title} fontSize={32} fill={INK}>
          DIRECTION
        </text>
      </g>
    </Svg>
  );
};

/** a foreground desk (top + front), with a laptop seen from behind and a mug or a plant */
export const FrontDesk: React.FC<{x0: number; x1: number; laptopX?: number; mugX?: number; plantX?: number; color?: string}> = ({x0, x1, laptopX, mugX, plantX, color = '#FFFFFF'}) => (
  <Svg>
    {laptopX !== undefined && (
      <g transform={`translate(${laptopX} 1240) scale(0.72)`}>
        <path d="M -190 0 L -160 -210 L 160 -210 L 190 0 Z" fill={INK} transform="translate(10 8)" />
        <path d="M -190 0 L -160 -210 L 160 -210 L 190 0 Z" fill="#C9CED8" {...ol} />
        <circle cx={0} cy={-110} r={26} fill={COL.white} stroke={INK} strokeWidth={6} />
        <rect x={-118} y={-176} width={64} height={30} rx={8} fill={COL.pink} stroke={INK} strokeWidth={5} transform="rotate(-8 -86 -161)" />
      </g>
    )}
    {mugX !== undefined && (
      <g transform={`translate(${mugX} 1232)`}>
        <path d="M 40 -64 q 36 0 36 26 q 0 26 -36 26" fill="none" stroke={INK} strokeWidth={9} />
        <rect x={-38} y={-92} width={84} height={92} rx={14} fill={COL.blue} {...ol} />
      </g>
    )}
    {plantX !== undefined && (
      <g transform={`translate(${plantX} 1236)`}>
        {[-26, 0, 26].map((a, i) => (
          <path key={i} d={`M 0 -70 Q ${a} -150 ${a * 1.9} -210`} stroke="#2FA85E" strokeWidth={16} fill="none" strokeLinecap="round" />
        ))}
        <path d="M -46 -80 L 46 -80 L 36 0 L -36 0 Z" fill={COL.orange} {...ol} />
      </g>
    )}
    <rect x={x0 + 14} y={1247} width={x1 - x0} height={64} rx={18} fill={INK} />
    <rect x={x0} y={1235} width={x1 - x0} height={64} rx={18} fill={color} {...ol} />
    <rect x={x0 + 40} y={1299} width={x1 - x0 - 80} height={460} fill="#E8E2D6" stroke={INK} strokeWidth={8} />
    <rect x={x0 + 80} y={1350} width={220} height={100} rx={14} fill="#F6F1E8" stroke={INK} strokeWidth={6} />
    <rect x={x0 + 150} y={1392} width={80} height={16} rx={8} fill={INK} />
  </Svg>
);

/** the floor in front (covers everything below the desks) */
export const Floor: React.FC = () => (
  <Svg>
    <rect x={WORLD.x} y={1250} width={WORLD.w} height={670} fill="#E7B985" />
    <line x1={WORLD.x} y1={1250} x2={WORLD.x + WORLD.w} y2={1250} stroke={INK} strokeWidth={8} />
  </Svg>
);

// ------------------------------------------------------------------ diegetic UI (in world coordinates)
/** A bubble above someone's head. (x, y) = tip of the tail. */
export const HeadBubble: React.FC<{t: number; at: number; out?: number; x: number; y: number; children: React.ReactNode; bg?: string; dashed?: boolean; w?: number; tail?: 'left' | 'center' | 'right'}> = ({t, at, out = 1e9, x, y, children, bg = COL.white, dashed, w, tail = 'center'}) => {
  if (t < at || t > out + 0.3) return null;
  const p = popIn(t, at, 0.35);
  const o = 1 - ease(t, out, 0.25);
  const tx = tail === 'left' ? '18%' : tail === 'right' ? '82%' : '50%';
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-${tx}, -100%) scale(${p})`, transformOrigin: `${tx} 100%`, opacity: o}}>
      <div style={{position: 'relative', width: w, background: bg, border: `7px ${dashed ? 'dashed' : 'solid'} ${INK}`, borderRadius: 30, padding: '14px 24px', boxShadow: hard(9), marginBottom: 30}}>
        {children}
        <svg width={44} height={36} style={{position: 'absolute', left: `calc(${tx} - 22px)`, bottom: -36, overflow: 'visible'}}>
          <path d="M 4 -4 L 22 30 L 40 -4" fill={bg} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <rect x={2} y={-12} width={40} height={10} fill={bg} />
        </svg>
      </div>
    </div>
  );
};

export const Dots: React.FC<{t: number; size?: number}> = ({t, size = 22}) => (
  <div style={{display: 'flex', gap: size * 0.55, padding: '6px 4px'}}>
    {[0, 1, 2].map((i) => {
      const b = Math.max(0, Math.sin(t * 7 - i * 0.9));
      return <div key={i} style={{width: size, height: size, borderRadius: 99, background: INK, opacity: 0.35 + 0.65 * b, transform: `translateY(${-b * size * 0.4}px)`}} />;
    })}
  </div>
);

export const TickIcon: React.FC<{read: boolean; size?: number}> = ({read, size = 64}) => {
  const c = read ? COL.blue : '#7B8088';
  return (
    <svg width={size * 1.4} height={size} viewBox="0 0 48 34">
      <path d="M 4 18 L 12 26 L 28 8" fill="none" stroke={c} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 20 24 L 22 26 L 38 8" fill="none" stroke={c} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** vibration marks around a point (phone buzzing) */
export const Buzz: React.FC<{t: number; at: number; dur?: number; x: number; y: number; size?: number}> = ({t, at, dur = 1, x, y, size = 1}) => {
  if (t < at || t > at + dur) return null;
  const on = Math.floor((t - at) * 16) % 2 === 0;
  return (
    <svg width={300} height={200} style={{position: 'absolute', left: x - 150, top: y - 100, overflow: 'visible', transform: `scale(${size})`}}>
      {[-1, 1].map((s) =>
        [0, 1].map((k) => <path key={`${s}${k}`} d={`M ${150 + s * (60 + k * 26)} ${70 - k * 8} q ${s * 16} 30 0 ${60 + k * 16}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={on ? 1 : 0.35} />),
      )}
    </svg>
  );
};

/** neo-brutalist tag with an arrow pointing down at (x, y) */
export const ArrowTag: React.FC<{t: number; at: number; x: number; y: number; text: string; bg?: string; color?: string; size?: number}> = ({t, at, x, y, text, bg = COL.red, color = '#fff', size = 46}) => {
  if (t < at) return null;
  const p = popIn(t, at, 0.4);
  const bob = Math.sin((t - at) * 6) * 6;
  return (
    <div style={{position: 'absolute', left: x, top: y + bob, transform: `translate(-50%, -100%) scale(${p})`, transformOrigin: '50% 100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{background: bg, color, border: `7px solid ${INK}`, borderRadius: 16, padding: '6px 20px 10px', fontFamily: FONT.title, fontSize: size, boxShadow: hard(8), whiteSpace: 'nowrap', transform: 'rotate(-3deg)'}}>{text}</div>
      <svg width={60} height={50} style={{marginTop: -4}}>
        <path d="M 8 4 L 30 44 L 52 4 Z" fill={bg} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

/** your orange hand holding the phone from the bottom right (POV shots), thumb pressing at `press` times */
export const PovHand: React.FC<{t: number; color: string; press?: number[]; thumb?: [number, number]; rest?: [number, number]}> = ({t, color, press = [], thumb = [800, 1255], rest = [860, 1330]}) => {
  const k = press.reduce((m, p) => Math.max(m, t >= p - 0.18 && t <= p + 0.18 ? 1 - Math.abs(t - p) / 0.18 : 0), 0);
  const tip = [rest[0] + (thumb[0] - rest[0]) * clamp01(k * 1.2), rest[1] + (thumb[1] - rest[1]) * clamp01(k * 1.2)];
  const arm = `M 1180 2050 Q 1010 1620 910 1420`;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <path d={arm} stroke={INK} strokeWidth={128} strokeLinecap="round" fill="none" />
      <path d={arm} stroke={color} strokeWidth={104} strokeLinecap="round" fill="none" />
      <ellipse cx={905} cy={1395} rx={92} ry={78} fill={color} stroke={INK} strokeWidth={10} />
      <path d={`M 900 1380 L ${tip[0]} ${tip[1]}`} stroke={INK} strokeWidth={62} strokeLinecap="round" />
      <path d={`M 900 1380 L ${tip[0]} ${tip[1]}`} stroke={color} strokeWidth={44} strokeLinecap="round" />
      <ellipse cx={tip[0]} cy={tip[1]} rx={16} ry={12} fill="#FFFFFF66" />
    </svg>
  );
};
