// Lesson blocks of the « IMAGINE… » series: the "real fact" part of each episode (rule cards, checklists,
// setting pickers, example bubbles). Generic icons only (no app logos).
import React from 'react';
import {COL, FONT, hard, INK} from './theme';
import {Card, clamp01, ease, kickAt, popIn, Sticker} from './kit';

export const Icon: React.FC<{kind: 'bubble' | 'envelope' | 'gear' | 'check'; color: string; size?: number}> = ({kind, color, size = 104}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <rect x={8} y={8} width={86} height={86} rx={26} fill={INK} />
    <rect x={2} y={2} width={86} height={86} rx={26} fill={color} stroke={INK} strokeWidth={6} />
    {kind === 'bubble' && <path d="M 22 40 Q 22 22 45 22 Q 68 22 68 40 Q 68 58 45 58 L 34 58 L 24 68 L 27 55 Q 22 50 22 40 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
    {kind === 'envelope' && (
      <g fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round">
        <rect x={18} y={28} width={54} height={38} rx={6} />
        <path d="M 18 30 L 45 52 L 72 30" fill="none" />
      </g>
    )}
    {kind === 'gear' && <circle cx={45} cy={45} r={18} fill="#fff" stroke={INK} strokeWidth={6} />}
    {kind === 'check' && <path d="M 24 46 L 40 62 L 68 28" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />}
  </svg>
);

/** « App · action · big value » rule card. */
export const RuleCard: React.FC<{t: number; at: number; out?: number; icon: 'bubble' | 'envelope'; iconColor: string; app: string; action: string; value: string; note?: string; noteAt?: number; y?: number; valueColor?: string}> = ({
  t,
  at,
  out = 1e9,
  icon,
  iconColor,
  app,
  action,
  value,
  note,
  noteAt = at + 0.6,
  y = 360,
  valueColor = INK,
}) => {
  if (t < at || t > out + 0.4) return null;
  const p = popIn(t, at, 0.45);
  const o = 1 - ease(t, out, 0.3);
  return (
    <div style={{position: 'absolute', left: 80, top: y, width: 850, transform: `translateX(${(1 - p) * -900}px) rotate(${-1.5 * p}deg)`, opacity: o}}>
      <Card style={{padding: '28px 34px 30px'}} shadow={16}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
          <Icon kind={icon} color={iconColor} />
          <div>
            <div style={{fontFamily: FONT.title, fontSize: 54, color: INK, lineHeight: 1}}>{app}</div>
            <div style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 34, color: '#5E636B', marginTop: 6}}>{action}</div>
          </div>
        </div>
        <div style={{marginTop: 18, fontFamily: FONT.title, fontSize: 132, lineHeight: 1, color: valueColor, letterSpacing: -2, transform: `scale(${kickAt(t, at + 0.35, 0.12, 0.4)})`, transformOrigin: 'left center'}}>{value}</div>
        {note && (
          <div style={{marginTop: 12, fontFamily: FONT.ui, fontWeight: 800, fontSize: 36, color: INK, opacity: clamp01((t - noteAt) / 0.2)}}>
            {note}
          </div>
        )}
      </Card>
    </div>
  );
};

/** A big example chat bubble (deleted message, unsent note, notification…) */
export const BigBubble: React.FC<{t: number; at: number; out?: number; text: React.ReactNode; kind?: 'deleted' | 'system' | 'me' | 'them'; x?: number; y?: number; w?: number; rot?: number; size?: number}> = ({t, at, out = 1e9, text, kind = 'me', x = 110, y = 960, w = 820, rot = 1.5, size = 46}) => {
  if (t < at || t > out + 0.4) return null;
  const p = popIn(t, at, 0.4);
  const o = 1 - ease(t, out, 0.3);
  const st: Record<string, React.CSSProperties> = {
    deleted: {background: '#F1ECE4', border: `7px dashed ${INK}`, color: '#5E636B', fontStyle: 'italic'},
    system: {background: '#EDE7DD', border: `7px solid ${INK}`, color: '#4A4F57', borderRadius: 26},
    me: {background: COL.yellow, border: `7px solid ${INK}`, color: INK, borderBottomRightRadius: 10},
    them: {background: COL.white, border: `7px solid ${INK}`, color: INK, borderBottomLeftRadius: 10},
  };
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: kind === 'them' ? 'flex-start' : kind === 'me' ? 'flex-end' : 'center', opacity: o, transform: `scale(${0.5 + 0.5 * p}) rotate(${rot}deg)`}}>
      <div style={{borderRadius: 38, padding: '22px 32px', fontFamily: FONT.ui, fontWeight: 800, fontSize: size, lineHeight: 1.18, boxShadow: hard(10), ...st[kind]}}>{text}</div>
    </div>
  );
};

/** Numbered checklist whose items tick at given times. */
export const Checklist: React.FC<{t: number; at: number; out?: number; items: {text: string; at: number}[]; title?: string; y?: number}> = ({t, at, out = 1e9, items, title, y = 380}) => {
  if (t < at || t > out + 0.4) return null;
  const p = popIn(t, at, 0.4);
  const o = 1 - ease(t, out, 0.3);
  return (
    <div style={{position: 'absolute', left: 90, top: y, width: 830, opacity: o, transform: `translateY(${(1 - p) * 300}px)`}}>
      <Card style={{padding: '26px 30px'}} shadow={16}>
        {title && <div style={{fontFamily: FONT.title, fontSize: 40, color: INK, marginBottom: 16, whiteSpace: 'nowrap'}}>{title}</div>}
        {items.map((it, i) => {
          const q = popIn(t, it.at, 0.35);
          const done = t >= it.at;
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 22, padding: '14px 0', borderTop: i ? `5px solid ${INK}22` : 'none', opacity: 0.35 + 0.65 * clamp01(q)}}>
              <div style={{width: 76, height: 76, borderRadius: 20, border: `6px solid ${INK}`, background: done ? COL.green : COL.white, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: hard(5), transform: `scale(${done ? 0.7 + 0.3 * q : 1})`}}>
                {done ? (
                  <svg width={50} height={50} viewBox="0 0 50 50">
                    <path d="M 10 26 L 21 37 L 41 13" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <span style={{fontFamily: FONT.title, fontSize: 40, color: INK}}>{i + 1}</span>
                )}
              </div>
              <div style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 50, color: INK}}>{it.text}</div>
            </div>
          );
        })}
      </Card>
    </div>
  );
};

/** Settings row « Annuler l'envoi : 5 10 20 30 s » with the selection moving at `moveAt`. */
export const DelayPicker: React.FC<{t: number; at: number; out?: number; moveAt: number; y?: number}> = ({t, at, out = 1e9, moveAt, y = 960}) => {
  if (t < at || t > out + 0.4) return null;
  const p = popIn(t, at, 0.4);
  const o = 1 - ease(t, out, 0.3);
  const opts = [5, 10, 20, 30];
  const sel = t >= moveAt ? 3 : 0;
  return (
    <div style={{position: 'absolute', left: 90, top: y, width: 830, opacity: o, transform: `scale(${0.6 + 0.4 * p})`}}>
      <Card style={{padding: '22px 28px'}} bg="#FFFDF8" shadow={14}>
        <div style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 30, color: '#5E636B'}}>Paramètres › Annuler l’envoi</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 16}}>
          <div style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 38, color: INK, marginRight: 6}}>Délai</div>
          {opts.map((v, i) => {
            const on = i === sel;
            return (
              <div key={v} style={{width: 118, height: 92, borderRadius: 22, border: `6px solid ${INK}`, background: on ? COL.green : COL.white, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.title, fontSize: 44, color: INK, boxShadow: on ? hard(6) : 'none', transform: `scale(${on && i === 3 ? kickAt(t, moveAt, 0.2, 0.4) : 1})`}}>
                {v}
              </div>
            );
          })}
          <div style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 34, color: INK}}>s</div>
        </div>
      </Card>
    </div>
  );
};

/** « OPTION A / B » header badge */
export const OptionBadge: React.FC<{t: number; at: number; out?: number; letter: string; label: string; color: string; y?: number}> = ({t, at, out = 1e9, letter, label, color, y = 380}) => {
  if (t < at || t > out + 0.4) return null;
  const p = popIn(t, at, 0.4);
  const o = 1 - ease(t, out, 0.3);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: o}}>
      <div style={{transform: `scale(${p}) rotate(-3deg)`}}>
        <Sticker bg={color} rot={0} size={64} pad="12px 30px 16px" shadow={12}>
          {`OPTION ${letter} · ${label}`}
        </Sticker>
      </div>
    </div>
  );
};
