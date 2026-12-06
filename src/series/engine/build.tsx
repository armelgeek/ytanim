import {Face, Pose, PoseKey, POSES} from '../../components/poses';
import {Rig} from '../../components/Stickman';
import {Lang, LANGS, tx, Txt} from '../../lib/i18n';
import {SfxCue, SfxName} from '../../lib/sfx';
import {clamp} from '../../lib/timing';
import {FPS} from '../../theme';
import {Action, ActionType, ActorDef} from '../Actor';
import {CAST, CastMember} from '../cast';
import {CalcInHand, PhoneInHand} from '../fx';
import {WalletEvent} from '../Wallet';
import type {Actorish, Hold, MusicStyle, PoseRef, Scene, SeriesSpec, Who} from './types';

// =====================================================================================
// Pure timeline computations: scene times (on the beat grid), wallet events, actors, SFX, music sheet.
// =====================================================================================

export const T = (s: number) => Math.round(s * FPS);
export const HOOK_BEATS = 8;
/** no big title card any more: the story starts right after the hook (a small series badge is shown instead) */
export const TITLE_BEATS = 0;
export const CTA_BEATS = 12;
export const WHO: Who[] = ['jo', 'sam', 'max'];

// ------------------------------------------------------------------ poses (face always visible)
const rad = (d: number) => (d * Math.PI) / 180;
/** knee bend that puts the foot exactly on the ground (thigh 72, shin 74) */
const kneeFor = (hipY: number, ul: number) => (Math.acos(clamp(-(hipY + 72 * Math.cos(rad(ul))) / 74, -1, 1)) * 180) / Math.PI - ul;
export const SERIES_POSES: Record<string, Pose> = {
  fist: {...POSES.stand, torso: -6, head: -10, ua1: 95, la1: 62, ua2: 165, la2: 14, ul1: 10, ul2: -10},
  handUp: {...POSES.stand, head: 4, ua1: 20, la1: 40, ua2: 162, la2: 16},
  armsWide: {...POSES.stand, torso: -4, head: -8, ua1: 78, la1: 22, ua2: 150, la2: 22},
  kneel: {...POSES.kneel, y: 70},
  beg: {...POSES.kneelBeg, y: 70, ua1: 88, la1: 45, ua2: 125, la2: 30},
  floor: {...POSES.floorSit, y: 118, torso: 18, head: 20, ua1: 55, la1: 35, ua2: 48, la2: 38, ul1: 120, ll1: kneeFor(-28, 120), ul2: 108, ll2: kneeFor(-28, 108)},
  spend: {...POSES.spend, ua1: 98, la1: 6, ua2: -30, la2: 20, torso: 6, head: -6},
  spendLow: {...POSES.spend, ua1: 84, la1: 8, ua2: -20, la2: 18, torso: 8, head: 4},
  calc: {...POSES.stand, ua1: 40, la1: 85, ua2: 10, la2: 70, head: 16, torso: 4},
  pointUp: {...POSES.point, ua1: 120, la1: 0, head: -10, torso: -4},
  pointLow: {...POSES.point, ua1: 62, la1: 0, head: 6},
  pointHigh: {...POSES.point, ua1: 110, la1: -4, head: -8, torso: -4},
};
export const poseOf = (p: PoseRef): Pose | keyof typeof POSES => (typeof p === 'string' ? (SERIES_POSES[p] ?? (p as keyof typeof POSES)) : p);

// ------------------------------------------------------------------ reading time
/** Seconds a viewer needs to read a text (longest language), never less than 1.4 s. */
export const readSeconds = (t: Txt) => {
  const n = Math.max(...LANGS.map((l) => tx(t, l).length));
  return Math.max(1.4, 0.6 + n / 16);
};

// ------------------------------------------------------------------ plan (absolute times)
export type PlannedScene = {sc: Scene; i: number; from: number; to: number};
export type Plan = {
  spec: SeriesSpec;
  beat: number;
  hook: [number, number];
  title: [number, number];
  scenes: PlannedScene[];
  cta: [number, number];
  end: number;
  wallet: Record<Who, WalletEvent[]>;
  final: Record<Who, number>;
};

export const makePlan = (spec: SeriesSpec): Plan => {
  const beat = 60 / (spec.bpm ?? 112);
  const hook: [number, number] = [0, (spec.hook.beats ?? HOOK_BEATS) * beat];
  const title: [number, number] = [hook[1], hook[1] + TITLE_BEATS * beat];
  let t = title[1];
  const scenes: PlannedScene[] = spec.scenes.map((sc, i) => {
    const p = {sc, i, from: t, to: t + sc.beats * beat};
    t = p.to;
    return p;
  });
  const cta: [number, number] = [t, t + CTA_BEATS * beat];
  const wallet: Record<Who, WalletEvent[]> = {jo: [], sam: [], max: []};
  for (const w of WHO) wallet[w].push({t: -2, delta: spec.start[w]});
  for (const p of scenes) {
    const at = (b: number) => p.from + b * beat;
    for (const e of p.sc.events ?? []) if (e.money && e.who !== 'guest') wallet[e.who].push({t: at(e.at), delta: e.money});
    const payer = p.sc.cast[0];
    for (const it of p.sc.items ?? []) if (!(it.jar !== undefined && p.sc.jars?.[it.jar]?.account)) wallet[payer].push({t: at(it.at) + 0.3, delta: -it.price});
    for (const tr of p.sc.transfers ?? []) if (!tr.external) wallet[payer].push({t: at(tr.at) + 0.3, delta: -tr.amount});
  }
  for (const w of WHO) wallet[w].sort((a, b) => a.t - b.t);
  const final = {jo: 0, sam: 0, max: 0};
  for (const w of WHO) final[w] = wallet[w].reduce((a, e) => a + e.delta, 0);
  return {spec, beat, hook, title, scenes, cta, end: cta[1], wallet, final};
};

// ------------------------------------------------------------------ layout
export const ROOM = {x: {jo: 200, max: 490, sam: 780} as Record<Who, number>, ground: 1450, size: 520, walletY: {jo: 440, max: 310, sam: 440} as Record<Who, number>};
export const GROUND = 1450;
export const soloSize = (sc: Scene) => (sc.ring ? 520 : sc.cards ? 560 : sc.jars ? 640 : 740);
export const soloX = (sc: Scene) => (sc.itemStyle === 'leak' || sc.receipt ? 620 : 540);

type Slot = {x: number; size: number; facing: 1 | -1};
/** trio layout: the flat, or any scene with the three of them */
export const isTrio = (sc: Scene) => sc.set === 'room' || sc.set === 'roomNight' || sc.cast.length >= 3;
export const slotOf = (sc: Scene, who: Who): Slot => {
  const k = sc.cast.indexOf(who);
  if (isTrio(sc)) return {x: ROOM.x[who], size: ROOM.size, facing: who === 'sam' ? -1 : 1};
  if (sc.cast.length === 2) return {x: k === 0 ? 300 : 780, size: 600, facing: k === 0 ? 1 : -1};
  return {x: soloX(sc), size: soloSize(sc), facing: 1};
};

// ------------------------------------------------------------------ actors
export type Line = {from: number; to: number; text: Txt; side?: 1 | -1};
export type Role = {a: ActorDef; lines: Line[]; from?: number; to?: number; who: Actorish};

const ACT_LEN: Partial<Record<ActionType, number>> = {jump: 1.4, dance: 3, tremble: 2, nod: 1.2, pop: 0.8, sway: 4, fall: 2, talk: 2};
const holdFn = (h: Hold, calc?: string) =>
  h === 'phone' ? (r: Rig) => <PhoneInHand x={r.hand1.x} y={r.hand1.y} glow /> : h === 'calc' ? (r: Rig) => <CalcInHand x={r.hand1.x} y={r.hand1.y} display={calc ?? ''} /> : undefined;

const JOY: PoseRef[] = ['fist', 'armsWide', 'handUp', 'thumbsUp'];
const defaultPose = (sc: Scene): PoseRef => (isTrio(sc) ? 'stand' : 'relaxed');

/** All actors of a planned scene at frame f (holding props depend on f). */
export const sceneRoles = (plan: Plan, p: PlannedScene, f: number): Role[] => {
  const {sc} = p;
  const B = plan.beat;
  const F = (b: number) => T(p.from + b * B);
  const evs = [...(sc.events ?? [])].sort((a, b) => a.at - b.at);
  const people: Actorish[] = [...sc.cast];
  for (const e of evs) if (e.enter && !people.includes(e.who)) people.push(e.who);
  if (sc.guest && !people.includes('guest')) people.push('guest');
  const roles: Role[] = [];
  for (const who of people) {
    const isGuest = who === 'guest';
    const inCast = !isGuest && sc.cast.includes(who as Who);
    const enterEv = evs.find((e) => e.who === who && e.enter);
    const slot: Slot = isGuest
      ? {x: 1005, size: 610, facing: -1}
      : inCast
        ? slotOf(sc, who as Who)
        : {x: enterEv?.enter === 'left' ? 110 : 975, size: isTrio(sc) ? ROOM.size : soloSize(sc), facing: enterEv?.enter === 'left' ? 1 : -1};
    const cast: CastMember = isGuest ? CAST.landlord : CAST[who as Who];
    let curPose: PoseRef = (inCast && sc.poses?.[who as Who]) || defaultPose(sc);
    let curFace: Face = (inCast && sc.faces?.[who as Who]) || 'smug';
    const keys: PoseKey[] = [{at: F(0), pose: poseOf(curPose), face: curFace}];
    const actions: Action[] = [];
    const xs: {at: number; x: number}[] = [];
    const facing: {at: number; f: 1 | -1}[] = [{at: 0, f: slot.facing}];
    const holds: {at: number; h: Hold; calc?: string}[] = [];
    const lines: Line[] = [];
    let curX = slot.x;
    let from: number | undefined;
    let to: number | undefined;
    if (isGuest && sc.guest) {
      from = F(sc.guest.in);
      xs.push({at: F(sc.guest.in), x: 1290}, {at: F(sc.guest.in + 1.5), x: slot.x});
      actions.push({type: 'walk', from: F(sc.guest.in), to: F(sc.guest.in + 1.5)});
      if (sc.guest.out !== undefined) {
        xs.push({at: F(sc.guest.out), x: slot.x}, {at: F(sc.guest.out + 2), x: 1380});
        actions.push({type: 'walk', from: F(sc.guest.out), to: F(sc.guest.out + 2)});
        facing.push({at: F(sc.guest.out), f: 1});
      }
    }
    // automatic choreography of purchases (payer = cast[0])
    const own = evs.filter((e) => e.who === who);
    const explicitNear = (fr: number) => own.some((e) => (e.pose || e.act === 'dance') && Math.abs(F(e.at) - fr) < 22);
    if (who === sc.cast[0] && sc.items && sc.itemStyle !== 'leak') {
      sc.items.forEach((it, k) => {
        const side = it.side ?? (sc.jars ? (it.jar === 0 ? -1 : 1) : k % 2 ? -1 : 1);
        facing.push({at: F(it.at) - 4, f: side});
        const face: Face = sc.faces?.[who as Who] ?? 'happy';
        if (!explicitNear(F(it.at))) keys.push({at: F(it.at) - 3, pose: poseOf(sc.itemStyle === 'quick' ? 'spendLow' : 'spend'), face});
        if (!explicitNear(F(it.at) + 16)) keys.push({at: F(it.at) + 14, pose: poseOf(sc.itemStyle === 'quick' ? 'relaxed' : JOY[k % JOY.length]), face});
      });
    }
    for (const e of own) {
      const f0 = F(e.at);
      if (e.enter) {
        from = f0;
        const off = e.enter === 'left' ? -150 : 1240;
        xs.push({at: f0, x: off}, {at: f0 + T(B), x: slot.x});
      }
      if (e.pose || e.face) {
        if (e.pose) curPose = e.pose;
        if (e.face) curFace = e.face;
        keys.push({at: f0, pose: poseOf(curPose), face: curFace});
      }
      if (e.act) {
        const len = e.actLen ?? ACT_LEN[e.act] ?? 1.5;
        actions.push({type: e.act, from: f0, to: f0 + T(len * B), amount: e.amount});
      }
      if (e.say) {
        const len = Math.min(sc.beats - e.at, Math.max(e.len ?? 2.5, readSeconds(e.say) / B));
        lines.push({from: p.from + e.at * B, to: p.from + (e.at + len) * B, text: e.say, side: e.side});
        actions.push({type: 'talk', from: f0, to: f0 + T(len * B) - 3});
      }
      if (e.facing) facing.push({at: f0, f: e.facing});
      if (e.x !== undefined) {
        xs.push({at: f0, x: curX}, {at: f0 + T(B), x: e.x});
        actions.push({type: 'walk', from: f0, to: f0 + T(B)});
        curX = e.x;
      }
      if (e.hold !== undefined) holds.push({at: f0, h: e.hold, calc: e.calc});
      if (e.sting && !e.act) actions.push({type: 'tremble', from: f0, to: f0 + T(2 * B)});
    }
    // every visible character keeps moving a little
    if (!actions.some((a) => a.type === 'sway')) actions.push({type: 'sway', from: F(0), to: F(sc.beats), amount: 0.6});
    const hNow = [...holds].filter((h) => h.at <= f).pop();
    const def: ActorDef = {
      cast,
      x: xs.length ? xs : slot.x,
      y: isGuest ? GROUND - 6 : GROUND,
      size: slot.size,
      facing,
      keys,
      actions,
      seed: isGuest ? 4 : WHO.indexOf(who as Who) + 1,
      holding: hNow ? holdFn(hNow.h, hNow.calc) : undefined,
    };
    roles.push({a: def, lines, from, to, who});
  }
  return roles;
};

// ------------------------------------------------------------------ hook roles
/** Opening slots: three = the flat layout, two = duo, one = big solo. */
export const hookSlot = (cast: Who[], w: Who): {x: number; size: number; facing: 1 | -1} => {
  const k = cast.indexOf(w);
  if (cast.length >= 3) return {x: ROOM.x[w], size: ROOM.size, facing: w === 'sam' ? -1 : 1};
  if (cast.length === 2) return {x: k === 0 ? 300 : 780, size: 600, facing: k === 0 ? 1 : -1};
  return {x: 540, size: 740, facing: 1};
};
export const hookCast = (plan: Plan): Who[] => plan.spec.hook.cast ?? WHO;

export const hookRoles = (plan: Plan): Role[] => {
  const {spec, final} = plan;
  const cast = hookCast(plan);
  const score = (w: Who) => (spec.hook.tags ? -spec.hook.tags[w].amount : final[w]);
  const order = [...cast].sort((a, b) => score(a) - score(b));
  const auto: Partial<Record<Who, {pose: PoseRef; face: Face; act: ActionType}>> = {};
  if (cast.length >= 3) {
    auto[order[0]] = {pose: 'kneel', face: 'sad', act: 'tremble'};
    auto[order[1]] = {pose: 'handsOnHead', face: 'shock', act: 'tremble'};
    auto[order[2]] = {pose: 'crossArms', face: 'smug', act: 'nod'};
  }
  const end = T(plan.hook[1]) + 10;
  return cast.map((w) => {
    const a = auto[w] ?? {pose: 'relaxed' as PoseRef, face: 'neutral' as Face, act: 'sway' as ActionType};
    const pose = spec.hook.poses?.[w] ?? a.pose;
    const face = spec.hook.faces?.[w] ?? a.face;
    const slot = hookSlot(cast, w);
    return {
      who: w,
      lines: [],
      a: {
        cast: CAST[w],
        x: slot.x,
        y: GROUND,
        size: slot.size,
        facing: slot.facing,
        seed: WHO.indexOf(w) + 1,
        keys: [{at: 0, pose: poseOf(pose), face}],
        actions: [
          {type: a.act, from: a.act === 'nod' ? T(1.0) : 0, to: a.act === 'nod' ? T(1.7) : end, amount: 0.6},
          {type: 'sway', from: 0, to: end, amount: 0.6},
        ],
      },
    };
  });
};

// ------------------------------------------------------------------ item layout + text timings (shared by the view and the QA)
export const itemSide = (sc: Scene, k: number): 1 | -1 => {
  const it = sc.items![k];
  return it.side ?? (sc.jars ? (it.jar === 0 ? -1 : 1) : k % 2 ? -1 : 1);
};
/** frame where a quick item (and its price tag) disappears: next item on the same side, max 3 beats */
export const quickUntil = (plan: Plan, p: PlannedScene, k: number) => {
  const F = (b: number) => T(p.from + b * plan.beat);
  const items = p.sc.items ?? [];
  const cap = F(items[k].at + 3);
  for (let i = k + 1; i < items.length; i++) if (itemSide(p.sc, i) === itemSide(p.sc, k)) return Math.min(cap, F(items[i].at) - 1);
  return cap;
};
/** spree price tags stay at least the reading time */
export const SPREE_TAG_FRAMES = 42;
/** caption end in beats (reading time, clipped at the scene end) */
export const captionEnd = (plan: Plan, sc: Scene, c: {at: number; len: number; text: Txt}) => {
  const want = c.at + Math.min(sc.beats - c.at, Math.max(c.len, readSeconds(c.text) / plan.beat));
  // never on screen together with the next bottom text (caption or diary page) of the scene
  const next = [...(sc.captions ?? []), ...(sc.diary ?? [])].map((x) => x.at).filter((a) => a > c.at).sort((a, b) => a - b)[0];
  return next !== undefined ? Math.min(want, next - 0.15) : want;
};

export type TextSpan = {kind: string; scene: string; text: string; from: number; to: number; need: number};
/** Every text of the episode with its on-screen time (seconds), for the reading-time QA. */
export const allTexts = (plan: Plan): TextSpan[] => {
  const out: TextSpan[] = [];
  const longest = (t: Txt) => LANGS.map((l) => tx(t, l)).sort((a, b) => b.length - a.length)[0];
  const h = plan.spec.hook;
  const hookEnd = plan.hook[1] - (h.rewind ? 0.45 : 0);
  out.push({kind: 'hook question', scene: 'hook', text: longest(h.question), from: 1.0, to: hookEnd, need: readSeconds(h.question)});
  for (const p of plan.scenes) {
    const {sc} = p;
    const B = plan.beat;
    const at = (b: number) => p.from + b * B;
    const name = `s${p.i + 1}`;
    for (const e of sc.events ?? []) if (e.say) out.push({kind: 'bubble', scene: name, text: longest(e.say), from: at(e.at), to: at(e.at + Math.min(sc.beats - e.at, Math.max(e.len ?? 2.5, readSeconds(e.say) / B))), need: readSeconds(e.say)});
    for (const c of sc.captions ?? []) out.push({kind: 'caption', scene: name, text: longest(c.text), from: at(c.at), to: at(captionEnd(plan, sc, c)), need: readSeconds(c.text)});
    for (const d of sc.diary ?? []) out.push({kind: 'diary', scene: name, text: longest(d.text), from: at(d.at), to: at(captionEnd(plan, sc, d)), need: readSeconds(d.text)});
    for (const st of sc.stamps ?? []) out.push({kind: 'stamp', scene: name, text: longest(st.text), from: at(st.at), to: at(Math.min(sc.beats, st.until ?? sc.beats)), need: 1.0});
    if (sc.notif) out.push({kind: 'notification', scene: name, text: longest(sc.notif.title) + ' ' + longest(sc.notif.body), from: at(sc.notif.at), to: at(sc.notif.at + sc.notif.len), need: Math.max(readSeconds(sc.notif.title), readSeconds(sc.notif.body))});
    (sc.items ?? []).forEach((it, k) => {
      if (sc.itemStyle === 'leak') return;
      const to = sc.itemStyle === 'quick' ? quickUntil(plan, p, k) / FPS : at(it.at) + SPREE_TAG_FRAMES / FPS;
      out.push({kind: 'price tag', scene: name, text: longest(it.label), from: at(it.at), to, need: 1.15});
    });
  }
  return out;
};

// ------------------------------------------------------------------ CTA roles
export const ctaRoles = (plan: Plan): Role[] => {
  const s0 = plan.cta[0];
  const F = (x: number) => T(s0 + x);
  const G = 1165;
  const mk = (w: Who, pose: PoseRef, face: Face, acts: Action[], at: number): Role => ({
    who: w,
    lines: [],
    from: F(at),
    a: {cast: CAST[w], x: ROOM.x[w], y: G, size: 500, facing: w === 'sam' ? -1 : 1, seed: WHO.indexOf(w) + 1, keys: [{at: F(0), pose: poseOf(pose), face}], actions: acts},
  });
  return [
    mk('jo', 'fist', 'happy', [{type: 'pop', from: F(0.3), to: F(0.7)}, {type: 'dance', from: F(0.7), to: F(1.5)}, {type: 'jump', from: F(1.6), to: F(2.2), amount: 0.6}], 0.3),
    mk('max', 'crossArms', 'smug', [{type: 'pop', from: F(0.5), to: F(0.9)}, {type: 'nod', from: F(0.9), to: F(1.6)}, {type: 'jump', from: F(1.8), to: F(2.4), amount: 0.6}], 0.5),
    mk('sam', 'shrug', 'neutral', [{type: 'pop', from: F(0.7), to: F(1.1)}, {type: 'sway', from: F(1.1), to: F(6)}, {type: 'jump', from: F(2.0), to: F(2.6), amount: 0.6}], 0.7),
  ];
};

// ------------------------------------------------------------------ SFX (automatic from the script)
export const buildCues = (plan: Plan): SfxCue[] => {
  const cues: SfxCue[] = [];
  const q = (s: number, name: SfxName, gain?: number) => cues.push({frame: Math.max(0, T(s)), name, gain});
  const B = plan.beat;
  const tags = plan.spec.hook.tags;
  const cast = hookCast(plan);
  const order = [...cast].sort((a, b) => (tags ? tags[b].amount - tags[a].amount : plan.final[a] - plan.final[b]));
  // hook + title
  q(0.05, 'impact', 0.55);
  if (plan.spec.hook.style !== 'cold') order.forEach((w, k) => q(0.3 + k * 0.3, k === order.length - 1 && order.length > 1 ? 'ding' : 'pop', k === order.length - 1 ? 0.7 : 1));
  q(1.0, 'pop', 0.4);
  if (plan.spec.hook.rewind) q(plan.hook[1] - 0.45, 'rewind');
  if (TITLE_BEATS > 0) {
    q(plan.title[0], 'whoosh');
    [0.15, 0.25, 0.35].forEach((d) => q(plan.title[0] + d, 'pop', 0.6));
    q(plan.title[0] + 0.25, 'impact', 0.45);
  }
  for (const p of plan.scenes) {
    const {sc} = p;
    const at = (b: number) => p.from + b * B;
    q(p.from, 'whoosh', 0.6);
    if (sc.label) q(p.from + 0.1, 'tick');
    if (sc.title) q(p.from + 0.15, 'impact', 0.5);
    if (sc.guest) q(at(sc.guest.in) - 0.1, 'knock');
    for (const e of sc.events ?? []) {
      if (e.say) q(at(e.at), 'bubble');
      if (e.money && e.money > 0) {
        q(at(e.at) - 0.53, 'notif', 0.6);
        q(at(e.at), 'cash', 0.7);
      }
      if (e.money && e.money < 0) {
        q(at(e.at), 'drain', 0.8);
        q(at(e.at) - 0.05, 'swipe', 0.6);
      }
      if (e.act === 'jump') q(at(e.at), 'boing');
      if (e.hold === 'calc') q(at(e.at), 'calc');
      if (e.sting) q(at(e.at), 'boom', 0.5);
      if (e.sfx) q(at(e.at), e.sfx);
    }
    for (const it of sc.items ?? []) {
      const t = at(it.at);
      if (it.day !== undefined) q(t - 0.13, 'tick', 0.45);
      if (sc.itemStyle === 'leak') {
        q(t, 'swipe', 0.4);
        q(t + 0.2, 'drain', 0.35);
      } else {
        q(t, 'pop', 0.55);
        if (sc.itemStyle !== 'quick') q(t + 0.07, 'swipe', 0.5);
        q(t + 0.3, 'cash', sc.itemStyle === 'quick' ? 0.4 : 0.65);
      }
    }
    for (const tr of sc.transfers ?? []) {
      q(at(tr.at), 'swipe');
      q(at(tr.at) + 0.3, 'coin', 0.8);
      q(at(tr.at) + 0.35, 'cash', 0.5);
    }
    for (const st of sc.stamps ?? []) {
      if (st.stop) q(at(st.at) - 0.05, 'scratch');
      q(at(st.at), 'impact', st.stop ? 0.8 : 0.5);
    }
    for (const c of sc.captions ?? []) q(at(c.at), 'pop', 0.35);
    for (const d of sc.diary ?? []) q(at(d.at), 'type', 0.5);
    for (const c of sc.cards ?? []) q(at(c.at), 'pop');
    for (const s of sc.ring?.segments ?? []) {
      q(at(s.at), 'whoosh', 0.45);
      q(at(s.at) + 0.4, 'pop');
    }
    if (sc.notif) q(at(sc.notif.at), 'notif');
    if (sc.reveal) {
      q(at(sc.reveal.at) - 1.6, 'riser', 0.8);
      q(at(sc.reveal.at), 'impact', 0.6);
      q(at(sc.reveal.at) + 0.3, 'cash', 0.8);
      q(at(sc.reveal.at) + 1.0, 'ding', 0.7);
    }
    if (sc.receipt) q(at(sc.receipt.at), 'type', 0.8);
    if (sc.endDay) q(at(sc.endDay.at), 'ding', 0.8);
    if (sc.freeze) {
      q(at(sc.freeze.at), 'scratch');
      q(at(sc.freeze.at) + 0.05, 'impact', 0.6);
    }
  }
  const c = plan.cta[0];
  q(c, 'whoosh');
  q(c + 0.1, 'impact', 0.45);
  [0.3, 0.5, 0.7, 1.4].forEach((d) => q(c + d, 'pop'));
  [1.6, 1.8, 2.0].forEach((d) => q(c + d, 'boing', 0.5));
  return cues;
};

// ------------------------------------------------------------------ music cue sheet (-> scripts/score.py --sheet)
export type MusicSheet = {bpm: number; end: number; sections: {style: MusicStyle; t0: number; t1: number}[]; stops: [number, number][]; hits: number[]; stings: number[]; suivre: number[]};

export const autoStyle = (sc: Scene): MusicStyle => {
  if (sc.music) return sc.music;
  if (isTrio(sc)) return 'bouncy';
  if (sc.itemStyle === 'spree') return 'party';
  if (sc.itemStyle === 'leak') return 'sneaky';
  if (sc.jars) return 'lofi';
  if (sc.ring || sc.cards || sc.reveal || sc.notif) return 'warm';
  return 'bouncy';
};

export const buildSheet = (plan: Plan): MusicSheet => {
  const B = plan.beat;
  const sections: MusicSheet['sections'] = [
    {style: 'tension', t0: 0, t1: plan.hook[1] - (plan.spec.hook.rewind ? 0.45 : 0.05)},
    {style: 'jingle', t0: plan.title[0], t1: plan.title[1]},
  ];
  const stops: [number, number][] = [];
  const hits: number[] = [];
  const stings: number[] = [];
  const suivre: number[] = [];
  for (const p of plan.scenes) {
    const {sc} = p;
    const at = (b: number) => p.from + b * B;
    const style = autoStyle(sc);
    if (sc.guest && style === 'bouncy') {
      sections.push({style, t0: p.from, t1: at(sc.guest.in) - 0.05});
      sections.push({style: 'villain', t0: at(sc.guest.in) + 0.25, t1: p.to});
    } else sections.push({style, t0: p.from, t1: p.to});
    for (const st of sc.stamps ?? []) (st.stop ? stops.push([at(st.at) - 0.05, p.to]) : hits.push(at(st.at)));
    for (const s of sc.ring?.segments ?? []) hits.push(at(s.at));
    if (sc.reveal) hits.push(at(sc.reveal.at));
    for (const e of sc.events ?? [])
      if (e.sting) {
        stops.push([at(e.at) - 1.2 * B, p.to]);
        stings.push(at(e.at));
      }
    if (sc.freeze) {
      stops.push([at(sc.freeze.at), p.to]);
      suivre.push(at(sc.freeze.at) + 0.15);
    }
  }
  sections.push({style: 'outro', t0: plan.cta[0], t1: plan.cta[1]});
  return {bpm: 60 / B, end: plan.end, sections, stops, hits, stings, suivre};
};

// ------------------------------------------------------------------ helpers for views
export const lineText = (t: Txt, lang: Lang) => tx(t, lang);
export const beatsToFrames = (plan: Plan, b: number) => T(b * plan.beat);
