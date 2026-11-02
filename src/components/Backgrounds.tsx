import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, H, W} from '../theme';
import {rand} from '../lib/timing';

export type BgName = 'night' | 'dark' | 'studio' | 'sunset';

const Stars: React.FC<{frame: number; n?: number; maxY?: number}> = ({frame, n = 90, maxY = H}) => (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
    {Array.from({length: n}).map((_, i) => {
      const tw = 0.5 + 0.5 * Math.sin(frame / (8 + rand(i, 2) * 10) + i);
      return <circle key={i} cx={rand(i, 1) * W} cy={rand(i, 3) * maxY} r={1 + rand(i, 4) * 2.4} fill="#fff" opacity={0.25 + 0.6 * tw * rand(i, 5)} />;
    })}
  </svg>
);

/** Full-frame backdrop. `floorY` = where the floor starts (studio). */
export const Background: React.FC<{name: BgName; frame: number; floorY?: number}> = ({name, frame, floorY = 1450}) => {
  if (name === 'night') {
    return (
      <AbsoluteFill style={{background: `radial-gradient(120% 70% at 50% 0%, #1a2244 0%, ${C.bgNight} 55%, #05060c 100%)`}}>
        <Stars frame={frame} />
      </AbsoluteFill>
    );
  }
  if (name === 'sunset') {
    return (
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #2a1640 0%, #5b2a4e 45%, #c8643b 100%)'}}>
        <Stars frame={frame} n={40} maxY={700} />
      </AbsoluteFill>
    );
  }
  if (name === 'studio') {
    return (
      <AbsoluteFill style={{background: '#2b2e37'}}>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          <defs>
            <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1f2129" />
              <stop offset="1" stopColor="#363a46" />
            </linearGradient>
            <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3f4350" />
              <stop offset="1" stopColor="#1c1e25" />
            </linearGradient>
            <radialGradient id="spot" cx="0.5" cy="0.35" r="0.6">
              <stop offset="0" stopColor="#ffffff" stopOpacity={0.09} />
              <stop offset="1" stopColor="#ffffff" stopOpacity={0} />
            </radialGradient>
          </defs>
          <rect width={W} height={floorY} fill="url(#wall)" />
          {Array.from({length: 7}).map((_, i) => (
            <rect key={i} x={i * 170 - 20} y={0} width={4} height={floorY} fill="#00000030" />
          ))}
          <rect y={floorY} width={W} height={H - floorY} fill="url(#floor)" />
          <rect y={floorY - 6} width={W} height={10} fill="#4a4e5b" />
          <rect width={W} height={H} fill="url(#spot)" />
        </svg>
      </AbsoluteFill>
    );
  }
  return <AbsoluteFill style={{background: `radial-gradient(90% 60% at 50% 45%, #17181f 0%, ${C.bgDark} 70%)`}} />;
};

/** Horizontal lane band (for stacked "rows" comparisons). */
export const LanePanel: React.FC<{y: number; h: number; tint: string; accent: string; dim?: number}> = ({y, h, tint, accent, dim = 0}) => (
  <div style={{position: 'absolute', left: 0, top: y, width: W, height: h}}>
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: `linear-gradient(180deg, ${tint}ee 0%, ${tint}aa 70%, ${tint}66 100%)`,
      }}
    />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: 'repeating-linear-gradient(90deg, #00000022 0px, #00000022 3px, transparent 3px, transparent 120px)',
      }}
    />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 7, background: accent, boxShadow: `0 0 18px ${accent}`}} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 26, background: '#00000055'}} />
    <div style={{position: 'absolute', inset: 0, background: '#000', opacity: dim}} />
  </div>
);
