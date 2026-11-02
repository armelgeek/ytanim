import React from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {Icon, IconName} from '../components/props/Icons';
import {Bill, Coin, Jar} from '../components/props/Money';
import {arcPath, clamp, EASE, kick, pop, prog, rand} from '../lib/timing';
import {C, FONT} from '../theme';
import {CastMember} from './cast';

// Motion-design kit of the "MÊME SALAIRE" series. Every element is a pure function of the frame.

export type Pt = {x: number; y: number};
const ink = C.ink;

export const strokeText = (px: number, color = ink): React.CSSProperties => ({WebkitTextStroke: `${px}px ${color}`, paintOrder: 'stroke fill'});

/** Mix two #rrggbb colors (t = 0 -> a, 1 -> b). */
export const mix = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
};

/** Typography: never break inside an amount ("1 000 €", "21 %") nor before French punctuation (" ?", " !", " :"). */
export const nbsp = (t: string) =>
  t
    .replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0')
    .replace(/(\d) (?=[€%$])/g, '$1\u00a0')
    .replace(/ (?=[?!:;»])/g, '\u00a0')
    .replace(/« /g, '«\u00a0');

// ------------------------------------------------------------------ camera + world layers
export type Cam = {z: number; x?: number; y?: number; r?: number; ox?: number; oy?: number};

export const Camera: React.FC<{cam: Cam; children: React.ReactNode; style?: React.CSSProperties}> = ({cam, children, style}) => (
  <AbsoluteFill
    style={{
      transform: `translate(${cam.x ?? 0}px, ${cam.y ?? 0}px) rotate(${cam.r ?? 0}deg) scale(${cam.z})`,
      transformOrigin: `${cam.ox ?? 540}px ${cam.oy ?? 1150}px`,
      ...style,
    }}
  >
    {children}
  </AbsoluteFill>
);

/** Full-frame SVG layer in world coordinates (1080x1920). */
export const World: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
    {children}
  </svg>
);

// ------------------------------------------------------------------ backdrops
/** Character-colored motion-design stage (solo shots): glow + animated pattern + floor spotlight. */
export const SoloBackdrop: React.FC<{frame: number; cast: CastMember; pattern: 'rays' | 'grid' | 'rings'; groundY?: number; split?: CastMember}> = ({
  frame,
  cast,
  pattern,
  groundY = 1450,
  split,
}) => {
  const top = mix(cast.color, '#0b0c12', 0.78);
  const bottom = mix(cast.color, '#0b0c12', 0.9);
  const cx = 540;
  const cy = 900;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id={`sb-bg-${cast.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        <radialGradient id={`sb-glow-${cast.id}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={cast.color} stopOpacity={0.42} />
          <stop offset="1" stopColor={cast.color} stopOpacity={0} />
        </radialGradient>
        {split && (
          <radialGradient id={`sb-glow2-${split.id}`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={split.color} stopOpacity={0.42} />
            <stop offset="1" stopColor={split.color} stopOpacity={0} />
          </radialGradient>
        )}
      </defs>
      <rect width={1080} height={1920} fill={`url(#sb-bg-${cast.id})`} />
      {split && <path d="M 0 0 L 470 0 L 610 1920 L 0 1920 Z" fill={mix(split.color, '#0b0c12', 0.8)} />}
      {pattern === 'rays' &&
        Array.from({length: 16}).map((_, i) => {
          const a = ((i * 22.5 + frame * 0.35) * Math.PI) / 180;
          const b = a + (9 * Math.PI) / 180;
          return <path key={i} d={`M ${cx} ${cy} L ${cx + Math.cos(a) * 1800} ${cy + Math.sin(a) * 1800} L ${cx + Math.cos(b) * 1800} ${cy + Math.sin(b) * 1800} Z`} fill={cast.color} opacity={0.07} />;
        })}
      {pattern === 'grid' &&
        Array.from({length: 26}).map((_, i) => {
          const off = (frame * 0.7) % 90;
          return (
            <g key={i} opacity={0.13}>
              <line x1={0} y1={i * 90 - off} x2={1080} y2={i * 90 - off} stroke={cast.color} strokeWidth={3} />
              {i < 13 && <line x1={i * 90 + off} y1={0} x2={i * 90 + off} y2={1920} stroke={cast.color} strokeWidth={3} />}
            </g>
          );
        })}
      {pattern === 'rings' &&
        Array.from({length: 8}).map((_, i) => {
          const r = (i * 150 + frame * 2.2) % 1200;
          return <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={cast.color} strokeWidth={10} opacity={0.12 * (1 - r / 1200)} />;
        })}
      <ellipse cx={split ? 760 : cx} cy={cy} rx={620} ry={760} fill={`url(#sb-glow-${cast.id})`} />
      {split && <ellipse cx={300} cy={cy} rx={520} ry={700} fill={`url(#sb-glow2-${split.id})`} />}
      {/* floor */}
      <rect y={groundY - 150} width={1080} height={1920 - groundY + 150} fill="#000" opacity={0.22} />
      <line x1={0} y1={groundY - 150} x2={1080} y2={groundY - 150} stroke={cast.color} strokeWidth={3} opacity={0.25} />
      <ellipse cx={540} cy={groundY + 6} rx={430} ry={74} fill={cast.color} opacity={0.14} />
      <ellipse cx={540} cy={groundY + 6} rx={430} ry={74} fill="none" stroke={cast.color} strokeWidth={4} opacity={0.3} />
    </svg>
  );
};

// ------------------------------------------------------------------ labels
/** Big centered label (DAY / title) that slams in, optional exit. */
export const BigLabel: React.FC<{frame: number; at: number; until?: number; text: string; y: number; size?: number; color?: string}> = ({
  frame,
  at,
  until = 1e9,
  text,
  y,
  size = 96,
  color = '#fff',
}) => {
  if (frame < at || frame > until) return null;
  const s = pop(frame, at, 320, 13);
  const out = 1 - prog(frame, until - 6, 6, EASE.in);
  // always ONE line: shrink long labels instead of wrapping them onto the next element
  size = Math.min(size, Math.floor(1000 / (Math.max(1, text.length) * 0.6)));
  return (
    <div
      style={{
        position: 'absolute',
        left: 40,
        right: 40,
        top: y,
        whiteSpace: 'nowrap',
        transform: `translateY(-50%) scale(${(2 - Math.min(1, s)) * Math.min(1.06, s)})`,
        opacity: Math.min(1, s * 2) * out,
        textAlign: 'center',
        fontFamily: FONT.display,
        fontSize: size,
        lineHeight: 1.05,
        color,
        ...strokeText(size * 0.12),
        textShadow: `0 ${size * 0.07}px 0 ${ink}cc, 0 ${size * 0.16}px ${size * 0.4}px #000a`,
      }}
    >
      {nbsp(text)}
    </div>
  );
};

/** Narrator caption (screen space, bottom). `{word}` = highlighted. Anchored by its bottom edge. */
export const Caption: React.FC<{frame: number; from: number; to: number; text: string; bottom?: number; size?: number; hl?: string; color?: string}> = ({
  frame,
  from,
  to,
  text,
  bottom = 1595,
  size = 56,
  hl = C.gold,
  color = '#fff',
}) => {
  if (frame < from || frame > to) return null;
  const s = pop(frame, from, 300, 16);
  const out = 1 - prog(frame, to - 6, 6, EASE.in);
  const parts = nbsp(text).split(/(\{[^}]+\})/g).filter(Boolean);
  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 140,
        top: bottom,
        transform: `translateY(-100%) scale(${0.8 + 0.2 * Math.min(1, s)})`,
        transformOrigin: '50% 100%',
        opacity: Math.min(1, s * 2) * out,
        textAlign: 'center',
        fontFamily: FONT.display,
        fontSize: size,
        lineHeight: 1.12,
        color,
        ...strokeText(size * 0.16),
        textShadow: `0 ${size * 0.08}px 0 ${ink}, 0 ${size * 0.2}px ${size * 0.5}px #000c`,
      }}
    >
      {parts.map((p, i) =>
        p.startsWith('{') ? (
          <span key={i} style={{color: hl, whiteSpace: 'nowrap'}}>
            {p.slice(1, -1)}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </div>
  );
};

/** Rubber stamp that slams on screen (optionally crossed out). */
export const Stamp: React.FC<{frame: number; at: number; until?: number; text: string; color?: string; x: number; y: number; rot?: number; size?: number; fill?: boolean}> = ({
  frame,
  at,
  until = 1e9,
  text,
  color = C.red,
  x,
  y,
  rot = -8,
  size = 84,
  fill = false,
}) => {
  if (frame < at || frame > until) return null;
  const s = pop(frame, at, 420, 15);
  const sc = 2.4 - 1.4 * Math.min(1, s);
  const out = 1 - prog(frame, until - 6, 6, EASE.in);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${sc})`,
        opacity: Math.min(1, (frame - at) / 3) * out,
        fontFamily: FONT.display,
        fontSize: size,
        lineHeight: 1,
        color: fill ? '#fff' : color,
        background: fill ? color : 'rgba(10,10,14,0.55)',
        border: `${Math.max(6, size * 0.09)}px solid ${color}`,
        borderRadius: size * 0.22,
        padding: `${size * 0.14}px ${size * 0.3}px ${size * 0.1}px`,
        whiteSpace: 'nowrap',
        letterSpacing: 2,
        boxShadow: `0 0 0 ${Math.max(3, size * 0.04)}px ${ink}, 0 ${size * 0.15}px ${size * 0.4}px #000a`,
        ...(fill ? strokeText(size * 0.08) : {}),
      }}
    >
      {text}
    </div>
  );
};

/** Flying amount ("+2 000 €" / "-650 €"): pops at `from`, then flies along an arc to `to` and fades. */
export const DeltaFly: React.FC<{frame: number; at: number; text: string; color: string; from: Pt; to: Pt; hold?: number; dur?: number; size?: number; arc?: number}> = ({
  frame,
  at,
  text,
  color,
  from,
  to,
  hold = 6,
  dur = 12,
  size = 64,
  arc = 60,
}) => {
  const f = frame - at;
  if (f < 0 || f > hold + dur) return null;
  const s = Math.min(1.15, pop(frame, at, 380, 14));
  const t = clamp((f - hold) / dur);
  const e = EASE.inOut(t);
  const p = arcPath(e, from.x, from.y, to.x, to.y, arc);
  return (
    <div
      style={{
        position: 'absolute',
        left: p.x,
        top: p.y,
        transform: `translate(-50%, -50%) scale(${s * (1 - 0.45 * e)})`,
        opacity: 1 - Math.max(0, (t - 0.7) / 0.3),
        fontFamily: FONT.display,
        fontSize: size,
        color,
        whiteSpace: 'nowrap',
        ...strokeText(size * 0.16),
        textShadow: `0 ${size * 0.08}px 0 ${ink}`,
      }}
    >
      {text}
    </div>
  );
};

/** A burst of banknotes flying from A to B (SVG, world space). */
export const BillBurst: React.FC<{frame: number; at: number; from: Pt; to: Pt; n?: number; dur?: number; arc?: number; sym: string; w?: number; seed?: number; gap?: number}> = ({
  frame,
  at,
  from,
  to,
  n = 3,
  dur = 14,
  arc = 120,
  sym,
  w = 80,
  seed = 1,
  gap = 3,
}) => {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const st = at + i * gap;
    const t = (frame - st) / dur;
    if (t <= 0 || t >= 1) continue;
    const e = EASE.inOut(t);
    const jx = (rand(seed, i) - 0.5) * 60;
    const p = arcPath(e, from.x + jx * 0.3, from.y, to.x + jx, to.y, arc * (0.8 + rand(seed, i, 2) * 0.4));
    out.push(<Bill key={i} x={p.x} y={p.y} w={w * (0.9 + 0.2 * Math.sin(t * Math.PI))} rot={(rand(seed, i, 3) - 0.5) * 60 + t * 220 * (i % 2 ? 1 : -1)} flip={Math.cos(t * 9 + i)} opacity={t > 0.85 ? (1 - t) / 0.15 : 1} sym={sym} />);
  }
  return <>{out}</>;
};

/** Falling coins (celebration). */
export const CoinRain: React.FC<{frame: number; from: number; to: number; x0?: number; x1?: number; n?: number; seed?: number}> = ({frame, from, to, x0 = 80, x1 = 940, n = 26, seed = 7}) => {
  if (frame < from || frame > to + 60) return null;
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const st = from + rand(seed, i) * (to - from);
        const t = (frame - st) / 45;
        if (t < 0 || t > 1.3) return null;
        const x = x0 + rand(seed, i, 2) * (x1 - x0);
        const y = -60 + t * t * 1500 + 200 * t;
        return <Coin key={i} x={x} y={y} r={22 + rand(seed, i, 3) * 10} spin={frame / 4 + i} opacity={t > 1.1 ? (1.3 - t) / 0.2 : 1} />;
      })}
    </>
  );
};

// ------------------------------------------------------------------ items & price tags
/** A bought item: pops at `pos` (wobbling), then flies to `pile` at `pileAt` (or vanishes). SVG. */
export const BoughtItem: React.FC<{frame: number; at: number; icon: IconName; pos: Pt; pile?: Pt; pileAt: number; scale?: number; pileScale?: number}> = ({
  frame,
  at,
  icon,
  pos,
  pile,
  pileAt,
  scale = 1.5,
  pileScale = 1.05,
}) => {
  if (frame < at) return null;
  const s = Math.min(1.15, pop(frame, at, 300, 12));
  if (frame < pileAt) {
    return <Icon name={icon} x={pos.x} y={pos.y + Math.sin((frame - at) / 4) * 6} scale={scale * s} rot={Math.sin((frame - at) / 5) * 8} />;
  }
  const t = clamp((frame - pileAt) / 12);
  if (!pile) return t >= 1 ? null : <Icon name={icon} x={pos.x} y={pos.y - t * 80} scale={scale * (1 - t)} opacity={1 - t} />;
  const e = EASE.inOut(t);
  const p = arcPath(e, pos.x, pos.y, pile.x, pile.y, 160);
  const land = frame - pileAt - 12;
  const sq = land >= 0 && land < 8 ? 1 - Math.sin((land / 8) * Math.PI) * 0.15 : 1;
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${1 / sq} ${sq}) translate(${-p.x} ${-p.y})`}>
      <Icon name={icon} x={p.x} y={p.y} scale={scale + (pileScale - scale) * e} rot={e * (pile.x > 540 ? 14 : -14)} />
    </g>
  );
};

/** Price tag card (HTML): label + red amount. Top-center at (x, y). */
export const PriceTag: React.FC<{frame: number; at: number; until: number; x: number; y: number; label: string; price: string; color?: string; size?: number}> = ({
  frame,
  at,
  until,
  x,
  y,
  label,
  price,
  color = C.red,
  size = 1,
}) => {
  if (frame < at || frame > until) return null;
  const s = Math.min(1.1, pop(frame, at + 2, 320, 13));
  const out = 1 - prog(frame, until - 6, 6, EASE.in);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translateX(-50%) scale(${s * size}) rotate(${Math.sin((frame - at) / 7) * 2}deg)`,
        transformOrigin: '50% 0%',
        opacity: out,
        background: '#fff',
        border: `5px solid ${ink}`,
        borderRadius: 18,
        padding: '6px 18px 4px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        boxShadow: `0 7px 0 ${ink}, 0 16px 30px #0008`,
        whiteSpace: 'nowrap',
      }}
    >
      <div style={{fontFamily: FONT.ui, fontWeight: 900, fontSize: 30, color: '#444'}}>{label}</div>
      <div style={{fontFamily: FONT.display, fontSize: 58, lineHeight: 1.05, color}}>{price}</div>
    </div>
  );
};

/** Small sneaky expense chip that slides out (HTML) carrying a banknote. */
export const LeakChip: React.FC<{frame: number; at: number; from: Pt; to: Pt; icon: IconName; label: string; price: string; dur?: number}> = ({frame, at, from, to, icon, label, price, dur = 34}) => {
  const f = frame - at;
  if (f < 0 || f > dur) return null;
  const t = f / dur;
  const e = EASE.out(t);
  const x = from.x + (to.x - from.x) * e;
  const y = from.y + (to.y - from.y) * e - Math.abs(Math.sin(f / 2.2)) * 14;
  const s = Math.min(1, pop(frame, at, 300, 14));
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${s}) rotate(${Math.sin(f / 2.2) * 6}deg)`,
        opacity: t > 0.75 ? (1 - t) / 0.25 : 1,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        background: 'rgba(12,14,22,0.88)',
        border: `4px solid ${C.red}`,
        borderRadius: 999,
        padding: '4px 18px 4px 6px',
        whiteSpace: 'nowrap',
        boxShadow: '0 10px 24px #0009',
      }}
    >
      <svg width={64} height={64} viewBox="-50 -50 100 100">
        <Icon name={icon} x={0} y={0} scale={0.9} />
      </svg>
      <span style={{fontFamily: FONT.ui, fontWeight: 900, fontSize: 32, color: '#fff'}}>{label}</span>
      <span style={{fontFamily: FONT.display, fontSize: 42, color: C.red}}>{price}</span>
    </div>
  );
};

// ------------------------------------------------------------------ calendar (solo shots)
export const Calendar: React.FC<{frame: number; appearAt: number; days: {at: number; n: number}[]; label: string; x?: number; y?: number; color?: string}> = ({
  frame,
  appearAt,
  days,
  label,
  x = 60,
  y = 175,
  color = C.red,
}) => {
  if (frame < appearAt) return null;
  const sorted = [...days].sort((a, b) => a.at - b.at);
  let cur = sorted[0];
  let prev: typeof cur | undefined;
  for (let i = 0; i < sorted.length; i++) {
    if (frame >= sorted[i].at) {
      cur = sorted[i];
      prev = sorted[i - 1];
    }
  }
  const s = Math.min(1, pop(frame, appearAt, 260, 14));
  const flip = prev ? prog(frame, cur.at, 9, EASE.in) : 1;
  const k = kick(frame, cur.at, 0.16, 10);
  const page = (n: number, style: React.CSSProperties = {}) => (
    <div style={{position: 'absolute', inset: 0, background: '#fff', borderRadius: 18, border: `5px solid ${ink}`, overflow: 'hidden', display: 'flex', flexDirection: 'column', ...style}}>
      <div style={{height: 46, background: color, borderBottom: `5px solid ${ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.ui, fontWeight: 900, fontSize: 28, color: '#fff', letterSpacing: 3}}>{label}</div>
      <div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.display, fontSize: 104, color: ink, lineHeight: 1}}>{n}</div>
    </div>
  );
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 190, height: 190, transform: `scale(${s * k}) rotate(-4deg)`, transformOrigin: '0 0', perspective: 600}}>
      <div style={{position: 'absolute', inset: 0, transform: 'translate(8px, 8px)', background: '#0007', borderRadius: 18}} />
      {page(cur.n)}
      {prev && flip < 1 && page(prev.n, {transformOrigin: '50% 0%', transform: `rotateX(${flip * 110}deg)`, opacity: 1 - flip * 0.6})}
      {/* rings */}
      {[50, 140].map((rx) => (
        <div key={rx} style={{position: 'absolute', left: rx - 8, top: -14, width: 16, height: 30, borderRadius: 8, background: '#cfd3dc', border: `4px solid ${ink}`}} />
      ))}
    </div>
  );
};

// ------------------------------------------------------------------ question marks / music notes
export const QuestionMarks: React.FC<{frame: number; from: number; to: number; x: number; y: number; r?: number; color?: string}> = ({frame, from, to, x, y, r = 120, color = '#fff'}) => {
  if (frame < from || frame > to) return null;
  return (
    <>
      {[0, 1, 2].map((i) => {
        const st = from + i * 4;
        if (frame < st) return null;
        const s = Math.min(1, pop(frame, st, 300, 12));
        const a = (frame - from) / 14 + (i * Math.PI * 2) / 3;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x + Math.cos(a) * r,
              top: y + Math.sin(a) * r * 0.35 - 20 * Math.sin((frame + i * 9) / 6),
              transform: `translate(-50%, -50%) scale(${s * (1 + 0.12 * Math.sin(a))}) rotate(${Math.sin(a) * 18}deg)`,
              fontFamily: FONT.display,
              fontSize: 96,
              color: i === 1 ? C.gold : color,
              ...strokeText(12),
            }}
          >
            ?
          </div>
        );
      })}
    </>
  );
};

/** Whistled notes floating from the mouth (SVG, world space). */
export const Notes: React.FC<{frame: number; from: number; to: number; x: number; y: number; color?: string}> = ({frame, from, to, x, y, color = '#fff'}) => {
  if (frame < from || frame > to) return null;
  return (
    <>
      {Array.from({length: 5}).map((_, i) => {
        const age = (frame - from - i * 9 + 200) % 45;
        if (frame - from < i * 9) return null;
        const t = age / 45;
        const nx = x + t * 110 + Math.sin(t * 9 + i) * 14;
        const ny = y - t * 150;
        return (
          <g key={i} transform={`translate(${nx} ${ny}) rotate(${Math.sin(t * 7) * 12}) scale(${0.8 + 0.4 * Math.sin(t * Math.PI)})`} opacity={1 - t}>
            <ellipse cx={0} cy={22} rx={13} ry={10} fill={color} stroke={ink} strokeWidth={4} transform="rotate(-20 0 22)" />
            <path d="M 11 18 L 11 -24 Q 26 -18 30 -4" fill="none" stroke={ink} strokeWidth={9} strokeLinecap="round" />
            <path d="M 11 18 L 11 -24 Q 26 -18 30 -4" fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" />
          </g>
        );
      })}
    </>
  );
};

// ------------------------------------------------------------------ receipt
export const Receipt: React.FC<{frame: number; at: number; x: number; y: number; w?: number; title: string; lines: {label: string; amount: string}[]; total: {label: string; amount: string}; until?: number}> = ({
  frame,
  at,
  x,
  y,
  w = 360,
  title,
  lines,
  total,
  until = 1e9,
}) => {
  if (frame < at || frame > until) return null;
  const rowH = 52;
  const full = 90 + lines.length * rowH + 110;
  const h = full * EASE.out(clamp((frame - at) / 22));
  const out = 1 - prog(frame, until - 6, 6, EASE.in);
  const row = (i: number) => clamp((frame - at - 4 - i * 2) / 4);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden', transform: `rotate(-3deg)`, opacity: out, filter: 'drop-shadow(0 18px 24px #000a)'}}>
      <div
        style={{
          width: w,
          height: full,
          background: '#f7f4ec',
          borderLeft: `4px solid ${ink}`,
          borderRight: `4px solid ${ink}`,
          borderTop: `4px solid ${ink}`,
          clipPath: `polygon(0 0, 100% 0, 100% calc(100% - 14px), ${Array.from({length: 13})
            .map((_, i) => `${100 - (i + 0.5) * (100 / 13)}% ${i % 2 ? 'calc(100% - 14px)' : '100%'}`)
            .join(', ')}, 0 calc(100% - 14px))`,
          fontFamily: '"DejaVu Sans Mono", "Liberation Mono", monospace',
          color: '#222',
          padding: '18px 22px',
          boxSizing: 'border-box',
        }}
      >
        <div style={{textAlign: 'center', fontWeight: 900, fontSize: 30, letterSpacing: 2}}>{title}</div>
        <div style={{borderTop: '3px dashed #999', margin: '12px 0 8px'}} />
        {lines.map((l, i) => (
          <div key={i} style={{display: 'flex', justifyContent: 'space-between', fontSize: 27, height: rowH, alignItems: 'center', opacity: row(i)}}>
            <span>{l.label}</span>
            <span style={{fontWeight: 900}}>{l.amount}</span>
          </div>
        ))}
        <div style={{borderTop: '3px dashed #999', margin: '6px 0'}} />
        <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 34, fontWeight: 900, color: C.redDark, opacity: row(lines.length + 1)}}>
          <span>{total.label}</span>
          <span>{total.amount}</span>
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ 50/30/20 donut
const polar = (cx: number, cy: number, r: number, deg: number): Pt => ({x: cx + r * Math.cos((deg * Math.PI) / 180), y: cy + r * Math.sin((deg * Math.PI) / 180)});

/** Arc of a ring drawn progressively (deg: 0 = right, clockwise). */
export const RingArc: React.FC<{cx: number; cy: number; r: number; w: number; a0: number; a1: number; p: number; color: string; pulse?: number}> = ({cx, cy, r, w, a0, a1, p, color, pulse = 0}) => {
  if (p <= 0) return null;
  const a = a0 + (a1 - a0) * Math.min(1, p);
  const s = polar(cx, cy, r, a0);
  const e = polar(cx, cy, r, a);
  const large = a - a0 > 180 ? 1 : 0;
  const d = `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
  return (
    <g>
      <path d={d} fill="none" stroke={ink} strokeWidth={w + 14 + pulse} strokeLinecap="butt" />
      <path d={d} fill="none" stroke={color} strokeWidth={w + pulse} strokeLinecap="butt" />
      <path d={d} fill="none" stroke="#ffffff40" strokeWidth={6} strokeLinecap="butt" transform={`translate(0 ${-w * 0.25})`} opacity={0} />
    </g>
  );
};

// ------------------------------------------------------------------ jars (Max's 3 pots)
export const BudgetJar: React.FC<{frame: number; at: number; x: number; y: number; fill: number; color: string; glow?: number; w?: number; h?: number}> = ({
  frame,
  at,
  x,
  y,
  fill,
  color,
  glow = 0,
  w = 150,
  h = 190,
}) => {
  if (frame < at) return null;
  const s = Math.min(1.12, pop(frame, at, 300, 12));
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>
      {glow > 0 && <ellipse cx={x} cy={y - h / 2} rx={w * 0.95} ry={h * 0.75} fill={color} opacity={0.25 * glow} />}
      <Jar x={x} y={y} w={w} h={h} fill={fill} color={color} />
    </g>
  );
};

// ------------------------------------------------------------------ props held in the hand (rig local coords)
export const PhoneInHand: React.FC<{x: number; y: number; glow?: boolean}> = ({x, y, glow}) => (
  <g transform={`translate(${x} ${y}) rotate(-12)`}>
    <rect x={-13} y={-40} width={26} height={44} rx={5} fill="#2b2e38" stroke={ink} strokeWidth={4} />
    <rect x={-9} y={-35} width={18} height={30} rx={2} fill={glow ? '#9fd0ff' : '#5b8cff'} />
  </g>
);

export const CalcInHand: React.FC<{x: number; y: number; display: string}> = ({x, y, display}) => (
  <g transform={`translate(${x} ${y}) rotate(-8)`}>
    <rect x={-22} y={-58} width={44} height={62} rx={6} fill="#3a3d48" stroke={ink} strokeWidth={4} />
    <rect x={-16} y={-52} width={32} height={14} rx={2} fill="#b8e3b0" />
    <text x={13} y={-41} fontSize={11} fontFamily="Lilita One" textAnchor="end" fill={ink}>
      {display}
    </text>
    {Array.from({length: 9}).map((_, i) => (
      <rect key={i} x={-15 + (i % 3) * 11} y={-33 + Math.floor(i / 3) * 11} width={8} height={8} rx={2} fill={i === 8 ? C.orange : '#d7dae2'} />
    ))}
  </g>
);

// ------------------------------------------------------------------ VHS rewind overlay
export const VHSRewind: React.FC<{frame: number; at: number; dur: number; label: string}> = ({frame, at, dur, label}) => {
  const f = frame - at;
  if (f < 0 || f > dur) return null;
  const a = Math.min(1, f / 3, (dur - f) / 3);
  return (
    <AbsoluteFill style={{opacity: a, pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, #0000 0px, #0000 5px, #00000055 6px, #0000 8px)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #3d7bff22, #ff4d4d22)', mixBlendMode: 'screen'}} />
      {[0, 1, 2].map((i) => {
        const y = ((f * 140 + i * 640) % 2100) - 120;
        return <div key={i} style={{position: 'absolute', left: 0, right: 0, top: y, height: 28 + i * 14, background: 'linear-gradient(90deg, #fff0, #ffffffaa, #fff6, #ffffffcc, #fff0)', opacity: 0.55}} />;
      })}
      <div style={{position: 'absolute', left: 70, top: 200, display: 'flex', alignItems: 'center', gap: 18, fontFamily: FONT.ui, fontWeight: 900, fontSize: 54, color: '#fff', textShadow: '3px 0 #ff2a6d, -3px 0 #2af0ff, 0 0 20px #000'}}>
        <svg width={92} height={56} viewBox="0 0 92 56">
          <path d="M 46 4 L 4 28 L 46 52 Z M 88 4 L 46 28 L 88 52 Z" fill="#fff" />
        </svg>
        {label}
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ series title card
const HeadDot: React.FC<{cast: CastMember; s: number; blink: boolean}> = ({cast, s, blink}) => (
  <svg width={150} height={150} viewBox="-75 -75 150 150" style={{transform: `scale(${s})`}}>
    <circle r={62} fill={cast.color} stroke={ink} strokeWidth={8} />
    {blink ? (
      <>
        <path d="M -30 -6 Q -20 2 -10 -6" fill="none" stroke={ink} strokeWidth={6} strokeLinecap="round" />
        <path d="M 10 -6 Q 20 2 30 -6" fill="none" stroke={ink} strokeWidth={6} strokeLinecap="round" />
      </>
    ) : (
      <>
        <ellipse cx={-20} cy={-6} rx={11} ry={14} fill="#fff" stroke={ink} strokeWidth={4} />
        <ellipse cx={20} cy={-6} rx={11} ry={14} fill="#fff" stroke={ink} strokeWidth={4} />
        <circle cx={-17} cy={-4} r={5} fill={ink} />
        <circle cx={23} cy={-4} r={5} fill={ink} />
      </>
    )}
    <path d="M -22 22 Q 0 40 22 22" fill="none" stroke={ink} strokeWidth={6} strokeLinecap="round" />
  </svg>
);

export const TitleCard: React.FC<{frame: number; at: number; until: number; title: string; episode: string; subtitle: string; cast: CastMember[]}> = ({frame, at, until, title, episode, subtitle, cast}) => {
  if (frame < at || frame > until) return null;
  const f = frame - at;
  const wipeIn = EASE.out(clamp(f / 8));
  const wipeOut = EASE.in(clamp((frame - (until - 7)) / 7));
  const ts = pop(frame, at + 6, 300, 12);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {/* three colored diagonal bands wipe in */}
      {cast.map((c, i) => (
        <div
          key={c.id}
          style={{
            position: 'absolute',
            left: -400,
            right: -400,
            top: i * 640 - 200,
            height: 700,
            background: c.color,
            transform: `translateX(${(1 - wipeIn) * (i % 2 ? 1800 : -1800) + wipeOut * (i % 2 ? -1800 : 1800)}px) rotate(-12deg)`,
          }}
        />
      ))}
      <AbsoluteFill style={{background: '#0d0f1a', opacity: 0.72 * wipeIn * (1 - wipeOut)}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', gap: 26, opacity: 1 - wipeOut}}>
        {cast.map((c, i) => {
          const s = Math.min(1.1, pop(frame, at + 3 + i * 3, 320, 11));
          const hop = Math.abs(Math.sin((f - i * 4) / 4)) * 26 * clamp((f - 10 - i * 3) / 6);
          return (
            <div key={c.id} style={{transform: `translateY(${-hop}px)`}}>
              <HeadDot cast={c} s={s} blink={(f + i * 7) % 40 < 3} />
            </div>
          );
        })}
      </div>
      {/* title, episode and subtitle stacked in ONE flex column: they can never overlap */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 860, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
        <div
          style={{
            fontFamily: FONT.display,
            fontSize: title.length > 12 ? 108 : 124,
            lineHeight: 1,
            whiteSpace: 'nowrap',
            color: '#fff',
            transform: `scale(${(2 - Math.min(1, ts)) * Math.min(1.05, ts)}) translateX(${wipeOut * -1400}px)`,
            opacity: Math.min(1, ts * 2),
            ...strokeText(16),
            textShadow: `0 12px 0 ${ink}, 0 24px 50px #000c`,
          }}
        >
          {title}
        </div>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, opacity: prog(frame, at + 14, 8) * (1 - wipeOut)}}>
          <div style={{fontFamily: FONT.ui, fontWeight: 900, fontSize: 40, color: ink, background: '#fff', borderRadius: 999, padding: '8px 30px', letterSpacing: 4}}>{episode}</div>
          <div style={{fontFamily: FONT.display, fontSize: 80, whiteSpace: 'nowrap', color: C.gold, ...strokeText(10)}}>{subtitle}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ speech bubble with measured width
let measureCtx: CanvasRenderingContext2D | null = null;
/** Real rendered width of a text line (canvas measureText, same font as the DOM). */
export const textWidth = (text: string, px: number, family = 'Lilita One') => {
  if (typeof document === 'undefined') return text.length * px * 0.52;
  if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d');
  if (!measureCtx) return text.length * px * 0.52;
  measureCtx.font = `${px}px "${family}"`;
  return measureCtx.measureText(text).width;
};

/** Re-render once the web fonts are ready (measurements depend on them). Blocks the frame until then. */
export const useFontsReady = () => {
  const [ready, setReady] = React.useState(() => typeof document !== 'undefined' && document.fonts?.status === 'loaded');
  const [handle] = React.useState(() => (ready ? null : delayRender('fonts for bubble measurement')));
  React.useEffect(() => {
    if (ready || typeof document === 'undefined') return;
    document.fonts.ready.then(() => {
      setReady(true);
      if (handle !== null) continueRender(handle);
    });
  }, [ready, handle]);
  return ready;
};

/**
 * Comic bubble whose box is laid out from the MEASURED text width: it stays inside [minX, maxX]
 * and its tail always points at (x, y) while staying attached to the box.
 */
export const SpeechBubble: React.FC<{frame: number; start: number; end: number; x: number; y: number; text: string; side: 1 | -1; size?: number; minX?: number; maxX?: number}> = ({
  frame,
  start,
  end,
  x,
  y,
  text,
  side,
  size = 50,
  minX = 40,
  maxX = 940,
}) => {
  useFontsReady();
  if (frame < start || frame > end) return null;
  const padX = 24;
  const border = 5;
  const w = Math.ceil(textWidth(text, size)) + padX * 2 + border * 2;
  let left = side === 1 ? x - 46 : x - w + 46;
  left = Math.max(minX, Math.min(maxX - w, left));
  const tailX = Math.max(left + 34, Math.min(left + w - 34, x));
  const s = Math.min(1, pop(frame, start, 280, 13));
  const out = 1 - prog(frame, end - 5, 5, EASE.in);
  const boxBottom = y - 26;
  const origin = `${tailX - left}px 100%`;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: out}}>
      <div
        style={{
          position: 'absolute',
          left,
          top: boxBottom,
          width: w,
          boxSizing: 'border-box',
          transform: `translateY(-100%) scale(${s})`,
          transformOrigin: origin,
          background: '#fff',
          border: `${border}px solid ${ink}`,
          borderRadius: 26,
          padding: `10px ${padX}px 8px`,
          fontFamily: FONT.display,
          fontSize: size,
          lineHeight: 1.1,
          color: ink,
          whiteSpace: 'nowrap',
          textAlign: 'center',
          boxShadow: `0 6px 0 ${ink}, 0 14px 30px #0007`,
        }}
      >
        {text}
        <svg width={44} height={34} viewBox="0 0 44 34" style={{position: 'absolute', bottom: -29, left: tailX - left - border - 22}}>
          <path d={side === 1 ? 'M 6 0 L 14 30 L 34 0' : 'M 38 0 L 30 30 L 10 0'} fill="#fff" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
          <rect x={0} y={-6} width={44} height={8} fill="#fff" />
        </svg>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ diary page (narration in a character's voice)
export const DiaryNote: React.FC<{frame: number; from: number; to: number; header: string; text: string; color: string}> = ({frame, from, to, header, text, color}) => {
  if (frame < from || frame > to) return null;
  const s = Math.min(1, pop(frame, from, 260, 15));
  const out = 1 - prog(frame, to - 6, 6, EASE.in);
  const size = text.length > 70 ? 40 : 46; // wraps on 2 lines if needed, never tiny
  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        right: 150,
        top: 1590,
        transform: `translateY(-100%) rotate(-1.5deg) scale(${0.85 + 0.15 * s})`,
        transformOrigin: '50% 100%',
        opacity: Math.min(1, s * 2) * out,
        background: 'repeating-linear-gradient(180deg, #fbf6e9 0px, #fbf6e9 46px, #c9d8ee 47px, #fbf6e9 49px)',
        border: `4px solid ${ink}`,
        borderLeft: `14px solid ${color}`,
        borderRadius: 10,
        padding: '10px 22px 14px 26px',
        boxShadow: '0 12px 30px #000a',
      }}
    >
      <div style={{fontFamily: FONT.ui, fontWeight: 900, fontSize: 22, letterSpacing: 2, color: '#6b6f78'}}>{header}</div>
      <div style={{fontFamily: FONT.serif, fontSize: size, lineHeight: 1.15, color: '#1f2230'}}>{nbsp(text)}</div>
    </div>
  );
};

// ------------------------------------------------------------------ small series badge (replaces the big title card)
export const SeriesBadge: React.FC<{frame: number; at: number; until: number; series: string; episode: string; title: string; cast: CastMember[]}> = ({frame, at, until, series, episode, title, cast}) => {
  if (frame < at || frame > until) return null;
  const s = Math.min(1, pop(frame, at, 260, 15));
  const out = 1 - prog(frame, until - 8, 8, EASE.in);
  return (
    <div
      style={{
        position: 'absolute',
        right: 150,
        top: 160,
        transform: `translateX(${(1 - s) * 260}px)`,
        opacity: out,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        background: 'rgba(13,15,26,0.88)',
        border: '3px solid #ffffff33',
        borderRadius: 999,
        padding: '6px 18px 6px 10px',
        whiteSpace: 'nowrap',
        boxShadow: '0 8px 20px #0008',
      }}
    >
      <div style={{display: 'flex', gap: 4}}>
        {cast.map((c) => (
          <div key={c.id} style={{width: 18, height: 18, borderRadius: 9, background: c.color, border: `3px solid ${ink}`}} />
        ))}
      </div>
      <div style={{fontFamily: FONT.display, fontSize: 26, color: '#fff'}}>{series}</div>
      <div style={{fontFamily: FONT.ui, fontWeight: 900, fontSize: 20, color: C.gold}}>{episode}</div>
      <div style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 20, color: '#c9ccd6'}}>· {title}</div>
    </div>
  );
};
