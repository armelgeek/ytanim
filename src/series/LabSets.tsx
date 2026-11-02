import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {POSES} from '../components/poses';
import {Actor} from './Actor';
import {CAST} from './cast';
import {SET_NAMES, SetView} from './Sets';
import {World} from './fx';

/** Lab: one set per frame (frame k -> SET_NAMES[k]) with a character, to review the set library. */
export const LabSets: React.FC = () => {
  const f = useCurrentFrame();
  const name = SET_NAMES[f % SET_NAMES.length];
  const who = [CAST.jo, CAST.sam, CAST.max][f % 3];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <SetView name={name} frame={f * 7} night={name === 'bedroom' ? false : undefined} spot={who.color} />
      <World>
        <Actor a={{cast: who, x: 540, y: 1450, size: 740, keys: [{at: 0, pose: POSES.relaxed, face: 'happy'}]}} frame={0} />
      </World>
      <div style={{position: 'absolute', top: 170, left: 0, right: 0, textAlign: 'center', fontFamily: 'Lilita One', fontSize: 80, color: '#fff', WebkitTextStroke: '10px #14151a', paintOrder: 'stroke fill'}}>{name}</div>
    </AbsoluteFill>
  );
};
