import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {Mannequin, SPEED, useMannequinAsset} from './Mannequin';
import {OutfitName} from './Outfit';
import {POSES3D, Pose3DName} from './Pose3D';
import {Apartment, APARTMENT, ApartmentMood} from './env/Apartment';
import {Clay, Scene3D, useTextures} from './env/kit';
import {Street, STREET, STREET_MOOD, StreetMood} from './env/Street';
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

/** Outfit check: three dressed mannequins side by side. */
export const LabOutfits: React.FC<{theme: StudioTheme; outfits: OutfitName[]; clip: string}> = ({theme, outfits, clip}) => {
  const frame = useCurrentFrame();
  const asset = useMannequinAsset();
  const t = frame / FPS;
  return (
    <AbsoluteFill>
      {asset && (
        <Studio theme={theme} shot={{position: [0, 1.15, 8.6], target: [0, 0.85, 0], fov: 30}}>
          {outfits.map((o, i) => (
            <Mannequin key={o} asset={asset} outfit={o} position={[(i - (outfits.length - 1) / 2) * 0.95, 0, -Math.abs(i - 1) * 0.6]} layers={[{clip, time: t + i * 0.4, weight: 1}]} />
          ))}
        </Studio>
      )}
    </AbsoluteFill>
  );
};

/** Pose check: one pose per second (sitters get a bench). */
export const LabPoses3D: React.FC<{outfit: OutfitName}> = ({outfit}) => {
  const frame = useCurrentFrame();
  const asset = useMannequinAsset();
  const names = Object.keys(POSES3D) as Pose3DName[];
  const i = Math.min(names.length - 1, Math.floor(frame / FPS));
  const name = names[i];
  const sitting = 'hipsDrop' in POSES3D[name];
  return (
    <AbsoluteFill>
      {asset && (
        <Studio theme="light" shot={{position: [2.2, 1.2, 5.4], target: [0, 0.8, 0], fov: 30}}>
          {sitting && (
            <mesh position={[0, 0.22, -0.18]} castShadow receiveShadow>
              <boxGeometry args={[0.9, 0.44, 0.5]} />
              <meshStandardMaterial color="#8a8f9b" />
            </mesh>
          )}
          <Mannequin
            asset={asset}
            outfit={outfit}
            layers={[{clip: 'idle', time: frame / FPS, weight: 1}]}
            poses={[{pose: POSES3D[name], weight: 1}]}
            phone={/Phone/.test(name) ? {glow: 0.6} : null}
          />
        </Studio>
      )}
      <div style={{position: 'absolute', top: 60, width: '100%', textAlign: 'center', fontSize: 60, fontFamily: 'Inter', fontWeight: 900}}>{name}</div>
    </AbsoluteFill>
  );
};

/** Environment check: apartment with a dressed, posed mannequin. */
export const LabApartment: React.FC<{mood: ApartmentMood; pose: Pose3DName; shot: 'sofa' | 'window'}> = ({mood, pose, shot}) => {
  const frame = useCurrentFrame();
  const asset = useMannequinAsset();
  const tex = useTextures();
  const atWindow = shot === 'window';
  return (
    <AbsoluteFill>
      {asset && tex && (
        <Scene3D
          shot={atWindow ? {position: [0.9, 1.45, 0.9], target: [-0.3, 1.25, -2.6], fov: 42} : {position: [0.6, 1.25, 2.6], target: [-0.2, 0.8, -1.4], fov: 40}}
          background="#000"
          envIntensity={mood === 'night' ? 0.08 : 0.45}
        >
          <Apartment tex={tex} mood={mood} />
          <Mannequin
            asset={asset}
            outfit="hoodie"
            position={atWindow ? APARTMENT.window : APARTMENT.sofaSeat}
            rotationY={atWindow ? Math.PI : 0}
            layers={[{clip: 'idle', time: frame / FPS, weight: 1}]}
            poses={[{pose: POSES3D[pose], weight: 1}]}
            phone={/Phone/.test(pose) ? {glow: mood === 'night' ? 1.2 : 0.3} : null}
          />
        </Scene3D>
      )}
    </AbsoluteFill>
  );
};

/** Environment check: street with a walking mannequin (or at the ATM). */
export const LabStreet: React.FC<{mood: StreetMood; rain: boolean; atm: boolean}> = ({mood, rain, atm}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const asset = useMannequinAsset();
  const tex = useTextures();
  const x = atm ? STREET.atm[0] : -10 + SPEED.walk * t;
  const M = STREET_MOOD[mood];
  return (
    <AbsoluteFill>
      {asset && tex && (
        <Scene3D
          shot={atm ? {position: [9.6, 1.5, 1.2], target: [7.8, 1.2, -1.8], fov: 45} : {position: [x + 0.4, 1.35, 5.2], target: [x + 0.4, 1.4, -1], fov: 48}}
          background={M.bg}
          fog={[M.fog, 18, 70]}
          envIntensity={M.env}
        >
          <Street tex={tex} mood={mood} rain={rain} t={t} focusX={x} atmLines={['SOLDE', '-340,00 €', 'Fonds insuffisants']} atmBad />
          <Mannequin
            asset={asset}
            outfit="hoodie"
            position={atm ? STREET.atm : [x, 0, STREET.walkZ]}
            rotationY={atm ? Math.PI : Math.PI / 2}
            layers={atm ? [{clip: 'idle', time: t, weight: 1}] : [{clip: 'walk', time: t, weight: 1}, {clip: 'sad_pose', time: 0, weight: rain ? 0.8 : 0}]}
            poses={atm ? [{pose: POSES3D.atm, weight: 1}] : []}
          />
        </Scene3D>
      )}
    </AbsoluteFill>
  );
};

/** Benchmark / look check of the fast black & white "mannequin world". */
export const LabClay: React.FC<{env: 'apt' | 'street'}> = ({env}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const asset = useMannequinAsset();
  const tex = useTextures();
  const x = -10 + SPEED.walk * 0.8 * t;
  return (
    <AbsoluteFill style={{filter: 'grayscale(1) contrast(1.08)'}}>
      {asset && tex && (
        <Scene3D
          fast
          shot={env === 'apt' ? {position: [1.1, 1.3, 2.4], target: [-0.25, 0.8, -1.4], fov: 50} : {position: [x + 4.6, 1.6, 2.6], target: [x - 0.2, 1.1, -0.8], fov: 48}}
          background={env === 'apt' ? '#000' : '#0b0d14'}
          fog={env === 'street' ? ['#0b0d14', 18, 60] : undefined}
          envIntensity={0.15}
        >
          <Clay>{env === 'apt' ? <Apartment tex={tex} mood="night" fast /> : <Street tex={tex} mood="night" rain t={t} focusX={x} fast />}</Clay>
          <Mannequin
            asset={asset}
            fast
            position={env === 'apt' ? APARTMENT.sofaSeat : [x, 0, STREET.walkZ]}
            rotationY={env === 'apt' ? 0 : Math.PI / 2}
            layers={env === 'apt' ? [{clip: 'idle', time: t, weight: 1}] : [{clip: 'walk', time: t * 0.8, weight: 1}]}
            poses={env === 'apt' ? [{pose: POSES3D.sitPhone, weight: 1}] : []}
            phone={env === 'apt' ? {glow: 1.2} : null}
          />
        </Scene3D>
      )}
    </AbsoluteFill>
  );
};
