import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import React, {useEffect, useLayoutEffect, useMemo, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {H, W} from '../../theme';
import type {CameraShot} from '../Studio';

// ------------------------------------------------------------------ PBR textures (downloaded by fetch-3d)
export type TexSet = Record<'woodDiff' | 'woodBump' | 'woodRough' | 'brickDiff' | 'brickBump' | 'brickRough', THREE.Texture>;
let texPromise: Promise<TexSet> | null = null;
const loadTextures = () => {
  if (!texPromise) {
    const l = new THREE.TextureLoader();
    const files = {
      woodDiff: 'hardwood_diff',
      woodBump: 'hardwood_bump',
      woodRough: 'hardwood_rough',
      brickDiff: 'brick_diff',
      brickBump: 'brick_bump',
      brickRough: 'brick_rough',
    } as const;
    texPromise = Promise.all(
      Object.entries(files).map(([k, f]) =>
        l.loadAsync(staticFile(`3d/tex/${f}.jpg`)).then((t) => {
          t.wrapS = t.wrapT = THREE.RepeatWrapping;
          t.anisotropy = 8;
          if (/Diff/.test(k)) t.colorSpace = THREE.SRGBColorSpace;
          return [k, t] as const;
        }),
      ),
    ).then((e) => Object.fromEntries(e) as TexSet);
  }
  return texPromise;
};
export const useTextures = () => {
  const [tex, setTex] = useState<TexSet | null>(null);
  const [h] = useState(() => delayRender('Loading PBR textures'));
  useEffect(() => {
    loadTextures()
      .then((t) => {
        setTex(t);
        continueRender(h);
      })
      .catch((e) => cancelRender(new Error(`Textures missing: run \`npm run fetch3d\`. ${e}`)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return tex;
};

/** Clone a texture with its own repeat (textures are shared). */
export const rep = (t: THREE.Texture, x: number, y: number, rot = 0) => {
  const c = t.clone();
  c.repeat.set(x, y);
  c.rotation = rot;
  c.needsUpdate = true;
  return c;
};

// ------------------------------------------------------------------ canvas textures
export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number], srgb = true) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
};

/** deterministic PRNG for canvas drawings */
export const prng = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

export const noiseFill = (g: CanvasRenderingContext2D, w: number, h: number, base: string, amount: number, seed = 1, size = 2) => {
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  const r = prng(seed);
  for (let i = 0; i < (w * h) / (size * size * 2); i++) {
    const v = Math.floor(r() * 255);
    g.fillStyle = `rgba(${v},${v},${v},${amount * r()})`;
    g.fillRect(r() * w, r() * h, size, size);
  }
};

// ------------------------------------------------------------------ geometry helpers
export const RBox: React.FC<{
  size: [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  radius?: number;
  material: THREE.Material;
  cast?: boolean;
  receive?: boolean;
}> = ({size, position, rotation, radius = 0.03, material, cast = true, receive = true}) => {
  const geo = useMemo(() => new RoundedBoxGeometry(size[0], size[1], size[2], 3, Math.min(radius, Math.min(...size) / 2 - 0.001)), [size, radius]);
  return <mesh geometry={geo} material={material} position={position} rotation={rotation} castShadow={cast} receiveShadow={receive} />;
};

export const Box: React.FC<{
  size: [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  material: THREE.Material;
  cast?: boolean;
  receive?: boolean;
}> = ({size, position, rotation, material, cast = true, receive = true}) => (
  <mesh position={position} rotation={rotation} castShadow={cast} receiveShadow={receive} material={material}>
    <boxGeometry args={size} />
  </mesh>
);

// ------------------------------------------------------------------ canvas + renderer + camera
const CameraRig: React.FC<{shot: CameraShot}> = ({shot}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...shot.position);
    camera.fov = shot.fov;
    camera.near = 0.05;
    camera.far = 300;
    camera.updateProjectionMatrix();
    camera.lookAt(...shot.target);
  });
  return null;
};

const Env: React.FC<{intensity: number; background: THREE.Color | THREE.Texture; fog?: [string, number, number]; exposure: number; ibl: boolean}> = ({
  intensity,
  background,
  fog,
  exposure,
  ibl,
}) => {
  const {gl, scene} = useThree();
  // image-based lighting: a PMREM bake per canvas mount (expensive in software rendering -> skipped in fast mode)
  const env = useMemo(() => {
    if (!ibl) return null;
    const pmrem = new THREE.PMREMGenerator(gl);
    const t = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    return t;
  }, [gl, ibl]);
  useLayoutEffect(() => {
    scene.environment = env;
    scene.environmentIntensity = intensity;
    scene.background = background;
    scene.fog = fog ? new THREE.Fog(fog[0], fog[1], fog[2]) : null;
    gl.toneMappingExposure = exposure;
  });
  return null;
};

/** Generic 3D scene canvas (ACES, soft shadows, IBL) used by the environments. */
export const Scene3D: React.FC<{
  shot: CameraShot;
  envIntensity?: number;
  background: string | THREE.Texture;
  fog?: [string, number, number];
  exposure?: number;
  /** fast mode: plain PCF shadows (no soft filtering) — much cheaper in software rendering */
  fast?: boolean;
  /** internal 3D resolution factor (HTML overlays stay sharp). 0.6 = 648x1152 3D, upscaled. */
  dpr?: number;
  children: React.ReactNode;
}> = ({shot, envIntensity = 0.4, background, fog, exposure = 1, fast = false, dpr, children}) => {
  const bg = useMemo(() => (typeof background === 'string' ? new THREE.Color(background) : background), [background]);
  return (
    <ThreeCanvas
      width={W}
      height={H}
      dpr={dpr ?? (fast ? 0.62 : 1)}
      shadows={{type: fast ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap}}
      gl={{antialias: true, preserveDrawingBuffer: true}}
      onCreated={({gl}) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.outputColorSpace = THREE.SRGBColorSpace;
      }}
    >
      <Env intensity={envIntensity} background={bg} fog={fog} exposure={exposure} ibl={!fast} />
      {fast && <ambientLight intensity={envIntensity * 0.45} />}
      {/* fast mode replaces image-based light with a soft fill from the camera (no shadow, cheap) */}
      {fast && <directionalLight position={shot.position} intensity={0.25 + envIntensity * 3} color="#ffffff" />}
      <CameraRig shot={shot} />
      {children}
    </ThreeCanvas>
  );
};

/** Directional light with a well-sized shadow frustum. */
export const Sun: React.FC<{position: [number, number, number]; target: [number, number, number]; color: string; intensity: number; size?: number; far?: number; mapSize?: number}> = ({
  position,
  target,
  color,
  intensity,
  size = 6,
  far = 40,
  mapSize = 2048,
}) => (
  <directionalLight
    position={position}
    color={color}
    intensity={intensity}
    castShadow
    shadow-mapSize-width={mapSize}
    shadow-mapSize-height={mapSize}
    shadow-camera-left={-size}
    shadow-camera-right={size}
    shadow-camera-top={size}
    shadow-camera-bottom={-size}
    shadow-camera-near={0.5}
    shadow-camera-far={far}
    shadow-bias={-0.0003}
    shadow-normalBias={0.03}
  >
    <object3D attach="target" position={target} />
  </directionalLight>
);

// ------------------------------------------------------------------ "mannequin world": black & white clay
const clayCache = new WeakMap<THREE.Material, THREE.Material>();
/** Matte grey version of a material (cheap Lambert shading, keeps texture detail + emissive light). */
export const toClay = (m: THREE.Material): THREE.Material => {
  if (clayCache.has(m)) return clayCache.get(m)!;
  const src = m as THREE.MeshStandardMaterial;
  if (m.type === 'MeshBasicMaterial') {
    clayCache.set(m, m); // unlit (city backdrop, screens, signs): keep, the grayscale filter does the rest
    return m;
  }
  const c = src.color ?? new THREE.Color('#cccccc');
  const lum = src.map ? 0.78 : 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  // lift and compress greys: a clean, bright maquette look (no pure black objects)
  const g = 0.28 + 0.68 * Math.pow(Math.min(1, lum), 0.55);
  const out = new THREE.MeshLambertMaterial({
    color: new THREE.Color().setRGB(g, g, g),
    side: m.side,
    transparent: m.transparent,
    opacity: m.opacity,
    depthWrite: m.depthWrite,
    blending: m.blending,
  });
  if (src.map) out.map = src.map;
  if (src.bumpMap) {
    out.bumpMap = src.bumpMap;
    out.bumpScale = src.bumpScale ?? 1;
  }
  if (src.emissive && (src.emissiveIntensity ?? 0) > 0) {
    out.emissive = src.emissive.clone();
    out.emissiveIntensity = src.emissiveIntensity;
    if (src.emissiveMap) out.emissiveMap = src.emissiveMap;
  }
  clayCache.set(m, out);
  return out;
};

/** Wrap an environment: every lit material becomes matte clay (applied after mount and on every update). */
export const Clay: React.FC<{enabled?: boolean; children: React.ReactNode}> = ({enabled = true, children}) => {
  const ref = React.useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    if (!enabled || !ref.current) return;
    ref.current.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.material = Array.isArray(mesh.material) ? mesh.material.map(toClay) : toClay(mesh.material);
    });
  });
  return <group ref={ref}>{children}</group>;
};
