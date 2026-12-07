import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Icon, IconName} from '../props/Icons';
import {C, FONT, H, W} from '../../theme';
import {EASE, kick, pop, prog, rand} from '../../lib/timing';

// Motion-design kit for long-form stories: the part that grabs attention.
// Everything is HTML/SVG (renders ~10x faster than 3D) and frame-deterministic.

const stroke = (px: number, color = C.ink): React.CSSProperties => ({
  WebkitTextStroke: `${px}px ${color}`,
  paintOrder: 'stroke fill',
});

// ------------------------------------------------------------------ odometer (rolling digits)
/** Mechanical counter: each digit rolls. `text` is the formatted target (e.g. "2 000 €"), `value` the live number. */
export const Odometer: React.FC<{value: number; text: string; size: number; color: string; strokePx?: number; glow?: string}> = ({
  value,
  text,
  size,
  color,
  strokePx = 0,
  glow,
}) => {
  const lh = size * 1.0;
  const digitsCount = text.replace(/[^0-9]/g, '').length;
  let k = digitsCount; // power index from the left
  const v = Math.max(0, Math.abs(value));
  return (
    <div style={{display: 'inline-flex', alignItems: 'flex-start', fontFamily: FONT.display, fontSize: size, lineHeight: `${lh}px`, height: lh, color, filter: glow ? `drop-shadow(0 0 ${size * 0.18}px ${glow})` : undefined, ...(strokePx ? stroke(strokePx) : {})}}>
      {text.split('').map((ch, i) => {
        if (!/[0-9]/.test(ch)) return <span key={i} style={{whiteSpace: 'pre'}}>{ch}</span>;
        k -= 1;
        const p = Math.pow(10, k);
        const d = (v / p) % 10; // continuous digit position
        // roll only in the last unit before this digit steps up (v in [next - 1, next)).
        // A settled whole number stays exact: 399 shows 3 in the hundreds, not a roll 90 % toward 4.
        const next = (Math.floor(v / p) + 1) * p;
        const frac = p >= 10 ? Math.max(0, v - (next - 1)) : d - Math.floor(d);
        const pos = Math.floor(d) + frac;
        return (
          <span key={i} style={{display: 'inline-block', height: lh, overflow: 'hidden', position: 'relative'}}>
            <span style={{visibility: 'hidden'}}>0</span>
            <span style={{position: 'absolute', left: 0, top: 0, transform: `translateY(${-pos * lh}px)`, display: 'flex', flexDirection: 'column'}}>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n, j) => (
                <span key={j} style={{height: lh, textAlign: 'center'}}>
                  {n}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ kinetic typography
export type KLine = {text: string; at: number; color?: string; size?: number; style?: 'slam' | 'up' | 'type' | 'fade'; font?: 'display' | 'serif' | 'ui'};

/** Lines that appear one after the other, each with its own animation (centered stack). */
export const Kinetic: React.FC<{frame: number; lines: KLine[]; y?: number; until?: number; gap?: number}> = ({frame, lines, y = H / 2, until = 1e9, gap = 14}) => {
  const out = 1 - prog(frame, until - 8, 8, EASE.in);
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: y, transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap, opacity: out}}>
      {lines.map((l, i) => {
        if (frame < l.at) return <div key={i} style={{height: 0}} />;
        const size = l.size ?? 96;
        const f = frame - l.at;
        let transform = 'none';
        let opacity = 1;
        let text = l.text;
        if (l.style === 'slam' || !l.style) {
          const s = pop(frame, l.at, 340, 13);
          transform = `scale(${2.1 - 1.1 * Math.min(1, s)}) rotate(${(1 - Math.min(1, s)) * -6}deg)`;
          opacity = Math.min(1, f / 3);
        } else if (l.style === 'up') {
          const p = prog(frame, l.at, 12, EASE.out);
          transform = `translateY(${(1 - p) * 70}px)`;
          opacity = p;
        } else if (l.style === 'type') {
          text = l.text.slice(0, Math.max(0, Math.floor(f * 0.9)));
        } else {
          opacity = prog(frame, l.at, 14);
        }
        const fam = l.font === 'serif' ? FONT.serif : l.font === 'ui' ? FONT.ui : FONT.display;
        return (
          <div
            key={i}
            style={{
              fontFamily: fam,
              fontWeight: l.font === 'ui' ? 900 : 400,
              fontSize: size,
              lineHeight: 1.08,
              color: l.color ?? C.text,
              textAlign: 'center',
              transform,
              opacity,
              ...(l.font === 'ui' ? {} : stroke(size * 0.11)),
              textShadow: `0 ${size * 0.06}px 0 ${C.ink}aa, 0 ${size * 0.15}px ${size * 0.4}px #000c`,
            }}
          >
            {text}
            {l.style === 'type' && f < l.text.length / 0.9 + 10 && <span style={{opacity: Math.floor(f / 8) % 2 ? 0 : 1}}>|</span>}
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ backgrounds & fx
/** Dark motion-design backdrop with a colored glow and moving light streaks. */
export const MDBackdrop: React.FC<{frame: number; glow?: string; children?: React.ReactNode}> = ({frame, glow = '#3d7bff', children}) => (
  <AbsoluteFill style={{background: '#07080c', overflow: 'hidden'}}>
    <AbsoluteFill style={{background: `radial-gradient(70% 45% at 50% 42%, ${glow}33 0%, transparent 70%)`}} />
    {Array.from({length: 7}).map((_, i) => {
      const x = ((rand(i, 3) * W + frame * (1.5 + rand(i) * 2)) % (W + 400)) - 200;
      return <div key={i} style={{position: 'absolute', left: x, top: rand(i, 5) * H, width: 260, height: 2, background: `linear-gradient(90deg, transparent, ${glow}88, transparent)`, opacity: 0.5}} />;
    })}
    {children}
  </AbsoluteFill>
);

/** Film grain (cheap: a static noise tile shifted every frame). */
let grainUrl: string | null = null;
const grain = () => {
  if (grainUrl) return grainUrl;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const img = g.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.floor(rand(i) * 255);
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 28;
  }
  g.putImageData(img, 0, 0);
  grainUrl = c.toDataURL();
  return grainUrl;
};
export const Grain: React.FC<{frame: number; opacity?: number}> = ({frame, opacity = 0.5}) => (
  <AbsoluteFill style={{backgroundImage: `url(${grain()})`, backgroundPosition: `${(frame * 37) % 256}px ${(frame * 71) % 256}px`, opacity, mixBlendMode: 'overlay', pointerEvents: 'none'}} />
);

/** Quick white flash + zoom punch used on cuts. */
export const CutFlash: React.FC<{frame: number; at: number[]}> = ({frame, at}) => {
  const d = Math.min(...at.map((a) => (frame >= a ? frame - a : 999)));
  if (d > 8) return null;
  return <AbsoluteFill style={{background: '#fff', opacity: (1 - d / 8) * 0.55}} />;
};

// ------------------------------------------------------------------ bank app (phone mockup)
export type Txn = {at: number; icon: IconName; label: string; amount: string; day: string};

export const BankApp: React.FC<{
  frame: number;
  start: number;
  title: string;
  balanceLabel: string;
  balance: number;
  balanceText: string;
  dayLabel: string;
  txns: Txn[];
  danger?: boolean;
}> = ({frame, start, title, balanceLabel, balance, balanceText, dayLabel, txns, danger}) => {
  const enter = pop(frame, start, 200, 16);
  const shown = txns.filter((t) => frame >= t.at).slice(-6).reverse();
  const lastAt = Math.max(-100, ...txns.filter((t) => frame >= t.at).map((t) => t.at));
  const shake = frame - lastAt < 8 ? Math.sin((frame - lastAt) * 2.6) * 10 * (1 - (frame - lastAt) / 8) : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: (W - 780) / 2,
        top: 300,
        width: 780,
        height: 1260,
        borderRadius: 70,
        background: '#0e1016',
        border: '10px solid #2a2d36',
        boxShadow: `0 40px 120px #000, 0 0 0 2px #444, 0 0 120px ${danger ? '#ff4d4d33' : '#3d7bff22'}`,
        transform: `translateY(${(1 - Math.min(1, enter)) * 900}px) rotate(${(1 - Math.min(1, enter)) * 8}deg) translateX(${shake}px)`,
        overflow: 'hidden',
      }}
    >
      <div style={{position: 'absolute', top: 18, left: '50%', transform: 'translateX(-50%)', width: 180, height: 34, borderRadius: 20, background: '#000'}} />
      <div style={{padding: '90px 50px 20px'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{fontFamily: FONT.ui, fontWeight: 900, fontSize: 34, color: '#e8e9ee'}}>{title}</div>
          <div style={{fontFamily: FONT.ui, fontWeight: 900, fontSize: 28, color: '#0e1016', background: danger ? C.red : C.gold, padding: '8px 18px', borderRadius: 999, transform: `scale(${kick(frame, lastAt, 0.15, 10)})`}}>
            {dayLabel}
          </div>
        </div>
        <div style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 28, color: '#8a8f9c', marginTop: 34, letterSpacing: 2}}>{balanceLabel}</div>
        <div style={{marginTop: 8}}>
          <Odometer value={balance} text={balanceText} size={124} color={balance < 100 ? C.red : balance < 900 ? C.orange : C.green} />
        </div>
        <div style={{height: 2, background: '#ffffff14', margin: '30px 0 10px'}} />
      </div>
      <div style={{padding: '0 40px', display: 'flex', flexDirection: 'column', gap: 18}}>
        {shown.map((t) => {
          const s = Math.min(1, pop(frame, t.at, 260, 16));
          return (
            <div
              key={t.at}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                background: frame - t.at < 10 ? '#ff4d4d22' : '#ffffff08',
                borderRadius: 26,
                padding: '18px 22px',
                transform: `translateX(${(1 - s) * 500}px)`,
                opacity: s,
              }}
            >
              <div style={{width: 92, height: 92, borderRadius: 24, background: '#1d2029', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
                <svg width={92} height={92} viewBox="-46 -46 92 92">
                  <Icon name={t.icon} x={0} y={0} scale={0.72} />
                </svg>
              </div>
              <div style={{flex: 1, minWidth: 0}}>
                <div style={{fontFamily: FONT.ui, fontWeight: 900, fontSize: 36, color: '#f1f2f6'}}>{t.label}</div>
                <div style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 26, color: '#7d8290'}}>{t.day}</div>
              </div>
              <div style={{fontFamily: FONT.display, fontSize: 52, color: C.red}}>{t.amount}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ credit card + debt gauge
export const DebtCard: React.FC<{frame: number; start: number; debt: number; debtText: string; month: string; limitLabel: string; ratio: number; monthAt: number}> = ({
  frame,
  start,
  debt,
  debtText,
  month,
  limitLabel,
  ratio,
  monthAt,
}) => {
  const enter = Math.min(1, pop(frame, start, 180, 15));
  const flip = prog(frame, monthAt, 10, EASE.out);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 360, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 50}}>
      <div style={{fontFamily: FONT.display, fontSize: 92, color: C.text, ...stroke(10), transform: `perspective(800px) rotateX(${(1 - flip) * 80}deg)`, opacity: 0.3 + 0.7 * flip}}>{month}</div>
      <div
        style={{
          width: 860,
          height: 540,
          borderRadius: 44,
          background: 'linear-gradient(135deg, #1a1a1f 0%, #3a0d12 55%, #7a1520 100%)',
          boxShadow: '0 50px 120px #000, inset 0 0 0 2px #ffffff22',
          transform: `perspective(1400px) rotateY(${(1 - enter) * -60 + Math.sin(frame / 30) * 6}deg) rotateX(${Math.cos(frame / 40) * 4}deg) scale(${0.6 + 0.4 * enter})`,
          padding: 60,
          position: 'relative',
        }}
      >
        <div style={{width: 120, height: 90, borderRadius: 16, background: 'linear-gradient(135deg, #f3d27a, #b8892c)'}} />
        <div style={{fontFamily: FONT.ui, fontWeight: 900, fontSize: 30, color: '#ffffffaa', letterSpacing: 6, marginTop: 40}}>•••• •••• •••• 4821</div>
        <div style={{position: 'absolute', right: 60, bottom: 56}}>
          <Odometer value={debt} text={debtText} size={110} color={C.red} glow="#ff4d4d" />
        </div>
      </div>
      <div style={{width: 860}}>
        <div style={{fontFamily: FONT.ui, fontWeight: 900, fontSize: 30, color: '#9aa0ad', marginBottom: 14, letterSpacing: 2}}>{limitLabel}</div>
        <div style={{height: 30, borderRadius: 16, background: '#ffffff14', overflow: 'hidden'}}>
          <div style={{width: `${Math.min(100, ratio * 100)}%`, height: '100%', background: `linear-gradient(90deg, ${C.orange}, ${C.red})`, boxShadow: `0 0 30px ${C.red}`}} />
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ growth chart
export const GrowthChart: React.FC<{
  frame: number;
  start: number;
  dur: number;
  values: number[]; // value per year, index 0 = year 0
  labelOf: (year: number) => string;
  valueText: (v: number) => string;
  yearWord: string;
}> = ({frame, start, dur, values, labelOf, valueText, yearWord}) => {
  const w = 900;
  const h = 640;
  const max = values[values.length - 1] * 1.08;
  const n = values.length - 1;
  const p = prog(frame, start + 10, dur - 30, EASE.inOut);
  const yearF = p * n;
  const pts: [number, number][] = [];
  const steps = 120;
  for (let i = 0; i <= steps * p; i++) {
    const yr = (i / steps) * n;
    const a = Math.floor(yr);
    const b = Math.min(n, a + 1);
    const v = values[a] + (values[b] - values[a]) * (yr - a);
    pts.push([(yr / n) * w, h - (v / max) * h]);
  }
  const head = pts[pts.length - 1] ?? [0, h];
  const a = Math.floor(yearF);
  const cur = values[Math.min(n, a)] + ((values[Math.min(n, a + 1)] - values[Math.min(n, a)]) * (yearF - a));
  const d = pts.map((q, i) => `${i ? 'L' : 'M'} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' ');
  return (
    <div style={{position: 'absolute', left: (W - w) / 2, top: 560}}>
      <div style={{position: 'absolute', top: -330, left: 0, width: w, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0}}>
        <div style={{fontFamily: FONT.display, fontSize: 92, color: '#fff', WebkitTextStroke: `11px ${C.ink}`, paintOrder: 'stroke fill', letterSpacing: 2}}>{labelOf(Math.min(n, Math.ceil(yearF - 0.001)))}</div>
        <Odometer value={cur} text={valueText(Math.round(cur))} size={130} color={C.green} strokePx={12} glow="#3ddc8466" />
      </div>
      <svg width={w} height={h + 70} style={{overflow: 'visible'}}>
        <defs>
          <linearGradient id="gc-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3ddc84" stopOpacity={0.45} />
            <stop offset="1" stopColor="#3ddc84" stopOpacity={0} />
          </linearGradient>
        </defs>
        {Array.from({length: n + 1}).map((_, i) => (
          <g key={i}>
            <line x1={(i / n) * w} x2={(i / n) * w} y1={0} y2={h} stroke="#ffffff10" strokeWidth={2} />
            {i % 2 === 0 && (
              <text x={(i / n) * w} y={h + 50} fill="#8a8f9c" fontFamily="Inter" fontWeight={800} fontSize={28} textAnchor="middle">
                {i === 0 ? '0' : `${yearWord} ${i}`}
              </text>
            )}
          </g>
        ))}
        {pts.length > 1 && <path d={`${d} L ${head[0]} ${h} L 0 ${h} Z`} fill="url(#gc-area)" />}
        {pts.length > 1 && <path d={d} fill="none" stroke="#3ddc84" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" style={{filter: 'drop-shadow(0 0 14px #3ddc84)'}} />}
        <circle cx={head[0]} cy={head[1]} r={18 + 4 * Math.sin(frame / 4)} fill="#fff" stroke="#3ddc84" strokeWidth={8} />
      </svg>
    </div>
  );
};

/** Pill chip that pops (e.g. "DETTES : 0 €"). */
export const Chip: React.FC<{frame: number; at: number; text: string; color: string; x: number; y: number}> = ({frame, at, text, color, x, y}) => {
  if (frame < at) return null;
  const s = Math.min(1.1, pop(frame, at, 300, 12));
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${s})`,
        fontFamily: FONT.ui,
        fontWeight: 900,
        fontSize: 40,
        color: '#0b0c10',
        background: color,
        padding: '14px 30px',
        borderRadius: 999,
        boxShadow: `0 0 40px ${color}88`,
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};
