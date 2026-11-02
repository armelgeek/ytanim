import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Stickman, LOOKS, LookName} from './components/Stickman';
import {POSES, POSE_FACE, PoseName} from './components/poses';
import {ensureFonts} from './lib/fonts';
import {C, FONT} from './theme';

ensureFonts();

/** Debug sheet: every pose x every look. Render with `npm run still -- PoseSheet`. */
export const PoseSheet: React.FC = () => {
  const names = Object.keys(POSES) as PoseName[];
  const looks = Object.keys(LOOKS) as LookName[];
  const cols = 5;
  return (
    <AbsoluteFill style={{background: '#1b1d26'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {names.map((n, i) => {
          const cx = 110 + (i % cols) * 215;
          const cy = 250 + Math.floor(i / cols) * 300;
          return (
            <g key={n}>
              <Stickman x={cx} y={cy} size={230} pose={POSES[n]} face={POSE_FACE[n] ?? 'smug'} look={looks[i % looks.length]} seed={i} idle={false} />
              <text x={cx} y={cy + 40} fill={C.text} fontFamily={FONT.ui} fontWeight={800} fontSize={24} textAnchor="middle">
                {n}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
