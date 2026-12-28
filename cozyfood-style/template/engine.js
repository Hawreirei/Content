// Cozy Food — render engine. Spec: cozyfood-style/STYLE.md
// Everything visible is a function of t (seconds): no clock, no rAF loop, no unseeded random.
// Colours are authored and mixed directly in display space (like paint), never tone-mapped.
//
// Per frame: shadow map → one MRT pass (colour+glow, normal+line id) → ink/bloom composite at SS× → downsample.
import * as THREE from './lib/three.module.js';
export { THREE };
THREE.ColorManagement.enabled = false;
export const W = 1080, H = 1920;

// ---------- math ----------
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, u) => a + (b - a) * u;
export const ramp = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = (t, a, b) => { const u = ramp(t, a, b); return u * u * (3 - 2 * u); };
export const out = (t, a, b) => 1 - Math.pow(1 - ramp(t, a, b), 3);
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const col = h => { const c = new THREE.Color(); c.set(h); return c; };
// keyframes [[t, v], …] (numbers or arrays), smoothstep between keys
export function keys(t, ks) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 0; i < ks.length - 1; i++) if (t < ks[i + 1][0]) {
    const u = smooth(t, ks[i][0], ks[i + 1][0]), a = ks[i][1], b = ks[i + 1][1];
    return Array.isArray(a) ? a.map((x, k) => lerp(x, b[k], u)) : lerp(a, b, u);
  }
  return ks[ks.length - 1][1];
}

// ---------- shared uniforms ----------
export const U = {
  uTime: { value: 0 }, uSun: { value: V(0.5, 0.8, 0.35).normalize() },
  uShT: { value: col('#8D8792') }, uLit: { value: col('#FFF6E2') }, uSky: { value: col('#2F8F94') },
  uFire: { value: [new THREE.Vector4(0, -99, 0, 1), new THREE.Vector4(0, -99, 0, 1)] }, uFireC: { value: col('#FF8A2A') },
  tSh: { value: null }, uShM: { value: new THREE.Matrix4() }, uShTx: { value: 1 / 2048 },
};
export const NOISE = `
float sstep(float a,float b,float x){ float t=clamp((x-a)/(b-a),0.,1.); return t*t*(3.-2.*t); }   // like smoothstep, but a>b is defined
#define smoothstep sstep
float h1(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float h1(vec3 p){ p = fract(p*vec3(.1031,.1137,.0973)); p += dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fb(vec2 p){ return .55*n2(p)+.3*n2(p*2.1+3.1)+.15*n2(p*4.3+7.7); }
float fb(vec3 p){ return .6*n3(p)+.4*n3(p*2.3+5.1); }
float ln(float x,float w){ float f=fwidth(x)+1e-5; return 1.-smoothstep(w,w+f*1.5,abs(x)); }`;

// ---------- surface patterns: edit `base`, `spec`, `glow` in display colour ----------
// available: vUv, vLP (local position), vWP (world), N, V, uP (vec4 of animatable parameters)
export const PAT = {
  none: '',
  plain: 'base *= .95 + .1*fb(vLP*3.);',
  skin: `base = mix(base, vec3(.86,.47,.33), .22*smoothstep(.45,.75,fb(vLP*2.2)));`,
  wood: `float g = fb(vec2(vUv.x*1.3+vC.g*7., vUv.y*34.)); float g2 = fb(vec2(vUv.x*.9+vC.g*13., vUv.y*6.));
    base *= .86 + .28*g2; base *= 1. - .20*smoothstep(.63,.68,g); base *= 1. + .10*smoothstep(.34,.29,g);
    base = mix(base, base*vec3(.74,.78,.74), .55*smoothstep(.56,.70,fb(vWP.xz*.9+3.))); base = mix(base, base*vec3(.60,.55,.52), .5*smoothstep(.71,.75,fb(vWP.xz*3.4+7.)));`,
  board: `float r = length(vec2(vUv.x*.9+.35, (vUv.y-.42)*3.1)); float g = fb(vec2(vUv.x*2.4, vUv.y*30.));
    float w = sin((vUv.y*34. + 2.4*fb(vec2(vUv.x*2.6,vUv.y*5.)))*1.7);
    base *= .92+.16*fb(vUv*vec2(3.,8.)); base *= 1.-.17*smoothstep(.55,.95,w); base *= 1.-.12*smoothstep(.6,.68,g);
    base = mix(base, base*vec3(.80,.62,.48), .7*smoothstep(.66,.72,fb(vWP.xz*3.1+9.))*step(.5,N.y));`,
  clay: `float n = fb(vLP*vec3(3.,5.,3.)); float n2_ = fb(vec3(vUv.x*70., vLP.y*2.4, 1.));
    base *= .90+.2*n; base *= 1.-.30*smoothstep(.80,.84,n3(vLP*24.)); base = mix(base, base*vec3(.72,.62,.58), .55*smoothstep(.56,.62,fb(vLP*vec3(2.2,6.,2.2)+4.)));
    float s = smoothstep(uP.x, uP.y, vLP.y + .20*(n2_-.5) + .14*(n-.5)); base = mix(base, vec3(.12,.085,.085), s*.95);`,
  stone: `float n = fb(vLP*6.); base *= .82+.34*n; base *= 1.-.45*smoothstep(.70,.74,n3(vLP*17.)); base += .07*smoothstep(.72,.76,n3(vLP*13.+4.));`,
  iron: `base *= .8+.4*fb(vLP*7.); base += .045*smoothstep(.66,.7,n3(vLP*21.));`,
  leaf: `float x = abs(vUv.x), v = vUv.y; float q = v*8. - x*3.0 - x*x*1.2; float vein = abs(fract(q)-.5)*2.; vein = 1.-vein;
    float mott = fb(vUv*vec2(3.,5.)+vC.r*9.); base *= .80+.20*vC.r+.26*mott; base = mix(base, base*vec3(.66,.80,.70), smoothstep(.50,.54,mott)*.40);
    base = mix(base, base*1.20+vec3(.03,.05,.0), .55*smoothstep(.55,.30,abs(vein-.45))*smoothstep(.02,.2,x));
    base = mix(base, vec3(.66,.80,.48), .70*smoothstep(.13,.05,vein)*smoothstep(1.,.55,x)*smoothstep(1.02,.8,v));
    base = mix(base, vec3(.83,.92,.66), smoothstep(.085,.055, x*(.62+v*1.5)));`,
  stalk: `float s = fb(vec2(vUv.x*22., vUv.y*1.5)); base = mix(vec3(.88,.93,.72), base, smoothstep(uP.x, uP.y, vUv.y));
    base *= 1.-.13*smoothstep(.52,.6,s); base = mix(base, vec3(.95,.98,.84), .4*smoothstep(.36,.3,s));`,
  cutgreen: `float r = length(vUv*2.-1.); if (vC.b < .5) { base = vec3(.80,.90,.58); base = mix(base, vec3(.60,.76,.36), .7*ln(r-.62,.05)); base = mix(base, vec3(.90,.96,.74), smoothstep(.38,.3,r)); }
    else base *= 1.-.16*smoothstep(.5,.56,fb(vec2(vUv.x*26.,vUv.y*2.)));`,
  shallot: `float r = length(vUv*2.-1.); if (vC.b < .5) { base = vec3(.95,.90,.94); float k = fract(r*4.6+.12*sin(atan(vUv.y-.5,vUv.x-.5)*3.));
      base = mix(base, vec3(.70,.42,.66), .8*smoothstep(.30,.36,k)*smoothstep(.58,.50,k)); base = mix(base, vec3(.90,.92,.80), smoothstep(.2,.14,r)); base = mix(base, vec3(.52,.18,.42), smoothstep(.86,.9,r)); }`,
  meat: `float n = fb(vLP*7.); base = mix(vec3(.90,.52,.50), vec3(.79,.63,.60), uP.x); base *= .88+.26*n; base = mix(base, mix(vec3(.98,.78,.74),vec3(.92,.82,.78),uP.x), .8*smoothstep(.62,.68,n3(vLP*15.))); base = mix(base, base*vec3(.78,.66,.68), .6*smoothstep(.36,.3,n));`,
  metal: `float d = vLP.x*.9+vLP.y*2.2; float k = fract(d*.42+.15); base = mix(vec3(.36,.38,.42), vec3(.78,.81,.84), smoothstep(.40,.41,k)*smoothstep(.62,.61,k)); base = mix(base, vec3(.62,.65,.69), smoothstep(.66,.67,k)*smoothstep(.72,.71,k));
    if (uP.x > .5) { float e = vUv.y; base = mix(base, vec3(.80,.83,.85), smoothstep(.17,.155,e)); base = mix(base, vec3(.96,.98,.98), smoothstep(.03,.02,e)); } flat_ = .75;`,
  bamboo: `float s = fb(vec2(vUv.x*24.,vUv.y*3.)); base *= .88+.22*fb(vec2(vUv.x*5.,vUv.y*9.)); base = mix(base, base*vec3(.78,.68,.45), .5*smoothstep(.56,.62,s)); base = mix(base, vec3(.60,.66,.32), .4*smoothstep(.6,.8,fb(vWP*1.6)));`,
  weave: `vec2 q = vUv*uP.xy; float a = step(.5, fract((floor(q.x)+floor(q.y))*.5)); vec2 f = fract(q); float e = mix(min(f.x,1.-f.x), min(f.y,1.-f.y), a);
    base *= mix(.86,1.06,a); base *= 1.-.42*(1.-smoothstep(.05,.13,e)); base *= .9+.2*fb(vUv*vec2(30.,20.));`,
  enamel: `base *= .97+.05*fb(vLP*2.);`,
  delft: `base = vec3(.94,.95,.93); float v = vUv.y; vec2 q = vec2(fract(vUv.x*9.)-.5,(v-.62)*5.2); float r = length(q*vec2(1.1,1.));
    float m = max(ln(r-.36,.05), max(ln(r-.16,.05), smoothstep(.075,.06,length(q)))); float p = ln(abs(fract(vUv.x*9.+.5)-.5)*1.5-.12-.5*abs(q.y),.03);
    m = max(m, p*step(abs(q.y),.42)); m = max(m, ln(v-.90,.018)); m = max(m, ln(v-.36,.012)); base = mix(base, vec3(.16,.30,.55), m*step(.3,v));`,
  cream: `float n = fb(vLP*5.); base *= .95+.1*n; float pp = n3(vLP*vec3(24.,3.,24.)); base = mix(base, vec3(.20,.15,.11), smoothstep(.835,.86,pp)); base = mix(base, vec3(1.,.97,.84), .7*smoothstep(.62,.66,n3(vLP*9.+3.)));
    float b = smoothstep(.62-.32*uP.x, .72-.28*uP.x, fb(vLP*vec3(5.,2.,7.)+1.7)) * step(.01,uP.x); base = mix(base, vec3(.86,.56,.20), b*.85*uP.x); base = mix(base, vec3(.36,.17,.08), smoothstep(.80-.22*uP.x,.86-.22*uP.x, fb(vLP*vec3(6.,2.,8.)+8.))*uP.x);`,
  coal: `float n = fb(vLP*5.); float c = fb(vLP*8.+vec3(0.,uTime*.25,0.)); base = mix(vec3(.13,.12,.13), vec3(.62,.59,.57), smoothstep(.42,.62,n)*step(.0,N.y+.3));
    float e = smoothstep(.50,.62,c)*smoothstep(.55,-.35,N.y+.5*n3(vLP*6.)); base = mix(base, vec3(1.,.42,.08), e); base = mix(base, vec3(1.,.80,.30), smoothstep(.62,.72,c)*e); glow = e*.9;`,
  log: `float g = fb(vec2(vUv.x*2.,vUv.y*24.)); base *= .8+.35*fb(vLP*4.); base *= 1.-.3*smoothstep(.58,.64,g); float hot = smoothstep(uP.x,uP.y,vLP.x+.25*(fb(vLP*6.)-.5));
    base = mix(base, vec3(.10,.06,.05), hot); float em = hot*smoothstep(.50,.60,fb(vLP*9.+vec3(uTime*.3,0.,0.))); base = mix(base, vec3(1.,.48,.10), em); glow = em;`,
  prawn: ``, // set in food.js
  soup: ``,  // set in food.js
};

const VERT = `
in vec3 aCol; in float aPid;
uniform mat4 uShM; uniform float uId;
out vec3 vN, vWP, vLP, vC; out vec2 vUv; out vec4 vSh; flat out float vId;
/*VDECL*/
void main(){
  vec3 p = position, n = normal; vUv = uv; vC = aCol;
  /*VMOD*/
  vLP = p; vec4 w = modelMatrix*vec4(p,1.); vWP = w.xyz;
  vN = normalize(transpose(inverse(mat3(modelMatrix)))*n);
  vSh = uShM*vec4(vWP + vN*.018, 1.); vId = uId + aPid;
  gl_Position = projectionMatrix*viewMatrix*w;
}`;
const FRAG = `
precision highp float; precision highp sampler2D;
layout(location=0) out vec4 oC; layout(location=1) out vec4 oN;
in vec3 vN, vWP, vLP, vC; in vec2 vUv; in vec4 vSh; flat in float vId;
uniform vec3 uColor, uSun, uShT, uLit, uSky, uFireC; uniform vec4 uP, uFire[2], uCl; uniform float uTime, uSpec, uShTx, uAlpha, uSss, uLine;
uniform sampler2D tSh;
${NOISE}
float shTap(vec2 u, float z){ return step(z, texture(tSh,u).r); }
float shadow(){ vec3 c = vSh.xyz/vSh.w*.5+.5; if (c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.) return 1.;
  c.z -= .0012; vec2 t = c.xy/uShTx-.5, i = floor(t), f = fract(t); float s = 0.;
  // 3×3 bilinear PCF: smooth, noise-free edge that the cel threshold can cut cleanly
  for (int y=-1;y<=2;y++) for (int x=-1;x<=2;x++){ vec2 o=vec2(x,y);
    float wx = x==-1?1.-f.x:(x==2?f.x:1.), wy = y==-1?1.-f.y:(y==2?f.y:1.); s += wx*wy*shTap((i+o+.5)*uShTx, c.z); }
  return s/9.; }
/*FDECL*/
void main(){
  if (dot(vLP,uCl.xyz)+uCl.w < 0.) discard;
  vec3 N = normalize(vN), V = normalize(cameraPosition-vWP); if (!gl_FrontFacing) N = -N;
  vec3 base = uColor; float spec = uSpec, glow = 0., flat_ = 0., alpha = uAlpha, sheen = 0.;
  /*PAT*/
  float nl = dot(N,uSun), wob = (fb(vWP*4.5)-.5)*.10;
  float sh = smoothstep(.38,.62,shadow());
  float lit = smoothstep(-.015,.035, mix(nl,.6,flat_)+wob)*sh;
  float hi = smoothstep(.62,.66, nl+wob*1.6)*sh*(1.-flat_);
  float deep = smoothstep(-.30,-.36, nl+wob);
  vec3 shc = base*uShT*1.06; float lum = dot(shc,vec3(.3,.6,.1)); shc = mix(vec3(lum),shc,1.18);
  shc = mix(shc, shc*vec3(.80,.78,.86), deep*.8);
  shc += uSky*base*.20*smoothstep(-.2,1.,N.y) + uSky*.10*pow(1.-max(dot(N,V),0.),2.5);
  vec3 c = mix(shc, base*uLit, lit);
  c = mix(c, min(base*1.13+.035, vec3(1.)), hi*.75);
  c += uSss*base*vec3(1.,.55,.25)*(1.-lit)*.35;
  for (int i=0;i<2;i++){ vec3 d = uFire[i].xyz-vWP; float r = length(d)+1e-3; float a = uFire[i].w/(1.+r*r*3.2); float k = clamp(dot(N,d/r)*.7+.42,0.,1.)*a;
    k = mix(k, floor(k*5.+.5+wob*2.)/5., .55); c += (base*.92+.025)*uFireC*k; }
  vec3 Hh = normalize(uSun+V); float sp = pow(max(dot(N,Hh),0.), 38.);
  c = mix(c, vec3(1.,.99,.95), clamp(spec*smoothstep(.42,.52,sp+wob*.5)*sh,0.,1.));
  c = mix(c, vec3(1.,.98,.93), sheen);
  c = mix(c, base, clamp(glow,0.,1.));
  c *= .975+.05*fb(vWP*22.);
  oC = vec4(c, alpha); oN = vec4(N*step(.99,alpha), (uLine>.5?vId:0.));
  /*OUT*/
}`;

const NOCLIP = new THREE.Vector4(0, 0, 0, 1); // userData.clip on a mesh = plane in its local space, e.g. to split a vegetable at the knife
let nextId = 10;
export const newId = (n = 1) => { const i = nextId; nextId += n; if (nextId > 1900) nextId = 10; return i; };
// cel material. pat: name in PAT; p: vec4 pattern parameters (live: mat.uniforms.uP.value)
export function cel(color = '#ffffff', o = {}) {
  const pat = o.pat || 'plain';
  const m = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: { ...U, uColor: { value: col(color) }, uP: { value: new THREE.Vector4(...(o.p || [0, 0, 0, 0])) }, uSpec: { value: o.spec ?? 0 }, uAlpha: { value: o.alpha ?? 1 }, uSss: { value: o.sss ?? 0 },
      uId: { value: 0 }, uCl: { value: NOCLIP }, uLine: { value: o.line === false ? 0 : 1 }, ...(o.uniforms || {}) },
    vertexShader: VERT.replace('/*VDECL*/', o.vdecl || '').replace('/*VMOD*/', o.vmod || ''),
    fragmentShader: FRAG.replace('/*PAT*/', '{' + PAT[pat] + '}{' + (o.extra || '') + '}').replace('/*FDECL*/', o.fdecl || '').replace('/*OUT*/', o.alpha !== undefined ? 'oN = vec4(0.); oC.a = alpha;' : 'oC.a = glow;'),
    side: o.side ?? THREE.DoubleSide,
  });
  if (o.alpha !== undefined) Object.assign(m, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  return m;
}
// geometry needs aCol + aPid for the shared vertex shader
export function prep(g, c = [1, 1, 1], pid = 0) {
  const n = g.attributes.position.count;
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  if (!g.attributes.aCol) { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c, i * 3); g.setAttribute('aCol', new THREE.BufferAttribute(a, 3)); }
  if (!g.attributes.aPid) g.setAttribute('aPid', new THREE.BufferAttribute(new Float32Array(n).fill(pid), 1));
  return g;
}
export function mesh(g, mat, { shadow = true, id } = {}) {
  const m = new THREE.Mesh(prep(g), mat); m.userData.id = id ?? newId(8); m.castShadow = shadow;
  m.onBeforeRender = (r, s, c, geo, mt) => { if (mt.uniforms && mt.uniforms.uId) { mt.uniforms.uId.value = m.userData.id; if (mt.uniforms.uCl) mt.uniforms.uCl.value = m.userData.clip || NOCLIP; mt.uniformsNeedUpdate = true; } };
  return m;
}
export function merge(list) {
  const names = ['position', 'normal', 'uv', 'aCol', 'aPid'], out = {}, idx = []; let off = 0;
  for (const n of names) out[n] = [];
  for (const g of list) { prep(g); const c = g.attributes.position.count;
    for (const n of names) out[n].push(g.attributes[n].array);
    if (g.index) for (const i of g.index.array) idx.push(i + off); else for (let i = 0; i < c; i++) idx.push(i + off);
    off += c; }
  const r = new THREE.BufferGeometry(); const sz = { position: 3, normal: 3, uv: 2, aCol: 3, aPid: 1 };
  for (const n of names) { const L = out[n].reduce((a, b) => a + b.length, 0), f = new Float32Array(L); let o = 0; for (const a of out[n]) { f.set(a, o); o += a.length; } r.setAttribute(n, new THREE.BufferAttribute(f, sz[n])); }
  r.setIndex(idx); return r;
}
export const xf = (g, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] } = {}) => { g.applyMatrix4(new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), V(...(Array.isArray(s) ? s : [s, s, s])))); return g; };
export const group = (...o) => { const g = new THREE.Group(); if (o.length) g.add(...o); return g; };
export const put = (o, p, r, s) => { if (p) o.position.set(...p); if (r) o.rotation.set(...r); if (s) Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); return o; };

// free shader (water, fire, steam, backdrops): writes both targets, never inked unless id given
export function raw(frag, { uniforms = {}, vert, blend, side = THREE.DoubleSide, depthWrite } = {}) {
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...U, ...uniforms }, side,
    vertexShader: vert || `out vec2 vUv; out vec3 vWP; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vWP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `precision highp float; layout(location=0) out vec4 oC; layout(location=1) out vec4 oN; in vec2 vUv; in vec3 vWP; uniform float uTime; ${NOISE}\n${frag}` });
  if (blend) Object.assign(m, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: blend === 'add' ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
    // colour alpha carries two signals: > 0 glow (bloom), < 0 cover (steam, water in front of ink fades the line)
    blendEquationAlpha: blend === 'add' ? THREE.AddEquation : THREE.ReverseSubtractEquation });
  if (depthWrite !== undefined) m.depthWrite = depthWrite;
  return m;
}
export function canvasTex(w, h, draw, { repeat } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// ---------- implicit surfaces → mesh (surface nets, sparse blocks) ----------
export function sdf(f, min, max, cell, { uvs } = {}) {
  const n = [0, 1, 2].map(i => Math.ceil((max[i] - min[i]) / cell) + 1), [nx, ny, nz] = n, B = 6;
  const F = new Float32Array(nx * ny * nz).fill(1e3), at = (x, y, z) => x + nx * (y + ny * z);
  const half = B * cell / 2, reach = half * 1.7321 * 1.5 + cell;
  for (let bz = 0; bz < nz; bz += B) for (let by = 0; by < ny; by += B) for (let bx = 0; bx < nx; bx += B) {
    const d = f(min[0] + bx * cell + half, min[1] + by * cell + half, min[2] + bz * cell + half);
    if (Math.abs(d) > reach) { if (d < 0) for (let z = bz; z < Math.min(bz + B, nz); z++) for (let y = by; y < Math.min(by + B, ny); y++) for (let x = bx; x < Math.min(bx + B, nx); x++) F[at(x, y, z)] = -1e3; continue; }
    for (let z = bz; z < Math.min(bz + B, nz); z++) for (let y = by; y < Math.min(by + B, ny); y++) for (let x = bx; x < Math.min(bx + B, nx); x++) F[at(x, y, z)] = f(min[0] + x * cell, min[1] + y * cell, min[2] + z * cell);
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [];
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    let m = 0, s = [0, 0, 0], c = 0; const v = [];
    for (let k = 0; k < 8; k++) { const q = F[at(x + (k & 1), y + (k >> 1 & 1), z + (k >> 2 & 1))]; v.push(q); if (q < 0) m |= 1 << k; }
    if (m === 0 || m === 255) continue;
    for (let a = 0; a < 3; a++) for (let k = 0; k < 8; k++) if (!(k >> a & 1)) { const j = k | 1 << a, p = v[k], q = v[j]; if ((p < 0) !== (q < 0)) { const u = p / (p - q); for (let b = 0; b < 3; b++) s[b] += b === a ? u : (k >> b & 1); c++; } }
    id[at(x, y, z)] = P.length / 3; P.push(min[0] + (x + s[0] / c) * cell, min[1] + (y + s[1] / c) * cell, min[2] + (z + s[2] / c) * cell);
  }
  const st = [1, nx, nx * ny];
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) { const o = at(x, y, z);
    for (let a = 0; a < 3; a++) { const s0 = F[o] < 0, s1 = F[o + st[a]] < 0; if (s0 === s1) continue; const b = st[(a + 1) % 3], c = st[(a + 2) % 3];
      const q = [id[o], id[o - b], id[o - b - c], id[o - c]]; if (q.some(i => i < 0)) continue;
      if (s0) I.push(q[0], q[1], q[2], q[0], q[2], q[3]); else I.push(q[0], q[2], q[1], q[0], q[3], q[2]); } }
  const nv = P.length / 3, N = new Float32Array(P.length), e = cell * .7, uv = new Float32Array(nv * 2);
  for (let i = 0; i < nv; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(a, b, c) || 1; N[i * 3] = a / l; N[i * 3 + 1] = b / l; N[i * 3 + 2] = c / l;
    if (uvs) { const q = uvs(x, y, z); uv[i * 2] = q[0]; uv[i * 2 + 1] = q[1]; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(I); return prep(g);
}
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
// round cone a→b with radii ra, rb (approximate, fine for meshing)
export function rcone(x, y, z, a, b, ra, rb) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
  const h = clamp((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz)); return Math.hypot(px - dx * h, py - dy * h, pz - dz * h) - (ra + (rb - ra) * h);
}

// ---------- world: passes ----------
const COMP = `
precision highp float; precision highp sampler2D; out vec4 o; in vec2 vUv;
uniform sampler2D tC, tN, tD, tB; uniform vec2 res; uniform float near, far, lw, bloom; uniform vec3 ink;
${NOISE}
vec4 nn(vec2 u){ return texture(tN,u); } float dd(vec2 u){ return texture(tD,u).r; }
float zl(float d){ float z=d*2.-1.; return 2.*near*far/(far+near-z*(far-near)); }
void main(){
  vec2 px = 1./res; vec3 c = texture(tC,vUv).rgb;
  float w = lw*(.72+.56*n2(vUv*vec2(13.,23.)));           // pen pressure: slow, static variation (never flickers)
  vec2 ox=vec2(w,0.)*px, oy=vec2(0.,w)*px, d1=vec2(w,w)*.707*px, d2=vec2(w,-w)*.707*px;
  vec4 n0=nn(vUv); vec4 A=nn(vUv-ox),B=nn(vUv+ox),C=nn(vUv-oy),D=nn(vUv+oy),E=nn(vUv-d1),F=nn(vUv+d1),G=nn(vUv-d2),K=nn(vUv+d2);
  float idE = 0.; idE += step(.5,abs(A.a-B.a)) + step(.5,abs(C.a-D.a)) + step(.5,abs(E.a-F.a)) + step(.5,abs(G.a-K.a));
  float e = smoothstep(.5,1.5,idE);
  if (n0.a > .5) {
    float z0=dd(vUv), k=zl(z0); float s=(far-near)/(2.*far*near)*2.;   // reciprocal depth is linear on planes: laplacian = true steps only
    float lap = max(abs(dd(vUv-ox)+dd(vUv+ox)-2.*z0), abs(dd(vUv-oy)+dd(vUv+oy)-2.*z0))/s*k;
    e = max(e, smoothstep(.022,.045,lap));
    float same = step(abs(A.a-n0.a)+abs(B.a-n0.a)+abs(C.a-n0.a)+abs(D.a-n0.a),.5);
    float cr = max(max(1.-dot(A.xyz,B.xyz),1.-dot(C.xyz,D.xyz)), max(1.-dot(E.xyz,F.xyz),1.-dot(G.xyz,K.xyz)))*same;
    e = max(e, .85*smoothstep(.34,.62,cr));
  }
  float gl = texture(tC,vUv).a; e *= 1.-max(.8*clamp(gl,0.,1.), .92*clamp(-gl,0.,1.));
  float l = dot(c,vec3(.3,.6,.1)); vec3 li = mix(ink, c*c*.42, .55);   // coloured ink: the line borrows the surface it sits on
  c = mix(c, li, clamp(e,0.,1.)*.94);
  vec3 b = texture(tB,vUv).rgb; c = 1.-(1.-clamp(c,0.,1.))*(1.-clamp(b*bloom,0.,1.));
  o = vec4(c,1.);
}`;
const FINAL = `
precision highp float; precision highp sampler2D; out vec4 o; in vec2 vUv; uniform sampler2D t; uniform vec2 tx; uniform float vig, fade; uniform vec3 hiT, shT; uniform float sat;
${NOISE}
void main(){ vec2 h=tx*.5; vec3 c=(texture(t,vUv+vec2(-h.x,-h.y)).rgb+texture(t,vUv+vec2(h.x,-h.y)).rgb+texture(t,vUv+vec2(-h.x,h.y)).rgb+texture(t,vUv+h).rgb)*.25;
  float l=dot(c,vec3(.3,.6,.1)); c=mix(vec3(l),c,sat); c*=mix(shT,hiT,smoothstep(.1,.75,l)); c = c*c*(3.-2.*c)*.22+c*.78;
  vec2 v=(vUv-.5)*vec2(1.,.8); c*=1.-vig*smoothstep(.28,.72,length(v));
  c *= .985+.03*n2(gl_FragCoord.xy*.45);                   // paper tooth: fixed to the sheet
  o=vec4(c*fade,1.); }`;
const BRIGHT = `precision highp float; precision highp sampler2D; out vec4 o; in vec2 vUv; uniform sampler2D t; uniform vec2 d; uniform float first;
void main(){ vec3 s=vec3(0.); float W=0.; for(int i=-7;i<=7;i++){ float w=exp(-float(i*i)/18.); vec4 c=texture(t,vUv+d*float(i)); s+=w*(first>.5?c.rgb*clamp(c.a,0.,1.):c.rgb); W+=w; } o=vec4(s/W,1.); }`;

export function makeWorld(canvas, { ss = 1.5 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.autoClear = true;
  const w = Math.round(W * ss), h = Math.round(H * ss);
  const mrt = new THREE.WebGLRenderTarget(w, h, { count: 2, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  mrt.textures[0].minFilter = mrt.textures[0].magFilter = THREE.LinearFilter;
  mrt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
  const comp = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }), b1 = new THREE.WebGLRenderTarget(W / 4, H / 4, { depthBuffer: false }), b2 = b1.clone();
  const SH = 2048, sh = new THREE.WebGLRenderTarget(SH, SH, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); sh.depthTexture = new THREE.DepthTexture(SH, SH, THREE.UnsignedIntType);
  const shMat = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
  const shCam = new THREE.OrthographicCamera(-4, 4, 4, -4, .5, 30); U.tSh.value = sh.depthTexture; U.uShTx.value = 1 / SH;
  const camera = new THREE.PerspectiveCamera(36, W / H, .1, 80);
  const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; qs.add(quad);
  const fs = (f, u) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'out vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: f });
  const mComp = fs(COMP, { tC: { value: mrt.textures[0] }, tN: { value: mrt.textures[1] }, tD: { value: mrt.depthTexture }, tB: { value: b1.texture }, res: { value: new THREE.Vector2(w, h) }, near: { value: camera.near }, far: { value: camera.far }, lw: { value: 1.4 * ss }, bloom: { value: .8 }, ink: { value: col('#1B1210') } });
  const mFin = fs(FINAL, { t: { value: comp.texture }, tx: { value: new THREE.Vector2(1 / W * .5, 1 / H * .5) }, vig: { value: .32 }, fade: { value: 1 }, hiT: { value: col('#FFFBF0') }, shT: { value: col('#F2F6FF') }, sat: { value: 1.08 } });
  const mBr = fs(BRIGHT, { t: { value: null }, d: { value: new THREE.Vector2() }, first: { value: 1 } });
  const pass = (m, rt) => { quad.material = m; renderer.setRenderTarget(rt); renderer.render(qs, qc); };
  const world = { renderer, camera, mComp, mFin, shadowBox: 3.6 };
  // look: point the shadow box follows
  world.render = (scene, t, look = [0, 0, 0]) => {
    U.uTime.value = t; const s = world.shadowBox, L = V(...look);
    Object.assign(shCam, { left: -s, right: s, top: s, bottom: -s }); shCam.position.copy(U.uSun.value).multiplyScalar(14).add(L); shCam.lookAt(L); shCam.updateProjectionMatrix(); shCam.updateMatrixWorld();
    U.uShM.value.multiplyMatrices(shCam.projectionMatrix, shCam.matrixWorldInverse);
    const hid = []; scene.traverse(o => { if (o.isMesh && !o.castShadow && o.visible) { o.visible = false; hid.push(o); } });
    scene.overrideMaterial = shMat; renderer.setRenderTarget(sh); renderer.render(scene, shCam); scene.overrideMaterial = null; for (const o of hid) o.visible = true;
    renderer.setRenderTarget(mrt); renderer.setClearColor(0x000000, 0); renderer.render(scene, camera);
    mBr.uniforms.t.value = mrt.textures[0]; mBr.uniforms.first.value = 1; mBr.uniforms.d.value.set(3.2 / W, 0); pass(mBr, b2);
    mBr.uniforms.t.value = b2.texture; mBr.uniforms.first.value = 0; mBr.uniforms.d.value.set(0, 3.2 / H); pass(mBr, b1);
    pass(mComp, comp); pass(mFin, null);
  };
  return world;
}
export function aim(world, pos, look, fov = 36, roll = 0) {
  const c = world.camera; c.position.set(...pos); c.up.set(Math.sin(roll), Math.cos(roll), 0); c.fov = fov; c.lookAt(...look); c.updateProjectionMatrix(); c.updateMatrixWorld();
}
