// Flat neo-brutalist sets for the « IMAGINE… » series (back wall, window, clock, plant, desk + laptop).
import React from 'react';
import {COL, INK, hard} from './theme';

const ol = {stroke: INK, strokeWidth: 8, strokeLinejoin: 'round' as const};

/** Office back wall + floor. The desk is a separate layer (drawn in front of the characters). */
export const OfficeWall: React.FC<{t: number; wall?: string; floor?: string; clock?: string}> = ({t, wall = '#FFE9C7', floor = '#E7B985', clock = '14:02'}) => {
  const [hh, mm] = clock.split(':').map(Number);
  const ma = (mm / 60) * 360;
  const ha = ((hh % 12) / 12) * 360 + mm / 2;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <pattern id="wallDots" width={40} height={40} patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
          <circle cx={10} cy={10} r={5} fill="#FFDDA8" />
          <circle cx={30} cy={30} r={5} fill="#FFDDA8" />
        </pattern>
      </defs>
      <rect width={1080} height={1920} fill={wall} />
      <rect width={1080} height={1920} fill="url(#wallDots)" />
      {/* window with blinds */}
      <g transform="translate(120 330)">
        <rect x={10} y={10} width={340} height={380} rx={18} fill={INK} />
        <rect width={340} height={380} rx={18} fill="#9FD8FF" {...ol} />
        {/* skyline */}
        <path d="M 8 380 L 8 250 L 60 250 L 60 200 L 110 200 L 110 280 L 160 280 L 160 170 L 220 170 L 220 260 L 270 260 L 270 220 L 332 220 L 332 380 Z" fill="#6FB6E8" />
        {Array.from({length: 7}).map((_, i) => (
          <rect key={i} x={6} y={20 + i * 34} width={328} height={16} rx={4} fill="#ffffffcc" stroke={INK} strokeWidth={4} />
        ))}
        <line x1={170} y1={0} x2={170} y2={380} stroke={INK} strokeWidth={8} />
      </g>
      {/* wall clock */}
      <g transform="translate(800 470)">
        <circle cx={8} cy={8} r={92} fill={INK} />
        <circle r={92} fill={COL.white} {...ol} />
        {Array.from({length: 12}).map((_, i) => (
          <line key={i} x1={0} y1={-74} x2={0} y2={-62} stroke={INK} strokeWidth={6} transform={`rotate(${i * 30})`} strokeLinecap="round" />
        ))}
        <line x1={0} y1={0} x2={0} y2={-46} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${ha})`} />
        <line x1={0} y1={0} x2={0} y2={-66} stroke={INK} strokeWidth={7} strokeLinecap="round" transform={`rotate(${ma})`} />
        <line x1={0} y1={0} x2={0} y2={-70} stroke={COL.red} strokeWidth={4} strokeLinecap="round" transform={`rotate(${(t * 6) % 360})`} />
        <circle r={9} fill={INK} />
      </g>
      {/* plant */}
      <g transform="translate(930 1010)">
        {[-40, -10, 25, 50].map((a, i) => (
          <path key={i} d={`M 0 0 Q ${a * 1.2} -120 ${a * 2.2} -${170 + i * 20}`} stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" transform={`rotate(${Math.sin(t * 1.3 + i) * 2})`} />
        ))}
        {[-40, -10, 25, 50].map((a, i) => (
          <path key={`g${i}`} d={`M 0 0 Q ${a * 1.2} -120 ${a * 2.2} -${170 + i * 20}`} stroke="#3CC46F" strokeWidth={12} fill="none" strokeLinecap="round" transform={`rotate(${Math.sin(t * 1.3 + i) * 2})`} />
        ))}
        <path d="M -70 0 L 70 0 L 54 130 L -54 130 Z" fill={COL.orange} {...ol} />
      </g>
      {/* floor */}
      <rect x={0} y={1250} width={1080} height={670} fill={floor} />
      <line x1={0} y1={1250} x2={1080} y2={1250} stroke={INK} strokeWidth={8} />
    </svg>
  );
};

/** Desk in front of a seated character (covers the lower body), with a laptop seen from behind and a mug. */
export const Desk: React.FC<{y?: number; color?: string; laptop?: boolean; mug?: boolean; laptopX?: number; mugX?: number}> = ({y = 1120, color = '#FFFFFF', laptop = true, mug = true, laptopX = 540, mugX = 830}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    {laptop && (
      <g transform={`translate(${laptopX} ${y + 6}) scale(0.8)`}>
        <path d="M -190 0 L -160 -210 L 160 -210 L 190 0 Z" fill={INK} transform="translate(10 8)" />
        <path d="M -190 0 L -160 -210 L 160 -210 L 190 0 Z" fill="#C9CED8" {...ol} />
        <circle cx={0} cy={-110} r={26} fill={COL.white} stroke={INK} strokeWidth={6} />
        <rect x={-118} y={-176} width={64} height={30} rx={8} fill={COL.pink} stroke={INK} strokeWidth={5} transform="rotate(-8 -86 -161)" />
      </g>
    )}
    {mug && (
      <g transform={`translate(${mugX} ${y - 4})`}>
        <path d="M 46 -70 q 40 0 40 30 q 0 30 -40 30" fill="none" stroke={INK} strokeWidth={10} />
        <rect x={-40} y={-100} width={92} height={100} rx={14} fill={COL.blue} {...ol} />
        <path d="M -10 -120 q 10 -20 0 -40 M 20 -120 q 10 -20 0 -40" stroke="#00000055" strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
    )}
    <rect x={44} y={y + 12} width={1000} height={70} rx={20} fill={INK} />
    <rect x={30} y={y} width={1000} height={70} rx={20} fill={color} {...ol} />
    <rect x={90} y={y + 70} width={880} height={400} fill="#E8E2D6" stroke={INK} strokeWidth={8} />
    <rect x={130} y={y + 120} width={260} height={110} rx={14} fill="#F6F1E8" stroke={INK} strokeWidth={6} />
    <rect x={210} y={y + 166} width={100} height={18} rx={9} fill={INK} />
  </svg>
);

/** A floating mini chat header (who is typing) shown over a reaction shot. */
export const MiniHeader: React.FC<{name: string; status: string; typing: boolean; avatar: React.ReactNode; x?: number; y?: number; scale?: number}> = ({name, status, typing, avatar, x = 250, y = 330, scale = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `scale(${scale})`, transformOrigin: 'left top', display: 'flex', alignItems: 'center', gap: 16, background: COL.white, border: `7px solid ${INK}`, borderRadius: 30, padding: '14px 26px 14px 16px', boxShadow: hard(10)}}>
    {avatar}
    <div>
      <div style={{fontFamily: '"Bricolage Grotesque", sans-serif', fontWeight: 800, fontSize: 40, color: INK, lineHeight: 1.05}}>{name}</div>
      <div style={{fontFamily: '"Bricolage Grotesque", sans-serif', fontWeight: 700, fontSize: 28, color: typing ? '#13A35A' : '#6B7078', fontStyle: typing ? 'italic' : 'normal'}}>{status}</div>
    </div>
  </div>
);
