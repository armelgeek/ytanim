import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Background, LanePanel} from '../components/Backgrounds';
import {MusicTrack, SfxTrack} from '../components/AudioTrack';
import {Face, PoseKey, poseAt, PoseName} from '../components/poses';
import {Icon, IconName} from '../components/props/Icons';
import {Bill, BillStack, Bucket, CoinPile, Jar, MoneyTree} from '../components/props/Money';
import {BallChain, CupPile, Pipes, Scissors} from '../components/props/Objects';
import {headTop, rigToWorld, solveRig, Stickman} from '../components/Stickman';
import {Banner, Bubble, Counter, Header, Hook, Label, Outro, Pill} from '../components/UI';
import {ensureFonts} from '../lib/fonts';
import {formatValue, Lang, tx, Txt} from '../lib/i18n';
import {SfxCue} from '../lib/sfx';
import {arcPath, clamp, EASE, lerp, prog, rand, sec, shake} from '../lib/timing';
import {ACCENTS, C, FONT, H, W} from '../theme';
import {CompareScript, PropDef, PropType, SlotDef, SlotState} from './compare-types';

ensureFonts();

// =====================================================================================
// Timeline: everything is computed from the script (frames, carried states, SFX cues)
// =====================================================================================

type Carried = {
  value: number;
  side: number;
  pose: PoseName;
  face?: Face;
  tag?: Txt;
  sideTag?: Txt;
  dim: boolean;
  hold?: IconName | null;
  now: SlotState; // transient (this step only)
};

export type Timeline = {
  hookF: number;
  starts: number[];
  durs: number[];
  outroStart: number;
  total: number;
  states: Carried[][]; // [slot][step]
  init: {value: number; side: number}[];
  maxOf: (t: PropType) => number;
  cues: SfxCue[];
};

export const buildTimeline = (s: CompareScript): Timeline => {
  const hookF = sec(s.hook.dur ?? 1.5);
  const durs = s.steps.map((st) => sec(st.dur ?? s.stepDur ?? 1.0));
  const starts: number[] = [];
  let t = hookF;
  durs.forEach((d) => {
    starts.push(t);
    t += d;
  });
  const outroStart = t + sec(0.35);
  const total = outroStart + sec(s.outro.dur ?? 3.6);

  const states = s.slots.map((_, si) => {
    let cur: Omit<Carried, 'now'> = {value: 0, side: 0, pose: 'stand', dim: false};
    return s.steps.map((st) => {
      const n = st.slots[si] ?? {};
      cur = {
        value: n.value ?? cur.value,
        side: n.side ?? cur.side,
        pose: n.pose ?? cur.pose,
        face: n.face ?? (n.pose ? undefined : cur.face),
        tag: n.tag ?? cur.tag,
        sideTag: n.sideTag ?? cur.sideTag,
        dim: n.dim ?? cur.dim,
        hold: n.hold !== undefined ? n.hold : cur.hold,
      };
      return {...cur, now: n};
    });
  });
  const init = s.slots.map((sl, si) => ({
    value: sl.startFrom ?? (sl.negative ? states[si][0]?.value ?? 0 : 0),
    side: 0,
  }));

  const maxes = new Map<PropType, number>();
  s.slots.forEach((sl, si) => {
    const reg = (p: PropDef | undefined, key: 'value' | 'side') => {
      if (!p) return;
      const signed = sl.negative || p.type === 'ball';
      const mag = (v: number) => (signed ? Math.abs(v) : Math.max(0, v));
      const m = Math.max(...states[si].map((c) => mag(c[key])), mag(init[si][key]), 1);
      maxes.set(p.type, Math.max(maxes.get(p.type) ?? 1, p.max ?? m));
    };
    reg(sl.main, 'value');
    reg(sl.side, 'side');
  });
  const maxOf = (tp: PropType) => maxes.get(tp) ?? 1;

  // ---------- automatic sound design
  const cues: SfxCue[] = [];
  s.hook.words.forEach((_, i) => cues.push({frame: i * 7, name: i === 0 ? 'impact' : 'pop', gain: i === 0 ? 0.7 : 1}));
  cues.push({frame: hookF - 8, name: 'whoosh'});
  s.steps.forEach((st, k) => {
    const f = starts[k];
    cues.push({frame: f, name: 'tick', gain: 0.9});
    if (st.banner) cues.push({frame: f, name: 'impact'});
    if (st.shake) cues.push({frame: f, name: 'boom', gain: 0.8});
    st.sfx?.forEach((n) => cues.push({frame: f, name: n}));
    s.slots.forEach((sl, si) => {
      const c = states[si][k];
      const prev = k ? states[si][k - 1] : {...init[si]};
      const dv = c.value - prev.value;
      const big = Math.abs(dv) / maxOf(sl.main.type) > 0.18;
      if (dv > 0) cues.push({frame: f + 3, name: sl.negative ? 'drain' : big ? 'cash' : 'coin'});
      if (dv < 0) cues.push({frame: f + 3, name: sl.negative ? 'coin' : 'drain'});
      const ds = c.side - prev.side;
      if (sl.side && ds > 0) cues.push({frame: f + 8, name: 'coin', gain: 0.8});
      if (sl.side && ds < 0) cues.push({frame: f + 8, name: 'drain', gain: 0.8});
      if (c.now.say) cues.push({frame: f + 4, name: 'bubble'});
      c.now.spend?.slice(0, 4).forEach((_, i) => cues.push({frame: f + 2 + i * 5, name: 'swipe'}));
      if (c.now.cut?.length) cues.push({frame: f + 12, name: 'snip'});
      if (c.now.free) cues.push({frame: f + 6, name: 'ding'}, {frame: f + 6, name: 'impact', gain: 0.5});
      if (c.now.rain) cues.push({frame: f + 2, name: 'cash', gain: 0.7});
    });
  });
  if (outroStart > sec(2)) cues.push({frame: outroStart - sec(1.6), name: 'riser'});
  cues.push({frame: outroStart, name: 'boom'});
  cues.push({frame: outroStart + 6 + 18, name: 'ding', gain: 0.8});
  return {hookF, starts, durs, outroStart, total, states, init, maxOf, cues};
};

export const compareDuration = (s: CompareScript) => buildTimeline(s).total;

/** step index active at frame (-1 = before the first step) */
const stepAt = (tl: Timeline, frame: number) => {
  let k = -1;
  tl.starts.forEach((st, i) => {
    if (frame >= st) k = i;
  });
  return k;
};

/** animated value of a slot (main or side) at frame + the frame of the last change */
const valueAt = (tl: Timeline, si: number, key: 'value' | 'side', frame: number) => {
  const k = stepAt(tl, frame);
  if (k < 0) return {v: tl.init[si][key], changedAt: -100, delta: 0};
  const target = tl.states[si][k][key];
  const prev = k ? tl.states[si][k - 1][key] : tl.init[si][key];
  const delay = key === 'side' ? 8 : 3;
  const start = tl.starts[k] + delay;
  const dur = Math.max(6, Math.min(tl.durs[k] - 6, sec(0.7)));
  const p = prog(frame, start, dur, EASE.out);
  return {v: lerp(prev, target, p), changedAt: prev !== target ? start : -100, delta: target - prev};
};

// =====================================================================================
// Layout
// =====================================================================================

type Geo = {
  x0: number;
  y0: number;
  w: number;
  h: number;
  charX: number;
  charSize: number;
  ground: number;
  facing: 1 | -1;
  mainX: number;
  sideX: number;
  propScale: number;
  counterY: number;
  counterSize: number;
};

const AREA_TOP = 430;
const AREA_BOTTOM = 1640;

const geometry = (layout: CompareScript['layout'], n: number, i: number): Geo => {
  if (layout === 'rows') {
    const laneH = (AREA_BOTTOM - AREA_TOP) / n;
    const y0 = AREA_TOP + i * laneH;
    const ground = y0 + laneH - 54;
    return {
      x0: 0,
      y0,
      w: W,
      h: laneH,
      charX: 150,
      charSize: Math.min(300, laneH * 0.66),
      ground,
      facing: 1,
      mainX: 430,
      sideX: 770,
      propScale: Math.min(1, laneH / 420),
      counterY: ground + 14,
      counterSize: 50,
    };
  }
  const colW = W / n;
  const x0 = i * colW;
  const cx = x0 + colW / 2;
  const outer = n === 2 ? (i === 0 ? -1 : 1) : 0;
  const ground = 1430;
  return {
    x0,
    y0: AREA_TOP,
    w: colW,
    h: AREA_BOTTOM - AREA_TOP,
    charX: cx - outer * 85,
    charSize: n === 2 ? 450 : 330,
    ground,
    facing: n === 2 ? (i === 0 ? 1 : -1) : 1,
    mainX: cx + outer * 110,
    sideX: cx - outer * 175,
    propScale: n === 2 ? 0.92 : 0.7,
    counterY: ground + 52,
    counterSize: n === 2 ? 76 : 58,
  };
};

/** "{90%} of people" -> accent-colored part */
const RichLabel: React.FC<{text: string; accent: string}> = ({text, accent}) => {
  const parts = text.split(/(\{[^}]*\})/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('{') ? (
          <span key={i} style={{color: accent}}>
            {p.slice(1, -1)}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
};

/** height of a prop (to know where its top is) */
const propHeight = (type: PropType, ratio: number, scale: number, layout: CompareScript['layout'], maxBills: number) => {
  switch (type) {
    case 'stack':
      return Math.round(ratio * maxBills) * 13;
    case 'bucket':
      return (layout === 'rows' ? 120 : 160) * scale;
    case 'jar':
      return (layout === 'rows' ? 150 : 180) * scale;
    case 'tree':
      return (130 + ratio * 250) * scale * (layout === 'rows' ? 0.72 : 1);
    case 'cups':
      return Math.min(6, Math.ceil(ratio * 6)) * 50 * scale * (layout === 'rows' ? 0.7 : 0.9);
    case 'ball':
      return 2 * lerp(30, 95, ratio) * scale;
    case 'coins':
      return 60 * scale;
    default:
      return 0;
  }
};

// =====================================================================================
// Component
// =====================================================================================

export const Compare: React.FC<{script: CompareScript; lang: Lang}> = ({script, lang}) => {
  const frame = useCurrentFrame();
  const tl = React.useMemo(() => buildTimeline(script), [script]);
  const n = script.slots.length;
  const k = stepAt(tl, frame);
  const step = k >= 0 ? script.steps[k] : undefined;
  const stepStart = k >= 0 ? tl.starts[k] : 0;
  const stepEnd = k >= 0 ? tl.starts[k] + tl.durs[k] : tl.hookF;
  const fmtDefault = script.format ?? 'money';
  const maxBills = script.layout === 'rows' ? Math.floor(((AREA_BOTTOM - AREA_TOP) / n - 150) / 13) : 52;

  // camera: slow push-in + shake on events
  const shakes = script.steps.map((st, i) => (st.shake || st.banner ? shake(frame, tl.starts[i], 16, st.shake ? 22 : 12) : {x: 0, y: 0, r: 0}));
  const sh = shakes.reduce((a, b) => ({x: a.x + b.x, y: a.y + b.y, r: a.r + b.r}), {x: 0, y: 0, r: 0});
  const zoom = 1 + 0.04 * (frame / tl.total);

  const bg = script.bg ?? (script.layout === 'rows' ? 'night' : 'studio');

  const svgItems: React.ReactNode[] = [];
  const htmlItems: React.ReactNode[] = [];

  script.slots.forEach((slot: SlotDef, si) => {
    const g = geometry(script.layout, n, si);
    const accent = slot.accent ?? ACCENTS[si % ACCENTS.length];
    const st = tl.states[si];
    const cur = k >= 0 ? st[k] : undefined;
    const now = cur?.now ?? {};

    // ---------- character pose timeline
    const keys: PoseKey[] = [{at: -100, pose: st[0]?.pose ?? 'stand', face: st[0]?.face}];
    st.forEach((c, i) => keys.push({at: tl.starts[i] + 2, pose: c.pose, face: c.face}));
    if (frame >= tl.outroStart) {
      // keep last pose
    }
    const {pose, face} = poseAt(frame, keys);

    // ---------- values
    const mv = valueAt(tl, si, 'value', frame);
    const sv = valueAt(tl, si, 'side', frame);
    const mMax = tl.maxOf(slot.main.type);
    const signedOk = slot.negative || slot.main.type === 'ball';
    const mRatio = clamp((signedOk ? Math.abs(mv.v) : Math.max(0, mv.v)) / mMax, 0, 1.2);
    const sRatio = slot.side ? clamp(Math.abs(sv.v) / tl.maxOf(slot.side.type), 0, 1.2) : 0;
    const scale = g.propScale;
    const mainTop = g.ground - propHeight(slot.main.type, mRatio, scale, script.layout, maxBills);
    const sideTop = slot.side ? g.ground - propHeight(slot.side.type, sRatio, scale, script.layout, maxBills) : g.ground;

    // ---------- pipes (income streams) feeding the main container
    if (slot.pipes?.length) {
      const bucketH = (script.layout === 'rows' ? 120 : 160) * scale;
      const landY = g.ground - bucketH;
      const outletY = landY - (script.layout === 'rows' ? 60 : 90);
      const topY = script.layout === 'rows' ? g.y0 + 10 : -30;
      const cutFrames = slot.pipes.map((_, pi) => {
        const idx = st.findIndex((c) => c.now.cut?.includes(pi));
        return idx >= 0 ? tl.starts[idx] + 12 : undefined;
      });
      const gap = script.layout === 'rows' ? 26 : 34;
      const pw = script.layout === 'rows' ? 20 : 26;
      svgItems.push(
        <Pipes
          key={`pipes${si}`}
          x={g.mainX}
          topY={topY}
          outletY={outletY}
          landY={landY}
          frame={frame}
          gap={gap}
          w={pw}
          pipes={slot.pipes.map((p, pi) => ({
            color: p.color ?? ACCENTS[(pi + 2) % ACCENTS.length],
            cutAt: cutFrames[pi],
            startAt: p.from ? tl.starts[p.from] : undefined,
          }))}
        />,
      );
      // scissors + SNIP
      cutFrames.forEach((cf, pi) => {
        if (cf === undefined || frame < cf - 12 || frame > cf + 26) return;
        const px = g.mainX + (pi - (slot.pipes!.length - 1) / 2) * gap;
        const cy = outletY - 120;
        const inT = prog(frame, cf - 12, 10, EASE.out);
        const open = frame < cf ? 1 : 0;
        const out = 1 - prog(frame, cf + 14, 10);
        svgItems.push(<Scissors key={`sc${si}${pi}`} x={px + 60 + (1 - inT) * 300} y={cy} open={open} scale={script.layout === 'rows' ? 0.6 : 0.9} opacity={out} />);
        if (frame >= cf)
          htmlItems.push(
            <Banner key={`snip${si}${pi}`} x={Math.min(W - 120, Math.max(120, px - 20))} y={cy - 80} text="SNIP!" frame={frame} start={cf} end={cf + 26} color="#e9ecf2" size={script.layout === 'rows' ? 44 : 64} rotate={-8} />,
          );
      });
      // pipe labels
      slot.pipes.forEach((p, pi) => {
        const appear = p.from ? tl.starts[p.from] : -100;
        if (frame < appear) return;
        const dead = cutFrames[pi] !== undefined && frame >= cutFrames[pi]!;
        const s = p.from ? prog(frame, appear, 10, EASE.back) : 1;
        const color = p.color ?? ACCENTS[(pi + 2) % ACCENTS.length];
        if (script.layout === 'rows') {
          htmlItems.push(
            <Pill key={`pl${si}${pi}`} x={g.mainX + (slot.pipes!.length * gap) / 2 + 16} y={g.y0 + 70 + pi * 34} text={tx(p.label, lang)} color={color} size={17} anchor="left" dead={dead} scale={s} />,
          );
        } else {
          const px = g.mainX + (pi - (slot.pipes!.length - 1) / 2) * gap;
          htmlItems.push(<Pill key={`pl${si}${pi}`} x={px} y={520 + pi * 62} text={tx(p.label, lang)} color={color} size={24} dead={dead} scale={s} />);
        }
      });
    }

    // ---------- props
    const renderProp = (def: PropDef, x: number, ratio: number, value: number, isMain: boolean) => {
      const key = `${isMain ? 'm' : 's'}${si}`;
      switch (def.type) {
        case 'stack':
          return <BillStack key={key} x={x} y={g.ground} count={ratio * maxBills} w={script.layout === 'rows' ? 100 : 130} seed={si + 1} />;
        case 'bucket':
          return (
            <Bucket
              key={key}
              x={x}
              y={g.ground}
              w={(script.layout === 'rows' ? 140 : 190) * scale}
              h={(script.layout === 'rows' ? 120 : 160) * scale}
              fill={ratio}
            />
          );
        case 'jar':
          return <Jar key={key} x={x} y={g.ground} w={(script.layout === 'rows' ? 110 : 130) * scale} h={(script.layout === 'rows' ? 150 : 180) * scale} fill={ratio} />;
        case 'tree':
          return <MoneyTree key={key} x={x} y={g.ground} growth={ratio} frame={frame} scale={scale * (script.layout === 'rows' ? 0.72 : 1)} />;
        case 'cups':
          return <CupPile key={key} x={x} y={g.ground} count={ratio * 21} scale={scale * (script.layout === 'rows' ? 0.7 : 0.9)} />;
        case 'coins':
          return <CoinPile key={key} x={x} y={g.ground} amount={ratio} seed={si} />;
        case 'ball': {
          const r = lerp(30, 95, Math.min(1, ratio)) * scale;
          const rig = solveRig(pose);
          const ankle = rigToWorld(rig.foot2, g.charX, g.ground, g.charSize, g.facing);
          const freeIdx = st.findIndex((c) => c.now.free);
          return (
            <BallChain
              key={key}
              ax={ankle.x}
              ay={ankle.y - 6}
              bx={x}
              by={g.ground}
              r={r}
              label={lang === 'en' ? '$' : '€'}
              breakAt={freeIdx >= 0 ? tl.starts[freeIdx] + 6 : undefined}
              frame={frame}
            />
          );
        }
        default:
          return null;
      }
    };

    const charEl = (
      <Stickman
        key={`ch${si}`}
        x={g.charX}
        y={g.ground}
        size={g.charSize}
        facing={g.facing}
        pose={pose}
        face={face}
        look={slot.look ?? (si === n - 1 ? 'hero' : 'average')}
        seed={si * 7 + 3}
        holding={cur?.hold ? (r) => <Icon name={cur.hold!} x={r.hand1.x + 8} y={r.hand1.y - 14} scale={0.5} /> : undefined}
      />
    );
    const mainEl = renderProp(slot.main, g.mainX, mRatio, mv.v, true);
    const sideEl = slot.side ? renderProp(slot.side, g.sideX, sRatio, sv.v, false) : null;
    if (slot.main.type === 'ball') svgItems.push(charEl, mainEl, sideEl);
    else svgItems.push(sideEl, mainEl, charEl);

    // ---------- particles: money in / out / transfers
    if (k >= 0 && frame < stepEnd + 10) {
      const t0 = stepStart;
      const prevS = k ? st[k - 1] : {value: tl.init[si].value, side: tl.init[si].side};
      const dMain = (cur?.value ?? 0) - prevS.value;
      const dSide = (cur?.side ?? 0) - prevS.side;
      const transfer = slot.side && dSide > 0 && dMain < 0;
      // bills falling onto a growing stack / tree
      if (!transfer && dMain > 0 && !slot.negative && ['stack', 'tree', 'jar', 'coins'].includes(slot.main.type) && !slot.pipes?.length) {
        for (let b = 0; b < 3; b++) {
          const p = prog(frame, t0 + 2 + b * 4, 12, EASE.in);
          if (p <= 0 || p >= 1) continue;
          svgItems.push(<Bill key={`in${si}${b}`} x={g.mainX + (rand(si, b, k) - 0.5) * 60} y={lerp(mainTop - 320, mainTop - 10, p)} w={70} rot={(rand(b, k) - 0.5) * 80 + p * 90} />);
        }
      }
      // money leaving (no icons): bills fly up and fade
      if (!transfer && dMain < 0 && !slot.negative && !now.spend?.length && ['stack', 'jar', 'tree'].includes(slot.main.type)) {
        for (let b = 0; b < 3; b++) {
          const p = prog(frame, t0 + 2 + b * 4, 16, EASE.out);
          if (p <= 0 || p >= 1) continue;
          const pos = arcPath(p, g.mainX, mainTop, g.mainX + (b - 1) * 120 + 60, mainTop - 260, 80);
          svgItems.push(<Bill key={`out${si}${b}`} x={pos.x} y={pos.y} w={64} rot={p * 200 * (b % 2 ? 1 : -1)} opacity={1 - p} />);
        }
      }
      // transfer main -> side (saving / investing)
      if (transfer) {
        for (let b = 0; b < 4; b++) {
          const p = prog(frame, t0 + 3 + b * 3, 15, EASE.inOut);
          if (p <= 0 || p >= 1) continue;
          const pos = arcPath(p, g.mainX, mainTop - 10, g.sideX, sideTop - 20, 170);
          svgItems.push(<Bill key={`tr${si}${b}`} x={pos.x} y={pos.y} w={62} rot={p * 360} />);
        }
      }
      // side grows on its own
      if (slot.side && dSide > 0 && !transfer) {
        for (let b = 0; b < 3; b++) {
          const p = prog(frame, t0 + 6 + b * 4, 12, EASE.in);
          if (p <= 0 || p >= 1) continue;
          svgItems.push(<Bill key={`sin${si}${b}`} x={g.sideX + (rand(si, b) - 0.5) * 60} y={lerp(sideTop - 300, sideTop, p)} w={60} rot={p * 120} />);
        }
      }
      // spending icons
      now.spend?.forEach((ic, b) => {
        const p = prog(frame, t0 + 2 + b * 5, 22, EASE.out);
        if (p <= 0 || p >= 1) return;
        const dir = b % 2 ? 1 : -1;
        const pos = arcPath(p, g.mainX, mainTop - 20, g.mainX + dir * (140 + b * 40) + 120, mainTop - 230 - b * 30, 120);
        svgItems.push(<Icon key={`ic${si}${b}`} name={ic} x={pos.x} y={pos.y} scale={(script.layout === 'rows' ? 0.75 : 1) * (0.6 + 0.4 * Math.min(1, p * 4))} rot={(p - 0.5) * 40 * dir} opacity={1 - prog(frame, t0 + 2 + b * 5 + 14, 8)} />);
      });
    }
    // rain of bills (any time the flag is on in the current step)
    if (now.rain) {
      for (let b = 0; b < 10; b++) {
        const life = 40;
        const age = (frame - stepStart + b * 7) % life;
        const x = g.x0 + 40 + rand(si, b, 9) * (g.w - 80);
        const y = g.y0 - 40 + (age / life) * (g.ground - g.y0 + 40);
        svgItems.push(<Bill key={`rn${si}${b}`} x={x} y={y} w={56} rot={age * 9 + b * 40} flip={Math.cos(age / 4)} opacity={0.9} />);
      }
    }

    // ---------- HTML overlay: labels, counters, bubbles
    const fmt = slot.main.format ?? fmtDefault;
    const valueColor = slot.main.color ?? (slot.negative ? C.red : mv.v <= 0.5 ? C.red : C.green);
    if (script.layout === 'rows') {
      htmlItems.push(
        <Label key={`lab${si}`} x={44} y={g.y0 + 52} size={58} font={FONT.serif} anchor="left" color={C.text} shadow>
          <RichLabel text={tx(slot.label, lang)} accent={accent} />
        </Label>,
      );
    } else {
      htmlItems.push(
        <Label key={`lab${si}`} x={g.x0 + g.w / 2} y={g.ground + 136} size={40} font={FONT.ui} weight={900} color={accent} shadow uppercase letterSpacing={1} maxWidth={g.w - 40}>
          <RichLabel text={tx(slot.label, lang)} accent={C.text} />
        </Label>,
      );
    }
    if (fmt !== 'hidden') {
      const onBucket = slot.main.type === 'bucket';
      const cy = onBucket ? g.ground - (script.layout === 'rows' ? 50 : 70) * scale : g.counterY;
      const text = formatValue(mv.v, lang, fmt);
      const cx = script.layout === 'columns' && !onBucket ? g.x0 + g.w / 2 : g.mainX;
      const room = script.layout === 'columns' ? (onBucket ? 260 : g.w - 60) : 300;
      htmlItems.push(
        <Counter
          key={`ct${si}`}
          x={cx}
          y={cy}
          text={text}
          color={valueColor}
          size={Math.min(onBucket ? g.counterSize * 0.85 : g.counterSize, room / (text.length * 0.56))}
          changedAt={mv.changedAt}
          frame={frame}
        />,
      );
    }
    const tag = cur?.tag ?? slot.main.tag;
    if (tag) {
      htmlItems.push(<Pill key={`tg${si}`} x={g.mainX} y={Math.max(g.y0 + 40, mainTop - 36)} text={tx(tag, lang)} color={slot.main.tagColor ?? accent} size={script.layout === 'rows' ? 20 : 26} />);
    }
    if (slot.side) {
      const sfmt = slot.side.format ?? 'hidden';
      const stag = cur?.sideTag ?? slot.side.tag;
      if (sfmt !== 'hidden') {
        htmlItems.push(
          <Counter key={`sct${si}`} x={g.sideX} y={g.counterY} text={formatValue(sv.v, lang, sfmt)} color={C.green} size={g.counterSize * 0.9} changedAt={sv.changedAt} frame={frame} />,
        );
      }
      if (stag) {
        const y = sfmt !== 'hidden' ? Math.max(g.y0 + 40, sideTop - 36) : g.counterY;
        htmlItems.push(
          sfmt !== 'hidden' ? (
            <Pill key={`stg${si}`} x={g.sideX} y={y} text={tx(stag, lang)} color={slot.side.tagColor ?? accent} size={20} />
          ) : (
            <Label key={`stg${si}`} x={g.sideX} y={y} size={30} font={FONT.ui} weight={900} color={slot.side.tagColor ?? C.gold} uppercase letterSpacing={1} shadow>
              {tx(stag, lang)}
            </Label>
          ),
        );
      }
    }
    if (now.say && k >= 0) {
      const ht = headTop(g.charX, g.ground, g.charSize, pose, g.facing);
      htmlItems.push(
        <Bubble
          key={`bb${si}`}
          x={ht.x + g.facing * 10}
          y={ht.y - 6}
          text={tx(now.say, lang)}
          frame={frame}
          start={stepStart + 4}
          end={stepEnd - 1}
          side={g.facing}
          size={script.layout === 'rows' ? 36 : 46}
          minX={script.layout === 'columns' ? g.x0 + 14 : 16}
          maxX={script.layout === 'columns' ? g.x0 + g.w - 14 : W - 16}
        />,
      );
    }
    if (cur?.dim) {
      const d = prog(frame, tl.starts[st.findIndex((c) => c.dim)] ?? 0, 10) * 0.55;
      htmlItems.push(<div key={`dim${si}`} style={{position: 'absolute', left: g.x0, top: g.y0, width: g.w, height: g.h, background: '#000', opacity: d}} />);
    }
  });

  // header label
  const label = step ? tx(step.label, lang) : '';
  const progress = k < 0 ? 0 : clamp((frame - tl.hookF) / (tl.outroStart - tl.hookF));

  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          transform: `translate(${sh.x}px, ${sh.y}px) rotate(${sh.r}deg) scale(${zoom})`,
          transformOrigin: '50% 60%',
        }}
      >
        <Background name={bg} frame={frame} floorY={script.layout === 'columns' ? 1430 : 1650} />
        {script.layout === 'rows' &&
          script.slots.map((sl, si) => {
            const g = geometry('rows', n, si);
            return <LanePanel key={si} y={g.y0} h={g.h} tint={sl.tint ?? '#1b1d28'} accent={sl.accent ?? ACCENTS[si % ACCENTS.length]} />;
          })}
        {script.layout === 'columns' && n === 2 && (
          <div style={{position: 'absolute', left: W / 2 - 2, top: AREA_TOP + 80, width: 4, height: 1000, background: 'linear-gradient(180deg, transparent, #ffffff22, transparent)'}} />
        )}
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          {svgItems}
        </svg>
        <AbsoluteFill>{htmlItems}</AbsoluteFill>
        {step?.banner && (
          <Banner x={W / 2} y={AREA_TOP + 330} text={tx(step.banner, lang)} frame={frame} start={stepStart} end={stepEnd} color={step.bannerColor ?? C.red} size={120} />
        )}
      </AbsoluteFill>
      {/* vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(120% 80% at 50% 50%, transparent 55%, #000a 100%)', pointerEvents: 'none'}} />
      <Header
        frame={frame}
        title={tx(script.title, lang) || undefined}
        titleIn={tl.hookF - 4}
        label={frame >= tl.hookF ? label : ''}
        labelChangedAt={stepStart}
        labelColor={step?.labelColor ?? C.text}
        progress={progress}
        showProgress={frame >= tl.hookF}
      />
      {script.disclaimer && frame >= tl.hookF && (
        <Label x={W / 2} y={1660} size={24} font={FONT.ui} weight={800} color={C.muted} shadow={false} opacity={0.75} maxWidth={900}>
          {tx(script.disclaimer, lang)}
        </Label>
      )}
      {frame < tl.hookF && <AbsoluteFill style={{background: '#000', opacity: 0.6 * (1 - prog(frame, tl.hookF - 8, 8))}} />}
      <Hook frame={frame} end={tl.hookF} words={script.hook.words.map((w) => ({...w, text: tx(w.text, lang)}))} />
      <Outro
        frame={frame}
        start={tl.outroStart}
        lines={script.outro.lines.map((l) => ({...l, text: tx(l.text, lang)}))}
        cta={tx(script.outro.cta, lang) || undefined}
        ctaSub={tx(script.outro.ctaSub, lang) || undefined}
      />
      <MusicTrack name={script.music ?? 'tension'} duration={tl.total} duckFrom={tl.outroStart} />
      <SfxTrack cues={tl.cues} />
    </AbsoluteFill>
  );
};
