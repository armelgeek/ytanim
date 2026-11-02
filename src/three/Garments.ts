import * as THREE from 'three';
import type {Outfit} from './Outfit';

// Real garment meshes generated from the mannequin's own body:
//  1. slice the bind-pose body along the limb/torso axis,
//  2. take a smoothed polar hull of each slice (+ ease so cloth bridges the mannequin's segment gaps),
//  3. add soft folds near elbows/knees/waist,
//  4. skin each garment vertex by copying the weights of the nearest body vertex,
//  5. bind it to the same skeleton -> the garment follows every mocap move.
// Coordinates: meters, y up, character faces +z, arms along ±x (T-pose).

type V2 = [number, number];
type BodyData = {pos: Float32Array; si: Float32Array; sw: Float32Array; count: number};

export const collectBody = (meshes: THREE.SkinnedMesh[]): BodyData => {
  const total = meshes.reduce((a, m) => a + m.geometry.attributes.position.count, 0);
  const pos = new Float32Array(total * 3);
  const si = new Float32Array(total * 4);
  const sw = new Float32Array(total * 4);
  let o = 0;
  for (const m of meshes) {
    const g = m.geometry;
    const P = g.attributes.position;
    const I = g.attributes.skinIndex;
    const Wt = g.attributes.skinWeight;
    for (let i = 0; i < P.count; i++, o++) {
      pos[o * 3] = P.getX(i);
      pos[o * 3 + 1] = P.getY(i);
      pos[o * 3 + 2] = P.getZ(i);
      for (let k = 0; k < 4; k++) {
        si[o * 4 + k] = I.getComponent(i, k);
        sw[o * 4 + k] = Wt.getComponent(i, k);
      }
    }
  }
  return {pos, si, sw, count: total};
};

// ------------------------------------------------------------------ slicing
type Slice = {t: number; c: V2; r: number[]};
const N = 36; // ring resolution

/** polar hull of 2D points around their centroid, smoothed, + margin */
const hull = (pts: V2[], margin: number, center?: V2): {c: V2; r: number[]} | null => {
  if (pts.length < 6) return null;
  const c: V2 = center ?? [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
  const r = new Array(N).fill(0);
  for (const p of pts) {
    const dx = p[0] - c[0];
    const dy = p[1] - c[1];
    const d = Math.hypot(dx, dy);
    const a = Math.atan2(dy, dx);
    const bin = Math.round(((a + Math.PI) / (Math.PI * 2)) * N) % N;
    for (const k of [-1, 0, 1]) {
      const b = (bin + k + N) % N;
      r[b] = Math.max(r[b], d * (k ? 0.985 : 1));
    }
  }
  // fill empty bins
  for (let i = 0; i < N; i++) if (r[i] === 0) r[i] = Math.max(r[(i + N - 1) % N], r[(i + 1) % N]);
  // smooth (cloth doesn't follow concavities)
  let s = r;
  for (let it = 0; it < 3; it++) s = s.map((_, i) => Math.max(s[i], (s[(i + N - 1) % N] + s[i] * 2 + s[(i + 1) % N]) / 4));
  return {c, r: s.map((v) => v + margin)};
};

const smoothSlices = (sl: Slice[], passes = 2) => {
  for (let it = 0; it < passes; it++) {
    const copy = sl.map((s) => ({...s, r: [...s.r], c: [...s.c] as V2}));
    for (let i = 1; i < sl.length - 1; i++) {
      for (let k = 0; k < N; k++) sl[i].r[k] = Math.max(copy[i].r[k] * 0.6, (copy[i - 1].r[k] + copy[i].r[k] * 2 + copy[i + 1].r[k]) / 4);
      sl[i].c = [(copy[i - 1].c[0] + copy[i].c[0] * 2 + copy[i + 1].c[0]) / 4, (copy[i - 1].c[1] + copy[i].c[1] * 2 + copy[i + 1].c[1]) / 4];
    }
  }
  return sl;
};

type Axis = 'y' | 'x';
/** Build a tube from slices. axis y: ring in (x,z); axis x: ring in (y,z) along x (arms). */
const tube = (slices: Slice[], axis: Axis, opts: {folds?: (t: number) => number; capEnd?: boolean} = {}) => {
  const verts: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  const M = slices.length;
  slices.forEach((s, i) => {
    const fold = opts.folds ? opts.folds(s.t) : 0;
    for (let j = 0; j <= N; j++) {
      const a = -Math.PI + (j / N) * Math.PI * 2;
      const k = j % N;
      const wr = 1 + fold * (0.6 * Math.sin(a * 3 + s.t * 70) + 0.4 * Math.sin(a * 5 - s.t * 120));
      const rr = s.r[k] * wr;
      const u = Math.cos(a) * rr;
      const v = Math.sin(a) * rr;
      if (axis === 'y') verts.push(s.c[0] + u, s.t, s.c[1] + v);
      else verts.push(s.t, s.c[0] + u, s.c[1] + v);
      uvs.push(j / N, i / (M - 1));
    }
  });
  const W = N + 1;
  // outward-facing triangles: winding depends on the tube axis and on the slicing direction
  const flip = (axis === 'y' ? 1 : -1) * (slices[M - 1].t > slices[0].t ? 1 : -1) < 0;
  for (let i = 0; i < M - 1; i++)
    for (let j = 0; j < N; j++) {
      const a = i * W + j;
      const b = a + W;
      if (flip) idx.push(a, a + 1, b, b, a + 1, b + 1);
      else idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

const range = (a: number, b: number, step: number) => {
  const out: number[] = [];
  const dir = b > a ? 1 : -1;
  for (let v = a; dir > 0 ? v <= b + 1e-6 : v >= b - 1e-6; v += step * dir) out.push(v);
  return out;
};

// ------------------------------------------------------------------ garments
const torsoSlices = (body: BodyData, hemY: number, topY: number, ease: number) => {
  const sl: Slice[] = [];
  for (const y of range(hemY, topY, 0.018)) {
    const pts: V2[] = [];
    const lim = y > 1.36 ? 0.24 : 0.205;
    for (let i = 0; i < body.count; i++) {
      const py = body.pos[i * 3 + 1];
      if (Math.abs(py - y) > 0.016) continue;
      const px = body.pos[i * 3];
      if (Math.abs(px) > lim) continue;
      pts.push([px, body.pos[i * 3 + 2]]);
    }
    const h = hull(pts, ease, [0, pts.length ? pts.reduce((a, p) => a + p[1], 0) / pts.length : 0]);
    if (h) sl.push({t: y, c: h.c, r: h.r});
  }
  smoothSlices(sl, 3);
  // cloth hangs from the chest: below it, never narrower than the chest ring (no corset effect)
  const chest = sl.reduce((best, x) => (Math.abs(x.t - 1.24) < Math.abs(best.t - 1.24) ? x : best), sl[0]);
  for (const x of sl) {
    if (x.t >= chest.t) continue;
    const k = 0.95 - (chest.t - x.t) * 0.15;
    x.r = x.r.map((r, i) => Math.max(r, chest.r[i] * k));
    x.c = [x.c[0], (x.c[1] + chest.c[1]) / 2];
  }
  return sl;
};

const torso = (body: BodyData, hemY: number, ease: number) => {
  const sl = torsoSlices(body, hemY, 1.49, ease);
  // shoulders -> neck: shrink to a collar ring
  const last = sl[sl.length - 1];
  const neckR = 0.075 + ease * 0.4;
  for (const [dy, k] of [
    [0.012, 0.6],
    [0.022, 0.28],
    [0.03, 0.04],
  ] as const) {
    sl.push({t: last.t + dy, c: [0, last.c[1] - 0.01], r: last.r.map((r) => r * k + neckR * (1 - k))});
  }
  return tube(sl, 'y', {folds: (t) => (t < 1.12 ? 0.012 : 0.004)});
};

const sleeve = (body: BodyData, side: 1 | -1, endX: number, ease: number) => {
  const sl: Slice[] = [];
  for (const x of range(0.165, endX, 0.016)) {
    const pts: V2[] = [];
    for (let i = 0; i < body.count; i++) {
      const px = body.pos[i * 3] * side;
      if (Math.abs(px - x) > 0.014) continue;
      const py = body.pos[i * 3 + 1];
      if (py < 1.2) continue;
      if (x < 0.23 && py < 1.3) continue; // don't grab the chest at the shoulder
      pts.push([py, body.pos[i * 3 + 2]]);
    }
    const h = hull(pts, ease);
    if (h) sl.push({t: x * side, c: h.c, r: h.r});
  }
  smoothSlices(sl, 3);
  // elbow folds around |x| ~ 0.45
  return tube(sl, 'x', {folds: (t) => 0.02 * Math.exp(-(((Math.abs(t) - 0.45) / 0.06) ** 2)) + 0.006});
};

const leg = (body: BodyData, side: 1 | -1, fromY: number, toY: number, ease: number) => {
  const sl: Slice[] = [];
  for (const y of range(fromY, toY, 0.02)) {
    const pts: V2[] = [];
    for (let i = 0; i < body.count; i++) {
      const py = body.pos[i * 3 + 1];
      if (Math.abs(py - y) > 0.018) continue;
      const px = body.pos[i * 3];
      if (px * side < 0.004 || Math.abs(px) > 0.3) continue;
      pts.push([px, body.pos[i * 3 + 2]]);
    }
    const h = hull(pts, ease + (y < 0.2 ? 0.01 : 0));
    if (h) sl.push({t: y, c: h.c, r: h.r});
  }
  smoothSlices(sl, 3);
  // never cross the midline (the two legs must not intersect at the crotch)
  for (const x of sl) {
    x.r = x.r.map((r, k) => {
      const ca = Math.cos(-Math.PI + (k / N) * Math.PI * 2) * side;
      if (ca >= 0) return r;
      const maxR = (x.c[0] * side - 0.006) / -ca;
      return Math.max(0.02, Math.min(r, maxR));
    });
  }
  return tube(sl, 'y', {folds: (t) => 0.022 * Math.exp(-(((t - 0.5) / 0.05) ** 2)) + (t < 0.2 ? 0.02 : 0.006)});
};

const pelvis = (body: BodyData, ease: number) => {
  const sl: Slice[] = [];
  for (const y of range(0.875, 1.03, 0.018)) {
    const pts: V2[] = [];
    for (let i = 0; i < body.count; i++) {
      const py = body.pos[i * 3 + 1];
      if (Math.abs(py - y) > 0.016) continue;
      const px = body.pos[i * 3];
      if (Math.abs(px) > 0.24) continue;
      pts.push([px, body.pos[i * 3 + 2]]);
    }
    const h = hull(pts, ease + 0.006, [0, pts.length ? pts.reduce((a, p) => a + p[1], 0) / pts.length : 0]);
    if (h) sl.push({t: y, c: h.c, r: h.r});
  }
  smoothSlices(sl, 2);
  const g = tube(sl, 'y', {folds: () => 0.006});
  // close the bottom (crotch) so nothing shows between the legs
  const b = sl[0];
  const cap = new THREE.CircleGeometry(1, N);
  const cp = cap.attributes.position;
  for (let i = 1; i < cp.count; i++) {
    const a = Math.atan2(cp.getY(i), cp.getX(i));
    const bin = Math.round(((a + Math.PI) / (Math.PI * 2)) * N) % N;
    cp.setXYZ(i, b.c[0] + Math.cos(a) * b.r[bin] * 0.98, b.t, b.c[1] + Math.sin(a) * b.r[bin] * 0.98);
  }
  cp.setXYZ(0, b.c[0], b.t + 0.01, b.c[1]);
  cap.deleteAttribute('normal');
  cap.computeVertexNormals();
  const merged = mergeTube(g, cap);
  return merged;
};

const mergeTube = (a: THREE.BufferGeometry, b: THREE.BufferGeometry) => {
  const pa = a.attributes.position.array as ArrayLike<number>;
  const pb = b.attributes.position.array as ArrayLike<number>;
  const ua = a.attributes.uv.array as ArrayLike<number>;
  const ia = Array.from(a.index!.array);
  const ib = Array.from(b.index!.array).map((i) => i + pa.length / 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([...Array.from(pa), ...Array.from(pb)], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([...Array.from(ua), ...Array.from({length: (pb.length / 3) * 2}, () => 0.5)], 2));
  g.setIndex([...ia, ...ib]);
  g.computeVertexNormals();
  return g;
};

const hoodGeo = () => {
  const g = new THREE.TorusGeometry(0.1, 0.042, 12, 36);
  g.rotateX(Math.PI / 2);
  g.scale(1, 1, 0.95);
  g.translate(0, 1.485, -0.015);
  const back = new THREE.SphereGeometry(0.12, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  back.scale(1.05, 0.75, 0.55);
  back.rotateX(-Math.PI / 2 - 0.5);
  back.translate(0, 1.47, -0.1);
  return [g, back];
};

const collarGeo = () => {
  const g = new THREE.TorusGeometry(0.083, 0.014, 10, 36);
  g.rotateX(Math.PI / 2 - 0.15);
  g.translate(0, 1.5, 0.0);
  return [g];
};

// ------------------------------------------------------------------ skin weights (nearest body vertex)
const skinGeometry = (g: THREE.BufferGeometry, body: BodyData) => {
  const cell = 0.04;
  const grid = new Map<string, number[]>();
  const key = (x: number, y: number, z: number) => `${Math.floor(x / cell)},${Math.floor(y / cell)},${Math.floor(z / cell)}`;
  for (let i = 0; i < body.count; i++) {
    const k = key(body.pos[i * 3], body.pos[i * 3 + 1], body.pos[i * 3 + 2]);
    let a = grid.get(k);
    if (!a) grid.set(k, (a = []));
    a.push(i);
  }
  const P = g.attributes.position;
  const si = new Uint16Array(P.count * 4);
  const sw = new Float32Array(P.count * 4);
  for (let v = 0; v < P.count; v++) {
    const x = P.getX(v);
    const y = P.getY(v);
    const z = P.getZ(v);
    let best = -1;
    let bd = Infinity;
    for (let rad = 1; best < 0 && rad <= 4; rad++) {
      const cx = Math.floor(x / cell);
      const cy = Math.floor(y / cell);
      const cz = Math.floor(z / cell);
      for (let i = -rad; i <= rad; i++)
        for (let j = -rad; j <= rad; j++)
          for (let k = -rad; k <= rad; k++) {
            const list = grid.get(`${cx + i},${cy + j},${cz + k}`);
            if (!list) continue;
            for (const b of list) {
              const d = (body.pos[b * 3] - x) ** 2 + (body.pos[b * 3 + 1] - y) ** 2 + (body.pos[b * 3 + 2] - z) ** 2;
              if (d < bd) {
                bd = d;
                best = b;
              }
            }
          }
    }
    for (let k = 0; k < 4; k++) {
      si[v * 4 + k] = best >= 0 ? body.si[best * 4 + k] : 0;
      sw[v * 4 + k] = best >= 0 ? body.sw[best * 4 + k] : k === 0 ? 1 : 0;
    }
  }
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  return g;
};

// ------------------------------------------------------------------ fabric material
export type Fabric = 'cotton' | 'denim' | 'fleece' | 'twill' | 'poplin';

const fabricMaterial = (color: string, fabric: Fabric, details: number) => {
  const m = new THREE.MeshPhysicalMaterial({
    color,
    roughness: fabric === 'poplin' ? 0.75 : 0.93,
    metalness: 0,
    sheen: 1,
    sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.35),
    sheenRoughness: fabric === 'fleece' ? 0.8 : 0.5,
    side: THREE.DoubleSide,
  });
  const fab = {cotton: 0, denim: 1, fleece: 2, twill: 3, poplin: 4}[fabric];
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uFab = {value: fab};
    shader.uniforms.uDetails = {value: details};
    shader.vertexShader = 'varying vec3 vGp; varying vec2 vGuv;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGp = position; vGuv = uv;');
    shader.fragmentShader =
      `uniform float uFab; uniform float uDetails; varying vec3 vGp; varying vec2 vGuv;
      float gh(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float gn(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
        return mix(mix(mix(gh(i),gh(i+vec3(1,0,0)),f.x),mix(gh(i+vec3(0,1,0)),gh(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(gh(i+vec3(0,0,1)),gh(i+vec3(1,0,1)),f.x),mix(gh(i+vec3(0,1,1)),gh(i+vec3(1,1,1)),f.x),f.y),f.z); }
      ` +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          vec3 p = vGp;
          float tone = 0.94 + gn(p * 800.0) * 0.06 + gn(p * 45.0) * 0.07;
          if (uFab > 0.5 && uFab < 1.5) {
            float tw = sin((p.x * 0.7 + p.y + p.z * 0.3) * 1500.0) * 0.5 + 0.5;
            float fade = smoothstep(0.02, 0.1, p.z) * smoothstep(0.3, 0.75, p.y) * (1.0 - smoothstep(0.85, 0.98, p.y));
            tone = 0.88 + 0.1 * tw + 0.08 * gn(p * 250.0) + 0.25 * fade;
          }
          // hems at both ends of every tube + inside darker
          float hem = smoothstep(0.035, 0.0, min(vGuv.y, 1.0 - vGuv.y));
          tone *= 1.0 - 0.16 * hem;
          if (!gl_FrontFacing) tone *= 0.45;
          // details: 1 = hoodie pocket + strings, 2 = shirt placket + buttons, 3 = jeans side seams
          if (uDetails > 0.5 && uDetails < 1.5) {
            float ax = abs(p.x);
            float pocket = step(0.03, p.z) * step(0.955, p.y) * step(p.y, 1.11) * step(ax, 0.12 - (p.y - 0.955) * 0.25);
            float edge = pocket * (1.0 - step(0.009, min(min(p.y - 0.955, 1.11 - p.y), (0.12 - (p.y - 0.955) * 0.25) - ax)));
            tone *= 1.0 - 0.08 * pocket - 0.28 * edge;
            float strings = step(0.04, p.z) * step(1.28, p.y) * step(p.y, 1.45) * smoothstep(0.005, 0.0, abs(ax - 0.035));
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9), strings);
          }
          if (uDetails > 1.5 && uDetails < 2.5) {
            float plk = step(0.02, p.z) * smoothstep(0.012, 0.0, abs(p.x));
            float btn = plk * step(fract(p.y * 11.0), 0.1) * smoothstep(0.006, 0.0, abs(p.x));
            tone *= 1.0 - 0.06 * plk;
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.82, 0.8, 0.76), btn);
          }
          if (uDetails > 2.5) {
            float seam = smoothstep(0.006, 0.0, abs(abs(p.x) - 0.17 - (0.9 - p.y) * 0.02)) * step(p.y, 0.92) * step(abs(p.z), 0.03);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.75, 0.55, 0.3), seam * 0.5);
          }
          diffuseColor.rgb *= tone;`,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
          {
            float h = gn(vGp * 520.0) * 0.00025 + gn(vGp * 60.0) * 0.0012;
            vec3 dpdx = dFdx(-vViewPosition); vec3 dpdy = dFdy(-vViewPosition);
            vec3 r1 = cross(dpdy, normal); vec3 r2 = cross(normal, dpdx);
            float det = dot(dpdx, r1);
            vec3 grad = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
            normal = normalize(abs(det) * normal - grad);
          }`,
        );
  };
  m.customProgramCacheKey = () => 'fabric';
  return m;
};

// ------------------------------------------------------------------ public API
type Part = {name: string; color: string; fabric: Fabric; details: number; geo: THREE.BufferGeometry};
const geoCache = new Map<string, THREE.BufferGeometry[]>();

/** Build skinned garment meshes for an outfit (geometry cached per style), bound to the body's skeleton. */
export const buildGarments = (bodyMeshes: THREE.SkinnedMesh[], outfit: Outfit): THREE.SkinnedMesh[] => {
  const ref = bodyMeshes.find((m) => /Surface/i.test(m.name)) ?? bodyMeshes[0];
  const t = outfit.top.style;
  const b = outfit.bottom.style;
  const topFabric: Fabric = t === 'hoodie' ? 'fleece' : t === 'shirt' ? 'poplin' : 'cotton';
  const botFabric: Fabric = b === 'jeans' ? 'denim' : b === 'joggers' ? 'fleece' : 'twill';
  const ease = t === 'hoodie' ? 0.026 : t === 'shirt' ? 0.016 : 0.013;
  const bEase = b === 'joggers' ? 0.02 : b === 'jeans' ? 0.012 : 0.015;
  let body: BodyData | null = null;
  const B = () => (body ??= collectBody(bodyMeshes));

  // declarative list of parts: [name, color, fabric, details, geometry factory]
  const specs: [string, string, Fabric, number, () => THREE.BufferGeometry[]][] = [];
  if (t !== 'none') {
    const hem = t === 'hoodie' || t === 'shirt' ? 0.9 : 0.93;
    specs.push(['torso', outfit.top.color, topFabric, t === 'hoodie' ? 1 : t === 'shirt' ? 2 : 0, () => [torso(B(), hem, ease)]]);
    const end = t === 'tshirt' ? 0.37 : t === 'tank' ? 0 : 0.645;
    if (end > 0.2) {
      specs.push(['sleeveL', outfit.top.color, topFabric, 0, () => [sleeve(B(), 1, end, ease * 0.85)]]);
      specs.push(['sleeveR', outfit.top.color, topFabric, 0, () => [sleeve(B(), -1, end, ease * 0.85)]]);
    }
    if (t === 'hoodie') specs.push(['hood', outfit.top.color, topFabric, 0, () => hoodGeo()]);
    if (t === 'shirt') specs.push(['collar', outfit.top.color, topFabric, 0, () => collarGeo()]);
  }
  if (b !== 'none') {
    const from = b === 'shorts' ? 0.52 : 0.1;
    const d = b === 'jeans' ? 3 : 0;
    specs.push(['pelvis', outfit.bottom.color, botFabric, d, () => [pelvis(B(), bEase)]]);
    specs.push(['legL', outfit.bottom.color, botFabric, d, () => [leg(B(), 1, from, 0.95, bEase)]]);
    specs.push(['legR', outfit.bottom.color, botFabric, d, () => [leg(B(), -1, from, 0.95, bEase)]]);
  }
  const parts: Part[] = [];
  for (const [name, color, fabric, details, make] of specs) {
    const key = `${t}|${b}|${name}`;
    let geos = geoCache.get(key);
    if (!geos) {
      geos = make().map((g) => skinGeometry(g, B()));
      geoCache.set(key, geos);
    }
    geos.forEach((geo) => parts.push({name, color, fabric, details, geo}));
  }
  return parts.map((p) => {
    const mesh = new THREE.SkinnedMesh(p.geo, fabricMaterial(p.color, p.fabric, p.details));
    mesh.name = `garment-${p.name}`;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.bind(ref.skeleton, ref.bindMatrix);
    return mesh;
  });
};
