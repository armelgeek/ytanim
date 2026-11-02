import React from 'react';
import {AbsoluteFill, Html5Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {SfxTrack} from '../components/AudioTrack';
import {BalanceHud, Notification, SpendChips, Subtitle} from '../components/Hud';
import {Outro} from '../components/UI';
import {fvMonthly} from '../lib/finance';
import {ensureFonts} from '../lib/fonts';
import {formatValue, Lang, tx} from '../lib/i18n';
import {SfxCue} from '../lib/sfx';
import {sec} from '../lib/timing';
import {Apartment, APARTMENT, ApartmentMood} from '../three/env/Apartment';
import {Scene3D, useTextures} from '../three/env/kit';
import {Street, STREET, STREET_MOOD, StreetMood} from '../three/env/Street';
import {Layer, Mannequin, span, SPEED, useMannequinAsset} from '../three/Mannequin';
import {OutfitName} from '../three/Outfit';
import {Pose3DName, poseTrack3D} from '../three/Pose3D';
import type {CameraShot} from '../three/Studio';
import {C, FPS} from '../theme';
import type {Episode} from './types';

ensureFonts();

// =====================================================================================
// "Il gagnait 2 000 € par mois" — 77 s emotional finance story (TikTok 1 min+ format)
// Same salary all along. Turning point: 10% (200/month) invested at 7%/yr.
// =====================================================================================

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const RATE = 0.07;
const INVEST = 200;
const worth = (years: number) => Math.round(fvMonthly(INVEST, RATE, years * 12));

type V3 = [number, number, number];
type Actor = {position: V3; rotationY: number; layers: Layer[]; poses: {at: number; pose: Pose3DName | null}[]; phone?: {glow: number; screen?: string} | null};
type SceneDef = {
  id: string;
  from: number;
  to: number;
  env: 'apt' | 'street';
  mood: ApartmentMood | StreetMood;
  rain?: boolean;
  outfit: OutfitName;
  actor: (lt: number) => Actor;
  camera: (lt: number) => CameraShot;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * Math.min(1, Math.max(0, t));
const lerpV = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ease = (t: number) => t * t * (3 - 2 * t);

const SCENES: SceneDef[] = [
  {
    id: 'hook',
    from: 0,
    to: 4,
    env: 'street',
    mood: 'night',
    rain: true,
    outfit: 'hoodie',
    actor: (lt) => ({
      position: [-1 + SPEED.walk * 0.8 * lt, 0, STREET.walkZ],
      rotationY: Math.PI / 2,
      layers: [
        {clip: 'walk', time: lt * 0.8, weight: 1},
        {clip: 'sad_pose', time: 0, weight: 0.6},
      ],
      poses: [],
    }),
    camera: (lt) => {
      const x = -1 + SPEED.walk * 0.8 * lt;
      return {position: [x + 5.2, 1.65, 2.9 - lt * 0.1], target: [x - 0.2, 1.05, -0.8], fov: 46};
    },
  },
  {
    id: 'payday',
    from: 4,
    to: 10.5,
    env: 'apt',
    mood: 'morning',
    outfit: 'hoodie',
    actor: () => ({
      position: APARTMENT.sofaSeat,
      rotationY: 0,
      layers: [{clip: 'idle', time: 0, weight: 1}],
      poses: [
        {at: 0, pose: 'sitPhone'},
        {at: 3.0, pose: 'sitCheer'},
        {at: 4.4, pose: 'sitBack'},
      ],
      phone: {glow: 0.4, screen: '#c8f5d4'},
    }),
    camera: (lt) => ({position: lerpV([1.2, 1.35, 2.2], [0.85, 1.25, 1.35], ease(lt / 6.5)), target: [-0.25, 0.85, -1.45], fov: 50}),
  },
  {
    id: 'spending',
    from: 10.5,
    to: 22.5,
    env: 'street',
    mood: 'day',
    outfit: 'hoodie',
    actor: (lt) => ({
      position: [-29 + SPEED.walk * lt, 0, STREET.walkZ],
      rotationY: Math.PI / 2,
      layers: [{clip: 'walk', time: lt, weight: 1}],
      poses: [],
    }),
    camera: (lt) => {
      const x = -29 + SPEED.walk * lt;
      return {position: [x + 3.4, 1.6, 3.8], target: [x - 0.4, 1.3, -0.9], fov: 52};
    },
  },
  {
    id: 'day18',
    from: 22.5,
    to: 30,
    env: 'apt',
    mood: 'night',
    outfit: 'hoodie',
    actor: (lt) => ({
      position: APARTMENT.sofaSeat,
      rotationY: 0,
      layers: [{clip: 'idle', time: lt, weight: 1}],
      poses: [
        {at: 0, pose: 'sitPhone'},
        {at: 2.6, pose: 'headInHands'},
      ],
      phone: lt < 2.8 ? {glow: 1.4, screen: '#ffd0d0'} : null,
    }),
    camera: (lt) => ({position: lerpV([0.7, 1.15, 1.6], [0.45, 1.05, 0.7], ease(lt / 7.5)), target: [-0.2, 0.8, -1.45], fov: 48}),
  },
  {
    id: 'atm',
    from: 30,
    to: 37,
    env: 'street',
    mood: 'night',
    rain: true,
    outfit: 'hoodie',
    actor: (lt) => ({
      position: STREET.atm,
      rotationY: Math.PI,
      layers: [
        {clip: 'idle', time: lt, weight: 1},
        {clip: 'headShake', time: lt - 2.6, weight: span(lt, 2.7, 3.6, 0.2)},
      ],
      poses: [
        {at: 0, pose: 'atm'},
        {at: 3.7, pose: 'handsOnHead'},
      ],
    }),
    camera: (lt) => ({position: lerpV([9.6, 1.6, 0.9], [9.1, 1.45, 0.2], ease(lt / 7)), target: [7.95, 1.3, -1.95], fov: 50}),
  },
  {
    id: 'realization',
    from: 37,
    to: 46.5,
    env: 'apt',
    mood: 'night',
    outfit: 'hoodie',
    actor: (lt) => ({
      position: APARTMENT.window,
      rotationY: Math.PI,
      layers: [
        {clip: 'idle', time: lt, weight: 1},
        {clip: 'sad_pose', time: 0, weight: 0.5},
      ],
      poses: [{at: 0, pose: 'pockets'}],
    }),
    camera: (lt) => ({position: lerpV([0.75, 1.62, -0.75], [0.5, 1.56, -1.15], ease(lt / 9.5)), target: [-0.3, 1.3, -3.0], fov: 54}),
  },
  {
    id: 'decision',
    from: 46.5,
    to: 53.5,
    env: 'apt',
    mood: 'morning',
    outfit: 'hoodie',
    actor: (lt) => ({
      position: APARTMENT.sofaSeat,
      rotationY: 0,
      layers: [
        {clip: 'idle', time: lt, weight: 1},
        {clip: 'agree', time: lt - 3.2, weight: span(lt, 3.3, 5.0, 0.25)},
      ],
      poses: [
        {at: 0, pose: 'sitPhone'},
        {at: 3.0, pose: 'sitBack'},
      ],
      phone: lt < 3.2 ? {glow: 0.4, screen: '#cfe0ff'} : null,
    }),
    camera: (lt) => ({position: lerpV([-1.2, 1.3, 1.8], [-0.7, 1.2, 1.1], ease(lt / 7)), target: [-0.2, 0.85, -1.45], fov: 50}),
  },
  {
    id: 'montage',
    from: 53.5,
    to: 63.5,
    env: 'street',
    mood: 'day',
    outfit: 'sport',
    actor: (lt) => ({
      position: [-32 + SPEED.run * lt, 0, STREET.walkZ],
      rotationY: Math.PI / 2,
      layers: [{clip: 'run', time: lt, weight: 1}],
      poses: [],
    }),
    camera: (lt) => {
      const x = -32 + SPEED.run * lt;
      return {position: [x + 3.0, 1.15, 4.2], target: [x + 0.4, 1.05, -0.6], fov: 52};
    },
  },
  {
    id: 'payoff',
    from: 63.5,
    to: 77,
    env: 'apt',
    mood: 'golden',
    outfit: 'smart',
    actor: (lt) => ({
      position: [0.95, 0, -0.15],
      rotationY: -0.35,
      layers: [
        {clip: 'idle', time: lt, weight: 1},
        {clip: 'agree', time: lt - 1.5, weight: span(lt, 1.6, 3.2, 0.25)},
      ],
      poses: [{at: 0, pose: 'proud'}],
    }),
    camera: (lt) => ({position: lerpV([-0.1, 1.3, 3.5], [0.15, 1.28, 2.95], ease(lt / 13)), target: [0.75, 0.98, -0.4], fov: 46}),
  },
];

const OUTRO = 70.5;
const END = 77;

// ------------------------------------------------------------------ HUD timeline
const SPENDS = [
  {t: 11.2, label: L('Rent', 'Loyer', 'Alquiler'), v: 750},
  {t: 12.6, label: L('Groceries', 'Courses', 'Compra'), v: 210},
  {t: 14.0, label: L('Sneakers', 'Sneakers', 'Zapatillas'), v: 120},
  {t: 15.4, label: L('Restaurant', 'Resto', 'Restaurante'), v: 45},
  {t: 16.8, label: L('Uber', 'Uber', 'Uber'), v: 18},
  {t: 18.2, label: L('Subscriptions', 'Abonnements', 'Suscripciones'), v: 54},
  {t: 19.6, label: L('Night out', 'Soirée', 'Fiesta'), v: 95},
  {t: 21.0, label: L('Online order', 'Commande en ligne', 'Pedido online'), v: 89},
];
const DEBT_STEPS = [
  {t: 33.0, label: L('MONTH 2', 'MOIS 2', 'MES 2'), v: -340},
  {t: 34.2, label: L('MONTH 5', 'MOIS 5', 'MES 5'), v: -1120},
  {t: 35.3, label: L('MONTH 9', 'MOIS 9', 'MES 9'), v: -1850},
  {t: 36.3, label: L('MONTH 14', 'MOIS 14', 'MES 14'), v: -2900},
];
const YEARS = [
  {t: 54.2, y: 1},
  {t: 56.6, y: 3},
  {t: 59.0, y: 5},
];

type HudState = {visible: boolean; label: string; title: string; value: number; tone: 'good' | 'warn' | 'bad' | 'neutral'; changedAt: number; prev: number};
const hudAt = (t: number, lang: Lang): HudState => {
  const BAL = tx(L('BALANCE', 'SOLDE', 'SALDO'), lang);
  if (t >= 4.9 && t < 10.5) {
    const on = t >= 5.2;
    return {visible: true, label: tx(L('DAY 1', 'JOUR 1', 'DÍA 1'), lang), title: BAL, value: on ? 2000 : 0, prev: 0, tone: 'good', changedAt: sec(5.2)};
  }
  if (t >= 10.5 && t < 22.5) {
    let v = 2000;
    let prev = 2000;
    let at = -100;
    let day = 2;
    SPENDS.forEach((s, i) => {
      if (t >= s.t) {
        prev = v;
        v -= s.v;
        at = sec(s.t);
        day = 2 + i * 2;
      }
    });
    return {visible: true, label: tx(L(`DAY ${day}`, `JOUR ${day}`, `DÍA ${day}`), lang), title: BAL, value: v, prev, tone: v > 900 ? 'good' : 'warn', changedAt: at};
  }
  if (t >= 22.5 && t < 30) return {visible: true, label: tx(L('DAY 18', 'JOUR 18', 'DÍA 18'), lang), title: BAL, value: 12, prev: 619, tone: 'bad', changedAt: sec(22.7)};
  if (t >= 30 && t < 37) {
    let cur = {label: L('MONTH 1', 'MOIS 1', 'MES 1'), v: 12, t: 30};
    let prev = 12;
    DEBT_STEPS.forEach((d) => {
      if (t >= d.t) {
        prev = cur.v;
        cur = d;
      }
    });
    return {visible: true, label: tx(cur.label, lang), title: BAL, value: cur.v, prev, tone: cur.v < 0 ? 'bad' : 'warn', changedAt: sec(cur.t)};
  }
  if (t >= 53.5 && t < 63.5) {
    const WORTH = tx(L('INVESTED · WORTH', 'INVESTI · VALEUR', 'INVERTIDO · VALOR'), lang);
    let cur = {y: 0, t: 53.5};
    let prev = 0;
    YEARS.forEach((y) => {
      if (t >= y.t) {
        prev = cur.y ? worth(cur.y) : 0;
        cur = y;
      }
    });
    if (!cur.y) return {visible: false, label: '', title: '', value: 0, prev: 0, tone: 'good', changedAt: -100};
    return {visible: true, label: tx(L(`YEAR ${cur.y}`, `AN ${cur.y}`, `AÑO ${cur.y}`), lang), title: WORTH, value: worth(cur.y), prev, tone: 'good', changedAt: sec(cur.t)};
  }
  if (t >= 64 && t < OUTRO) {
    return {visible: true, label: tx(L('YEAR 10', 'AN 10', 'AÑO 10'), lang), title: tx(L('INVESTED · WORTH', 'INVESTI · VALEUR', 'INVERTIDO · VALOR'), lang), value: worth(10), prev: worth(5), tone: 'good', changedAt: sec(64)};
  }
  return {visible: false, label: '', title: '', value: 0, prev: 0, tone: 'neutral', changedAt: -100};
};

// ------------------------------------------------------------------ subtitles
const SUBS: {from: number; to: number; text: ReturnType<typeof L>; color?: string; big?: boolean}[] = [
  {from: 0.3, to: 2.1, text: L('He earned $2,000 a month.', 'Il gagnait 2 000 € par mois.', 'Ganaba 2.000 € al mes.'), big: true},
  {from: 2.1, to: 3.95, text: L('And yet, he never had anything.', 'Et pourtant, il n’avait jamais rien.', 'Y aun así, nunca tenía nada.'), big: true, color: C.gold},
  {from: 4.4, to: 6.6, text: L('Payday.', 'Jour de paie.', 'Día de cobro.')},
  {from: 7.4, to: 10.3, text: L('“This month, I’ll save. For sure.”', '« Ce mois-ci, c’est sûr, je mets de côté. »', '«Este mes sí que ahorro.»')},
  {from: 11.0, to: 13.2, text: L('Rent. Normal.', 'Le loyer. Normal.', 'El alquiler. Normal.')},
  {from: 15.6, to: 18.0, text: L('Just a little treat.', 'Juste un petit plaisir.', 'Solo un caprichito.')},
  {from: 19.4, to: 22.2, text: L('He deserves it, right?', 'Il le mérite, non ?', 'Se lo merece, ¿no?')},
  {from: 23.0, to: 26.0, text: L('Day 18. $12 left.', 'Jour 18. Il reste 12 €.', 'Día 18. Quedan 12 €.'), big: true},
  {from: 26.3, to: 29.8, text: L('And 12 more days to go.', 'Et encore 12 jours à tenir.', 'Y aún 12 días por delante.')},
  {from: 30.5, to: 33.0, text: L('Every month. Same story.', 'Chaque mois. La même histoire.', 'Cada mes. La misma historia.')},
  {from: 33.4, to: 36.8, text: L('And the credit card keeps growing.', 'Et la carte de crédit qui grossit.', 'Y la tarjeta de crédito no para de crecer.')},
  {from: 37.4, to: 39.6, text: L('One night, he does the math.', 'Un soir, il fait le calcul.', 'Una noche, hace las cuentas.')},
  {from: 39.8, to: 41.7, text: L('10 years × $2,000 a month…', '10 ans × 2 000 € par mois…', '10 años × 2.000 € al mes…')},
  {from: 41.8, to: 43.6, text: L('= $240,000 earned.', '= 240 000 € gagnés.', '= 240.000 € ganados.'), big: true},
  {from: 43.8, to: 46.4, text: L('He kept: $0.', 'Il en a gardé : 0 €.', 'Se ha quedado: 0 €.'), big: true, color: C.red},
  {from: 46.7, to: 49.0, text: L('That night, he changed ONE thing.', 'Ce soir-là, il a changé UNE chose.', 'Esa noche cambió UNA cosa.')},
  {from: 49.2, to: 53.3, text: L('10% for himself. Before everything else.', '10 % pour lui. Avant tout le reste.', 'Un 10 % para él. Antes que nada.'), color: C.gold},
  {from: 54.0, to: 57.8, text: L('No miracle. Just consistency.', 'Pas de miracle. Juste de la régularité.', 'Sin milagros. Solo constancia.')},
  {from: 58.2, to: 62.8, text: L('Same salary. Every year.', 'Le même salaire. Chaque année.', 'El mismo sueldo. Cada año.')},
  {from: 64.2, to: 66.6, text: L('10 years later.', '10 ans plus tard.', '10 años después.')},
  {from: 66.8, to: 70.3, text: L('Same salary. Different life.', 'Même salaire. Autre vie.', 'Mismo sueldo. Otra vida.'), big: true, color: C.gold},
];

// ------------------------------------------------------------------ sound design
const cues: SfxCue[] = [
  {frame: 0, name: 'heartbeat', gain: 0.6},
  ...SCENES.slice(1).map((s) => ({frame: sec(s.from) - 6, name: 'whoosh' as const, gain: 0.45})),
  {frame: sec(5.0), name: 'notif'},
  {frame: sec(5.25), name: 'cash'},
  {frame: sec(7.1), name: 'pop'},
  ...SPENDS.map((s) => ({frame: sec(s.t), name: 'drain' as const})),
  {frame: sec(22.7), name: 'fail', gain: 0.6},
  ...[23.2, 24.4, 25.6, 26.8].map((s) => ({frame: sec(s), name: 'heartbeat' as const, gain: 0.7})),
  {frame: sec(31.2), name: 'type'},
  {frame: sec(32.2), name: 'fail', gain: 0.5},
  ...DEBT_STEPS.map((d) => ({frame: sec(d.t), name: 'tick' as const})),
  {frame: sec(41.8), name: 'impact', gain: 0.6},
  {frame: sec(43.8), name: 'boom', gain: 0.7},
  {frame: sec(47.6), name: 'notif'},
  ...YEARS.map((y) => ({frame: sec(y.t), name: 'cash' as const, gain: 0.7})),
  {frame: sec(64), name: 'ding'},
  {frame: sec(OUTRO) - sec(1.6), name: 'riser', gain: 0.6},
  {frame: sec(OUTRO), name: 'boom', gain: 0.7},
];

const RAIN_RANGES: [number, number, number][] = [
  [0, 4, 1],
  [22.5, 30, 0.35],
  [30, 37, 1],
  [37, 46.5, 0.3],
];

// ------------------------------------------------------------------ component
export const SalaryStory3D: React.FC<{lang: Lang}> = ({lang}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const asset = useMannequinAsset();
  const tex = useTextures();
  const sc = SCENES.find((s) => t >= s.from && t < s.to) ?? SCENES[SCENES.length - 1];
  const lt = t - sc.from;
  const actor = sc.actor(lt);
  const shot = sc.camera(lt);
  const poses = poseTrack3D(lt, actor.poses);
  const hud = hudAt(t, lang);
  // dip to black between scenes
  const cut = Math.min(...SCENES.slice(1).map((s) => Math.abs(t - s.from)));
  const black = Math.max(0, 1 - cut / 0.22);
  const sm = sc.env === 'street' ? STREET_MOOD[sc.mood as StreetMood] : null;
  // count-up of the balance on change
  const k = Math.min(1, (frame - hud.changedAt) / 14);
  const shown = hud.changedAt > 0 ? hud.prev + (hud.value - hud.prev) * (k < 0 ? 0 : 1 - Math.pow(1 - k, 3)) : hud.value;

  return (
    <AbsoluteFill style={{background: '#000'}}>
      {asset && tex && (
        <Scene3D
          shot={shot}
          background={sm ? sm.bg : '#000000'}
          fog={sm ? [sm.fog, 20, 75] : undefined}
          envIntensity={sm ? sm.env : sc.mood === 'night' ? 0.08 : 0.42}
          exposure={sc.mood === 'night' ? 0.95 : 1.0}
        >
          {sc.env === 'apt' ? (
            <Apartment tex={tex} mood={sc.mood as ApartmentMood} />
          ) : (
            <Street
              tex={tex}
              mood={sc.mood as StreetMood}
              rain={sc.rain}
              t={t}
              focusX={actor.position[0]}
              atmLines={lang === 'en' ? ['BALANCE', '-$340.00', 'Insufficient funds'] : lang === 'es' ? ['SALDO', '-340,00 €', 'Fondos insuficientes'] : ['SOLDE', '-340,00 €', 'Fonds insuffisants']}
              atmBad
            />
          )}
          <Mannequin asset={asset} outfit={sc.outfit} position={actor.position} rotationY={actor.rotationY} layers={actor.layers} poses={poses} phone={actor.phone ?? null} />
        </Scene3D>
      )}
      {/* cinematic grade */}
      <AbsoluteFill style={{background: 'radial-gradient(115% 80% at 50% 48%, transparent 52%, #000b 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #000b 0%, transparent 20%, transparent 70%, #000c 100%)'}} />
      <BalanceHud
        frame={frame}
        visible={hud.visible && t < OUTRO}
        label={hud.label}
        title={hud.title}
        amount={formatValue(shown, lang)}
        tone={hud.tone}
        changedAt={hud.changedAt}
      />
      <Notification
        frame={frame}
        at={sec(4.9)}
        until={sec(7.2)}
        app={tx(L('BANK', 'BANQUE', 'BANCO'), lang)}
        title={tx(L('Salary received', 'Salaire reçu', 'Nómina recibida'), lang)}
        body={`+${formatValue(2000, lang)}`}
      />
      <Notification
        frame={frame}
        at={sec(47.5)}
        until={sec(50.8)}
        app={tx(L('BANK · INVESTMENTS', 'BANQUE · PLACEMENTS', 'BANCO · INVERSIONES'), lang)}
        title={tx(L('Scheduled transfer', 'Virement programmé', 'Transferencia programada'), lang)}
        body={tx(L(`$200 every month → invested`, `200 € chaque mois → investis`, `200 € cada mes → invertidos`), lang)}
        accent={C.blue}
      />
      <SpendChips frame={frame} until={sec(22.4)} items={SPENDS.map((s) => ({at: sec(s.t), label: tx(s.label, lang), amount: `-${formatValue(s.v, lang)}`}))} />
      {SUBS.map((s, i) => (
        <Subtitle key={i} frame={frame} from={sec(s.from)} to={sec(s.to)} text={tx(s.text, lang)} color={s.color} big={s.big} y={s.big && s.from < 4 ? 1000 : 1500} />
      ))}
      <AbsoluteFill style={{background: '#000', opacity: black}} />
      <Outro
        frame={frame}
        start={sec(OUTRO)}
        y={900}
        lines={[
          {text: tx(L('It’s not what you earn.', 'Ce n’est pas ce que tu gagnes.', 'No es lo que ganas.'), lang)},
          {text: tx(L('It’s what you keep.', 'C’est ce que tu gardes.', 'Es lo que guardas.'), lang), color: C.gold},
        ]}
        cta={tx(L('How much do you keep each month?', 'Tu gardes combien chaque mois ?', '¿Cuánto guardas cada mes?'), lang)}
        ctaSub={tx(
          L(
            'Hypothesis: 200/month at 7%/yr average. Not financial advice. 👇',
            'Hypothèse : 200 €/mois à 7 %/an en moyenne. Pas un conseil financier. 👇',
            'Hipótesis: 200 €/mes al 7 %/año de media. No es consejo financiero. 👇',
          ),
          lang,
        )}
      />
      {/* music: sad piano, silence on the reveal, then hope */}
      <Sequence from={0} durationInFrames={sec(46.6)} layout="none">
        <Html5Audio
          src={staticFile('music/piano_sad.mp3')}
          volume={(f) => 0.55 * interpolate(f, [0, 10, sec(41.5), sec(43.6), sec(46.4)], [0, 1, 1, 0.12, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
        />
      </Sequence>
      <Sequence from={sec(46.5)} durationInFrames={sec(END - 46.5)} layout="none">
        <Html5Audio
          src={staticFile('music/piano_hope.mp3')}
          volume={(f) => 0.55 * interpolate(f, [0, 25, sec(END - 46.5) - 30, sec(END - 46.5)], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
        />
      </Sequence>
      {RAIN_RANGES.map(([a, b, g]) => (
        <Sequence key={a} from={sec(a)} durationInFrames={sec(b - a)} layout="none">
          <Html5Audio src={staticFile('sfx/rain.wav')} loop volume={(f) => 0.4 * g * interpolate(f, [0, 8, sec(b - a) - 8, sec(b - a)], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
        </Sequence>
      ))}
      <SfxTrack cues={cues} />
    </AbsoluteFill>
  );
};

export const ep07: Episode = {
  id: 'ep07',
  name: 'He earned 2,000/month (3D story, 77 s — TikTok 1 min+)',
  kind: 'custom',
  component: SalaryStory3D,
  durationInFrames: sec(END),
  post: {
    title: L('He earned $2,000 a month… and never had anything', 'Il gagnait 2 000 € par mois… et n’avait jamais rien', 'Ganaba 2.000 € al mes… y nunca tenía nada'),
    caption: L(
      'Same salary, two lives. The only difference: 10% paid to himself first. How much do you keep each month? 👇',
      'Même salaire, deux vies. La seule différence : 10 % pour lui, en premier. Tu gardes combien chaque mois ? 👇',
      'Mismo sueldo, dos vidas. La única diferencia: un 10 % para él, primero. ¿Cuánto guardas cada mes? 👇',
    ),
    hashtags: L(
      '#money #personalfinance #investing #savings #financialfreedom #storytime',
      '#argent #financespersonnelles #épargne #investir #libertéfinancière #histoirevraie',
      '#dinero #finanzaspersonales #ahorro #invertir #libertadfinanciera #historia',
    ),
    coverAt: 27,
  },
};
