import React from 'react';
import {rand} from '../lib/timing';

// Flat-design living room of the three roommates. Deliberately neutral (greys / warm beige) so the
// yellow, green and blue characters are the only saturated things on screen.

export const FLOOR_Y = 1380;

export const LivingRoom: React.FC<{night?: boolean; frame: number}> = ({night = false, frame}) => {
  const wall = night ? '#2b2f3d' : '#e9e3da';
  const wall2 = night ? '#232634' : '#ded6cb';
  const floor = night ? '#3a3330' : '#b89f86';
  const floorLine = night ? '#2c2624' : '#a48b72';
  const sky = night ? '#0d1326' : '#bcd8f0';
  const sofa = night ? '#4b505e' : '#8d929e';
  const sofaD = night ? '#3a3e4a' : '#737884';
  const ink = '#14151a';
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="lr-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={wall2} />
          <stop offset="1" stopColor={wall} />
        </linearGradient>
        <radialGradient id="lr-lamp" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd28a" stopOpacity={night ? 0.55 : 0.15} />
          <stop offset="1" stopColor="#ffd28a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={1080} height={FLOOR_Y} fill="url(#lr-wall)" />
      {/* window + skyline */}
      <rect x={120} y={360} width={840} height={560} rx={10} fill={sky} stroke={ink} strokeWidth={8} />
      {Array.from({length: 9}).map((_, i) => {
        const w = 70 + rand(i, 2) * 60;
        const h = 140 + rand(i, 3) * 260;
        const x = 130 + i * 96;
        return (
          <g key={i}>
            <rect x={x} y={912 - h} width={w} height={h} fill={night ? '#1b2238' : '#9fb3c8'} />
            {Array.from({length: 12}).map((__, j) => {
              const lit = rand(i, j, 5) > 0.6;
              return <rect key={j} x={x + 10 + (j % 3) * 20} y={912 - h + 14 + Math.floor(j / 3) * 26} width={10} height={14} fill={night ? (lit ? '#ffcf7a' : '#2a3352') : '#c7d6e5'} opacity={night ? 1 : 0.8} />;
            })}
          </g>
        );
      })}
      {night && <circle cx={850} cy={450} r={34} fill="#f3efe0" />}
      <rect x={532} y={360} width={16} height={560} fill={night ? '#3a3f50' : '#f4f1ec'} stroke={ink} strokeWidth={5} />
      <rect x={120} y={630} width={840} height={14} fill={night ? '#3a3f50' : '#f4f1ec'} stroke={ink} strokeWidth={5} />
      <rect x={100} y={912} width={880} height={26} rx={6} fill={night ? '#3a3f50' : '#f4f1ec'} stroke={ink} strokeWidth={6} />
      {/* curtains */}
      {[60, 960].map((x, i) => (
        <path
          key={x}
          d={`M ${x} 330 Q ${x + (i ? -30 : 30)} 640 ${x + (i ? 10 : -10)} 980 L ${x + (i ? 70 : -70)} 980 Q ${x + (i ? 50 : -50)} 640 ${x + (i ? 60 : -60)} 330 Z`}
          fill={night ? '#5a4d63' : '#d9cbb8'}
          stroke={ink}
          strokeWidth={6}
        />
      ))}
      <rect x={40} y={318} width={1000} height={18} rx={9} fill={night ? '#57586a' : '#8b7f72'} stroke={ink} strokeWidth={5} />
      {/* lamp */}
      <circle cx={940} cy={1000} r={260} fill="url(#lr-lamp)" />
      <rect x={932} y={1010} width={14} height={FLOOR_Y - 1010} fill="#33343c" stroke={ink} strokeWidth={4} />
      <path d="M 880 1010 L 1000 1010 L 975 930 L 905 930 Z" fill={night ? '#ffe2a8' : '#f3e6cc'} stroke={ink} strokeWidth={6} />
      {/* plant */}
      <g transform="translate(110 1380)">
        <path d="M -48 0 L -38 -120 L 38 -120 L 48 0 Z" fill="#c8643b" stroke={ink} strokeWidth={6} />
        {Array.from({length: 7}).map((_, i) => {
          const a = -1.2 + i * 0.4 + Math.sin(frame / 25 + i) * 0.03;
          return (
            <ellipse
              key={i}
              cx={Math.sin(a) * 70}
              cy={-150 - Math.cos(a) * 90}
              rx={22}
              ry={62}
              transform={`rotate(${(a * 180) / Math.PI} ${Math.sin(a) * 70} ${-150 - Math.cos(a) * 90})`}
              fill={night ? '#2f5a3a' : '#5c9a5a'}
              stroke={ink}
              strokeWidth={5}
            />
          );
        })}
      </g>
      {/* sofa behind the characters */}
      <rect x={170} y={1060} width={740} height={210} rx={46} fill={sofa} stroke={ink} strokeWidth={8} />
      <rect x={140} y={1180} width={800} height={150} rx={36} fill={sofaD} stroke={ink} strokeWidth={8} />
      <rect x={110} y={1120} width={90} height={230} rx={40} fill={sofa} stroke={ink} strokeWidth={8} />
      <rect x={880} y={1120} width={90} height={230} rx={40} fill={sofa} stroke={ink} strokeWidth={8} />
      {/* floor */}
      <rect y={FLOOR_Y} width={1080} height={1920 - FLOOR_Y} fill={floor} />
      {Array.from({length: 9}).map((_, i) => (
        <line key={i} x1={0} y1={FLOOR_Y + 40 + i * 64} x2={1080} y2={FLOOR_Y + 40 + i * 64} stroke={floorLine} strokeWidth={4} />
      ))}
      <rect y={FLOOR_Y - 10} width={1080} height={14} fill={night ? '#22252f' : '#f2ede6'} stroke={ink} strokeWidth={4} />
      {/* rug */}
      <ellipse cx={540} cy={FLOOR_Y + 120} rx={460} ry={70} fill={night ? '#4a3f52' : '#d8c3a5'} stroke={ink} strokeWidth={6} />
    </svg>
  );
};
