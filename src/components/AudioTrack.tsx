import React from 'react';
import {Html5Audio, interpolate, Sequence, staticFile} from 'remotion';
import {musicChoice} from '../lib/music';
import {MusicName, SFX_GAIN, SfxCue} from '../lib/sfx';

/** Places every SFX cue on the timeline (deduplicated: same sound within 3 frames = once). */
export const SfxTrack: React.FC<{cues: SfxCue[]; master?: number}> = ({cues, master = 1}) => {
  const seen = new Map<string, number>();
  const kept = [...cues]
    .sort((a, b) => a.frame - b.frame)
    .filter((c) => {
      const last = seen.get(c.name);
      if (last !== undefined && c.frame - last < 3) return false;
      seen.set(c.name, c.frame);
      return true;
    });
  return (
    <>
      {kept.map((c, i) => (
        <Sequence key={`${c.name}-${c.frame}-${i}`} from={Math.max(0, Math.round(c.frame))} durationInFrames={90} layout="none">
          <Html5Audio src={staticFile(`sfx/${c.name}.wav`)} volume={Math.min(1, (c.gain ?? 1) * SFX_GAIN[c.name] * master)} />
        </Sequence>
      ))}
    </>
  );
};

/** Background music with fade in/out and optional ducking window (e.g. during the punchline). */
export const MusicTrack: React.FC<{name: MusicName | string; duration: number; volume?: number; duckFrom?: number}> = ({name, duration, volume = 0.32, duckFrom}) => {
  const choice = musicChoice();
  if (choice.mode === 'none') return null;
  return (
  <Html5Audio
    src={choice.mode === 'file' ? choice.src : staticFile(`music/${name}.mp3`)}
    loop={choice.mode === 'file'}
    volume={(f) => {
      const fade = interpolate(f, [0, 8, duration - 20, duration], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      const duck = duckFrom !== undefined ? interpolate(f, [duckFrom, duckFrom + 10], [1, 0.55], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
      return volume * fade * duck;
    }}
  />
  );
};
