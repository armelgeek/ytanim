// Phone UI of the « IMAGINE… » series: a generic chat app (our own design, no real app's look), lock screen and
// notification banner. Everything is a pure function of time `t` (seconds).
import React from 'react';
import {COL, FONT, hard, INK} from './theme';
import {clamp01, ease, popIn} from './kit';

export type ChatMsg = {
  id: string;
  from: 'me' | 'them';
  text: string;
  at: number;
  time?: string;
  /** tick states over time: before the first entry = sending (clock). single = sent, sent = delivered (2 grey), read = 2 blue */
  ticks?: [number, 'single' | 'sent' | 'read'][];
  /** from this time the bubble reads « Ce message a été supprimé » */
  deleted?: number;
  /** from this time the bubble disappears (unsent) and a system note replaces it */
  unsent?: number;
  unsentNote?: string;
};

export type InputTyping = {text: string; from: number; to: number; send?: number};

const Ticks: React.FC<{state: 'sending' | 'single' | 'sent' | 'read'; size?: number}> = ({state, size = 34}) => {
  if (state === 'sending')
    return (
      <svg width={size} height={size} viewBox="0 0 34 34">
        <circle cx={17} cy={17} r={11} fill="none" stroke="#7B8088" strokeWidth={3.5} />
        <path d="M 17 10 L 17 17 L 22 20" fill="none" stroke="#7B8088" strokeWidth={3.5} strokeLinecap="round" />
      </svg>
    );
  const c = state === 'read' ? COL.blue : '#7B8088';
  return (
    <svg width={size * 1.4} height={size} viewBox="0 0 48 34">
      <path d="M 4 18 L 12 26 L 28 8" fill="none" stroke={c} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      {state !== 'single' && <path d="M 20 24 L 22 26 L 38 8" fill="none" stroke={c} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

const TypingDots: React.FC<{t: number}> = ({t}) => (
  <div style={{display: 'flex', gap: 12, padding: '8px 6px'}}>
    {[0, 1, 2].map((i) => {
      const b = Math.max(0, Math.sin((t * 7 - i * 0.9) % (Math.PI * 2)));
      return <div key={i} style={{width: 20, height: 20, borderRadius: 99, background: INK, opacity: 0.35 + 0.65 * b, transform: `translateY(${-b * 9}px)`}} />;
    })}
  </div>
);

/** small round avatar: a bean face in a circle */
export const Avatar: React.FC<{color: string; size?: number; tie?: boolean; bun?: boolean}> = ({color, size = 96, tie, bun}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={45} fill={COL.white} stroke={INK} strokeWidth={6} />
    <clipPath id={`av-${color.slice(1)}`}>
      <circle cx={50} cy={50} r={42} />
    </clipPath>
    <g clipPath={`url(#av-${color.slice(1)})`}>
      {bun && <circle cx={64} cy={18} r={13} fill={color} stroke={INK} strokeWidth={4} />}
      <path d="M 18 110 L 18 50 A 32 32 0 0 1 82 50 L 82 110 Z" fill={color} stroke={INK} strokeWidth={5} />
      <circle cx={39} cy={50} r={8} fill="#fff" stroke={INK} strokeWidth={3} />
      <circle cx={61} cy={50} r={8} fill="#fff" stroke={INK} strokeWidth={3} />
      <circle cx={40} cy={51} r={3.6} fill={INK} />
      <circle cx={62} cy={51} r={3.6} fill={INK} />
      <path d="M 42 68 Q 50 73 58 68" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
      {tie && <path d="M 46 84 L 54 84 L 58 100 L 42 100 Z" fill={COL.red} stroke={INK} strokeWidth={3} />}
    </g>
  </svg>
);

export const Phone: React.FC<{
  t: number;
  x: number;
  y: number;
  w?: number;
  h?: number;
  rot?: number;
  scale?: number;
  name: string;
  avatar: React.ReactNode;
  /** status line under the name: [from time, text] steps */
  status?: [number, string][];
  msgs: ChatMsg[];
  /** windows [from, to] where the other person is typing */
  typing?: [number, number][];
  input?: InputTyping;
  /** time at which the contact name gets circled in red */
  circleName?: number;
  clock?: string;
  dim?: number;
}> = ({t, x, y, w = 700, h = 1060, rot = 0, scale = 1, name, avatar, status = [], msgs, typing = [], input, circleName, clock = '14:02', dim = 0}) => {
  const isTyping = typing.some(([a, b]) => t >= a && t <= b);
  const statusText = isTyping ? 'est en train d’écrire…' : [...status].reverse().find(([at]) => t >= at)?.[1] ?? 'en ligne';
  const shown = msgs.filter((m) => t >= m.at);
  const typedChars = input ? Math.floor(clamp01((t - input.from) / Math.max(0.01, input.to - input.from)) * input.text.length) : 0;
  const typed = input && t >= input.from && (input.send === undefined || t < input.send) ? input.text.slice(0, typedChars) : '';
  const inputText = typed.length > 26 ? `…${typed.slice(-26)}` : typed;
  const caret = Math.floor(t * 2.4) % 2 === 0;
  const sendPress = input?.send !== undefined ? 1 - 0.18 * Math.sin(clamp01((t - input.send + 0.12) / 0.24) * Math.PI) : 1;
  const circleP = circleName !== undefined ? ease(t, circleName, 0.45) : 0;
  const circleO = circleName !== undefined ? 1 - ease(t, circleName + 2.6, 0.4) : 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg) scale(${scale})`, transformOrigin: 'center center'}}>
      {/* body */}
      <div style={{position: 'absolute', inset: 0, borderRadius: 86, background: '#1B1B20', border: `10px solid ${INK}`, boxShadow: hard(20)}} />
      <div style={{position: 'absolute', left: 26, top: 26, right: 26, bottom: 26, borderRadius: 64, overflow: 'hidden', background: '#FFF9F0', display: 'flex', flexDirection: 'column'}}>
        {/* status bar */}
        <div style={{height: 62, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 44px 0', fontFamily: FONT.ui, fontWeight: 800, fontSize: 28, color: INK}}>
          <span>{clock}</span>
          <div style={{width: 120, height: 34, borderRadius: 20, background: INK}} />
          <span style={{display: 'flex', gap: 8, alignItems: 'center'}}>
            <span style={{width: 46, height: 24, borderRadius: 7, border: `4px solid ${INK}`, position: 'relative', display: 'inline-block'}}>
              <span style={{position: 'absolute', left: 3, top: 3, bottom: 3, width: 22, background: INK, borderRadius: 3}} />
            </span>
          </span>
        </div>
        {/* header */}
        <div style={{height: 150, borderBottom: `6px solid ${INK}`, background: COL.white, display: 'flex', alignItems: 'center', padding: '0 26px', gap: 18, position: 'relative'}}>
          <svg width={30} height={50} viewBox="0 0 30 50">
            <path d="M 24 6 L 6 25 L 24 44" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {avatar}
          <div style={{display: 'flex', flexDirection: 'column', position: 'relative'}}>
            <div style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 46, color: INK, lineHeight: 1.05, position: 'relative', display: 'inline-block'}}>
              {name}
              {circleP > 0 && (
                <svg width={420} height={130} viewBox="0 0 420 130" style={{position: 'absolute', left: -40, top: -36, overflow: 'visible', opacity: circleO}}>
                  <path
                    d="M 30 70 C 20 20, 320 6, 380 40 C 430 70, 360 120, 200 118 C 60 116, 10 96, 40 50"
                    fill="none"
                    stroke={COL.red}
                    strokeWidth={10}
                    strokeLinecap="round"
                    strokeDasharray={1200}
                    strokeDashoffset={1200 * (1 - circleP)}
                  />
                </svg>
              )}
            </div>
            <div style={{fontFamily: FONT.ui, fontWeight: 700, fontSize: 28, color: isTyping ? '#13A35A' : '#6B7078', fontStyle: isTyping ? 'italic' : 'normal', marginTop: 4}}>{statusText}</div>
          </div>
        </div>
        {/* chat */}
        <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '20px 26px', gap: 22, background: 'repeating-linear-gradient(45deg, #FFF9F0 0 26px, #FFF3E2 26px 52px)'}}>
          {shown.map((m) => {
            const p = popIn(t, m.at, 0.35);
            const mine = m.from === 'me';
            const del = m.deleted !== undefined && t >= m.deleted;
            const unsent = m.unsent !== undefined && t >= m.unsent;
            if (unsent)
              return (
                <div key={m.id} style={{alignSelf: 'center', fontFamily: FONT.ui, fontWeight: 700, fontSize: 28, color: '#5E636B', background: '#EDE7DD', border: `4px solid ${INK}`, borderRadius: 18, padding: '8px 18px', transform: `scale(${popIn(t, m.unsent!, 0.3)})`}}>
                  {m.unsentNote ?? 'Tu as annulé l’envoi d’un message'}
                </div>
              );
            const tickState = (() => {
              const st = [...(m.ticks ?? [])].reverse().find(([at]) => t >= at);
              return st ? st[1] : 'sending';
            })();
            return (
              <div
                key={m.id}
                style={{
                  alignSelf: mine ? 'flex-end' : 'flex-start',
                  maxWidth: '82%',
                  transform: `scale(${0.6 + 0.4 * p}) translateY(${(1 - p) * 40}px)`,
                  transformOrigin: mine ? 'bottom right' : 'bottom left',
                  opacity: clamp01(p * 2),
                }}
              >
                <div
                  style={{
                    background: del ? '#F1ECE4' : mine ? COL.yellow : COL.white,
                    border: `6px ${del ? 'dashed' : 'solid'} ${INK}`,
                    borderRadius: 34,
                    borderBottomRightRadius: mine ? 8 : 34,
                    borderBottomLeftRadius: mine ? 34 : 8,
                    padding: '18px 26px 12px',
                    boxShadow: hard(7),
                    fontFamily: FONT.ui,
                    fontWeight: del ? 700 : 800,
                    fontStyle: del ? 'italic' : 'normal',
                    fontSize: del ? 34 : 40,
                    color: del ? '#6B7078' : INK,
                    lineHeight: 1.2,
                  }}
                >
                  {del ? '⊘ Ce message a été supprimé' : m.text}
                  <div style={{display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8, marginTop: 6, fontSize: 24, fontWeight: 700, color: '#6B7078', fontStyle: 'normal'}}>
                    <span>{m.time ?? clock}</span>
                    {mine && !del && <Ticks state={tickState} size={28} />}
                  </div>
                </div>
              </div>
            );
          })}
          {isTyping && (
            <div style={{alignSelf: 'flex-start', background: COL.white, border: `6px solid ${INK}`, borderRadius: 34, borderBottomLeftRadius: 8, padding: '14px 24px', boxShadow: hard(7)}}>
              <TypingDots t={t} />
            </div>
          )}
        </div>
        {/* input */}
        <div style={{height: 128, borderTop: `6px solid ${INK}`, background: COL.white, display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px'}}>
          <div style={{flex: 1, minHeight: 78, borderRadius: 40, border: `5px solid ${INK}`, background: '#FFFDF8', display: 'flex', alignItems: 'center', padding: '6px 26px', fontFamily: FONT.ui, fontWeight: 700, fontSize: 32, color: inputText ? INK : '#9A9FA6', lineHeight: 1.15, overflow: 'hidden'}}>
            {inputText ? (
              <span>
                {inputText}
                {caret && <span style={{color: COL.blue}}>|</span>}
              </span>
            ) : (
              'Message'
            )}
          </div>
          <div style={{width: 84, height: 84, borderRadius: 99, background: inputText ? COL.green : '#D9D4CB', border: `5px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${sendPress})`}}>
            <svg width={42} height={42} viewBox="0 0 42 42">
              <path d="M 6 21 L 36 8 L 26 36 L 20 24 Z" fill={COL.white} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </div>
      {dim > 0 && <div style={{position: 'absolute', inset: 0, borderRadius: 86, background: INK, opacity: dim}} />}
    </div>
  );
};

/** Push notification banner (what shows on a lock screen / top of the screen). */
export const NotifBanner: React.FC<{t: number; at: number; out?: number; x?: number; y?: number; w?: number; from: string; text: string; avatar: React.ReactNode; app?: string}> = ({t, at, out = 1e9, x = 90, y = 960, w = 830, from, text, avatar, app = 'MESSAGES'}) => {
  if (t < at || t > out + 0.4) return null;
  const p = popIn(t, at, 0.45);
  const o = 1 - ease(t, out, 0.3);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, opacity: o * clamp01(p * 2), transform: `translateY(${(1 - p) * -140}px)`}}>
      <div style={{background: '#FFFFFFF5', border: `7px solid ${INK}`, borderRadius: 34, padding: '20px 24px', boxShadow: hard(12), display: 'flex', gap: 18, alignItems: 'flex-start'}}>
        <div style={{flexShrink: 0}}>{avatar}</div>
        <div style={{flex: 1}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontFamily: FONT.ui, fontWeight: 800, fontSize: 26, color: '#6B7078'}}>
            <span>{app}</span>
            <span>maintenant</span>
          </div>
          <div style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 38, color: INK, marginTop: 4}}>{from}</div>
          <div style={{fontFamily: FONT.ui, fontWeight: 700, fontSize: 36, color: INK, marginTop: 4, lineHeight: 1.2}}>{text}</div>
        </div>
      </div>
    </div>
  );
};

/** Lock screen with a notification preview (what the other person sees without opening the chat). */
export const LockScreen: React.FC<{t: number; x: number; y: number; w?: number; h?: number; rot?: number; clock: string; date: string; notifAt: number; from: string; text: string; avatar: React.ReactNode; badge?: string}> = ({t, x, y, w = 620, h = 980, rot = 0, clock, date, notifAt, from, text, avatar, badge}) => {
  const p = popIn(t, notifAt, 0.45);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg)`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 80, background: '#1B1B20', border: `10px solid ${INK}`, boxShadow: hard(20)}} />
      <div style={{position: 'absolute', left: 24, top: 24, right: 24, bottom: 24, borderRadius: 60, overflow: 'hidden', background: 'linear-gradient(160deg, #6D5BD0, #B06AB3 55%, #F29B7E)'}}>
        <div style={{position: 'absolute', top: 90, left: 0, right: 0, textAlign: 'center', color: '#fff', fontFamily: FONT.ui, fontWeight: 700, fontSize: 32}}>{date}</div>
        <div style={{position: 'absolute', top: 128, left: 0, right: 0, textAlign: 'center', color: '#fff', fontFamily: FONT.title, fontSize: 150, lineHeight: 1}}>{clock}</div>
        <div style={{position: 'absolute', left: 26, right: 26, top: 380, transform: `translateY(${(1 - p) * -120}px) scale(${0.85 + 0.15 * p})`, opacity: clamp01(p * 2)}}>
          <div style={{background: '#FFFFFFF2', border: `6px solid ${INK}`, borderRadius: 30, padding: '20px 22px', boxShadow: hard(9), display: 'flex', gap: 16, alignItems: 'flex-start'}}>
            <div style={{flexShrink: 0}}>{avatar}</div>
            <div style={{flex: 1}}>
              <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: FONT.ui, fontWeight: 800, fontSize: 30, color: INK}}>
                <span>{from}</span>
                <span style={{fontWeight: 700, fontSize: 24, color: '#6B7078'}}>maintenant</span>
              </div>
              <div style={{fontFamily: FONT.ui, fontWeight: 700, fontSize: 32, color: INK, marginTop: 6, lineHeight: 1.2}}>{text}</div>
            </div>
          </div>
          {badge && (
            <div style={{marginTop: 26, display: 'flex', justifyContent: 'center'}}>
              <div style={{background: COL.red, color: '#fff', border: `6px solid ${INK}`, borderRadius: 18, padding: '8px 20px', fontFamily: FONT.title, fontSize: 34, boxShadow: hard(7), transform: 'rotate(-3deg)'}}>{badge}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
