import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Box, canvasTex, noiseFill, prng, RBox, rep, Sun, TexSet} from './kit';

// A small city apartment, 6.4 x 6 m, 2.8 m high. Big window on the back wall (z = -3) looking at the city.
// Sofa faces the camera (+z), its back to the window. Lighting moods: morning | golden | night.

export type ApartmentMood = 'morning' | 'golden' | 'night';

export const APARTMENT = {
  /** where to put a character sitting on the sofa (root position) */
  sofaSeat: [-0.2, 0, -1.42] as [number, number, number],
  /** standing at the window, facing it (rotationY = PI) */
  window: [-0.2, 0, -2.45] as [number, number, number],
  /** coffee table top */
  table: [-0.2, 0.42, -0.45] as [number, number, number],
};

const MOOD = {
  morning: {sun: '#ffe2bd', sunI: 4.2, sunPos: [-4, 5.5, -11] as [number, number, number], hemi: 0.55, env: 0.45, lamp: 0, sky: 'day', exposure: 1.0},
  golden: {sun: '#ffb46b', sunI: 4.8, sunPos: [-7, 3.2, -11] as [number, number, number], hemi: 0.4, env: 0.35, lamp: 1.5, sky: 'golden', exposure: 1.0},
  night: {sun: '#7d95ff', sunI: 0.35, sunPos: [-3, 6, -11] as [number, number, number], hemi: 0.08, env: 0.08, lamp: 6.0, sky: 'night', exposure: 0.95},
};

const cityTexture = (mode: string) =>
  canvasTex(1024, 512, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 512);
    if (mode === 'night') {
      grd.addColorStop(0, '#060a18');
      grd.addColorStop(1, '#1c2140');
    } else if (mode === 'golden') {
      grd.addColorStop(0, '#5f6fa8');
      grd.addColorStop(0.6, '#f0a86a');
      grd.addColorStop(1, '#ffd29a');
    } else {
      grd.addColorStop(0, '#8fb6e8');
      grd.addColorStop(1, '#dfeaf6');
    }
    g.fillStyle = grd;
    g.fillRect(0, 0, 1024, 512);
    const r = prng(42);
    // three layers of buildings, far to near
    [0.55, 0.7, 0.85].forEach((depth, layer) => {
      let x = -20;
      while (x < 1024) {
        const w = 40 + r() * 90;
        const h = 120 + r() * 260 * depth;
        const y = 512 - h;
        const shade = mode === 'night' ? 12 + layer * 8 : mode === 'golden' ? 120 - layer * 30 : 170 - layer * 25;
        g.fillStyle = mode === 'night' ? `rgb(${shade},${shade + 2},${shade + 10})` : mode === 'golden' ? `rgb(${shade + 40},${shade},${shade + 10})` : `rgb(${shade},${shade + 8},${shade + 20})`;
        g.fillRect(x, y, w, h);
        // windows
        for (let wy = y + 8; wy < 500; wy += 14)
          for (let wx = x + 6; wx < x + w - 8; wx += 12) {
            const lit = r();
            if (mode === 'night') g.fillStyle = lit > 0.62 ? `rgba(255,${190 + Math.floor(r() * 50)},120,${0.6 + r() * 0.4})` : 'rgba(30,35,55,0.6)';
            else g.fillStyle = `rgba(255,255,255,${0.08 + lit * 0.12})`;
            g.fillRect(wx, wy, 6, 8);
          }
        x += w + 4 + r() * 10;
      }
    });
    if (mode === 'night') {
      g.fillStyle = '#f4f1e0';
      g.beginPath();
      g.arc(820, 90, 26, 0, Math.PI * 2);
      g.fill();
    }
  });

export const Apartment: React.FC<{
  tex: TexSet;
  mood: ApartmentMood;
  fast?: boolean;
  /** coffee table position [x, z] — move it aside so the feet of a seated character stay visible */
  tableAt?: [number, number];
}> = ({tex, mood, fast = false, tableAt = [-0.2, -0.45]}) => {
  const M = MOOD[mood];
  const mats = useMemo(() => {
    const plaster = canvasTex(512, 512, (g) => noiseFill(g, 512, 512, '#e9e3d9', 0.05, 3, 2), [3, 2]);
    const wood = new THREE.MeshStandardMaterial({
      map: rep(tex.woodDiff, 3, 3),
      bumpMap: rep(tex.woodBump, 3, 3),
      bumpScale: 0.6,
      roughnessMap: rep(tex.woodRough, 3, 3),
      roughness: 0.9,
    });
    const tableWood = new THREE.MeshStandardMaterial({map: rep(tex.woodDiff, 1, 0.5), roughnessMap: rep(tex.woodRough, 1, 0.5), color: '#c79a6b'});
    const rug = canvasTex(512, 512, (g) => {
      noiseFill(g, 512, 512, '#bfb39f', 0.12, 7, 2);
      g.strokeStyle = '#8f8270';
      g.lineWidth = 10;
      g.strokeRect(24, 24, 464, 464);
      g.lineWidth = 3;
      g.strokeRect(46, 46, 420, 420);
    });
    const poster = canvasTex(512, 700, (g) => {
      g.fillStyle = '#f1ece2';
      g.fillRect(0, 0, 512, 700);
      g.fillStyle = '#d4643b';
      g.beginPath();
      g.arc(256, 300, 150, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#2b3a55';
      g.fillRect(60, 460, 392, 120);
    });
    return {
      wall: new THREE.MeshStandardMaterial({map: plaster, roughness: 0.95}),
      ceiling: new THREE.MeshStandardMaterial({color: '#f4f1ec', roughness: 1}),
      wood,
      tableWood,
      skirting: new THREE.MeshStandardMaterial({color: '#f2efe9', roughness: 0.7}),
      frame: new THREE.MeshStandardMaterial({color: '#e9e6e0', roughness: 0.5}),
      sofa: new THREE.MeshPhysicalMaterial({color: '#5d6270', roughness: 0.95, sheen: 1, sheenColor: new THREE.Color('#9aa0b0'), sheenRoughness: 0.6}),
      cushion: new THREE.MeshPhysicalMaterial({color: '#c9a36b', roughness: 0.9, sheen: 1, sheenColor: new THREE.Color('#f0d6a8')}),
      metal: new THREE.MeshStandardMaterial({color: '#202227', roughness: 0.35, metalness: 0.8}),
      rug: new THREE.MeshStandardMaterial({map: rug, roughness: 1}),
      shade: new THREE.MeshStandardMaterial({color: '#f6ead2', emissive: new THREE.Color('#ffb661'), emissiveIntensity: M.lamp > 0 ? 1.4 : 0, roughness: 0.8, side: THREE.DoubleSide}),
      pot: new THREE.MeshStandardMaterial({color: '#d8d2c8', roughness: 0.6}),
      leaf: new THREE.MeshStandardMaterial({color: '#3f6b3a', roughness: 0.6, side: THREE.DoubleSide}),
      curtain: new THREE.MeshPhysicalMaterial({color: '#e6dccb', roughness: 0.95, sheen: 1, sheenColor: new THREE.Color('#fff4df'), side: THREE.DoubleSide}),
      poster: new THREE.MeshStandardMaterial({map: poster, roughness: 0.6}),
      city: new THREE.MeshBasicMaterial({map: cityTexture(M.sky), toneMapped: false, color: new THREE.Color(M.sky === 'night' ? '#9aa6d6' : '#ffffff')}),
      books: ['#7a2e2e', '#2e4a7a', '#c9a227', '#2f6b4f', '#e2ddd3', '#3a3a40'].map((c) => new THREE.MeshStandardMaterial({color: c, roughness: 0.8})),
    };
  }, [tex, mood, M.lamp, M.sky]);

  const curtainGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.75, 2.35, 40, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 26) * 0.035 + Math.sin(p.getX(i) * 9) * 0.02);
    g.computeVertexNormals();
    return g;
  }, []);

  const leaves = useMemo(() => {
    const r = prng(9);
    return Array.from({length: 16}).map((_, i) => ({
      pos: [Math.cos(i * 2.4) * 0.18 * r(), 0.75 + r() * 0.75, Math.sin(i * 2.4) * 0.18 * r()] as [number, number, number],
      rot: [r() * 0.9 - 0.2, i * 2.4, r() * 0.6] as [number, number, number],
      s: 0.18 + r() * 0.12,
    }));
  }, []);

  const W0 = -3.2;
  const W1 = 3.2;
  const winL = -1.7;
  const winR = 1.3;
  const winB = 0.55;
  const winT = 2.45;
  return (
    <group>
      <hemisphereLight args={['#fff5e8', '#6b5a48', M.hemi]} />
      <Sun mapSize={fast ? 1024 : 2048} position={M.sunPos} target={[0.3, 0, 0.5]} color={M.sun} intensity={M.sunI} size={6} far={30} />
      {M.lamp > 0 && <pointLight position={[-1.75, 1.55, -1.95]} color="#ffb766" intensity={M.lamp} distance={7} decay={2} />}
      {/* floor, ceiling, walls */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mats.wood}>
        <planeGeometry args={[6.4, 6.4]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 2.8, 0]} material={mats.ceiling}>
        <planeGeometry args={[6.4, 6.4]} />
      </mesh>
      {/* back wall with the window opening */}
      <Box size={[winL - W0, 2.8, 0.15]} position={[(W0 + winL) / 2, 1.4, -3.07]} material={mats.wall} />
      <Box size={[W1 - winR, 2.8, 0.15]} position={[(winR + W1) / 2, 1.4, -3.07]} material={mats.wall} />
      <Box size={[winR - winL, winB, 0.15]} position={[(winL + winR) / 2, winB / 2, -3.07]} material={mats.wall} />
      <Box size={[winR - winL, 2.8 - winT, 0.15]} position={[(winL + winR) / 2, (2.8 + winT) / 2, -3.07]} material={mats.wall} />
      {/* window frame + mullions */}
      {[winL, winR, (winL + winR) / 2].map((x, i) => (
        <Box key={`v${i}`} size={[0.06, winT - winB, 0.08]} position={[x, (winB + winT) / 2, -3.0]} material={mats.frame} />
      ))}
      {[winB, winT, 1.6].map((y, i) => (
        <Box key={`h${i}`} size={[winR - winL, 0.06, 0.08]} position={[(winL + winR) / 2, y, -3.0]} material={mats.frame} />
      ))}
      <Box size={[winR - winL + 0.2, 0.05, 0.28]} position={[(winL + winR) / 2, winB - 0.02, -2.92]} material={mats.frame} />
      {/* curtains */}
      <mesh geometry={curtainGeo} material={mats.curtain} position={[winL - 0.25, 1.3, -2.88]} castShadow receiveShadow />
      <mesh geometry={curtainGeo} material={mats.curtain} position={[winR + 0.25, 1.3, -2.88]} castShadow receiveShadow />
      {/* city outside */}
      <mesh position={[0, 4, -16]} material={mats.city}>
        <planeGeometry args={[44, 22]} />
      </mesh>
      {/* side walls */}
      <Box size={[0.15, 2.8, 6.4]} position={[W0 - 0.07, 1.4, 0]} material={mats.wall} />
      <Box size={[0.15, 2.8, 6.4]} position={[W1 + 0.07, 1.4, 0]} material={mats.wall} />
      <Box size={[6.4, 0.1, 0.02]} position={[0, 0.05, -2.99]} material={mats.skirting} />
      {/* rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.2, 0.004, -0.9]} receiveShadow material={mats.rug}>
        <planeGeometry args={[2.8, 2.0]} />
      </mesh>
      {/* sofa (faces +z) */}
      <group position={[-0.2, 0, -1.6]}>
        {/* seat top at 0.40 m = SEAT_HEIGHT the sitting poses are calibrated for */}
        <RBox size={[2.3, 0.24, 0.95]} position={[0, 0.14, 0]} material={mats.sofa} radius={0.05} />
        <RBox size={[1.0, 0.15, 0.72]} position={[-0.52, 0.325, 0.08]} material={mats.sofa} radius={0.06} />
        <RBox size={[1.0, 0.15, 0.72]} position={[0.52, 0.325, 0.08]} material={mats.sofa} radius={0.06} />
        <RBox size={[1.02, 0.5, 0.22]} position={[-0.52, 0.64, -0.36]} rotation={[-0.12, 0, 0]} material={mats.sofa} radius={0.08} />
        <RBox size={[1.02, 0.5, 0.22]} position={[0.52, 0.64, -0.36]} rotation={[-0.12, 0, 0]} material={mats.sofa} radius={0.08} />
        <RBox size={[0.2, 0.55, 0.95]} position={[-1.16, 0.295, 0]} material={mats.sofa} radius={0.07} />
        <RBox size={[0.2, 0.55, 0.95]} position={[1.16, 0.295, 0]} material={mats.sofa} radius={0.07} />
        <RBox size={[0.42, 0.38, 0.14]} position={[0.86, 0.56, -0.22]} rotation={[-0.25, -0.3, 0.1]} material={mats.cushion} radius={0.06} />
        {[-1, 1].map((sx) =>
          [-1, 1].map((sz) => <Box key={`${sx}${sz}`} size={[0.05, 0.06, 0.05]} position={[sx * 1.15, 0.03, sz * 0.42]} material={mats.metal} />),
        )}
      </group>
      {/* coffee table */}
      <group position={[tableAt[0], 0, tableAt[1]]}>
        <RBox size={[1.1, 0.045, 0.6]} position={[0, 0.4, 0]} material={mats.tableWood} radius={0.015} />
        {[-1, 1].map((sx) => [-1, 1].map((sz) => <Box key={`${sx}${sz}`} size={[0.035, 0.38, 0.035]} position={[sx * 0.5, 0.19, sz * 0.25]} material={mats.metal} />))}
        <RBox size={[0.22, 0.04, 0.3]} position={[0.3, 0.44, 0.05]} material={mats.books[1]} radius={0.005} />
        <mesh position={[-0.3, 0.47, -0.05]} castShadow material={mats.pot}>
          <cylinderGeometry args={[0.045, 0.04, 0.1, 20]} />
        </mesh>
      </group>
      {/* floor lamp */}
      <group position={[-1.75, 0, -1.95]}>
        <mesh position={[0, 0.02, 0]} material={mats.metal} castShadow>
          <cylinderGeometry args={[0.16, 0.18, 0.04, 24]} />
        </mesh>
        <mesh position={[0, 0.8, 0]} material={mats.metal} castShadow>
          <cylinderGeometry args={[0.015, 0.015, 1.55, 10]} />
        </mesh>
        <mesh position={[0, 1.6, 0]} material={mats.shade} castShadow>
          <cylinderGeometry args={[0.17, 0.24, 0.3, 28, 1, true]} />
        </mesh>
      </group>
      {/* plant */}
      <group position={[1.75, 0, -2.45]}>
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow material={mats.pot}>
          <cylinderGeometry args={[0.22, 0.17, 0.5, 28]} />
        </mesh>
        {leaves.map((l, i) => (
          <mesh key={i} position={l.pos} rotation={l.rot} scale={[l.s, l.s * 1.9, l.s]} castShadow material={mats.leaf}>
            <sphereGeometry args={[0.5, 10, 8]} />
          </mesh>
        ))}
      </group>
      {/* bookshelf (left wall) */}
      <group position={[-3.0, 0, 0.2]}>
        <Box size={[0.32, 1.9, 1.2]} position={[0, 0.95, 0]} material={mats.frame} />
        {[0.45, 0.95, 1.45].map((y, k) =>
          Array.from({length: 9}).map((_, i) => (
            <Box
              key={`${k}-${i}`}
              size={[0.22, 0.26 + ((i * 7 + k * 3) % 5) * 0.025, 0.07]}
              position={[0.12, y + 0.14, -0.5 + i * 0.11]}
              rotation={[i === 6 ? 0.25 : 0, 0, 0]}
              material={mats.books[(i + k) % mats.books.length]}
            />
          )),
        )}
      </group>
      {/* poster (right wall) */}
      <mesh position={[3.12, 1.55, -1.1]} rotation={[0, -Math.PI / 2, 0]} material={mats.poster}>
        <planeGeometry args={[0.8, 1.1]} />
      </mesh>
    </group>
  );
};
