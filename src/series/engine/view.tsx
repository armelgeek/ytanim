import React from 'react';
import {AbsoluteFill, getInputProps, useCurrentFrame} from 'remotion';
import {MusicTrack, SfxTrack} from '../../components/AudioTrack';
import {Notification} from '../../components/Hud';
import {CutFlash, Odometer} from '../../components/md/Motion';
import {RIG_HEIGHT} from '../../components/Stickman';
import {ensureFonts} from '../../lib/fonts';
import {formatValue, Lang, tx} from '../../lib/i18n';
import {EASE, kick, pop, prog, shake} from '../../lib/timing';
import {C, FONT} from '../../theme';
import type {Episode} from '../../episodes/types';
import {Actor, actorState} from '../Actor';
import {CAST, CastMember, CHANNEL, SERIES_TITLE} from '../cast';
import {
  BigLabel,
  BillBurst,
  BoughtItem,
  BudgetJar,
  Calendar,
  Camera,
  Caption,
  CoinRain,
  DeltaFly,
  DiaryNote,
  LeakChip,
  nbsp,
  PriceTag,
  Pt,
  QuestionMarks,
  Receipt,
  RingArc,
  SeriesBadge,
  SoloBackdrop,
  SpeechBubble,
  textWidth,
  Stamp,
  strokeText,
  TitleCard,
  VHSRewind,
  World,
} from '../fx';
import {LivingRoom} from '../LivingRoom';
import {balanceAt, Wallet} from '../Wallet';
import {allTexts, buildCues, captionEnd, ctaRoles, GROUND, hookCast, hookRoles, hookSlot, isTrio, itemSide, makePlan, Plan, PlannedScene, quickUntil, Role, ROOM, sceneRoles, slotOf, soloX, SPREE_TAG_FRAMES, T, WHO} from './build';
import {SET_FRONT, SetName, SetView} from '../Sets';
import {CoverOverlay} from './Cover';
import {Icon} from '../../components/props/Icons';
import type {Item, Prop, SeriesSpec, Who} from './types';

ensureFonts();

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const money = (v: number, lang: Lang, signed = false) => formatValue(v, lang, 'money', signed);
const sym = (lang: Lang) => (lang === 'en' ? '$' : '€');

// ------------------------------------------------------------------ shared bits
const Cast: React.FC<{roles: Role[]; f: number}> = ({roles, f}) => (
  <World>{roles.map((ro, i) => ((ro.from !== undefined && f < ro.from) || (ro.to !== undefined && f > ro.to) ? null : <Actor key={i} a={ro.a} frame={f} />))}</World>
);

const Speech: React.FC<{roles: Role[]; f: number; lang: Lang}> = ({roles, f, lang}) => {
  // lay every line out once, then lift a bubble that would overlap one already on screen
  const all = roles.flatMap((ro, i) =>
    ro.lines.map((l, j) => {
      const s0 = actorState(ro.a, T(l.from));
      const R = (46 * ro.a.size) / RIG_HEIGHT;
      const x = s0.head.x + s0.facing * R * 0.3;
      const text = tx(l.text, lang);
      const size = Math.min(52, Math.floor((900 - 60) / (text.length * 0.52)));
      const side: 1 | -1 = l.side ?? (x > 600 ? -1 : 1);
      const w = textWidth(text, size) + 58;
      const left = Math.max(40, Math.min(940 - w, side === 1 ? x - 46 : x - w + 46));
      return {key: `${i}-${j}`, x, y: ro.a.y - ro.a.size - 8, text, size, side, a: T(l.from), b: T(l.to), left, right: left + w};
    }),
  );
  all.sort((p, q) => p.a - q.a);
  for (let k = 0; k < all.length; k++)
    for (let m = 0; m < k; m++) {
      const p = all[m];
      const q = all[k];
      if (q.a <= p.b && q.left < p.right + 12 && p.left < q.right + 12 && Math.abs(q.y - p.y) < 100) {
        // a short overlap: the previous bubble simply ends; a real dialogue overlap: stack the new one above
        if (p.b - q.a <= 14) p.b = q.a - 1;
        else q.y = p.y - 112;
      }
    }
  return (
    <>
      {all.map((l) => (f < l.a || f > l.b ? null : <SpeechBubble key={l.key} x={l.x} y={l.y} text={l.text} frame={f} start={l.a} end={l.b} side={l.side} size={l.size} />))}
    </>
  );
};

const WalletOf: React.FC<{plan: Plan; f: number; lang: Lang; who: Who; x: number; y: number; scale: number; appearAt: number; fixed?: number}> = ({plan, f, lang, who, x, y, scale, appearAt, fixed}) => {
  const b = fixed !== undefined ? {v: fixed, lastAt: appearAt, lastDelta: 0} : balanceAt(plan.wallet[who], f);
  return <Wallet frame={f} cast={CAST[who]} x={x} y={y} value={b.v} text={formatValue(Math.round(b.v), lang)} changedAt={b.lastAt} lastDelta={b.lastDelta} appearAt={appearAt} scale={scale} />;
};

const dayLabel = L('DAY', 'JOUR', 'DÍA');

/** big objects standing in the scene (behind the characters, or in front with `front`); beats are relative to the scene start */
const PropsLayer: React.FC<{props?: Prop[]; f: number; F: (b: number) => number; front?: boolean; lang: Lang}> = ({props, f, F, front = false, lang}) => {
  const list = (props ?? []).filter((p) => !!p.front === front);
  if (!list.length) return null;
  const vis = (p: Prop) => {
    const from = p.from === undefined ? F(0) : F(p.from);
    return f >= from && (p.until === undefined || f < F(p.until));
  };
  const sizeOf = (p: Prop) => p.scale ?? 3;
  const yOf = (p: Prop) => p.y ?? GROUND - 34 * sizeOf(p);
  return (
    <>
      <World>
        {list.map((p, i) => {
          if (!vis(p)) return null;
          const sc = sizeOf(p) * (p.from === undefined ? 1 : Math.min(1, pop(f, F(p.from), 260, 14)));
          return (
            <g key={i} transform={`translate(${p.x} ${yOf(p)}) scale(${p.flip ? -1 : 1} 1)`}>
              <Icon name={p.icon} x={0} y={0} scale={sc} rot={p.rot ?? 0} />
            </g>
          );
        })}
      </World>
      {list.map((p, i) =>
        p.tag && vis(p) ? (
          <PriceTag key={`t${i}`} frame={f} at={(p.from === undefined ? F(0) : F(p.from)) + 6} until={p.until === undefined ? 1e9 : F(p.until)} x={p.x} y={yOf(p) - 60 * sizeOf(p) - 40} label={tx(p.tag.label, lang)} price={money(p.tag.price, lang)} color={p.tag.color ?? C.gold} size={1.1} />
        ) : null,
      )}
    </>
  );
};

// ------------------------------------------------------------------ HOOK (any place, any cast, optional rewind)
const HookView: React.FC<{plan: Plan; f: number; lang: Lang}> = ({plan, f, lang}) => {
  const {hook} = plan.spec;
  const rw = hook.rewind ? T(plan.hook[1] - 0.45) : 1e9;
  const lf = f < rw ? f : Math.max(0, rw - (f - rw) * 4);
  const roles = hookRoles(plan);
  const cast = hookCast(plan);
  const tags = hook.tags;
  const style = hook.style ?? (tags ? 'tags' : 'wallets');
  const order = [...cast].sort((a, b) => (tags ? tags[b].amount - tags[a].amount : plan.final[a] - plan.final[b]));
  const trio = cast.length >= 3;
  let z = 1 + 0.05 * prog(lf, 0, T(plan.hook[1]), EASE.inOut);
  if (style !== 'cold') order.forEach((_, k) => (z *= kick(lf, T(0.3 + k * 0.3), k === order.length - 1 ? 0.04 : 0.025, 12)));
  const jit = f >= rw ? {x: Math.sin(f * 2.3) * 14, r: Math.sin(f * 1.7) * 0.5} : {x: 0, r: 0};
  const set = hook.set ?? 'roomNight';
  const pos = (w: Who) => (trio ? {x: ROOM.x[w], y: ROOM.walletY[w]} : cast.length === 2 ? {x: hookSlot(cast, w).x, y: 420} : {x: 600, y: 390});
  const lineY = trio ? 570 : 470;
  return (
    <>
      <Camera cam={{z, x: jit.x, r: jit.r, oy: 1150}}>
        {set === 'room' || set === 'roomNight' ? (
          <LivingRoom night={set === 'roomNight'} frame={lf} />
        ) : set === 'stage' ? (
          <SoloBackdrop frame={lf} cast={CAST[cast[0]]} pattern="rays" groundY={GROUND} />
        ) : (
          <SetView name={set} frame={lf} night={hook.night} spot={cast.length === 1 ? CAST[cast[0]].color : undefined} />
        )}
        <PropsLayer props={hook.props} f={lf} F={T} lang={lang} />
        <Cast roles={roles} f={lf} />
        <PropsLayer props={hook.props} f={lf} F={T} lang={lang} front />
        {SET_FRONT[set as SetName] && <World>{React.createElement(SET_FRONT[set as SetName]!, {frame: lf, who: cast.map((w) => ({x: hookSlot(cast, w).x, color: CAST[w].color}))})}</World>}
        {style === 'tags' &&
          tags &&
          order.map((w, k) => (
            <PriceTag key={w} frame={lf} at={T(0.3 + k * 0.3)} until={T(plan.hook[1]) + 10} x={pos(w).x} y={pos(w).y - 110} label={tx(tags[w].label, lang)} price={money(-tags[w].amount, lang)} color={k === order.length - 1 && order.length > 1 ? C.green : C.red} size={1.25} />
          ))}
        {style === 'wallets' && order.map((w, k) => <WalletOf key={w} plan={plan} f={lf} lang={lang} who={w} fixed={plan.final[w]} x={pos(w).x} y={pos(w).y} scale={trio ? 1.1 : 1.2} appearAt={T(0.3 + k * 0.3)} />)}
      </Camera>
      <BigLabel frame={lf} at={T(0.05)} text={tx(hook.line ?? L('SAME SALARY.', 'MÊME SALAIRE.', 'MISMO SUELDO.'), lang)} y={lineY} size={112} />
      <BigLabel frame={lf} at={T(0.5)} text={tx(hook.label, lang)} y={lineY + 120} size={64} color={C.gold} />
      <Caption frame={lf} from={T(1.0)} to={Math.min(rw + 8, T(plan.hook[1]))} text={tx(hook.question, lang)} />
      {hook.rewind && <VHSRewind frame={f} at={rw} dur={T(plan.hook[1]) - rw} label={tx(hook.rewind, lang)} />}
    </>
  );
};

const TitleView: React.FC<{plan: Plan; f: number; lang: Lang}> = ({plan, f, lang}) => (
  <>
    <AbsoluteFill style={{background: '#0d0f1a'}} />
    <TitleCard
      frame={f}
      at={T(plan.title[0])}
      until={T(plan.title[1]) + 1}
      title={tx(SERIES_TITLE, lang)}
      episode={`${tx(L('EPISODE', 'ÉPISODE', 'EPISODIO'), lang)} ${plan.spec.n}`}
      subtitle={tx(plan.spec.title, lang)}
      cast={[CAST.jo, CAST.max, CAST.sam]}
    />
  </>
);

// ------------------------------------------------------------------ widgets
const JAR_Y = 585;
const jarXs = (n: number) => (n === 3 ? [250, 515, 780] : n === 2 ? [330, 700] : [540]);

const JarLabel: React.FC<{f: number; at: number; x: number; name: string; amount: string; color: string; glow?: number}> = ({f, at, x, name, amount, color, glow = 0}) => {
  if (f < at) return null;
  const s = Math.min(1, pop(f, at + 3, 280, 14));
  return (
    <div style={{position: 'absolute', left: x, top: JAR_Y + 12, transform: `translateX(-50%) scale(${s})`, transformOrigin: '50% 0', display: 'flex', flexDirection: 'column', alignItems: 'center', whiteSpace: 'nowrap', background: 'rgba(12,14,22,0.78)', borderRadius: 16, padding: '4px 14px 2px', border: `3px solid ${color}`}}>
      <div style={{fontFamily: FONT.ui, fontWeight: 900, fontSize: 26, color, letterSpacing: 1, textShadow: '0 2px 6px #000'}}>{name}</div>
      <div style={{fontFamily: FONT.display, fontSize: 48, lineHeight: 1.05, color: '#fff', ...strokeText(8), filter: glow ? `drop-shadow(0 0 ${12 * glow}px ${color})` : undefined}}>{amount}</div>
    </div>
  );
};

const RingLabel: React.FC<{f: number; at: number; x: number; y: number; pct: string; name: string; amount: string; color: string}> = ({f, at, x, y, pct, name, amount, color}) => {
  if (f < at) return null;
  const s = Math.min(1.08, pop(f, at, 300, 13));
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, display: 'flex', flexDirection: 'column', alignItems: 'center', whiteSpace: 'nowrap', lineHeight: 1}}>
      <div style={{fontFamily: FONT.display, fontSize: 84, color, ...strokeText(11), textShadow: `0 6px 0 ${C.ink}`}}>{pct}</div>
      <div style={{fontFamily: FONT.display, fontSize: 42, color: '#fff', marginTop: 4, ...strokeText(8)}}>{name}</div>
      <div style={{fontFamily: FONT.display, fontSize: 46, color: C.gold, marginTop: 4, ...strokeText(8)}}>{amount}</div>
    </div>
  );
};

const EqCard: React.FC<{f: number; at: number; until: number; y: number; who: CastMember; text: string; result: string; good: boolean; fromLeft: boolean}> = ({f, at, until, y, who, text, result, good, fromLeft}) => {
  if (f < at || f > until) return null;
  const s = Math.min(1, pop(f, at, 280, 15));
  const out = 1 - prog(f, until - 6, 6, EASE.in);
  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        width: 860,
        top: y,
        transform: `translateX(${(1 - s) * (fromLeft ? -300 : 300)}px)`,
        opacity: Math.min(1, s * 1.5) * out,
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        background: 'rgba(10,12,20,0.88)',
        border: `5px solid ${who.color}`,
        borderRadius: 26,
        padding: '14px 20px',
        boxShadow: '0 14px 30px #0009',
      }}
    >
      <div style={{fontFamily: FONT.display, fontSize: 44, color: C.ink, background: who.color, borderRadius: 14, padding: '4px 14px', border: `4px solid ${C.ink}`}}>{who.name.toUpperCase()}</div>
      <div style={{flex: 1, fontFamily: FONT.ui, fontWeight: 900, fontSize: 38, lineHeight: 1.18, color: '#fff', whiteSpace: 'pre-line'}}>{nbsp(text).replace(', ', ',\n')}</div>
      <div style={{fontFamily: FONT.display, fontSize: 60, color: good ? C.green : C.red, whiteSpace: 'nowrap', ...strokeText(8)}}>{result}</div>
    </div>
  );
};

const SPREE_PILE: Record<'R' | 'L', Pt[]> = {
  R: [
    {x: 770, y: 1395},
    {x: 866, y: 1405},
    {x: 818, y: 1330},
    {x: 712, y: 1410},
  ],
  L: [
    {x: 310, y: 1395},
    {x: 214, y: 1405},
    {x: 262, y: 1330},
    {x: 368, y: 1410},
  ],
};

// ------------------------------------------------------------------ a story scene (room / stage)
const SceneView: React.FC<{plan: Plan; p: PlannedScene; f: number; lang: Lang}> = ({plan, p, f, lang}) => {
  const {sc} = p;
  const B = plan.beat;
  const F = (b: number) => T(p.from + b * B);
  const end = F(sc.beats);
  const freezeF = sc.freeze ? F(sc.freeze.at) : Infinity;
  const fz = Math.min(f, freezeF);
  const frozen = f >= freezeF;
  const roles = sceneRoles(plan, p, fz);
  const isRoom = isTrio(sc);
  const solo = !isRoom && sc.cast.length === 1;
  const isLocation = sc.set !== 'room' && sc.set !== 'roomNight' && sc.set !== 'stage';
  const payer = sc.cast[0];
  const items = sc.items ?? [];
  const style = sc.itemStyle ?? 'spree';
  const wx = solo ? (soloX(sc) === 540 ? 600 : soloX(sc)) : 600;
  const wallet: Pt = {x: wx, y: 390};
  const guestRole = roles.find((r) => r.who === 'guest');
  const guestChest: Pt = {x: 960, y: GROUND - 360};

  // ---- camera: slow push + kicks on every money hit
  let z = 1 + 0.04 * prog(fz, F(0), end, EASE.inOut);
  let sh = {x: 0, y: 0, r: 0};
  const addShake = (s: {x: number; y: number; r: number}) => (sh = {x: sh.x + s.x, y: sh.y + s.y, r: sh.r + s.r});
  for (const it of items) z *= kick(fz, F(it.at) + 9, 0.02, 10);
  for (const e of sc.events ?? []) {
    if (e.money) z *= kick(fz, F(e.at), 0.025, 10);
    if (e.sting) {
      z *= kick(fz, F(e.at), 0.08, 16);
      addShake(shake(fz, F(e.at), 14, 12));
    }
    if (e.who === 'guest' && e.say) {
      z *= kick(fz, F(e.at), 0.06, 16);
      addShake(shake(fz, F(e.at), 14, 12));
    }
  }
  for (const st of sc.stamps ?? []) {
    z *= kick(fz, F(st.at), 0.06, 16);
    if (st.shake) addShake(shake(fz, F(st.at), 16, 16));
  }
  for (const tr of sc.transfers ?? []) z *= kick(fz, F(tr.at) + 9, 0.04, 12);
  if (sc.reveal) z *= kick(fz, F(sc.reveal.at), 0.05, 14);

  // ---- jars
  const jx = jarXs(sc.jars?.length ?? 0);
  const jarValue = (j: number) => {
    const jar = sc.jars![j];
    const spent = items.filter((it) => it.jar === j).reduce((a, it) => a + it.price * prog(fz, F(it.at) + 6, 10), 0);
    const added = (sc.transfers ?? []).filter((t) => t.jar === j).reduce((a, t) => a + t.amount * prog(fz, F(t.at) + 3, 14), 0);
    return jar.start - spent + added;
  };
  const glowOn = sc.endDay && fz >= F(sc.endDay.at) ? 0.6 + 0.4 * Math.sin((fz - F(sc.endDay.at)) / 6) : 0;

  // ---- item positions
  const side = (_it: Item, k: number): 1 | -1 => itemSide(sc, k);
  const posOf = (it: Item, k: number): Pt => {
    const s = side(it, k);
    return style === 'quick' ? {x: s === 1 ? 830 : 240, y: 1040} : {x: s === 1 ? 830 : 240, y: 900};
  };
  const pileOf = (k: number): Pt => {
    const s = side(items[k], k);
    const n = items.slice(0, k).filter((x, i) => side(x, i) === s).length;
    return SPREE_PILE[s === 1 ? 'R' : 'L'][n % 4];
  };
  // a quick item (and its tag) stays until the next item on the same side, but never more than 3 beats
  const nextSameSide = (k: number) => quickUntil(plan, p, k);
  const spree = style === 'spree' ? items.map((it, k) => ({it, k, at: F(it.at), pileAt: F(it.at) + 26})) : [];
  const spreeItem = (s: (typeof spree)[number]) => <BoughtItem key={s.k} frame={fz} at={s.at} icon={s.it.icon} pos={posOf(s.it, s.k)} pile={pileOf(s.k)} pileAt={s.pileAt} />;

  // ---- ring
  const ring = sc.ring;
  const RC = {cx: 540, cy: 1000, r: 260, w: 60};
  let a0 = 180;
  const arcs = (ring?.segments ?? []).map((s) => {
    const a = {s, a0, a1: a0 + s.pct * 3.6};
    a0 = a.a1;
    return a;
  });

  const days =
    sc.day !== undefined
      ? [
          {at: F(0), n: sc.day},
          ...items.filter((it) => it.day !== undefined).map((it) => ({at: F(it.at) - 4, n: it.day!})),
          ...(sc.transfers ?? []).filter((t) => t.day !== undefined).map((t) => ({at: F(t.at) - 4, n: t.day!})),
          ...(sc.events ?? []).filter((e) => e.day !== undefined).map((e) => ({at: F(e.at) - 2, n: e.day!})),
          ...(sc.endDay ? [{at: F(sc.endDay.at), n: sc.endDay.n}] : []),
        ]
      : null;
  const showWallets = sc.wallets !== false;
  const walletAt = F(typeof sc.wallets === 'number' ? sc.wallets : 0);

  return (
    <>
      <Camera cam={{z, x: sh.x, y: sh.y, r: sh.r, oy: isRoom ? 1150 : 1100}} style={frozen ? {filter: 'grayscale(0.85) contrast(1.1)'} : undefined}>
        {isLocation ? (
          <SetView name={sc.set as SetName} frame={fz} night={sc.night} spot={solo ? CAST[payer].color : undefined} />
        ) : sc.set === 'room' || sc.set === 'roomNight' ? (
          <LivingRoom night={sc.set === 'roomNight'} frame={fz} />
        ) : (
          <SoloBackdrop frame={fz} cast={CAST[sc.color ?? payer]} split={sc.split ? CAST[sc.split] : undefined} pattern={sc.pattern ?? (style === 'leak' ? 'grid' : sc.jars || ring ? 'rings' : 'rays')} groundY={GROUND} />
        )}
        {ring && (
          <World>
            <circle cx={RC.cx} cy={RC.cy} r={RC.r} fill="none" stroke="#ffffff14" strokeWidth={RC.w} />
            {arcs.map((a, i) => (
              <RingArc key={i} cx={RC.cx} cy={RC.cy} r={RC.r} w={RC.w} a0={a.a0} a1={a.a1} p={prog(fz, F(a.s.at), 18, EASE.inOut)} color={a.s.color} />
            ))}
          </World>
        )}
        {sc.jars && (
          <World>
            {sc.jars.map((jar, j) => (
              <BudgetJar key={j} frame={fz} at={F(0.6 + j * 0.5)} x={jx[j]} y={JAR_Y} fill={jarValue(j) / jar.budget} color={jar.color} glow={(sc.transfers ?? []).some((t) => t.jar === j) ? glowOn : 0} />
            ))}
          </World>
        )}
        {spree.length > 0 && <World>{spree.filter((s) => fz >= s.pileAt + 12).map(spreeItem)}</World>}
        {style === 'leak' && (
          <>
            <World>
              {items.map((it, k) => (
                <BillBurst key={k} frame={fz} at={F(it.at) - 12} from={{x: wallet.x - 20, y: wallet.y - 10}} to={{x: 500, y: 1010 + (k % 3) * 90}} n={1} dur={12} arc={30} sym={sym(lang)} seed={k + 40} w={70} />
              ))}
            </World>
            {items.map((it, k) => (
              <LeakChip key={k} frame={fz} at={F(it.at)} icon={it.icon} label={tx(it.label, lang)} price={money(-it.price, lang)} from={{x: 500, y: 1010 + (k % 3) * 90}} to={{x: 200, y: 860 + (k % 3) * 150}} />
            ))}
          </>
        )}
        <PropsLayer props={sc.props} f={fz} F={F} lang={lang} />
        <Cast roles={roles} f={fz} />
        <PropsLayer props={sc.props} f={fz} F={F} lang={lang} front />
        {isLocation && SET_FRONT[sc.set as SetName] && (
          <World>
            {React.createElement(SET_FRONT[sc.set as SetName]!, {frame: fz, who: sc.cast.map((w) => ({x: slotOf(sc, w).x, color: CAST[w].color}))})}
          </World>
        )}
        <World>
          {spree.filter((s) => fz < s.pileAt + 12).map(spreeItem)}
          {spree.map((s) => (
            <BillBurst key={`b${s.k}`} frame={fz} at={s.at + 2} from={{x: wallet.x, y: wallet.y - 30}} to={posOf(s.it, s.k)} n={3} dur={12} arc={90} sym={sym(lang)} seed={s.k + 10} />
          ))}
          {style === 'quick' &&
            items.map((it, k) => (
              <React.Fragment key={`q${k}`}>
                <BoughtItem frame={fz} at={F(it.at)} icon={it.icon} pos={posOf(it, k)} pileAt={nextSameSide(k)} scale={1.35} />
                <BillBurst frame={fz} at={F(it.at) + 2} from={sc.jars && it.jar !== undefined ? {x: jx[it.jar], y: JAR_Y - 120} : {x: wallet.x, y: wallet.y - 30}} to={posOf(it, k)} n={2} dur={12} arc={60} sym={sym(lang)} seed={k + 50} w={70} />
              </React.Fragment>
            ))}
          {(sc.transfers ?? []).map((tr, k) => (
            <BillBurst key={`t${k}`} frame={fz} at={F(tr.at)} from={{x: wallet.x, y: wallet.y - 20}} to={{x: jx[tr.jar], y: JAR_Y - 110}} n={4} dur={12} gap={2} arc={70} sym={sym(lang)} seed={77 + k} />
          ))}
          {isRoom &&
            (sc.events ?? [])
              .filter((e) => e.money && e.money < 0 && e.who !== 'guest')
              .map((e, k) => <BillBurst key={`r${k}`} frame={fz} at={F(e.at) - 2} from={{x: ROOM.x[e.who as Who], y: ROOM.walletY[e.who as Who] - 30}} to={guestRole ? guestChest : {x: ROOM.x[e.who as Who], y: -100}} n={4} dur={14} arc={140} sym={sym(lang)} seed={k + 90} />)}
          {sc.reveal && <CoinRain frame={fz} from={F(sc.reveal.at) + 6} to={F(sc.reveal.at) + 45} x0={120} x1={930} n={24} />}
        </World>
        {spree.map((s) => (
          <PriceTag key={`p${s.k}`} frame={fz} at={s.at} until={s.at + SPREE_TAG_FRAMES} x={side(s.it, s.k) === 1 ? 790 : 240} y={975} label={tx(s.it.label, lang)} price={money(-s.it.price, lang)} />
        ))}
        {style === 'quick' &&
          items.map((it, k) => <PriceTag key={`qp${k}`} frame={fz} at={F(it.at)} until={nextSameSide(k)} x={side(it, k) === 1 ? 790 : 240} y={1110} label={tx(it.label, lang)} price={money(-it.price, lang)} />)}
        {sc.jars?.map((jar, j) => (
          <JarLabel key={j} f={fz} at={F(0.6 + j * 0.5)} x={jx[j]} name={tx(jar.label, lang)} amount={money(Math.round(jarValue(j)), lang)} color={jar.color} glow={(sc.transfers ?? []).some((t) => t.jar === j) ? glowOn : 0} />
        ))}
        {arcs.map((a, i) => {
          const mid = ((a.a0 + a.a1) / 2) * (Math.PI / 180);
          let x = RC.cx + (RC.r + 150) * Math.cos(mid);
          let y = RC.cy + (RC.r + 150) * Math.sin(mid);
          if (Math.sin(mid) > 0.3) y += 70;
          x = Math.max(160, Math.min(820, x));
          if (Math.sin(mid) < -0.9) y = Math.min(y, RC.cy - RC.r - 120);
          return <RingLabel key={i} f={fz} at={F(a.s.at) + 12} x={x} y={y} pct={`${a.s.pct} %`.replace(' %', lang === 'en' ? '%' : ' %')} name={tx(a.s.label, lang)} amount={money(a.s.amount, lang)} color={a.s.color} />;
        })}
        {isRoom &&
          showWallets &&
          WHO.map((w) => <WalletOf key={w} plan={plan} f={fz} lang={lang} who={w} x={ROOM.x[w]} y={ROOM.walletY[w]} scale={1} appearAt={walletAt} />)}
        {isRoom &&
          (sc.events ?? [])
            .filter((e) => e.money && e.who !== 'guest')
            .map((e, k) => {
              const w = e.who as Who;
              const pos = e.money! > 0;
              return pos ? (
                <DeltaFly key={k} frame={fz} at={F(e.at) - 16} text={money(e.money!, lang, true)} color={C.green} from={{x: ROOM.x[w] + 40, y: GROUND - 330}} to={{x: ROOM.x[w], y: ROOM.walletY[w] - 40}} hold={5} dur={11} size={58} arc={30} />
              ) : (
                <DeltaFly key={k} frame={fz} at={F(e.at)} text={money(e.money!, lang)} color={C.red} from={{x: ROOM.x[w], y: ROOM.walletY[w] + 50}} to={guestRole ? guestChest : {x: ROOM.x[w], y: ROOM.walletY[w] - 160}} hold={8} dur={14} size={54} arc={80} />
              );
            })}
        <Speech roles={roles} f={fz} lang={lang} />
      </Camera>

      {/* ---- screen-space HUD */}
      {solo && showWallets && <WalletOf plan={plan} f={fz} lang={lang} who={payer} x={wallet.x} y={sc.jars ? 380 : 390} scale={sc.jars ? 1.15 : 1.2} appearAt={walletAt} />}
      {!isRoom && !solo && typeof sc.wallets === 'number' && sc.cast.map((w) => <WalletOf key={w} plan={plan} f={fz} lang={lang} who={w} x={slotOf(sc, w).x} y={420} scale={1} appearAt={walletAt} />)}
      {days && <Calendar frame={fz} appearAt={F(0)} label={tx(sc.dayLabel ?? dayLabel, lang)} days={days} />}
      {sc.label && <BigLabel frame={fz} at={F(0) + 3} until={Math.min(end, freezeF, sc.labelUntil !== undefined ? F(sc.labelUntil) : Infinity)} text={tx(sc.label, lang)} y={570} size={84} color={sc.labelColor ?? '#fff'} />}
      {sc.title && <BigLabel frame={fz} at={F(0) + 4} text={tx(sc.title, lang)} y={250} size={92} />}
      {sc.subtitle && <BigLabel frame={fz} at={F(0) + 14} until={sc.reveal ? F(sc.reveal.at) : 1e9} text={tx(sc.subtitle, lang)} y={365} size={56} color={C.gold} />}
      {(sc.cards ?? []).map((c, k) => (
        <EqCard key={k} f={fz} at={F(c.at)} until={sc.notif ? F(sc.notif.at) - 2 : sc.reveal ? F(sc.reveal.at) - 2 : end} y={(sc.subtitle ? 410 : 290) + k * (sc.subtitle ? 140 : 170)} who={CAST[c.who]} text={tx(c.text, lang)} result={tx(c.result, lang)} good={c.good} fromLeft={c.who === sc.split || k === 0} />
      ))}
      {sc.notif && <Notification frame={fz} at={F(sc.notif.at)} until={F(sc.notif.at + sc.notif.len)} app={tx(sc.notif.app, lang)} title={tx(sc.notif.title, lang)} body={tx(sc.notif.body, lang)} accent={C.green} glyph={sym(lang)} />}
      {sc.reveal && fz >= F(sc.reveal.at) && (
        <>
          <BigLabel frame={fz} at={F(sc.reveal.at)} text={tx(sc.reveal.label, lang)} y={420} size={88} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 500, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 10, transform: `scale(${Math.min(1, pop(fz, F(sc.reveal.at) + 9, 260, 14))})`}}>
            <span style={{fontFamily: FONT.display, fontSize: 110, color: '#fff', lineHeight: '110px', ...strokeText(12)}}>=</span>
            <Odometer value={sc.reveal.value * prog(fz, F(sc.reveal.at) + 9, 22)} text={money(Math.round(sc.reveal.value * prog(fz, F(sc.reveal.at) + 9, 22)), lang)} size={110} color={C.green} strokePx={12} glow={C.green} />
            <span style={{fontFamily: FONT.display, fontSize: 64, color: C.green, lineHeight: '110px', ...strokeText(9)}}>{tx(sc.reveal.suffix, lang)}</span>
          </div>
        </>
      )}
      {sc.receipt && (
        <Receipt
          frame={fz}
          at={F(sc.receipt.at)}
          x={60}
          y={430}
          w={380}
          title={tx(sc.receipt.title, lang)}
          lines={items.map((it) => ({label: tx(it.label, lang), amount: money(-it.price, lang)}))}
          total={{label: 'TOTAL', amount: money(-items.reduce((a, it) => a + it.price, 0), lang)}}
        />
      )}
      {sc.question && <QuestionMarks frame={fz} from={F(sc.question.at)} to={end} x={slotOf(sc, sc.question.who).x} y={GROUND - slotOf(sc, sc.question.who).size + 90} r={120} />}
      {(sc.stamps ?? []).map((st, k) => (
        <Stamp key={k} frame={fz} at={F(st.at)} until={st.until !== undefined ? F(st.until) : end} text={tx(st.text, lang)} x={st.x ?? 520} y={st.y ?? 600} size={st.size ?? 90} rot={st.rot ?? -8} color={st.color ?? C.red} fill={st.fill ?? true} />
      ))}
      {(sc.captions ?? []).map((c, k) => (
        <Caption key={k} frame={fz} from={F(c.at)} to={F(captionEnd(plan, sc, c))} hl={c.hl} text={tx(c.text, lang)} />
      ))}
      {(sc.diary ?? []).map((d, k) => (
        <DiaryNote key={`d${k}`} frame={fz} from={F(d.at)} to={F(captionEnd(plan, sc, d))} header={tx(L(`${CAST[d.who].name.toUpperCase()}’S DIARY`, `JOURNAL DE ${CAST[d.who].name.toUpperCase()}`, `DIARIO DE ${CAST[d.who].name.toUpperCase()}`), lang)} text={tx(d.text, lang)} color={CAST[d.who].color} />
      ))}
      {sc.freeze && frozen && (
        <>
          <Stamp frame={f} at={freezeF + 1} text={tx(sc.freeze.stamp, lang)} x={500} y={600} size={76} rot={-7} color={C.gold} fill />
          <BigLabel frame={f} at={freezeF + 6} text={`${tx(L('Episode', 'Épisode', 'Episodio'), lang)} ${plan.spec.n + 1} : ${tx(plan.spec.next, lang)}`.replace(' :', lang === 'fr' ? ' :' : ':')} y={760} size={58} />
        </>
      )}
    </>
  );
};

// ------------------------------------------------------------------ CTA
/** End screen: the channel handle in a pill above the question (3 cast dots + @handle), inside the safe zone. */
const ChannelPill: React.FC<{f: number; at: number; handle: string}> = ({f, at, handle}) => {
  if (f < at) return null;
  const s = pop(f, at, 300, 12);
  return (
    <div style={{position: 'absolute', left: 60, right: 140, top: 168, display: 'flex', justifyContent: 'center', opacity: Math.min(1, s * 2)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '8px 30px 10px 24px', background: '#1b2040', border: `5px solid ${C.gold}`, borderRadius: 999, boxShadow: `0 6px 0 ${C.ink}`, transform: `scale(${Math.min(1.08, s)})`}}>
        <div style={{display: 'flex', gap: 7}}>
          {[CAST.jo, CAST.max, CAST.sam].map((c) => (
            <div key={c.id} style={{width: 22, height: 22, borderRadius: 22, background: c.color, border: `4px solid ${C.ink}`}} />
          ))}
        </div>
        <div style={{fontFamily: FONT.display, fontSize: 52, lineHeight: 1.1, color: '#fff', whiteSpace: 'nowrap'}}>{handle}</div>
      </div>
    </div>
  );
};

const CtaView: React.FC<{plan: Plan; f: number; lang: Lang}> = ({plan, f, lang}) => {
  const F = (x: number) => T(plan.cta[0] + x);
  const roles = ctaRoles(plan);
  const who = WHO.map((w) => ({c: CAST[w], x: ROOM.x[w], at: F(w === 'jo' ? 0.3 : w === 'max' ? 0.5 : 0.7)}));
  const bounce = Math.abs(Math.sin((f - F(1.6)) / 6)) * 18;
  const next = `${tx(L('Follow for episode', 'Abonne-toi pour l’épisode', 'Sígueme para el episodio'), lang)} ${plan.spec.n + 1} : ${tx(plan.spec.next, lang)}`.replace(' :', lang === 'fr' ? ' :' : ':');
  return (
    <>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #11131f, #07080c)'}} />
      {who.map((w) => (
        <div key={w.c.id} style={{position: 'absolute', left: w.x - 170, top: 640, width: 340, height: 640, background: `radial-gradient(50% 50% at 50% 50%, ${w.c.color}55, transparent 70%)`, opacity: prog(f, w.at, 10)}} />
      ))}
      <Cast roles={roles} f={f} />
      {who.map((w) => {
        if (f < w.at) return null;
        const s = Math.min(1.1, pop(f, w.at + 2, 300, 12));
        return (
          <div key={w.c.id} style={{position: 'absolute', left: w.x, top: 1185, transform: `translateX(-50%) scale(${s})`, fontFamily: FONT.display, fontSize: 60, color: C.ink, background: w.c.color, border: `5px solid ${C.ink}`, borderRadius: 18, padding: '2px 22px', boxShadow: `0 6px 0 ${C.ink}`}}>
            {w.c.name.toUpperCase()}
          </div>
        );
      })}
      <ChannelPill f={f} at={F(0.1)} handle={tx(CHANNEL.handle, lang)} />
      <BigLabel frame={f} at={F(0.1)} text={tx(plan.spec.cta?.question ?? L('Which one are you?', 'Tu es lequel ?', '¿Cuál eres tú?'), lang)} y={330} size={104} />
      <BigLabel frame={f} at={F(1.4)} text={tx(plan.spec.cta?.prompt ?? L('Comment your color!', 'Commente ta couleur !', '¡Comenta tu color!'), lang)} y={1340} size={72} color={C.gold} />
      {f >= F(1.6) && (
        <svg width={120} height={70} viewBox="0 0 120 70" style={{position: 'absolute', left: 440, top: 1395 + bounce}}>
          <path d="M 10 10 L 60 55 L 110 10" fill="none" stroke={C.ink} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 10 10 L 60 55 L 110 10" fill="none" stroke={C.gold} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {f >= F(2.4) && (
        <div style={{position: 'absolute', left: 60, right: 140, top: 1476, textAlign: 'center', whiteSpace: 'nowrap', opacity: prog(f, F(2.4), 10), fontFamily: FONT.ui, fontWeight: 900, fontSize: Math.min(38, Math.floor(880 / (next.length * 0.56))), color: '#fff'}}>
          {next}
        </div>
      )}
      {(() => {
        // the disclaimer always fits on its own lines (no wrap) and stays above the 1600 px safe line
        const text = tx(plan.spec.disclaimer, lang);
        const longest = Math.max(...text.split('\n').map((l) => l.length));
        return (
          <div style={{position: 'absolute', left: 60, right: 140, top: 1536, textAlign: 'center', whiteSpace: 'pre', lineHeight: 1.3, opacity: prog(f, F(2.8), 10), fontFamily: FONT.ui, fontWeight: 800, fontSize: Math.min(26, Math.floor(880 / (longest * 0.56))), color: C.muted}}>
            {text}
          </div>
        );
      })()}
    </>
  );
};

// ------------------------------------------------------------------ episode factory
export const makeSeries = (spec: SeriesSpec): {episode: Episode; plan: Plan} => {
  const plan = makePlan(spec);
  const cues = buildCues(plan);
  const Audio: React.FC<{lang: Lang}> = () => (
    <>
      <MusicTrack name={`series/score_${spec.id}`} duration={T(plan.end)} volume={0.5} />
      <SfxTrack cues={cues} />
    </>
  );
  const cuts = [plan.scenes[0]?.from ?? 0, ...plan.scenes.slice(1).map((p) => p.from), plan.cta[0]].map(T);
  const View: React.FC<{lang: Lang}> = ({lang}) => {
    const f = useCurrentFrame();
    const t = f / 30;
    const cur = plan.scenes.find((p) => t >= p.from && t < p.to);
    return (
      <AbsoluteFill style={{background: '#0b0c12', overflow: 'hidden'}}>
        {t < plan.title[0] && <HookView plan={plan} f={f} lang={lang} />}
        {t >= plan.title[0] && t < plan.title[1] && <TitleView plan={plan} f={f} lang={lang} />}
        {cur && <SceneView plan={plan} p={cur} f={f} lang={lang} />}
        {plan.scenes[0] && (
          <SeriesBadge
            frame={f}
            at={T(plan.scenes[0].from) + 4}
            until={T(plan.scenes[0].from + 4.5)}
            series={tx(SERIES_TITLE, lang)}
            episode={`${tx(L('EP.', 'ÉP.', 'EP.'), lang)} ${spec.n}`}
            title={tx(spec.title, lang)}
            cast={[CAST.jo, CAST.max, CAST.sam]}
          />
        )}
        {t >= plan.cta[0] && <CtaView plan={plan} f={f} lang={lang} />}
        <CutFlash frame={f} at={cuts} />
        {(getInputProps() as {cover?: boolean}).cover && <CoverOverlay n={spec.n} title={tx(spec.title, lang)} lang={lang} />}
        {(getInputProps() as {perf?: string}).perf === 'flat' && <style>{'*{box-shadow:none!important;text-shadow:none!important;filter:none!important}'}</style>}
        <Audio lang={lang} />
      </AbsoluteFill>
    );
  };
  const episode: Episode = {
    id: spec.id,
    name: `MÊME SALAIRE #${spec.n} — ${tx(spec.title, 'fr')} (${plan.end.toFixed(0)} s)`,
    kind: 'custom',
    component: View,
    audio: Audio,
    durationInFrames: T(plan.end),
    concurrency: 4,
    series: true,
    gl: 'swiftshader',
    post: spec.post,
  };
  return {episode, plan};
};

/** QA hooks for scripts/qa.mjs (every frame of every scene + money). */
export const seriesQA = (plan: Plan) => ({
  scenes: [
    {name: 'hook', from: 0, to: T(plan.hook[1]) - 1, roles: () => hookRoles(plan)},
    ...plan.scenes.map((p) => ({name: `s${p.i + 1}`, from: T(p.from), to: T(p.to) - 1, roles: (f: number) => sceneRoles(plan, p, Math.min(f, p.sc.freeze ? T(p.from + p.sc.freeze.at * plan.beat) : f))})),
    {name: 'cta', from: T(plan.cta[0]), to: T(plan.end) - 1, roles: () => ctaRoles(plan)},
  ],
  money: {FINAL: plan.final, expect: plan.spec.expect},
  texts: allTexts(plan),
});
