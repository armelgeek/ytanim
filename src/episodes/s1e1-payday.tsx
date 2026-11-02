import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {MusicTrack, SfxTrack} from '../components/AudioTrack';
import {Notification} from '../components/Hud';
import {CutFlash, Odometer} from '../components/md/Motion';
import {Pose, PoseKey, POSES} from '../components/poses';
import {IconName} from '../components/props/Icons';
import {RIG_HEIGHT, Rig} from '../components/Stickman';
import {ensureFonts} from '../lib/fonts';
import {formatValue, Lang, Txt, tx} from '../lib/i18n';
import {SfxCue, SfxName} from '../lib/sfx';
import {clamp, EASE, kick, pop, prog, shake} from '../lib/timing';
import {Action, Actor, ActorDef, actorState} from '../series/Actor';
import {CAST, CastMember, SERIES_TITLE} from '../series/cast';
import {
  BigLabel,
  BillBurst,
  BoughtItem,
  BudgetJar,
  Calendar,
  CalcInHand,
  Camera,
  Caption,
  CoinRain,
  LeakChip,
  Notes,
  PhoneInHand,
  PriceTag,
  QuestionMarks,
  Receipt,
  RingArc,
  SoloBackdrop,
  SpeechBubble,
  Stamp,
  strokeText,
  TitleCard,
  VHSRewind,
  World,
  DeltaFly,
  Pt,
} from '../series/fx';
import {LivingRoom} from '../series/LivingRoom';
import {balanceAt, Wallet, WalletEvent} from '../series/Wallet';
import {C, FONT, FPS} from '../theme';
import type {Episode} from './types';

ensureFonts();

// =====================================================================================
// MÊME SALAIRE — S1E1 « Le jour de paie »
// Jo (yellow) spends, Sam (blue) "is careful", Max (green) splits 50/30/20 on payday.
// Same 2 000 net, same 650 rent. Every number below adds up (see the asserts in scripts/qa-s1e1.mjs).
// =====================================================================================

const T = (s: number) => Math.round(s * FPS);
const L = (en: string, fr: string, es: string) => ({en, fr, es});

/** Scene starts (seconds). */
export const S = {hook: 0, title: 2.8, pay: 4.4, jo: 14.6, sam: 27.0, max: 37.5, lessonA: 49.5, lessonB: 57.5, punch: 68.3, cta: 74.8};
export const END = 81.3;

export const SALARY = 2000;
export const RENT = 650;
const GROUND = 1450;
const TRIO = 520;
const XJ = 200;
const XM = 490;
const XS = 780;
/** Trio wallets: Max's is raised so the three never collide (podium layout). */
const WY = {jo: 440, max: 310, sam: 440};

// ------------------------------------------------------------------ custom poses
const rad = (d: number) => (d * Math.PI) / 180;
/** Knee bend that puts the foot exactly on the ground (rig: thigh 72, shin 74). */
const kneeFor = (hipY: number, ul: number) => (Math.acos(clamp(-(hipY + 72 * Math.cos(rad(ul))) / 74, -1, 1)) * 180) / Math.PI - ul;
const SIT_FLOOR: Pose = {...POSES.floorSit, y: 118, torso: 18, head: 20, ua1: 55, la1: 35, ua2: 48, la2: 38, ul1: 120, ll1: kneeFor(-28, 120), ul2: 108, ll2: kneeFor(-28, 108)};
const KNEEL: Pose = {...POSES.kneel, y: 70};
const KNEEL_BEG: Pose = {...POSES.kneelBeg, y: 70, ua1: 88, la1: 45, ua2: 125, la2: 30}; // begging, face visible
const SPEND: Pose = {...POSES.spend, ua1: 98, la1: 6, ua2: -30, la2: 20, torso: 6, head: -6};
const SPEND_LOW: Pose = {...POSES.spend, ua1: 84, la1: 8, ua2: -20, la2: 18, torso: 8, head: 4};
const CALC: Pose = {...POSES.stand, ua1: 40, la1: 85, ua2: 10, la2: 70, head: 16, torso: 4};
// Profile characters: a FRONT arm raised above ~100° crosses the face. Joy and "raise your hand" poses
// therefore lift the BACK arm (drawn behind the head) and keep the front arm forward, below the face.
const POINT_UP: Pose = {...POSES.point, ua1: 120, la1: 0, head: -10, torso: -4};
const FIST_PUMP: Pose = {...POSES.stand, torso: -6, head: -10, ua1: 95, la1: 62, ua2: 165, la2: 14, ul1: 10, ul2: -10};
const HAND_UP: Pose = {...POSES.stand, head: 4, ua1: 20, la1: 40, ua2: 162, la2: 16};
const ARMS_WIDE: Pose = {...POSES.stand, torso: -4, head: -8, ua1: 78, la1: 22, ua2: 150, la2: 22};
const POINT_LOW: Pose = {...POSES.point, ua1: 62, la1: 0, head: 6};
const POINT_HIGH: Pose = {...POSES.point, ua1: 122, la1: -4, head: -8, torso: -4};

// ------------------------------------------------------------------ the money (all exact)
type Buy = {t: number; icon: IconName; label: Txt; price: number; day: number; side?: 1 | -1};

/** Jo: 1 350 after rent -> -85 on day 12. Times relative to S.jo. */
export const JO_BUYS: Buy[] = [
  {t: 1.8, icon: 'shoe', label: L('Sneakers', 'Baskets', 'Zapatillas'), price: 140, side: 1, day: 2},
  {t: 3.0, icon: 'burger', label: L('Takeout x4', 'Livraisons x4', 'Delivery x4'), price: 96, side: -1, day: 3},
  {t: 4.1, icon: 'gamepad', label: L('Video game', 'Jeu vidéo', 'Videojuego'), price: 70, side: 1, day: 4},
  {t: 5.2, icon: 'beer', label: L('Night out', 'Soirée', 'Fiesta'), price: 120, side: -1, day: 5},
  {t: 6.3, icon: 'tv', label: L('4 subscriptions', '4 abonnements', '4 suscripciones'), price: 45, side: 1, day: 7},
  {t: 7.4, icon: 'bill', label: L('Groceries + bills', 'Courses + factures', 'Compra + facturas'), price: 350, side: -1, day: 8},
  {t: 8.5, icon: 'plane', label: L('Weekend trip', 'Week-end', 'Escapada'), price: 300, side: 1, day: 10},
  {t: 9.6, icon: 'phone', label: L('Gadget on sale', 'Gadget en promo', 'Gadget en oferta'), price: 314, side: -1, day: 12},
];

/** Sam: small leaks, 1 350 -> 37 on day 18. Times relative to S.sam. */
export const SAM_LEAKS: Buy[] = (
  [
    {icon: 'bag', label: L('Groceries', 'Courses', 'Compra'), price: 260, day: 3},
    {icon: 'bill', label: L('Bills', 'Factures', 'Facturas'), price: 160, day: 4},
    {icon: 'car', label: L('Uber', 'Uber', 'Uber'), price: 65, day: 6},
    {icon: 'pizza', label: L('Restaurant', 'Resto', 'Restaurante'), price: 120, day: 7},
    {icon: 'burger', label: L('Takeout', 'Livraisons', 'Delivery'), price: 140, day: 9},
    {icon: 'coffee', label: L('Coffees', 'Cafés', 'Cafés'), price: 140, day: 11},
    {icon: 'tv', label: L('Subscriptions', 'Abonnements', 'Suscripciones'), price: 48, day: 13},
    {icon: 'laptop', label: L('Online buys', 'Achats web', 'Compras web'), price: 320, day: 15},
    {icon: 'ticket', label: L('Movies', 'Ciné', 'Cine'), price: 60, day: 18},
  ] as Omit<Buy, 't'>[]
).map((x, k) => ({...x, t: 1.6 + k * 0.62}));

/** Max: 50/30/20 of 2 000 = 1 000 needs (rent 650 included) / 600 wants / 400 savings. Relative to S.max. */
export const MAX_SAVE = {t: 2.0, amount: 400};
export const MAX_NEEDS: Buy[] = [
  {t: 3.4, icon: 'bag', label: L('Groceries', 'Courses', 'Compra'), price: 200, day: 3},
  {t: 4.1, icon: 'car', label: L('Transport', 'Transport', 'Transporte'), price: 75, day: 5},
  {t: 4.8, icon: 'bill', label: L('Bills', 'Factures', 'Facturas'), price: 75, day: 8},
];
export const MAX_WANTS: Buy[] = [
  {t: 6.0, icon: 'pizza', label: L('Pizza', 'Pizza', 'Pizza'), price: 25, day: 9},
  {t: 6.65, icon: 'ticket', label: L('Movies', 'Ciné', 'Cine'), price: 18, day: 11},
  {t: 7.3, icon: 'beer', label: L('Night out', 'Sortie', 'Salida'), price: 45, day: 14},
  {t: 7.95, icon: 'shoe', label: L('Clothes', 'Vêtements', 'Ropa'), price: 100, day: 16},
];
const NEEDS_BUDGET = SALARY * 0.5;
const WANTS_BUDGET = SALARY * 0.3;

const PAY_T = {jo: 4.9, sam: 5.2, max: 5.5};
const RENT_T = {jo: 11.9, sam: 12.2, max: 12.5};

export const EVENTS: Record<'jo' | 'sam' | 'max', WalletEvent[]> = {
  jo: [{t: PAY_T.jo, delta: SALARY}, {t: RENT_T.jo, delta: -RENT}, ...JO_BUYS.map((b) => ({t: S.jo + b.t + 0.3, delta: -b.price}))],
  sam: [{t: PAY_T.sam, delta: SALARY}, {t: RENT_T.sam, delta: -RENT}, ...SAM_LEAKS.map((b) => ({t: S.sam + b.t + 0.2, delta: -b.price}))],
  max: [
    {t: PAY_T.max, delta: SALARY},
    {t: RENT_T.max, delta: -RENT},
    {t: S.max + MAX_SAVE.t + 0.3, delta: -MAX_SAVE.amount},
    ...[...MAX_NEEDS, ...MAX_WANTS].map((b) => ({t: S.max + b.t + 0.3, delta: -b.price})),
  ],
};
export const FINAL = {
  jo: EVENTS.jo.reduce((a, e) => a + e.delta, 0),
  sam: EVENTS.sam.reduce((a, e) => a + e.delta, 0),
  max: EVENTS.max.reduce((a, e) => a + e.delta, 0),
};

// ------------------------------------------------------------------ roles = actor + its lines
type Line = {from: number; to: number; text: Txt; side?: 1 | -1};
export type Role = {a: ActorDef; lines?: Line[]; from?: number; to?: number};

const talk = (lines: Line[]): Action[] => lines.map((l) => ({type: 'talk' as const, from: T(l.from), to: T(l.to) - 3}));
const role = (a: Omit<ActorDef, 'actions'> & {actions?: Action[]}, lines: Line[] = [], from?: number, to?: number): Role => ({
  a: {...a, actions: [...(a.actions ?? []), ...talk(lines)]},
  lines,
  from,
  to,
});

const phone = (r: Rig) => <PhoneInHand x={r.hand1.x} y={r.hand1.y} glow />;
const calc = (display: string) => (r: Rig) => <CalcInHand x={r.hand1.x} y={r.hand1.y} display={display} />;
const holdIf = (f: number, a: number, b: number, h: (r: Rig) => React.ReactNode) => (f >= a && f < b ? h : undefined);

const Cast: React.FC<{roles: Role[]; f: number}> = ({roles, f}) => (
  <World>
    {roles.map((ro, i) => (ro.from !== undefined && f < ro.from) || (ro.to !== undefined && f > ro.to) ? null : <Actor key={i} a={ro.a} frame={f} />)}
  </World>
);

/** Speech bubbles anchored on the head (position taken at the line start so they never bounce). */
const Speech: React.FC<{roles: Role[]; f: number; lang: Lang}> = ({roles, f, lang}) => (
  <>
    {roles.flatMap((ro, i) =>
      (ro.lines ?? []).map((l, j) => {
        if (f < T(l.from) || f > T(l.to)) return null;
        const s0 = actorState(ro.a, T(l.from));
        const R = (46 * ro.a.size) / RIG_HEIGHT;
        const x = s0.head.x + s0.facing * R * 0.3;
        const y = ro.a.y - ro.a.size - 8;
        const text = tx(l.text, lang);
        const size = Math.min(52, Math.floor((900 - 60) / (text.length * 0.52)));
        return (
          <SpeechBubble key={`${i}-${j}`} x={x} y={y} text={text} frame={f} start={T(l.from)} end={T(l.to)} side={l.side ?? (x > 600 ? -1 : 1)} size={size} />
        );
      }),
    )}
  </>
);

const WalletAt: React.FC<{f: number; lang: Lang; who: 'jo' | 'sam' | 'max'; x: number; y: number; scale?: number; appearAt: number; fixed?: number}> = ({
  f,
  lang,
  who,
  x,
  y,
  scale = 0.85,
  appearAt,
  fixed,
}) => {
  const b = fixed !== undefined ? {v: fixed, lastAt: appearAt, lastDelta: 0} : balanceAt(EVENTS[who], f);
  return <Wallet frame={f} cast={CAST[who]} x={x} y={y} value={b.v} text={formatValue(Math.round(b.v), lang)} changedAt={b.lastAt} lastDelta={b.lastDelta} appearAt={appearAt} scale={scale} />;
};

const dayLabel = L('DAY', 'JOUR', 'DÍA');
const sym = (lang: Lang) => (lang === 'en' ? '$' : '€');
const money = (v: number, lang: Lang, signed = false) => formatValue(v, lang, 'money', signed);

// =====================================================================================
// SCENES
// =====================================================================================

// ---------------------------------------------------------------- 1. HOOK (day 18, night)
export const hookRoles = (): Role[] => [
  role({cast: CAST.jo, x: XJ, y: GROUND, size: TRIO, facing: 1, seed: 1, keys: [{at: 0, pose: KNEEL, face: 'sad'}], actions: [{type: 'tremble', from: 0, to: T(3), amount: 0.6}]}),
  role({cast: CAST.max, x: XM, y: GROUND, size: TRIO, facing: 1, seed: 2, keys: [{at: 0, pose: 'crossArms', face: 'smug'}], actions: [{type: 'sway', from: 0, to: T(3)}, {type: 'nod', from: T(1.0), to: T(1.7)}]}),
  role({cast: CAST.sam, x: XS, y: GROUND, size: TRIO, facing: -1, seed: 3, keys: [{at: 0, pose: 'handsOnHead', face: 'shock'}], actions: [{type: 'tremble', from: 0, to: T(3), amount: 0.8}]}),
];

const HookScene: React.FC<{f: number; lang: Lang}> = ({f, lang}) => {
  const rw = T(2.3);
  // last half second: the whole scene plays backwards (VHS rewind to payday)
  const lf = f < rw ? f : Math.max(0, rw - (f - rw) * 4);
  const roles = hookRoles();
  let z = 1 + 0.05 * prog(lf, 0, rw, EASE.inOut);
  z *= kick(lf, T(0.3), 0.025, 10) * kick(lf, T(0.6), 0.025, 10) * kick(lf, T(0.9), 0.04, 12);
  const jit = f >= rw ? {x: Math.sin(f * 2.3) * 14, r: Math.sin(f * 1.7) * 0.5} : {x: 0, r: 0};
  return (
    <>
      <Camera cam={{z, x: jit.x, r: jit.r}}>
        <LivingRoom night frame={lf} />
        <Cast roles={roles} f={lf} />
        <WalletAt f={lf} lang={lang} who="jo" fixed={FINAL.jo} x={XJ} y={WY.jo} appearAt={T(0.3)} scale={1.1} />
        <WalletAt f={lf} lang={lang} who="sam" fixed={FINAL.sam} x={XS} y={WY.sam} appearAt={T(0.6)} scale={1.1} />
        <WalletAt f={lf} lang={lang} who="max" fixed={FINAL.max} x={XM} y={WY.max} appearAt={T(0.9)} scale={1.1} />
      </Camera>
      <BigLabel frame={lf} at={T(0.05)} text={tx(L('SAME SALARY.', 'MÊME SALAIRE.', 'MISMO SUELDO.'), lang)} y={570} size={112} />
      <BigLabel frame={lf} at={T(0.5)} text={tx(L('ON THE 18TH', 'LE 18 DU MOIS', 'EL DÍA 18'), lang)} y={690} size={64} color={C.gold} />
      <Caption frame={lf} from={T(1.3)} to={rw + 8} text={tx(L('Why is only {one} of them calm?', 'Pourquoi un {seul} est serein ?', '¿Por qué solo {uno} está tranquilo?'), lang)} />
      <VHSRewind frame={f} at={rw} dur={T(S.title) - rw} label={tx(L('1ST OF THE MONTH', '1ER DU MOIS', 'DÍA 1 DEL MES'), lang)} />
    </>
  );
};

// ---------------------------------------------------------------- 2. TITLE
const TitleScene: React.FC<{f: number; lang: Lang}> = ({f, lang}) => (
  <>
    <AbsoluteFill style={{background: '#0d0f1a'}} />
    <TitleCard
      frame={f}
      at={T(S.title)}
      until={T(S.pay) + 1}
      title={tx(SERIES_TITLE, lang)}
      episode={tx(L('EPISODE 1', 'ÉPISODE 1', 'EPISODIO 1'), lang)}
      subtitle={tx(L('Payday', 'Le jour de paie', 'El día de paga'), lang)}
      cast={[CAST.jo, CAST.max, CAST.sam]}
    />
  </>
);

// ---------------------------------------------------------------- 3. PAYDAY + RENT (day 1)
export const payRoles = (f: number): Role[] => {
  const jo: Line[] = [
    {from: 5.8, to: 7.0, text: L('PARTY TIME!', 'C’EST LA FÊTE !', '¡HOY HAY FIESTA!')},
    {from: 9.4, to: 10.3, text: L('The what?', 'La quoi ?', '¿La qué?')},
    {from: 12.0, to: 13.2, text: L('NOOO!', 'NOOON !', '¡NOOO!')},
  ];
  const sam: Line[] = [
    {from: 7.0, to: 8.1, text: L('Phew… finally.', 'Ouf… enfin.', 'Uf… por fin.')},
    {from: 9.4, to: 10.3, text: L('The what?', 'La quoi ?', '¿La qué?')},
  ];
  const max: Line[] = [{from: 8.1, to: 9.4, text: L('Me: 50/30/20.', 'Moi : 50/30/20.', 'Yo: 50/30/20.')}];
  const lord: Line[] = [{from: 11.1, to: 12.4, text: L('RENT!', 'LE LOYER !', '¡EL ALQUILER!'), side: -1}];
  return [
    role(
      {
        cast: CAST.jo,
        x: XJ,
        y: GROUND,
        size: TRIO,
        facing: 1,
        seed: 1,
        keys: [
          {at: T(4.4), pose: 'phone', face: 'tired'},
          {at: T(PAY_T.jo - 0.4), pose: 'shock', face: 'shock'},
          {at: T(5.7), pose: FIST_PUMP, face: 'happy'},
          {at: T(6.6), pose: ARMS_WIDE, face: 'happy'},
          {at: T(9.3), pose: 'shrug', face: 'neutral'},
          {at: T(10.7), pose: 'shock', face: 'shock'},
          {at: T(11.9), pose: KNEEL_BEG, face: 'sad'},
          {at: T(13.3), pose: 'sad', face: 'sad'},
        ],
        actions: [
          {type: 'jump', from: T(5.7), to: T(6.5)},
          {type: 'dance', from: T(6.6), to: T(8.8), amount: 0.7},
          {type: 'tremble', from: T(12.0), to: T(13.2), amount: 0.8},
        ],
        holding: holdIf(f, 0, T(5.7), phone),
      },
      jo,
    ),
    role(
      {
        cast: CAST.max,
        x: XM,
        y: GROUND,
        size: TRIO,
        facing: [
          {at: 0, f: 1},
          {at: T(9.3), f: -1},
          {at: T(10.6), f: 1},
        ],
        seed: 2,
        keys: [
          {at: T(4.4), pose: 'phone', face: 'neutral'},
          {at: T(PAY_T.max), pose: 'thumbsUp', face: 'smug'},
          {at: T(7.9), pose: CALC, face: 'smug'},
          {at: T(9.4), pose: 'crossArms', face: 'smug'},
          {at: T(10.7), pose: 'stand', face: 'neutral'},
          {at: T(RENT_T.max), pose: 'thumbsUp', face: 'smug'},
          {at: T(13.4), pose: 'crossArms', face: 'smug'},
        ],
        actions: [
          {type: 'nod', from: T(PAY_T.max), to: T(PAY_T.max + 0.6)},
          {type: 'nod', from: T(RENT_T.max), to: T(RENT_T.max + 0.6)},
          {type: 'sway', from: T(9.4), to: T(14.6)},
        ],
        holding: f < T(PAY_T.max) ? phone : holdIf(f, T(7.9), T(9.4), calc('50/30/20')),
      },
      max,
    ),
    role(
      {
        cast: CAST.sam,
        x: [
          {at: T(10.6), x: XS},
          {at: T(11.1), x: XS - 80},
        ],
        y: GROUND,
        size: TRIO,
        facing: [
          {at: 0, f: -1},
          {at: T(10.6), f: 1},
          {at: T(13.0), f: -1},
        ],
        seed: 3,
        keys: [
          {at: T(4.4), pose: 'phone', face: 'tired'},
          {at: T(PAY_T.sam - 0.4), pose: 'shock', face: 'shock'},
          {at: T(5.8), pose: 'relaxed', face: 'happy'},
          {at: T(9.3), pose: 'shrug', face: 'neutral'},
          {at: T(10.7), pose: 'shock', face: 'shock'},
          {at: T(RENT_T.sam), pose: 'facepalm', face: 'sad'},
          {at: T(13.4), pose: 'sad', face: 'sad'},
        ],
        actions: [
          {type: 'walk', from: T(10.6), to: T(11.1)},
          {type: 'tremble', from: T(10.7), to: T(11.6), amount: 0.6},
        ],
        holding: holdIf(f, 0, T(5.8), phone),
      },
      sam,
    ),
    role(
      {
        cast: CAST.landlord,
        x: [
          {at: T(10.2), x: 1290},
          {at: T(11.0), x: 990},
          {at: T(13.4), x: 990},
          {at: T(14.6), x: 1380},
        ],
        y: GROUND - 6,
        size: 610,
        facing: [
          {at: 0, f: -1},
          {at: T(13.4), f: 1},
        ],
        seed: 4,
        keys: [
          {at: T(10.2), pose: 'stand', face: 'smug'},
          {at: T(11.0), pose: POINT_HIGH, face: 'angry'},
          {at: T(12.0), pose: 'proud', face: 'smug'},
          {at: T(12.8), pose: 'thumbsUp', face: 'happy'},
          {at: T(13.4), pose: 'stand', face: 'happy'},
        ],
        actions: [
          {type: 'walk', from: T(10.2), to: T(11.0)},
          {type: 'walk', from: T(13.4), to: T(14.6)},
        ],
      },
      lord,
      T(10.2),
    ),
  ];
};

const PayScene: React.FC<{f: number; lang: Lang}> = ({f, lang}) => {
  const roles = payRoles(f);
  const z = (1 + 0.035 * prog(f, T(S.pay), T(10), EASE.inOut)) * kick(f, T(11.1), 0.07, 16);
  const sh = shake(f, T(11.1), 14, 12);
  const chest = (x: number): Pt => ({x: x + 40, y: GROUND - 330});
  const lordChest: Pt = {x: 960, y: GROUND - 360};
  const pays = [
    {who: 'jo' as const, x: XJ},
    {who: 'sam' as const, x: XS},
    {who: 'max' as const, x: XM},
  ];
  return (
    <>
      <Camera cam={{z, x: sh.x, y: sh.y, r: sh.r}}>
        <LivingRoom frame={f} />
        <Cast roles={roles} f={f} />
        <World>
          {pays.map((p) => (
            <BillBurst key={p.who} frame={f} at={T(RENT_T[p.who]) - 2} from={{x: p.x, y: WY[p.who] - 30}} to={lordChest} n={4} dur={14} arc={140} sym={sym(lang)} seed={p.x} />
          ))}
        </World>
        <WalletAt f={f} lang={lang} who="jo" x={XJ} y={WY.jo} appearAt={T(PAY_T.jo)} scale={1} />
        <WalletAt f={f} lang={lang} who="sam" x={XS} y={WY.sam} appearAt={T(PAY_T.sam)} scale={1} />
        <WalletAt f={f} lang={lang} who="max" x={XM} y={WY.max} appearAt={T(PAY_T.max)} scale={1} />
        {pays.map((p) => (
          <React.Fragment key={p.who}>
            <DeltaFly frame={f} at={T(PAY_T[p.who]) - 16} text={money(SALARY, lang, true)} color={C.green} from={chest(p.x)} to={{x: p.x, y: WY[p.who] - 40}} hold={5} dur={11} size={58} arc={30} />
            <DeltaFly frame={f} at={T(RENT_T[p.who])} text={money(-RENT, lang)} color={C.red} from={{x: p.x, y: WY[p.who] + 50}} to={lordChest} hold={8} dur={14} size={54} arc={80} />
          </React.Fragment>
        ))}
        <Speech roles={roles} f={f} lang={lang} />
      </Camera>
      <BigLabel frame={f} at={T(4.5)} text={tx(L('1ST OF THE MONTH', 'LE 1ER DU MOIS', 'DÍA 1 DEL MES'), lang)} y={570} size={88} />
      <Caption frame={f} from={T(12.9)} to={T(S.jo)} text={tx(L('Rent: a {NEED}.', 'Le loyer : un {BESOIN}.', 'El alquiler: una {NECESIDAD}.'), lang)} />
    </>
  );
};

// ---------------------------------------------------------------- 4. JO (yellow) — the spree
const SOLO_SIZE = 740;
const JO_PILE: Record<string, Pt[]> = {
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
const joItemPos = (b: Buy): Pt => (b.side === 1 ? {x: 830, y: 900} : {x: 240, y: 900});
const joPile = (k: number): Pt => {
  const b = JO_BUYS[k];
  const sameSide = JO_BUYS.slice(0, k).filter((x) => x.side === b.side).length;
  return JO_PILE[b.side === 1 ? 'R' : 'L'][sameSide % 4];
};

export const joRoles = (): Role[] => {
  const r = (x: number) => T(S.jo + x);
  const keys: PoseKey[] = [{at: r(0), pose: FIST_PUMP, face: 'happy'}];
  const after = [FIST_PUMP, ARMS_WIDE, HAND_UP, 'thumbsUp'] as const;
  JO_BUYS.forEach((b, k) => {
    keys.push({at: r(b.t) - 3, pose: SPEND, face: 'happy'});
    if (k < JO_BUYS.length - 1) keys.push({at: r(b.t) + 16, pose: after[k % 4], face: 'happy'});
  });
  keys.push({at: r(10.0), pose: 'shock', face: 'shock'}, {at: r(10.8), pose: SIT_FLOOR, face: 'sad'});
  const lines: Line[] = [
    {from: S.jo + 0.2, to: S.jo + 1.5, text: L('Crazy month!', 'Mois de folie !', '¡Mes de locura!')},
    {from: S.jo + 2.0, to: S.jo + 3.4, text: L('It’s an investment!', 'C’est un investissement !', '¡Es una inversión!')},
    {from: S.jo + 5.3, to: S.jo + 6.5, text: L('Drinks on me!', 'Tournée générale !', '¡Ronda para todos!')},
  ];
  return [
    role(
      {
        cast: CAST.jo,
        x: 540,
        y: GROUND,
        size: SOLO_SIZE,
        facing: [{at: 0, f: 1}, ...JO_BUYS.map((b) => ({at: r(b.t) - 4, f: b.side ?? 1})), {at: r(10.0), f: 1}],
        seed: 1,
        keys,
        actions: [
          {type: 'dance', from: r(0.1), to: r(1.6)},
          {type: 'dance', from: r(5.4), to: r(6.2)},
          {type: 'jump', from: r(8.6), to: r(9.3), amount: 0.8},
          {type: 'tremble', from: r(10.0), to: r(10.8)},
          {type: 'pop', from: r(10.8), to: r(11.3)},
        ],
      },
      lines,
    ),
  ];
};

const JoScene: React.FC<{f: number; lang: Lang}> = ({f, lang}) => {
  const r = (x: number) => T(S.jo + x);
  const roles = joRoles();
  let z = 1 + 0.06 * prog(f, r(0), r(10), EASE.inOut);
  JO_BUYS.forEach((b) => (z *= kick(f, r(b.t) + 9, 0.02, 10)));
  z *= kick(f, r(10.2), 0.08, 16);
  const sh = shake(f, r(10.2), 16, 16);
  const wallet: Pt = {x: 600, y: 390};
  const items = JO_BUYS.map((b, k) => ({b, k, at: r(b.t), pileAt: r(b.t) + 26}));
  const item = (it: (typeof items)[number]) => <BoughtItem key={it.k} frame={f} at={it.at} icon={it.b.icon} pos={joItemPos(it.b)} pile={joPile(it.k)} pileAt={it.pileAt} />;
  return (
    <>
      <Camera cam={{z, x: sh.x, y: sh.y, r: sh.r, oy: 1100}}>
        <SoloBackdrop frame={f} cast={CAST.jo} pattern="rays" groundY={GROUND} />
        <World>{items.filter((it) => f >= it.pileAt + 12).map(item)}</World>
        <Cast roles={roles} f={f} />
        <World>
          {items.filter((it) => f < it.pileAt + 12).map(item)}
          {items.map((it) => (
            <BillBurst key={it.k} frame={f} at={it.at + 2} from={{x: wallet.x, y: wallet.y - 30}} to={joItemPos(it.b)} n={3} dur={12} arc={90} sym={sym(lang)} seed={it.k + 10} />
          ))}
        </World>
        {items.map((it) => (
          <PriceTag
            key={it.k}
            frame={f}
            at={it.at}
            until={it.at + 30}
            x={it.b.side === 1 ? 790 : 240}
            y={975}
            label={tx(it.b.label, lang)}
            price={money(-it.b.price, lang)}
          />
        ))}
        <Speech roles={roles} f={f} lang={lang} />
      </Camera>
      <Calendar frame={f} appearAt={r(0)} label={tx(dayLabel, lang)} days={[{at: r(0), n: 1}, ...JO_BUYS.map((b) => ({at: r(b.t) - 4, n: b.day}))]} />
      <WalletAt f={f} lang={lang} who="jo" x={wallet.x} y={wallet.y} scale={1.2} appearAt={r(0)} />
      <Stamp frame={f} at={r(2.7)} until={r(3.6)} text={tx(L('NOPE.', 'NON.', 'NO.'), lang)} x={800} y={565} size={60} rot={12} />
      <Caption frame={f} from={r(7.6)} to={r(9.1)} text={tx(L('Oh right… he also needs to {eat}.', 'Ah oui… il faut aussi {manger}.', 'Ah, sí… también hay que {comer}.'), lang)} />
      <Stamp frame={f} at={r(10.2)} until={T(S.sam)} text={tx(L('OVERDRAWN', 'DÉCOUVERT', 'EN ROJO'), lang)} x={520} y={600} size={100} fill />
      <Caption frame={f} from={r(10.9)} to={T(S.sam)} hl={C.red} text={tx(L('Day 12: {already overdrawn}.', 'Jour 12 : {déjà à découvert}.', 'Día 12: {ya en números rojos}.'), lang)} />
    </>
  );
};

// ---------------------------------------------------------------- 5. SAM (blue) — the small leaks
const SAM_X = 620;
export const samRoles = (f: number): Role[] => {
  const r = (x: number) => T(S.sam + x);
  const lines: Line[] = [
    {from: S.sam + 0.2, to: S.sam + 1.7, text: L('Me? I’m careful.', 'Moi, je fais attention.', 'Yo tengo cuidado.')},
    {from: S.sam + 7.0, to: S.sam + 8.6, text: L('BUT I BOUGHT NOTHING!', 'MAIS J’AI RIEN ACHETÉ !', '¡PERO SI NO COMPRÉ NADA!')},
  ];
  return [
    role(
      {
        cast: CAST.sam,
        x: SAM_X,
        y: GROUND,
        size: SOLO_SIZE,
        facing: 1,
        seed: 3,
        keys: [
          {at: r(0), pose: 'crossArms', face: 'smug'},
          {at: r(1.5), pose: 'relaxed', face: 'smug'},
          {at: r(3.2), pose: 'phone', face: 'neutral'},
          {at: r(4.8), pose: 'relaxed', face: 'happy'},
          {at: r(6.9), pose: 'handsOnHead', face: 'shock'},
          {at: r(8.7), pose: 'shrug', face: 'sad'},
        ],
        actions: [
          {type: 'sway', from: r(1.5), to: r(6.8)},
          {type: 'nod', from: r(4.8), to: r(6.6), amount: 0.5},
          {type: 'tremble', from: r(6.9), to: r(8.0)},
          {type: 'pop', from: r(6.9), to: r(7.3)},
        ],
        holding: holdIf(f, r(3.2), r(4.8), phone),
      },
      lines,
    ),
  ];
};

const SamScene: React.FC<{f: number; lang: Lang}> = ({f, lang}) => {
  const r = (x: number) => T(S.sam + x);
  const roles = samRoles(f);
  const z = (1 + 0.06 * prog(f, r(0), r(6.9), EASE.inOut)) * kick(f, r(6.9), 0.06, 14);
  const sh = shake(f, r(6.9), 12, 10);
  const wallet: Pt = {x: SAM_X, y: 390};
  const st = actorState(roles[0].a, f);
  const R = (46 * SOLO_SIZE) / RIG_HEIGHT;
  const mouth = {x: st.head.x + R * 1.05, y: st.head.y + R * 1.3};
  const total = SAM_LEAKS.reduce((a, l) => a + l.price, 0);
  return (
    <>
      <Camera cam={{z, x: sh.x, y: sh.y, r: sh.r, oy: 1100}}>
        <SoloBackdrop frame={f} cast={CAST.sam} pattern="grid" groundY={GROUND} />
        <World>
          {SAM_LEAKS.map((l, k) => (
            <BillBurst key={k} frame={f} at={r(l.t) - 12} from={{x: wallet.x - 20, y: wallet.y - 10}} to={{x: 500, y: 1010 + (k % 3) * 90}} n={1} dur={12} arc={30} sym={sym(lang)} seed={k + 40} w={70} />
          ))}
        </World>
        {SAM_LEAKS.map((l, k) => (
          <LeakChip key={k} frame={f} at={r(l.t)} icon={l.icon} label={tx(l.label, lang)} price={money(-l.price, lang)} from={{x: 500, y: 1010 + (k % 3) * 90}} to={{x: 200, y: 860 + (k % 3) * 150}} />
        ))}
        <Cast roles={roles} f={f} />
        <World>
          <Notes frame={f} from={r(1.6)} to={r(3.2)} x={mouth.x} y={mouth.y} color={CAST.sam.light} />
          <Notes frame={f} from={r(4.9)} to={r(6.8)} x={mouth.x} y={mouth.y} color={CAST.sam.light} />
        </World>
        <Speech roles={roles} f={f} lang={lang} />
      </Camera>
      <Calendar frame={f} appearAt={r(0)} label={tx(dayLabel, lang)} days={[{at: r(0), n: 2}, ...SAM_LEAKS.map((l) => ({at: r(l.t) - 2, n: l.day}))]} />
      <WalletAt f={f} lang={lang} who="sam" x={wallet.x} y={wallet.y} scale={1.2} appearAt={r(0)} />
      <QuestionMarks frame={f} from={r(8.6)} to={T(S.max)} x={SAM_X} y={640} r={150} />
      <Receipt
        frame={f}
        at={r(8.5)}
        x={60}
        y={430}
        w={380}
        title={tx(L('THIS MONTH', 'TICKET DU MOIS', 'TICKET DEL MES'), lang)}
        lines={SAM_LEAKS.map((l) => ({label: tx(l.label, lang), amount: money(-l.price, lang)}))}
        total={{label: 'TOTAL', amount: money(-total, lang)}}
      />
      <Caption
        frame={f}
        from={r(8.7)}
        to={T(S.max)}
        hl={C.red}
        text={tx(L(`18 days of “small” expenses: {${money(total, 'en')}}`, `18 jours de « petites » dépenses : {${money(total, 'fr')}}`, `18 días de gastos «pequeños»: {${money(total, 'es')}}`), lang)}
      />
    </>
  );
};

// ---------------------------------------------------------------- 6. MAX (green) — 3 jars on payday
const MAX_SIZE = 640;
const JARS = {needs: {x: 250, color: '#ff9a1f'}, wants: {x: 515, color: '#ff6fae'}, save: {x: 780, color: C.green}};
const JAR_Y = 585;
export const maxRoles = (): Role[] => {
  const r = (x: number) => T(S.max + x);
  const keys: PoseKey[] = [
    {at: r(0), pose: 'relaxed', face: 'smug'},
    {at: r(0.9), pose: HAND_UP, face: 'happy'},
    {at: r(2.0), pose: POINT_UP, face: 'smug'},
    {at: r(2.5), pose: 'thumbsUp', face: 'happy'},
  ];
  MAX_NEEDS.forEach((b) => keys.push({at: r(b.t) - 3, pose: SPEND_LOW, face: 'neutral'}, {at: r(b.t) + 10, pose: 'relaxed', face: 'smug'}));
  keys.push({at: r(5.2), pose: 'shrug', face: 'happy'});
  MAX_WANTS.forEach((b) => keys.push({at: r(b.t) - 3, pose: SPEND_LOW, face: 'happy'}, {at: r(b.t) + 10, pose: FIST_PUMP, face: 'happy'}));
  keys.push({at: r(8.5), pose: 'proud', face: 'smug'}, {at: r(10.3), pose: 'crossArms', face: 'wink'});
  const lines: Line[] = [
    {from: S.max + 0.2, to: S.max + 1.8, text: L('Payday: 3 jars.', 'Jour de paie : 3 pots.', 'Día de paga: 3 botes.')},
    {from: S.max + 5.3, to: S.max + 6.8, text: L('The rest? I enjoy it!', 'Et le reste ? Je me fais plaisir !', '¿Y el resto? ¡A disfrutar!')},
    {from: S.max + 8.6, to: S.max + 10.2, text: L('No guilt: it’s planned.', 'Sans culpabilité : c’est prévu.', 'Sin culpa: está previsto.')},
  ];
  const joLine: Line[] = [{from: S.max + 10.5, to: S.max + 12.0, text: L('How does he do it?!', 'Comment il fait ?!', '¿¡Cómo lo hace!?'), side: 1}];
  return [
    role(
      {
        cast: CAST.max,
        x: 540,
        y: GROUND,
        size: MAX_SIZE,
        facing: [
          {at: 0, f: 1},
          {at: r(3.3), f: -1},
          {at: r(5.2), f: 1},
        ],
        seed: 2,
        keys,
        actions: [
          {type: 'dance', from: r(7.35), to: r(7.9), amount: 0.8},
          {type: 'nod', from: r(8.8), to: r(9.4)},
          {type: 'sway', from: r(10.2), to: r(12)},
        ],
      },
      lines,
    ),
    role(
      {
        cast: CAST.jo,
        x: [
          {at: r(10.0), x: -140},
          {at: r(10.5), x: 110},
        ],
        y: GROUND,
        size: MAX_SIZE,
        facing: 1,
        seed: 1,
        keys: [{at: r(10.0), pose: 'shock', face: 'shock'}],
        actions: [{type: 'tremble', from: r(10.5), to: r(12), amount: 0.5}],
      },
      joLine,
      r(10.0),
    ),
    role(
      {
        cast: CAST.sam,
        x: [
          {at: r(10.1), x: 1230},
          {at: r(10.6), x: 975},
        ],
        y: GROUND,
        size: MAX_SIZE,
        facing: -1,
        seed: 3,
        keys: [{at: r(10.1), pose: 'handsOnHead', face: 'shock'}],
        actions: [{type: 'tremble', from: r(10.6), to: r(12), amount: 0.5}],
      },
      [],
      r(10.1),
    ),
  ];
};

const JarLabel: React.FC<{f: number; at: number; x: number; name: string; amount: string; color: string; glow?: number}> = ({f, at, x, name, amount, color, glow = 0}) => {
  if (f < at) return null;
  const s = Math.min(1, pop(f, at + 3, 280, 14));
  return (
    <div style={{position: 'absolute', left: x, top: JAR_Y + 12, transform: `translateX(-50%) scale(${s})`, transformOrigin: '50% 0', display: 'flex', flexDirection: 'column', alignItems: 'center', whiteSpace: 'nowrap'}}>
      <div style={{fontFamily: FONT.ui, fontWeight: 900, fontSize: 26, color, letterSpacing: 1, textShadow: '0 2px 6px #000'}}>{name}</div>
      <div style={{fontFamily: FONT.display, fontSize: 48, lineHeight: 1.05, color: '#fff', ...strokeText(8), filter: glow ? `drop-shadow(0 0 ${12 * glow}px ${color})` : undefined}}>{amount}</div>
    </div>
  );
};

const MaxScene: React.FC<{f: number; lang: Lang}> = ({f, lang}) => {
  const r = (x: number) => T(S.max + x);
  const roles = maxRoles();
  const z = (1 + 0.05 * prog(f, r(0), r(10), EASE.inOut)) * kick(f, r(2.3), 0.04, 12) * kick(f, r(8.8), 0.04, 12);
  const wallet: Pt = {x: 600, y: 380};
  const spent = (list: Buy[]) => list.reduce((a, b) => a + b.price * prog(f, r(b.t) + 6, 10), 0);
  const needsLeft = NEEDS_BUDGET - RENT - spent(MAX_NEEDS);
  const wantsLeft = WANTS_BUDGET - spent(MAX_WANTS);
  const saved = MAX_SAVE.amount * prog(f, r(2.1), 14);
  const glow = f >= r(8.8) ? 0.6 + 0.4 * Math.sin((f - r(8.8)) / 6) : 0;
  const itemPos = (needs: boolean): Pt => (needs ? {x: 240, y: 1040} : {x: 830, y: 1040});
  const shop = (list: Buy[], needs: boolean, from: number) =>
    list.map((b, k) => {
      const at = r(b.t);
      const next = list[k + 1] ? r(list[k + 1].t) - 1 : at + 22;
      return {b, k, at, next, needs, from};
    });
  const all = [...shop(MAX_NEEDS, true, JARS.needs.x), ...shop(MAX_WANTS, false, JARS.wants.x)];
  return (
    <>
      <Camera cam={{z, oy: 1100}}>
        <SoloBackdrop frame={f} cast={CAST.max} pattern="rings" groundY={GROUND} />
        <World>
          <BudgetJar frame={f} at={r(0.9)} x={JARS.needs.x} y={JAR_Y} fill={needsLeft / NEEDS_BUDGET} color={JARS.needs.color} />
          <BudgetJar frame={f} at={r(1.2)} x={JARS.wants.x} y={JAR_Y} fill={wantsLeft / WANTS_BUDGET} color={JARS.wants.color} />
          <BudgetJar frame={f} at={r(1.5)} x={JARS.save.x} y={JAR_Y} fill={saved / MAX_SAVE.amount} color={JARS.save.color} glow={glow} />
        </World>
        <Cast roles={roles} f={f} />
        <World>
          <BillBurst frame={f} at={r(MAX_SAVE.t)} from={{x: wallet.x, y: wallet.y - 20}} to={{x: JARS.save.x, y: JAR_Y - 110}} n={4} dur={12} gap={2} arc={70} sym={sym(lang)} seed={77} />
          {all.map((it) => (
            <React.Fragment key={`${it.needs}-${it.k}`}>
              <BoughtItem frame={f} at={it.at} icon={it.b.icon} pos={itemPos(it.needs)} pileAt={it.next} scale={1.35} />
              <BillBurst frame={f} at={it.at + 2} from={{x: it.from, y: JAR_Y - 120}} to={itemPos(it.needs)} n={2} dur={12} arc={60} sym={sym(lang)} seed={it.k + (it.needs ? 50 : 60)} w={70} />
            </React.Fragment>
          ))}
        </World>
        {all.map((it) => (
          <PriceTag key={`t-${it.needs}-${it.k}`} frame={f} at={it.at} until={it.next} x={it.needs ? 240 : 790} y={1110} label={tx(it.b.label, lang)} price={money(-it.b.price, lang)} />
        ))}
        <JarLabel f={f} at={r(0.9)} x={JARS.needs.x} name={tx(L('NEEDS 50%', 'BESOINS 50 %', 'NECESIDADES 50 %'), lang)} amount={money(Math.round(needsLeft), lang)} color={JARS.needs.color} />
        <JarLabel f={f} at={r(1.2)} x={JARS.wants.x} name={tx(L('WANTS 30%', 'ENVIES 30 %', 'CAPRICHOS 30 %'), lang)} amount={money(Math.round(wantsLeft), lang)} color={JARS.wants.color} />
        <JarLabel f={f} at={r(1.5)} x={JARS.save.x} name={tx(L('SAVINGS 20%', 'ÉPARGNE 20 %', 'AHORRO 20 %'), lang)} amount={money(Math.round(saved), lang)} color={JARS.save.color} glow={glow} />
        <Speech roles={roles} f={f} lang={lang} />
      </Camera>
      <Calendar
        frame={f}
        appearAt={r(0)}
        label={tx(dayLabel, lang)}
        days={[{at: r(0), n: 1}, ...[...MAX_NEEDS, ...MAX_WANTS].map((b) => ({at: r(b.t) - 4, n: b.day})), {at: r(8.8), n: 18}]}
      />
      <WalletAt f={f} lang={lang} who="max" x={wallet.x} y={wallet.y} scale={1.15} appearAt={r(0)} />
      <Stamp frame={f} at={r(2.5)} until={r(4.3)} text={tx(L('FIRST!', 'EN PREMIER !', '¡PRIMERO!'), lang)} x={760} y={470} size={44} rot={-14} color={C.gold} fill />
    </>
  );
};

// ---------------------------------------------------------------- 7. LESSON A — the 50/30/20 ring
const RING = {cx: 540, cy: 1000, r: 260, w: 60};
export const lessonARoles = (): Role[] => {
  const r = (x: number) => T(S.lessonA + x);
  return [
    role({
      cast: CAST.max,
      x: 540,
      y: GROUND,
      size: 520,
      facing: [
        {at: 0, f: 1},
        {at: r(5.1), f: -1},
        {at: r(6.4), f: 1},
      ],
      seed: 2,
      keys: [
        {at: r(0), pose: HAND_UP, face: 'happy'},
        {at: r(0.8), pose: POINT_UP, face: 'smug'},
        {at: r(3.0), pose: POINT_LOW, face: 'smug'},
        {at: r(5.2), pose: POINT_LOW, face: 'happy'},
        {at: r(6.4), pose: FIST_PUMP, face: 'happy'},
      ],
      actions: [
        {type: 'sway', from: r(0), to: r(6.3)},
        {type: 'jump', from: r(6.4), to: r(7.1), amount: 0.6},
      ],
    }),
  ];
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

const LessonAScene: React.FC<{f: number; lang: Lang}> = ({f, lang}) => {
  const r = (x: number) => T(S.lessonA + x);
  const roles = lessonARoles();
  const z = (1 + 0.04 * prog(f, r(0), r(8), EASE.inOut)) * kick(f, r(6.4), 0.04, 12);
  const pulse = f >= r(6.4) ? Math.sin(((f - r(6.4)) / 18) * Math.PI) * 10 * (1 - prog(f, r(6.4), 36)) : 0;
  const arcs = [
    {a0: 180, a1: 360, at: 0.8, color: JARS.needs.color},
    {a0: 0, a1: 108, at: 3.0, color: JARS.wants.color},
    {a0: 108, a1: 180, at: 5.2, color: JARS.save.color},
  ];
  return (
    <>
      <Camera cam={{z, oy: 1050}}>
        <SoloBackdrop frame={f} cast={CAST.max} pattern="rings" groundY={GROUND} />
        <World>
          <circle cx={RING.cx} cy={RING.cy} r={RING.r} fill="none" stroke="#ffffff14" strokeWidth={RING.w} />
          {arcs.map((a, i) => (
            <RingArc key={i} cx={RING.cx} cy={RING.cy} r={RING.r} w={RING.w} a0={a.a0} a1={a.a1} p={prog(f, r(a.at), 18, EASE.inOut)} color={a.color} pulse={pulse} />
          ))}
        </World>
        <Cast roles={roles} f={f} />
        <RingLabel f={f} at={r(1.2)} x={540} y={610} pct="50 %" name={tx(L('NEEDS', 'BESOINS', 'NECESIDADES'), lang)} amount={money(NEEDS_BUDGET, lang)} color={JARS.needs.color} />
        <RingLabel f={f} at={r(3.3)} x={800} y={1360} pct="30 %" name={tx(L('WANTS', 'ENVIES', 'CAPRICHOS'), lang)} amount={money(WANTS_BUDGET, lang)} color={JARS.wants.color} />
        <RingLabel f={f} at={r(5.5)} x={215} y={1330} pct="20 %" name={tx(L('SAVINGS', 'ÉPARGNE', 'AHORRO'), lang)} amount={money(SALARY * 0.2, lang)} color={JARS.save.color} />
      </Camera>
      <BigLabel frame={f} at={r(0.15)} text={tx(L('THE 50/30/20 RULE', 'LA RÈGLE 50/30/20', 'LA REGLA 50/30/20'), lang)} y={250} size={92} />
      <BigLabel frame={f} at={r(0.6)} text={`${tx(L('SALARY', 'SALAIRE', 'SUELDO'), lang)} : ${money(SALARY, lang)}`.replace(' :', lang === 'fr' ? ' :' : ':')} y={365} size={56} color={C.gold} />
      <Caption frame={f} from={r(1.0)} to={r(3.0)} text={tx(L('Rent, groceries, transport, bills.', 'Loyer, courses, transport, factures.', 'Alquiler, compra, transporte, facturas.'), lang)} />
      <Caption frame={f} from={r(3.2)} to={r(5.2)} text={tx(L('Going out, food, shopping, fun.', 'Sorties, resto, shopping, loisirs.', 'Salidas, restaurantes, compras, ocio.'), lang)} />
      <Caption frame={f} from={r(5.4)} to={T(S.lessonB)} text={tx(L('Savings, investing, emergencies.', 'Épargne, placements, urgences.', 'Ahorro, inversión, emergencias.'), lang)} />
    </>
  );
};

// ---------------------------------------------------------------- 8. LESSON B — pay yourself first
export const lessonBRoles = (f: number): Role[] => {
  const r = (x: number) => T(S.lessonB + x);
  return [
    role(
      {
        cast: CAST.jo,
        x: 300,
        y: GROUND,
        size: 600,
        facing: 1,
        seed: 1,
        keys: [
          {at: r(0), pose: 'shrug', face: 'angry'},
          {at: r(2.8), pose: 'think', face: 'neutral'},
          {at: r(4.8), pose: 'shock', face: 'shock'},
          {at: r(6.4), pose: 'think', face: 'neutral'},
          {at: r(8.6), pose: 'handsOnHead', face: 'shock'},
        ],
        actions: [
          {type: 'nod', from: r(3.0), to: r(4.6), amount: 0.6},
          {type: 'pop', from: r(8.6), to: r(9.0)},
          {type: 'tremble', from: r(8.6), to: r(10.0), amount: 0.4},
        ],
      },
      [{from: S.lessonB + 0.2, to: S.lessonB + 1.9, text: L('I never have anything left!', 'Il me reste jamais rien !', '¡Nunca me sobra nada!')}],
    ),
    role(
      {
        cast: CAST.max,
        x: 780,
        y: GROUND,
        size: 600,
        facing: -1,
        seed: 2,
        keys: [
          {at: r(0), pose: 'crossArms', face: 'smug'},
          {at: r(3.8), pose: POINT_UP, face: 'smug'},
          {at: r(4.8), pose: 'thumbsUp', face: 'happy'},
          {at: r(6.4), pose: 'phone', face: 'smug'},
          {at: r(8.6), pose: FIST_PUMP, face: 'happy'},
        ],
        actions: [
          {type: 'sway', from: r(0), to: r(8.5)},
          {type: 'jump', from: r(8.6), to: r(9.3), amount: 0.7},
        ],
        holding: holdIf(f, r(6.4), r(8.6), phone),
      },
      [{from: S.lessonB + 2.0, to: S.lessonB + 3.1, text: L('Of course.', 'Normal.', 'Normal.')}],
    ),
  ];
};

const EqCard: React.FC<{f: number; at: number; until: number; y: number; who: CastMember; text: string; result: string; good: boolean}> = ({f, at, until, y, who, text, result, good}) => {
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
        transform: `translateX(${(1 - s) * (who.id === 'jo' ? -300 : 300)}px)`,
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
      <div style={{flex: 1, fontFamily: FONT.ui, fontWeight: 900, fontSize: 38, lineHeight: 1.18, color: '#fff', whiteSpace: 'pre-line'}}>{text.replace(', ', ',\n')}</div>
      <div style={{fontFamily: FONT.display, fontSize: 60, color: good ? C.green : C.red, whiteSpace: 'nowrap', ...strokeText(8)}}>{result}</div>
    </div>
  );
};

const LessonBScene: React.FC<{f: number; lang: Lang}> = ({f, lang}) => {
  const r = (x: number) => T(S.lessonB + x);
  const roles = lessonBRoles(f);
  const z = (1 + 0.04 * prog(f, r(0), r(8.6), EASE.inOut)) * kick(f, r(4.8), 0.05, 14) * kick(f, r(8.6), 0.05, 14);
  const year = SALARY * 0.2 * 12;
  const yearV = year * prog(f, r(8.9), 22, EASE.out);
  return (
    <>
      <Camera cam={{z, oy: 1100}}>
        <SoloBackdrop frame={f} cast={CAST.max} split={CAST.jo} pattern="grid" groundY={GROUND} />
        <Cast roles={roles} f={f} />
        <World>
          <CoinRain frame={f} from={r(8.9)} to={r(10.2)} x0={560} x1={930} n={22} />
        </World>
        <Speech roles={roles} f={f} lang={lang} />
      </Camera>
      <EqCard
        f={f}
        at={r(2.6)}
        until={r(6.2)}
        y={290}
        who={CAST.jo}
        text={tx(L('Spends first, saves what’s left', 'Dépense d’abord, épargne ce qui reste', 'Gasta primero, ahorra lo que sobra'), lang)}
        result={`= ${money(0, lang)}`}
        good={false}
      />
      <EqCard
        f={f}
        at={r(3.8)}
        until={r(6.2)}
        y={460}
        who={CAST.max}
        text={tx(L('Saves first, spends what’s left', 'Épargne d’abord, dépense ce qui reste', 'Ahorra primero, gasta lo que sobra'), lang)}
        result={`= ${money(SALARY * 0.2, lang)}`}
        good
      />
      <Stamp frame={f} at={r(4.8)} until={r(6.4)} text={tx(L('SAVE FIRST', 'ÉPARGNE EN PREMIER', 'AHORRA PRIMERO'), lang)} x={500} y={720} size={66} rot={-6} color={C.gold} fill />
      <Notification
        frame={f}
        at={r(6.4)}
        until={r(8.6)}
        app={tx(L('BANK', 'BANQUE', 'BANCO'), lang)}
        title={tx(L('Automatic transfer', 'Virement automatique', 'Transferencia automática'), lang)}
        body={tx(L(`Every 1st: ${money(400, 'en')} → Savings`, `Chaque 1er : ${money(400, 'fr')} → Épargne`, `Cada día 1: ${money(400, 'es')} → Ahorro`), lang)}
        accent={C.green}
      />
      <Caption frame={f} from={r(6.6)} to={r(8.6)} text={tx(L('Set it up {once}. Then forget it.', 'Programme-le {une fois}. Et oublie.', 'Prográmalo {una vez}. Y olvídate.'), lang)} />
      <BigLabel frame={f} at={r(8.6)} text={tx(L(`${money(400, 'en')}/MONTH`, `${money(400, 'fr')}/MOIS`, `${money(400, 'es')}/MES`), lang)} y={420} size={88} color="#fff" />
      {f >= r(8.9) && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 500, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 10, transform: `scale(${Math.min(1, pop(f, r(8.9), 260, 14))})`}}>
          <span style={{fontFamily: FONT.display, fontSize: 110, color: '#fff', lineHeight: '110px', ...strokeText(12)}}>=</span>
          <Odometer value={yearV} text={money(Math.round(yearV), lang)} size={110} color={C.green} strokePx={12} glow={C.green} />
          <span style={{fontFamily: FONT.display, fontSize: 64, color: C.green, lineHeight: '110px', ...strokeText(9)}}>{tx(L('/YEAR', '/AN', '/AÑO'), lang)}</span>
        </div>
      )}
    </>
  );
};

// ---------------------------------------------------------------- 9. PUNCHLINE (day 18)
const FREEZE = 5.4;
export const punchRoles = (f: number): Role[] => {
  const r = (x: number) => T(S.punch + x);
  return [
    role(
      {
        cast: CAST.jo,
        x: [
          {at: r(0.2), x: XJ},
          {at: r(0.8), x: XJ + 70},
        ],
        y: GROUND,
        size: TRIO,
        facing: 1,
        seed: 1,
        keys: [
          {at: r(0), pose: 'sad', face: 'sad'},
          {at: r(0.8), pose: KNEEL_BEG, face: 'sad'},
          {at: r(4.0), pose: 'shock', face: 'shock'},
          {at: r(4.6), pose: SIT_FLOOR, face: 'shock'},
        ],
        actions: [
          {type: 'walk', from: r(0.2), to: r(0.8)},
          {type: 'tremble', from: r(4.0), to: r(4.6)},
          {type: 'pop', from: r(4.6), to: r(5.0)},
        ],
      },
      [{from: S.punch + 0.6, to: S.punch + 2.0, text: L(`Max… can I borrow ${money(20, 'en')}?`, `Max… tu me prêtes ${money(20, 'fr')} ?`, `Max… ¿me prestas ${money(20, 'es')}?`)}],
    ),
    role(
      {
        cast: CAST.max,
        x: XM + 30,
        y: GROUND,
        size: TRIO,
        facing: [
          {at: 0, f: -1},
          {at: r(3.0), f: 1},
        ],
        seed: 2,
        keys: [
          {at: r(0), pose: 'crossArms', face: 'smug'},
          {at: r(3.0), pose: CALC, face: 'smug'},
          {at: r(4.0), pose: 'crossArms', face: 'wink'},
        ],
        actions: [{type: 'sway', from: r(0), to: r(3.0)}],
        holding: holdIf(f, r(3.0), r(4.0), calc('21%')),
      },
      [{from: S.punch + 3.5, to: S.punch + 5.3, text: L('Sure. 21% interest.', 'OK. Taux : 21 %.', 'Vale. Interés: 21 %.')}],
    ),
    role(
      {
        cast: CAST.sam,
        x: XS,
        y: GROUND,
        size: TRIO,
        facing: -1,
        seed: 3,
        keys: [
          {at: r(0), pose: 'sad', face: 'sad'},
          {at: r(1.9), pose: HAND_UP, face: 'happy'},
          {at: r(4.0), pose: 'handsOnHead', face: 'shock'},
        ],
        actions: [{type: 'tremble', from: r(4.0), to: r(5.4)}],
      },
      [{from: S.punch + 2.0, to: S.punch + 3.2, text: L('Me too…', 'Moi aussi…', 'Yo también…')}],
    ),
  ];
};

const PunchScene: React.FC<{f: number; lang: Lang}> = ({f, lang}) => {
  const r = (x: number) => T(S.punch + x);
  const fz = Math.min(f, r(FREEZE));
  const frozen = f >= r(FREEZE);
  const roles = punchRoles(fz);
  const z = (1 + 0.05 * prog(fz, r(0), r(3.4), EASE.inOut)) * kick(fz, r(4.0), 0.08, 16);
  const sh = shake(fz, r(4.0), 14, 12);
  return (
    <>
      <Camera cam={{z, x: sh.x, y: sh.y, r: sh.r}} style={frozen ? {filter: 'grayscale(0.85) contrast(1.1)'} : undefined}>
        <LivingRoom night frame={fz} />
        <Cast roles={roles} f={fz} />
        <WalletAt f={fz} lang={lang} who="jo" fixed={FINAL.jo} x={XJ} y={WY.jo} appearAt={r(0.05)} scale={1.1} />
        <WalletAt f={fz} lang={lang} who="max" fixed={FINAL.max} x={XM} y={WY.max} appearAt={r(0.15)} scale={1.1} />
        <WalletAt f={fz} lang={lang} who="sam" fixed={FINAL.sam} x={XS} y={WY.sam} appearAt={r(0.25)} scale={1.1} />
        <Speech roles={roles} f={fz} lang={lang} />
      </Camera>
      <BigLabel frame={fz} at={r(0.1)} until={r(FREEZE)} text={tx(L('THE 18TH', 'LE 18 DU MOIS', 'EL DÍA 18'), lang)} y={570} size={80} color={C.gold} />
      {frozen && (
        <>
          <Stamp frame={f} at={r(FREEZE) + 1} text={tx(L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…'), lang)} x={500} y={600} size={76} rot={-7} color={C.gold} fill />
          <BigLabel frame={f} at={r(FREEZE) + 6} text={tx(L('Episode 2: BLACK FRIDAY', 'Épisode 2 : BLACK FRIDAY', 'Episodio 2: BLACK FRIDAY'), lang)} y={760} size={58} />
        </>
      )}
    </>
  );
};

// ---------------------------------------------------------------- 10. CTA
export const ctaRoles = (): Role[] => {
  const r = (x: number) => T(S.cta + x);
  const G = 1165;
  return [
    role({cast: CAST.jo, x: XJ, y: G, size: 500, facing: 1, seed: 1, keys: [{at: r(0), pose: FIST_PUMP, face: 'happy'}], actions: [{type: 'pop', from: r(0.3), to: r(0.7)}, {type: 'dance', from: r(0.7), to: r(1.5)}, {type: 'jump', from: r(1.6), to: r(2.2), amount: 0.6}]}, [], r(0.3)),
    role({cast: CAST.max, x: XM, y: G, size: 500, facing: 1, seed: 2, keys: [{at: r(0), pose: 'crossArms', face: 'smug'}], actions: [{type: 'pop', from: r(0.5), to: r(0.9)}, {type: 'nod', from: r(0.9), to: r(1.6)}, {type: 'jump', from: r(1.8), to: r(2.4), amount: 0.6}]}, [], r(0.5)),
    role({cast: CAST.sam, x: XS, y: G, size: 500, facing: -1, seed: 3, keys: [{at: r(0), pose: 'shrug', face: 'neutral'}], actions: [{type: 'pop', from: r(0.7), to: r(1.1)}, {type: 'sway', from: r(1.1), to: r(6)}, {type: 'jump', from: r(2.0), to: r(2.6), amount: 0.6}]}, [], r(0.7)),
  ];
};

const CtaScene: React.FC<{f: number; lang: Lang}> = ({f, lang}) => {
  const r = (x: number) => T(S.cta + x);
  const roles = ctaRoles();
  const who = [
    {c: CAST.jo, x: XJ, at: r(0.3)},
    {c: CAST.max, x: XM, at: r(0.5)},
    {c: CAST.sam, x: XS, at: r(0.7)},
  ];
  const bounce = Math.abs(Math.sin((f - r(1.6)) / 6)) * 18;
  return (
    <>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #11131f, #07080c)'}} />
      {who.map((w) => (
        <div key={w.c.id} style={{position: 'absolute', left: w.x - 170, top: 700, width: 340, height: 600, background: `radial-gradient(50% 50% at 50% 50%, ${w.c.color}55, transparent 70%)`, opacity: prog(f, w.at, 10)}} />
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
      <BigLabel frame={f} at={r(0.1)} text={tx(L('Which one are you?', 'Tu es lequel ?', '¿Cuál eres tú?'), lang)} y={330} size={104} />
      <BigLabel frame={f} at={r(1.4)} text={tx(L('Comment your color!', 'Commente ta couleur !', '¡Comenta tu color!'), lang)} y={1340} size={72} color={C.gold} />
      {f >= r(1.6) && (
        <svg width={120} height={70} viewBox="0 0 120 70" style={{position: 'absolute', left: 440, top: 1395 + bounce}}>
          <path d="M 10 10 L 60 55 L 110 10" fill="none" stroke={C.ink} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 10 10 L 60 55 L 110 10" fill="none" stroke={C.gold} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {f >= r(2.4) && (
        <div style={{position: 'absolute', left: 60, right: 140, top: 1476, textAlign: 'center', opacity: prog(f, r(2.4), 10), fontFamily: FONT.ui, fontWeight: 900, fontSize: 38, color: '#fff'}}>
          {tx(L('Follow for episode 2: BLACK FRIDAY', 'Abonne-toi pour l’épisode 2 : BLACK FRIDAY', 'Sígueme para el episodio 2: BLACK FRIDAY'), lang)}
        </div>
      )}
      <div style={{position: 'absolute', left: 60, right: 140, top: 1540, textAlign: 'center', whiteSpace: 'pre-line', lineHeight: 1.3, opacity: prog(f, r(2.8), 10), fontFamily: FONT.ui, fontWeight: 800, fontSize: 26, color: C.muted}}>
        {tx(
          L(
            `Simplified example: ${money(SALARY, 'en')} net, ${money(RENT, 'en')} rent.\nNot financial advice.`,
            `Exemple simplifié : ${money(SALARY, 'fr')} net, loyer ${money(RENT, 'fr')}.\nPas un conseil financier.`,
            `Ejemplo simplificado: ${money(SALARY, 'es')} netos, alquiler ${money(RENT, 'es')}.\nNo es consejo financiero.`,
          ),
          lang,
        )}
      </div>
    </>
  );
};

// ---------------------------------------------------------------- QA hook (scripts/qa.mjs checks every frame)
export const QA_SCENES: {name: string; from: number; to: number; roles: (f: number) => Role[]}[] = [
  {name: 'hook', from: T(S.hook), to: T(S.title) - 1, roles: () => hookRoles()},
  {name: 'payday', from: T(S.pay), to: T(S.jo) - 1, roles: payRoles},
  {name: 'jo', from: T(S.jo), to: T(S.sam) - 1, roles: () => joRoles()},
  {name: 'sam', from: T(S.sam), to: T(S.max) - 1, roles: samRoles},
  {name: 'max', from: T(S.max), to: T(S.lessonA) - 1, roles: () => maxRoles()},
  {name: 'lessonA', from: T(S.lessonA), to: T(S.lessonB) - 1, roles: () => lessonARoles()},
  {name: 'lessonB', from: T(S.lessonB), to: T(S.punch) - 1, roles: lessonBRoles},
  {name: 'punch', from: T(S.punch), to: T(S.cta) - 1, roles: (f) => punchRoles(Math.min(f, T(S.punch + FREEZE)))},
  {name: 'cta', from: T(S.cta), to: T(END) - 1, roles: () => ctaRoles()},
];
export const QA_MONEY = {
  FINAL,
  expect: {jo: -85, sam: 37, max: 412},
  checks: [{label: `Max needs = rent + needs = ${RENT + MAX_NEEDS.reduce((a, b) => a + b.price, 0)} (budget ${NEEDS_BUDGET})`, ok: RENT + MAX_NEEDS.reduce((a, b) => a + b.price, 0) === NEEDS_BUDGET}],
};

// =====================================================================================
// AUDIO
// =====================================================================================
const buildCues = (): SfxCue[] => {
  const cues: SfxCue[] = [];
  const q = (s: number, name: SfxName, gain?: number) => cues.push({frame: T(s), name, gain});
  // hook
  q(0.05, 'impact', 0.55);
  q(0.3, 'pop');
  q(0.6, 'pop');
  q(0.9, 'ding', 0.7);
  q(1.3, 'pop', 0.4);
  q(2.25, 'rewind');
  // title
  q(S.title, 'whoosh');
  q(S.title + 0.15, 'pop', 0.6);
  q(S.title + 0.25, 'pop', 0.6);
  q(S.title + 0.35, 'pop', 0.6);
  q(S.title + 0.25, 'impact', 0.45);
  // payday
  q(S.pay, 'whoosh', 0.6);
  q(4.5, 'tick');
  (['jo', 'sam', 'max'] as const).forEach((w) => {
    q(PAY_T[w] - 0.53, 'notif', 0.6);
    q(PAY_T[w], 'cash', 0.7);
    q(RENT_T[w], 'drain', 0.8);
    q(RENT_T[w] - 0.05, 'swipe', 0.6);
  });
  q(5.7, 'boing');
  q(5.8, 'bubble');
  q(7.0, 'bubble');
  q(7.9, 'calc');
  q(8.1, 'bubble');
  q(9.4, 'bubble');
  q(10.15, 'knock');
  q(11.1, 'impact', 0.8);
  q(11.1, 'bubble');
  q(12.0, 'bubble');
  q(12.9, 'pop', 0.4);
  // jo
  const j = S.jo;
  q(j, 'whoosh');
  q(j + 0.2, 'bubble');
  JO_BUYS.forEach((b) => {
    q(j + b.t - 0.13, 'tick', 0.5);
    q(j + b.t, 'pop', 0.6);
    q(j + b.t + 0.07, 'swipe', 0.5);
    q(j + b.t + 0.3, 'cash', 0.65);
  });
  q(j + 2.0, 'bubble');
  q(j + 2.7, 'impact', 0.45);
  q(j + 5.3, 'bubble');
  q(j + 7.6, 'pop', 0.4);
  q(j + 8.6, 'boing');
  q(j + 10.15, 'scratch');
  q(j + 10.2, 'impact', 0.8);
  q(j + 10.8, 'trombone');
  q(j + 10.9, 'pop', 0.4);
  // sam
  const s = S.sam;
  q(s, 'whoosh');
  q(s + 0.2, 'bubble');
  SAM_LEAKS.forEach((l) => {
    q(s + l.t - 0.07, 'tick', 0.35);
    q(s + l.t, 'swipe', 0.4);
    q(s + l.t + 0.2, 'drain', 0.35);
  });
  q(s + 3.2, 'notif', 0.35);
  q(s + 6.9, 'impact', 0.6);
  q(s + 7.0, 'bubble');
  q(s + 8.5, 'type', 0.8);
  q(s + 8.7, 'pop', 0.4);
  // max
  const m = S.max;
  q(m, 'whoosh');
  q(m + 0.2, 'bubble');
  q(m + 0.9, 'pop');
  q(m + 1.2, 'pop');
  q(m + 1.5, 'pop');
  q(m + 2.0, 'swipe');
  q(m + 2.3, 'coin', 0.8);
  q(m + 2.35, 'cash', 0.5);
  q(m + 2.5, 'impact', 0.45);
  [...MAX_NEEDS, ...MAX_WANTS].forEach((b) => {
    q(m + b.t - 0.13, 'tick', 0.45);
    q(m + b.t, 'pop', 0.5);
    q(m + b.t + 0.3, 'cash', 0.4);
  });
  q(m + 5.3, 'bubble');
  q(m + 8.6, 'bubble');
  q(m + 8.8, 'ding', 0.8);
  q(m + 10.0, 'whoosh', 0.5);
  q(m + 10.5, 'bubble');
  // lesson A
  const a = S.lessonA;
  q(a, 'whoosh');
  q(a + 0.15, 'impact', 0.55);
  q(a + 0.6, 'pop', 0.6);
  [0.8, 3.0, 5.2].forEach((t) => {
    q(a + t, 'whoosh', 0.45);
    q(a + t + 0.4, 'pop');
  });
  q(a + 6.4, 'ding', 0.8);
  q(a + 6.4, 'boing', 0.7);
  // lesson B
  const b = S.lessonB;
  q(b, 'whoosh');
  q(b + 0.2, 'bubble');
  q(b + 2.0, 'bubble');
  q(b + 2.6, 'pop');
  q(b + 3.8, 'pop');
  q(b + 4.8, 'impact', 0.7);
  q(b + 6.4, 'notif');
  q(b + 6.6, 'pop', 0.4);
  q(b + 7.0, 'riser', 0.8);
  q(b + 8.6, 'impact', 0.6);
  q(b + 8.9, 'cash', 0.8);
  q(b + 9.0, 'coin', 0.6);
  q(b + 9.6, 'ding', 0.7);
  // punchline
  const p = S.punch;
  q(p, 'whoosh');
  q(p + 0.1, 'tick');
  q(p + 0.6, 'bubble');
  q(p + 2.0, 'bubble');
  q(p + 3.0, 'calc');
  q(p + 3.5, 'bubble');
  q(p + 4.0, 'boom', 0.55);
  q(p + 4.6, 'impact', 0.4);
  q(p + FREEZE, 'scratch');
  q(p + FREEZE + 0.05, 'impact', 0.6);
  // cta
  const c = S.cta;
  q(c, 'whoosh');
  q(c + 0.1, 'impact', 0.45);
  q(c + 0.3, 'pop');
  q(c + 0.5, 'pop');
  q(c + 0.7, 'pop');
  q(c + 1.4, 'pop');
  q(c + 1.6, 'boing', 0.5);
  q(c + 1.8, 'boing', 0.5);
  q(c + 2.0, 'boing', 0.5);
  return cues;
};
const CUES = buildCues();

export const S1E1Audio: React.FC<{lang: Lang}> = () => (
  <>
    <MusicTrack name="score_s1e1" duration={T(END)} volume={0.5} />
    <SfxTrack cues={CUES} />
  </>
);

// =====================================================================================
// MAIN
// =====================================================================================
const CUTS = [S.pay, S.jo, S.sam, S.max, S.lessonA, S.lessonB, S.punch, S.cta];

const Payday: React.FC<{lang: Lang}> = ({lang}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <AbsoluteFill style={{background: '#0b0c12', overflow: 'hidden'}}>
      {t < S.title && <HookScene f={f} lang={lang} />}
      {t >= S.title && t < S.pay && <TitleScene f={f} lang={lang} />}
      {t >= S.pay && t < S.jo && <PayScene f={f} lang={lang} />}
      {t >= S.jo && t < S.sam && <JoScene f={f} lang={lang} />}
      {t >= S.sam && t < S.max && <SamScene f={f} lang={lang} />}
      {t >= S.max && t < S.lessonA && <MaxScene f={f} lang={lang} />}
      {t >= S.lessonA && t < S.lessonB && <LessonAScene f={f} lang={lang} />}
      {t >= S.lessonB && t < S.punch && <LessonBScene f={f} lang={lang} />}
      {t >= S.punch && t < S.cta && <PunchScene f={f} lang={lang} />}
      {t >= S.cta && <CtaScene f={f} lang={lang} />}
      <CutFlash frame={f} at={CUTS.map(T)} />
      <S1E1Audio lang={lang} />
    </AbsoluteFill>
  );
};

export const s1e1: Episode = {
  id: 's1e1',
  name: 'MÊME SALAIRE S1E1 — Payday (2D series, 81 s)',
  kind: 'custom',
  component: Payday,
  audio: S1E1Audio,
  durationInFrames: T(END),
  concurrency: 4,
  gl: 'swiftshader',
  post: {
    title: L('Same salary. Only one still has money on the 18th.', 'Même salaire. Un seul a encore de l’argent le 18.', 'Mismo sueldo. Solo uno tiene dinero el día 18.'),
    caption: L(
      'Jo, Sam and Max earn exactly the same. On the 18th: -$85, $37, $412. The difference? 50/30/20 and saving FIRST. Which one are you? Comment your color 👇',
      'Jo, Sam et Max gagnent exactement pareil. Le 18 : -85 €, 37 €, 412 €. La différence ? 50/30/20 et l’épargne EN PREMIER. Tu es lequel ? Commente ta couleur 👇',
      'Jo, Sam y Max ganan exactamente lo mismo. El día 18: -85 €, 37 €, 412 €. ¿La diferencia? 50/30/20 y ahorrar PRIMERO. ¿Cuál eres tú? Comenta tu color 👇',
    ),
    hashtags: L(
      '#money #budget #503020 #personalfinance #savings #animation #samesalary',
      '#argent #budget #503020 #financespersonnelles #épargne #animation #mêmesalaire',
      '#dinero #presupuesto #503020 #finanzaspersonales #ahorro #animacion #mismosueldo',
    ),
    coverAt: 1.6,
  },
};
