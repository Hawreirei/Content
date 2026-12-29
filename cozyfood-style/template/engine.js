// Cozy Food v2 — render engine. Spec: cozyfood-style/STYLE.md
// Everything visible is a function of t (seconds): no clock, no rAF loop, no unseeded random.
// Colours are authored in display space (like paint); emissive parts go above 1 and are rolled off at the end.
//
// Per frame: sun shadow map → mirror views (planar reflections) → opaque MRT (colour+glow, normal+line id, depth)
//   → contact shade (SSAO) → ink → liquids (refraction, absorption, reflection) → soft particles
//   → volumetric light (¼ res ray march) → depth of field → bloom pyramid → haze, 3-D LUT grade, vignette, paper.
import * as THREE from './lib/three.module.js';
import { MAPDEF, bakeSrc, NOISESHEET, GOBO } from './maps.js';
import { makeLut } from './grade.js';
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
  uShT: { value: col('#6F6A70') }, uLit: { value: col('#FFF3DC') }, uSky: { value: col('#3F8F92') },
  uEnvS: { value: col('#DCEBE4') }, uEnvH: { value: col('#355A4E') }, uEnvG: { value: col('#3A2E26') },
  uFire: { value: [new THREE.Vector4(0, -99, 0, 0), new THREE.Vector4(0, -99, 0, 0)] }, uFireC: { value: col('#FF7A22') },
  uDap: { value: 0 }, tSh: { value: null }, uShM: { value: new THREE.Matrix4() }, uShTx: { value: 1 / 2048 }, tNs: { value: null }, tGb: { value: null },
  tA: { value: null }, tD: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uNF: { value: new THREE.Vector2(.1, 80) },
};
export const NOISE = `
float sstep(float a,float b,float x){ float t=clamp((x-a)/(b-a),0.,1.); return t*t*(3.-2.*t); }   // like smoothstep, but a>b is defined
#define smoothstep sstep
uniform sampler2D tNs;
float h1(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float h1(vec3 p){ p = fract(p*vec3(.1031,.1137,.0973)); p += dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
float n2(vec2 p){ return textureLod(tNs,p/64.,0.).r; }
float fb(vec2 p){ return textureLod(tNs,p/64.,0.).b; }
float n3(vec3 p){ float i=floor(p.z), f=p.z-i; f=f*f*(3.-2.*f); vec2 t=textureLod(tNs,(p.xy+vec2(37.,17.)*i)/64.,0.).rg; return mix(t.x,t.y,f); }
float fb(vec3 p){ float i=floor(p.z), f=p.z-i; f=f*f*(3.-2.*f); vec2 t=textureLod(tNs,(p.xy+vec2(37.,17.)*i)/64.,0.).ba; return mix(t.x,t.y,f); }
float ln(float x,float w){ float f=fwidth(x)+1e-5; return 1.-smoothstep(w,w+f*1.5,abs(x)); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }`;
const SHADOW = `
uniform sampler2D tSh, tGb; uniform float uShTx, uDap; uniform vec3 uSun;
float shTap(vec2 u, float z){ return step(z, texture(tSh,u).r); }
float shadowAt(vec4 s){ vec3 c = s.xyz/s.w*.5+.5; if (c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.) return 1.;
  c.z -= .0012; vec2 t = c.xy/uShTx-.5, i = floor(t), f = fract(t); float r = 0.;
  // 4×4 bilinear PCF: smooth, noise-free edge that the cel threshold can cut cleanly
  for (int y=-1;y<=2;y++) for (int x=-1;x<=2;x++){ vec2 o=vec2(x,y); float wx = x==-1?1.-f.x:(x==2?f.x:1.), wy = y==-1?1.-f.y:(y==2?f.y:1.); r += wx*wy*shTap((i+o+.5)*uShTx, c.z); }
  return r/9.; }
// leaf shade from the canopy above, projected along the sun
float gobo(vec3 p, float lod){ vec2 q = p.xz - uSun.xz*(p.y/uSun.y); q += .05*vec2(sin(uTime*.7+q.y),cos(uTime*.9+q.x)); return textureLod(tGb, q*.105+.31, lod).r; }`;

// ---------- surface patterns: edit `base`, `spec`, `rough`, `wet`, `glow` ----------
// available: vUv, vLP (local position), vWP (world), N, V, uP (vec4 of animatable parameters), hgt (map height), vC
export const PAT = {
  none: '',
  plain: 'base *= .95 + .1*fb(vLP*3.);',
  skin: ``,   // hand.js
  clay: `float n = fb(vLP*vec3(3.,5.,3.)); float dr = fb(vec2(atan(vLP.z,vLP.x)*7., vLP.y*1.3)); float s = smoothstep(uP.x, uP.y, vLP.y + .42*(dr-.5) + .16*(n-.5));   // soot climbs in licks and drips
    base = mix(base, vec3(.050,.040,.042)*(1.+.9*hgt), s*.97); rough = mix(rough,.78,s); spec *= 1.-.7*s; float m = smoothstep(uP.x+.30, uP.y+.06, vLP.y + .5*(fb(vec2(atan(vLP.z,vLP.x)*4.,vLP.y*2.+4.))-.5)); base = mix(base, base*vec3(.50,.40,.38), m*.75);`,
  stalk: `float s = fb(vec2(vUv.x*22., vUv.y*1.5)); base = mix(vec3(.86,.90,.72), base, smoothstep(uP.x, uP.y, vUv.y));
    base *= 1.-.16*smoothstep(.50,.62,s); base = mix(base, vec3(.93,.97,.82), .45*smoothstep(.36,.28,s));`,
  cutgreen: `float r = length(vUv*2.-1.); if (vC.b < .5) { base = vec3(.74,.84,.52); base = mix(base, vec3(.50,.68,.30), .8*ln(r-.66,.05)); base = mix(base, vec3(.55,.72,.34), .55*ln(r-.36,.03)); base = mix(base, vec3(.86,.92,.68), smoothstep(.34,.2,r)); base = mix(base, vec3(.42,.60,.26), smoothstep(.88,.95,r)); }
    else { base *= .86+.3*fb(vec2(vUv.x*26.,vUv.y*1.5)); }`,
  shallot: `float r = length(vUv*2.-1.); if (vC.b < .5) { base = vec3(.90,.83,.88); float k = fract(r*4.6+.12*sin(atan(vUv.y-.5,vUv.x-.5)*3.));
      base = mix(base, vec3(.62,.34,.56), .85*smoothstep(.26,.36,k)*smoothstep(.60,.50,k)); base = mix(base, vec3(.84,.86,.72), smoothstep(.2,.12,r)); base = mix(base, vec3(.42,.13,.32), smoothstep(.86,.92,r)); }
    else base *= .84+.3*fb(vec2(vUv.x*30.,vUv.y*2.));`,
  metal: `float d = vLP.x*.8+vLP.y*2.0; float k = fract(d*.36+.12); base = mix(vec3(.47,.49,.52), vec3(.80,.82,.84), smoothstep(.36,.37,k)*smoothstep(.60,.59,k)); base = mix(base, vec3(.68,.71,.73), smoothstep(.64,.65,k)*smoothstep(.70,.69,k));
    if (uP.x > .5) { float e = vUv.y; base = mix(base, vec3(.70,.73,.75), smoothstep(.17,.155,e)); base = mix(base, vec3(.94,.96,.96), smoothstep(.03,.02,e)); } base *= .92+.16*fb(vLP.xy*vec2(1.,14.)); flat_ = .55;`,
  bamboo: `base = mix(base, vec3(.42,.46,.24), .5*smoothstep(.55,.75,fb(vWP*1.2)));`,
  weave: ``,
  enamel: `base *= .96+.06*fb(vLP*2.);`,
  delft: `base = vec3(.86,.89,.88); float v = vUv.y; vec2 q = vec2(fract(vUv.x*7.)-.5,(v-.62)*4.2); float r = length(q*vec2(1.15,1.));
    float m = max(ln(r-.40,.045), max(ln(r-.25,.035), smoothstep(.12,.105,length(q)))); float pt = abs(fract(vUv.x*7.+.5)-.5); float p = max(ln(pt*1.5-.16-.4*abs(q.y),.028), ln(pt*1.5-.05-.3*abs(q.y),.022));
    m = max(m, p*step(abs(q.y),.46)); m = max(m, ln(v-.93,.022)); m = max(m, ln(v-.36,.018)); m = max(m, ln(v-.40,.006)); base = mix(base, vec3(.10,.20,.36), m*step(.3,v)*(.86+.3*fb(vUv*vec2(60.,12.))));`,
  coal: `float n = fb(vLP*1.9+vC.g*9.); float c = fb(vLP*1.7+vec3(0.,uTime*.22,0.)+vC.g*9.+vPd*1.7); base = mix(vec3(.075,.070,.075), vec3(.36,.345,.335), smoothstep(.36,.66,n)*smoothstep(-.3,.7,N.y)); base *= .74+.5*fb(vLP*7.);
    float e = smoothstep(.50,.66,c)*smoothstep(.70,-.30,N.y+.5*n3(vLP*2.)-.2)*uP.x; base = mix(base, vec3(1.,.26,.04), e); base = mix(base, vec3(1.,.60,.18), smoothstep(.62,.76,c)*e); glow = e*(.75+.25*sin(uTime*3.+vPd*2.));`,
  log: `float hot = smoothstep(uP.x,uP.y,vLP.x+.30*(fb(vLP*6.)-.5)); base = mix(base, vec3(.05,.04,.04)*(.7+hgt), hot); float ck = smoothstep(.50,.34,hgt); float em = smoothstep(uP.x-.05,uP.y+.1,vLP.x+.2*(fb(vLP*4.)-.5))*smoothstep(.42,.62,fb(vLP*7.+vec3(uTime*.35,0.,0.))+.25*ck);
    base = mix(base, mix(vec3(1.,.26,.04),vec3(1.,.62,.18),ck), em); glow = em;`,
};

const VERT = `
in vec3 aCol; in float aPid;
uniform mat4 uShM; uniform float uId, uTime, uWind;
out vec3 vN, vWP, vLP, vLN, vC, vIC; out vec2 vUv; out vec4 vSh; flat out float vId, vPd;
/*VDECL*/
void main(){
  vec3 p = position, n = normal; vUv = uv; vC = aCol; vIC = vec3(1.); vPd = aPid;
  /*VMOD*/
  vLP = p; vLN = n; vec4 q = vec4(p,1.);
#ifdef USE_INSTANCING
  mat3 im = mat3(instanceMatrix); q = instanceMatrix*q; n = im*(n/vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2]))); vPd += float(gl_InstanceID);
#endif
#ifdef USE_INSTANCING_COLOR
  vIC = instanceColor;
#endif
  vec4 w = modelMatrix*q;
#ifdef WIND
  { float k = uWind*(p.y+.15); w.xyz += k*vec3(sin(uTime*1.7+w.x*1.3+w.z*.9)+.4*sin(uTime*3.9+w.x*3.7), .25*sin(uTime*2.3+w.z*2.1), .6*sin(uTime*1.4+w.z*1.7)); }
#endif
  vWP = w.xyz; vN = normalize(transpose(inverse(mat3(modelMatrix)))*n);
  vSh = uShM*vec4(vWP + vN*.018, 1.); vId = uId + mod(vPd,96.);
  gl_Position = projectionMatrix*viewMatrix*w;
}`;
const FRAG = `
precision highp float; precision highp sampler2D;
layout(location=0) out vec4 oC; layout(location=1) out vec4 oN;
in vec3 vN, vWP, vLP, vLN, vC, vIC; in vec2 vUv; in vec4 vSh; flat in float vId, vPd;
uniform vec3 uColor, uShT, uLit, uSky, uFireC, uEnvS, uEnvH, uEnvG; uniform vec4 uP, uFire[2], uCl; uniform float uTime, uSpec, uRough, uMetal, uWet, uAlpha, uSss, uLine; uniform mat4 modelMatrix;
uniform sampler2D tMa, tMb; uniform vec2 uMs, uMk;
${NOISE}
${SHADOW}
vec3 envc(vec3 r, float ro){ float n = textureLod(tNs, r.xz*.05/(abs(r.y)+.35)+.3, 0.).b; vec3 c = mix(uEnvG,uEnvH,smoothstep(-.4,.02,r.y)); return mix(c, uEnvS, smoothstep(mix(.12,-.3,ro), mix(.40,1.1,ro), r.y+(n-.5)*1.1*(1.-ro))); }
/*FDECL*/
void main(){
  if (dot(vLP,uCl.xyz)+uCl.w < 0.) discard;
  vec3 N0 = normalize(vN), V = normalize(cameraPosition-vWP); if (!gl_FrontFacing) N0 = -N0; vec3 N = N0;
  vec3 base = uColor*vIC; float spec = uSpec, rough = uRough, metal = uMetal, wet = uWet, glow = 0., flat_ = 0., alpha = uAlpha, sheen = 0., cav = 1., hgt = .5;
#ifdef MAPUV
  { vec2 mu = vUv*uMs MAPOFF; vec4 a = texture(tMa,mu), b = texture(tMb,mu); base *= mix(vec3(1.),a.rgb*2.,uMk.x); cav = a.a; hgt = b.a; rough = clamp(rough+(b.b-.6)*.8,.05,1.);
    vec3 dp1=dFdx(vWP), dp2=dFdy(vWP); vec2 du1=dFdx(vUv*uMs), du2=dFdy(vUv*uMs); vec3 dp2p=cross(dp2,N0), dp1p=cross(N0,dp1); vec3 T=dp2p*du1.x+dp1p*du2.x, B=dp2p*du1.y+dp1p*du2.y; float iv=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20)); vec2 m=(b.rg*2.-1.)*uMk.y; N = normalize(N0+T*iv*m.x+B*iv*m.y); }
#endif
#ifdef MAPTRI
  { vec3 q = vLP*uMs.x + fract(vPd*vec3(.371,.713,.137)), w = pow(abs(normalize(vLN)),vec3(5.)); w /= w.x+w.y+w.z; vec4 a = texture(tMa,q.zy)*w.x+texture(tMa,q.xz)*w.y+texture(tMa,q.xy)*w.z; vec4 bx = texture(tMb,q.zy), by = texture(tMb,q.xz), bz = texture(tMb,q.xy), b = bx*w.x+by*w.y+bz*w.z;
    base *= mix(vec3(1.),a.rgb*2.,uMk.x); cav = a.a; hgt = b.a; rough = clamp(rough+(b.b-.6)*.8,.05,1.); vec3 d = vec3(0.,bx.g*2.-1.,bx.r*2.-1.)*w.x+vec3(by.r*2.-1.,0.,by.g*2.-1.)*w.y+vec3(bz.r*2.-1.,bz.g*2.-1.,0.)*w.z; N = normalize(N0+mat3(modelMatrix)*d*uMk.y/length(modelMatrix[0].xyz)); }
#endif
  /*PAT*/
  base *= mix(1.,.72,wet); rough = mix(rough,.10,wet); spec = max(spec,wet*.8);
  float nl = dot(N,uSun), nv = max(dot(N,V),0.), wob = (fb(vWP*4.5)-.5)*.14;
  float sh = smoothstep(.34,.66,shadowAt(vSh)); if (uDap>0.) sh *= mix(1.,smoothstep(.22,.62,gobo(vWP,2.2)),uDap);
  float cl = smoothstep(-.03,.06, mix(nl,.6,flat_)+wob), lit = cl*sh;
  float grad = clamp(mix(nl,.62,flat_)*.5+.5,0.,1.);
  // shade: cool from the sky above, warm bounce from the deck below, never flat
  vec3 amb = uShT*mix(.72,1.14,clamp(N.y*.5+.55+wob,0.,1.)); vec3 shc = base*amb; float lum = dot(shc,vec3(.3,.6,.1)); shc = mix(vec3(lum),shc,1.12);
  shc += base*vec3(.20,.12,.06)*max(-N.y,0.) + uSky*(.06*pow(1.-nv,3.)+.05*base*max(N.y,0.));
  vec3 lc = base*uLit*mix(.80,1.07,smoothstep(.45,.95,grad));
  vec3 c = mix(shc, lc, lit);
  c = mix(c, min(base*1.10+.045, vec3(1.)), smoothstep(.70,.80,nl+wob)*sh*(1.-flat_)*.45);
  float term = smoothstep(.30,.0,abs(nl+wob-.03))*sh; c += uSss*base*vec3(1.,.34,.12)*(term*.28+(1.-lit)*.16);        // light bleeding through skin, leaf and meat at the edge of shade
  c *= mix(.45,1.,cav);
  for (int i=0;i<2;i++){ vec3 d = uFire[i].xyz-vWP; float r = length(d)+1e-3; float a = uFire[i].w/(1.+r*r*3.0); float k = clamp(dot(N,d/r)*.75+.32,0.,1.)*a;
    k = mix(k, floor(k*5.+.5+wob*2.)/5., .5); c += (base*1.05+.02)*uFireC*k*mix(.5,1.,cav); }
  // GGX lobe normalised to 1 at the peak, then cut: sharp anime glint on gloss, soft patch on rough
  vec3 Hh = normalize(uSun+V); float nh = max(dot(N,Hh),0.), a2 = pow(max(rough,.08),4.), dn = nh*nh*(a2-1.)+1.; float D = a2*a2/(dn*dn); float gli = smoothstep(.16,.46,D+wob*.35)*sh*step(0.,nl);
  float fr = .04+.96*pow(1.-nv,5.); vec3 ev = envc(reflect(-V,N),rough);
  c = mix(c, ev, clamp(fr*spec*(1.-rough)*1.1*(1.-metal),0.,.7)); c = mix(c, base*(ev*1.05+.12)*mix(.62,1.08,lit)+c*.15, metal);
  c += vec3(1.,.97,.90)*gli*spec*mix(1.05,.16,smoothstep(.12,.7,rough));
  c = mix(c, vec3(1.,.98,.93), sheen);
  c = mix(c, base*(1.+1.6*glow), clamp(glow,0.,1.));
  oC = vec4(c, alpha); oN = vec4(N*.35+N0*.65, (uLine>.5?vId:0.));
  /*OUT*/
}`;

const NOCLIP = new THREE.Vector4(0, 0, 0, 1); // userData.clip on a mesh = plane in its local space, e.g. to split a vegetable at the knife
let nextId = 10;
export const newId = (n = 1) => { if (nextId + n + 96 > 1980) nextId = 10; const i = nextId; nextId += n; return i; };
// baked maps, filled in by the world on first use
export const MAPS = {}; const need = [];
export const map = k => { if (!MAPS[k]) { MAPS[k] = { a: { value: null }, b: { value: null } }; need.push(k); } return MAPS[k]; };
// cel material. pat: name in PAT · map: name in MAPDEF · ms: repeats per unit · mk: [albedo, relief] · tri: project from three sides (no uv needed)
// rough / metal / wet / spec: surface response · p: vec4 pattern parameters (live: mat.uniforms.uP.value) · wind: sway
export function cel(color = '#ffffff', o = {}) {
  const pat = o.pat || (o.map ? 'none' : 'plain'), M = o.map && map(o.map), ms = o.ms ?? 1;
  const m = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, defines: { MAPOFF: o.map === 'leaf' ? '' : '+ fract(vPd*vec2(.371,.713))', ...(M ? { [o.tri ? 'MAPTRI' : 'MAPUV']: 1 } : {}), ...(o.wind ? { WIND: 1 } : {}) },
    uniforms: { ...U, uColor: { value: col(color) }, uP: { value: new THREE.Vector4(...(o.p || [0, 0, 0, 0])) }, uSpec: { value: o.spec ?? .15 }, uRough: { value: o.rough ?? .6 }, uMetal: { value: o.metal ?? 0 }, uWet: { value: o.wet ?? 0 }, uAlpha: { value: o.alpha ?? 1 }, uSss: { value: o.sss ?? 0 }, uWind: { value: o.wind ?? 0 },
      tMa: M ? M.a : { value: null }, tMb: M ? M.b : { value: null }, uMs: { value: new THREE.Vector2(...(Array.isArray(ms) ? ms : [ms, ms])) }, uMk: { value: new THREE.Vector2(...(o.mk || [1, .8])) },
      uId: { value: 0 }, uCl: { value: NOCLIP }, uLine: { value: o.line === false ? 0 : 1 }, ...(o.uniforms || {}) },
    vertexShader: VERT.replace('/*VDECL*/', o.vdecl || '').replace('/*VMOD*/', o.vmod || ''),
    fragmentShader: FRAG.replace('/*PAT*/', '{' + PAT[pat] + '}{' + (o.extra || '') + '}').replace('/*FDECL*/', o.fdecl || '').replace('/*OUT*/', o.alpha !== undefined ? 'oN = vec4(0.); oC.a = alpha;' : 'oC.a = glow;'),
    side: o.side ?? THREE.DoubleSide,
  });
  if (o.alpha !== undefined) { m.fragmentShader = m.fragmentShader.replace('void main(){', SOFT + '\nvoid main(){ if (gl_FragCoord.z > texture(tD,gl_FragCoord.xy/uRes).r) discard;'); Object.assign(m, { transparent: true, depthWrite: false, depthTest: false, ...BLEND.mix }); m.userData.layer = 2; }
  return m;
}
const SOFT = 'uniform sampler2D tD; uniform vec2 uRes, uNF; float zl(float d){ float z=d*2.-1.; return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x)); }';
const BL = (a, b, c, d) => ({ blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: a, blendDst: b, blendSrcAlpha: c, blendDstAlpha: d });
// alpha of the frame = glow for the bloom pyramid: ordinary cover hides it, fire adds to it
const BLEND = { mix: BL(THREE.SrcAlphaFactor, THREE.OneMinusSrcAlphaFactor, THREE.ZeroFactor, THREE.OneMinusSrcAlphaFactor), fire: BL(THREE.SrcAlphaFactor, THREE.OneMinusSrcAlphaFactor, THREE.OneFactor, THREE.OneMinusSrcAlphaFactor), add: BL(THREE.SrcAlphaFactor, THREE.OneFactor, THREE.ZeroFactor, THREE.OneFactor) };
// geometry needs aCol + aPid for the shared vertex shader
export function prep(g, c = [1, 1, 1], pid = 0) {
  const n = g.attributes.position.count;
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  if (!g.attributes.aCol) { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c, i * 3); g.setAttribute('aCol', new THREE.BufferAttribute(a, 3)); }
  if (!g.attributes.aPid) g.setAttribute('aPid', new THREE.BufferAttribute(new Float32Array(n).fill(pid), 1));
  return g;
}
export function mesh(g, mat, { shadow = true, id } = {}) {
  const m = new THREE.Mesh(prep(g), mat); m.userData.id = id ?? newId(8); m.castShadow = shadow; if (mat.userData.layer) { m.layers.set(mat.userData.layer); m.castShadow = false; }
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

// procedural instancing: one geometry, n placements. f(i, r) → { p, r, s, c } (r = seeded random); c multiplies the material colour
export function inst(geo, mat, n, f, { seed = 1, shadow = true, id } = {}) {
  const m = new THREE.InstancedMesh(prep(geo), mat, n), R = rng(seed), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), C = new THREE.Color(); let k = 0;
  for (let i = 0; i < n; i++) { const o = f(i, R); if (!o) continue; const s = o.s ?? 1; M.compose(V(...o.p), o.q || Q.setFromEuler(E.set(...(o.r || [0, 0, 0]))), Array.isArray(s) ? V(...s) : V(s, s, s)); m.setMatrixAt(k, M); const c = o.c; m.setColorAt(k, c ? (c.isColor ? c : C.setRGB(...c)) : C.setRGB(1, 1, 1)); k++; }
  m.count = k; m.castShadow = shadow; m.userData.id = id ?? newId(97); m.onBeforeRender = (r, s, c, g, mt) => { if (mt.uniforms && mt.uniforms.uId) { mt.uniforms.uId.value = m.userData.id; if (mt.uniforms.uCl) mt.uniforms.uCl.value = m.userData.clip || NOCLIP; mt.uniformsNeedUpdate = true; } };
  m.userData.at = (i, p, r, s) => { M.compose(V(...p), Q.setFromEuler(E.set(...(r || [0, 0, 0]))), Array.isArray(s) ? V(...s) : V(s ?? 1, s ?? 1, s ?? 1)); m.setMatrixAt(i, M); m.instanceMatrix.needsUpdate = true; };
  m.userData.set = (i, p, q, s) => { M.compose(V(...p), q, Array.isArray(s) ? V(...s) : V(s, s, s)); m.setMatrixAt(i, M); m.instanceMatrix.needsUpdate = true; };
  m.frustumCulled = false; return m;
}

// free shader. layer 0: opaque plate · layer 2 (any blend): particles drawn after ink and liquids, faded where they touch something (soft)
export function raw(frag, { uniforms = {}, vert, blend, side = THREE.DoubleSide, soft = .12 } = {}) {
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...U, ...uniforms }, side,
    vertexShader: vert || `out vec2 vUv; out vec3 vWP; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vWP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `precision highp float; precision highp sampler2D; layout(location=0) out vec4 oC; layout(location=1) out vec4 oN; in vec2 vUv; in vec3 vWP; uniform float uTime; ${NOISE}\n` + (blend
      ? `${SOFT}\n#define main fxmain\n${frag}\n#undef main\nvoid main(){ float zs=texture(tD,gl_FragCoord.xy/uRes).r; if(gl_FragCoord.z>zs) discard; fxmain(); ${soft ? `oC.a*=smoothstep(0.,${soft.toFixed(3)},zl(zs)-zl(gl_FragCoord.z));` : ''} }` : frag) });
  if (blend) { Object.assign(m, { transparent: true, depthWrite: false, depthTest: false, ...BLEND[blend] }); m.userData.layer = 2; }
  return m;
}
export const plane = (m, w, h, base = false) => { const g = new THREE.PlaneGeometry(w, h); if (base) g.translate(0, h / 2, 0); const o = new THREE.Mesh(g, m); o.castShadow = false; if (m.userData.layer) o.layers.set(m.userData.layer); return o; };

// ---------- liquids: refraction of the inked frame, absorption with depth, planar reflection, shaded surface ----------
// geo lies in XZ facing +y. dens: absorption per unit depth · body: colour of the deep liquid · height: GLSL height of p (vec2, local units), T = time
// surf: GLSL that may edit c (colour), a (cover 0..1), using p, d0 (depth under this pixel), sh, g (slope)
export function liquid(geo, { body = '#C6A878', tint = '#FFFFFF', dens = 6, refr = .05, refl = 1, bump = 1, mirror = true, height = '.5', surf = '', fdecl = '', uniforms = {}, rim = 1, p = [0, 0, 0, 0], world = false, spec = 1, rtint = '#FFFFFF', rmix = 0 } = {}) {
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, depthTest: false, depthWrite: false,
    uniforms: { ...U, tR: { value: null }, uRM: { value: new THREE.Matrix4() }, uBody: { value: col(body) }, uTint: { value: col(tint) }, uK: { value: new THREE.Vector4(dens, refr, mirror ? refl : 0, rim) }, uP: { value: new THREE.Vector4(...p) }, uSp: { value: spec }, uRt: { value: new THREE.Vector4(...col(rtint).toArray(), rmix) }, uBm: { value: bump }, ...uniforms },
    vertexShader: `uniform mat4 uShM,uRM; out vec3 vWP,vLP; out vec2 vUv; out vec4 vSh,vRc; void main(){ vUv=uv; vLP=position; vec4 w=modelMatrix*vec4(position,1.); vWP=w.xyz; vSh=uShM*w; vRc=uRM*w; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `precision highp float; precision highp sampler2D; layout(location=0) out vec4 oC; in vec3 vWP,vLP; in vec2 vUv; in vec4 vSh,vRc; uniform float uTime,uSp,uBm; uniform sampler2D tA,tR; uniform vec3 uBody,uTint,uLit,uShT,uFireC; uniform vec4 uK,uP,uRt,uFire[2];
${NOISE}\n${SHADOW}\n${SOFT}\n${fdecl}
float hf(vec2 p){ float T=uTime; return ${height}; }
void main(){
  vec2 sc=gl_FragCoord.xy/uRes; float zs=texture(tD,sc).r; if(gl_FragCoord.z>zs) discard;
  vec3 V=normalize(cameraPosition-vWP); vec2 p=${world ? 'vWP.xz' : 'vLP.xz'}; const float e=.02; float h=hf(p); vec2 g=vec2(hf(p+vec2(e,0.))-h,hf(p+vec2(0.,e))-h)/e*uBm; vec3 N=normalize(vec3(-g.x,1.,-g.y));
  vec3 F=-vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]); float z0=zl(gl_FragCoord.z), toD=V.y/max(dot(-V,F),.05); float d0=(zl(zs)-z0)*toD;
  vec2 u2=sc+(mat3(viewMatrix)*vec3(-g.x,0.,-g.y)).xy*uK.y*min(1.,d0*4.)*3./z0*vec2(1.7,1.); float z2=texture(tD,u2).r; if(z2<gl_FragCoord.z){ u2=sc; z2=zs; } float d=(zl(z2)-z0)*toD;
  float sh=smoothstep(.3,.7,shadowAt(vSh)); if(uDap>0.) sh*=mix(1.,smoothstep(.2,.65,gobo(vWP,2.6)),uDap); vec3 lt=mix(uShT*1.12,uLit,sh); for(int i=0;i<2;i++){ vec3 q=uFire[i].xyz-vWP; lt+=uFireC*uFire[i].w*.12/(1.+dot(q,q)*3.); }
  vec3 un=texture(tA,u2).rgb; float ab=1.-exp(-max(d,0.)*uK.x); vec3 c=mix(un*uTint,uBody*lt*(1.+(h-.5)*.35),ab); float a=0.;
  c=mix(c,c*1.22+.06*lt,smoothstep(.050,.012,d0)*uK.w*.75); c=mix(c,c*.72,smoothstep(.09,.06,d0)*smoothstep(.045,.06,d0)*uK.w*.5);      // meniscus: bright lip and thin dark ring where something breaks the surface
  ${surf}
  float nv=max(dot(N,V),0.), fr=.035+.965*pow(1.-nv,5.); vec2 rc=vRc.xy/vRc.w+vec2(g.x,g.y)*.06; vec3 rf=texture(tR,rc).rgb; rf=mix(rf,uRt.rgb*(.25+1.5*dot(rf,vec3(.3,.59,.11))),uRt.w); c=mix(c,rf,clamp(fr*uK.z,0.,.9)*(1.-a));
  vec3 Hh=normalize(uSun+V); float nh=max(dot(normalize(vec3(-g.x*1.6,1.,-g.y*1.6)),Hh),0.); c+=vec3(1.,.97,.9)*smoothstep(.972,.985,nh)*uSp*sh*.8*(1.-a);
  oC=vec4(c,0.);
}` });
  const o = new THREE.Mesh(geo, m); o.castShadow = false; o.layers.set(1); o.userData.liquid = m; o.userData.mirror = mirror; return o;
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
const HEAD = 'precision highp float; precision highp sampler2D; precision highp sampler3D; layout(location=0) out vec4 o; in vec2 vUv;\n';
const ZL = 'uniform vec2 uNF; float zl(float d){ float z=d*2.-1.; return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x)); }\n';
// contact shade: hemisphere of 12 taps on a spiral, half resolution
const AO = HEAD + ZL + `uniform sampler2D tN,tD; uniform vec2 uPj; uniform mat3 uVN; ${NOISE}
vec3 P(vec2 u){ float z=zl(texture(tD,u).r); return vec3((u*2.-1.)*uPj*z,-z); }
void main(){ vec4 n=texture(tN,vUv); float occ=0.; if(dot(n.xyz,n.xyz)>.2){ vec3 p=P(vUv), N=normalize(uVN*n.xyz); float a0=6.283*ign(gl_FragCoord.xy); const float R=.42; for(int i=0;i<12;i++){ float f=(float(i)+.5)/12., r=R*mix(f*f,f,.4), a=a0+float(i)*2.4; vec2 u=vUv+vec2(cos(a),sin(a))*r/(uPj*-p.z*2.); vec3 q=P(u)-p; float dd=dot(q,q); occ+=max(dot(q,N)-.012-.004*-p.z,0.)/(dd+.012)*sqrt(dd+.003)*smoothstep(R*R*2.2,R*R*.3,dd); } }
  o=vec4(clamp(1.-occ/12.*2.3,0.,1.)); }`;
const COMP = HEAD + ZL + `uniform sampler2D tC, tN, tD, tO; uniform vec2 res; uniform float lw; uniform vec3 ink; ${NOISE}
vec4 nn(vec2 u){ return texture(tN,u); } float dd(vec2 u){ return texture(tD,u).r; }
void main(){
  vec2 px = 1./res; vec4 C0 = texture(tC,vUv); vec3 c = C0.rgb; float z0=dd(vUv), k=zl(z0);
  vec2 ao2=vec2(1.6)*2.*px; float ao=(texture(tO,vUv+ao2*vec2(1.,1.)).r+texture(tO,vUv+ao2*vec2(-1.,1.)).r+texture(tO,vUv+ao2*vec2(1.,-1.)).r+texture(tO,vUv-ao2).r+texture(tO,vUv+ao2*vec2(2.4,0.)).r+texture(tO,vUv-ao2*vec2(2.4,0.)).r+texture(tO,vUv+ao2*vec2(0.,2.4)).r+texture(tO,vUv-ao2*vec2(0.,2.4)).r)/8.;
  float gl=clamp(C0.a,0.,1.); vec3 aoc=mix(vec3(.16,.12,.14),vec3(1.),smoothstep(0.,1.,ao)); c*=mix(aoc,vec3(1.),gl);
  float w = lw*(.70+.60*n2(vUv*vec2(13.,23.)))*clamp(7.5/k,.55,1.15);           // pen pressure: slow, static variation (never flickers); thinner far away
  vec2 ox=vec2(w,0.)*px, oy=vec2(0.,w)*px, d1=vec2(w,w)*.707*px, d2=vec2(w,-w)*.707*px;
  vec4 n0=nn(vUv); vec4 A=nn(vUv-ox),B=nn(vUv+ox),C=nn(vUv-oy),D=nn(vUv+oy),E=nn(vUv-d1),F=nn(vUv+d1),G=nn(vUv-d2),K=nn(vUv+d2);
  float idE = step(.5,abs(A.a-B.a)) + step(.5,abs(C.a-D.a)) + step(.5,abs(E.a-F.a)) + step(.5,abs(G.a-K.a));
  float e = smoothstep(.5,1.5,idE);
  if (n0.a > .5) {
    float s=(uNF.y-uNF.x)/(2.*uNF.y*uNF.x)*2.;   // reciprocal depth is linear on planes: laplacian = true steps only
    float lap = max(abs(dd(vUv-ox)+dd(vUv+ox)-2.*z0), abs(dd(vUv-oy)+dd(vUv+oy)-2.*z0))/s*k;
    e = max(e, smoothstep(.022,.045,lap));
    float same = step(abs(A.a-n0.a)+abs(B.a-n0.a)+abs(C.a-n0.a)+abs(D.a-n0.a),.5);
    float cr = max(max(1.-dot(A.xyz,B.xyz),1.-dot(C.xyz,D.xyz)), max(1.-dot(E.xyz,F.xyz),1.-dot(G.xyz,K.xyz)))*same;
    e = max(e, .8*smoothstep(.36,.66,cr));
  }
  e *= 1.-.85*gl; vec3 li = mix(ink, c*c*.35, .5);   // coloured ink: the line borrows the surface it sits on
  c = mix(c, li, clamp(e,0.,1.)*.93*(1.-smoothstep(9.,15.,k))); o = vec4(c,gl);
}`;
const COPY = HEAD + 'uniform sampler2D t; void main(){ o=texture(t,vUv); }';
// far-field blur: colour is pre-weighted by its own blur circle, so sharp things never smear outward
const HALF = HEAD + ZL + `uniform sampler2D t,tD; uniform vec2 tx; uniform vec3 uFc; float cc(vec2 u){ return clamp((zl(texture(tD,u).r)-uFc.x)/uFc.y,0.,1.)*uFc.z; }
void main(){ vec3 s=vec3(0.); float w=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 u=vUv+vec2(x,y)*tx; float k=cc(u); s+=min(texture(t,u).rgb,vec3(3.))*k; w+=k; } o=vec4(s/max(w,1e-3),w/9.); }`;
const DOF = HEAD + `uniform sampler2D t; uniform vec2 tx; uniform float uR; ${NOISE}
void main(){ vec4 c0=texture(t,vUv); vec3 s=c0.rgb*.2; float W=.2; float a0=ign(gl_FragCoord.xy)*6.283; for(int i=0;i<30;i++){ float f=sqrt((float(i)+.5)/30.), r=f*uR, a=float(i)*2.39996+a0*.35; vec4 q=texture(t,vUv+vec2(cos(a),sin(a))*r*tx); float w=smoothstep(r-1.5,r+1.,q.a*uR)*(.35+1.4*max(q.r,max(q.g,q.b))); s+=q.rgb*w; W+=w; } o=vec4(s/W,c0.a); }`;
// volumetric light: r = sun through canopy and set shadows, g = fire glow in smoke (closed-form point light along the ray)
const VOL = HEAD + ZL + `uniform sampler2D tD; uniform mat4 uShM,uIV; uniform vec2 uPj; uniform vec3 uCam; uniform vec4 uFire[2]; uniform vec4 uVo; uniform float uTime; ${NOISE}\n${SHADOW}
void main(){ float z=min(zl(texture(tD,vUv).r),17.); vec3 vd=vec3((vUv*2.-1.)*uPj,-1.); vec3 rd=(uIV*vec4(vd,0.)).xyz; float L=length(rd); rd/=L; float tm=z*L; const int NS=26; float dt=(tm-1.2)/float(NS), t=1.2+dt*ign(gl_FragCoord.xy), s=0.;
  if(uVo.x>0.) for(int i=0;i<NS;i++){ vec3 p=uCam+rd*t; vec4 q=uShM*vec4(p,1.); vec3 c=q.xyz/q.w*.5+.5; float v=(c.x>0.&&c.x<1.&&c.y>0.&&c.y<1.&&c.z<1.)?shTap(c.xy,c.z-.002):1.; float g=smoothstep(.30,.75,gobo(p,3.2)); float dn=exp(-max(p.y-uVo.y,0.)*uVo.z)*(.55+.9*fb(vec3(p.xz*.55+uTime*.06,p.y*.6-uTime*.05))); s+=v*g*dn*dt; t+=dt; }
  float f=0.; for(int i=0;i<2;i++){ vec3 q=uCam-uFire[i].xyz; float b=dot(rd,q), h=sqrt(max(dot(q,q)-b*b,1e-4)+.015); f+=uFire[i].w*(atan((tm+b)/h)-atan(b/h))/h; }
  vec2 fp=vUv*vec2(5.,9.); f*=.6+.8*fb(fp+vec2(0.,-uTime*.9)); o=vec4(s*uVo.x,f*uVo.w,0.,1.); }`;
const BLUR = HEAD + `uniform sampler2D t; uniform vec2 d; void main(){ vec4 s=vec4(0.); float W=0.; for(int i=-4;i<=4;i++){ float w=exp(-float(i*i)/7.); s+=w*texture(t,vUv+d*float(i)); W+=w; } o=s/W; }`;
// bloom pyramid: only what emits (alpha = glow) plus true glints feeds it
const BR = HEAD + `uniform sampler2D t; uniform vec2 tx; void main(){ vec3 s=vec3(0.); for(int y=0;y<2;y++) for(int x=0;x<2;x++){ vec4 c=texture(t,vUv+(vec2(x,y)-.5)*tx*2.); float l=max(c.r,max(c.g,c.b)); s+=c.rgb*(clamp(c.a,0.,1.)*1.15+.55*clamp((l-.98)*2.2,0.,1.)); } o=vec4(min(s*.25,vec3(4.)),1.); }`;
const DOWN = HEAD + `uniform sampler2D t; uniform vec2 tx; void main(){ vec3 s=texture(t,vUv).rgb*4.; for(int y=-1;y<=1;y+=2) for(int x=-1;x<=1;x+=2) s+=texture(t,vUv+vec2(x,y)*tx).rgb; o=vec4(s/8.,1.); }`;
const UP = HEAD + `uniform sampler2D t,t2; uniform vec2 tx; uniform vec3 k; void main(){ vec3 s=texture(t,vUv).rgb*4.; s+=2.*(texture(t,vUv+vec2(tx.x,0.)).rgb+texture(t,vUv-vec2(tx.x,0.)).rgb+texture(t,vUv+vec2(0.,tx.y)).rgb+texture(t,vUv-vec2(0.,tx.y)).rgb); s+=texture(t,vUv+tx).rgb+texture(t,vUv-tx).rgb+texture(t,vUv+tx*vec2(1.,-1.)).rgb+texture(t,vUv-tx*vec2(1.,-1.)).rgb; o=vec4(texture(t2,vUv).rgb+s/16.*k,1.); }`;
const FINAL = HEAD + ZL + `uniform sampler2D t,tDf,tV,tB,tD; uniform sampler3D tL; uniform vec2 tx; uniform vec3 uFc, uHzC, uSunC, uFireC; uniform vec4 uHz; uniform float vig, fade, bloom, expo; ${NOISE}
void main(){ vec2 h=tx*.5; vec3 c=(texture(t,vUv+vec2(-h.x,-h.y)).rgb+texture(t,vUv+vec2(h.x,-h.y)).rgb+texture(t,vUv+vec2(-h.x,h.y)).rgb+texture(t,vUv+h).rgb)*.25;
  float z=zl(min(min(texture(tD,vUv+vec2(h.x,0.)).r,texture(tD,vUv-vec2(h.x,0.)).r),min(texture(tD,vUv+vec2(0.,h.y)).r,texture(tD,vUv-vec2(0.,h.y)).r))); float cc=clamp((z-uFc.x)/uFc.y,0.,1.)*uFc.z; c=mix(c,texture(tDf,vUv).rgb,smoothstep(.04,.30,cc));
  float hz=(1.-exp(-max(z-uHz.x,0.)*uHz.y))*uHz.z; float l0=dot(c,vec3(.3,.6,.1)); c=mix(c,uHzC*(.70+.55*l0),hz);                       // air: far things lose contrast and take the colour of the sky
  vec4 v=texture(tV,vUv); c+=uSunC*v.r*(1.-.35*c)+uFireC*v.g*(1.-.3*c);
  c+=texture(tB,vUv).rgb*bloom; c*=expo; c=mix(c,.80+.20*tanh((c-.80)/.20),step(.80,c));                                                // roll-off keeps fire orange instead of clipping to yellow
  c=texture(tL,clamp(c,0.,1.)*(32./33.)+.5/33.).rgb;
  vec2 q=(vUv-vec2(.5,.48))*vec2(1.,.82); c*=1.-vig*smoothstep(.24,.74,length(q));
  c*=.982+.036*n2(gl_FragCoord.xy*.45); c+=(h1(gl_FragCoord.xy)-.5)/255.;                                                              // paper tooth: fixed to the sheet
  o=vec4(c*fade,1.); }`;

const DEF = { lut: 'day', expo: 1, vig: .34, bloom: .85, focus: null, dof: [5, 9, .30], haze: [11, .045, .16], hazeC: '#B4D8CE', shafts: .045, shaftY: 1.2, smoke: .012, sunC: '#FFE9B8', dap: 0, box: 3.6, look: [0, 0, 0] };
export function makeWorld(canvas, { ss = 1.5 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.autoClear = false;
  const w = Math.round(W * ss), h = Math.round(H * ss), HF = THREE.HalfFloatType;
  const RT = (a, b, o = {}) => new THREE.WebGLRenderTarget(Math.round(a), Math.round(b), { depthBuffer: false, type: HF, ...o });
  const near = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }, mip = { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping };
  const mrt = RT(w, h, { count: 2, depthBuffer: true, ...near }); mrt.textures[0].minFilter = mrt.textures[0].magFilter = THREE.LinearFilter; mrt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
  const inkRT = RT(w, h), fxRT = RT(w, h), aoRT = RT(w / 2, h / 2, { type: THREE.UnsignedByteType }), hfA = RT(W / 2, H / 2), hfB = RT(W / 2, H / 2), voA = RT(W / 4, H / 4), voB = RT(W / 4, H / 4);
  const LV = 5, dn = [...Array(LV)].map((_, i) => RT(W / (4 << i), H / (4 << i))), up = [...Array(LV - 1)].map((_, i) => RT(W / (4 << i), H / (4 << i)));
  const SH = 2048, sh = RT(SH, SH, { depthBuffer: true, type: THREE.UnsignedByteType, ...near }); sh.depthTexture = new THREE.DepthTexture(SH, SH, THREE.UnsignedIntType);
  const mir = [RT(W * .5, H * .5, { depthBuffer: true }), RT(W * .5, H * .5, { depthBuffer: true }), RT(W * .5, H * .5, { depthBuffer: true })];
  const shMat = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }), shCam = new THREE.OrthographicCamera(-4, 4, 4, -4, .5, 30); U.tSh.value = sh.depthTexture; U.uShTx.value = 1 / SH;
  const camera = new THREE.PerspectiveCamera(36, W / H, .1, 60), mCam = new THREE.PerspectiveCamera(); U.uNF.value.set(camera.near, camera.far); U.uRes.value.set(w, h); U.tA.value = inkRT.texture; U.tD.value = mrt.depthTexture;
  const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; qs.add(quad);
  const fs = (f, u) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'out vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: f });
  const v2 = (a, b) => ({ value: new THREE.Vector2(a, b) }), T = x => ({ value: x }), D = mrt.depthTexture, uPj = v2(1, 1);
  const pass = (m, rt) => { quad.material = m; renderer.setRenderTarget(rt); renderer.render(qs, qc); };
  // one-off bakes
  { const n = RT(1024, 1024, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping }), g = RT(512, 512, { type: THREE.UnsignedByteType, ...mip }); pass(fs(NOISESHEET, {}), n); pass(fs(GOBO, {}), g); U.tNs.value = n.texture; U.tGb.value = g.texture; }
  const bake = () => { while (need.length) { const k = need.pop(), d = MAPDEF[k], wr = d.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping, r = RT(1024, 1024, { type: THREE.UnsignedByteType, count: 2, ...mip, wrapS: wr, wrapT: wr, anisotropy: 4 }); pass(fs(bakeSrc(d), { uPx: T(1 / 1024) }), r); MAPS[k].a.value = r.textures[0]; MAPS[k].b.value = r.textures[1]; } };
  const luts = {}, lut = k => luts[k] || (luts[k] = (() => { const x = new THREE.Data3DTexture(makeLut(k, 33), 33, 33, 33); Object.assign(x, { format: THREE.RGBAFormat, type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, unpackAlignment: 1, needsUpdate: true }); return x; })());
  const mAO = fs(AO, { ...U, tN: T(mrt.textures[1]), tD: T(D), uPj, uVN: T(new THREE.Matrix3()) }), mComp = fs(COMP, { ...U, tC: T(mrt.textures[0]), tN: T(mrt.textures[1]), tD: T(D), tO: T(aoRT.texture), res: v2(w, h), lw: T(1.12 * ss), ink: T(col('#1A110E')) }), mCopy = fs(COPY, { t: T(inkRT.texture) });
  const uFc = T(V(8, 6, 1)), mHalf = fs(HALF, { ...U, t: T(fxRT.texture), tx: v2(.9 / W, .9 / H), uFc }), mDof = fs(DOF, { ...U, t: T(hfA.texture), tx: v2(2 / W, 2 / H), uR: T(11) });
  const mVol = fs(VOL, { ...U, uPj, uIV: T(new THREE.Matrix4()), uCam: T(V()), uVo: T(new THREE.Vector4()) }), mBlur = fs(BLUR, { t: T(null), d: v2(0, 0) });
  const mBr = fs(BR, { t: T(fxRT.texture), tx: v2(1 / W, 1 / H) }), mDn = fs(DOWN, { t: T(null), tx: v2(0, 0) }), mUp = fs(UP, { t: T(null), t2: T(null), tx: v2(0, 0), k: T(V(1, 1, 1)) });
  const mFin = fs(FINAL, { ...U, t: T(fxRT.texture), tDf: T(hfB.texture), tV: T(voA.texture), tB: T(up[0].texture), tL: T(null), tx: v2(1 / w, 1 / h), uFc, uHz: T(new THREE.Vector4()), uHzC: T(col('#fff')), uSunC: T(col('#fff')), vig: T(.3), fade: T(1), bloom: T(1), expo: T(1) });
  const world = { renderer, camera, mComp, mFin, look: DEF };
  const cp = V(), wp = V(), nY = V(0, 1, 0), tmp = V(), pl = new THREE.Plane(), v4 = new THREE.Vector4(), q4 = new THREE.Vector4(), rot = new THREE.Matrix4(), BIAS = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  // planar reflection: the scene seen from the camera mirrored in y = y0, near plane tilted onto the water
  const reflect = (scene, y0, rt) => {
    cp.setFromMatrixPosition(camera.matrixWorld); rot.extractRotation(camera.matrixWorld); const look = V(0, 0, -1).applyMatrix4(rot).add(cp);
    mCam.position.set(cp.x, 2 * y0 - cp.y, cp.z); mCam.up.set(0, 1, 0).applyMatrix4(rot).reflect(nY); look.y = 2 * y0 - look.y; mCam.lookAt(look); mCam.far = camera.far; mCam.updateMatrixWorld(); mCam.projectionMatrix.copy(camera.projectionMatrix);
    const tm = new THREE.Matrix4().multiplyMatrices(BIAS, mCam.projectionMatrix).multiply(mCam.matrixWorldInverse);
    pl.setFromNormalAndCoplanarPoint(nY, wp.set(0, y0, 0)).applyMatrix4(mCam.matrixWorldInverse); v4.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const pm = mCam.projectionMatrix, e = pm.elements;
    q4.set((Math.sign(v4.x) + e[8]) / e[0], (Math.sign(v4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); v4.multiplyScalar(2 / v4.dot(q4)); e[2] = v4.x; e[6] = v4.y; e[10] = v4.z + 1 - .003; e[14] = v4.w; mCam.projectionMatrixInverse.copy(pm).invert();
    mCam.layers.set(0); renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, mCam); return tm;
  };
  // look: point the shadow box follows
  world.render = (scene, t, opt = {}) => {
    const L = { ...DEF, ...opt }, lk = V(...L.look), s = L.box; U.uTime.value = t; U.uDap.value = L.dap; bake();
    Object.assign(shCam, { left: -s, right: s, top: s, bottom: -s }); shCam.position.copy(U.uSun.value).multiplyScalar(14).add(lk); shCam.lookAt(lk); shCam.updateProjectionMatrix(); shCam.updateMatrixWorld(); U.uShM.value.multiplyMatrices(shCam.projectionMatrix, shCam.matrixWorldInverse);
    const hid = [], liq = []; scene.traverseVisible(o => { if (o.isMesh) { if (!o.castShadow) hid.push(o); if (o.userData.liquid) liq.push(o); } });
    hid.forEach(o => o.visible = false); scene.overrideMaterial = shMat; renderer.setRenderTarget(sh); renderer.clear(); renderer.render(scene, shCam); scene.overrideMaterial = null; hid.forEach(o => o.visible = true);
    let mi = 0; for (const o of liq) if (o.userData.mirror && mi < mir.length) { o.getWorldPosition(tmp); const m = o.userData.liquid, rt = mir[mi++]; m.uniforms.uRM.value.copy(reflect(scene, tmp.y, rt)); m.uniforms.tR.value = rt.texture; }
    camera.layers.set(0); renderer.setRenderTarget(mrt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera);
    const th = Math.tan(camera.fov * Math.PI / 360); uPj.value.set(th * W / H, th); mAO.uniforms.uVN.value.setFromMatrix4(camera.matrixWorldInverse); pass(mAO, aoRT); pass(mComp, inkRT); pass(mCopy, fxRT);
    camera.layers.set(1); renderer.setRenderTarget(fxRT); renderer.render(scene, camera); camera.layers.set(2); renderer.render(scene, camera); camera.layers.set(0);
    const F = L.focus ? V(...L.focus) : lk, fz = F.sub(cp.setFromMatrixPosition(camera.matrixWorld)).dot(camera.getWorldDirection(tmp)); uFc.value.set(fz + L.dof[0], L.dof[1], L.dof[2]); pass(mHalf, hfA); pass(mDof, hfB);
    mVol.uniforms.uIV.value.copy(camera.matrixWorld); mVol.uniforms.uCam.value.setFromMatrixPosition(camera.matrixWorld); mVol.uniforms.uVo.value.set(L.shafts, L.shaftY, .28, L.smoke); pass(mVol, voA); for (let i = 0; i < 2; i++) { mBlur.uniforms.t.value = voA.texture; mBlur.uniforms.d.value.set(4 / W, 0); pass(mBlur, voB); mBlur.uniforms.t.value = voB.texture; mBlur.uniforms.d.value.set(0, 4 / H); pass(mBlur, voA); }
    pass(mBr, dn[0]); for (let i = 1; i < LV; i++) { mDn.uniforms.t.value = dn[i - 1].texture; mDn.uniforms.tx.value.set(1 / dn[i - 1].width, 1 / dn[i - 1].height); pass(mDn, dn[i]); }
    for (let i = LV - 2; i >= 0; i--) { const src = i === LV - 2 ? dn[LV - 1] : up[i + 1]; mUp.uniforms.t.value = src.texture; mUp.uniforms.t2.value = dn[i].texture; mUp.uniforms.tx.value.set(1 / src.width, 1 / src.height); mUp.uniforms.k.value.set(1, .80 - .05 * i, .62 - .08 * i); pass(mUp, up[i]); }   // wide rings drift to amber, like halation on film
    const f = mFin.uniforms; f.tL.value = lut(L.lut); f.vig.value = L.vig; f.bloom.value = L.bloom * .42; f.expo.value = L.expo; f.uHz.value.set(...L.haze, 0); f.uHzC.value.copy(col(L.hazeC)); f.uSunC.value.copy(col(L.sunC)); pass(mFin, null);
  };
  return world;
}
export function aim(world, pos, look, fov = 36, roll = 0) {
  const c = world.camera; c.position.set(...pos); c.up.set(Math.sin(roll), Math.cos(roll), 0); c.fov = fov; c.lookAt(...look); c.updateProjectionMatrix(); c.updateMatrixWorld();
}
