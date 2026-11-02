import React from 'react';
import {C, FONT, W} from '../theme';
import {EASE, kick, pop, prog} from '../lib/timing';

type Anchor = 'center' | 'left' | 'right';

/** Absolutely positioned text with a thick cartoon outline. (x,y) = anchor point, vertically centered. */
export const Label: React.FC<{
  x: number;
  y: number;
  children: React.ReactNode;
  size?: number;
  color?: string;
  font?: string;
  weight?: number;
  stroke?: number;
  strokeColor?: string;
  anchor?: Anchor;
  scale?: number;
  opacity?: number;
  rotate?: number;
  shadow?: boolean;
  letterSpacing?: number;
  maxWidth?: number;
  lineHeight?: number;
  uppercase?: boolean;
  style?: React.CSSProperties;
}> = ({
  x,
  y,
  children,
  size = 60,
  color = C.text,
  font = FONT.display,
  weight = 400,
  stroke = 0,
  strokeColor = C.ink,
  anchor = 'center',
  scale = 1,
  opacity = 1,
  rotate = 0,
  shadow = true,
  letterSpacing = 0,
  maxWidth,
  lineHeight = 1.05,
  uppercase = false,
  style,
}) => {
  const tx = anchor === 'center' ? '-50%' : anchor === 'right' ? '-100%' : '0%';
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(${tx}, -50%) scale(${scale}) rotate(${rotate}deg)`,
        transformOrigin: anchor === 'center' ? '50% 50%' : anchor === 'left' ? '0% 50%' : '100% 50%',
        fontFamily: font,
        fontWeight: weight,
        fontSize: size,
        color,
        WebkitTextStroke: stroke ? `${stroke}px ${strokeColor}` : undefined,
        paintOrder: 'stroke fill',
        textShadow: shadow ? `0 ${Math.max(3, size * 0.06)}px 0 ${C.ink}cc, 0 ${size * 0.12}px ${size * 0.3}px #0008` : undefined,
        whiteSpace: maxWidth ? 'normal' : 'nowrap',
        width: maxWidth,
        textAlign: anchor === 'center' ? 'center' : anchor,
        letterSpacing,
        lineHeight,
        textTransform: uppercase ? 'uppercase' : undefined,
        opacity,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Big number that "kicks" when it changes. */
export const Counter: React.FC<{
  x: number;
  y: number;
  text: string;
  color: string;
  size?: number;
  changedAt?: number;
  frame: number;
  opacity?: number;
  anchor?: Anchor;
}> = ({x, y, text, color, size = 64, changedAt = -100, frame, opacity = 1, anchor = 'center'}) => (
  <Label x={x} y={y} size={size} color={color} stroke={size * 0.16} scale={kick(frame, changedAt, 0.22, 10)} opacity={opacity} anchor={anchor}>
    {text}
  </Label>
);

/** Comic speech bubble. (x,y) = tip of the tail. side = which side the bubble extends to. minX/maxX keep it on screen. */
export const Bubble: React.FC<{
  x: number;
  y: number;
  text: string;
  frame: number;
  start: number;
  end: number;
  side?: 1 | -1;
  size?: number;
  color?: string;
  textColor?: string;
  minX?: number;
  maxX?: number;
}> = ({x, y, text, frame, start, end, side = 1, size = 46, color = '#fff', textColor = C.ink, minX = 16, maxX = W - 16}) => {
  if (frame < start || frame > end) return null;
  const s = pop(frame, start, 260, 13);
  const out = 1 - prog(frame, end - 5, 5, EASE.in);
  const estW = text.length * size * 0.5 + 54;
  let left = side === 1 ? x - 34 : x - estW + 34;
  left = Math.max(minX, Math.min(maxX - estW, left));
  const tail = Math.max(10, Math.min(estW - 50, x - left - 18));
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top: y,
        transform: `translateY(-100%) translateY(-26px) scale(${s * out})`,
        transformOrigin: `${tail + 18}px 100%`,
        background: color,
        border: `5px solid ${C.ink}`,
        borderRadius: 26,
        padding: '10px 22px 8px',
        fontFamily: FONT.display,
        fontSize: size,
        color: textColor,
        whiteSpace: 'nowrap',
        boxShadow: `0 6px 0 ${C.ink}, 0 14px 30px #0007`,
      }}
    >
      {text}
      <svg width={40} height={30} viewBox="0 0 40 30" style={{position: 'absolute', bottom: -27, left: tail}}>
        <path d={side === 1 ? 'M 2 0 L 10 26 L 30 0' : 'M 38 0 L 30 26 L 10 0'} fill={color} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        <rect x={0} y={-6} width={40} height={8} fill={color} />
      </svg>
    </div>
  );
};

/** Rounded tag with a colored border (pipes, containers). */
export const Pill: React.FC<{
  x: number;
  y: number;
  text: string;
  color: string;
  size?: number;
  scale?: number;
  opacity?: number;
  dead?: boolean;
  anchor?: Anchor;
  dark?: boolean;
}> = ({x, y, text, color, size = 26, scale = 1, opacity = 1, dead = false, anchor = 'center', dark = false}) => {
  const tx = anchor === 'center' ? '-50%' : anchor === 'right' ? '-100%' : '0%';
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(${tx}, -50%) scale(${scale})`,
        background: dead ? '#3a3b42' : dark ? '#16171c' : '#fff',
        border: `4px solid ${dead ? '#666' : color}`,
        outline: `3px solid ${C.ink}`,
        borderRadius: 999,
        padding: '3px 14px 2px',
        fontFamily: FONT.ui,
        fontWeight: 900,
        fontSize: size,
        color: dead ? '#888' : dark ? color : C.ink,
        textDecoration: dead ? 'line-through' : undefined,
        whiteSpace: 'nowrap',
        letterSpacing: 0.5,
        opacity,
        boxShadow: '0 4px 10px #0006',
      }}
    >
      {text}
    </div>
  );
};

/** Event word slammed on screen ("LAYOFF", "SNIP!", "CRASH"). */
export const Banner: React.FC<{x: number; y: number; text: string; frame: number; start: number; end: number; color?: string; size?: number; rotate?: number}> = ({
  x,
  y,
  text,
  frame,
  start,
  end,
  color = C.red,
  size = 96,
  rotate = -6,
}) => {
  if (frame < start || frame > end) return null;
  const t = prog(frame, start, 8, EASE.out);
  const scale = 2.4 - 1.4 * t;
  const out = 1 - prog(frame, end - 6, 6, EASE.in);
  return (
    <Label x={x} y={y} size={size} color={color} stroke={size * 0.14} scale={scale} opacity={Math.min(1, t * 2) * out} rotate={rotate}>
      {text}
    </Label>
  );
};

/** Header: persistent title + big step label that pops on change + thin progress bar. */
export const Header: React.FC<{
  frame: number;
  title?: string;
  titleIn: number;
  label: string;
  labelChangedAt: number;
  labelColor?: string;
  progress: number;
  y?: number;
  showProgress?: boolean;
}> = ({frame, title, titleIn, label, labelChangedAt, labelColor = C.text, progress, y = 200, showProgress = true}) => {
  const tIn = prog(frame, titleIn, 10, EASE.back);
  const ls = pop(frame, labelChangedAt, 300, 14);
  return (
    <>
      {title && (
        <Label x={W / 2} y={y} size={46} color={C.muted} font={FONT.ui} weight={900} shadow={false} letterSpacing={2} uppercase opacity={tIn}>
          {title}
        </Label>
      )}
      {label && (
        <Label x={W / 2} y={y + 92} size={118} color={labelColor} stroke={16} scale={0.6 + 0.4 * ls} opacity={Math.min(1, ls * 1.5)}>
          {label}
        </Label>
      )}
      {showProgress && (
        <div style={{position: 'absolute', left: 140, right: 140, top: y + 170, height: 10, borderRadius: 6, background: '#ffffff1a', overflow: 'hidden'}}>
          <div style={{width: `${Math.round(progress * 1000) / 10}%`, height: '100%', background: `linear-gradient(90deg, ${C.blue}, ${C.green})`, borderRadius: 6}} />
        </div>
      )}
    </>
  );
};

/** Opening hook: big title words slam in one after the other. */
export const Hook: React.FC<{frame: number; words: {text: string; color?: string; small?: boolean}[]; start?: number; end: number; y?: number}> = ({
  frame,
  words,
  start = 0,
  end,
  y = 860,
}) => {
  if (frame > end) return null;
  const out = 1 - prog(frame, end - 8, 8, EASE.in);
  const step = 7;
  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        top: y,
        transform: `translateY(-50%) scale(${1 - 0.3 * (1 - out)})`,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'baseline',
        columnGap: 22,
        rowGap: 4,
        opacity: out,
      }}
    >
      {words.map((w, i) => {
        const s = pop(frame, start + i * step, 320, 13);
        // auto-fit: a single "word" (group) must fit on one line
        const big = Math.min(128, 930 / (Math.max(4, w.text.length) * 0.56));
        return (
          <span
            key={i}
            style={{
              fontFamily: FONT.display,
              fontSize: w.small ? Math.min(70, big * 0.7) : big,
              lineHeight: 1.05,
              color: w.color ?? C.text,
              WebkitTextStroke: `${w.small ? 10 : 18}px ${C.ink}`,
              paintOrder: 'stroke fill',
              textShadow: `0 8px 0 ${C.ink}, 0 18px 40px #000a`,
              transform: `scale(${s})`,
              display: 'inline-block',
              opacity: Math.min(1, s * 2),
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

/** Final punchline: darken the scene, lines appear one by one, then the CTA (auto layout, lines may wrap). */
export const Outro: React.FC<{frame: number; start: number; lines: {text: string; color?: string}[]; cta?: string; ctaSub?: string; y?: number}> = ({
  frame,
  start,
  lines,
  cta,
  ctaSub,
  y = 900,
}) => {
  if (frame < start) return null;
  const dim = prog(frame, start, 14);
  const lineGap = 18;
  const ctaAt = start + 6 + lines.length * lineGap + 4;
  const item = (at: number, from = 0.7): React.CSSProperties => {
    const s = pop(frame, at, 240, 14);
    return {transform: `scale(${from + (1 - from) * s})`, opacity: Math.min(1, s * 1.6)};
  };
  const stroke = (px: number): React.CSSProperties => ({
    WebkitTextStroke: `${px}px ${C.ink}`,
    paintOrder: 'stroke fill',
    textShadow: `0 6px 0 ${C.ink}cc, 0 12px 30px #0009`,
  });
  return (
    <>
      <div style={{position: 'absolute', inset: 0, background: '#000', opacity: dim * 0.72}} />
      <div
        style={{
          position: 'absolute',
          left: 60,
          right: 60,
          top: y,
          transform: 'translateY(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
          textAlign: 'center',
        }}
      >
        {lines.map((l, i) => (
          <div key={i} style={{fontFamily: FONT.display, fontSize: 84, lineHeight: 1.08, color: l.color ?? C.text, ...stroke(12), ...item(start + 6 + i * lineGap)}}>
            {l.text}
          </div>
        ))}
        {cta && (
          <div style={{marginTop: 26, fontFamily: FONT.display, fontSize: 56, lineHeight: 1.1, color: C.gold, ...stroke(9), ...item(ctaAt, 0.8)}}>{cta}</div>
        )}
        {ctaSub && (
          <div style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 38, color: C.muted, opacity: prog(frame, ctaAt + 8, 8)}}>{ctaSub}</div>
        )}
      </div>
    </>
  );
};
