import React, {useEffect, useLayoutEffect, useMemo, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {GLTF, GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {FBXLoader} from 'three/examples/jsm/loaders/FBXLoader.js';
import {clone as cloneSkinned} from 'three/examples/jsm/utils/SkeletonUtils.js';

// ------------------------------------------------------------------ asset loading (cached, render-safe)
const cache = new Map<string, Promise<GLTF>>();
const loadGltf = (url: string) => {
  if (!cache.has(url)) cache.set(url, new GLTFLoader().loadAsync(url));
  return cache.get(url)!;
};
const animCache = new Map<string, Promise<THREE.AnimationClip[]>>();
/** Extra Mixamo FBX clips ("Without Skin") dropped in public/3d/anims/<name>.fbx */
const loadFbxClips = (name: string) => {
  const url = staticFile(`3d/anims/${name}.fbx`);
  if (!animCache.has(url)) {
    animCache.set(
      url,
      new FBXLoader().loadAsync(url).then((g) => {
        // an FBX can hold several takes (often an empty T-pose one): keep the longest
        const best = [...g.animations].sort((a, b) => b.duration - a.duration)[0];
        if (!best) return [];
        const clip = best.clone();
        clip.name = name;
        // keep bone rotations + hips position (cm, same unit as the X Bot rig), drop other translations
        clip.tracks = clip.tracks.filter((t) => !/\.position$/.test(t.name) || /Hips\.position$/.test(t.name));
        return [clip];
      }),
    );
  }
  return animCache.get(url)!;
};

/** Load the mannequin (+ optional extra Mixamo clips). Blocks the render until ready. */
export const useMannequinAsset = (extraClips: string[] = []) => {
  const [asset, setAsset] = useState<{gltf: GLTF; clips: THREE.AnimationClip[]} | null>(null);
  const [handle] = useState(() => delayRender('Loading 3D mannequin'));
  useEffect(() => {
    Promise.all([loadGltf(staticFile('3d/Xbot.glb')), ...extraClips.map(loadFbxClips)])
      .then(([gltf, ...extra]) => {
        setAsset({gltf: gltf as GLTF, clips: [...(gltf as GLTF).animations, ...(extra as THREE.AnimationClip[][]).flat()]});
        continueRender(handle);
      })
      .catch((e) =>
        cancelRender(new Error(`3D asset missing: run \`npm run fetch3d\` (and put Mixamo FBX in public/3d/anims). ${e?.message ?? e}`)),
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return asset;
};

// ------------------------------------------------------------------ mannequin
/** Built-in mocap clips of the X Bot asset. Base clips loop; *_pose / agree / headShake are additive layers. */
export type ClipName = 'idle' | 'walk' | 'run' | 'agree' | 'headShake' | 'sad_pose' | 'sneak_pose' | (string & {});
const ADDITIVE = new Set(['agree', 'headShake', 'sad_pose', 'sneak_pose']);

/** One animation layer at this frame: which clip, at what clip-time (s), with what weight (0..1). */
export type Layer = {clip: ClipName; time: number; weight: number};

export const SKINS = {
  /** light grey satin — the "fashion mannequin" look */
  studio: {surface: '#d6d6da', joints: '#b4b4bb', roughness: 0.48, metalness: 0, clearcoat: 0.35},
  chrome: {surface: '#eceef3', joints: '#8f929c', roughness: 0.16, metalness: 1, clearcoat: 0},
  black: {surface: '#202026', joints: '#111114', roughness: 0.32, metalness: 0.15, clearcoat: 0.7},
  gold: {surface: '#e6b64a', joints: '#9b7016', roughness: 0.22, metalness: 1, clearcoat: 0},
  clay: {surface: '#c98d6b', joints: '#a46a4c', roughness: 0.75, metalness: 0, clearcoat: 0},
} as const;
export type SkinName = keyof typeof SKINS;

export const Mannequin: React.FC<{
  asset: {gltf: GLTF; clips: THREE.AnimationClip[]};
  layers: Layer[];
  position?: [number, number, number];
  rotationY?: number;
  skin?: SkinName;
  scale?: number;
}> = ({asset, layers, position = [0, 0, 0], rotationY = 0, skin = 'studio', scale = 1}) => {
  const rig = useMemo(() => {
    const root = cloneSkinned(asset.gltf.scene);
    const s = SKINS[skin];
    root.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      m.receiveShadow = true;
      m.frustumCulled = false;
      const joints = /Joints/i.test(m.name) || /Joints/i.test((m.material as THREE.Material).name);
      m.material = new THREE.MeshPhysicalMaterial({
        color: joints ? s.joints : s.surface,
        roughness: s.roughness + (joints ? 0.08 : 0),
        metalness: s.metalness,
        clearcoat: s.clearcoat,
        clearcoatRoughness: 0.45,
      });
    });
    const mixer = new THREE.AnimationMixer(root);
    const actions = new Map<string, THREE.AnimationAction>();
    for (const original of asset.clips) {
      let clip = original;
      if (ADDITIVE.has(original.name)) {
        clip = original.clone();
        THREE.AnimationUtils.makeClipAdditive(clip);
        if (clip.name.endsWith('_pose')) clip = THREE.AnimationUtils.subclip(clip, clip.name, 2, 3, 30);
      }
      const action = mixer.clipAction(clip);
      if (ADDITIVE.has(original.name)) action.blendMode = THREE.AdditiveAnimationBlendMode;
      action.play();
      action.setEffectiveWeight(0);
      actions.set(original.name, action);
    }
    return {root, mixer, actions};
  }, [asset, skin]);

  // Evaluate the pose for THIS frame before the canvas draws it (layout effect < passive render effect).
  useLayoutEffect(() => {
    for (const [name, action] of rig.actions) {
      const layer = layers.find((l) => l.clip === name);
      const w = layer ? Math.max(0, Math.min(1, layer.weight)) : 0;
      action.enabled = w > 0;
      action.setEffectiveWeight(w);
      if (layer) {
        const d = action.getClip().duration || 1;
        action.time = ((layer.time % d) + d) % d;
      }
    }
    rig.mixer.update(0);
  });

  return <primitive object={rig.root} position={position} rotation={[0, rotationY, 0]} scale={scale} />;
};

// ------------------------------------------------------------------ motion helpers
/** Loop speed of the in-place clips (m/s) — used to move the character without foot sliding. */
export const SPEED = {walk: 1.45, run: 3.7};

/** Cross-fade weight helper: 0 before `a`, ramps to 1 over `fade` seconds, back to 0 at `b`. */
export const span = (t: number, a: number, b: number, fade = 0.25) => {
  if (t < a - fade || t > b + fade) return 0;
  const i = Math.min(1, (t - (a - fade)) / (2 * fade));
  const o = Math.min(1, (b + fade - t) / (2 * fade));
  return Math.max(0, Math.min(i, o));
};
