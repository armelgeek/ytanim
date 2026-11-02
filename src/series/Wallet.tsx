import React from 'react';
import {Odometer} from '../components/md/Motion';
import {C, FONT} from '../theme';
import {kick, pop, rand} from '../lib/timing';
import {CastMember} from './cast';

// Floating wallet bubble that follows a character's head. It is the "money HUD" of the series:
// it shakes when money leaves, cries when broke, sweats when low, sparkles when it grows.

export type WalletEvent = {t: number; delta: number};

/** Balance at frame from a list of events (each change animates over ~12 frames). */
export const balanceAt = (events: WalletEvent[], frame: number, fps = 30) => {
  let v = 0;
  let lastAt = -100;
  let lastDelta = 0;
  for (const e of events) {
    const f0 = Math.round(e.t * fps);
    if (frame < f0) continue;
    const p = Math.min(1, (frame - f0 + 1) / 12);
    v += e.delta * (1 - Math.pow(1 - p, 3));
    lastAt = f0;
    lastDelta = e.delta;
  }
  return {v, lastAt, lastDelta};
};

export const Wallet: React.FC<{
  frame: number;
  cast: CastMember;
  x: number;
  y: number; // head top
  value: number;
  text: string;
  changedAt: number;
  lastDelta: number;
  appearAt?: number;
  scale?: number;
}> = ({frame, cast, x, y, value, text, changedAt, lastDelta, appearAt = -100, scale = 1}) => {
  if (frame < appearAt) return null;
  const s = Math.min(1, pop(frame, appearAt, 260, 14)) * scale;
  const since = frame - changedAt;
  const shake = lastDelta < 0 && since >= 0 && since < 10 ? Math.sin(since * 2.4) * 9 * (1 - since / 10) : 0;
  const broke = value <= 0.5;
  const low = !broke && value < 120;
  const color = broke ? C.red : low ? C.orange : C.green;
  const k = kick(frame, changedAt, 0.18, 12);
  return (
    <div style={{position: 'absolute', left: x, top: y - 18, transform: `translate(-50%, -100%) translateX(${shake}px) scale(${s * k})`, transformOrigin: '50% 100%'}}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          background: '#ffffff',
          border: `6px solid ${cast.color}`,
          outline: `4px solid ${C.ink}`,
          borderRadius: 999,
          padding: '6px 22px 6px 12px',
          boxShadow: '0 10px 0 #0003, 0 18px 40px #0005',
          whiteSpace: 'nowrap',
        }}
      >
        <svg width={52} height={44} viewBox="0 0 52 44">
          <rect x={3} y={8} width={46} height={32} rx={8} fill={cast.color} stroke={C.ink} strokeWidth={4} />
          <rect x={30} y={17} width={19} height={14} rx={5} fill={cast.shade} stroke={C.ink} strokeWidth={3} />
          <circle cx={38} cy={24} r={3} fill={C.ink} />
          {/* face of the wallet */}
          {broke ? (
            <path d="M 11 30 Q 17 24 23 30" fill="none" stroke={C.ink} strokeWidth={3} strokeLinecap="round" />
          ) : (
            <path d="M 11 26 Q 17 32 23 26" fill="none" stroke={C.ink} strokeWidth={3} strokeLinecap="round" />
          )}
          <circle cx={12} cy={19} r={2.6} fill={C.ink} />
          <circle cx={22} cy={19} r={2.6} fill={C.ink} />
        </svg>
        <Odometer value={value} text={text} size={50} color={color} />
      </div>
      {/* tears when broke, sweat when low */}
      {(broke || low) &&
        Array.from({length: broke ? 4 : 2}).map((_, i) => {
          const life = 22;
          const age = (frame + i * 9) % life;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 16 + i * 14 + rand(i) * 8,
                top: 46 + (age / life) * 60,
                width: 12,
                height: 16,
                borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
                background: '#7fd0ff',
                border: `2px solid ${C.ink}`,
                opacity: 1 - age / life,
              }}
            />
          );
        })}
      {/* sparkles when it grows */}
      {lastDelta > 0 &&
        since >= 0 &&
        since < 24 &&
        Array.from({length: 6}).map((_, i) => {
          const a = (i / 6) * Math.PI * 2;
          const r = 30 + since * 4;
          return (
            <div key={i} style={{position: 'absolute', left: '50%', top: '50%', transform: `translate(${Math.cos(a) * r * 2}px, ${Math.sin(a) * r}px) scale(${1 - since / 24})`, fontSize: 30, color: C.gold}}>
              ✦
            </div>
          );
        })}
      <div style={{position: 'absolute', left: '50%', bottom: -22, width: 0, height: 0, transform: 'translateX(-50%)', borderLeft: '14px solid transparent', borderRight: '14px solid transparent', borderTop: `20px solid ${cast.color}`}} />
      <div style={{position: 'absolute', left: 4, top: -38, fontFamily: FONT.ui, fontWeight: 900, fontSize: 26, color: C.ink, background: cast.color, borderRadius: 10, padding: '2px 10px', border: `3px solid ${C.ink}`}}>{cast.name}</div>
    </div>
  );
};
