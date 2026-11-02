import React from 'react';
import {Composition, Folder} from 'remotion';
import {EPISODES} from './episodes';
import {LANGS, Lang, tx} from './lib/i18n';
import {Compare, compareDuration} from './templates/Compare';
import {PoseSheet} from './PoseSheet';
import {Lab3D, LabApartment, LabClay, LabOutfits, LabPoses3D, LabStreet} from './three/Lab3D';
import {DebugSit} from './three/DebugSit';
import {LabSets} from './series/LabSets';
import {FPS, H, W} from './theme';

type Props = {
  episode: string;
  lang: Lang;
  /** resolved posting metadata (read by scripts/render.mjs to write the caption file) */
  post?: {title: string; caption: string; hashtags: string; coverAt?: number};
  /** render hint read by scripts/render.mjs */
  concurrency?: number;
  series?: boolean;
  gl?: string;
};

const EpisodeView: React.FC<Props> = ({episode, lang}) => {
  const ep = EPISODES.find((e) => e.id === episode);
  if (!ep) throw new Error(`Unknown episode ${episode}`);
  if (ep.kind === 'compare') return <Compare script={ep.script} lang={lang} />;
  const C = ep.component;
  return <C lang={lang} />;
};

const AudioView: React.FC<Props> = ({episode, lang}) => {
  const ep = EPISODES.find((e) => e.id === episode);
  if (!ep || ep.kind !== 'custom' || !ep.audio) return null;
  const A = ep.audio;
  return <A lang={lang} />;
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {EPISODES.map((ep) => (
        <Folder key={ep.id} name={ep.id}>
          {(ep.langs ?? LANGS).map((lang) => (
            <Composition
              key={lang}
              id={`${ep.id}-${lang}`}
              component={EpisodeView}
              durationInFrames={ep.kind === 'compare' ? compareDuration(ep.script) : ep.durationInFrames}
              fps={FPS}
              width={W}
              height={H}
              defaultProps={
                {
                  episode: ep.id,
                  lang,
                  post: {
                    title: tx(ep.post.title, lang),
                    caption: tx(ep.post.caption, lang),
                    hashtags: tx(ep.post.hashtags, lang),
                    coverAt: ep.post.coverAt,
                  },
                  concurrency: ep.concurrency,
                  series: ep.series,
                  gl: ep.gl,
                } as Props
              }
            />
          ))}
        </Folder>
      ))}
      <Folder name="Audio">
        {EPISODES.flatMap((ep) =>
          ep.kind === 'custom' && ep.audio
            ? (ep.langs ?? LANGS).map((lang) => (
                <Composition
                  key={`${ep.id}-${lang}-audio`}
                  id={`${ep.id}-${lang}-audio`}
                  component={AudioView}
                  durationInFrames={ep.durationInFrames}
                  fps={FPS}
                  width={W}
                  height={H}
                  defaultProps={{episode: ep.id, lang} as Props}
                />
              ))
            : [],
        )}
      </Folder>
      <Folder name="Lab">
        <Composition id="PoseSheet" component={PoseSheet} durationInFrames={60} fps={FPS} width={W} height={H} />
        <Composition id="LabSets" component={LabSets} durationInFrames={11} fps={FPS} width={W} height={H} />
        <Composition id="Lab3D-light" component={Lab3D} durationInFrames={90} fps={FPS} width={W} height={H} defaultProps={{theme: 'light' as const, clip: 'walk'}} />
        <Composition id="Lab3D-dark" component={Lab3D} durationInFrames={90} fps={FPS} width={W} height={H} defaultProps={{theme: 'dark' as const, clip: 'run'}} />
        <Composition id="LabOutfits" component={LabOutfits} durationInFrames={120} fps={FPS} width={W} height={H} defaultProps={{theme: 'light' as const, outfits: ['hoodie', 'sport', 'smart'] as ('hoodie' | 'sport' | 'smart')[], clip: 'idle'}} />
        <Composition id="LabOutfitsWalk" component={LabOutfits} durationInFrames={120} fps={FPS} width={W} height={H} defaultProps={{theme: 'dark' as const, outfits: ['office', 'hoodie', 'summer'] as ('office' | 'hoodie' | 'summer')[], clip: 'walk'}} />
        <Composition id="LabPoses3D" component={LabPoses3D} durationInFrames={330} fps={FPS} width={W} height={H} defaultProps={{outfit: 'hoodie' as const}} />
        <Composition id="LabApt-morning" component={LabApartment} durationInFrames={60} fps={FPS} width={W} height={H} defaultProps={{mood: 'morning' as const, pose: 'sitPhone' as const, shot: 'sofa' as const}} />
        <Composition id="LabApt-night" component={LabApartment} durationInFrames={60} fps={FPS} width={W} height={H} defaultProps={{mood: 'night' as const, pose: 'headInHands' as const, shot: 'sofa' as const}} />
        <Composition id="LabApt-window" component={LabApartment} durationInFrames={60} fps={FPS} width={W} height={H} defaultProps={{mood: 'night' as const, pose: 'pockets' as const, shot: 'window' as const}} />
        <Composition id="LabApt-golden" component={LabApartment} durationInFrames={60} fps={FPS} width={W} height={H} defaultProps={{mood: 'golden' as const, pose: 'proud' as const, shot: 'window' as const}} />
        <Composition id="LabStreet-day" component={LabStreet} durationInFrames={90} fps={FPS} width={W} height={H} defaultProps={{mood: 'day' as const, rain: false, atm: false}} />
        <Composition id="LabStreet-night" component={LabStreet} durationInFrames={90} fps={FPS} width={W} height={H} defaultProps={{mood: 'night' as const, rain: true, atm: false}} />
        <Composition id="LabStreet-atm" component={LabStreet} durationInFrames={90} fps={FPS} width={W} height={H} defaultProps={{mood: 'night' as const, rain: true, atm: true}} />
        <Composition id="LabClay-apt" component={LabClay} durationInFrames={300} fps={FPS} width={W} height={H} defaultProps={{env: 'apt' as const}} />
        <Composition id="LabClay-street" component={LabClay} durationInFrames={300} fps={FPS} width={W} height={H} defaultProps={{env: 'street' as const}} />
        <Composition id="DebugSit" component={DebugSit} durationInFrames={1} fps={FPS} width={W} height={H} />
        <Composition id="Lab3D-fbx" component={Lab3D} durationInFrames={300} fps={FPS} width={W} height={H} defaultProps={{theme: 'light' as const, clip: 'samba', extra: ['samba']}} />
      </Folder>
    </>
  );
};
