import * as THREE from 'three';

// Clothes for the mannequin, fitted ON the skinned body (they follow every mocap movement for free).
// Regions are computed from the bind (T-)pose position in meters: y up (0 = floor, ~1.8 = head top),
// arms horizontal along ±x, character facing +z. A "fabric layer" is created by inflating the
// vertices along their normal before skinning, then the fragment shader paints fabric (weave, hems,
// seams, pocket, collar, soles) with a subtle bump so light reacts like cloth (+ sheen).

export type TopStyle = 'tshirt' | 'longsleeve' | 'hoodie' | 'shirt' | 'tank' | 'none';
export type BottomStyle = 'jeans' | 'joggers' | 'chinos' | 'shorts' | 'none';

export type Outfit = {
  top: {style: TopStyle; color: string; accent?: string};
  bottom: {style: BottomStyle; color: string};
  shoes?: {color: string; sole?: string};
};

export const OUTFITS = {
  /** everyday: grey hoodie, blue jeans, white sneakers */
  hoodie: {top: {style: 'hoodie', color: '#3b3e47', accent: '#d9d9de'}, bottom: {style: 'jeans', color: '#3a5378'}, shoes: {color: '#ececec', sole: '#ffffff'}},
  /** sport: white tee, black joggers */
  sport: {top: {style: 'tshirt', color: '#e9e9ec'}, bottom: {style: 'joggers', color: '#24252b'}, shoes: {color: '#2a2b31', sole: '#f0f0f0'}},
  /** "made it": white shirt, navy chinos, brown shoes */
  smart: {top: {style: 'shirt', color: '#f3f2ee'}, bottom: {style: 'chinos', color: '#27304a'}, shoes: {color: '#4a3021', sole: '#2a1d16'}},
  /** worker: light blue long sleeve, grey chinos */
  office: {top: {style: 'longsleeve', color: '#a9c1de'}, bottom: {style: 'chinos', color: '#555a66'}, shoes: {color: '#1d1d22', sole: '#111'}},
  summer: {top: {style: 'tshirt', color: '#c94a3c'}, bottom: {style: 'shorts', color: '#c9b48a'}, shoes: {color: '#f2f2f2', sole: '#fff'}},
} satisfies Record<string, Outfit>;
export type OutfitName = keyof typeof OUTFITS;

const TOP_CODE: Record<TopStyle, number> = {tshirt: 0, longsleeve: 1, hoodie: 2, shirt: 3, tank: 4, none: -1};
const BOTTOM_CODE: Record<BottomStyle, number> = {jeans: 0, joggers: 1, chinos: 2, shorts: 3, none: -1};

const col = (c: string) => new THREE.Color(c);

const COMMON = /* glsl */ `
uniform vec3 uTopColor; uniform vec3 uTopAccent; uniform vec3 uBottomColor; uniform vec3 uShoeColor; uniform vec3 uSoleColor;
uniform float uTopStyle; uniform float uBottomStyle; uniform float uHasShoes;
uniform float uTopHem; uniform float uSleeveEnd; uniform float uPantEnd; uniform float uWaist; uniform float uNeck;
varying vec3 vBind;
float sst(float e, float x) { return smoothstep(e - 0.0035, e + 0.0035, x); }
// x: top, y: bottom, z: shoes
vec3 clothRegions(vec3 p) {
  float ax = abs(p.x);
  float top = 0.0;
  if (uTopStyle > -0.5) {
    float torso = sst(uTopHem, p.y) * (1.0 - sst(uNeck, p.y)) * (1.0 - sst(0.215, ax));
    float arm = sst(1.20, p.y) * sst(0.14, ax) * (1.0 - sst(uSleeveEnd, ax));
    top = max(torso, arm);
  }
  float bottom = 0.0;
  if (uBottomStyle > -0.5) bottom = (1.0 - sst(uWaist, p.y)) * sst(uPantEnd, p.y) * (1.0 - sst(0.32, ax)) * (1.0 - sst(1.15, p.y));
  bottom *= 1.0 - top;
  float shoes = uHasShoes * (1.0 - sst(0.105, p.y));
  return vec3(top, bottom, shoes);
}
float hash3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z);
}
`;

/**
 * Body side of an outfit: hides the body where garments cover it (garments are separate skinned meshes,
 * see Garments.ts) — the discard region is inset by 2 cm so no gap shows at openings — and paints shoes.
 */
export const dressMaterial = (mat: THREE.MeshPhysicalMaterial, outfit: Outfit) => {
  const t = outfit.top.style;
  const b = outfit.bottom.style;
  const uniforms = {
    uTopColor: {value: col(outfit.top.color)},
    uTopAccent: {value: col(outfit.top.accent ?? '#ffffff')},
    uBottomColor: {value: col(outfit.bottom.color)},
    uShoeColor: {value: col(outfit.shoes?.color ?? '#ffffff')},
    uSoleColor: {value: col(outfit.shoes?.sole ?? '#ffffff')},
    uTopStyle: {value: TOP_CODE[t]},
    uBottomStyle: {value: BOTTOM_CODE[b]},
    uHasShoes: {value: outfit.shoes ? 1 : 0},
    uTopHem: {value: (t === 'hoodie' || t === 'shirt' ? 0.9 : 0.93) + 0.025},
    uSleeveEnd: {value: (t === 'tshirt' ? 0.37 : t === 'tank' ? 0.14 : 0.645) - 0.025},
    uPantEnd: {value: (b === 'shorts' ? 0.52 : 0.1) + 0.025},
    uWaist: {value: 1.0},
    uNeck: {value: 1.485},
  };
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = COMMON + shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      vBind = position;
      vec3 rg = clothRegions(position);
      transformed += normalize(normal) * rg.z * 0.012;`,
    );
    shader.fragmentShader = COMMON + shader.fragmentShader
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
        vec3 rgc = clothRegions(vBind);
        if (max(rgc.x, rgc.y) > 0.5) discard;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 rg = clothRegions(vBind);
        vec3 p = vBind;
        float ax = abs(p.x);
        vec3 shoeC = uShoeColor * (0.95 + vnoise(p * 400.0) * 0.08);
        float sole = 1.0 - smoothstep(0.022, 0.03, p.y);
        shoeC = mix(shoeC, uSoleColor, sole);
        float laces = step(0.06, p.y) * step(0.04, p.z) * step(fract(p.y * 90.0), 0.35) * smoothstep(0.02, 0.0, abs(ax - 0.1));
        shoeC *= 1.0 - 0.25 * laces;
        diffuseColor.rgb = mix(diffuseColor.rgb, shoeC, rg.z);`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.5, rg.z);`,
      )
      .replace(
        '#include <metalnessmap_fragment>',
        `#include <metalnessmap_fragment>
        metalnessFactor *= 1.0 - rg.z;`,
      )
      .replace(
        '#include <lights_physical_fragment>',
        `#include <lights_physical_fragment>
        material.clearcoat *= 1.0 - rg.z;`,
      );
  };
  mat.customProgramCacheKey = () => 'outfit-body';
  mat.needsUpdate = true;
  return mat;
};
