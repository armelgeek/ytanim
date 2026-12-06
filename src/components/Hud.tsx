import React from 'react';
import {C, FONT, W} from '../theme';
import {EASE, kick, pop, prog} from '../lib/timing';

// Cinematic "finance HUD" overlays for long-form 3D stories: bank balance widget, phone notifications,
// spending chips, subtitles. All driven by frame numbers (deterministic).

/** Top widget: small label (date) + "BALANCE" + big amount that turns red when low/negative. */
export const BalanceHud: React.FC<{
  frame: number;
  visible: boolean;
  label: string;
  title: string;
  amount: string;
  tone: 'good' | 'warn' | 'bad' | 'neutral';
  changedAt: number;
  y?: number;
}> = ({frame, visible, label, title, amount, tone, changedAt, y = 175}) => {
  if (!visible) return null;
  const color = tone === 'good' ? C.green : tone === 'warn' ? C.orange : tone === 'bad' ? C.red : C.text;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
      <div
        style={{
          fontFamily: FONT.ui,
          fontWeight: 900,
          fontSize: 30,
          letterSpacing: 4,
          color: '#fff',
          background: '#ffffff1f',
          border: '1px solid #ffffff33',
          padding: '6px 20px',
          borderRadius: 999,
          backdropFilter: 'blur(6px)',
        }}
      >
        {label}
      </div>
      <div style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 26, letterSpacing: 6, color: '#ffffffaa', marginTop: 6}}>{title}</div>
      <div
        style={{
          fontFamily: FONT.display,
          fontSize: 112,
          lineHeight: 1,
          color,
          WebkitTextStroke: `12px ${C.ink}`,
          paintOrder: 'stroke fill',
          textShadow: `0 8px 0 ${C.ink}aa, 0 16px 40px #000c`,
          transform: `scale(${kick(frame, changedAt, 0.16, 12)})`,
        }}
      >
        {amount}
      </div>
    </div>
  );
};

/** iOS-like notification sliding from the top. */
export const Notification: React.FC<{frame: number; at: number; until: number; app: string; title: string; body: string; accent?: string; glyph?: string}> = ({
  frame,
  at,
  until,
  app,
  title,
  body,
  accent = C.green,
  glyph = '€',
}) => {
  if (frame < at || frame > until) return null;
  const inP = prog(frame, at, 10, EASE.back);
  const outP = prog(frame, until - 8, 8, EASE.in);
  const y = -260 + 260 * inP - 260 * outP;
  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        top: 470 + y,
        background: 'rgba(245,245,247,0.94)',
        borderRadius: 34,
        padding: '22px 26px',
        display: 'flex',
        gap: 20,
        alignItems: 'center',
        boxShadow: '0 20px 60px #000a',
        opacity: 1 - outP,
      }}
    >
      <div style={{width: 84, height: 84, borderRadius: 20, background: accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, color: '#fff', fontFamily: FONT.display, flexShrink: 0}}>
        {glyph}
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0}}>
        <div style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 26, color: '#6b6f78', letterSpacing: 1}}>{app}</div>
        <div style={{fontFamily: FONT.ui, fontWeight: 900, fontSize: 36, color: '#111'}}>{title}</div>
        <div style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 32, color: '#333'}}>{body}</div>
      </div>
    </div>
  );
};

/** Expense chips that pop on the left and stack (last 3 visible). */
export const SpendChips: React.FC<{frame: number; items: {at: number; label: string; amount: string}[]; until: number}> = ({frame, items, until}) => {
  if (frame > until) return null;
  const shown = items.filter((i) => frame >= i.at).slice(-3);
  return (
    <div style={{position: 'absolute', left: 50, top: 620, display: 'flex', flexDirection: 'column', gap: 16, opacity: 1 - prog(frame, until - 10, 10)}}>
      {shown.map((it, k) => {
        const s = pop(frame, it.at, 280, 14);
        const age = shown.length - 1 - k;
        return (
          <div
            key={it.at}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              background: 'rgba(18,18,24,0.78)',
              border: '2px solid #ff4d4d55',
              borderRadius: 22,
              padding: '14px 24px',
              transform: `translateX(${(1 - Math.min(1, s)) * -200}px) scale(${0.9 + 0.1 * Math.min(1, s)})`,
              transformOrigin: 'left center',
              opacity: age === 0 ? 1 : 0.65 - age * 0.15,
              backdropFilter: 'blur(6px)',
            }}
          >
            <span style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 38, color: '#fff'}}>{it.label}</span>
            <span style={{fontFamily: FONT.display, fontSize: 46, color: C.red}}>{it.amount}</span>
          </div>
        );
      })}
    </div>
  );
};

/** Cinematic subtitle: fades in/out, optional emphasis color. */
export const Subtitle: React.FC<{frame: number; from: number; to: number; text: string; color?: string; size?: number; y?: number; big?: boolean}> = ({
  frame,
  from,
  to,
  text,
  color = '#fff',
  size = 62,
  y = 1500,
  big = false,
}) => {
  if (frame < from || frame > to) return null;
  const a = Math.min(prog(frame, from, 8), 1 - prog(frame, to - 8, 8));
  const s = big ? 0.85 + 0.15 * pop(frame, from, 240, 14) : 1;
  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        top: y,
        transform: `translateY(-50%) scale(${s})`,
        textAlign: 'center',
        fontFamily: big ? FONT.display : FONT.ui,
        fontWeight: big ? 400 : 900,
        fontSize: big ? size * 1.3 : size,
        lineHeight: 1.15,
        color,
        opacity: a,
        WebkitTextStroke: big ? `10px ${C.ink}` : undefined,
        paintOrder: 'stroke fill',
        textShadow: big ? `0 6px 0 ${C.ink}aa, 0 14px 36px #000c` : '0 3px 12px #000, 0 0 30px #000a',
        width: W - 120,
      }}
    >
      {text}
    </div>
  );
};
