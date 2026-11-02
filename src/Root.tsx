import React from 'react';
import {Composition, Folder} from 'remotion';
import {EPISODES} from './episodes';
import {LANGS, Lang, tx} from './lib/i18n';
import {Compare, compareDuration} from './templates/Compare';
import {PoseSheet} from './PoseSheet';
import {Lab3D} from './three/Lab3D';
import {FPS, H, W} from './theme';

type Props = {
  episode: string;
  lang: Lang;
  /** resolved posting metadata (read by scripts/render.mjs to write the caption file) */
  post?: {title: string; caption: string; hashtags: string; coverAt?: number};
};

const EpisodeView: React.FC<Props> = ({episode, lang}) => {
  const ep = EPISODES.find((e) => e.id === episode);
  if (!ep) throw new Error(`Unknown episode ${episode}`);
  if (ep.kind === 'compare') return <Compare script={ep.script} lang={lang} />;
  const C = ep.component;
  return <C lang={lang} />;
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
                } as Props
              }
            />
          ))}
        </Folder>
      ))}
      <Folder name="Lab">
        <Composition id="PoseSheet" component={PoseSheet} durationInFrames={60} fps={FPS} width={W} height={H} />
        <Composition id="Lab3D-light" component={Lab3D} durationInFrames={90} fps={FPS} width={W} height={H} defaultProps={{theme: 'light' as const, clip: 'walk'}} />
        <Composition id="Lab3D-dark" component={Lab3D} durationInFrames={90} fps={FPS} width={W} height={H} defaultProps={{theme: 'dark' as const, clip: 'run'}} />
        <Composition id="Lab3D-fbx" component={Lab3D} durationInFrames={300} fps={FPS} width={W} height={H} defaultProps={{theme: 'light' as const, clip: 'samba', extra: ['samba']}} />
      </Folder>
    </>
  );
};
