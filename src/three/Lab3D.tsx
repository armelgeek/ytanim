import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {Mannequin, useMannequinAsset} from './Mannequin';
import {Studio, StudioTheme} from './Studio';

/** Debug scene: the mannequin playing a clip in the studio. `npm run still -- Lab3D-light 1s` */
export const Lab3D: React.FC<{theme: StudioTheme; clip: string; extra?: string[]}> = ({theme, clip, extra = []}) => {
  const frame = useCurrentFrame();
  const asset = useMannequinAsset(extra);
  const t = frame / FPS;
  return (
    <AbsoluteFill>
      {asset && (
        <Studio theme={theme} shot={{position: [1.2, 1.25, 5.2], target: [0, 0.95, 0], fov: 30}}>
          <Mannequin asset={asset} layers={[{clip, time: t, weight: 1}]} rotationY={0} />
        </Studio>
      )}
    </AbsoluteFill>
  );
};
