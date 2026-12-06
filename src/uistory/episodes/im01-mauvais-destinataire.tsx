// « IMAGINE… » #1 — LE MAUVAIS DESTINATAIRE (French, ~70 s). You send « Le chef est insupportable »… to the boss.
// Funny (gêne-o-mètre, typing dots, crickets) + useful (real unsend delays per app, the 3-sentence apology).
// Every beat is anchored on the narration (im01.script.ts) so it stays in sync once the real voice exists.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bean, BeanFace, CAST} from '../Bean';
import {BigTitle, Captions, Card, ChoiceCards, clamp01, Countdown, ease, Genometre, Halftone, HeartMonitor, Hud, popIn, shakeAt, Stamp, Sticker, win} from '../kit';
import {BigBubble, Checklist, DelayPicker, OptionBadge, RuleCard} from '../Lesson';
import {Avatar, ChatMsg, NotifBanner, Phone} from '../Phone';
import {Desk, MiniHeader, OfficeWall} from '../Sets';
import {Cam, Cue, Sfx, StoryMusic, VoiceTrack, Wipe} from '../Story';
import {COL, ensureStoryFonts, FONT, FPS, INK} from '../theme';
import {buildTimeline, VoiceData} from '../timeline';
import voice from '../voice/im01.json';
import {IM01_LINES} from './im01.script';

export const IM01_TL = buildTimeline(IM01_LINES, voice as VoiceData, {start: 0.3, tail: 2.4});
const TL = IM01_TL;
const w = (id: string, word: string, n = 0) => TL.word(id, word, n);

// ---------------------------------------------------------------- beats (seconds)
const T = {
  send: 0.22,
  auChef: w('hook', 'chef', 1),
  coches: w('vu', 'coches'),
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
  trace: TL.start('trace'),
  supprime: w('trace', 'supprimé'),
  notif: w('trace', 'notif'),
  deja: w('trace', 'déjà'),
  iphone: TL.start('iphone'),
  fait: w('iphone', 'fait'),
  gmail: TL.start('gmail'),
  cinq: w('gmail', 'cinq'),
  trente: w('gmail', 'trente'),
  maintenant: w('gmail', 'maintenant'),
  b: TL.start('b'),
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

const APOLOGY = 'Désolé, ce message ne t’était pas destiné. C’était injuste. On peut en parler ?';

// ---------------------------------------------------------------- sound
const CUES: Cue[] = [
  {at: T.send - 0.04, name: 'sent'},
  {at: T.auChef - 0.06, name: 'scratch'},
  {at: T.auChef + 0.08, name: 'impact', gain: 0.55},
  {at: T.coches, name: 'tick'},
  {at: T.bleues, name: 'pop'},
  {at: T.ecrit, name: 'bubble', gain: 0.5},
  {at: T.arrete, name: 'whoosh', gain: 0.5},
  {at: T.arrete + 0.25, name: 'crickets'},
  {at: T.recommence, name: 'bubble', gain: 0.5},
  {at: T.recommence + 0.4, name: 'gulp'},
  ...[0, 1, 2, 3, 4].map((k) => ({at: T.coeur + 0.15 + k * 0.43, name: 'beep' as const})),
  {at: T.quoi - 0.05, name: 'boom', gain: 0.55},
  {at: T.choix, name: 'whoosh'},
  {at: T.choix + 0.1, name: 'pop'},
  {at: T.bCard, name: 'pop'},
  {at: T.think + 0.05, name: 'tick'},
  {at: T.think + 0.55, name: 'tick'},
  {at: T.think + 1.05, name: 'tick'},
  {at: T.wa, name: 'whoosh'},
  {at: T.waWord, name: 'swipe'},
  {at: T.supprime - 0.25, name: 'pop'},
  {at: T.notif, name: 'notif'},
  {at: T.deja, name: 'stamp'},
  {at: T.iphone, name: 'whoosh'},
  {at: T.iphone + 0.35, name: 'swipe'},
  {at: T.fait - 0.45, name: 'pop'},
  {at: T.gmail, name: 'whoosh'},
  {at: T.gmail + 0.35, name: 'swipe'},
  {at: T.trente, name: 'ding'},
  {at: T.maintenant, name: 'stamp'},
  {at: T.b, name: 'whoosh'},
  {at: T.b + 0.1, name: 'ding', gain: 0.5},
  {at: T.reconnais, name: 'pop'},
  {at: T.excuses, name: 'pop'},
  {at: T.parler, name: 'pop'},
  {at: T.pirate + 0.2, name: 'bubble'},
  {at: T.personne, name: 'stamp'},
  {at: T.personne + 0.3, name: 'trombone', gain: 0.6},
  {at: T.gag, name: 'whoosh'},
  {at: T.gag + 0.25, name: 'type'},
  {at: T.gag + 1.1, name: 'type'},
  {at: T.envoyer + 0.18, name: 'sent'},
  {at: T.collegue - 0.06, name: 'scratch'},
  {at: T.collegue + 0.1, name: 'crack'},
  {at: T.collegue + 0.12, name: 'boom', gain: 0.6},
  {at: T.cta, name: 'whoosh'},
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
/** camera keyframes [time, zoom, originX, originY] — eased 0.3 s moves */
const camAt = (t: number, keys: [number, number, number, number][]) => {
  let cur = keys[0];
  let prev = keys[0];
  for (const k of keys) {
    if (t >= k[0]) {
      prev = cur;
      cur = k;
    }
  }
  const p = ease(t, cur[0], 0.32);
  return {z: prev[1] + (cur[1] - prev[1]) * p, ox: prev[2] + (cur[2] - prev[2]) * p, oy: prev[3] + (cur[3] - prev[3]) * p};
};

const Footnote: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', left: 70, right: 150, top: 1338, textAlign: 'center', fontFamily: FONT.ui, fontWeight: 700, fontSize: 24, color: '#00000088'}}>{text}</div>
);

/** lesson card: centered while alone, slides up when the second element arrives */
const cardY = (t: number, up: number) => 340 + 230 * (1 - ease(t, up, 0.4));

const bossAvatar = (size = 92) => <Avatar color={CAST.boss.color} tie size={size} />;
const colleagueAvatar = (size = 92) => <Avatar color={CAST.colleague.color} bun size={size} />;
const youAvatar = (size = 92) => <Avatar color={CAST.you.color} size={size} />;

// ---------------------------------------------------------------- scenes
const SceneChatBoss: React.FC<{t: number}> = ({t}) => {
  const msgs: ChatMsg[] = [
    {id: 'm0', from: 'them', text: 'Réunion à 15 h. Soyez à l’heure.', at: -1, time: '13:58'},
    {id: 'm1', from: 'me', text: 'Le chef est insupportable aujourd’hui 🙄', at: T.send, time: '14:02', ticks: [[T.send + 0.25, 'single'], [T.coches, 'sent'], [T.bleues, 'read']]},
  ];
  const cam = camAt(t, [
    [-1, 1, 540, 900],
    [T.auChef, 1.42, 470, 560],
    [T.coches - 0.1, 1.38, 760, 1120],
    [T.ecrit, 1.22, 380, 1150],
  ]);
  const sh = shakeAt(t, T.auChef, 0.45, 16);
  return (
    <>
      <Halftone bg="pink" t={t} />
      <Cam z={cam.z} ox={cam.ox} oy={cam.oy} dx={sh.x} dy={sh.y}>
        <Phone
          t={t}
          x={205}
          y={345}
          w={690}
          h={1000}
          name="Le Chef 👔"
          avatar={bossAvatar()}
          status={[[0, 'en ligne']]}
          msgs={msgs}
          typing={[[T.ecrit + 0.1, T.arrete]]}
          input={{text: 'Le chef est insupportable aujourd’hui 🙄', from: -2, to: -1.5, send: T.send}}
          circleName={T.auChef}
          clock="14:02"
        />
        {/* « VU » sticker */}
        {t >= T.bleues && (
          <div style={{position: 'absolute', left: 236, top: 985, transform: `scale(${popIn(t, T.bleues, 0.35)}) rotate(-6deg)`}}>
            <Sticker bg={COL.blue} color="#fff" size={30} rot={0} pad="6px 14px">
              VU À 14:02
            </Sticker>
          </div>
        )}
      </Cam>
    </>
  );
};

const SceneOffice: React.FC<{t: number}> = ({t}) => {
  const typing = t >= T.recommence;
  let face: BeanFace = 'cringe';
  if (t >= T.recommence) face = 'panic';
  if (t >= T.coeur) face = 'cringe';
  if (t >= T.quoi) face = 'shock';
  const look: [number, number] = t >= T.quoi ? [0, 0.1] : [0.25, 0.75];
  const bpm = 92 + 48 * ease(t, T.coeur, 1.6);
  const z = 1 + 0.05 * ease(t, T.arrete, 6, (x) => x);
  return (
    <>
      <Cam z={z} ox={540} oy={1000}>
        <OfficeWall t={t} clock="14:03" />
        <Bean
          x={540}
          y={1228}
          s={1.06}
          color={CAST.you.color}
          shade={CAST.you.shade}
          face={face}
          look={look}
          t={t}
          seed={3}
          sweat={t >= T.recommence ? 3 : 2}
          blush={t >= T.coeur ? 0.9 : 0.4}
          armR={{a: 22, b: 172}}
          armL={{a: 22, b: 60}}
          phone="R"
          acc={{curl: true}}
          tag={t < T.coeur ? 'TOI' : undefined}
          legs={false}
          squash={t >= T.recommence ? 1 - 0.06 * Math.sin(Math.min(1, (t - T.recommence) / 0.3) * Math.PI) : 1}
        />
        <Desk y={1175} laptopX={835} mugX={215} />
      </Cam>
      <MiniHeader name="Le Chef 👔" status={typing ? 'est en train d’écrire…' : 'en ligne'} typing={typing} avatar={bossAvatar(80)} x={255} y={330} />
      {t >= T.coeur && t < T.quoi + 0.3 && (
        <div style={{opacity: win(t, T.coeur, T.quoi + 0.25, 0.2, 0.25)}}>
          <HeartMonitor t={t} bpm={bpm} x={180} y={500} w={730} />
        </div>
      )}
      <BigTitle t={t} at={T.quoi} text="TU FAIS QUOI ?" y={560} size={96} />
    </>
  );
};

const SceneChoice: React.FC<{t: number}> = ({t}) => (
  <>
    <Halftone bg="yellow" t={t} />
    <ChoiceCards t={t} at={T.choix} aAt={T.choix + 0.05} bAt={T.bCard} a={'Supprimer\npour tous'} b={'Assumer'} top={560} />
    <Countdown t={t} at={T.think} dur={1.5} y={1190} />
  </>
);

const SceneWhatsApp: React.FC<{t: number}> = ({t}) => (
  <>
    <Halftone bg="lilac" t={t} />
    <OptionBadge t={t} at={T.wa} out={T.waWord - 0.15} letter="A" label="SUPPRIMER" color={COL.pink} y={420} />
    <RuleCard t={t} at={T.waWord} icon="bubble" iconColor={COL.green} app="WhatsApp" action="« Supprimer pour tous »" value="2 JOURS" note="(un peu plus, en fait)" y={cardY(t, T.supprime - 0.7)} />
    <BigBubble t={t} at={T.supprime - 0.25} kind="deleted" text="⊘ Ce message a été supprimé" y={800} size={44} rot={-1.5} />
    <NotifBanner t={t} at={T.notif} y={975} from="Toi" text="Le chef est insupportable aujourd’hui 🙄" avatar={youAvatar(84)} />
    <Stamp t={t} at={T.deja} text={'DÉJÀ LU'} x={720} y={1250} rot={-10} size={64} />
    <Footnote text="Délais des pages d’aide officielles · déc. 2026" />
  </>
);

const SceneIphone: React.FC<{t: number}> = ({t}) => (
  <>
    <Halftone bg="sky" t={t} />
    <RuleCard t={t} at={T.iphone + 0.3} icon="bubble" iconColor={COL.blue} app="iPhone (iMessage)" action="« Annuler l’envoi »" value="2 MIN" note="(iOS 16 et plus)" y={cardY(t, T.fait - 0.85)} />
    <BigBubble t={t} at={T.fait - 0.45} kind="system" text="Tu as annulé l’envoi d’un message" y={860} size={44} rot={1} />
    {t >= T.fait && (
      <div style={{position: 'absolute', left: 0, right: 0, top: 1050, display: 'flex', justifyContent: 'center', transform: `scale(${popIn(t, T.fait, 0.35)})`}}>
        <Sticker bg={COL.red} color="#fff" size={52} rot={-4}>
          ET IL LE VOIT AUSSI
        </Sticker>
      </div>
    )}
    <Footnote text="Délais des pages d’aide officielles · déc. 2026" />
  </>
);

const SceneGmail: React.FC<{t: number}> = ({t}) => (
  <>
    <Halftone bg="cream" t={t} />
    <RuleCard
      t={t}
      at={T.gmail + 0.3}
      icon="envelope"
      iconColor={COL.red}
      app="Gmail"
      action="« Annuler l’envoi »"
      value={t >= T.trente ? '30 S' : '5 S'}
      valueColor={t >= T.trente ? '#0E9F55' : INK}
      note={t >= T.trente ? 'le maximum (réglage sur ordinateur)' : 'par défaut'}
      y={cardY(t, T.cinq)}
    />
    <DelayPicker t={t} at={T.cinq + 0.35} moveAt={T.trente} y={850} />
    <Stamp t={t} at={T.maintenant} text="MAINTENANT !" x={540} y={1215} rot={-7} size={80} />
    <Footnote text="Délais des pages d’aide officielles · déc. 2026" />
  </>
);

const SceneOptionB: React.FC<{t: number}> = ({t}) => (
  <>
    <Halftone bg="mint" t={t} />
    <OptionBadge t={t} at={T.b} letter="B" label="ASSUMER ✓" color={COL.white} y={350} />
    <Checklist
      t={t}
      at={T.trois - 0.1}
      out={T.pirate}
      title="TON MESSAGE, EN 3 PHRASES"
      items={[
        {text: 'Je reconnais.', at: T.reconnais},
        {text: 'Je m’excuse.', at: T.excuses},
        {text: 'On en parle ?', at: T.parler},
      ]}
      y={500}
    />
    <BigBubble t={t} at={T.phrases} out={T.pirate} kind="me" text={APOLOGY} y={1030} size={38} rot={-1} />
    <BigBubble t={t} at={T.pirate + 0.2} kind="me" text="On m’a piraté mon téléphone 😳" y={620} size={52} rot={2} />
    <Stamp t={t} at={T.personne} text={'PERSONNE\nN’Y CROIT'} x={540} y={960} rot={-9} size={76} />
  </>
);

const SceneGag: React.FC<{t: number}> = ({t}) => {
  const msgs: ChatMsg[] = [
    {id: 'c0', from: 'them', text: 'Pause café ? ☕', at: -1, time: '14:05'},
    {id: 'c1', from: 'me', text: APOLOGY, at: T.envoyer + 0.2, time: '14:06', ticks: [[T.envoyer + 0.45, 'single'], [T.collegue - 0.2, 'read']]},
  ];
  const cam = camAt(t, [
    [-1, 1.1, 540, 1000],
    [T.collegue, 1.42, 470, 560],
  ]);
  const sh = shakeAt(t, T.collegue, 0.6, 24);
  // the header is hidden under a sticker while you write… ripped off on « collègue »
  const rip = ease(t, T.collegue - 0.12, 0.3);
  return (
    <>
      <Halftone bg="pink" t={t} />
      <Cam z={cam.z} ox={cam.ox} oy={cam.oy} dx={sh.x} dy={sh.y}>
        <Phone
          t={t}
          x={205}
          y={345}
          w={690}
          h={1000}
          name="Sarah (collègue)"
          avatar={colleagueAvatar()}
          msgs={msgs}
          input={{text: APOLOGY, from: T.gag + 0.15, to: T.envoyer - 0.15, send: T.envoyer + 0.2}}
          circleName={T.collegue}
          clock="14:06"
        />
        {rip < 1 && (
          <div style={{position: 'absolute', left: 222, top: 426, width: 656, height: 160, transformOrigin: '90% 0%', transform: `translate(${rip * 260}px, ${rip * -520}px) rotate(${rip * 38}deg)`}}>
            <div style={{width: '100%', height: '100%', background: COL.yellow, border: `7px solid ${INK}`, borderRadius: 18, boxShadow: '10px 10px 0 #151515', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.title, fontSize: 46, color: INK, transform: 'rotate(-2deg)'}}>
              LE MESSAGE PARFAIT ✍️
            </div>
          </div>
        )}
      </Cam>
    </>
  );
};

const SceneCta: React.FC<{t: number}> = ({t}) => {
  const wave = Math.sin(t * 9) * 18;
  return (
    <>
      <Halftone bg="yellow" t={t} />
      <div style={{position: 'absolute', left: 90, top: 380, width: 830, transform: `scale(${popIn(t, T.cta, 0.45)}) rotate(-2deg)`}}>
        <Card style={{padding: '34px 30px', textAlign: 'center'}} shadow={16}>
          <div style={{fontFamily: FONT.title, fontSize: 70, lineHeight: 1.08, color: INK}}>TON PIRE MESSAGE À LA MAUVAISE PERSONNE ?</div>
        </Card>
      </div>
      {t >= T.raconte && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 775, display: 'flex', justifyContent: 'center', transform: `scale(${popIn(t, T.raconte, 0.4)})`}}>
          <Sticker bg={INK} color={COL.yellow} size={52} rot={3}>
            👇 RACONTE EN COMMENTAIRE
          </Sticker>
        </div>
      )}
      <Bean x={540} y={1372} s={0.84} color={CAST.you.color} shade={CAST.you.shade} face="cringe" look={[0, 0]} t={t} seed={3} sweat={1} blush={0.9} armL={{a: 150 + wave, b: 30}} armR={{a: 20, b: 20}} acc={{curl: true}} legs={false} tag="TOI" />
    </>
  );
};

// ---------------------------------------------------------------- composition
export const Im01: React.FC = () => {
  ensureStoryFonts();
  const f = useCurrentFrame();
  const t = f / FPS;
  const inLesson = t >= T.wa && t < T.gag;
  const gaugeSlide = t < T.gag ? 1 - ease(t, T.choix - 0.2, 0.3) : t < T.cta ? ease(t, T.gag + 0.1, 0.4) : 1 - ease(t, T.cta - 0.1, 0.3);
  const hookBanner = win(t, 0, 3.2, 0.01, 0.25);
  return (
    <AbsoluteFill style={{background: COL.paper, overflow: 'hidden'}}>
      {t < T.arrete && <SceneChatBoss t={t} />}
      {t >= T.arrete && t < T.choix && <SceneOffice t={t} />}
      {t >= T.choix && t < T.wa && <SceneChoice t={t} />}
      {t >= T.wa && t < T.iphone && <SceneWhatsApp t={t} />}
      {t >= T.iphone && t < T.gmail && <SceneIphone t={t} />}
      {t >= T.gmail && t < T.b && <SceneGmail t={t} />}
      {t >= T.b && t < T.gag && <SceneOptionB t={t} />}
      {t >= T.gag && t < T.cta && <SceneGag t={t} />}
      {t >= T.cta && <SceneCta t={t} />}

      <Genometre
        t={t}
        slide={gaugeSlide}
        keys={[
          [0, 0],
          [T.auChef, 35],
          [T.bleues, 50],
          [T.ecrit + 0.3, 58],
          [T.arrete, 66],
          [T.recommence, 76],
          [T.quoi, 88],
          [T.gag, 70],
          [T.collegue, 120],
        ]}
        overflow="DIGNITÉ INTROUVABLE"
      />

      {/* first 3 s: the recognition hook, then the HUD */}
      {hookBanner > 0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center', opacity: hookBanner}}>
          <div style={{transform: `scale(${popIn(t, 0, 0.3)}) rotate(-2deg)`}}>
            <Sticker bg={COL.yellow} size={66} rot={0} pad="10px 30px 16px" shadow={12} style={{textAlign: 'center', whiteSpace: 'normal', width: 760}}>
              ÇA T’EST DÉJÀ ARRIVÉ ?
            </Sticker>
          </div>
        </div>
      )}
      <Hud t={Math.max(0, t - 3.2)} clock={t < T.gag ? (t < T.arrete ? '14:02' : '14:03') : '14:06'} place={inLesson ? 'LE BON RÉFLEXE' : 'AU BUREAU'} ep="ÉP. 1 · LE MAUVAIS DESTINATAIRE" opacity={t < 3.2 ? 0 : 1} />

      <Captions tl={TL} t={t} />

      {[T.arrete, T.choix, T.wa, T.iphone, T.gmail, T.b, T.gag, T.cta].map((at) => (
        <Wipe key={at} t={t} at={at} />
      ))}
      {/* white flash on the two big reveals */}
      {[T.auChef, T.collegue].map((at) => (
        <AbsoluteFill key={`fl${at}`} style={{background: '#fff', opacity: 0.55 * (1 - clamp01((t - at) / 0.18)) * (t >= at ? 1 : 0), pointerEvents: 'none'}} />
      ))}
    </AbsoluteFill>
  );
};

export const IM01_FRAMES = TL.frames;
