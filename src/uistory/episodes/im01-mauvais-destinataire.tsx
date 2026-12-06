// « IMAGINE… » #1 — LE MAUVAIS DESTINATAIRE (French, ~80 s). You send « Le chef est insupportable »… to the boss.
// Clean comic staging, as in the storyboards: a white open space, flat colors, black ink lines, no drop shadows.
// YOU (orange) and SARAH (mint) share the front desk, the BOSS (lavender) sits at the back. The story is told by
// the acting and by close-ups of the phone (thumb, ticks, menus). Overlays are kept to a minimum: the captions,
// the A/B pills and one small fact chip per app. Every cut is anchored on a word of the narration (im01.script.ts).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Arm, Bean, BeanFace, CAST, reach} from '../Bean';
import {BigMsg, BigPhone, FactChip, LaptopShot, MiniAvatar, Mitt, Pill, Thumb} from '../Comic';
import {Captions, clamp01, ease, shakeAt} from '../kit';
import {BeatingHeart, BossDesk, Chair, DotsBubble, FrontDesk, LW, LyingPhone, OFFICE, Puff, Shock, Speech, Vibe, WallClock, worldLine} from '../Office';
import {Cue, Sfx, StoryMusic, VoiceTrack} from '../Story';
import {COL, ensureStoryFonts, FPS, INK} from '../theme';
import {buildTimeline, VoiceData} from '../timeline';
import voice from '../voice/im01.json';
import {IM01_LINES} from './im01.script';

export const IM01_TL = buildTimeline(IM01_LINES, voice as VoiceData, {start: 0.3, tail: 2.4});
const TL = IM01_TL;
const w = (id: string, word: string, n = 0) => TL.word(id, word, n);

// ---------------------------------------------------------------- beats (seconds)
const T = {
  send: 0.45,
  auChef: w('hook', 'chef', 1),
  vu: TL.start('vu'),
  coches: w('vu', 'coches'),
  elles: w('vu', 'elles'),
  bleues: w('vu', 'bleues'),
  ecrit: TL.start('ecrit'),
  arrete: w('ecrit', 'arrête'),
  recommence: w('ecrit', 'recommence'),
  coeur: TL.start('coeur'),
  quoi: w('coeur', 'quoi'),
  choix: TL.start('choix'),
  bCard: w('choix', 'B'),
  think: TL.end('choix'),
  wa: TL.start('wa'),
  waWord: w('wa', 'WhatsApp'),
  waSuppr: w('wa', 'supprimer'),
  trace: TL.start('trace'),
  supprime: w('trace', 'supprimé'),
  notif: w('trace', 'notif'),
  deja: w('trace', 'déjà'),
  iphone: TL.start('iphone'),
  annuler: w('iphone', 'annuler'),
  voit: w('iphone', 'voit'),
  fait: w('iphone', 'fait'),
  gmail: TL.start('gmail'),
  cinq: w('gmail', 'cinq'),
  trente: w('gmail', 'trente'),
  parametres: w('gmail', 'paramètres'),
  maintenant: w('gmail', 'maintenant'),
  b: TL.start('b'),
  ecris: w('b', 'écris'),
  avant: w('b', 'avant'),
  trois: TL.start('trois'),
  reconnais: w('trois', 'reconnais'),
  excuses: w('trois', 'excuses'),
  parler: w('trois', 'parler'),
  phrases: w('trois', 'phrases'),
  pirate: TL.start('pirate'),
  personne: w('pirate', 'personne'),
  gag: TL.start('gag'),
  envoyer: w('gag', 'envoyer'),
  collegue: w('gag', 'collègue'),
  cta: TL.start('cta'),
  raconte: w('cta', 'raconte'),
  end: TL.dur,
};

const MSG = 'Le chef est insupportable.';
/** the 3-sentence apology: acknowledge / apologise / offer to talk */
const APOLOGY = ['Mon message était injuste.', 'Je m’excuse.', 'On en parle ?'];

// ---------------------------------------------------------------- sound
const CUES: Cue[] = [
  {at: T.send - 0.02, name: 'sent'},
  {at: T.send + 0.5, name: 'tick', gain: 0.6},
  {at: T.auChef - 0.42, name: 'buzz'},
  {at: T.auChef - 0.06, name: 'scratch'},
  {at: T.auChef + 0.08, name: 'impact', gain: 0.55},
  {at: T.coches, name: 'tick'},
  {at: T.bleues, name: 'pop'},
  {at: T.ecrit, name: 'bubble', gain: 0.5},
  {at: T.arrete + 0.15, name: 'whoosh', gain: 0.35},
  {at: T.arrete + 0.4, name: 'crickets'},
  {at: T.recommence, name: 'bubble', gain: 0.5},
  {at: T.recommence + 0.4, name: 'gulp'},
  {at: T.coeur, name: 'heartbeat'},
  {at: T.coeur + 1.4, name: 'heartbeat'},
  {at: T.quoi - 0.05, name: 'boom', gain: 0.5},
  {at: T.choix + 0.1, name: 'pop'},
  {at: T.bCard, name: 'pop'},
  {at: T.think + 0.05, name: 'tick'},
  {at: T.think + 0.55, name: 'tick'},
  {at: T.think + 1.05, name: 'tick'},
  {at: T.wa, name: 'whoosh', gain: 0.4},
  {at: T.waWord, name: 'pop', gain: 0.4},
  {at: T.waWord + 0.8, name: 'pop', gain: 0.45},
  {at: T.waSuppr, name: 'tick'},
  {at: T.waSuppr + 0.25, name: 'swipe'},
  {at: T.trace, name: 'whoosh', gain: 0.3},
  {at: T.supprime - 0.3, name: 'pop'},
  {at: T.notif, name: 'notif'},
  {at: T.deja, name: 'ding', gain: 0.4},
  {at: T.iphone, name: 'whoosh', gain: 0.3},
  {at: T.iphone + 1.0, name: 'pop', gain: 0.45},
  {at: T.annuler + 0.4, name: 'tick'},
  {at: T.annuler + 0.6, name: 'swipe'},
  {at: T.voit - 0.3, name: 'pop', gain: 0.4},
  {at: T.gmail, name: 'whoosh', gain: 0.3},
  {at: T.trente, name: 'tick'},
  {at: T.trente + 0.1, name: 'ding', gain: 0.45},
  {at: T.parametres + 0.35, name: 'tick'},
  {at: T.maintenant, name: 'impact', gain: 0.4},
  {at: T.b, name: 'whoosh'},
  {at: T.b + 0.1, name: 'ding', gain: 0.5},
  {at: T.ecris, name: 'type'},
  {at: T.avant - 0.3, name: 'bubble', gain: 0.4},
  {at: T.trois, name: 'whoosh', gain: 0.3},
  {at: T.reconnais, name: 'type'},
  {at: T.excuses, name: 'type'},
  {at: T.parler, name: 'type'},
  {at: T.phrases, name: 'ding', gain: 0.4},
  {at: T.pirate + 0.2, name: 'bubble'},
  {at: T.personne + 0.2, name: 'trombone', gain: 0.6},
  {at: T.gag + 0.1, name: 'type'},
  {at: T.gag + 1.0, name: 'type'},
  {at: T.envoyer - 0.02, name: 'sent'},
  {at: T.envoyer + 0.8, name: 'whoosh', gain: 0.3},
  {at: T.collegue - 0.5, name: 'buzz'},
  {at: T.collegue - 0.06, name: 'scratch'},
  {at: T.collegue + 0.1, name: 'boom', gain: 0.55},
  {at: T.cta, name: 'whoosh', gain: 0.35},
  {at: T.raconte, name: 'pop'},
];

export const Im01Audio: React.FC = () => (
  <>
    <VoiceTrack tl={TL} />
    <StoryMusic tl={TL} name="comedy" volume={0.32} duck={0.6} />
    <Sfx cues={CUES} />
  </>
);

// ---------------------------------------------------------------- helpers
const glide = (t: number, keys: [number, number[]][], d = 0.2): number[] => {
  let i = 0;
  keys.forEach(([a], k) => {
    if (t >= a) i = k;
  });
  const cur = keys[i][1];
  const prev = keys[Math.max(0, i - 1)][1];
  const p = i === 0 ? 1 : ease(t, keys[i][0], d);
  return cur.map((c, j) => prev[j] + (c - prev[j]) * p);
};
const inW = (t: number, wins: [number, number][]) => wins.some(([a, b]) => t >= a && t < b);
const look = (v: number[]) => v as [number, number];

// arm poses (local units of a bean; hands meet the desk / the phone)
const HOLD: [Arm, Arm] = [reach(-1, -40, -92), reach(1, 40, -92)];
const typing = (t: number, speed = 1): [Arm, Arm] => [reach(-1, -40, -92 + Math.sin(t * 26 * speed) * 5), reach(1, 40, -92 + Math.sin(t * 26 * speed + 2) * 5)];
const CHIN: [Arm, Arm] = [reach(-1, -26, -150), reach(1, 46, -92)];
const CHEEKS: [Arm, Arm] = [reach(-1, -100, -222, -1), reach(1, 100, -222, -1)];
const SHRUG: [Arm, Arm] = [reach(-1, -165, -185, -1), reach(1, 165, -185, -1)];
const POINT: [Arm, Arm] = [reach(-1, -60, -40), {a: 162, b: 16}];
const DESK_HANDS: [Arm, Arm] = [reach(-1, -70, -30), reach(1, 70, -30)];
const BOSS_HOLD: [Arm, Arm] = [reach(-1, -40, -88), reach(1, 40, -88)];
const bossTyping = (t: number): [Arm, Arm] => [reach(-1, -40, -88 + Math.sin(t * 24) * 5), reach(1, 40, -88 + Math.sin(t * 24 + 2) * 5)];
const BOSS_REST: [Arm, Arm] = [{a: 10, b: 0}, {a: 10, b: 0}];

/** back of a phone held with both hands, in bean-local units */
const phoneBack = (s: number, color: string, cx = 0, cy = -112, pw = 78, ph = 112) => (
  <g>
    <rect x={cx - pw / 2} y={cy - ph / 2} width={pw} height={ph} rx={14} fill={color} stroke={INK} strokeWidth={LW / s} />
    <circle cx={cx - pw / 2 + 17} cy={cy - ph / 2 + 17} r={7} fill={INK} />
  </g>
);

// ---------------------------------------------------------------- the cast over time (world shots)
type St = {face: BeanFace; look: [number, number]; arms: [Arm, Arm]; item?: 'both' | 'right'; sweat?: number; blush?: number; dy?: number; squash?: number};

const LK = {
  phone: [0.15, 0.85],
  boss: [0.88, -0.5],
  cam: [0, 0],
  sarah: [-0.9, -0.05],
  sarahPhone: [-0.85, 0.5],
  pillA: [-0.65, -0.75],
  pillB: [0.65, -0.75],
};

const toiAt = (t: number): St => {
  if (t < T.auChef - 0.15) return {face: 'smug', look: look(LK.phone), arms: HOLD, item: 'both'};
  if (t < T.auChef) return {face: 'neutral', look: look(LK.boss), arms: HOLD, item: 'both'};
  if (t < T.ecrit) return {face: t < T.vu ? 'shock' : 'worried', look: look(LK.boss), arms: t < T.vu ? HOLD : CHIN, item: t < T.vu ? 'both' : 'right', sweat: 2};
  if (t < T.arrete) return {face: 'puff', look: look(LK.boss), arms: HOLD, item: 'both', sweat: 1, squash: 1.03};
  if (t < T.recommence) return {face: t < T.arrete + 1.1 ? 'relief' : 'smile', look: look(LK.boss), arms: HOLD, item: 'both'};
  if (t < T.coeur) return {face: 'cringe', look: look(LK.boss), arms: HOLD, item: 'both', sweat: 3};
  if (t < T.quoi) return {face: 'panic', look: look(LK.cam), arms: HOLD, item: 'both', sweat: 3, blush: 0.6};
  if (t < T.wa) {
    let lk = glide(t, [
      [-1, LK.cam],
      [T.choix + 0.1, LK.pillA],
      [T.bCard, LK.pillB],
    ]);
    if (t >= T.think) lk = Math.floor((t - T.think) / 0.3) % 2 ? LK.pillB : LK.pillA;
    return {face: t < T.think ? 'shock' : 'panic', look: look(lk), arms: CHEEKS, sweat: 2, blush: 0.5};
  }
  if (t < T.b) return {face: 'focus', look: look(LK.cam), arms: POINT};
  if (t < T.pirate) return {face: 'tongue', look: look(LK.phone), arms: typing(t, t >= T.avant ? 1.6 : 1), item: 'both'};
  if (t < T.personne) return {face: 'smile', look: look(LK.cam), arms: SHRUG, sweat: 1, blush: 0.7};
  if (t < T.gag) return {face: 'cringe', look: look(LK.cam), arms: HOLD, item: 'both', sweat: 2};
  if (t < T.envoyer) return {face: 'tongue', look: look(LK.phone), arms: typing(t), item: 'both'};
  if (t < T.collegue) return {face: t < T.collegue - 0.25 ? 'relief' : 'neutral', look: look(LK.sarahPhone), arms: HOLD, item: 'both'};
  if (t < T.cta) return {face: 'worried', look: look(LK.sarah), arms: HOLD, item: 'both', sweat: 2, dy: 44 * ease(t, T.collegue, 0.4), squash: 0.95};
  return {face: 'cringe', look: look(LK.cam), arms: [{a: 150 + Math.sin(t * 9) * 16, b: 30}, reach(1, 46, -92)], item: 'right', sweat: 1, blush: 0.6};
};

const sarahAt = (t: number): St & {holding: boolean} => {
  if (t < T.personne) {
    const lk = t < T.auChef + 0.15 ? [-0.35, 0.9] : [0.9, 0.05];
    return {face: t < T.auChef + 0.15 ? 'neutral' : 'oh', look: look(lk), arms: DESK_HANDS, holding: false};
  }
  if (t < T.gag) return {face: 'deadpan', look: [0.9, 0.05], arms: DESK_HANDS, holding: false};
  if (t < T.collegue - 0.5) return {face: 'smile', look: [0.85, 0.3], arms: [reach(-1, -24, -150), reach(1, 70, -30)], holding: false};
  if (t < T.collegue) return {face: 'oh', look: [-0.5, 0.9], arms: DESK_HANDS, holding: false};
  return {face: 'smug', look: [0.35, 0.85], arms: [reach(-1, -36, -88), reach(1, 36, -88)], holding: true};
};

const bossAt = (t: number): St & {holding: boolean} => {
  const holding = (t >= T.auChef + 0.15 && t < T.pirate) || t >= T.cta + 100;
  const typingNow = inW(t, [
    [T.ecrit, T.arrete],
    [T.recommence, T.quoi],
    [T.avant - 0.3, T.trois],
  ]);
  const arms = holding ? (typingNow ? bossTyping(t) : BOSS_HOLD) : BOSS_REST;
  if (t < T.auChef - 0.4) return {face: 'neutral', look: [0.75, 0.55], arms, holding};
  if (t < T.auChef + 0.15) return {face: 'neutral', look: [-0.65, 0.85], arms, holding};
  if (t < T.elles - 0.2) return {face: 'focus', look: [0, 0.9], arms, holding};
  if (t < T.ecrit) return {face: 'smug', look: [0, 0.9], arms, holding};
  if (t < T.arrete) return {face: 'oh', look: [0, 0.9], arms, holding};
  if (t < T.recommence) return {face: 'smile', look: [-0.85, 0.45], arms, holding};
  if (t < T.b) return {face: 'oh', look: [0, 0.9], arms, holding};
  if (t < T.pirate) return {face: 'focus', look: [0, 0.9], arms, holding};
  if (t < T.gag) return {face: 'deadpan', look: [-0.9, 0.5], arms, holding};
  if (t < T.envoyer) return {face: 'neutral', look: [-0.9, 0.55], arms, holding};
  if (t < T.collegue) return {face: 'focus', look: [-0.9, 0.55], arms, holding};
  return {face: 'neutral', look: [-0.9, 0.5], arms, holding};
};

// ---------------------------------------------------------------- the open space (world space)
const World: React.FC<{t: number; solo?: boolean}> = ({t, solo}) => {
  const you = toiAt(t);
  const boss = bossAt(t);
  const sarah = sarahAt(t);
  const {you: Y, boss: B, sarah: S} = OFFICE;
  const yy = Y.y + (you.dy ?? 0);
  const youItem = you.item === 'both' ? phoneBack(Y.s, PHONE_BLUE) : you.item === 'right' ? phoneBack(Y.s, PHONE_BLUE, 52, -128, 70, 100) : undefined;
  const youProps = {x: Y.x, y: yy, s: Y.s, color: CAST.you.color, face: you.face, look: you.look, t, seed: 3, armL: you.arms[0], armR: you.arms[1], acc: {curl: true}, legs: false, flat: true, ext: 300, line: worldLine(Y.s), sweat: you.sweat ?? 0, blush: you.blush ?? 0, squash: you.squash ?? 1, item: youItem};
  const sarahProps = {x: S.x, y: S.y, s: S.s, color: CAST.colleague.color, face: sarah.face, look: sarah.look, t, seed: 7, armL: sarah.arms[0], armR: sarah.arms[1], acc: {bun: CAST.colleague.color, lashes: true}, legs: false, flat: true, ext: 300, line: worldLine(S.s), item: sarah.holding ? phoneBack(S.s, PHONE_PINK, 0, -106, 70, 100) : undefined};
  const typingYou = inW(t, [
    [T.ecris, T.pirate],
    [T.gag, T.envoyer],
  ]);
  const handsY = yy - 92 * Y.s;
  return (
    <>
      {!solo && <WallClock t={t} minutes={2 + (t / T.end) * 4} />}
      {!solo && (
        <>
      <Bean x={B.x} y={B.y} s={B.s} color={CAST.boss.color} face={boss.face} look={boss.look} t={t} seed={5} armL={boss.arms[0]} armR={boss.arms[1]} acc={{tie: COL.red, fangs: true}} legs={false} flat ext={300} line={worldLine(B.s)} item={boss.holding ? phoneBack(B.s, PHONE_SKY, 0, -112, 70, 100) : undefined} />
      <BossDesk />
      <LyingPhone x={OFFICE.bossPhone.x} y={OFFICE.bossPhone.y} t={t} color={PHONE_SKY} w={140} buzz={[[T.auChef - 0.42, T.auChef + 0.12]]} hidden={boss.holding} />
      <Chair {...OFFICE.chairSarah} />
      <Bean {...sarahProps} part="body" />
        </>
      )}
      <Chair {...OFFICE.chairYou} />
      <Bean {...youProps} part="body" />
      <FrontDesk />
      {!solo && <LyingPhone x={OFFICE.sarahPhone.x} y={OFFICE.sarahPhone.y} t={t} color={PHONE_PINK} buzz={[[T.collegue - 0.5, T.collegue - 0.02]]} hidden={sarah.holding} />}
      {!solo && <Bean {...sarahProps} part="arms" />}
      <Bean {...youProps} part="arms" />
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {typingYou && <Vibe x={Y.x} y={handsY} w={150} t={t} size={0.8} />}
        <Puff x={Y.x + 8} y={yy - 184 * Y.s} t={t} at={T.arrete + 0.15} dir={1} size={1} />
        <Puff x={Y.x + 8} y={yy - 184 * Y.s} t={t} at={T.envoyer + 0.85} dir={1} size={1} />
        <Shock x={Y.x + 118} y={yy - 470} t={t} at={T.collegue + 0.05} out={T.cta} side={1} />
        <Shock x={Y.x - 118} y={yy - 470} t={t} at={T.collegue + 0.12} out={T.cta} side={-1} />
        <Shock x={Y.x + 120} y={Y.y - 470} t={t} at={T.auChef} out={T.auChef + 1} side={1} />
        {t >= T.coeur && t < T.quoi && <BeatingHeart x={Y.x + 68 * Y.s} y={Y.y - 158 * Y.s} t={t} bpm={90 + 50 * ease(t, T.coeur, 1.8)} size={0.85} />}
      </svg>
      {/* « … » : he is typing */}
      {!solo && (
        <>
      <DotsBubble x={B.x - 40} y={B.y - 432} t={t} at={T.ecrit + 0.05} out={T.arrete - 0.05} size={0.95} dir={1} />
      <DotsBubble x={B.x - 40} y={B.y - 432} t={t} at={T.recommence} out={T.quoi - 0.05} size={0.95} dir={1} />
      <DotsBubble x={B.x - 40} y={B.y - 432} t={t} at={T.avant - 0.3} out={T.trois} size={0.95} dir={1} />
        </>
      )}
    </>
  );
};

const PHONE_BLUE = '#2F6BE0';
const PHONE_SKY = '#8FCBFF';
const PHONE_PINK = '#F7A1C4';

// ---------------------------------------------------------------- camera (world shots)
type View = {cx: number; cy: number; z: number};
const V = {
  WIDE: {cx: 537, cy: 900, z: 1.2},
  WIDE_IN: {cx: 530, cy: 915, z: 1.22},
  TWO: {cx: 712, cy: 860, z: 1.5},
  TWO_B: {cx: 712, cy: 870, z: 1.58},
  TWO_C: {cx: 712, cy: 880, z: 1.66},
  TOI: {cx: 558, cy: 905, z: 1.85},
  CHOICE: {cx: 558, cy: 860, z: 1.7},
};
const toScreen = (v: View, x: number, y: number): [number, number] => [540 + (x - v.cx) * v.z, 960 + (y - v.cy) * v.z];

// ---------------------------------------------------------------- close-up compositions (screen space)
const SL = 8; // ink line weight on screen
const bossAvatar = (size: number) => <MiniAvatar color={CAST.boss.color} size={size} tie />;
const youAvatar = (size: number) => <MiniAvatar color={CAST.you.color} size={size} curl />;

/** finger keys: [time, x, y] eased between; presses: [time, duration] */
type ThumbKeys = {pos: [number, number, number][]; press: [number, number][]};
const thumbState = (t: number, k: ThumbKeys) => {
  let i = 0;
  k.pos.forEach(([a], j) => {
    if (t >= a) i = j;
  });
  const [a, x, y] = k.pos[i];
  const [, px, py] = k.pos[Math.max(0, i - 1)];
  const p = i === 0 ? 1 : ease(t, a, 0.3);
  const press = k.press.reduce((m, [pa, d]) => Math.max(m, t < pa - 0.08 || t > pa + d + 0.1 ? 0 : t < pa ? (t - pa + 0.08) / 0.08 : t <= pa + d ? 1 : 1 - (t - pa - d) / 0.1), 0);
  const taps = k.press.reduce((m, [pa]) => Math.max(m, t >= pa && t < pa + 0.35 ? 1 - (t - pa) / 0.35 : 0), 0);
  return {tx: px + (x - px) * p, ty: py + (y - py) * p, press, taps};
};

/** your phone up close, your big eye on the left (like the storyboard), the thumb from the bottom right */
const PhoneShot: React.FC<{
  t: number;
  header?: boolean;
  msgs: BigMsg[];
  msgTop?: number;
  draft?: React.ComponentProps<typeof BigPhone>['draft'];
  menu?: React.ComponentProps<typeof BigPhone>['menu'];
  thumb: ThumbKeys;
  face: BeanFace;
  lk?: [number, number];
  zoom?: {z: number; ox: number; oy: number; tx: number; ty: number};
}> = ({t, header, msgs, msgTop, draft, menu, thumb, face, lk = [0.85, 0.15], zoom}) => {
  const th = thumbState(t, thumb);
  const s = 3.0;
  const inner = (
    <>
      <Bean x={-20} y={1564} s={s} color={CAST.you.color} face={face} look={lk} t={t} seed={3} acc={{curl: true}} legs={false} flat ext={400} line={SL / (10 * s)} armL={{a: 10}} armR={{a: 10}} part="body" />
      <BigPhone
        t={t}
        x={360}
        y={330}
        w={600}
        h={1080}
        rot={6}
        lw={SL}
        header={header ? {name: 'Le Chef', avatar: bossAvatar(62)} : undefined}
        msgs={msgs}
        msgTop={msgTop}
        draft={draft}
        menu={menu}
        overlay={
          <>
            <Mitt x={-6} y={640} r={64} color={CAST.you.color} rot={-6} lw={SL} />
            <Thumb tx={th.tx} ty={th.ty} press={th.press} taps={th.taps} color={CAST.you.color} scale={1.05} angle={-32} lw={SL} />
          </>
        }
      />
    </>
  );
  if (!zoom) return inner;
  return <div style={{position: 'absolute', inset: 0, transformOrigin: `${zoom.ox}px ${zoom.oy}px`, transform: `translate(${zoom.tx - zoom.ox}px, ${zoom.ty - zoom.oy}px) scale(${zoom.z})`}}>{inner}</div>;
};

/** you, peeking over your phone; the screen faces the viewer */
const PeekShot: React.FC<{t: number; at: number}> = ({t, at}) => {
  const s = 2.5;
  const gy = 1370;
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={150} y={1020} width={780} height={1000} rx={70} fill="#4A76DE" stroke={INK} strokeWidth={SL} />
      </svg>
      <Bean x={540} y={gy} s={s} color={CAST.you.color} face="shock" look={[0, 0.05]} t={t} seed={3} acc={{curl: true}} legs={false} flat ext={400} line={SL / (10 * s)} sweat={2} part="body" />
      <BigPhone
        t={t}
        x={230}
        y={800}
        w={620}
        h={1080}
        rot={-4}
        lw={SL}
        header={{name: 'Le Chef', avatar: bossAvatar(64), circleAt: at + 0.25}}
        msgs={[{id: 'm', from: 'me', text: MSG, at: -1, ticks: [[-1, 'single'], [T.coches, 'sent']]}]}
        overlay={
          <>
            <Mitt x={0} y={430} r={60} color={CAST.you.color} rot={8} lw={SL} />
            <Mitt x={620} y={430} r={60} color={CAST.you.color} rot={-8} lw={SL} />
          </>
        }
      />
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <Shock x={835} y={420} t={t} at={at + 0.05} side={1} size={1.5} lw={SL} />
        <Shock x={245} y={420} t={t} at={at + 0.12} side={-1} size={1.5} lw={SL} />
      </svg>
    </>
  );
};

/** the boss at his desk, his phone facing the viewer */
const BossShot: React.FC<{t: number; msgs: BigMsg[]; notif?: React.ComponentProps<typeof BigPhone>['notif']; face: BeanFace; lk: [number, number]}> = ({t, msgs, notif, face, lk}) => {
  const s = 2.3;
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={-40} y={1560} width={1160} height={500} fill="#D9C3A3" stroke={INK} strokeWidth={SL} />
        <rect x={-40} y={1560} width={1160} height={40} fill="#EADCC6" stroke={INK} strokeWidth={SL} />
      </svg>
      <Bean x={540} y={1250} s={s} color={CAST.boss.color} face={face} look={lk} t={t} seed={5} acc={{tie: COL.red, fangs: true}} legs={false} flat ext={400} line={SL / (10 * s)} part="body" />
      <BigPhone
        t={t}
        x={235}
        y={880}
        w={610}
        h={1060}
        rot={4}
        lw={SL}
        caseColor={PHONE_SKY}
        header={{name: 'Toi', avatar: youAvatar(64)}}
        msgs={msgs}
        notif={notif}
        overlay={
          <>
            <Mitt x={-2} y={420} r={60} color={CAST.boss.color} rot={8} lw={SL} />
            <Mitt x={612} y={420} r={60} color={CAST.boss.color} rot={-8} lw={SL} />
          </>
        }
      />
    </>
  );
};

/** you peeking over your laptop (mail settings) */
const LaptopScene: React.FC<{t: number}> = ({t}) => {
  const s = 2.2;
  return (
    <>
      <Bean x={540} y={990} s={s} color={CAST.you.color} face={t < T.trente ? 'focus' : 'smile'} look={[0, 0.2]} t={t} seed={3} acc={{curl: true}} legs={false} flat ext={400} line={SL / (10 * s)} part="body" />
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={-40} y={1110} width={1160} height={130} fill="#EFE6D9" stroke={INK} strokeWidth={SL} />
        <rect x={-40} y={1240} width={1160} height={800} fill="#F7F2EA" stroke={INK} strokeWidth={SL} />
      </svg>
      <LaptopShot t={t} x={90} y={470} w={900} moveAt={T.trente} saveAt={T.parametres + 0.35} lw={SL} />
      <Mitt x={230} y={478} r={50} color={CAST.you.color} rot={0} lw={SL} />
      <Mitt x={850} y={478} r={50} color={CAST.you.color} rot={0} lw={SL} />
    </>
  );
};

// ---------------------------------------------------------------- shots
type Kind = 'phoneLow' | 'wide' | 'peek' | 'two' | 'ticks' | 'toi' | 'choice' | 'whatsapp' | 'bossDel' | 'iphone' | 'bossUnsent' | 'laptop' | 'draft' | 'gagSend';
const SHOTS: [number, Kind, View?][] = [
  [-1, 'phoneLow'],
  [2.05, 'wide', V.WIDE],
  [T.auChef + 0.5, 'peek'],
  [T.elles - 0.2, 'two', V.TWO],
  [T.bleues - 0.05, 'ticks'],
  [T.ecrit, 'two', V.TWO],
  [T.arrete, 'two', V.TWO_B],
  [T.recommence, 'two', V.TWO_C],
  [T.coeur, 'toi', V.TOI],
  [T.quoi, 'choice', V.CHOICE],
  [T.wa, 'whatsapp'],
  [T.trace, 'bossDel'],
  [T.iphone, 'iphone'],
  [T.voit - 0.3, 'bossUnsent'],
  [T.gmail, 'laptop'],
  [T.maintenant - 0.1, 'toi', V.TOI],
  [T.b, 'two', V.TWO],
  [T.trois, 'draft'],
  [T.pirate, 'toi', V.TOI],
  [T.personne, 'wide', V.WIDE],
  [T.gag, 'wide', V.WIDE_IN],
  [T.envoyer - 0.75, 'gagSend'],
  [T.envoyer + 0.65, 'wide', V.WIDE_IN],
  [T.collegue, 'wide', V.WIDE],
  [T.cta, 'choice', V.CHOICE],
];
const shotAt = (t: number) => {
  let i = 0;
  SHOTS.forEach(([a], k) => {
    if (t >= a) i = k;
  });
  return {i, at: SHOTS[i][0], kind: SHOTS[i][1], view: SHOTS[i][2]};
};

const THUMB_REST: [number, number, number] = [-1, 470, 1180];
const MENU_ROW4: [number, number] = [520, 694];
const BUBBLE: [number, number] = [510, 330];
const SEND: [number, number] = [300, 968];

export const Im01: React.FC = () => {
  ensureStoryFonts();
  const f = useCurrentFrame();
  const t = f / FPS;
  const shot = shotAt(t);
  const sh = [shakeAt(t, T.auChef, 0.45, 14), shakeAt(t, T.quoi, 0.35, 9), shakeAt(t, T.collegue, 0.55, 18)].reduce((a, b) => ({x: a.x + b.x, y: a.y + b.y}), {x: 0, y: 0});

  let scene: React.ReactNode = null;
  let overlay: React.ReactNode = null;
  switch (shot.kind) {
    case 'wide':
    case 'two':
    case 'toi':
    case 'choice': {
      const base = shot.view!;
      const drift = 1 + Math.min(0.03, 0.007 * (t - shot.at));
      const v = {...base, z: base.z * drift};
      scene = (
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${540 - v.cx * v.z + sh.x}px, ${960 - v.cy * v.z + sh.y}px) scale(${v.z})`}}>
          <World t={t} solo={shot.kind === 'toi' || shot.kind === 'choice'} />
        </div>
      );
      const head = toScreen(v, OFFICE.you.x, OFFICE.you.y - 400 * OFFICE.you.s);
      if (shot.kind === 'choice' && t < T.cta) {
        overlay = (
          <>
            <Speech t={t} at={T.quoi} x={540} y={330} w={560} tail={[600, 380]} bg={COL.yellow} size={70} lw={SL} pad="18px 30px 22px">
              Tu fais quoi ?
            </Speech>
            <Pill t={t} at={T.choix + 0.1} x={400} y={392} letter="A" text="Supprimer pour tous" color={COL.pink} glow={t >= T.think && Math.floor((t - T.think) / 0.3) % 2 === 0 ? 1 : 0} />
            <Pill t={t} at={T.bCard} x={690} y={500} letter="B" text="Assumer" color={COL.mint} glow={t >= T.think && Math.floor((t - T.think) / 0.3) % 2 === 1 ? 1 : 0} />
          </>
        );
      }
      if (shot.kind === 'toi' && t >= T.pirate && t < T.personne) {
        overlay = (
          <Speech t={t} at={T.pirate + 0.2} x={540} y={470} w={760} tail={[head[0] + 40, head[1] - 30]} size={58} lw={SL}>
            On m’a piraté mon téléphone 😳
          </Speech>
        );
      }
      if (shot.kind === 'two' && t >= T.b && t < T.ecris) overlay = <Pill t={t} at={T.b + 0.05} out={T.ecris - 0.1} x={540} y={190} letter="B" text="Assumer ✓" color={COL.mint} />;
      if (shot.kind === 'choice' && t >= T.cta) {
        overlay = (
          <>
            <Pill t={t} at={T.raconte} x={540} y={176} letter="" text="Raconte en commentaire 👇" color={COL.yellow} />
            <Speech t={t} at={T.cta + 0.15} x={540} y={505} w={820} tail={[head[0] + 50, head[1] - 20]} size={56} lw={SL}>
              Et toi ? Ton pire message à la mauvaise personne ?
            </Speech>
          </>
        );
      }
      break;
    }
    case 'phoneLow':
      scene = (
        <PhoneShot
          t={t}
          msgs={[{id: 'm', from: 'me', text: MSG, at: T.send + 0.1, ticks: [[T.send + 0.5, 'single']]}]}
          msgTop={470}
          draft={{lines: [{text: MSG, at: -2, dur: 0.1}], sendAt: T.send}}
          thumb={{pos: [[-1, 340, 1010], [T.send - 0.15, SEND[0], SEND[1]], [T.send + 0.5, 430, 1150]], press: [[T.send, 0.16]]}}
          face={t < T.send + 0.15 ? 'smug' : 'smile'}
        />
      );
      break;
    case 'gagSend':
      scene = (
        <PhoneShot
          t={t}
          msgs={[{id: 'm', from: 'me', text: APOLOGY.join('\n'), at: T.envoyer + 0.1, ticks: [[T.envoyer + 0.45, 'single']]}]}
          msgTop={330}
          draft={{lines: APOLOGY.map((text, i) => ({text, at: T.gag + i * 0.4, dur: 0.3})), sendAt: T.envoyer}}
          thumb={{pos: [[-1, 360, 1040], [T.envoyer - 0.2, SEND[0], SEND[1]], [T.envoyer + 0.45, 430, 1150]], press: [[T.envoyer, 0.16]]}}
          face={t < T.envoyer + 0.15 ? 'tongue' : 'happy'}
        />
      );
      break;
    case 'peek':
      scene = <PeekShot t={t} at={shot.at} />;
      break;
    case 'ticks':
      scene = (
        <PhoneShot
          t={t}
          header
          msgs={[{id: 'm', from: 'me', text: MSG, at: -1, ticks: [[-1, 'sent'], [T.bleues + 0.08, 'read']]}]}
          thumb={{pos: [THUMB_REST], press: []}}
          face="shock"
          zoom={{z: 1.55, ox: 690, oy: 560, tx: 560, ty: 820}}
        />
      );
      break;
    case 'whatsapp':
      scene = (
        <PhoneShot
          t={t}
          header
          msgs={[{id: 'm', from: 'me', text: MSG, at: -1, ticks: [[-1, 'read']], deleted: T.waSuppr + 0.25, deletedText: '⊘ Vous avez supprimé ce message'}]}
          menu={{
            at: T.waWord + 0.8,
            out: T.waSuppr + 0.15,
            items: [
              {icon: '↩', label: 'Répondre'},
              {icon: '⧉', label: 'Copier'},
              {icon: '🗑', label: 'Supprimer pour moi'},
              {icon: '🗑', label: 'Supprimer pour tous', danger: true},
            ],
            hi: 3,
            hiAt: T.waWord + 1.6,
            tapAt: T.waSuppr,
          }}
          thumb={{pos: [THUMB_REST, [T.waWord + 0.05, BUBBLE[0], BUBBLE[1]], [T.waWord + 1.3, MENU_ROW4[0], MENU_ROW4[1]], [T.waSuppr + 0.45, 470, 1180]], press: [[T.waWord + 0.3, 0.5], [T.waSuppr, 0.15]]}}
          face="focus"
        />
      );
      overlay = (
        <>
          <Pill t={t} at={T.wa + 0.05} out={T.waWord - 0.1} x={540} y={170} letter="A" text="Supprimer pour tous" color={COL.pink} />
          <FactChip t={t} at={T.waWord} x={590} y={160} app="WhatsApp" value="2 jours" note="(et un peu plus)" color={COL.green} />
        </>
      );
      break;
    case 'bossDel':
      scene = (
        <BossShot
          t={t}
          msgs={[{id: 'm', from: 'them', text: MSG, at: -1, deleted: T.supprime - 0.3}]}
          notif={{at: T.notif, from: 'Toi', text: MSG, avatar: youAvatar(64)}}
          face={t < T.supprime - 0.3 ? 'neutral' : t < T.deja ? 'smug' : 'smile'}
          lk={t < T.deja ? [0.05, 0.9] : [0, 0]}
        />
      );
      break;
    case 'iphone':
      scene = (
        <PhoneShot
          t={t}
          header
          msgs={[{id: 'm', from: 'me', text: MSG, at: -1, ticks: [[-1, 'read']], unsent: T.annuler + 0.6, unsentNote: 'Tu as annulé l’envoi d’un message'}]}
          menu={{
            at: T.iphone + 1.0,
            out: T.annuler + 0.55,
            items: [
              {icon: '↩', label: 'Répondre'},
              {icon: '⧉', label: 'Copier'},
              {icon: '✎', label: 'Modifier'},
              {icon: '⟲', label: 'Annuler l’envoi', danger: true},
            ],
            hi: 3,
            hiAt: T.annuler - 0.2,
            tapAt: T.annuler + 0.4,
          }}
          thumb={{pos: [THUMB_REST, [T.iphone + 0.35, BUBBLE[0], BUBBLE[1]], [T.annuler - 0.5, MENU_ROW4[0], MENU_ROW4[1]], [T.annuler + 0.85, 470, 1180]], press: [[T.iphone + 0.55, 0.5], [T.annuler + 0.4, 0.15]]}}
          face={t < T.annuler + 0.6 ? 'focus' : 'smile'}
        />
      );
      overlay = <FactChip t={t} at={T.iphone + 0.3} x={590} y={160} app="iPhone" value="2 min" note="(iOS 16 et plus)" color={COL.sky} />;
      break;
    case 'bossUnsent':
      scene = (
        <BossShot
          t={t}
          msgs={[{id: 'm', from: 'them', text: MSG, at: -1, unsent: -1, unsentNote: 'Toi a annulé l’envoi d’un message'}]}
          face={t < T.fait ? 'deadpan' : 'smug'}
          lk={[0, 0]}
        />
      );
      break;
    case 'laptop':
      scene = <LaptopScene t={t} />;
      overlay = (
        <>
          <FactChip t={t} at={T.cinq} out={T.trente - 0.05} x={540} y={1180} app="Gmail" value="5 s" note="par défaut" color={COL.red} rot={-1} />
          <FactChip t={t} at={T.trente} x={540} y={1180} app="Gmail" value="30 s" note="dans les paramètres (ordinateur)" color={COL.green} rot={-1} />
        </>
      );
      break;
    case 'draft':
      scene = (
        <PhoneShot
          t={t}
          header
          msgs={[{id: 'm', from: 'me', text: MSG, at: -1, ticks: [[-1, 'read']]}]}
          draft={{
            lines: [
              {text: APOLOGY[0], at: T.reconnais, dur: 0.7},
              {text: APOLOGY[1], at: T.excuses, dur: 0.45},
              {text: APOLOGY[2], at: T.parler, dur: 0.5},
            ],
          }}
          thumb={{pos: [THUMB_REST], press: []}}
          face={t < T.phrases ? 'focus' : 'smile'}
        />
      );
      break;
  }

  return (
    <AbsoluteFill style={{background: '#FFFFFF', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: shot.kind === 'wide' || shot.kind === 'two' || shot.kind === 'toi' || shot.kind === 'choice' ? 'none' : `translate(${sh.x}px, ${sh.y}px)`}}>{scene}</div>
      {overlay}
      <Captions tl={TL} t={t} flat />
      {[T.auChef, T.collegue].map((at) => (
        <AbsoluteFill key={`fl${at}`} style={{background: '#fff', opacity: 0.5 * (1 - clamp01((t - at) / 0.16)) * (t >= at ? 1 : 0), pointerEvents: 'none'}} />
      ))}
    </AbsoluteFill>
  );
};

export const IM01_FRAMES = TL.frames;
