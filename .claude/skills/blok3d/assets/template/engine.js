// Toon 3D style — scene kit (v2: painted look). Spec: toon3d-style/STYLE.md
// Everything visible is a function of t (seconds): no clock, no rAF loop, no unseeded random.
// Works standalone (render.mjs calls window.renderAt) and in HyperFrames (hf-seek listener).
//
// Look pipeline (world.render(t)): normal pass → colour pass (+ depth) → one composite shader that draws
// hand-inked lines (depth + normal edges, wobbly width, "boiling" 8×/s), screen-space crease shading,
// grade (exposure, contrast, saturation, cool shadows / warm highlights), vignette and film grain.
import * as THREE from './lib/three.module.js';
import { GLTFLoader } from './lib/addons/loaders/GLTFLoader.js';

export { THREE };
export const W = 1080, H = 1920;
export const CAP_BOTTOM = 1480, WM_Y = 1530;          // same as the house style (hawreirei-style/STYLE.md §3)
export const SHIFT = 0.1;                              // lens shift: look point lands at 40 % of frame height

export const PAL = {
  paper: '#F1E9D6', ink: '#2B2219', red: '#C8463A', brass: '#D9B158', yellow: '#F2B632', amber: '#E39B2D',
  blue: '#2D5F8A', green: '#5E9A5A', cream: '#F5E9C4', wood: '#8A6A4A', skin: '#E2B596', skinShade: '#C49276',
  hair: '#1C1A1A', jacket: '#1D1C21', gold: '#D8A93A', trousers: '#232022', songket: '#6E6E72', slate: '#2F3B35', chalk: '#F4F1E6',
};

// Each place in a film has its own light and colour ("mood"); pick one per shot with setMood.
export const MOODS = {
  paper: { bg: '#CDBF9F', fog: ['#CDBF9F', 12, 34], hemi: ['#FFF1D6', '#6E5C48', 0.55], key: ['#FFE2B8', 2.6, [5, 9, 6]], fill: ['#8FB0D6', 0.55, [-6, 4, -3]],
    grade: { exposure: 0.95, contrast: 1.1, sat: 1.12, shadow: [0.9, 0.96, 1.08], high: [1.05, 1.0, 0.93] } },
  study: { bg: '#2E2620', fog: ['#2E2620', 9, 22], hemi: ['#FFE9C8', '#3E3226', 0.7], key: ['#FFE2C0', 3.0, [4, 6, 5]], fill: ['#7FA6D6', 0.7, [-5, 3, -2]],
    grade: { exposure: 1.6, contrast: 1.08, sat: 0.82, shadow: [0.88, 0.97, 1.1], high: [1.02, 1.0, 0.97] } },
  storehouse: { bg: '#1E1715', fog: ['#221A17', 8, 20], hemi: ['#FFE0C0', '#2E2420', 0.6], key: ['#FFE0BE', 2.5, [3, 7, 5]], fill: ['#6F8FC4', 1.1, [-5, 3, -1]],
    grade: { exposure: 1.55, contrast: 1.1, sat: 0.78, shadow: [0.86, 0.96, 1.14], high: [1.02, 1.0, 0.97] } },
};

// ---------- math ----------
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, u) => a + (b - a) * u;
export const ramp = (t, a, b) => clamp((t - a) / (b - a));
export const ease = {
  inOut: u => (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
  out: u => 1 - Math.pow(1 - u, 4),            // power4.out: arrivals
  in: u => u * u * u,                          // power3.in: exits
};
// closed-form spring 0→1 (damping ratio z, natural freq w rad/s); position may overshoot, keep it off opacity
export function spring(t, z = 0.6, w = 14) {
  if (t <= 0) return 0;
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
}
export function mulberry32(a) {
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
// keyframed numbers/arrays: keys = [{t, v, cut?}], eased in-out between keys; cut:true jumps.
export function track(keys, t, e = ease.inOut) {
  if (t <= keys[0].t) return keys[0].v;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t < b.t) {
      if (b.cut) return a.v;
      const u = e(ramp(t, a.t, b.t));
      return Array.isArray(a.v) ? a.v.map((x, k) => lerp(x, b.v[k], u)) : lerp(a.v, b.v, u);
    }
  }
  return keys[keys.length - 1].v;
}

// ---------- materials ----------
// soft ramp (no hard bands): a gentle terminator with a lifted floor, like painted shading
const gradTex = (() => {
  const n = 32, d = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const x = i / (n - 1), s = x < .5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x); d[i] = Math.round(255 * (0.3 + 0.7 * Math.pow(s, 0.85))); }
  const tx = new THREE.DataTexture(d, n, 1, THREE.RedFormat);
  tx.minFilter = tx.magFilter = THREE.LinearFilter; tx.needsUpdate = true; return tx;
})();
// painted surface: world-space mottling + speckles (grain), stretched streaks (wood), coarse blotches (plaster)
const NOISE_GLSL = `
varying vec3 vWP;
float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(mix(h3(i), h3(i+vec3(1,0,0)), f.x), mix(h3(i+vec3(0,1,0)), h3(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i+vec3(0,0,1)), h3(i+vec3(1,0,1)), f.x), mix(h3(i+vec3(0,1,1)), h3(i+vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ return 0.55*n3(p) + 0.3*n3(p*2.07) + 0.15*n3(p*4.3); }`;
const SURF = {
  grain: 'float m = fbm(vWP*3.1); diffuseColor.rgb *= 0.86 + 0.24*m; diffuseColor.rgb *= 1.0 - 0.22*step(0.985, h3(floor(vWP*90.)));',
  wood: 'float m = fbm(vec3(vWP.x*1.2, vWP.y*26., vWP.z*26.)) * 0.6 + fbm(vec3(vWP.z*1.2, vWP.y*26., vWP.x*26.)) * 0.4; diffuseColor.rgb *= 0.74 + 0.4*m;',
  plaster: 'float m = fbm(vWP*1.3) * 0.7 + fbm(vWP*9.) * 0.3; diffuseColor.rgb *= 0.8 + 0.3*m; diffuseColor.rgb *= 1.0 - 0.15*step(0.97, h3(floor(vWP*60.)));',
  skin: 'float m = fbm(vWP*14.); diffuseColor.rgb *= 0.95 + 0.08*m;',
};
const matCache = new Map();
// sheen: grazing-angle light on cloth, so folds read even on a black jacket (ink lines vanish on black)
export function toon(color, opts = {}) {
  const { surf = 'grain', sheen = 0, ...rest } = opts;
  const key = rest.map ? null : color + surf + sheen + JSON.stringify(rest);
  if (key && matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshToonMaterial({ color: new THREE.Color(color), gradientMap: gradTex, ...rest });
  const useSurf = surf && SURF[surf];
  if (useSurf || sheen) {
    m.onBeforeCompile = s => {
      if (useSurf) {
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + NOISE_GLSL)
          .replace('#include <color_fragment>', '#include <color_fragment>\n' + SURF[surf]);
      }
      if (sheen) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>',
        `outgoingLight += vec3(${sheen.toFixed(3)}) * pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.2) * (0.35 + 0.65 * clamp(dot(normal, vec3(0.3, 0.6, 0.75)), 0.0, 1.0));\n#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'surf-' + (useSurf ? surf : '') + '-sheen-' + sheen;
  }
  if (key) matCache.set(key, m);
  return m;
}
export function mesh(geo, color, { shadow = true, mat, surf } = {}) {
  const m = new THREE.Mesh(geo, mat || toon(color, surf !== undefined ? { surf } : {}));
  m.castShadow = shadow; m.receiveShadow = true;
  return m;
}
export const box = (w, h, d, color, o) => mesh(new THREE.BoxGeometry(w, h, d), color, o);
export const cyl = (rt, rb, h, color, o, seg = 18) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), color, o);
export const ball = (r, color, o, seg = 20) => mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg * 0.7 | 0)), color, o);
export function at(parent, obj, x = 0, y = 0, z = 0, ry = 0) { obj.position.set(x, y, z); obj.rotation.y = ry; parent.add(obj); return obj; }

// ---------- composite (ink lines, crease shade, grade, grain) ----------
const COMP_FS = `
precision highp float;
uniform sampler2D tColor, tNormal, tDepth; uniform vec2 res; uniform float near, far, time;
uniform vec3 ink; uniform float inkA, boilOn; uniform float lineW, wob, aoAmt, aoR, grain, vig, exposure, contrast, sat, vib, bloom, bloomR; uniform vec3 shTint, hiTint;
varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float lin(vec2 uv){ float z = texture2D(tDepth, uv).x * 2. - 1.; return 2. * near * far / (far + near - z * (far - near)); }
vec3 nrm(vec2 uv){ return texture2D(tNormal, uv).xyz * 2. - 1.; }
vec3 toSRGB(vec3 c){ c = max(c, 0.); return mix(c * 12.92, 1.055 * pow(c, vec3(1./2.4)) - .055, step(.0031308, c)); }
void main(){
  vec2 px = 1. / res;
  float boil = floor(time * 8.) * boilOn;
  vec2 q = vUv * vec2(9., 16.) * 1.6;
  vec2 uv = vUv + (vec2(vn(q + boil*1.73), vn(q + 7.1 + boil*1.31)) - .5) * wob * px;
  float w = lineW * (0.55 + 0.9 * vn(vUv * vec2(6., 10.7) + 3.3 + boil * .37));
  float dc = lin(uv);
  float dl = lin(uv - vec2(w, 0.)*px), dr = lin(uv + vec2(w, 0.)*px), du = lin(uv + vec2(0., w)*px), dd = lin(uv - vec2(0., w)*px);
  float lap = abs(dl + dr - 2.*dc) + abs(du + dd - 2.*dc);
  float eD = smoothstep(0.018, 0.05, lap / max(dc, 0.1));
  vec3 nc = nrm(uv);
  float nd = max(max(1. - dot(nc, nrm(uv - vec2(w,0.)*px)), 1. - dot(nc, nrm(uv + vec2(w,0.)*px))),
                 max(1. - dot(nc, nrm(uv + vec2(0.,w)*px)), 1. - dot(nc, nrm(uv - vec2(0.,w)*px))));
  float eN = smoothstep(0.32, 0.6, nd);
  float edge = max(eD, eN) * (1. - smoothstep(far * .16, far * .3, dc));
  // crease / contact shade: neighbours nearer than this pixel darken it
  float occ = 0.; float rot = h(vUv * res) * 6.283;
  for (int i = 0; i < 10; i++) {
    float a = rot + float(i) * 2.399, r = aoR * (0.25 + 0.75 * fract(float(i) * .618 + .13));
    float diff = dc - lin(vUv + vec2(cos(a), sin(a)) * r * px);
    occ += smoothstep(0.015, 0.2, diff) * (1. - smoothstep(0.5, 1.4, diff));
  }
  occ /= 10.;
  vec3 col = texture2D(tColor, vUv).rgb * exposure * (1. - aoAmt * occ);
  // soft bloom: bright neighbours spill a little light (lamps, lit windows, glowing cake corner, sky)
  if (bloom > 0.) {
    vec3 gsum = vec3(0.); float rr = h(vUv * res + 3.1) * 6.283;
    for (int i = 0; i < 12; i++) {
      float a = rr + float(i) * 2.399, r = bloomR * (0.2 + 0.8 * fract(float(i) * .618 + .31));
      vec3 c = texture2D(tColor, vUv + vec2(cos(a), sin(a)) * r * px).rgb * exposure;
      gsum += max(c - 0.72, 0.);
    }
    col += gsum / 12. * bloom;
  }
  float l = dot(col, vec3(.2126, .7152, .0722));
  col *= mix(shTint, hiTint, smoothstep(0.05, 0.6, l));
  col = mix(vec3(l), col, sat);
  // vibrance: lift the muted colours more than the already-saturated ones (skin stays natural)
  float mx = max(col.r, max(col.g, col.b)), mn = min(col.r, min(col.g, col.b));
  float cs = (mx - mn) / max(mx, 1e-4);
  col = mix(vec3(l), col, 1. + vib * (1. - cs) * (1. - cs));
  vec3 s = toSRGB(col);
  // gentle S-curve around mid grey instead of a straight contrast line
  s = clamp(s, 0., 1.);
  vec3 sc = s * s * (3. - 2. * s);
  s = mix(s, sc, clamp((contrast - 1.) * 2.2, 0., 1.)) + (s - .5) * max(contrast - 1., 0.) * 0.25;
  s = mix(s, ink, clamp(edge, 0., 1.) * inkA);
  vec2 v = (vUv - vec2(.5, .45)) * vec2(1., .62);
  s *= 1. - vig * smoothstep(.22, .62, length(v));
  s += (h(vUv * res + fract(time * 24.) * 97.) - .5) * grain;
  gl_FragColor = vec4(clamp(s, 0., 1.), 1.);
}`;

// FXAA (after Lottes, the 'lite' variant): blend along the local edge direction
const FXAA_FS = `
precision highp float; uniform sampler2D tIn; uniform vec2 res; varying vec2 vUv;
float lu(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
void main(){
  vec2 px = 1. / res;
  vec3 cM = texture2D(tIn, vUv).rgb;
  float lM = lu(cM), lNW = lu(texture2D(tIn, vUv + vec2(-1., 1.) * px).rgb), lNE = lu(texture2D(tIn, vUv + vec2(1., 1.) * px).rgb),
        lSW = lu(texture2D(tIn, vUv + vec2(-1., -1.) * px).rgb), lSE = lu(texture2D(tIn, vUv + vec2(1., -1.) * px).rgb);
  float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE))), lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
  if (lMax - lMin < max(0.04, lMax * 0.1)) { gl_FragColor = vec4(cM, 1.); return; }
  vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), ((lNW + lSW) - (lNE + lSE)));
  float red = max((lNW + lNE + lSW + lSE) * 0.03125, 1. / 128.);
  dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + red), -8., 8.) * px;
  vec3 a = 0.5 * (texture2D(tIn, vUv - dir / 6.).rgb + texture2D(tIn, vUv + dir / 6.).rgb);
  vec3 b = a * 0.5 + 0.25 * (texture2D(tIn, vUv - dir * 0.5).rgb + texture2D(tIn, vUv + dir * 0.5).rgb);
  float lb = lu(b);
  gl_FragColor = vec4((lb < lMin || lb > lMax) ? a : b, 1.);
}`;

// ---------- world ----------
export function makeWorld(canvas, { mood = 'paper' } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#000', 10, 30);
  const hemi = new THREE.HemisphereLight(); scene.add(hemi);
  const sun = new THREE.DirectionalLight();
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 30 });
  scene.add(sun); scene.add(sun.target);
  const fill = new THREE.DirectionalLight(); scene.add(fill); scene.add(fill.target);
  const rim = new THREE.DirectionalLight(); scene.add(rim); scene.add(rim.target);   // back light: separates figures from the set
  const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 60);

  const mk = () => new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
  const rtC = mk(), rtN = mk();
  rtC.depthTexture = new THREE.DepthTexture(W, H); rtC.depthTexture.type = THREE.UnsignedIntType;
  const normalMat = new THREE.MeshNormalMaterial();
  const comp = new THREE.ShaderMaterial({
    uniforms: {
      tColor: { value: rtC.texture }, tNormal: { value: rtN.texture }, tDepth: { value: rtC.depthTexture },
      res: { value: new THREE.Vector2(W, H) }, near: { value: camera.near }, far: { value: camera.far }, time: { value: 0 },
      ink: { value: new THREE.Color('#241A14') }, inkA: { value: 0.9 }, boilOn: { value: 1 }, lineW: { value: 2.4 }, wob: { value: 1.6 }, aoAmt: { value: 0.55 }, aoR: { value: 34 },
      grain: { value: 0.05 }, vig: { value: 0.42 }, exposure: { value: 1 }, contrast: { value: 1.1 }, sat: { value: 1.1 }, vib: { value: 0.3 }, bloom: { value: 0 }, bloomR: { value: 22 },
      shTint: { value: new THREE.Vector3(1, 1, 1) }, hiTint: { value: new THREE.Vector3(1, 1, 1) },
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: COMP_FS, depthTest: false, depthWrite: false,
  });
  const quadScene = new THREE.Scene(), quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  quadScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), comp));
  // FXAA on the graded image: no crawling stair-steps on moving edges
  const rtF = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const fxaa = new THREE.ShaderMaterial({
    uniforms: { tIn: { value: rtF.texture }, res: { value: new THREE.Vector2(W, H) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: FXAA_FS, depthTest: false, depthWrite: false,
  });
  const fxScene = new THREE.Scene(); fxScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), fxaa));
  const normalBg = new THREE.Color(0.5, 0.5, 1.0);
  const world = { renderer, scene, camera, sun, fill, rim, hemi, comp, noNormal: [] };
  world.render = t => {
    comp.uniforms.time.value = t;
    const bg = scene.background, fog = scene.fog;
    const was = world.noNormal.map(o => o.visible);
    for (const o of world.noNormal) o.visible = false;
    scene.overrideMaterial = normalMat; scene.background = normalBg; scene.fog = null;
    renderer.setRenderTarget(rtN); renderer.render(scene, camera);
    scene.overrideMaterial = null; scene.background = bg; scene.fog = fog;
    world.noNormal.forEach((o, i) => (o.visible = was[i]));
    renderer.shadowMap.needsUpdate = true;
    renderer.setRenderTarget(rtC); renderer.render(scene, camera);
    renderer.setRenderTarget(rtF); renderer.render(quadScene, quadCam);
    renderer.setRenderTarget(null); renderer.render(fxScene, quadCam);
  };
  setMood(world, mood);
  return world;
}
export function setMood(world, name) {
  const m = MOODS[name], { scene, hemi, sun, fill, comp } = world;
  if (world.mood === name) return; world.mood = name;
  scene.background = new THREE.Color(m.bg); scene.fog.color.set(m.fog[0]); scene.fog.near = m.fog[1]; scene.fog.far = m.fog[2];
  hemi.color.set(m.hemi[0]); hemi.groundColor.set(m.hemi[1]); hemi.intensity = m.hemi[2];
  sun.color.set(m.key[0]); sun.intensity = m.key[1]; world.keyDir = m.key[2];
  fill.color.set(m.fill[0]); fill.intensity = m.fill[1]; world.fillDir = m.fill[2];
  const g = m.grade, u = comp.uniforms;
  u.exposure.value = g.exposure; u.contrast.value = g.contrast; u.sat.value = g.sat; u.vib.value = g.vib ?? 0.3; u.bloom.value = g.bloom ?? 0.35;
  const rm = m.rim || ['#FFFFFF', 0.6]; world.rim.color.set(rm[0]); world.rim.intensity = rm[1];
  u.shTint.value.set(...g.shadow); u.hiTint.value.set(...g.high);
}
// camera from keys: pos, look, fov; lights and the shadow box follow the look point
// sway: a slow hand-held drift (units) so no shot is ever dead still
const sine = u => 0.5 - 0.5 * Math.cos(Math.PI * u);   // camera moves: gentler than cubic, no lurch
export function setCamera(world, t, keys, { sway = 0.012 } = {}) {
  const pos = track(keys.map(k => ({ t: k.t, v: k.pos, cut: k.cut })), t, sine).slice();
  pos[0] += sway * (Math.sin(t * 0.9) + 0.5 * Math.sin(t * 2.3 + 1)); pos[1] += sway * 0.6 * Math.sin(t * 1.3 + 2);
  const look = track(keys.map(k => ({ t: k.t, v: k.look, cut: k.cut })), t, sine);
  const fov = track(keys.map(k => ({ t: k.t, v: k.fov ?? 42, cut: k.cut })), t, sine);
  const c = world.camera; c.position.set(...pos); c.fov = fov; c.lookAt(...look);
  // Dutch angle (radians, + = clockwise on screen). in-this-town: only in act 5, the crisis
  const roll = track(keys.map(k => ({ t: k.t, v: k.roll ?? 0, cut: k.cut })), t, sine); if (roll) c.rotateZ(-roll);
  c.setViewOffset(W, H, 0, H * SHIFT, W, H); c.updateProjectionMatrix();
  const [kx, ky, kz] = world.keyDir, [fx, fy, fz] = world.fillDir;
  world.sun.target.position.set(look[0], 0, look[2]); world.sun.position.set(look[0] + kx, ky, look[2] + kz);
  world.fill.target.position.set(look[0], 0, look[2]); world.fill.position.set(look[0] + fx, fy, look[2] + fz);
  const bx = look[0] - pos[0], bz = look[2] - pos[2], bl = Math.hypot(bx, bz) || 1;
  world.rim.target.position.set(look[0], look[1] * 0.6, look[2]); world.rim.position.set(look[0] + bx / bl * 4, look[1] + 3.2, look[2] + bz / bl * 4);
}

// grid-paper floor: the connecting world (cells of 0.32 units)
export const CELL = 0.32;
export function paperFloor(size = 80) {
  const px = 1024, cells = 16, c = document.createElement('canvas'); c.width = c.height = px;
  const g = c.getContext('2d'), rnd = mulberry32(7);
  g.fillStyle = PAL.paper; g.fillRect(0, 0, px, px);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(90,70,40,${rnd() * 0.06})`; g.fillRect(rnd() * px, rnd() * px, 2, 2); }
  const s = px / cells;
  for (let k = 0; k <= cells; k++) {
    const major = k % 4 === 0; g.strokeStyle = major ? 'rgba(70,110,140,.42)' : 'rgba(70,110,140,.2)'; g.lineWidth = major ? 3 : 2;
    g.beginPath(); g.moveTo(k * s, 0); g.lineTo(k * s, px); g.stroke(); g.beginPath(); g.moveTo(0, k * s); g.lineTo(px, k * s); g.stroke();
  }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  tx.repeat.set(size / (cells * CELL), size / (cells * CELL)); tx.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), toon('#FFFFFF', { map: tx, surf: 'plaster' }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
}
// dust in the air: drifting specks lit by the key light (not in the normal/line pass)
export function dust(world, centre, { n = 260, size = [3, 2.4, 3], seed = 5 } = {}) {
  const rnd = mulberry32(seed), base = [], pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) base.push([(rnd() - .5) * size[0], rnd() * size[1], (rnd() - .5) * size[2], rnd() * 6.28, 0.3 + rnd()]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
  const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,245,220,1)'); gr.addColorStop(1, 'rgba(255,245,220,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.022, map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.55, depthWrite: false, sizeAttenuation: true }));
  pts.position.copy(centre); world.scene.add(pts); world.noNormal.push(pts);
  pts.userData.update = t => {
    for (let i = 0; i < n; i++) {
      const [x, y, z, ph, sp] = base[i];
      pos[i * 3] = x + Math.sin(t * 0.35 * sp + ph) * 0.12; pos[i * 3 + 1] = (y + t * 0.04 * sp) % size[1]; pos[i * 3 + 2] = z + Math.cos(t * 0.3 * sp + ph) * 0.1;
    }
    geo.attributes.position.needsUpdate = true;
  };
  return pts;
}

// ---------- text on boards ----------
export async function fontsReady() {
  await Promise.all(['400 100px Lilita', '800 100px Montserrat'].map(f => document.fonts.load(f)));
}
// segs: [{text, color}] drawn centred, house rule: coloured digits get an ink edge.
// chalk: true draws on a slate look (rough strokes, no ink edge); bg: null for a transparent texture
export function textTexture(segs, { w = 512, h = 256, bg = PAL.cream, size = 150, font = 'Lilita', border = PAL.ink, chalk = false, seed = 1 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), rnd = mulberry32(seed);
  if (bg) {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < w * h / 60; i++) { g.fillStyle = chalk ? `rgba(255,255,255,${rnd() * 0.05})` : `rgba(80,60,30,${rnd() * 0.06})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
    if (chalk) for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,255,255,0.035)'; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 60 + rnd() * 120, 20 + rnd() * 40, rnd() * 3, 0, 7); g.fill(); }
  }
  if (border) { g.strokeStyle = border; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); }
  const fnt = () => `${font === 'Lilita' ? 400 : 800} ${size}px ${font}`;
  g.font = fnt(); g.textBaseline = 'middle'; g.lineJoin = 'round'; g.textAlign = 'left';
  let total = segs.reduce((s, x) => s + g.measureText(x.text).width, 0);
  if (total > w * 0.82) { size = Math.floor(size * w * 0.82 / total); g.font = fnt(); total = segs.reduce((s, x) => s + g.measureText(x.text).width, 0); }
  let x = (w - total) / 2;
  for (const s of segs) {
    const tw = g.measureText(s.text).width;
    if (chalk) {
      const tc = document.createElement('canvas'); tc.width = w; tc.height = h; const tg = tc.getContext('2d');
      tg.font = g.font; tg.textBaseline = 'middle'; tg.fillStyle = s.color; tg.fillText(s.text, x, h / 2 + size * 0.06);
      tg.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < tw * size / 25; i++) { tg.fillStyle = `rgba(0,0,0,${0.35 + rnd() * 0.5})`; tg.fillRect(x + rnd() * tw, h / 2 - size / 2 + rnd() * size, 2 + rnd() * 3, 1 + rnd() * 2); }
      g.globalAlpha = 0.9; g.drawImage(tc, 0, 0); g.globalAlpha = 1;
    } else {
      if (s.color !== PAL.ink) { g.strokeStyle = PAL.ink; g.lineWidth = size * 0.12; g.strokeText(s.text, x, h / 2 + size * 0.06); }
      g.fillStyle = s.color; g.fillText(s.text, x, h / 2 + size * 0.06);
    }
    x += tw;
  }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}
// a flat face showing a texture, lit like the rest (so it darkens in shadow)
export function face(tx, w, h, { transparent = false } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon('#FFFFFF', { map: tx, transparent, surf: '' }));
  m.receiveShadow = true; return m;
}
// signpost: wooden post + board facing +z; group origin at the post foot
export function signpost(segs, { bw = 0.9, bh = 0.45, post = 1.0, texW = 512, size, slate = false } = {}) {
  const grp = new THREE.Group();
  const p = cyl(0.035, 0.045, post, PAL.wood, { surf: 'wood' }, 10); p.position.y = post / 2; grp.add(p);
  const board = box(bw, bh, 0.06, slate ? '#5A4430' : PAL.wood, { surf: 'wood' }); board.position.y = post + bh / 2 - 0.05; grp.add(board);
  const th = Math.round(texW * bh / bw);
  const tx = slate ? textTexture(segs, { w: texW, h: th, bg: PAL.slate, border: null, chalk: true, size: size ?? Math.round(th * 0.6) })
    : textTexture(segs, { w: texW, h: th, size: size ?? Math.round(th * 0.62) });
  const f = face(tx, bw - 0.05, bh - 0.05); f.position.set(0, post + bh / 2 - 0.05, 0.032); grp.add(f);
  grp.userData.board = board; return grp;
}
// a standing card (number card on a little foot), origin at its base
export function card(segs, { w = 0.24, h = 0.3, texW = 256 } = {}) {
  const grp = new THREE.Group();
  const b = box(w, h, 0.025, PAL.cream, { surf: 'grain' }); b.position.y = h / 2 + 0.02; b.rotation.x = -0.12; grp.add(b);
  const f = face(textTexture(segs, { w: texW, h: Math.round(texW * h / w), size: Math.round(texW * 0.78) }), w - 0.02, h - 0.02);
  f.position.set(0, 0, 0.014); b.add(f);
  const foot = box(w * 0.7, 0.03, 0.12, PAL.wood, { surf: 'wood' }); foot.position.set(0, 0.015, -0.03); grp.add(foot);
  return grp;
}
// pop a group in (spring scale from its origin) and optionally sink it out
export function pop(grp, t, tIn, tOut = Infinity) {
  let s = spring(t - tIn, 0.55, 13);
  if (t >= tOut) s *= 1 - ease.in(ramp(t, tOut, tOut + 0.25));
  grp.visible = s > 0.002; grp.scale.setScalar(Math.max(s, 0.0001));
}

// ---------- figures: the host (Hawreirei, refs/ref_sticker.png) and extras ----------
function songketTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = PAL.songket; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = '#B9B9BD'; g.lineWidth = 3;
  for (let x = 0; x < 256; x += 32) for (let y = 16; y < 128; y += 32) { g.beginPath(); g.moveTo(x + 16, y - 12); g.lineTo(x + 28, y); g.lineTo(x + 16, y + 12); g.lineTo(x + 4, y); g.closePath(); g.stroke(); }
  g.fillStyle = '#3A3A3E'; g.fillRect(0, 0, 256, 10); g.fillRect(0, 118, 256, 10);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(3, 1); return tx;
}
// no options = the host. Extras: { jacket, shirt, apron, trousers, skin, hair, bald, glasses, sarong, beskap, hat, scale }
export function makeFigure(o = {}) {
  const c = { jacket: PAL.jacket, trousers: PAL.trousers, skin: PAL.skin, hair: PAL.hair, glasses: true, sarong: true, beskap: true, ...o };
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const add = (p, m, x, y, z) => { m.position.set(x, y, z); p.add(m); return m; };
  const S = { surf: 'grain' }, SK = { surf: 'skin' }, NS = { shadow: false, surf: '' };
  const legs = {};                                            // legs on hip pivots (for walking)
  for (const [side, sx] of [['L', 1], ['R', -1]]) {
    const hip = new THREE.Group(); hip.position.set(sx * 0.1, 0.56, 0); body.add(hip);
    add(hip, cyl(0.075, 0.068, 0.5, c.trousers, S, 14), 0, -0.25, 0);
    add(hip, box(0.15, 0.08, 0.26, '#1A1614', S), 0, -0.52, 0.04);
    legs[side] = hip;
  }
  if (c.sarong) add(body, mesh(new THREE.CylinderGeometry(0.235, 0.265, 0.3, 28, 1), '#FFF', { mat: toon('#FFFFFF', { map: songketTexture(), surf: 'grain' }) }), 0, 0.64, 0);
  add(body, cyl(0.225, 0.24, 0.5, c.jacket, S, 28), 0, 0.99, 0);
  if (c.apron) { const ap = add(body, box(0.34, 0.62, 0.02, c.apron, S), 0, 0.82, 0.235); ap.rotation.x = 0.04; }
  const sh = add(body, mesh(new THREE.SphereGeometry(0.23, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), c.jacket, S), 0, 1.23, 0); sh.scale.set(1.15, 0.45, 0.9);
  add(body, cyl(0.085, 0.095, 0.07, c.beskap ? c.jacket : (c.shirt || c.jacket), S, 18), 0, 1.31, 0);
  if (c.beskap) {
    for (const y of [1.15, 1.03, 0.91, 0.79]) add(body, ball(0.016, PAL.gold, NS, 10), -0.075, y, 0.232);
    const br = add(body, ball(0.03, PAL.gold, NS, 12), 0.1, 1.11, 0.226); br.scale.z = 0.5;
    for (const dx of [-0.018, 0.018]) { add(body, cyl(0.004, 0.004, 0.07, PAL.gold, NS, 6), 0.1 + dx, 1.06, 0.228); add(body, ball(0.009, PAL.gold, NS, 8), 0.1 + dx, 1.02, 0.228); }
  }
  // arms: shoulder → upper (0.3) → elbow → fore (0.26) → mitten hand (+ thumb); hand group carries props
  const arms = {};
  for (const [side, sx] of [['L', 1], ['R', -1]]) {
    const Sh = new THREE.Group(); Sh.position.set(sx * 0.28, 1.21, 0); body.add(Sh);
    add(Sh, cyl(0.07, 0.062, 0.32, c.jacket, S, 14), 0, -0.15, 0);
    const E = new THREE.Group(); E.position.y = -0.3; Sh.add(E);
    add(E, cyl(0.061, 0.054, 0.26, c.jacket, S, 14), 0, -0.13, 0);
    add(E, cyl(0.058, 0.058, 0.03, c.beskap ? PAL.gold : c.jacket, S, 14), 0, -0.25, 0);
    const Hn = new THREE.Group(); Hn.position.y = -0.3; E.add(Hn);
    const palm = add(Hn, ball(0.062, c.skin, SK, 16), 0, 0, 0.005); palm.scale.set(0.85, 1.15, 0.7);
    add(Hn, ball(0.026, c.skin, SK, 10), sx * -0.05, 0.02, 0.03);
    arms[side] = { S: Sh, E, hand: Hn, sx };
  }
  // head (≈ 1/5.5 of the height: a caricature, not a chibi)
  const N = new THREE.Group(); N.position.y = 1.33; body.add(N);
  add(N, cyl(0.065, 0.07, 0.1, PAL.skinShade, SK, 14), 0, 0.03, 0);
  const head = add(N, ball(0.255, c.skin, SK, 40), 0, 0.3, 0.01); head.scale.set(0.98, 1.06, 0.96);
  const jaw = add(N, ball(0.2, c.skin, SK, 28), 0, 0.2, 0.05); jaw.scale.set(1.05, 0.8, 0.95);
  for (const sx of [-1, 1]) { const e = add(N, ball(0.05, c.skin, SK, 12), sx * 0.25, 0.29, 0); e.scale.set(0.6, 1, 0.9); }
  if (!c.bald) {
    const hair = add(N, mesh(new THREE.SphereGeometry(0.27, 40, 20, 0, Math.PI * 2, 0, 1.2), c.hair, S), 0, 0.33, -0.015); hair.rotation.x = -0.3;
    const side = add(N, mesh(new THREE.SphereGeometry(0.19, 24, 12, 0, Math.PI, 0, Math.PI / 2), c.hair, S), 0.04, 0.47, 0.08); side.rotation.set(-0.95, 0, -0.3); side.scale.set(1.25, 0.5, 1);
  } else { const ring = add(N, mesh(new THREE.TorusGeometry(0.235, 0.045, 10, 30, Math.PI * 1.2), c.hair, S), 0, 0.29, -0.02); ring.rotation.set(Math.PI / 2, 0, -0.1 * Math.PI); }
  const eyes = [];
  for (const sx of [-1, 1]) {
    const wht = add(N, ball(0.04, '#F6F0E6', NS, 14), sx * 0.09, 0.32, 0.215); wht.scale.set(1, 1.1, 0.5);
    const e = add(N, ball(0.024, '#2A1C14', NS, 12), sx * 0.088, 0.318, 0.232); eyes.push(e, wht);
    if (c.glasses) { const rim = add(N, mesh(new THREE.TorusGeometry(0.066, 0.01, 8, 28), '#3B342F', NS), sx * 0.094, 0.322, 0.245); rim.scale.y = 0.82; }
    const brow = add(N, box(0.075, 0.018, 0.02, c.bald ? '#8E8A84' : c.hair, NS), sx * 0.09, 0.415, 0.225); brow.rotation.z = sx * -0.1;
  }
  if (c.glasses) add(N, cyl(0.006, 0.006, 0.05, '#3B342F', NS, 6), 0, 0.33, 0.255).rotation.z = Math.PI / 2;
  const nose = add(N, ball(0.04, c.skin, SK, 12), 0, 0.265, 0.245); nose.scale.set(0.85, 1, 0.9);
  const mouth = add(N, mesh(new THREE.TorusGeometry(0.045, 0.009, 8, 18, Math.PI), '#6E3428', NS), 0, 0.175, 0.232);
  mouth.rotation.z = Math.PI;
  if (o.hat === 'peci') add(N, cyl(0.24, 0.25, 0.14, '#1A1A1E', S, 28), 0, 0.5, -0.01);
  if (o.scale) root.scale.setScalar(o.scale);
  root.userData = { body, arms, legs, neck: N, eyes, mouth };
  return root;
}
export const makeHost = () => makeFigure();
// A figure modelled in Blender (toon3d-style/tools/blender/host.py → assets/host.glb): smooth rigid parts on
// empties named like the rig above, so poseFigure drives it unchanged. Blender material names become toon materials.
export async function loadFigure(url, o = {}) {
  const c = { skin: PAL.skin, hair: PAL.hair, jacket: '#1F1E24', trousers: PAL.trousers, ...o };
  const gltf = await new GLTFLoader().loadAsync(url);
  const M = {
    skin: toon(c.skin, { surf: 'skin' }), hair: toon(c.hair, { surf: 'grain' }), jacket: toon(c.jacket, { surf: 'grain', sheen: 0.18 }), fold: toon('#56535E', { surf: '', sheen: 0.15 }),
    gold: toon(PAL.gold, { surf: '' }), trousers: toon(c.trousers, { surf: 'grain', sheen: 0.2 }), shoe: toon('#1A1614', { surf: '' }),
    songket: toon('#FFFFFF', { map: songketTexture(), surf: 'grain', sheen: 0.06 }), white: toon('#F6F0E6', { surf: '' }),
    iris: toon('#5A3A24', { surf: '' }), pupil: toon('#1A1210', { surf: '' }), mouth: toon('#8A3A2E', { surf: '' }), frame: toon('#3B342F', { surf: '' }),
  };
  const root = new THREE.Group(); root.add(gltf.scene);
  gltf.scene.traverse(m => {
    if (!m.isMesh) return;
    const name = m.material?.name; if (M[name]) m.material = M[name];
    const small = /iris|pupil|glint|white|teeth|tongue|hole|lip|earin|button|crown|cuffbtn|pull|waist|hem|elbow/.test(m.name);
    m.castShadow = !small; m.receiveShadow = true;
  });
  const N = n => { const x = gltf.scene.getObjectByName(n); if (!x) throw new Error('host.glb: no node ' + n); return x; };
  const mouth = N('mouth'), open = gltf.scene.getObjectByName('mouth_open');
  if (open) open.visible = false;
  root.userData = {
    body: N('body'), neck: N('neck'), mouth, mouthOpen: open, lip: gltf.scene.getObjectByName('lip'),
    arms: { L: { S: N('shoulder_L'), E: N('elbow_L'), hand: N('hand_L'), sx: 1 }, R: { S: N('shoulder_R'), E: N('elbow_R'), hand: N('hand_R'), sx: -1 } },
    legs: { L: N('hip_L'), R: N('hip_R') }, eyes: [N('eye_L'), N('eye_R')],
  };
  if (o.scale) root.scale.setScalar(o.scale);
  return root;
}
// open/close the mouth: modelled figures swap in an open mouth, primitive ones stretch the smile
export function setMouth(fig, open) {
  const u = fig.userData;
  if (u.mouthOpen) { u.mouthOpen.visible = open; if (u.lip) u.lip.visible = !open; }
  else u.mouth.scale.y = open ? 1.6 : 1;
}
// poses: shoulder [forward (x), out (z)], elbow bend, per side; head [yaw, pitch]
export const POSES = {
  idle: { L: [0.05, 0.12, 0.15], R: [0.05, 0.12, 0.15], head: [0, 0.04] },
  palms: { L: [-0.35, 0.95, 0.9], R: [-0.35, 0.95, 0.9], head: [0, -0.02] },
  pointL: { L: [-1.1, 0.75, 0.15], R: [0.05, 0.14, 0.2], head: [0.25, 0.02] },   // points to screen right
  pointR: { L: [0.05, 0.14, 0.2], R: [-1.1, 0.75, 0.15], head: [-0.25, 0.02] },  // points to screen left
  pointDown: { L: [-0.9, 0.35, 0.2], R: [0.05, 0.14, 0.2], head: [0.15, 0.28] },
  holdUp: { L: [-0.35, 2.6, 0.3], R: [-0.3, 0.5, 0.8], head: [0.15, -0.08] },     // L hand raises a prop
  cheer: { L: [-0.35, 2.6, 0.3], R: [-0.25, 2.5, 0.5], head: [0, -0.12] },
  wow: { L: [-0.15, 2.5, 0.6], R: [-0.15, 2.5, 0.6], head: [0, -0.15] },
  explain: { L: [-0.6, 0.35, 1.2], R: [0.05, 0.14, 0.2], head: [0.12, 0.05] },
};
function poseLerp(a, b, u) { const out = {}; for (const k of ['L', 'R', 'head']) out[k] = a[k].map((x, i) => lerp(x, b[k][i], u)); return out; }
// keys: [{t, pose}] (0.35 s blends). walk: [{t0, t1}] spans of walking; look: [{t, v:[yaw, pitch]}] extra head aim.
// Acting never stops: a small sway and hand drift keep a held pose alive (life 0 turns it off).
export function poseFigure(fig, t, keys, { blinkSeed = 3, walk = [], look, life = 1 } = {}) {
  let p = POSES[keys[0].pose];
  for (let i = 1; i < keys.length; i++) if (t >= keys[i].t) p = poseLerp(p, POSES[keys[i].pose], ease.out(ramp(t, keys[i].t, keys[i].t + 0.35)));
  const { arms, legs, neck, eyes, body } = fig.userData;
  const wk = walk.find(w => t >= w.t0 && t < w.t1), ph = wk ? (t - wk.t0) * 2 * Math.PI * 1.7 : 0, amp = wk ? Math.min(1, (t - wk.t0) * 4, (wk.t1 - t) * 4) : 0;
  for (const side of ['L', 'R']) {
    const a = arms[side], [fx, out, bend] = p[side], sgn = side === 'L' ? 1 : -1;
    const drift = life * 0.05 * Math.sin(t * 1.3 + sgn * 1.7);
    a.S.rotation.set(fx + drift + amp * 0.45 * Math.sin(ph) * sgn, 0, a.sx * out); a.E.rotation.set(-bend - Math.abs(drift), 0, 0);
    legs[side].rotation.x = amp * 0.5 * Math.sin(ph) * -sgn;
  }
  let yaw = p.head[0], pitch = p.head[1];
  if (look) { const v = track(look, t); yaw += v[0]; pitch += v[1]; }
  neck.rotation.set(pitch + life * 0.02 * Math.sin(t * 0.9), yaw + life * 0.04 * Math.sin(t * 0.6), life * 0.02 * Math.sin(t * 0.7));
  body.position.y = Math.sin(t * 2.2) * 0.006 + amp * 0.025 * Math.abs(Math.sin(ph));
  body.rotation.z = life * 0.012 * Math.sin(t * 0.8);
  const rnd = mulberry32(blinkSeed); let blink = 1;
  for (let bt = 0.9 + rnd() * 1.5; bt < t + 1; bt += 2.2 + rnd() * 2) { const d = Math.abs(t - bt); if (d < 0.07) blink = Math.min(blink, d / 0.07); }
  for (const e of eyes) { const by = (e.userData.baseY ??= e.scale.y); e.scale.y = by * Math.max(0.12, blink); }
}
export const poseHost = poseFigure;

// ---------- caption (DOM over the canvas) ----------
// caps: [{t0, t1, text}] — 2–5 words, ≤ 2 lines ('\n'), text exactly as spoken
export function setCaption(el, t, caps) {
  const c = caps.find(c => t >= c.t0 && t < c.t1);
  if (!c) { el.style.opacity = 0; return; }
  if (el.textContent !== c.text) el.textContent = c.text;
  el.style.opacity = Math.min(ramp(t, c.t0, c.t0 + 0.08), 1 - ramp(t, c.t1 - 0.06, c.t1));
}
