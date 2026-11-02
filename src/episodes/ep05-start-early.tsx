import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {MusicTrack, SfxTrack} from '../components/AudioTrack';
import {Background} from '../components/Backgrounds';
import {poseAt, PoseKey} from '../components/poses';
import {Coin, MoneyTree} from '../components/props/Money';
import {Chair} from '../components/props/Objects';
import {rigToWorld, solveRig, Stickman} from '../components/Stickman';
import {Banner, Bubble, Header, Hook, Label, Outro} from '../components/UI';
import {fvMonthly} from '../lib/finance';
import {ensureFonts} from '../lib/fonts';
import {formatValue, Lang, tx} from '../lib/i18n';
import {SfxCue} from '../lib/sfx';
import {arcPath, clamp, EASE, lerp, prog, sec, shake} from '../lib/timing';
import {C, FONT, W} from '../theme';
import type {Episode} from './types';

ensureFonts();

// ------------------------------------------------------------------ the maths (exact)
const PER_MONTH = 200;
const RATE = 0.08;
const r = RATE / 12;
const fvAt35 = fvMonthly(PER_MONTH, RATE, 120);
/** Alex: invests from 25 to 35, then stops and lets it grow. */
const alex = (age: number) => ({
  invested: PER_MONTH * 12 * clamp(age - 25, 0, 10),
  value: age <= 35 ? fvMonthly(PER_MONTH, RATE, (age - 25) * 12) : fvAt35 * Math.pow(1 + r, (age - 35) * 12),
});
/** Sam: waits, then invests from 35 to 65. */
const sam = (age: number) => ({
  invested: PER_MONTH * 12 * Math.max(0, age - 35),
  value: age <= 35 ? 0 : fvMonthly(PER_MONTH, RATE, (age - 35) * 12),
});
const FINAL_A = alex(65);
const FINAL_B = sam(65);
const MAX = FINAL_A.value;

// ------------------------------------------------------------------ timeline (frames)
const HOOK = sec(1.6);
const T35 = HOOK + sec(3.2); // age 35 reached
const T65 = T35 + sec(7.2); // age 65 reached
const REVEAL = T65 + sec(1.6);
const OUTRO = REVEAL;
const TOTAL = OUTRO + sec(3.8);

const ageAt = (f: number) =>
  f < HOOK ? 25 : f < T35 ? lerp(25, 35, prog(f, HOOK, T35 - HOOK, EASE.inOut)) : lerp(35, 65, prog(f, T35, T65 - T35, (t) => t));

const frameOfAge = (age: number) => (age <= 35 ? HOOK + ((age - 25) / 10) * (T35 - HOOK) : T35 + ((age - 35) / 30) * (T65 - T35));

const T = {
  title: {en: 'Same 200/month · 8%/yr', fr: 'Mêmes 200 €/mois · 8 %/an', es: 'Mismos 200 €/mes · 8 %/año'},
  age: {en: 'AGE', fr: 'ÂGE', es: 'EDAD'},
  years: {en: '', fr: ' ANS', es: ' AÑOS'},
  invested: {en: 'INVESTED', fr: 'INVESTI', es: 'INVERTIDO'},
  worth: {en: 'WORTH', fr: 'VALEUR', es: 'VALOR'},
  alexSub: {en: 'invests from 25 to 35', fr: 'investit de 25 à 35 ans', es: 'invierte de 25 a 35'},
  samSub: {en: 'invests from 35 to 65', fr: 'investit de 35 à 65 ans', es: 'invierte de 35 a 65'},
  later: {en: 'Later…', fr: 'Plus tard…', es: 'Luego…'},
  stop: {en: 'I stop here.', fr: 'J’arrête là.', es: 'Aquí paro.'},
  go: {en: 'OK, let’s go!', fr: 'Bon, j’y vais !', es: '¡Vale, empiezo!'},
  plenty: {en: 'Every month.', fr: 'Chaque mois.', es: 'Cada mes.'},
  how: {en: 'HOW?!', fr: 'COMMENT ?!', es: '¿¡CÓMO!?'},
};

const panels = [
  {name: 'Alex', sub: T.alexSub, y0: 430, accent: C.blueLight, tint: '#0f2147', look: 'hero' as const, from: 25, to: 35, f: alex},
  {name: 'Sam', sub: T.samSub, y0: 1035, accent: C.orange, tint: '#3a220e', look: 'average' as const, from: 35, to: 65, f: sam},
];
const PANEL_H = 585;

const cues: SfxCue[] = [
  {frame: 0, name: 'impact', gain: 0.7},
  {frame: 8, name: 'pop'},
  {frame: 16, name: 'pop'},
  {frame: HOOK - 8, name: 'whoosh'},
  ...[30, 35, 40, 45, 50, 55, 60].map((a) => ({frame: Math.round(frameOfAge(a)), name: 'tick' as const})),
  {frame: Math.round(frameOfAge(28)), name: 'bubble'},
  {frame: T35, name: 'bubble'},
  {frame: T35, name: 'impact', gain: 0.5},
  {frame: Math.round(frameOfAge(58)), name: 'bubble'},
  {frame: T65 - sec(1.6), name: 'riser'},
  {frame: T65, name: 'cash'},
  {frame: T65 + 6, name: 'boom'},
  {frame: OUTRO + 24, name: 'ding', gain: 0.8},
  // soft coin ticks while money goes in
  ...Array.from({length: 40}).map((_, i) => ({frame: HOOK + 10 + i * 12, name: 'coin' as const, gain: 0.35})).filter((c) => c.frame < T65),
];

export const StartEarly: React.FC<{lang: Lang}> = ({lang}) => {
  const frame = useCurrentFrame();
  const age = ageAt(frame);
  const ageInt = Math.floor(age + 0.0001);
  const fiveAt = Math.round(frameOfAge(Math.max(25, Math.floor(age / 5) * 5)));

  // camera: slow push, then punch toward the counters at 65
  const reveal = prog(frame, T65, 14, EASE.back);
  const zoom = 1 + 0.03 * prog(frame, HOOK, T65 - HOOK) + 0.1 * reveal;
  const sh = shake(frame, T65 + 4, 16, 18);

  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px) scale(${zoom})`, transformOrigin: '72% 62%'}}>
        <Background name="night" frame={frame} />
        {panels.map((p, i) => {
          const v = p.f(age);
          const investing = age >= p.from && age < p.to && frame >= HOOK;
          const ground = p.y0 + 420;
          const charX = 165;
          const size = 330;
          const facing = 1 as const;
          const isAlex = i === 0;
          // poses: Alex invests then sits and relaxes. Sam scrolls his phone, then works.
          const keys: PoseKey[] = isAlex
            ? [
                {at: -100, pose: 'point'},
                {at: T35, pose: 'stand'},
                {at: T35 + 12, pose: 'sit', face: 'smug'},
                {at: T65, pose: 'sit', face: 'happy'},
              ]
            : [
                {at: -100, pose: 'phone', face: 'smug'},
                {at: T35, pose: 'point', face: 'neutral'},
                {at: Math.round(frameOfAge(52)), pose: 'tired'},
                {at: Math.round(frameOfAge(58)), pose: 'point', face: 'tired'},
                {at: T65, pose: 'shock'},
              ];
          const {pose, face} = poseAt(frame, keys);
          const hand = rigToWorld(solveRig(pose).hand1, charX, ground, size, facing);
          const treeX = 470;
          // coins from hand to pot while investing
          const coins: React.ReactNode[] = [];
          if (investing) {
            for (let c = 0; c < 3; c++) {
              const t = ((frame + c * 6) % 18) / 18;
              const pos = arcPath(t, hand.x + 10, hand.y, treeX, ground - 110, 90);
              coins.push(<Coin key={c} x={pos.x} y={pos.y} r={13} spin={frame / 3 + c} />);
            }
          }
          const counterAlpha = frame >= HOOK - 6 ? 1 : 0.4;
          const valueSize = isAlex ? 66 + 10 * reveal : 66;
          return (
            <React.Fragment key={p.name}>
              {/* panel */}
              <div style={{position: 'absolute', left: 0, top: p.y0, width: W, height: PANEL_H, background: `linear-gradient(180deg, ${p.tint}ee, ${p.tint}88)`}} />
              <div style={{position: 'absolute', left: 0, top: p.y0, width: W, height: 7, background: p.accent, boxShadow: `0 0 18px ${p.accent}`}} />
              <svg width={W} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
                {isAlex && <g opacity={prog(frame, T35 + 4, 8)}><Chair x={charX - 14} y={ground} /></g>}
                <MoneyTree x={treeX} y={ground} growth={(v.value / MAX) * 1.0} frame={frame} scale={0.95} />
                <Stickman x={charX} y={ground} size={size} pose={pose} face={face} look={p.look} seed={i * 5 + 2} />
                {coins}
                {/* age ruler */}
                <g transform={`translate(0 ${p.y0 + PANEL_H - 70})`}>
                  <rect x={70} y={-7} width={940} height={14} rx={7} fill="#ffffff1c" />
                  <rect x={70 + ((p.from - 25) / 40) * 940} y={-7} width={((p.to - p.from) / 40) * 940} height={14} rx={7} fill={p.accent} opacity={0.9} />
                  {[25, 35, 45, 55, 65].map((a) => (
                    <text key={a} x={70 + ((a - 25) / 40) * 940} y={44} fill={C.muted} fontFamily={FONT.ui} fontWeight={800} fontSize={26} textAnchor="middle">
                      {a}
                    </text>
                  ))}
                  <circle cx={70 + ((age - 25) / 40) * 940} cy={0} r={15} fill="#fff" stroke={C.ink} strokeWidth={5} />
                </g>
              </svg>
              {/* name + counters (right column, keeps the top-left free for speech bubbles) */}
              <Label x={830} y={p.y0 + 62} size={70} font={FONT.serif}>
                <span style={{color: p.accent}}>{p.name}</span>
              </Label>
              <Label x={830} y={p.y0 + 116} size={28} font={FONT.ui} weight={800} color={C.muted} shadow={false}>
                {tx(p.sub, lang)}
              </Label>
              <Label x={830} y={p.y0 + 184} size={26} font={FONT.ui} weight={900} color={C.muted} shadow={false} letterSpacing={2} opacity={counterAlpha}>
                {tx(T.invested, lang)}
              </Label>
              <Label x={830} y={p.y0 + 232} size={52} color={C.text} stroke={8} opacity={counterAlpha}>
                {formatValue(v.invested, lang)}
              </Label>
              <Label x={830} y={p.y0 + 306} size={26} font={FONT.ui} weight={900} color={C.muted} shadow={false} letterSpacing={2} opacity={counterAlpha}>
                {tx(T.worth, lang)}
              </Label>
              <Label x={830} y={p.y0 + 366} size={valueSize} color={C.green} stroke={11} opacity={counterAlpha}>
                {formatValue(v.value, lang)}
              </Label>
            </React.Fragment>
          );
        })}
        {/* speech */}
        <Bubble x={190} y={1035 + 420 - 340} text={tx(T.later, lang)} frame={frame} start={Math.round(frameOfAge(27.5))} end={T35 - 6} size={44} />
        <Bubble x={190} y={430 + 420 - 340} text={tx(T.stop, lang)} frame={frame} start={T35 - 4} end={T35 + sec(1.3)} size={44} />
        <Bubble x={190} y={1035 + 420 - 340} text={tx(T.go, lang)} frame={frame} start={T35 + 2} end={T35 + sec(1.3)} size={44} />
        <Bubble x={160} y={430 + 420 - 250} text={tx(T.plenty, lang)} frame={frame} start={Math.round(frameOfAge(30))} end={T35 - 8} size={40} />
        <Bubble x={190} y={1035 + 420 - 340} text={tx(T.how, lang)} frame={frame} start={T65 + 2} end={TOTAL} size={48} />
        <Banner
          x={790}
          y={430 + 470}
          text={`+${formatValue(FINAL_A.value - FINAL_B.value, lang)}`}
          frame={frame}
          start={T65 + 6}
          end={OUTRO + 4}
          color={C.gold}
          size={74}
          rotate={-4}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(120% 80% at 50% 50%, transparent 55%, #000a 100%)'}} />
      <Header
        frame={frame}
        title={`${tx(T.age, lang)} · ${tx(T.title, lang)}`}
        titleIn={HOOK - 4}
        label={frame >= HOOK ? `${ageInt}${tx(T.years, lang)}` : ''}
        labelChangedAt={fiveAt}
        labelColor={age >= 64.99 ? C.gold : C.text}
        progress={clamp((frame - HOOK) / (T65 - HOOK))}
        showProgress={frame >= HOOK}
      />
      {frame < HOOK && <AbsoluteFill style={{background: '#000', opacity: 0.6 * (1 - prog(frame, HOOK - 8, 8))}} />}
      <Hook
        frame={frame}
        end={HOOK}
        words={[
          {text: tx({en: 'START AT 25', fr: 'COMMENCER À 25', es: 'EMPEZAR A LOS 25'}, lang), color: C.blueLight},
          {text: 'vs', small: true},
          {text: tx({en: 'AT 35', fr: 'À 35 ANS', es: 'A LOS 35'}, lang), color: C.orange},
        ]}
      />
      <Outro
        frame={frame}
        start={OUTRO}
        lines={[
          {
            text: tx(
              {
                en: `Alex invested 3× less…`,
                fr: `Alex a investi 3× moins…`,
                es: `Alex invirtió 3× menos…`,
              },
              lang,
            ),
          },
          {
            text: tx({en: '…and ended with more.', fr: '…et finit avec plus.', es: '…y acabó con más.'}, lang),
            color: C.green,
          },
        ]}
        cta={tx({en: 'Time beats amount.', fr: 'Le temps bat le montant.', es: 'El tiempo gana al monto.'}, lang)}
        ctaSub={tx({en: 'At what age did you start? 👇', fr: 'Tu as commencé à quel âge ? 👇', es: '¿A qué edad empezaste? 👇'}, lang)}
      />
      <Label x={W / 2} y={1690} size={23} font={FONT.ui} weight={800} color={C.muted} shadow={false} opacity={0.75} maxWidth={940}>
        {tx(
          {
            en: '200/month, 8%/yr average return, monthly compounding. Not guaranteed, not financial advice.',
            fr: '200 €/mois, 8 %/an en moyenne, intérêts composés mensuels. Non garanti, pas un conseil financier.',
            es: '200 €/mes, 8 %/año de media, interés compuesto mensual. No garantizado, no es consejo financiero.',
          },
          lang,
        )}
      </Label>
      <MusicTrack name="uplift" duration={TOTAL} duckFrom={OUTRO} />
      <SfxTrack cues={cues} />
    </AbsoluteFill>
  );
};

export const ep05: Episode = {
  id: 'ep05',
  name: 'Start at 25 vs start at 35 (custom scene)',
  kind: 'custom',
  component: StartEarly,
  durationInFrames: TOTAL,
  post: {
    title: {en: 'He invested 3× less… and ended richer', fr: 'Il a investi 3× moins… et finit plus riche', es: 'Invirtió 3× menos… y acabó más rico'},
    caption: {
      en: '10 years of investing vs 30 years. The one who started early wins. At what age did you start? 👇',
      fr: '10 ans d’investissement contre 30. Celui qui commence tôt gagne. Tu as commencé à quel âge ? 👇',
      es: '10 años invirtiendo contra 30. Gana quien empieza antes. ¿A qué edad empezaste? 👇',
    },
    hashtags: {
      en: '#compoundinterest #investing #money #personalfinance #financialfreedom #startearly',
      fr: '#intérêtscomposés #investir #argent #bourse #libertéfinancière #financespersonnelles',
      es: '#interéscompuesto #invertir #dinero #bolsa #libertadfinanciera #finanzaspersonales',
    },
    coverAt: 13.2,
  },
};
