import React from 'react';
import {AbsoluteFill, getInputProps, Html5Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {MusicTrack, SfxTrack} from '../components/AudioTrack';
import {Notification, Subtitle} from '../components/Hud';
import {BankApp, Chip, CutFlash, DebtCard, Grain, GrowthChart, Kinetic, MDBackdrop, Odometer} from '../components/md/Motion';
import {Outro} from '../components/UI';
import {fvMonthly} from '../lib/finance';
import {ensureFonts} from '../lib/fonts';
import {formatValue, Lang, tx} from '../lib/i18n';
import {SfxCue} from '../lib/sfx';
import {EASE, pop, prog, sec} from '../lib/timing';
import {Apartment, APARTMENT, ApartmentMood} from '../three/env/Apartment';
import {Clay, Scene3D, useTextures} from '../three/env/kit';
import {Street, STREET} from '../three/env/Street';
import {Layer, Mannequin, span, SPEED, useMannequinAsset} from '../three/Mannequin';
import {Pose3DName, poseTrack3D} from '../three/Pose3D';
import type {CameraShot} from '../three/Studio';
import {C, FONT, FPS, W} from '../theme';
import type {Episode} from './types';

ensureFonts();

// =====================================================================================
// "Mannequin world" — black & white 3D (bare mannequin, real-shaped sets) + COLOR motion design.
// ~90 s for TikTok's 1 min+ program. Built to render fast without a GPU: 3D only where it matters,
// motion-design inserts (HTML/SVG) in between, matte clay materials, light shadows.
// =====================================================================================

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const END = 90;
const worth = (y: number) => Math.round(fvMonthly(200, 0.07, y * 12));

type V3 = [number, number, number];
type Shot3D = {
  from: number;
  to: number;
  env: 'apt' | 'street';
  mood: ApartmentMood | 'day' | 'night';
  rain?: boolean;
  actor: (lt: number) => {position: V3; rotationY: number; layers: Layer[]; poses: {at: number; pose: Pose3DName | null}[]; phone?: {glow: number} | null};
  camera: (lt: number) => CameraShot;
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * Math.min(1, Math.max(0, t));
const lerpV = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ease = (t: number) => t * t * (3 - 2 * t);
const TABLE: [number, number] = [0.85, -0.3];
const SEAT = APARTMENT.sofaSeat;

const SHOTS: Shot3D[] = [
  {
    // payday, morning
    from: 5,
    to: 15,
    env: 'apt',
    mood: 'morning',
    actor: (lt) => ({
      position: SEAT,
      rotationY: 0,
      layers: [{clip: 'idle', time: lt, weight: 1}],
      poses: [
        {at: 0, pose: 'sitPhone'},
        {at: 3.6, pose: 'sitCheer'},
        {at: 5.4, pose: 'sitBack'},
      ],
      phone: lt < 3.55 ? {glow: 0.5} : null, // put away before the arms go up
    }),
    camera: (lt) => ({position: lerpV([-1.1, 1.3, 2.5], [-0.75, 1.18, 1.75], ease(lt / 10)), target: [-0.2, 0.75, -1.42], fov: 48}),
  },
  {
    // walking past the shops
    from: 15,
    to: 22,
    env: 'street',
    mood: 'day',
    actor: (lt) => ({
      position: [-18 + SPEED.walk * 0.8 * lt, 0, STREET.walkZ],
      rotationY: Math.PI / 2,
      layers: [{clip: 'walk', time: lt * 0.8, weight: 1}],
      poses: [],
    }),
    camera: (lt) => {
      const x = -18 + SPEED.walk * 0.8 * lt; // tree-free stretch: nothing crosses the camera
      return {position: [x + 5.8, 1.8, 4.4], target: [x - 0.6, 1.1, -1.0], fov: 46};
    },
  },
  {
    // day 18, night
    from: 31,
    to: 39,
    env: 'apt',
    mood: 'night',
    actor: (lt) => ({
      position: SEAT,
      rotationY: 0,
      layers: [{clip: 'idle', time: lt, weight: 1}],
      poses: [
        {at: 0, pose: 'sitPhone'},
        {at: 2.6, pose: 'headInHands'},
      ],
      phone: lt < 2.9 ? {glow: 1.4} : null,
    }),
    camera: (lt) => ({position: lerpV([-0.95, 1.15, 2.1], [-0.6, 1.05, 1.45], ease(lt / 8)), target: [-0.2, 0.78, -1.42], fov: 46}),
  },
  {
    // the math, at the window
    from: 47,
    to: 55,
    env: 'apt',
    mood: 'night',
    actor: (lt) => ({
      position: APARTMENT.window,
      rotationY: Math.PI,
      layers: [
        {clip: 'idle', time: lt, weight: 1},
        {clip: 'sad_pose', time: 0, weight: 0.5},
      ],
      poses: [{at: 0, pose: 'pockets'}],
    }),
    camera: (lt) => ({position: lerpV([0.8, 1.66, -0.6], [0.6, 1.6, -0.95], ease(lt / 8)), target: [-0.3, 1.25, -3.0], fov: 54}),
  },
  {
    // the decision, morning
    from: 60,
    to: 66,
    env: 'apt',
    mood: 'morning',
    actor: (lt) => ({
      position: SEAT,
      rotationY: 0,
      layers: [
        {clip: 'idle', time: lt, weight: 1},
        {clip: 'agree', time: lt - 3.4, weight: span(lt, 3.5, 5.2, 0.25)},
      ],
      poses: [
        {at: 0, pose: 'sitPhone'},
        {at: 3.2, pose: 'sitBack'},
      ],
      phone: lt < 3.4 ? {glow: 0.5} : null,
    }),
    camera: (lt) => ({position: lerpV([-1.15, 1.25, 2.2], [-0.85, 1.15, 1.6], ease(lt / 6)), target: [-0.2, 0.78, -1.42], fov: 48}),
  },
  {
    // 10 years later, golden light
    from: 76,
    to: 83,
    env: 'apt',
    mood: 'golden',
    actor: (lt) => ({
      position: [-0.35, 0, -0.45],
      rotationY: 0.15,
      layers: [
        {clip: 'idle', time: lt, weight: 1},
        {clip: 'agree', time: lt - 2, weight: span(lt, 2.1, 3.6, 0.25)},
      ],
      poses: [{at: 0, pose: 'proud'}],
    }),
    camera: (lt) => ({position: lerpV([0.5, 1.3, 3.1], [0.3, 1.25, 2.45], ease(lt / 7)), target: [-0.35, 0.98, -0.45], fov: 46}),
  },
];

const CUTS = [5, 15, 22, 31, 39, 47, 55, 60, 66, 76, 83];

// bank statement: 2 000 -> 12 over 8 transactions
const TXNS = [
  {t: 23.0, icon: 'house', label: L('Rent', 'Loyer', 'Alquiler'), v: 750, day: 1},
  {t: 24.0, icon: 'bag', label: L('Groceries', 'Courses', 'Compra'), v: 210, day: 3},
  {t: 25.0, icon: 'shoe', label: L('Sneakers', 'Sneakers', 'Zapatillas'), v: 120, day: 5},
  {t: 25.9, icon: 'burger', label: L('Restaurant', 'Resto', 'Restaurante'), v: 45, day: 7},
  {t: 26.8, icon: 'tv', label: L('Subscriptions', 'Abonnements', 'Suscripciones'), v: 54, day: 9},
  {t: 27.7, icon: 'beer', label: L('Night out', 'Soirée', 'Fiesta'), v: 95, day: 12},
  {t: 28.6, icon: 'bill', label: L('Bills', 'Factures', 'Facturas'), v: 380, day: 15},
  {t: 29.6, icon: 'card', label: L('Online shopping', 'Achats en ligne', 'Compras online'), v: 334, day: 18},
] as const;

const DEBT = [
  {t: 39.6, m: 2, v: 340},
  {t: 41.6, m: 5, v: 1120},
  {t: 43.4, m: 9, v: 1850},
  {t: 45.2, m: 14, v: 2900},
];

const cues: SfxCue[] = [
  // hook: counter ticks then the slam
  ...Array.from({length: 10}).map((_, i) => ({frame: sec(0.35 + i * 0.12), name: 'tick' as const, gain: 0.6})),
  {frame: sec(1.6), name: 'cash'},
  {frame: sec(3.1), name: 'pop'},
  {frame: sec(3.6), name: 'impact'},
  ...CUTS.map((c) => ({frame: sec(c) - 5, name: 'whoosh' as const, gain: 0.45})),
  {frame: sec(6.0), name: 'notif'},
  {frame: sec(6.3), name: 'cash', gain: 0.7},
  {frame: sec(8.6), name: 'pop'},
  ...TXNS.map((t) => ({frame: sec(t.t), name: 'drain' as const})),
  {frame: sec(29.9), name: 'fail', gain: 0.6},
  ...[31.8, 33.0, 34.2, 35.4].map((s) => ({frame: sec(s), name: 'heartbeat' as const, gain: 0.7})),
  ...DEBT.map((d) => ({frame: sec(d.t), name: 'tick' as const})),
  ...[47.6, 48.6, 49.6].map((s) => ({frame: sec(s), name: 'pop' as const, gain: 0.7})),
  {frame: sec(50.8), name: 'impact', gain: 0.6},
  {frame: sec(52.6), name: 'boom', gain: 0.7},
  {frame: sec(55.3), name: 'type'},
  {frame: sec(56.2), name: 'type'},
  {frame: sec(57.6), name: 'impact', gain: 0.6},
  {frame: sec(60.6), name: 'notif'},
  ...[67.2, 69.2, 71.2, 73.2].map((s) => ({frame: sec(s), name: 'coin' as const})),
  {frame: sec(71.5), name: 'ding', gain: 0.6},
  {frame: sec(77), name: 'cash', gain: 0.7},
  {frame: sec(79), name: 'ding'},
  {frame: sec(83) - sec(1.6), name: 'riser', gain: 0.5},
  {frame: sec(83), name: 'boom', gain: 0.6},
];

const RAIN: [number, number, number][] = [
  [31, 39, 0.3],
  [47, 55, 0.25],
];

// ------------------------------------------------------------------ 3D layer (black & white)
// ONE persistent canvas for the whole film (hidden during motion-design inserts): shaders compile once per
// render tab instead of once per shot — a big win in software rendering.
const IDLE_SHOT: CameraShot = {position: [0, 1.5, 3], target: [0, 1, 0], fov: 45};
const World3D: React.FC<{shot: Shot3D | undefined; t: number}> = ({shot, t}) => {
  const asset = useMannequinAsset();
  const tex = useTextures();
  const lt = shot ? t - shot.from : 0;
  const a = shot ? shot.actor(lt) : null;
  const poses = a && shot ? poseTrack3D(lt, a.poses, 0.8) : [];
  const night = shot?.mood === 'night';
  return (
    <AbsoluteFill style={{filter: `grayscale(1) contrast(${night ? 1.12 : 1.05}) brightness(${night ? 1.0 : 1.04})`, opacity: shot ? 1 : 0}}>
      {asset && tex && (
        <Scene3D
          fast
          shot={shot ? shot.camera(lt) : IDLE_SHOT}
          background={shot?.env === 'street' ? '#a9b4c2' : '#000'}
          fog={shot?.env === 'street' ? ['#b9c2cc', 22, 70] : undefined}
          envIntensity={night ? 0.06 : 0.3}
        >
          {shot && (
            <Clay>
              {shot.env === 'apt' ? (
                <Apartment tex={tex} mood={shot.mood as ApartmentMood} fast tableAt={TABLE} />
              ) : (
                <Street tex={tex} mood="day" t={t} focusX={a!.position[0]} fast />
              )}
            </Clay>
          )}
          {a && (
            <Mannequin asset={asset} fast position={[a.position[0], a.position[1] + 0.005, a.position[2]]} rotationY={a.rotationY} layers={a.layers} poses={poses} phone={a.phone ?? null} />
          )}
        </Scene3D>
      )}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ main
export const MannequinWorld: React.FC<{lang: Lang}> = ({lang}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const shot = SHOTS.find((s) => t >= s.from && t < s.to);
  const f = (s: number) => sec(s);
  const money = (v: number) => formatValue(v, lang);
  const DAY = tx(L('DAY', 'JOUR', 'DÍA'), lang);
  const YEAR = tx(L('YEAR', 'AN', 'AÑO'), lang);

  // live balance (bank app)
  let bal = 2000;
  let day = 1;
  TXNS.forEach((x) => {
    const p = prog(frame, f(x.t), 10, EASE.out);
    bal -= x.v * p;
    if (p > 0) day = x.day;
  });
  // live debt
  let debt = 0;
  let month = 1;
  let monthAt = f(39);
  DEBT.forEach((d, i) => {
    const prev = i ? DEBT[i - 1].v : 0;
    const p = prog(frame, f(d.t), 14, EASE.out);
    if (p > 0) {
      debt = prev + (d.v - prev) * p;
      month = d.m;
      monthAt = f(d.t);
    }
  });

  return (
    <AbsoluteFill style={{background: '#000'}}>
      <World3D shot={shot} t={t} />
      {shot ? null : t < 5 ? (
        // ---------------- HOOK: rolling salary + kinetic slam
        <MDBackdrop frame={frame} glow={C.gold}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 620, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
            <div style={{transform: `scale(${0.6 + 0.4 * Math.min(1, pop(frame, 4, 200, 14))})`}}>
              <Odometer value={2000 * prog(frame, f(0.3), f(1.3), EASE.out)} text={money(Math.round(2000 * prog(frame, f(0.3), f(1.3), EASE.out)))} size={210} color={C.gold} strokePx={16} glow="#ffc53266" />
            </div>
            <div style={{fontFamily: FONT.ui, fontWeight: 900, fontSize: 52, color: '#cfd3dc', letterSpacing: 8, opacity: prog(frame, f(1.4), 8)}}>
              {tx(L('A MONTH', 'PAR MOIS', 'AL MES'), lang)}
            </div>
          </div>
          <Kinetic
            frame={frame}
            y={1200}
            lines={[
              {text: tx(L('And yet…', 'Et pourtant…', 'Y aun así…'), lang), at: f(2.3), style: 'up', size: 70, font: 'ui', color: '#cfd3dc'},
              {text: tx(L('he never had', 'il n’avait', 'nunca tenía'), lang), at: f(3.1), size: 96},
              {text: tx(L('ANYTHING.', 'JAMAIS RIEN.', 'NADA.'), lang), at: f(3.6), size: 140, color: C.red},
            ]}
          />
        </MDBackdrop>
      ) : t < 31 ? (
        // ---------------- BANK APP: the salary melts
        <MDBackdrop frame={frame} glow={bal < 300 ? C.red : C.blue}>
          <div style={{position: 'absolute', top: 150, width: W, textAlign: 'center', fontFamily: FONT.display, fontSize: 70, color: C.text, ...{WebkitTextStroke: `9px ${C.ink}`, paintOrder: 'stroke fill'}}}>
            {tx(L('Where did it go?', 'Où il est passé ?', '¿Dónde se fue?'), lang)}
          </div>
          <BankApp
            frame={frame}
            start={f(22)}
            title={tx(L('Checking account', 'Compte courant', 'Cuenta corriente'), lang)}
            balanceLabel={tx(L('BALANCE', 'SOLDE', 'SALDO'), lang)}
            balance={bal}
            balanceText={money(Math.round(bal))}
            dayLabel={`${DAY} ${day}`}
            danger={bal < 300}
            txns={TXNS.map((x) => ({at: f(x.t), icon: x.icon, label: tx(x.label, lang), amount: `-${money(x.v)}`, day: `${DAY} ${x.day}`}))}
          />
        </MDBackdrop>
      ) : t < 47 ? (
        // ---------------- DEBT: the credit card grows
        <MDBackdrop frame={frame} glow={C.red}>
          <DebtCard
            frame={frame}
            start={f(39)}
            debt={debt}
            debtText={`-${money(Math.round(debt))}`}
            month={tx(L(`MONTH ${month}`, `MOIS ${month}`, `MES ${month}`), lang)}
            monthAt={monthAt}
            limitLabel={tx(L('CREDIT LIMIT USED', 'PLAFOND UTILISÉ', 'LÍMITE USADO'), lang)}
            ratio={debt / 3000}
          />
          <Kinetic
            frame={frame}
            y={1480}
            lines={[
              {text: tx(L('Every month. Same story.', 'Chaque mois. La même histoire.', 'Cada mes. La misma historia.'), lang), at: f(40.2), style: 'up', size: 62},
              {text: tx(L('And the card keeps growing.', 'Et la carte qui grossit.', 'Y la tarjeta crece.'), lang), at: f(43.2), style: 'up', size: 62, color: C.red},
            ]}
          />
        </MDBackdrop>
      ) : t < 60 ? (
        // ---------------- TURNING POINT
        <MDBackdrop frame={frame} glow={C.gold}>
          <Kinetic
            frame={frame}
            y={900}
            gap={40}
            lines={[
              {text: tx(L('That night, he changed ONE thing.', 'Ce soir-là, il a changé UNE chose.', 'Esa noche cambió UNA cosa.'), lang), at: f(55.3), style: 'type', size: 58, font: 'ui'},
              {text: '10 %', at: f(57.6), size: 260, color: C.gold},
              {text: tx(L('for himself. First.', 'pour lui. D’abord.', 'para él. Primero.'), lang), at: f(58.3), style: 'up', size: 72},
            ]}
          />
        </MDBackdrop>
      ) : t < 76 ? (
        // ---------------- GROWTH
        <MDBackdrop frame={frame} glow={C.green}>
          <GrowthChart
            frame={frame}
            start={f(66)}
            dur={f(10)}
            values={Array.from({length: 11}, (_, y) => worth(y))}
            labelOf={(y) => (y ? `${YEAR} ${y}` : tx(L('START', 'DÉPART', 'INICIO'), lang))}
            valueText={(v) => money(v)}
            yearWord={YEAR}
          />
          <Chip frame={frame} at={f(71.5)} text={tx(L('DEBT: $0', 'DETTES : 0 €', 'DEUDAS: 0 €'), lang)} color={C.green} x={W / 2} y={1440} />
          <Kinetic
            frame={frame}
            y={1580}
            lines={[{text: tx(L('No miracle. Just consistency.', 'Pas de miracle. Juste de la régularité.', 'Sin milagros. Solo constancia.'), lang), at: f(67), style: 'up', size: 50, font: 'ui'}]}
          />
        </MDBackdrop>
      ) : (
        // ---------------- OUTRO backdrop
        <MDBackdrop frame={frame} glow={C.gold} />
      )}

      {/* ---------------- overlays on the 3D shots (color on black & white) */}
      {shot && <AbsoluteFill style={{background: 'radial-gradient(115% 80% at 50% 48%, transparent 50%, #000c 100%)'}} />}
      {t >= 5 && t < 15 && (
        <>
          <Notification frame={frame} at={f(5.9)} until={f(9.6)} app={tx(L('BANK', 'BANQUE', 'BANCO'), lang)} title={tx(L('Salary received', 'Salaire reçu', 'Nómina recibida'), lang)} body={`+${money(2000)}`} />
          <TopCounter frame={frame} at={f(6.3)} label={`${DAY} 1`} value={2000 * prog(frame, f(6.3), 18, EASE.out)} text={money(Math.round(2000 * prog(frame, f(6.3), 18, EASE.out)))} color={C.green} />
          <Subtitle frame={frame} from={f(5.4)} to={f(7.8)} text={tx(L('Payday.', 'Jour de paie.', 'Día de cobro.'), lang)} />
          <Subtitle frame={frame} from={f(10.4)} to={f(14.7)} text={tx(L('“This month, I’ll save. For sure.”', '« Ce mois-ci, c’est sûr, je mets de côté. »', '«Este mes sí que ahorro.»'), lang)} />
        </>
      )}
      {t >= 15 && t < 22 && (
        <>
          <Subtitle frame={frame} from={f(15.5)} to={f(18.3)} text={tx(L('The rent. Normal.', 'Le loyer. Normal.', 'El alquiler. Normal.'), lang)} />
          <Subtitle frame={frame} from={f(18.6)} to={f(21.8)} text={tx(L('A few little treats…', 'Quelques petits plaisirs…', 'Unos caprichitos…'), lang)} />
        </>
      )}
      {t >= 31 && t < 39 && (
        <>
          <TopCounter frame={frame} at={f(31)} label={`${DAY} 18`} value={12} text={money(12)} color={C.red} />
          <Subtitle frame={frame} from={f(31.6)} to={f(34.8)} text={tx(L('Day 18. $12 left.', 'Jour 18. Il reste 12 €.', 'Día 18. Quedan 12 €.'), lang)} big />
          <Subtitle frame={frame} from={f(35.1)} to={f(38.7)} text={tx(L('And 12 more days to go.', 'Et encore 12 jours à tenir.', 'Y aún 12 días por delante.'), lang)} />
        </>
      )}
      {t >= 47 && t < 55 && (
        <>
          <AbsoluteFill style={{background: 'linear-gradient(180deg, #000a 0%, #0006 45%, transparent 70%)'}} />
          <Kinetic
            frame={frame}
            y={640}
            gap={18}
            lines={[
              {text: tx(L('10 years', '10 ans', '10 años'), lang), at: f(47.6), style: 'up', size: 80},
              {text: tx(L('× 12 months', '× 12 mois', '× 12 meses'), lang), at: f(48.6), style: 'up', size: 80},
              {text: `× ${money(2000)}`, at: f(49.6), style: 'up', size: 80},
              {text: `= ${money(240000)}`, at: f(50.8), size: 120, color: C.gold},
              {text: tx(L('Kept: $0', 'Gardé : 0 €', 'Ahorrado: 0 €'), lang), at: f(52.6), size: 130, color: C.red},
            ]}
          />
        </>
      )}
      {t >= 60 && t < 66 && (
        <>
          <Notification
            frame={frame}
            at={f(60.5)}
            until={f(64)}
            app={tx(L('BANK · INVESTMENTS', 'BANQUE · PLACEMENTS', 'BANCO · INVERSIONES'), lang)}
            title={tx(L('Scheduled transfer', 'Virement programmé', 'Transferencia programada'), lang)}
            body={tx(L('$200 every month → invested', '200 € chaque mois → investis', '200 € cada mes → invertidos'), lang)}
            accent={C.blue}
          />
          <Subtitle frame={frame} from={f(63.4)} to={f(65.9)} text={tx(L('Automatic. Before anything else.', 'Automatique. Avant tout le reste.', 'Automático. Antes que nada.'), lang)} color={C.gold} />
        </>
      )}
      {t >= 76 && t < 83 && (
        <>
          <TopCounter frame={frame} at={f(76.8)} labelColor={C.gold} label={`${YEAR} 10`} value={worth(10) * prog(frame, f(76.8), 24, EASE.out)} text={money(Math.round(worth(10) * prog(frame, f(76.8), 24, EASE.out)))} color={C.green} />
          <Subtitle frame={frame} from={f(76.4)} to={f(78.8)} text={tx(L('10 years later.', '10 ans plus tard.', '10 años después.'), lang)} />
          <Subtitle frame={frame} from={f(79)} to={f(82.8)} text={tx(L('Same salary. Different life.', 'Même salaire. Autre vie.', 'Mismo sueldo. Otra vida.'), lang)} big color={C.gold} />
        </>
      )}
      <Outro
        frame={frame}
        start={f(83)}
        y={860}
        lines={[
          {text: tx(L('It’s not what you earn.', 'Ce n’est pas ce que tu gagnes.', 'No es lo que ganas.'), lang)},
          {text: tx(L('It’s what you keep.', 'C’est ce que tu gardes.', 'Es lo que guardas.'), lang), color: C.gold},
        ]}
        cta={tx(L('How much do you keep each month?', 'Tu gardes combien chaque mois ?', '¿Cuánto guardas cada mes?'), lang)}
        ctaSub={tx(L('200/month at 7%/yr (hypothesis). Not financial advice. 👇', '200 €/mois à 7 %/an (hypothèse). Pas un conseil financier. 👇', '200 €/mes al 7 %/año (hipótesis). No es consejo financiero. 👇'), lang)}
      />
      <CutFlash frame={frame} at={CUTS.map(f)} />
      {/* film grain: off by default (costs ~30% render time in software + bloats the file); --props '{"grain":true}' */}
      {(getInputProps() as {grain?: boolean}).grain && <Grain frame={frame} opacity={0.45} />}
      <Ep08Audio lang={lang} />
    </AbsoluteFill>
  );
};

/** Top widget: BIG time label (the key info: DAY 18, YEAR 10…) + rolling amount. */
const TopCounter: React.FC<{frame: number; at: number; label: string; value: number; text: string; color: string; labelColor?: string}> = ({
  frame,
  at,
  label,
  value,
  text,
  color,
  labelColor = '#ffffff',
}) => {
  if (frame < at) return null;
  const s = Math.min(1.08, pop(frame, at, 260, 13));
  const s2 = Math.min(1, pop(frame, at + 6, 240, 15));
  return (
    <div style={{position: 'absolute', top: 150, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
      <div
        style={{
          fontFamily: FONT.display,
          fontSize: 120,
          lineHeight: 1,
          color: labelColor,
          WebkitTextStroke: `14px ${C.ink}`,
          paintOrder: 'stroke fill',
          textShadow: `0 8px 0 ${C.ink}aa, 0 16px 40px #000c`,
          transform: `scale(${s})`,
          opacity: Math.min(1, s * 1.5),
          letterSpacing: 2,
        }}
      >
        {label}
      </div>
      <div style={{transform: `scale(${s2})`, opacity: s2}}>
        <Odometer value={value} text={text} size={100} color={color} strokePx={11} />
      </div>
    </div>
  );
};

export const Ep08Audio: React.FC<{lang: Lang}> = () => (
  <>
    <MusicTrack name="score_ep08" duration={sec(END)} volume={0.62} />
    {RAIN.map(([a, b, g]) => (
      <Sequence key={a} from={sec(a)} durationInFrames={sec(b - a)} layout="none">
        <Html5Audio src={staticFile('sfx/rain.wav')} loop volume={(fr) => 0.4 * g * interpolate(fr, [0, 8, sec(b - a) - 8, sec(b - a)], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      </Sequence>
    ))}
    <SfxTrack cues={cues} />
  </>
);

export const ep08: Episode = {
  id: 'ep08',
  name: 'Mannequin world — B&W 3D + color motion design (90 s, fast render)',
  kind: 'custom',
  component: MannequinWorld,
  audio: Ep08Audio,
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
    coverAt: 26,
  },
};
