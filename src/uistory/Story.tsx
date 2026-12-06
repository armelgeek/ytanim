// Shell pieces shared by every « IMAGINE… » episode: voice track (cloned voice, cut and re-timed per line),
// music bed with ducking under the voice, SFX in seconds, camera punch-ins and ink wipes between scenes.
import React from 'react';
import {Html5Audio, interpolate, Sequence, staticFile} from 'remotion';
import {SfxTrack} from '../components/AudioTrack';
import {musicChoice} from '../lib/music';
import type {SfxName} from '../lib/sfx';
import {clamp01} from './kit';
import {FPS, INK} from './theme';
import type {Timeline} from './timeline';

/** Narration: every line (or part of a line between `|` cuts) placed at its slot on our timeline. */
export const VoiceTrack: React.FC<{tl: Timeline; volume?: number}> = ({tl, volume = 1}) => (
  <>
    {tl.lines.flatMap((l) =>
      l.segs.map((s, i) => {
        const len = Math.max(1, Math.round((s.to - s.from) * FPS));
        return (
          <Sequence key={`${l.id}-${i}`} from={Math.round(s.at * FPS)} durationInFrames={len + 1} layout="none">
            <Html5Audio src={staticFile(s.file)} trimBefore={Math.round(s.from * FPS)} durationInFrames={len + 1} volume={volume} />
          </Sequence>
        );
      }),
    )}
  </>
);

/** Background music, ducked while the narrator speaks. */
export const StoryMusic: React.FC<{tl: Timeline; name: string; volume?: number; duck?: number}> = ({tl, name, volume = 0.3, duck = 0.55}) => {
  const choice = musicChoice();
  if (choice.mode === 'none') return null;
  const total = tl.frames;
  return (
    <Html5Audio
      src={choice.mode === 'file' ? choice.src : staticFile(`music/${name}.mp3`)}
      loop
      volume={(f) => {
        const t = f / FPS;
        const fade = interpolate(f, [0, 6, total - 30, total], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        let sp = 0;
        for (const l of tl.lines) sp = Math.max(sp, Math.min(clamp01((t - (l.start - 0.12)) / 0.12), clamp01((l.end + 0.3 - t) / 0.3)));
        return volume * fade * (1 - duck * sp);
      }}
    />
  );
};

export type Cue = {at: number; name: SfxName; gain?: number};
export const Sfx: React.FC<{cues: Cue[]}> = ({cues}) => <SfxTrack cues={cues.filter((c) => c.at >= 0).map((c) => ({frame: Math.round(c.at * FPS), name: c.name, gain: c.gain}))} />;

/** Diagonal ink wipe that covers the screen around time `at` (scene change happens at `at`). */
export const Wipe: React.FC<{t: number; at: number; color?: string; dur?: number}> = ({t, at, color = INK, dur = 0.36}) => {
  const p = (t - (at - dur / 2)) / dur;
  if (p < 0 || p > 1) return null;
  const x = interpolate(p, [0, 1], [-1700, 1500]);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <path d={`M ${x} 0 L ${x + 1300} 0 L ${x + 900} 1920 L ${x - 400} 1920 Z`} fill={color} />
      <path d={`M ${x + 1300} 0 L ${x + 1360} 0 L ${x + 960} 1920 L ${x + 900} 1920 Z`} fill="#FFE14D" />
    </svg>
  );
};

/** Camera: zoom `z` around (ox, oy) + offset. Children are laid out in 1080x1920 space. */
export const Cam: React.FC<{z?: number; ox?: number; oy?: number; dx?: number; dy?: number; rot?: number; children: React.ReactNode}> = ({z = 1, ox = 540, oy = 960, dx = 0, dy = 0, rot = 0, children}) => (
  <div style={{position: 'absolute', inset: 0, transformOrigin: `${ox}px ${oy}px`, transform: `translate(${dx}px, ${dy}px) scale(${z}) rotate(${rot}deg)`}}>{children}</div>
);
