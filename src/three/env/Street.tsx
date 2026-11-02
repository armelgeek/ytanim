import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {Box, canvasTex, noiseFill, prng, rep, Sun, TexSet} from './kit';

// City street: sidewalk along x (z from -2.2 to 1.6), road beyond (z 1.6 -> 9), brick facades at z = -2.2
// with lit shops on the ground floor, a bank with an ATM, street lamps, trees, optional rain + wet road.
// Characters walk along x at z ~ -0.3; a side camera at z ~ 5 frames them against the shops.

export type StreetMood = 'day' | 'evening' | 'night';

export const STREET = {
  walkZ: -0.4,
  /** stand in front of the ATM (facing it: rotationY = PI) */
  atm: [8.0, 0, -1.55] as [number, number, number],
  atmScreen: [8.0, 1.32, -2.06] as [number, number, number],
};

const SHOPS = [
  {x: -24, name: 'SNEAKERS', color: '#ff5a3c', glow: '#ffd7b0'},
  {x: -16, name: 'BURGER', color: '#ffb02e', glow: '#ffe2a8'},
  {x: -8, name: 'CAFÉ', color: '#3f8f6b', glow: '#ffe7c4'},
  {x: 0, name: 'MODE', color: '#c2185b', glow: '#ffd9e8'},
  {x: 8, name: 'BANQUE', color: '#1f5fbf', glow: '#dfeaff', bank: true},
  {x: 16, name: 'TECH', color: '#222', glow: '#cfe3ff'},
  {x: 24, name: 'SUPERMARCHÉ', color: '#2e7d32', glow: '#f5ffe8'},
];

const MOOD = {
  day: {bg: '#a9c7e8', fog: '#b9d0ea', sun: '#fff0d8', sunI: 3.6, hemi: 0.7, env: 0.5, lamps: 0, windows: 0.25, wet: false},
  evening: {bg: '#3b3f63', fog: '#4a4562', sun: '#ff9d5c', sunI: 1.6, hemi: 0.3, env: 0.25, lamps: 25, windows: 0.8, wet: false},
  night: {bg: '#070a14', fog: '#0b0f1c', sun: '#7f97ff', sunI: 0.25, hemi: 0.06, env: 0.06, lamps: 45, windows: 1.0, wet: true},
};

const signTex = (text: string, color: string) =>
  canvasTex(1024, 192, (g) => {
    g.fillStyle = color;
    g.fillRect(0, 0, 1024, 192);
    g.fillStyle = '#ffffff';
    g.font = 'bold 120px "DejaVu Sans", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 512, 100);
  });

const shopInterior = (glow: string, seed: number) =>
  canvasTex(512, 256, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0, glow);
    grd.addColorStop(1, '#6b5a4a');
    g.fillStyle = grd;
    g.fillRect(0, 0, 512, 256);
    const r = prng(seed);
    // shelves + products silhouettes
    for (let y = 70; y < 230; y += 55) {
      g.fillStyle = 'rgba(60,45,35,0.55)';
      g.fillRect(20, y + 30, 472, 6);
      for (let x = 30; x < 480; x += 22 + r() * 30) {
        g.fillStyle = `hsla(${Math.floor(r() * 360)},45%,${35 + r() * 30}%,0.85)`;
        const h = 14 + r() * 22;
        g.fillRect(x, y + 30 - h, 12 + r() * 10, h);
      }
    }
  });

/** ATM screen texture (text lines). */
export const atmScreenTex = (lines: string[], bad: boolean) =>
  canvasTex(320, 240, (g) => {
    g.fillStyle = bad ? '#2a0d12' : '#0b2a4a';
    g.fillRect(0, 0, 320, 240);
    g.textAlign = 'center';
    lines.forEach((l, i) => {
      g.fillStyle = i === 0 ? '#9fc3ff' : bad ? '#ff6b6b' : '#ffffff';
      g.font = `bold ${i === 0 ? 26 : 38}px "DejaVu Sans", sans-serif`;
      g.fillText(l, 160, 70 + i * 60);
    });
  });

const Rain: React.FC<{t: number; center: [number, number, number]}> = ({t, center}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = 1400;
  const seeds = useMemo(() => {
    const r = prng(77);
    return Array.from({length: count}, () => [r() * 14 - 7, r() * 9, r() * 8 - 2, 0.85 + r() * 0.3]);
  }, []);
  const geo = useMemo(() => new THREE.BoxGeometry(0.006, 0.42, 0.006), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({color: '#b8c8e8', transparent: true, opacity: 0.32, depthWrite: false}), []);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.12));
    seeds.forEach(([x, y0, z, v], i) => {
      const y = (((y0 - t * 9 * v) % 9) + 9) % 9;
      m.compose(new THREE.Vector3(center[0] + x + y * 0.12, y, center[2] + z), q, new THREE.Vector3(1, 1, 1));
      ref.current!.setMatrixAt(i, m);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo, mat, count]} frustumCulled={false} />;
};

export const Street: React.FC<{tex: TexSet; mood: StreetMood; rain?: boolean; t?: number; focusX?: number; atmLines?: string[]; atmBad?: boolean; fast?: boolean}> = ({
  tex,
  mood,
  rain = false,
  t = 0,
  focusX = 0,
  atmLines = ['BANQUE', 'Insérez votre carte'],
  atmBad = false,
  fast = false,
}) => {
  const M = MOOD[mood];
  const mats = useMemo(() => {
    const concrete = canvasTex(512, 512, (g) => {
      noiseFill(g, 512, 512, '#9c9a96', 0.1, 5, 2);
      g.strokeStyle = 'rgba(40,40,40,0.35)';
      g.lineWidth = 3;
      for (let i = 0; i <= 512; i += 128) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i, 512);
        g.moveTo(0, i);
        g.lineTo(512, i);
        g.stroke();
      }
    }, [30, 2]);
    const asphalt = canvasTex(512, 512, (g) => noiseFill(g, 512, 512, '#38393d', 0.22, 9, 2), [40, 4]);
    const facadeColors = ['#b9a089', '#8f5d4a', '#c9c0b0', '#7c5a48'];
    return {
      sidewalk: new THREE.MeshStandardMaterial({map: concrete, roughness: M.wet ? 0.35 : 0.9, color: M.wet ? '#8a8a8a' : '#ffffff'}),
      road: new THREE.MeshStandardMaterial({map: asphalt, roughness: M.wet ? 0.22 : 0.85, metalness: M.wet ? 0.1 : 0}),
      curb: new THREE.MeshStandardMaterial({color: '#b3b0aa', roughness: 0.8}),
      line: new THREE.MeshStandardMaterial({color: '#e9e6dc', roughness: 0.6}),
      bricks: facadeColors.map(
        (c) =>
          new THREE.MeshStandardMaterial({
            map: rep(tex.brickDiff, 3, 4),
            bumpMap: rep(tex.brickBump, 3, 4),
            bumpScale: 1.2,
            roughnessMap: rep(tex.brickRough, 3, 4),
            color: c,
          }),
      ),
      stone: new THREE.MeshStandardMaterial({color: '#d8d2c6', roughness: 0.8}),
      glass: new THREE.MeshStandardMaterial({color: '#1b2533', roughness: 0.08, metalness: 0.6}),
      winLit: new THREE.MeshStandardMaterial({color: '#2a2418', emissive: new THREE.Color('#ffc77a'), emissiveIntensity: M.windows * 1.6, roughness: 0.3}),
      frame: new THREE.MeshStandardMaterial({color: '#2b2d33', roughness: 0.5, metalness: 0.5}),
      metal: new THREE.MeshStandardMaterial({color: '#3a3d44', roughness: 0.4, metalness: 0.7}),
      lampHead: new THREE.MeshStandardMaterial({color: '#fff3d6', emissive: new THREE.Color('#ffd28a'), emissiveIntensity: M.lamps > 0 ? 3 : 0}),
      trunk: new THREE.MeshStandardMaterial({color: '#4a3526', roughness: 0.9}),
      foliage: new THREE.MeshStandardMaterial({color: mood === 'night' ? '#1f3a24' : '#4d7a3f', roughness: 0.85, flatShading: true}),
      atm: new THREE.MeshStandardMaterial({color: '#c9ccd2', roughness: 0.35, metalness: 0.6}),
      key: new THREE.MeshStandardMaterial({color: '#555a63', roughness: 0.5, metalness: 0.4}),
    };
  }, [tex, mood, M.wet, M.windows, M.lamps]);

  const shops = useMemo(
    () =>
      SHOPS.map((s, i) => ({
        ...s,
        sign: new THREE.MeshStandardMaterial({map: signTex(s.name, s.color), emissive: new THREE.Color('#ffffff'), emissiveMap: signTex(s.name, s.color), emissiveIntensity: M.windows * 0.8 + 0.1}),
        interior: new THREE.MeshBasicMaterial({map: shopInterior(s.glow, i + 3), toneMapped: true, color: new THREE.Color(mood === 'day' ? '#8c8c8c' : mood === 'night' ? '#a89a88' : '#c8c0b4')}),
        awning: new THREE.MeshStandardMaterial({
          map: canvasTex(512, 128, (g) => {
            for (let k = 0; k < 8; k++) {
              g.fillStyle = k % 2 ? '#f4efe6' : s.color;
              g.fillRect(k * 64, 0, 64, 128);
            }
            g.fillStyle = 'rgba(0,0,0,0.18)';
            g.fillRect(0, 108, 512, 20);
          }),
          roughness: 0.85,
          side: THREE.DoubleSide,
        }),
        brick: mats.bricks[i % mats.bricks.length],
        height: 11 + ((i * 5) % 4) * 2.2,
      })),
    [mats, M.windows, mood],
  );

  const atmMat = useMemo(() => new THREE.MeshBasicMaterial({map: atmScreenTex(atmLines, atmBad), toneMapped: false}), [atmLines, atmBad]);

  const windowsLit = useMemo(() => {
    const r = prng(11);
    return SHOPS.map(() => Array.from({length: 12}, () => r() > 0.55));
  }, []);

  return (
    <group>
      <hemisphereLight args={[mood === 'day' ? '#dbe9ff' : '#7a86b8', '#3a342e', M.hemi]} />
      <Sun mapSize={fast ? 1024 : 2048} position={[focusX - 12, 18, 14]} target={[focusX, 0, -1]} color={M.sun} intensity={M.sunI} size={9} far={60} />
      {/* ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, -0.3]} receiveShadow material={mats.sidewalk}>
        <planeGeometry args={[120, 3.8]} />
      </mesh>
      <Box size={[120, 0.14, 0.25]} position={[0, 0.0, 1.6]} material={mats.curb} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 9]} receiveShadow material={mats.road}>
        <planeGeometry args={[120, 15]} />
      </mesh>
      {Array.from({length: 40}).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-60 + i * 3, -0.115, 6.2]} material={mats.line}>
          <planeGeometry args={[1.6, 0.14]} />
        </mesh>
      ))}
      {/* facades */}
      {shops.map((s, i) => {
        const x = s.x;
        return (
          <group key={s.name}>
            {/* building mass with brick */}
            <Box size={[8, s.height, 3]} position={[x, s.height / 2, -3.7]} material={s.brick} />
            {/* upper floor windows */}
            {Array.from({length: 12}).map((_, k) => {
              const col = k % 3;
              const row = Math.floor(k / 3);
              const y = 4.6 + row * 2.6;
              if (y > s.height - 1.2) return null;
              const lit = windowsLit[i][k] && mood !== 'day';
              return (
                <group key={k}>
                  <Box size={[1.3, 1.6, 0.08]} position={[x - 2.5 + col * 2.5, y, -2.2]} material={mats.frame} />
                  <Box size={[1.15, 1.45, 0.06]} position={[x - 2.5 + col * 2.5, y, -2.16]} material={lit ? mats.winLit : mats.glass} />
                  <Box size={[1.45, 0.1, 0.22]} position={[x - 2.5 + col * 2.5, y - 0.85, -2.1]} material={mats.stone} />
                </group>
              );
            })}
            {/* ground floor: stone band, shop window, sign, awning */}
            <Box size={[8, 3.6, 0.12]} position={[x, 1.8, -2.26]} material={mats.stone} />
            <mesh position={[x - (s.bank ? 1.2 : 0), 1.45, -2.18]} material={s.interior}>
              <planeGeometry args={[s.bank ? 4.2 : 6.2, 2.3]} />
            </mesh>
            <Box size={[s.bank ? 4.3 : 6.3, 0.08, 0.1]} position={[x - (s.bank ? 1.2 : 0), 2.62, -2.15]} material={mats.frame} />
            <Box size={[s.bank ? 4.3 : 6.3, 0.08, 0.1]} position={[x - (s.bank ? 1.2 : 0), 0.3, -2.15]} material={mats.frame} />
            <mesh position={[x, 3.15, -2.14]} material={s.sign}>
              <planeGeometry args={[4.2, 0.62]} />
            </mesh>
            {!s.bank && (
              <mesh position={[x, 2.85, -1.75]} rotation={[0.45, 0, 0]} material={s.awning} castShadow>
                <planeGeometry args={[6.4, 1.0]} />
              </mesh>
            )}
            {s.bank && (
              <group position={[STREET.atmScreen[0], 0, -2.12]}>
                <Box size={[0.75, 1.05, 0.12]} position={[0, 1.2, 0]} material={mats.atm} />
                <mesh position={[0, 1.32, 0.065]} material={atmMat}>
                  <planeGeometry args={[0.42, 0.3]} />
                </mesh>
                {Array.from({length: 12}).map((_, k) => (
                  <Box key={k} size={[0.07, 0.04, 0.03]} position={[-0.1 + (k % 3) * 0.1, 0.98 - Math.floor(k / 3) * 0.06, 0.07]} rotation={[-0.5, 0, 0]} material={mats.key} cast={false} />
                ))}
                <Box size={[0.25, 0.02, 0.03]} position={[0.2, 1.05, 0.07]} material={mats.frame} cast={false} />
                {mood !== 'day' && <pointLight position={[0, 1.35, 0.5]} color="#9fc3ff" intensity={1.2} distance={2.2} decay={2} />}
              </group>
            )}
          </group>
        );
      })}
      {/* street lamps */}
      {Array.from({length: 7}).map((_, i) => {
        const x = -30 + i * 10;
        return (
          <group key={i} position={[x, 0, 1.25]}>
            <mesh position={[0, 2.6, 0]} material={mats.metal} castShadow>
              <cylinderGeometry args={[0.05, 0.07, 5.2, 12]} />
            </mesh>
            <Box size={[0.08, 0.08, 0.9]} position={[0, 5.15, -0.4]} material={mats.metal} />
            <Box size={[0.35, 0.12, 0.5]} position={[0, 5.08, -0.85]} material={mats.lampHead} cast={false} />
            {/* perf: only the 2-3 lamps near the action are real lights (each light costs on every pixel) */}
            {M.lamps > 0 && Math.abs(x - focusX) < (fast ? 9 : 13) && (
              <spotLight position={[0, 5.0, -0.85]} angle={0.85} penumbra={0.7} intensity={M.lamps} distance={14} decay={1.6} color="#ffcf8a">
                <object3D attach="target" position={[0, 0, -0.85]} />
              </spotLight>
            )}
          </group>
        );
      })}
      {/* trees */}
      {[-20, -4, 12, 28].map((x) => (
        <group key={x} position={[x, 0, 0.9]}>
          <mesh position={[0, 1.5, 0]} material={mats.trunk} castShadow>
            <cylinderGeometry args={[0.08, 0.12, 3, 8]} />
          </mesh>
          <mesh position={[0, 3.6, 0]} material={mats.foliage} castShadow>
            <icosahedronGeometry args={[1.3, 1]} />
          </mesh>
        </group>
      ))}
      {rain && <Rain t={t} center={[focusX, 0, -0.5]} />}
    </group>
  );
};

export const STREET_MOOD = MOOD;
