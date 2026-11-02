import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {H, W} from '../theme';

export type StudioTheme = 'light' | 'dark';

const THEMES = {
  /** seamless light-grey cyclorama (fashion / merch look) */
  light: {bg: '#d5d6da', floor: '#a9aab0', line: '#9d9ea5', fogNear: 9, fogFar: 30, hemi: 0.8, key: 2.2, fill: 0.6, rim: 1.4, rimColor: '#ffffff', env: 0.55, pool: '#ffffff', poolOpacity: 0.18},
  /** dark infinite studio with blue rim light (cinematic / motivation look) */
  dark: {bg: '#0b0c10', floor: '#15161c', line: '#2a2d3a', fogNear: 7, fogFar: 26, hemi: 0.3, key: 3.0, fill: 0.3, rim: 3.5, rimColor: '#5a8cff', env: 0.3, pool: '#6f8fff', poolOpacity: 0.16},
};

export type CameraShot = {position: [number, number, number]; target: [number, number, number]; fov: number};

/** Drives the R3F default camera from props (deterministic, per frame). */
const CameraRig: React.FC<{shot: CameraShot}> = ({shot}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...shot.position);
    camera.fov = shot.fov;
    camera.near = 0.05;
    camera.far = 200;
    camera.updateProjectionMatrix();
    camera.lookAt(...shot.target);
  });
  return null;
};

/** Infinite floor with a faint grid (gives parallax / speed when the camera tracks a runner). */
const Floor: React.FC<{color: string; line: string}> = ({color, line}) => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = color;
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = line;
    g.lineWidth = 3;
    g.strokeRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(100, 100);
    t.anisotropy = 8;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [color, line]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[200, 200]} />
      {/* matte (no specular glare from the back light) so the floor melts into the backdrop */}
      <meshLambertMaterial map={tex} />
    </mesh>
  );
};

/** Soft spotlight pool on the floor under the subject. */
const LightPool: React.FC<{x: number; z: number; color: string; opacity: number}> = ({x, z, color, opacity}) => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(1, '#00000000');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.004, z]}>
      <planeGeometry args={[5, 5]} />
      <meshBasicMaterial map={tex} color={color} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  );
};

const Environment: React.FC<{intensity: number; bg: string; fogNear: number; fogFar: number}> = ({intensity, bg, fogNear, fogFar}) => {
  const {gl, scene} = useThree();
  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = intensity;
    scene.background = new THREE.Color(bg);
    scene.fog = new THREE.Fog(bg, fogNear, fogFar);
    return () => {
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, intensity, bg, fogNear, fogFar]);
  return null;
};

/**
 * Photographic studio: ACES tone mapping, soft shadows, image-based lighting, key/fill/rim lights.
 * `focus` = where the subject is (the key light + shadow frustum follow it).
 */
export const Studio: React.FC<{
  theme?: StudioTheme;
  shot: CameraShot;
  focus?: [number, number, number];
  /** override the rim light color (e.g. gold for a hero shot) */
  rim?: string;
  children: React.ReactNode;
}> = ({theme = 'light', shot, focus = [0, 0, 0], rim, children}) => {
  const T = THEMES[theme];
  const [fx, , fz] = focus;
  return (
    <ThreeCanvas
      width={W}
      height={H}
      dpr={1}
      shadows={{type: THREE.PCFSoftShadowMap}}
      gl={{antialias: true, preserveDrawingBuffer: true}}
      onCreated={({gl}) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.0;
        gl.outputColorSpace = THREE.SRGBColorSpace;
      }}
    >
      <Environment intensity={T.env} bg={T.bg} fogNear={T.fogNear} fogFar={T.fogFar} />
      <CameraRig shot={shot} />
      <hemisphereLight args={['#ffffff', theme === 'light' ? '#9a9aa0' : '#1a1c24', T.hemi]} />
      {/* key light (casts the shadow), follows the subject */}
      <directionalLight
        position={[fx + 2.5, 6, fz + 4]}
        intensity={T.key}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-camera-near={0.5}
        shadow-camera-far={20}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      >
        <object3D attach="target" position={[fx, 1, fz]} />
      </directionalLight>
      <directionalLight position={[fx - 4, 3, fz + 2]} intensity={T.fill} />
      <directionalLight position={[fx - 1, 2.2, fz - 5]} intensity={T.rim} color={rim ?? T.rimColor} />
      <Floor color={T.floor} line={T.line} />
      <LightPool x={fx} z={fz} color={T.pool} opacity={T.poolOpacity} />
      {children}
    </ThreeCanvas>
  );
};

/** Smoothly interpolate between two camera shots. */
export const lerpShot = (a: CameraShot, b: CameraShot, t: number): CameraShot => {
  const l = (x: number, y: number) => x + (y - x) * t;
  return {
    position: [l(a.position[0], b.position[0]), l(a.position[1], b.position[1]), l(a.position[2], b.position[2])],
    target: [l(a.target[0], b.target[0]), l(a.target[1], b.target[1]), l(a.target[2], b.target[2])],
    fov: l(a.fov, b.fov),
  };
};
