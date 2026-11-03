import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Lang} from '../../lib/i18n';
import {C, FONT} from '../../theme';
import {CAST, CHANNEL} from '../cast';
import {nbsp, strokeText} from '../fx';

// Uniform cover of a series episode (profile grid): the frozen hook frame, darkened, with the channel name,
// the episode number and the title. Everything sits inside the 3:4 crop the TikTok grid shows (y 240–1680).
// Rendered by scripts/render.mjs and scripts/covers.mjs with the input prop {cover: true}.

const EP = {en: 'EP.', fr: 'ÉP.', es: 'EP.'};

export const CoverOverlay: React.FC<{n: number; title: string; lang: Lang}> = ({n, title: raw, lang}) => {
  const title = nbsp(raw);
  const [brandA, brandB] = CHANNEL.name.split(' ');
  // title: at most 2 lines; the size shrinks with the longest word and the total length
  const words = title.split(/ /);
  const longest = Math.max(...words.map((w) => w.length));
  const size = Math.min(150, Math.floor(900 / (Math.max(longest, title.length / 2) * 0.58)));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #0b0c12 0%, #0b0c12fa 38%, #0b0c12b3 52%, #0b0c1259 72%, #0b0c12b3 100%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 280, display: 'flex', justifyContent: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '6px 28px 8px 22px', background: '#1b2040', border: `5px solid ${C.gold}`, borderRadius: 999, boxShadow: `0 6px 0 ${C.ink}`}}>
          <div style={{display: 'flex', gap: 7}}>
            {[CAST.jo, CAST.max, CAST.sam].map((c) => (
              <div key={c.id} style={{width: 22, height: 22, borderRadius: 22, background: c.color, border: `4px solid ${C.ink}`}} />
            ))}
          </div>
          <div style={{fontFamily: FONT.display, fontSize: 48, lineHeight: 1.1, color: '#fff', whiteSpace: 'nowrap'}}>
            {brandA} <span style={{color: C.gold}}>{brandB}</span>
          </div>
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 390,
          textAlign: 'center',
          fontFamily: FONT.display,
          fontSize: 240,
          lineHeight: 1,
          color: C.gold,
          ...strokeText(30),
          textShadow: `0 16px 0 ${C.ink}, 0 30px 60px #000c`,
        }}
      >
        {EP[lang]} {n}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 70,
          right: 70,
          top: 680,
          textAlign: 'center',
          textWrap: 'balance',
          fontFamily: FONT.display,
          fontSize: size,
          lineHeight: 1.05,
          color: '#fff',
          ...strokeText(size * 0.14),
          textShadow: `0 ${size * 0.07}px 0 ${C.ink}, 0 ${size * 0.16}px ${size * 0.4}px #000c`,
        }}
      >
        {title}
      </div>
    </AbsoluteFill>
  );
};
