import React from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {clone as cloneSkinned} from 'three/examples/jsm/utils/SkeletonUtils.js';
import {useMannequinAsset} from './Mannequin';
import {applyPose3D, mapBones, POSES3D} from './Pose3D';

/** Measures the seated pose (meters): joint heights + lowest skinned vertices under the pelvis/thighs. */
export const DebugSit: React.FC = () => {
  const asset = useMannequinAsset();
  if (!asset) return null;
  const lines: string[] = [];
  for (const name of ['sit', 'sitPhone', 'headInHands', 'sitBack'] as const) {
    const root = cloneSkinned(asset.gltf.scene);
    const mixer = new THREE.AnimationMixer(root);
    mixer.clipAction(asset.clips.find((c) => c.name === 'idle')!).play();
    mixer.setTime(0);
    root.updateMatrixWorld(true);
    const bones = mapBones(root);
    applyPose3D(root, bones, POSES3D[name], 1);
    root.updateMatrixWorld(true);
    const p = (b: string) => bones[b].getWorldPosition(new THREE.Vector3());
    const f = (v: THREE.Vector3) => `${v.x.toFixed(2)},${v.y.toFixed(2)},${v.z.toFixed(2)}`;
    let minPelvis = 9;
    let minThigh = 9;
    let minFoot = 9;
    let backZ = 9;
    let frontKnee = -9;
    root.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (!m.isSkinnedMesh) return;
      const pos = m.geometry.attributes.position;
      const v = new THREE.Vector3();
      for (let i = 0; i < pos.count; i += 3) {
        const by = pos.getY(i);
        m.getVertexPosition(i, v);
        v.applyMatrix4(m.matrixWorld);
        if (by > 0.85 && by < 1.1 && Math.abs(pos.getX(i)) < 0.2) {
          minPelvis = Math.min(minPelvis, v.y);
          backZ = Math.min(backZ, v.z);
        }
        if (by > 0.5 && by < 0.85) {
          minThigh = Math.min(minThigh, v.y);
          frontKnee = Math.max(frontKnee, v.z);
        }
        if (by < 0.1) minFoot = Math.min(minFoot, v.y);
      }
    });
    lines.push(`${name}: hips ${f(p('Hips'))} knee ${f(p('LeftLeg'))} ankle ${f(p('LeftFoot'))} | pelvisMinY ${minPelvis.toFixed(3)} thighMinY ${minThigh.toFixed(3)} footMinY ${minFoot.toFixed(3)} backZ ${backZ.toFixed(2)} kneeFrontZ ${frontKnee.toFixed(2)}`);
  }
  return <AbsoluteFill style={{background: '#fff', fontFamily: 'monospace', fontSize: 26, padding: 30, whiteSpace: 'pre-wrap'}}>{lines.join('\n\n')}</AbsoluteFill>;
};
