import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {MusicTrack, SfxTrack} from '../components/AudioTrack';
import {Hook, Label, Outro} from '../components/UI';
import {ensureFonts} from '../lib/fonts';
import {Lang, tx, Txt} from '../lib/i18n';
import {SfxCue} from '../lib/sfx';
import {EASE, kick, pop, prog, sec} from '../lib/timing';
import {Layer, Mannequin, span, SPEED, useMannequinAsset} from '../three/Mannequin';
import {CameraShot, lerpShot, Studio} from '../three/Studio';
import {C, FONT, FPS, W} from '../theme';
import type {Episode} from './types';

ensureFonts();

// ------------------------------------------------------------------ shot list (seconds)
const HOOK = 1.4;
const S1 = 0; // day 1   — slumped, shakes head
const S2 = 3.4; // day 30  — walks toward camera
const S3 = 6.6; // day 100 — runs, side tracking shot
const S4 = 9.8; // day 365 — hero shot, nods, low-angle orbit
const OUT = 12.8; // punchline
const END = 16.0;

const DAYS = [1, 30, 100, 365];
const STARTS = [S1, S2, S3, S4];
const CAPTIONS: Txt[] = [
  {en: 'You don’t feel like it.', fr: 'Tu n’as pas envie.', es: 'No tienes ganas.'},
  {en: 'You go anyway.', fr: 'Tu y vas quand même.', es: 'Vas igualmente.'},
  {en: 'You can’t stop now.', fr: 'Tu ne t’arrêtes plus.', es: 'Ya no paras.'},
  {en: 'They call it luck.', fr: 'Ils appellent ça de la chance.', es: 'Lo llaman suerte.'},
];
const DAY: Txt = {en: 'DAY', fr: 'JOUR', es: 'DÍA'};

const shotIndex = (t: number) => (t >= S4 ? 3 : t >= S3 ? 2 : t >= S2 ? 1 : 0);

/** Everything 3D for time t: character transform, animation layers, camera. */
const scene = (t: number) => {
  const i = shotIndex(t);
  let position: [number, number, number] = [0, 0, 0];
  let rotationY = 0;
  let layers: Layer[] = [];
  let shot: CameraShot;
  let rim: string | undefined;
  if (i === 0) {
    layers = [
      {clip: 'idle', time: t, weight: 1},
      {clip: 'sad_pose', time: 0, weight: 1},
      {clip: 'headShake', time: t - 1.4, weight: span(t, 1.5, 3.1, 0.2)},
    ];
    shot = lerpShot(
      {position: [0, 1.25, 7.4], target: [0, 0.82, 0], fov: 30},
      {position: [0.35, 1.2, 6.1], target: [0, 0.84, 0], fov: 30},
      prog(t, 0, S2, EASE.inOut),
    );
  } else if (i === 1) {
    const lt = t - S2;
    const z = -3.2 + SPEED.walk * lt;
    position = [0, 0, z];
    layers = [{clip: 'walk', time: lt, weight: 1}];
    shot = {position: [2.0, 0.7, z + 6.4], target: [0, 0.86, z + 0.2], fov: 30};
  } else if (i === 2) {
    const lt = t - S3;
    const x = -5 + SPEED.run * lt;
    position = [x, 0, 0];
    rotationY = Math.PI / 2;
    layers = [{clip: 'run', time: lt, weight: 1}];
    shot = {position: [x + 0.25, 1.0, 6.9], target: [x + 0.25, 0.84, 0], fov: 30};
  } else {
    const lt = t - S4;
    layers = [
      {clip: 'idle', time: lt + 0.6, weight: 1},
      {clip: 'agree', time: lt - 0.8, weight: span(t, S4 + 0.9, S4 + 2.6, 0.2)},
    ];
    const a = -0.55 + 0.8 * prog(t, S4, END - S4, (x) => x);
    const r = 5.6;
    shot = {position: [r * Math.sin(a), 0.38, r * Math.cos(a)], target: [0, 0.98, 0], fov: 32};
    rim = '#ffb84a';
  }
  return {position, rotationY, layers, shot, rim};
};

const cues: SfxCue[] = [
  {frame: 0, name: 'impact', gain: 0.7},
  {frame: 7, name: 'pop'},
  ...[0.3, 1.3, 2.3].map((s) => ({frame: sec(s), name: 'heartbeat' as const, gain: 0.8})),
  ...STARTS.slice(1).flatMap((s) => [
    {frame: sec(s) - 5, name: 'whoosh' as const},
    {frame: sec(s), name: 'tick' as const},
  ]),
  {frame: sec(HOOK), name: 'tick'},
  {frame: sec(S4) - sec(1.6), name: 'riser'},
  {frame: sec(S4), name: 'impact', gain: 0.6},
  {frame: sec(OUT), name: 'boom'},
  {frame: sec(OUT) + 24, name: 'ding', gain: 0.8},
];

export const Discipline3D: React.FC<{lang: Lang}> = ({lang}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const asset = useMannequinAsset();
  const sc = scene(t);
  const i = shotIndex(t);
  const shotStart = sec(STARTS[i]);
  // day counter rolls from the previous value at each cut
  const prevDay = i ? DAYS[i - 1] : 1;
  const day = Math.round(prevDay + (DAYS[i] - prevDay) * prog(frame, shotStart, 12, EASE.out));
  const showText = t >= HOOK;
  const captionIn = pop(frame, Math.max(sec(HOOK), shotStart + 6), 260, 14);
  const flash = i > 0 ? 1 - prog(frame, shotStart, 7) : 0;

  return (
    <AbsoluteFill style={{background: '#000'}}>
      {asset && (
        <Studio theme="dark" shot={sc.shot} focus={sc.position} rim={sc.rim}>
          <Mannequin asset={asset} layers={sc.layers} position={sc.position} rotationY={sc.rotationY} skin="studio" />
        </Studio>
      )}
      {/* cinematic grade: vignette + letterbox-ish gradients for text legibility */}
      <AbsoluteFill style={{background: 'radial-gradient(110% 75% at 50% 50%, transparent 50%, #000c 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #000a 0%, transparent 22%, transparent 72%, #000b 100%)'}} />
      {flash > 0 && <AbsoluteFill style={{background: '#fff', opacity: flash * 0.35}} />}
      {showText && t < OUT && (
        <>
          <Label x={W / 2} y={200} size={40} font={FONT.ui} weight={900} color={C.muted} shadow={false} letterSpacing={6} uppercase>
            {tx({en: 'Discipline', fr: 'La discipline', es: 'La disciplina'}, lang)}
          </Label>
          <Label x={W / 2} y={300} size={150} color={i === 3 ? C.gold : C.text} stroke={18} scale={kick(frame, shotStart, 0.18, 12)}>
            {`${tx(DAY, lang)} ${day}`}
          </Label>
          <div style={{position: 'absolute', left: 190, right: 190, top: 395, height: 10, borderRadius: 6, background: '#ffffff22', overflow: 'hidden'}}>
            <div style={{width: `${(day / 365) * 100}%`, height: '100%', background: i === 3 ? C.gold : C.blue, borderRadius: 6}} />
          </div>
          <Label x={W / 2} y={1555} size={76} color={C.text} stroke={11} scale={0.75 + 0.25 * captionIn} opacity={Math.min(1, captionIn * 1.5)} maxWidth={960}>
            {tx(CAPTIONS[i], lang)}
          </Label>
        </>
      )}
      {t < HOOK && <AbsoluteFill style={{background: '#000', opacity: 0.45 * (1 - prog(frame, sec(HOOK) - 8, 8))}} />}
      <Hook
        frame={frame}
        end={sec(HOOK)}
        y={900}
        words={[
          {text: tx({en: 'WHAT NOBODY', fr: 'CE QUE PERSONNE', es: 'LO QUE NADIE'}, lang)},
          {text: tx({en: 'SEES', fr: 'NE VOIT PAS', es: 'VE'}, lang), color: C.gold},
        ]}
      />
      <Outro
        frame={frame}
        start={sec(OUT)}
        y={860}
        lines={[
          {text: tx({en: 'Motivation gets you started.', fr: 'La motivation te fait commencer.', es: 'La motivación te hace empezar.'}, lang)},
          {text: tx({en: 'Discipline gets you there.', fr: 'La discipline te fait arriver.', es: 'La disciplina te hace llegar.'}, lang), color: C.gold},
        ]}
        cta={tx({en: 'What day are you on?', fr: 'Tu en es à quel jour ?', es: '¿En qué día vas?'}, lang)}
        ctaSub={tx({en: 'Comment your day 👇', fr: 'Écris ton jour en commentaire 👇', es: 'Comenta tu día 👇'}, lang)}
      />
      <MusicTrack name="night" duration={sec(END)} duckFrom={sec(OUT)} volume={0.38} />
      <SfxTrack cues={cues} />
    </AbsoluteFill>
  );
};

export const ep06: Episode = {
  id: 'ep06',
  name: 'Discipline — day 1 to 365 (3D mocap mannequin)',
  kind: 'custom',
  component: Discipline3D,
  durationInFrames: sec(END),
  post: {
    title: {en: 'Day 1 vs Day 365', fr: 'Jour 1 vs Jour 365', es: 'Día 1 vs Día 365'},
    caption: {
      en: 'Nobody sees days 1 to 364. Everybody sees day 365. What day are you on? 👇',
      fr: 'Personne ne voit les jours 1 à 364. Tout le monde voit le jour 365. Tu en es à quel jour ? 👇',
      es: 'Nadie ve los días 1 a 364. Todos ven el día 365. ¿En qué día vas? 👇',
    },
    hashtags: {
      en: '#discipline #motivation #mindset #selfimprovement #gym #consistency',
      fr: '#discipline #motivation #mindset #développementpersonnel #sport #régularité',
      es: '#disciplina #motivación #mentalidad #superación #gym #constancia',
    },
    coverAt: 10.6,
  },
};
