// Shared kit of the « IMAGINE… » series: timing helpers (ease, popIn, kickAt, shakeAt) and the karaoke captions
// (`flat` = clean comic look). The neo-brutalist pieces (stickers, gênomètre, stamps) are no longer used by im01.
import React, {useMemo} from 'react';
import {Easing, interpolate} from 'remotion';
import {rand} from '../lib/timing';
import {BG, BgName, COL, FONT, hard, INK} from './theme';
import {capText, captionGroups, Timeline} from './timeline';

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const backOut = Easing.out(Easing.back(1.7));
const cubicOut = Easing.out(Easing.cubic);
/** 0..1 eased progress of t (s) inside [a, a+d] */
export const ease = (t: number, a: number, d = 0.35, e = cubicOut) => e(clamp01((t - a) / d));
/** bouncy entrance 0..1 (overshoots) */
export const popIn = (t: number, a: number, d = 0.4) => (t < a ? 0 : backOut(clamp01((t - a) / d)));
/** visible window with fades */
export const win = (t: number, a: number, b: number, fin = 0.18, fout = 0.18) => (t < a || t > b ? 0 : Math.min(clamp01((t - a) / fin), clamp01((b - t) / fout)));
/** quick scale kick right after `a` */
export const kickAt = (t: number, a: number, amt = 0.18, d = 0.35) => (t < a || t > a + d ? 1 : 1 + amt * Math.sin(((t - a) / d) * Math.PI) * (1 - (t - a) / d));
/** camera shake offset */
export const shakeAt = (t: number, a: number, d = 0.45, amp = 22) => {
  if (t < a || t > a + d) return {x: 0, y: 0};
  const k = 1 - (t - a) / d;
  const u = (t - a) * 30;
  return {x: Math.sin(u * 2.7) * amp * k, y: Math.cos(u * 3.3) * amp * 0.7 * k};
};

// ------------------------------------------------------------------ background
export const Halftone: React.FC<{bg: BgName; t: number; dot?: number; id?: string}> = ({bg, t, dot = 7, id = 'ht'}) => {
  const [base, dots] = BG[bg];
  const off = (t * 14) % 44;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <pattern id={`${id}-${bg}`} width={44} height={44} patternUnits="userSpaceOnUse" patternTransform={`translate(${off} ${off}) rotate(20)`}>
          <circle cx={11} cy={11} r={dot} fill={dots} />
          <circle cx={33} cy={33} r={dot} fill={dots} />
        </pattern>
        <radialGradient id={`${id}-vig`} cx="50%" cy="45%" r="75%">
          <stop offset="60%" stopColor="#000" stopOpacity={0} />
          <stop offset="100%" stopColor="#000" stopOpacity={0.16} />
        </radialGradient>
      </defs>
      <rect width={1080} height={1920} fill={base} />
      <rect width={1080} height={1920} fill={`url(#${id}-${bg})`} />
      <rect width={1080} height={1920} fill={`url(#${id}-vig)`} />
    </svg>
  );
};

// ------------------------------------------------------------------ sticker / card
export const Sticker: React.FC<{
  children: React.ReactNode;
  bg?: string;
  color?: string;
  rot?: number;
  size?: number;
  pad?: string;
  shadow?: number;
  style?: React.CSSProperties;
  font?: string;
}> = ({children, bg = COL.yellow, color = INK, rot = -3, size = 44, pad = '10px 22px', shadow = 8, style, font = FONT.title}) => (
  <div
    style={{
      display: 'inline-block',
      background: bg,
      color,
      border: `6px solid ${INK}`,
      borderRadius: 16,
      boxShadow: hard(shadow),
      padding: pad,
      fontFamily: font,
      fontWeight: 800,
      fontSize: size,
      lineHeight: 1.08,
      transform: `rotate(${rot}deg)`,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);

export const Card: React.FC<{children: React.ReactNode; bg?: string; style?: React.CSSProperties; shadow?: number; radius?: number}> = ({children, bg = COL.white, style, shadow = 14, radius = 34}) => (
  <div style={{background: bg, border: `8px solid ${INK}`, borderRadius: radius, boxShadow: hard(shadow), ...style}}>{children}</div>
);

// ------------------------------------------------------------------ captions (karaoke)
export const Captions: React.FC<{tl: Timeline; t: number; top?: number; hide?: boolean; flat?: boolean}> = ({tl, t, top = 1395, hide, flat}) => {
  const groups = useMemo(() => captionGroups(tl), [tl]);
  if (hide) return null;
  const g = groups.find((x) => t >= x.from && t <= x.to);
  if (!g) return null;
  const a = popIn(t, g.from, 0.22);
  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 140,
        top,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '4px 14px',
        transform: `scale(${0.82 + 0.18 * a})`,
        opacity: clamp01(a * 3),
      }}
    >
      {g.words.map((w, i) => {
        const next = g.words[i + 1];
        const active = t >= w.s - 0.04 && t < (next ? next.s - 0.04 : g.to + 1);
        return (
          <span
            key={`${w.s}-${i}`}
            style={{
              fontFamily: FONT.ui,
              fontWeight: 800,
              fontSize: 82,
              lineHeight: 1.12,
              textTransform: 'uppercase',
              letterSpacing: -1,
              padding: '0 12px 4px',
              borderRadius: 16,
              color: active ? INK : COL.white,
              background: active ? COL.yellow : 'transparent',
              border: `6px solid ${active ? INK : 'transparent'}`,
              boxShadow: active && !flat ? hard(7) : 'none',
              WebkitTextStroke: active ? undefined : `16px ${INK}`,
              paintOrder: 'stroke fill',
              transform: active ? 'rotate(-2deg) scale(1.04)' : 'none',
            }}
          >
            {capText(w.w)}
          </span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ HUD
export const Hud: React.FC<{t: number; clock: string; place: string; ep: string; opacity?: number}> = ({t, clock, place, ep, opacity = 1}) => {
  const a = popIn(t, 0.05, 0.45);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, opacity}}>
      <div style={{position: 'absolute', left: 56, top: 168, transform: `translateY(${(1 - a) * -160}px)`}}>
        <Sticker bg={INK} color={COL.yellow} rot={-4} size={50} pad="8px 24px 12px">
          IMAGINE…
        </Sticker>
        <div style={{marginTop: 14, marginLeft: 8}}>
          <Sticker bg={COL.white} rot={-2} size={26} pad="6px 14px" shadow={5} font={FONT.ui}>
            {ep}
          </Sticker>
        </div>
      </div>
      <div style={{position: 'absolute', right: 150, top: 172, transform: `translateY(${(1 - a) * -160}px)`, textAlign: 'right'}}>
        <Sticker bg={COL.white} rot={2} size={40} pad="8px 18px" font={FONT.title}>
          {clock}
        </Sticker>
        <div style={{marginTop: 12}}>
          <Sticker bg={COL.pink} rot={1} size={24} pad="5px 12px" shadow={5} font={FONT.ui}>
            {place}
          </Sticker>
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ GÊNOMÈTRE
export const GENE_LEVELS: [number, string][] = [
  [0, 'TRANQUILLE'],
  [22, 'PETIT MALAISE'],
  [45, 'SUEUR FROIDE'],
  [65, 'JE DÉMISSIONNE'],
  [85, 'JE CHANGE DE PAYS'],
];
export const geneLabel = (v: number) => [...GENE_LEVELS].reverse().find(([min]) => v >= min)?.[1] ?? '';

const levelColor = (v: number) => (v < 22 ? COL.green : v < 45 ? '#C8E63C' : v < 65 ? COL.yellow : v < 85 ? COL.orange : COL.red);

/**
 * Vertical gauge on the left. `keys` = [time, value] steps; the value springs between them.
 * Above 100 the tube cracks and the label reads `overflow`.
 */
export const Genometre: React.FC<{t: number; keys: [number, number][]; x?: number; y?: number; h?: number; slide?: number; overflow?: string; labelPos?: 'level' | 'bottom'}> = ({t, keys, x = 44, y = 400, h = 760, slide = 1, overflow = 'ERREUR', labelPos = 'level'}) => {
  // current value: spring towards the latest key
  let v = 0;
  let changedAt = -10;
  let prev = 0;
  let idx = -1;
  keys.forEach(([at, val], i) => {
    if (t >= at) {
      prev = v;
      v = val;
      changedAt = at;
      idx = i;
    }
  });
  const k = popIn(t, changedAt, 0.5);
  const val = prev + (v - prev) * k;
  const shown = Math.min(100, Math.max(0, val));
  const w = 96;
  const bulb = 64;
  const tubeH = h - bulb * 2 + 20;
  const fillH = (tubeH - 24) * (shown / 100);
  const label = val >= 100 ? overflow : geneLabel(val);
  const labelA = idx > 0 ? win(t, changedAt, changedAt + 2.2, 0.12, 0.3) : 0;
  const sh = shakeAt(t, changedAt, 0.5, val >= 65 ? 10 : 5);
  const crack = val >= 100;
  const col = crack ? COL.red : levelColor(val);
  const faceY = y + tubeH + bulb - 6;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${(1 - slide) * -220 + sh.x}px, ${sh.y}px)`}}>
      <svg width={300} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {/* tube */}
        <rect x={x + 3} y={y + 10} width={w} height={tubeH} rx={w / 2} fill={INK} transform="translate(9 9)" />
        <rect x={x} y={y} width={w} height={tubeH} rx={w / 2} fill={COL.white} stroke={INK} strokeWidth={8} />
        <rect x={x + 16} y={y + tubeH - 12 - fillH} width={w - 32} height={fillH + 4} rx={(w - 32) / 2} fill={col} />
        {/* ticks */}
        {[0.25, 0.5, 0.75].map((p) => (
          <line key={p} x1={x + w - 26} x2={x + w - 8} y1={y + 12 + (tubeH - 24) * (1 - p)} y2={y + 12 + (tubeH - 24) * (1 - p)} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        ))}
        {crack && (
          <path d={`M ${x + 20} ${y + 40} l 22 30 l -14 26 l 30 36 l -10 30`} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
        )}
        {/* bulb with a face */}
        <circle cx={x + w / 2 + 9} cy={faceY + 9} r={bulb} fill={INK} />
        <circle cx={x + w / 2} cy={faceY} r={bulb} fill={col} stroke={INK} strokeWidth={8} />
        <GaugeFace cx={x + w / 2} cy={faceY} v={val} t={t} />
      </svg>
      {/* title */}
      <div style={{position: 'absolute', left: x - 8, top: y - 64, transform: 'rotate(-5deg)'}}>
        <Sticker bg={COL.white} rot={0} size={22} pad="4px 10px" shadow={5} font={FONT.title}>
          GÊNOMÈTRE
        </Sticker>
      </div>
      {/* level label */}
      {labelA > 0 && (
        <div
          style={{
            position: 'absolute',
            left: labelPos === 'bottom' ? x - 16 : x + w + 18,
            top: labelPos === 'bottom' ? faceY + bulb + 18 : y + 12 + (tubeH - 24) * (1 - shown / 100) - 30,
            opacity: labelA,
            transform: `scale(${0.6 + 0.4 * popIn(t, changedAt, 0.35)}) rotate(-4deg)`,
            transformOrigin: 'left center',
          }}
        >
          <Sticker bg={col} rot={0} size={34} pad="6px 16px" shadow={7}>
            {label}
          </Sticker>
        </div>
      )}
    </div>
  );
};

const GaugeFace: React.FC<{cx: number; cy: number; v: number; t: number}> = ({cx, cy, v, t}) => {
  const blink = rand(Math.floor(t / 2.7)) > 0.5 && t % 2.7 < 0.1;
  const eyeR = v >= 65 ? 10 : 8;
  const eyes = (
    <>
      {[-1, 1].map((s) =>
        v >= 100 ? (
          <g key={s} stroke={INK} strokeWidth={6} strokeLinecap="round">
            <line x1={cx + s * 20 - 8} y1={cy - 18} x2={cx + s * 20 + 8} y2={cy - 2} />
            <line x1={cx + s * 20 + 8} y1={cy - 18} x2={cx + s * 20 - 8} y2={cy - 2} />
          </g>
        ) : (
          <ellipse key={s} cx={cx + s * 20} cy={cy - 10} rx={eyeR} ry={blink ? 2 : eyeR + 3} fill={INK} />
        ),
      )}
    </>
  );
  let mouth: React.ReactNode;
  if (v < 22) mouth = <path d={`M ${cx - 20} ${cy + 14} Q ${cx} ${cy + 32} ${cx + 20} ${cy + 14}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />;
  else if (v < 45) mouth = <line x1={cx - 18} y1={cy + 20} x2={cx + 18} y2={cy + 20} stroke={INK} strokeWidth={7} strokeLinecap="round" />;
  else if (v < 85)
    mouth = (
      <g>
        <rect x={cx - 26} y={cy + 8} width={52} height={24} rx={8} fill={COL.white} stroke={INK} strokeWidth={6} />
        <line x1={cx - 26} y1={cy + 20} x2={cx + 26} y2={cy + 20} stroke={INK} strokeWidth={4} />
        {[-13, 0, 13].map((d) => (
          <line key={d} x1={cx + d} y1={cy + 8} x2={cx + d} y2={cy + 32} stroke={INK} strokeWidth={4} />
        ))}
      </g>
    );
  else mouth = <ellipse cx={cx} cy={cy + 22} rx={14} ry={18} fill={INK} />;
  return (
    <g>
      {eyes}
      {mouth}
      {v >= 45 && v < 100 && <path d={`M ${cx + 40} ${cy - 40} q 8 14 0 22 q -8 -8 0 -22 Z`} fill={COL.sky} stroke={INK} strokeWidth={4} />}
    </g>
  );
};

// ------------------------------------------------------------------ choice cards A / B
export const ChoiceCards: React.FC<{t: number; at: number; a: string; b: string; aAt?: number; bAt?: number; pick?: 'a' | 'b'; pickAt?: number; out?: number; top?: number}> = ({t, at, a, b, aAt = at, bAt = at + 0.25, pick, pickAt = 1e9, out = 1e9, top = 560}) => {
  const fade = 1 - ease(t, out, 0.3);
  const card = (letter: string, text: string, color: string, appear: number, side: number) => {
    if (t < appear) return null;
    const p = popIn(t, appear, 0.45);
    const chosen = pick === letter.toLowerCase() && t >= pickAt;
    const loser = pick && pick !== letter.toLowerCase() && t >= pickAt;
    const ck = kickAt(t, pickAt, 0.12, 0.4);
    return (
      <div
        style={{
          position: 'absolute',
          left: side < 0 ? 70 : 560,
          top,
          width: 420,
          transform: `translateY(${(1 - p) * 500}px) rotate(${side * 3}deg) scale(${chosen ? ck : 1})`,
          opacity: (loser ? 0.35 : 1) * fade,
        }}
      >
        <Card bg={color} style={{padding: '26px 26px 34px', minHeight: 420, display: 'flex', flexDirection: 'column', alignItems: 'center'}} shadow={16}>
          <div style={{width: 130, height: 130, borderRadius: 999, background: COL.white, border: `8px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.title, fontSize: 84, color: INK, boxShadow: hard(7)}}>{letter}</div>
          <div style={{marginTop: 26, fontFamily: FONT.ui, fontWeight: 800, fontSize: 52, lineHeight: 1.08, textAlign: 'center', color: INK, whiteSpace: 'pre-line'}}>{text}</div>
        </Card>
      </div>
    );
  };
  return (
    <>
      {card('A', a, COL.pink, aAt, -1)}
      {card('B', b, COL.mint, bAt, 1)}
    </>
  );
};

// ------------------------------------------------------------------ stamp
export const Stamp: React.FC<{t: number; at: number; text: string; color?: string; x?: number; y?: number; rot?: number; size?: number}> = ({t, at, text, color = COL.red, x = 540, y = 900, rot = -12, size = 74}) => {
  if (t < at) return null;
  const p = clamp01((t - at) / 0.16);
  const s = 2.2 - 1.2 * Easing.in(Easing.quad)(p);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s})`, opacity: clamp01(p * 2)}}>
      <div style={{border: `12px solid ${color}`, borderRadius: 22, padding: '10px 30px 14px', color, fontFamily: FONT.title, fontSize: size, lineHeight: 1.05, textAlign: 'center', background: '#ffffffd9', whiteSpace: 'pre'}}>{text}</div>
    </div>
  );
};

// ------------------------------------------------------------------ countdown ring (thinking time)
export const Countdown: React.FC<{t: number; at: number; dur: number; x?: number; y?: number}> = ({t, at, dur, x = 540, y = 1130}) => {
  if (t < at || t > at + dur + 0.2) return null;
  const p = clamp01((t - at) / dur);
  const n = Math.max(1, Math.ceil(3 * (1 - p)));
  const r = 70;
  const c = 2 * Math.PI * r;
  return (
    <svg width={220} height={220} style={{position: 'absolute', left: x - 110, top: y - 110}}>
      <circle cx={118} cy={118} r={r + 14} fill={INK} />
      <circle cx={110} cy={110} r={r + 14} fill={COL.white} stroke={INK} strokeWidth={8} />
      <circle cx={110} cy={110} r={r} fill="none" stroke={COL.red} strokeWidth={18} strokeDasharray={c} strokeDashoffset={c * p} transform="rotate(-90 110 110)" />
      <text x={110} y={136} textAnchor="middle" fontFamily={FONT.title} fontSize={74} fill={INK}>
        {n}
      </text>
    </svg>
  );
};

// ------------------------------------------------------------------ heart-rate monitor
export const HeartMonitor: React.FC<{t: number; bpm: number; x?: number; y?: number; w?: number}> = ({t, bpm, x = 170, y = 300, w = 740}) => {
  const period = 60 / bpm;
  const pts: string[] = [];
  const hgt = 150;
  for (let i = 0; i <= 120; i++) {
    const u = i / 120;
    const tt = t - (1 - u) * 1.6;
    const ph = (((tt % period) + period) % period) / period;
    let v = 0;
    if (ph > 0.1 && ph < 0.14) v = -0.25;
    else if (ph >= 0.14 && ph < 0.18) v = 1;
    else if (ph >= 0.18 && ph < 0.22) v = -0.55;
    else if (ph > 0.4 && ph < 0.5) v = 0.18 * Math.sin(((ph - 0.4) / 0.1) * Math.PI);
    pts.push(`${(u * (w - 60) + 30).toFixed(1)},${(hgt / 2 + 20 - v * 55).toFixed(1)}`);
  }
  const beat = (((t % period) + period) % period) / period;
  const pulse = beat > 0.14 && beat < 0.3 ? 1.12 : 1;
  return (
    <div style={{position: 'absolute', left: x, top: y}}>
      <Card bg="#1f1f24" style={{width: w, height: hgt + 50, position: 'relative', overflow: 'hidden'}} shadow={12} radius={26}>
        <svg width={w} height={hgt + 50} style={{position: 'absolute', left: -8, top: -8}}>
          <polyline points={pts.join(' ')} fill="none" stroke={COL.green} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
        </svg>
        <div style={{position: 'absolute', right: 26, top: 14, fontFamily: FONT.title, fontSize: 64, color: COL.red, transform: `scale(${pulse})`, transformOrigin: 'right center'}}>
          ♥ {Math.round(bpm)}
        </div>
        <div style={{position: 'absolute', right: 30, top: 96, fontFamily: FONT.ui, fontWeight: 800, fontSize: 26, color: '#fff'}}>BPM</div>
      </Card>
    </div>
  );
};

/** Big title block (e.g. « TU FAIS QUOI ? ») */
export const BigTitle: React.FC<{t: number; at: number; text: string; y?: number; size?: number; color?: string; bg?: string; rot?: number; out?: number}> = ({t, at, text, y = 420, size = 110, color = INK, bg = COL.yellow, rot = -3, out = 1e9}) => {
  const p = popIn(t, at, 0.4);
  if (t < at) return null;
  const o = 1 - ease(t, out, 0.25);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: o}}>
      <div style={{transform: `scale(${p}) rotate(${rot}deg)`}}>
        <Sticker bg={bg} color={color} rot={0} size={size} pad="14px 40px 20px" shadow={14}>
          {text}
        </Sticker>
      </div>
    </div>
  );
};

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const range = (t: number, a: number, b: number, from: number, to: number) => interpolate(t, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: cubicOut});
