// Close-up pieces of the « IMAGINE… » pilot in the clean comic style: the big phone (generic chat app, our own
// design), the thumb that presses it, a laptop with the mail settings, and the few overlays we allow ourselves
// (a small fact chip per app, the A/B pills). Flat colors, black ink lines, no drop shadows.
import React from 'react';
import {COL, FONT, INK} from './theme';
import {clamp01, ease, kickAt, popIn} from './kit';

export const PH = {
  case: '#2F6BE0',
  screen: '#EAF5FD',
  mine: '#CDEFD9',
  theirs: '#FFFFFF',
  send: '#22B366',
  grey: '#7B8088',
  read: '#2F7BFF',
};

export type BigMsg = {
  id: string;
  from: 'me' | 'them';
  text: string;
  at: number;
  /** tick states over time (mine only): before the first = sending (clock) */
  ticks?: [number, 'single' | 'sent' | 'read'][];
  deleted?: number;
  deletedText?: string;
  /** from this time the bubble vanishes and a system note replaces it */
  unsent?: number;
  unsentNote?: string;
};

export type PhoneMenu = {at: number; out: number; items: {icon: string; label: string; danger?: boolean}[]; hi: number; hiAt: number; tapAt: number};
export type Draft = {lines: {text: string; at: number; dur?: number}[]; sendAt?: number};

/** finger target helper: everything in phone-local px */
export type PhoneLayout = {w: number; h: number; k: number; msgTop: number; msgH: number; sendY: number; menuTop: number; rowH: number};

export const phoneLayout = (w: number, h: number, header: boolean): PhoneLayout => {
  const k = w / 600;
  const msgTop = (header ? 214 : 120) * k;
  return {w, h, k, msgTop, msgH: 150 * k, sendY: h - 22 * k - 40 * k - 50 * k, menuTop: msgTop + 186 * k, rowH: 84 * k};
};

const Ticks: React.FC<{state: 'sending' | 'single' | 'sent' | 'read'; size: number}> = ({state, size}) => {
  if (state === 'sending')
    return (
      <svg width={size} height={size} viewBox="0 0 34 34">
        <circle cx={17} cy={17} r={11} fill="none" stroke={PH.grey} strokeWidth={3.5} />
        <path d="M 17 10 L 17 17 L 22 20" fill="none" stroke={PH.grey} strokeWidth={3.5} strokeLinecap="round" />
      </svg>
    );
  const c = state === 'read' ? PH.read : PH.grey;
  return (
    <svg width={size * 1.45} height={size} viewBox="0 0 48 34">
      <path d="M 3 18 L 11 26 L 27 8" fill="none" stroke={c} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
      {state !== 'single' && <path d="M 19 24 L 21 26 L 37 8" fill="none" stroke={c} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

/** round avatar with a bean face (boss: tie, colleague: bun) */
export const MiniAvatar: React.FC<{color: string; size: number; tie?: boolean; bun?: boolean; curl?: boolean}> = ({color, size, tie, bun, curl}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{flex: 'none'}}>
    <circle cx={50} cy={50} r={46} fill={COL.white} stroke={INK} strokeWidth={5} />
    <clipPath id={`mav-${color.slice(1)}-${tie ? 1 : 0}${bun ? 1 : 0}`}>
      <circle cx={50} cy={50} r={43} />
    </clipPath>
    <g clipPath={`url(#mav-${color.slice(1)}-${tie ? 1 : 0}${bun ? 1 : 0})`}>
      {bun && <circle cx={63} cy={22} r={12} fill={color} stroke={INK} strokeWidth={4} />}
      <path d="M 20 112 L 20 56 A 30 30 0 0 1 80 56 L 80 112 Z" fill={color} stroke={INK} strokeWidth={4.5} />
      {curl && <path d="M 50 26 q 6 -12 -2 -16" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />}
      <ellipse cx={40} cy={56} rx={7.5} ry={9} fill="#fff" stroke={INK} strokeWidth={3} />
      <ellipse cx={60} cy={56} rx={7.5} ry={9} fill="#fff" stroke={INK} strokeWidth={3} />
      <circle cx={41} cy={57} r={3.6} fill={INK} />
      <circle cx={61} cy={57} r={3.6} fill={INK} />
      <path d="M 43 72 Q 50 77 57 72" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      {tie && (
        <>
          <path d="M 38 88 L 50 94 L 62 88 L 62 100 L 38 100 Z" fill="#fff" stroke={INK} strokeWidth={3} />
          <path d="M 46 92 L 54 92 L 57 104 L 43 104 Z" fill={COL.red} stroke={INK} strokeWidth={3} />
        </>
      )}
    </g>
  </svg>
);

/** The big phone, screen facing the viewer. All sizes scale with the width (k = w / 600). */
export const BigPhone: React.FC<{
  t: number;
  x: number;
  y: number;
  w: number;
  h: number;
  rot?: number;
  lw?: number;
  caseColor?: string;
  header?: {name: string; avatar: React.ReactNode; circleAt?: number; circleOut?: number};
  msgs?: BigMsg[];
  draft?: Draft;
  menu?: PhoneMenu;
  notif?: {at: number; out?: number; from: string; text: string; avatar: React.ReactNode};
  /** drawn in phone-local px above the screen (e.g. the thumb) */
  overlay?: React.ReactNode;
  /** drawn in phone-local px under the case (e.g. the fingers behind) */
  underlay?: React.ReactNode;
  /** local y of the first message (default: under the header) */
  msgTop?: number;
}> = ({t, x, y, w, h, rot = 0, lw = 7, caseColor = PH.case, header, msgs = [], draft, menu, notif, overlay, underlay, msgTop}) => {
  const L0 = phoneLayout(w, h, !!header);
  const L = msgTop !== undefined ? {...L0, msgTop, menuTop: msgTop + (L0.menuTop - L0.msgTop)} : L0;
  const k = L.k;
  const fs = 44 * k;
  const inset = 22 * k;
  const sw = w - inset * 2;
  // draft text typed so far
  const sent = draft?.sendAt !== undefined && t >= draft.sendAt;
  const typed = (draft?.lines ?? [])
    .map((l) => {
      const n = Math.floor(clamp01((t - l.at) / (l.dur ?? Math.max(0.25, l.text.length * 0.045))) * l.text.length);
      return t >= l.at ? l.text.slice(0, n) : '';
    })
    .filter((s) => s.length);
  const caret = Math.floor(t * 2.4) % 2 === 0;
  const sendPress = draft?.sendAt !== undefined ? kickAt(t, draft.sendAt - 0.05, -0.1, 0.25) : 1;
  const circleP = header?.circleAt !== undefined ? ease(t, header.circleAt, 0.45) : 0;
  const circleO = header?.circleOut !== undefined ? 1 - ease(t, header.circleOut, 0.3) : 1;
  let my = L.msgTop - inset;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg)`, transformOrigin: '50% 50%'}}>
      {underlay}
      {/* case */}
      <div style={{position: 'absolute', inset: 0, borderRadius: 74 * k, background: caseColor, border: `${lw}px solid ${INK}`, boxSizing: 'border-box'}} />
      {/* screen */}
      <div style={{position: 'absolute', left: inset, top: inset, width: sw, height: h - inset * 2, borderRadius: 54 * k, background: PH.screen, border: `${lw * 0.8}px solid ${INK}`, boxSizing: 'border-box', overflow: 'hidden'}}>
        {/* camera + status */}
        <div style={{position: 'absolute', left: sw / 2 - 16 * k, top: 18 * k, width: 32 * k, height: 32 * k, borderRadius: 99, background: INK}} />
        <svg width={110 * k} height={40 * k} viewBox="0 0 110 40" style={{position: 'absolute', right: 34 * k, top: 14 * k}}>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={i * 9} y={26 - i * 6} width={6} height={8 + i * 6} rx={2} fill={INK} />
          ))}
          <rect x={50} y={9} width={44} height={24} rx={6} fill="none" stroke={INK} strokeWidth={4} />
          <rect x={95} y={16} width={5} height={10} rx={2} fill={INK} />
          <rect x={55} y={14} width={22} height={14} rx={3} fill={INK} />
        </svg>
        {/* header */}
        {header && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 62 * k, height: 118 * k, borderBottom: `${lw * 0.7}px solid ${INK}`, display: 'flex', alignItems: 'center', gap: 18 * k, padding: `0 ${26 * k}px`}}>
            <svg width={26 * k} height={44 * k} viewBox="0 0 26 44" style={{flex: 'none'}}>
              <path d="M 21 5 L 6 22 L 21 39" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {header.avatar}
            <div style={{position: 'relative', fontFamily: FONT.ui, fontWeight: 800, fontSize: 50 * k, color: INK, whiteSpace: 'nowrap'}}>
              {header.name}
              {circleP > 0 && (
                <svg width={340 * k} height={120 * k} viewBox="0 0 340 120" style={{position: 'absolute', left: -44 * k, top: -30 * k, overflow: 'visible', opacity: circleO}}>
                  <path d="M 26 64 C 18 18, 270 4, 318 38 C 352 66, 290 112, 160 110 C 50 108, 8 90, 34 44" fill="none" stroke={COL.red} strokeWidth={9} strokeLinecap="round" strokeDasharray={1000} strokeDashoffset={1000 * (1 - circleP)} />
                </svg>
              )}
            </div>
          </div>
        )}
        {/* notification banner (slides down) */}
        {notif && t >= notif.at && (
          <div
            style={{
              position: 'absolute',
              left: 18 * k,
              right: 18 * k,
              top: 14 * k,
              zIndex: 3,
              transform: `translateY(${(1 - popIn(t, notif.at, 0.45)) * -260 * k}px)`,
              opacity: notif.out !== undefined ? 1 - ease(t, notif.out, 0.25) : 1,
              background: '#FFFFFF',
              border: `${lw * 0.8}px solid ${INK}`,
              borderRadius: 34 * k,
              padding: `${16 * k}px ${20 * k}px`,
              display: 'flex',
              gap: 16 * k,
              alignItems: 'center',
            }}
          >
            {notif.avatar}
            <div>
              <div style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 28 * k, color: PH.grey}}>{notif.from} · il y a 2 min</div>
              <div style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 38 * k, color: INK, lineHeight: 1.15}}>{notif.text}</div>
            </div>
          </div>
        )}
        {/* messages */}
        {msgs
          .filter((m) => t >= m.at)
          .map((m) => {
            const top = my;
            const mine = m.from === 'me';
            const p = popIn(t, m.at, 0.35);
            const unsent = m.unsent !== undefined && t >= m.unsent;
            const del = m.deleted !== undefined && t >= m.deleted;
            my += L.msgH + 26 * k;
            if (unsent) {
              const q = popIn(t, m.unsent! + 0.15, 0.35);
              const poof = clamp01((t - m.unsent!) / 0.3);
              return (
                <React.Fragment key={m.id}>
                  {poof < 1 && (
                    <svg width={sw} height={L.msgH} style={{position: 'absolute', left: 0, top}}>
                      {[0, 1, 2, 3, 4].map((i) => (
                        <circle key={i} cx={sw * 0.62 + (i - 2) * 46 * k} cy={L.msgH / 2 + Math.sin(i * 2.1) * 20 * k} r={(22 + 10 * Math.sin(i)) * k * (1 + poof)} fill="#fff" stroke={INK} strokeWidth={4} opacity={1 - poof} />
                      ))}
                    </svg>
                  )}
                  <div style={{position: 'absolute', left: 0, right: 0, top: top + 30 * k, display: 'flex', justifyContent: 'center', transform: `scale(${q})`}}>
                    <div style={{maxWidth: sw - 70 * k, boxSizing: 'border-box', textAlign: 'center', fontFamily: FONT.ui, fontWeight: 700, fontSize: 32 * k, lineHeight: 1.2, color: '#4E535B', background: '#DDE7EE', borderRadius: 24 * k, padding: `${10 * k}px ${22 * k}px`}}>{m.unsentNote ?? 'Tu as annulé l’envoi d’un message'}</div>
                  </div>
                </React.Fragment>
              );
            }
            const tick = (() => {
              const st = [...(m.ticks ?? [])].reverse().find(([a]) => t >= a);
              return st ? st[1] : 'sending';
            })();
            const tickKick = m.ticks ? m.ticks.reduce((acc, [a]) => acc * kickAt(t, a, 0.35, 0.3), 1) : 1;
            return (
              <div
                key={m.id}
                style={{
                  position: 'absolute',
                  top,
                  left: mine ? undefined : 24 * k,
                  right: mine ? 24 * k : undefined,
                  maxWidth: sw * 0.8,
                  transform: `scale(${0.6 + 0.4 * p})`,
                  transformOrigin: mine ? '100% 100%' : '0% 100%',
                  opacity: clamp01(p * 2),
                }}
              >
                <div
                  style={{
                    background: del ? '#F3F6F8' : mine ? PH.mine : PH.theirs,
                    border: `${lw * 0.75}px ${del ? 'dashed' : 'solid'} ${INK}`,
                    borderRadius: 34 * k,
                    borderBottomRightRadius: mine ? 10 * k : 34 * k,
                    borderBottomLeftRadius: mine ? 34 * k : 10 * k,
                    padding: `${18 * k}px ${26 * k}px ${12 * k}px`,
                    fontFamily: FONT.ui,
                    fontWeight: del ? 700 : 800,
                    fontStyle: del ? 'italic' : 'normal',
                    fontSize: del ? fs * 0.82 : fs,
                    color: del ? '#6B7078' : INK,
                    lineHeight: 1.18,
                    whiteSpace: 'pre-line',
                  }}
                >
                  {del ? m.deletedText ?? '⊘ Ce message a été supprimé' : m.text}
                  <div style={{display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8 * k, marginTop: 4 * k, fontSize: 26 * k, fontWeight: 700, color: PH.grey, fontStyle: 'normal'}}>
                    <span>14:02</span>
                    {mine && !del && (
                      <span style={{display: 'inline-flex', transform: `scale(${tickKick})`}}>
                        <Ticks state={tick} size={34 * k} />
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        {/* long-press menu */}
        {menu && t >= menu.at && t <= menu.out + 0.2 && (
          <div
            style={{
              position: 'absolute',
              right: 24 * k,
              top: L.menuTop - inset,
              width: 520 * k,
              background: '#FFFFFF',
              border: `${lw * 0.8}px solid ${INK}`,
              borderRadius: 30 * k,
              overflow: 'hidden',
              transform: `scale(${popIn(t, menu.at, 0.3) * (1 - ease(t, menu.out, 0.18))})`,
              transformOrigin: '80% 0%',
            }}
          >
            {menu.items.map((it, i) => {
              const hi = i === menu.hi && t >= menu.hiAt;
              const tapped = i === menu.hi && t >= menu.tapAt;
              return (
                <div
                  key={it.label}
                  style={{
                    height: L.rowH,
                    boxSizing: 'border-box',
                    borderTop: i ? `${3 * k}px solid #D5DCE2` : 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18 * k,
                    padding: `0 ${26 * k}px`,
                    background: tapped ? '#FFD9D9' : hi ? '#FFF1B8' : '#FFFFFF',
                    fontFamily: FONT.ui,
                    fontWeight: 800,
                    fontSize: 34 * k,
                    whiteSpace: 'nowrap',
                    color: it.danger ? '#E0352B' : INK,
                  }}
                >
                  <span style={{width: 40 * k, textAlign: 'center'}}>{it.icon}</span>
                  {it.label}
                </div>
              );
            })}
          </div>
        )}
        {/* compose box + send button */}
        {draft && (
          <>
            <div
              style={{
                position: 'absolute',
                left: 28 * k,
                right: 28 * k,
                bottom: 40 * k + 100 * k + 26 * k,
                minHeight: 110 * k,
                boxSizing: 'border-box',
                background: sent ? '#FFFFFF' : PH.mine,
                border: `${lw * 0.75}px solid ${INK}`,
                borderRadius: 36 * k,
                padding: `${22 * k}px ${30 * k}px`,
                fontFamily: FONT.ui,
                fontWeight: 800,
                fontSize: fs * 1.08,
                lineHeight: 1.2,
                color: sent || !typed.length ? '#9AA2AA' : INK,
              }}
            >
              {sent || !typed.length ? (
                'Message…'
              ) : (
                typed.map((line, i) => (
                  <div key={i}>
                    {line}
                    {i === typed.length - 1 && caret && <span style={{color: PH.read}}>|</span>}
                  </div>
                ))
              )}
            </div>
            <div
              style={{
                position: 'absolute',
                left: 28 * k,
                right: 28 * k,
                bottom: 40 * k,
                height: 100 * k,
                borderRadius: 50 * k,
                background: PH.send,
                border: `${lw * 0.75}px solid ${INK}`,
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${sendPress})`,
                filter: draft.sendAt !== undefined && t >= draft.sendAt - 0.05 && t < draft.sendAt + 0.2 ? 'brightness(0.85)' : 'none',
              }}
            >
              <svg width={64 * k} height={64 * k} viewBox="0 0 48 48">
                <path d="M 6 24 L 42 8 L 30 42 L 23 28 Z" fill="#FFFFFF" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
                <path d="M 23 28 L 42 8" stroke={INK} strokeWidth={3} />
              </svg>
            </div>
          </>
        )}
      </div>
      {overlay}
    </div>
  );
};

/** the big orange thumb (+ the end of the hand) coming from the bottom-right; its tip touches (tx, ty) in the
 * parent's coordinates. `press` = 0..1 (1 = pushing). */
export const Thumb: React.FC<{tx: number; ty: number; press: number; color: string; scale?: number; angle?: number; lw?: number; taps?: number}> = ({tx, ty, press, color, scale = 1, angle = -38, lw = 7, taps = 0}) => {
  const push = press * 12;
  return (
    <svg width={10} height={10} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {taps > 0 && (
        <g stroke={INK} strokeWidth={lw * 0.8} strokeLinecap="round" opacity={clamp01(taps * 3)}>
          {[-60, 0, 60].map((a) => {
            const r = ((a + angle) * Math.PI) / 180;
            const r0 = 64 * scale;
            const r1 = r0 + 34 * scale * clamp01(taps * 2);
            return <line key={a} x1={tx + Math.sin(r) * r0} y1={ty - Math.cos(r) * r0} x2={tx + Math.sin(r) * r1} y2={ty - Math.cos(r) * r1} />;
          })}
        </g>
      )}
      <g transform={`translate(${tx} ${ty}) rotate(${angle}) translate(0 ${-push}) scale(${scale})`}>
        {/* hand / palm (mostly out of frame) */}
        <path d="M -40 120 C -120 150 -150 300 -60 420 L 240 420 C 260 300 200 170 110 130 Z" fill={color} stroke={INK} strokeWidth={lw / scale} strokeLinejoin="round" />
        {/* thumb */}
        <path d="M -56 18 C -60 -40 56 -40 56 18 L 62 190 C 40 230 -50 230 -66 190 Z" fill={color} stroke={INK} strokeWidth={lw / scale} strokeLinejoin="round" />
        <path d="M -26 120 Q 0 132 26 120" fill="none" stroke={INK} strokeWidth={(lw * 0.7) / scale} strokeLinecap="round" />
      </g>
    </svg>
  );
};

/** a mitten hand (front fingers curled over an edge), centre (x, y) */
export const Mitt: React.FC<{x: number; y: number; r: number; color: string; rot?: number; lw?: number}> = ({x, y, r, color, rot = 0, lw = 7}) => (
  <svg width={10} height={10} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={`M ${-r} ${-r * 0.2} C ${-r} ${-r * 1.1} ${r} ${-r * 1.1} ${r} ${-r * 0.2} L ${r} ${r * 0.5} C ${r} ${r * 1.15} ${-r} ${r * 1.15} ${-r} ${r * 0.5} Z`} fill={color} stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
      <path d={`M ${-r * 0.45} ${-r * 0.1} L ${-r * 0.45} ${r * 0.55} M ${r * 0.05} ${-r * 0.2} L ${r * 0.05} ${r * 0.6}`} stroke={INK} strokeWidth={lw * 0.6} strokeLinecap="round" />
    </g>
  </svg>
);

/** small flat fact chip (one per app in the lesson) */
export const FactChip: React.FC<{t: number; at: number; out?: number; x: number; y: number; app: string; value: string; note?: string; color?: string; rot?: number}> = ({t, at, out = 1e9, x, y, app, value, note, color = COL.yellow, rot = -2}) => {
  if (t < at || t > out + 0.2) return null;
  const p = popIn(t, at, 0.4) * (1 - ease(t, out, 0.2));
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, 0) scale(${p}) rotate(${rot}deg)`, transformOrigin: '50% 0%'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18, background: COL.white, border: `7px solid ${INK}`, borderRadius: 26, padding: '12px 26px 14px 14px', whiteSpace: 'nowrap'}}>
        <div style={{background: color, border: `5px solid ${INK}`, borderRadius: 18, padding: '6px 16px 8px', fontFamily: FONT.ui, fontWeight: 800, fontSize: 36, color: INK}}>{app}</div>
        <div style={{display: 'flex', flexDirection: 'column'}}>
          <span style={{fontFamily: FONT.title, fontSize: 62, lineHeight: 1, color: INK}}>⏱ {value}</span>
          {note && <span style={{fontFamily: FONT.ui, fontWeight: 700, fontSize: 30, color: '#5E636B', marginTop: 4}}>{note}</span>}
        </div>
      </div>
    </div>
  );
};

/** A / B answer pill */
export const Pill: React.FC<{t: number; at: number; out?: number; x: number; y: number; letter: string; text: string; color: string; glow?: number}> = ({t, at, out = 1e9, x, y, letter, text, color, glow = 0}) => {
  if (t < at || t > out + 0.2) return null;
  const p = popIn(t, at, 0.4) * (1 - ease(t, out, 0.2));
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, 0) scale(${p * (1 + 0.06 * glow)})`, transformOrigin: '50% 50%'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, background: color, border: `7px solid ${INK}`, borderRadius: 999, padding: '10px 30px 12px 12px', whiteSpace: 'nowrap', fontFamily: FONT.ui, fontWeight: 800, fontSize: 44, color: INK}}>
        {letter ? (
          <span style={{width: 62, height: 62, borderRadius: 99, background: COL.white, border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.title, fontSize: 36, boxSizing: 'border-box'}}>{letter}</span>
        ) : (
          <span style={{width: 14}} />
        )}
        {text}
      </div>
    </div>
  );
};

/** laptop with the mail settings « Annuler l'envoi : 5 10 20 30 s » (generic UI) */
export const LaptopShot: React.FC<{t: number; x: number; y: number; w: number; moveAt: number; saveAt: number; lw?: number}> = ({t, x, y, w, moveAt, saveAt, lw = 8}) => {
  const k = w / 900;
  const sh = 600 * k;
  const opts = [5, 10, 20, 30];
  const sel = t >= moveAt ? 3 : 0;
  // inside the screen (which starts at 30k, 30k)
  const opt = (i: number): [number, number] => [70 * k + i * 160 * k, 250 * k];
  const save: [number, number] = [70 * k, 390 * k];
  const c30: [number, number] = [opt(3)[0] + 60 * k, opt(3)[1] + 48 * k];
  const cSave: [number, number] = [save[0] + 150 * k, save[1] + 44 * k];
  const start: [number, number] = [560 * k, 500 * k];
  const m1 = ease(t, moveAt - 0.6, 0.55);
  const m2 = ease(t, saveAt - 0.5, 0.45);
  const cx = start[0] + (c30[0] - start[0]) * m1 + (cSave[0] - c30[0]) * m2;
  const cy = start[1] + (c30[1] - start[1]) * m1 + (cSave[1] - c30[1]) * m2;
  const saved = t >= saveAt;
  const click = (t >= moveAt && t < moveAt + 0.15) || (t >= saveAt && t < saveAt + 0.15);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: sh + 80 * k}}>
      {/* lid */}
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: sh, borderRadius: 34 * k, background: '#3A3D46', border: `${lw}px solid ${INK}`, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: 30 * k, top: 30 * k, width: w - 60 * k, height: sh - 60 * k, borderRadius: 14 * k, background: '#FFFFFF', border: `${lw * 0.7}px solid ${INK}`, boxSizing: 'border-box', overflow: 'hidden'}}>
        <div style={{height: 70 * k, background: '#EEF2F6', borderBottom: `${lw * 0.6}px solid ${INK}`, display: 'flex', alignItems: 'center', gap: 12 * k, padding: `0 ${22 * k}px`}}>
          {['#FF6A5E', '#FFC93D', '#3CCB6B'].map((c) => (
            <div key={c} style={{width: 22 * k, height: 22 * k, borderRadius: 99, background: c, border: `${4 * k}px solid ${INK}`}} />
          ))}
          <span style={{marginLeft: 14 * k, fontFamily: FONT.ui, fontWeight: 800, fontSize: 32 * k, color: '#5E636B'}}>Messagerie › Paramètres</span>
        </div>
        <div style={{position: 'absolute', left: 70 * k, top: 96 * k}}>
          <div style={{fontFamily: FONT.title, fontSize: 54 * k, color: INK, lineHeight: 1.1}}>Annuler l’envoi</div>
          <div style={{fontFamily: FONT.ui, fontWeight: 700, fontSize: 34 * k, color: '#5E636B', marginTop: 4 * k}}>Délai d’annulation (secondes)</div>
        </div>
        {opts.map((v, i) => {
          const on = i === sel;
          return (
            <div
              key={v}
              style={{
                position: 'absolute',
                left: opt(i)[0],
                top: opt(i)[1],
                width: 120 * k,
                height: 96 * k,
                borderRadius: 22 * k,
                border: `${lw * 0.7}px solid ${INK}`,
                background: on ? COL.green : COL.white,
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT.title,
                fontSize: 48 * k,
                color: INK,
                transform: `scale(${on && i === 3 ? kickAt(t, moveAt, 0.2, 0.4) : 1})`,
              }}
            >
              {v}
            </div>
          );
        })}
        <div
          style={{
            position: 'absolute',
            left: save[0],
            top: save[1],
            width: 300 * k,
            height: 88 * k,
            borderRadius: 20 * k,
            border: `${lw * 0.7}px solid ${INK}`,
            background: saved ? COL.green : PH.read,
            color: saved ? INK : '#fff',
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONT.ui,
            fontWeight: 800,
            fontSize: 36 * k,
            transform: `scale(${kickAt(t, saveAt, -0.12, 0.25)})`,
          }}
        >
          {saved ? 'Enregistré ✓' : 'Enregistrer'}
        </div>
        {/* cursor (tip at cx, cy) */}
        <svg width={10} height={10} style={{position: 'absolute', left: cx, top: cy, overflow: 'visible'}}>
          <path d="M 0 0 L 0 46 L 12 35 L 21 56 L 31 51 L 22 31 L 38 31 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" transform={`scale(${(click ? 0.85 : 1) * 1.3 * k})`} />
        </svg>
      </div>
      {/* base */}
      <div style={{position: 'absolute', left: -50 * k, top: sh - 8 * k, width: w + 100 * k, height: 64 * k, borderRadius: `${10 * k}px ${10 * k}px ${40 * k}px ${40 * k}px`, background: '#C9CED6', border: `${lw}px solid ${INK}`, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: w / 2 - 90 * k, top: sh - 8 * k, width: 180 * k, height: 22 * k, borderRadius: `0 0 ${14 * k}px ${14 * k}px`, background: '#A9AFB9', border: `${lw * 0.6}px solid ${INK}`, boxSizing: 'border-box'}} />
    </div>
  );
};
