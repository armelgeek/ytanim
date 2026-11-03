import React from 'react';
import {AbsoluteFill} from 'remotion';
import {POSES, Pose} from '../components/poses';
import {Stickman} from '../components/Stickman';
import {ensureFonts} from '../lib/fonts';
import {CAST, CastMember, lookOf} from '../series/cast';
import {C, FONT} from '../theme';

ensureFonts();

// =====================================================================================
// Brand kit of the channel « BUDGET BATTLE » (same name in every language; the series inside is « MÊME SALAIRE »):
// avatar, wordmark, banner, brand board. Same characters, colors and fonts as the episodes.
// =====================================================================================

export const BRAND = {
  navy: '#0d0f1a',
  navy2: '#1b2040',
  ink: C.ink,
  gold: C.gold,
  red: C.red,
  white: '#ffffff',
  jo: CAST.jo.color,
  max: CAST.max.color,
  sam: CAST.sam.color,
};

type Lang = 'fr' | 'en' | 'es';
/** Channel name, two words: the second one is drawn in gold. */
const NAME: [string, string] = ['BUDGET', 'BATTLE'];
const TAGLINE: Record<Lang, string> = {
  fr: 'Même salaire. Pas la même fin de mois.',
  en: 'Same salary. Not the same end of the month.',
  es: 'Mismo sueldo. No el mismo fin de mes.',
};

const stroke = (px: number): React.CSSProperties => ({WebkitTextStroke: `${px}px ${BRAND.ink}`, paintOrder: 'stroke fill'});

const Dots: React.FC<{size: number; gap?: number}> = ({size, gap = size * 0.25}) => (
  <div style={{display: 'flex', gap}}>
    {[CAST.jo, CAST.max, CAST.sam].map((c) => (
      <div key={c.id} style={{width: size, height: size, borderRadius: size, background: c.color, border: `${Math.max(3, size * 0.16)}px solid ${BRAND.ink}`, boxSizing: 'border-box'}} />
    ))}
  </div>
);

export const Wordmark: React.FC<{lang: Lang; size: number; tagline?: boolean; align?: 'center' | 'left'}> = ({lang, size, tagline = true, align = 'center'}) => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: align === 'center' ? 'center' : 'flex-start', gap: size * 0.18}}>
    <div style={{display: 'flex', alignItems: 'center', gap: size * 0.28}}>
      <Dots size={size * 0.42} />
      <div style={{fontFamily: FONT.display, fontSize: size, lineHeight: 1, color: BRAND.white, whiteSpace: 'nowrap', ...stroke(size * 0.12), textShadow: `0 ${size * 0.08}px 0 ${BRAND.ink}, 0 ${size * 0.18}px ${size * 0.4}px #000a`}}>
        {NAME[0]} <span style={{color: BRAND.gold}}>{NAME[1]}</span>
      </div>
    </div>
    {tagline && <div style={{fontFamily: FONT.ui, fontWeight: 900, fontSize: size * 0.3, color: BRAND.gold, whiteSpace: 'nowrap', letterSpacing: 1}}>{TAGLINE[lang]}</div>}
  </div>
);

export const Backdrop: React.FC<{bands?: boolean}> = ({bands = false}) => (
  <AbsoluteFill style={{background: `radial-gradient(70% 70% at 50% 40%, ${BRAND.navy2} 0%, ${BRAND.navy} 75%)`, overflow: 'hidden'}}>
    {bands &&
      [CAST.jo, CAST.max, CAST.sam].map((c, i) => (
        <div key={c.id} style={{position: 'absolute', left: '-20%', right: '-20%', top: `${8 + i * 30}%`, height: '22%', background: c.color, opacity: 0.12, transform: 'rotate(-10deg)'}} />
      ))}
  </AbsoluteFill>
);

/** A character drawn with the series rig. (x, y) = feet. */
export const Char: React.FC<{c: CastMember; x: number; y: number; size: number; facing?: 1 | -1; pose: Pose; face: React.ComponentProps<typeof Stickman>['face']; seed: number}> = ({c, x, y, size, facing = 1, pose, face, seed}) => (
  <Stickman x={x} y={y} size={size} facing={facing} pose={pose} face={face} look={lookOf(c)} seed={seed} idle={false} shadow={false} />
);

export const P = {
  jo: {...POSES.stand, torso: -4, head: -8, ua1: 80, la1: 20, ua2: -62, la2: -18} as Pose, // arms wide: "I deserve it!"
  max: {...POSES.proud, head: -6} as Pose, // hands on hips, calm
  sam: {...POSES.shock} as Pose,
};
/** Busts for the round avatar: arms down so only the three faces read at 100 px. */
const BUST = {
  jo: {...POSES.stand, torso: 4, head: 8, ua1: 6, la1: 8, ua2: -4, la2: 8} as Pose,
  max: {...POSES.stand, head: -4, ua1: 4, la1: 6, ua2: -4, la2: 6} as Pose,
  sam: {...POSES.stand, torso: 4, head: 8, ua1: 6, la1: 8, ua2: -4, la2: 8} as Pose,
};

// ------------------------------------------------------------------ avatar (round-safe, 1024x1024)
export const BrandAvatar: React.FC = () => (
  <AbsoluteFill>
    <Backdrop />
    <AbsoluteFill style={{background: `radial-gradient(42% 42% at 50% 46%, ${BRAND.gold}33, transparent 70%)`}} />
    <svg width={1024} height={1024} viewBox="0 0 1024 1024" style={{position: 'absolute', inset: 0}}>
      {/* Jo and Sam behind and higher, Max in front and lower: the three faces stay visible inside the round crop. */}
      <Char c={CAST.jo} x={270} y={1400} size={1130} pose={BUST.jo} face="happy" seed={1} />
      <Char c={CAST.sam} x={754} y={1400} size={1130} facing={-1} pose={BUST.sam} face="shock" seed={3} />
      <Char c={CAST.max} x={512} y={1590} size={1130} pose={BUST.max} face="smug" seed={2} />
    </svg>
  </AbsoluteFill>
);

// ------------------------------------------------------------------ alternative avatar: the "=" coin
export const BrandAvatarCoin: React.FC = () => (
  <AbsoluteFill>
    <Backdrop />
    <svg width={1024} height={1024} viewBox="0 0 1024 1024" style={{position: 'absolute', inset: 0}}>
      <circle cx={512} cy={500} r={360} fill="#c98a0a" stroke={BRAND.ink} strokeWidth={22} />
      <circle cx={512} cy={480} r={340} fill={BRAND.gold} />
      <circle cx={512} cy={480} r={278} fill="none" stroke="#ffe48a" strokeWidth={18} />
      <text x={512} y={590} textAnchor="middle" fontFamily={FONT.display} fontSize={330} fill={BRAND.white} stroke={BRAND.ink} strokeWidth={26} paintOrder="stroke" letterSpacing={-6}>
        BB
      </text>
      {[BRAND.jo, BRAND.max, BRAND.sam].map((col, i) => (
        <circle key={col} cx={412 + i * 100} cy={680} r={36} fill={col} stroke={BRAND.ink} strokeWidth={10} />
      ))}
      <path d="M 300 300 A 260 260 0 0 1 470 240" fill="none" stroke="#fff8" strokeWidth={22} strokeLinecap="round" />
    </svg>
  </AbsoluteFill>
);

// ------------------------------------------------------------------ wordmark (logo with name)
export const BrandWordmark: React.FC<{lang: Lang; transparent?: boolean}> = ({lang, transparent = false}) => (
  <AbsoluteFill>
    {!transparent && <Backdrop />}
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <Wordmark lang={lang} size={170} />
    </AbsoluteFill>
  </AbsoluteFill>
);

// ------------------------------------------------------------------ YouTube banner 2560x1440 (safe area 1546x423 in the middle)
export const BrandBanner: React.FC<{lang: Lang}> = ({lang}) => (
  <AbsoluteFill>
    <Backdrop bands />
    <svg width={2560} height={1440} viewBox="0 0 2560 1440" style={{position: 'absolute', inset: 0}}>
      {/* desktop shows only the 2560x423 strip (y 508-931): the characters stand inside it */}
      <Char c={CAST.jo} x={300} y={915} size={380} pose={P.jo} face="happy" seed={1} />
      <Char c={CAST.max} x={2110} y={915} size={380} facing={-1} pose={P.max} face="smug" seed={2} />
      <Char c={CAST.sam} x={2330} y={915} size={350} facing={-1} pose={P.sam} face="shock" seed={3} />
    </svg>
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <Wordmark lang={lang} size={130} />
    </AbsoluteFill>
  </AbsoluteFill>
);

// ------------------------------------------------------------------ brand board (vertical, readable on a phone)
const Swatch: React.FC<{color: string; name: string; role: string}> = ({color, name, role}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
    <div style={{width: 74, height: 74, borderRadius: 18, background: color, border: `5px solid ${BRAND.ink}`, boxShadow: '0 0 0 2px #ffffff30'}} />
    <div style={{display: 'flex', flexDirection: 'column'}}>
      <div style={{fontFamily: FONT.display, fontSize: 36, color: '#fff'}}>{name}</div>
      <div style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 24, color: '#9aa0ad'}}>
        {color.toUpperCase()} · {role}
      </div>
    </div>
  </div>
);

const Section: React.FC<{title: string; children: React.ReactNode}> = ({title, children}) => (
  <div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
    <div style={{fontFamily: FONT.ui, fontWeight: 900, fontSize: 24, letterSpacing: 4, color: BRAND.gold}}>{title}</div>
    {children}
  </div>
);

export const BrandBoard: React.FC = () => (
  <AbsoluteFill>
    <Backdrop />
    <div style={{position: 'absolute', left: 70, right: 70, top: 90, display: 'flex', flexDirection: 'column', gap: 46}}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24}}>
        <Wordmark lang="fr" size={110} />
        <div style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 28, color: '#9aa0ad', marginTop: -10}}>{TAGLINE.en}</div>
      </div>
      <svg width={940} height={420} viewBox="0 0 940 420">
        <Char c={CAST.jo} x={190} y={410} size={380} pose={P.jo} face="happy" seed={1} />
        <Char c={CAST.max} x={470} y={410} size={380} pose={P.max} face="smug" seed={2} />
        <Char c={CAST.sam} x={750} y={410} size={380} facing={-1} pose={P.sam} face="shock" seed={3} />
      </svg>
      <Section title="PERSONNAGES · SEULE LA COULEUR CHANGE">
        <Swatch color={BRAND.jo} name="Jo" role="dépense tout, « je le mérite »" />
        <Swatch color={BRAND.sam} name="Sam" role="« fait attention »… fuit sans le voir" />
        <Swatch color={BRAND.max} name="Max" role="a une méthode, calme, chambreur" />
      </Section>
      <Section title="COULEURS DE LA CHAÎNE">
        <div style={{display: 'flex', gap: 22}}>
          {[
            [BRAND.navy, 'Fond'],
            [BRAND.gold, 'Accent'],
            [BRAND.red, 'Perte'],
            [C.green, 'Gain'],
            ['#ffffff', 'Texte'],
          ].map(([col, n]) => (
            <div key={col} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
              <div style={{width: 110, height: 110, borderRadius: 22, background: col, border: `5px solid ${BRAND.ink}`, boxShadow: '0 0 0 2px #ffffff30'}} />
              <div style={{fontFamily: FONT.ui, fontWeight: 900, fontSize: 22, color: '#fff'}}>{n}</div>
              <div style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 19, color: '#9aa0ad'}}>{col.toUpperCase()}</div>
            </div>
          ))}
        </div>
      </Section>
      <Section title="TYPOGRAPHIES">
        <div style={{display: 'flex', alignItems: 'baseline', gap: 28}}>
          <div style={{fontFamily: FONT.display, fontSize: 64, color: '#fff'}}>Lilita One</div>
          <div style={{fontFamily: FONT.ui, fontWeight: 900, fontSize: 44, color: '#fff'}}>Inter Black</div>
          <div style={{fontFamily: FONT.serif, fontSize: 44, color: '#fff'}}>DM Serif</div>
        </div>
        <div style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 24, color: '#9aa0ad'}}>titres et chiffres · interface et sous-titres · journal intime</div>
      </Section>
      <Section title="TON">
        <div style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 30, lineHeight: 1.35, color: '#fff'}}>
          Drôle, jamais moralisateur. Des chiffres exacts. Une vraie leçon par épisode. On finit toujours par une question : « Tu es lequel ? »
        </div>
      </Section>
    </div>
  </AbsoluteFill>
);
