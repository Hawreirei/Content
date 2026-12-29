// Mesin "Garis Merah 3D": dunia tiga dimensi yang dicetak saring. Satu kamera, tanpa potongan.
// Tiap frame = beberapa sub-frame (blur gerak asli + tepi halus). Tiap sub-frame: bayangan -> warna+terang / normal+kedalaman+id -> cetak (garis tinta, titik raster, pelat meleset) -> tumpuk -> butir kertas.
import * as THREE from 'three';
export { THREE };
export const W = 1080, H = 1920, FPS = 30, TAU = Math.PI * 2;
export const C = { paper: '#E8E5DE', ink: '#16120F', red: '#EF3B1D', yellow: '#F4B61A', cream: '#FBF3DF', blue: '#2159BD', biruMuda: '#3F72CF', putih: '#FFFDF6' };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, prog = (t, a, d) => clamp((t - a) / d);
export const smooth = x => (x = clamp(x), x * x * (3 - 2 * x)), halus = x => (x = clamp(x), x * x * x * (x * (6 * x - 15) + 10)), outExpo = x => x >= 1 ? 1 : 1 - 2 ** (-10 * clamp(x)), inExpo = x => 1 - outExpo(1 - clamp(x)), inOutExpo = x => (x = clamp(x), x < .5 ? inExpo(2 * x) / 2 : .5 + outExpo(2 * x - 1) / 2);
export const outBack = (x, s = 2.2) => (x = clamp(x), 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2), inQuad = x => clamp(x) ** 2, inCubic = x => clamp(x) ** 3, outCubic = x => 1 - (1 - clamp(x)) ** 3;
export const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

THREE.ColorManagement.enabled = false;
const cv = document.getElementById('c');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: false, preserveDrawingBuffer: true, alpha: false }); R.setPixelRatio(1); R.setSize(W, H, false); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.autoClear = false; R.info.autoReset = false;
export const dunia = new THREE.Scene(), kam = new THREE.PerspectiveCamera(50, W / H, .02, 4000);
const hx = c => { const q = new THREE.Color(c); return V(q.r, q.g, q.b); };

// ---------- uniform bersama
const SHN = 2048, cahaya = new THREE.OrthographicCamera(-20, 20, 20, -20, 1, 120), shRT = new THREE.WebGLRenderTarget(SHN, SHN, { type: THREE.FloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
export const U = { uL: { value: V(.45, .8, .42).normalize() }, uSM: { value: new THREE.Matrix4() }, uSD: { value: shRT.texture }, uBy: { value: 1 }, uGelap: { value: V(0, 0, 1) }, uPusat: { value: V() }, uInk: { value: hx(C.ink) }, uLubang: { value: new THREE.Vector4(0, 0, 0, 0) }, uSenar: { value: new THREE.Vector4() } };
const VERT = `out vec3 vW,vN,vNv;out vec2 vUv;out float vZ;uniform vec4 uGetar;
void main(){vec3 p=position;
#ifdef SENAR
 float s=cos(clamp(p.x/uGetar.w,-1.,1.)*1.5708);p.y+=uGetar.x*s;p.z+=uGetar.y*s;
#endif
#ifdef USE_INSTANCING
 vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);vN=mat3(modelMatrix)*mat3(instanceMatrix)*normal;
#else
 vec4 w=modelMatrix*vec4(p,1.);vN=mat3(modelMatrix)*normal;
#endif
 vW=w.xyz;vUv=uv;vec4 v=viewMatrix*w;vNv=mat3(viewMatrix)*vN;vZ=-v.z;gl_Position=projectionMatrix*v;}`;
const FRAG = `precision highp float;precision highp int;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;in vec3 vW,vN,vNv;in vec2 vUv;in float vZ;
uniform vec3 uWarna,uL,uPusat,uInk,uGelap;uniform float uId,uRata,uKebal,uBy,uPakai;uniform sampler2D uPeta,uSD;uniform mat4 uSM;uniform vec4 uLubang,uP;
float dots(vec2 p,float d,float c){float a=.61;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;vec2 q=fract(p/c)-.5;float r=sqrt(clamp(d,0.,1.))*.76;return smoothstep(.09,-.09,length(q)-r);}
float teduh(vec3 w){vec4 s=uSM*vec4(w+uL*.03,1.);vec3 p=s.xyz*.5+.5;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)return 0.;return texture(uSD,p.xy).r<p.z-.0009?1.:0.;}
void main(){vec3 n=normalize(vN);bool dpn=gl_FrontFacing;if(!dpn)n=-n;vec3 col=uWarna;float id=uId,L,rata=uRata;
 if(uPakai>.5){vec4 q=texture(uPeta,vUv);if(q.a<.5)discard;col=q.rgb;}
#ifdef TAMBAH
 TAMBAH
#endif
 L=clamp(dot(n,uL)*.62+.46,0.,1.);L=max(L,0.);if(uBy>0.)L*=1.-.62*uBy*teduh(vW);L=mix(L,1.,rata);
 if(uGelap.x>0.&&uKebal<.5){float d=distance(vW,uPusat),k=clamp(uGelap.x*(1.+uGelap.z)-uGelap.z*smoothstep(uGelap.y,0.,d),0.,1.);k=clamp(k,0.,1.);col=mix(col,uInk,k>=.999?1.:dots(gl_FragCoord.xy,k*1.25,24.));if(k>.5)L=1.;if(k>=.999)id=0.;}
 o0=vec4(col,L);vec3 nv=normalize(vNv);if(!dpn)nv=-nv;o1=vec4(nv.xy,1./vZ,id);}`;
let nomor = 1; const semua = [];
// o: id (sama = tanpa garis di antaranya), rata (tanpa raster), kebal (tidak ikut gelap), tanpaGaris, peta (tekstur), tambah (potongan GLSL), senar
export function bahan(warna, o = {}) {
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, defines: { ...(o.senar ? { SENAR: 1 } : {}) }, uniforms: { ...U, uWarna: { value: hx(warna) }, uId: { value: (o.id ?? nomor++) + (o.tanpaGaris ? 500 : 0) }, uRata: { value: o.rata ?? 0 }, uKebal: { value: o.kebal ? 1 : 0 }, uPakai: { value: o.peta ? 1 : 0 }, uPeta: { value: o.peta || null }, uGetar: { value: new THREE.Vector4(0, 0, 0, 1) }, uP: { value: new THREE.Vector4() }, ...(o.u || {}) } });
  if (o.tambah) m.fragmentShader = (o.kepala || '').concat('') + FRAG.replace('#ifdef TAMBAH\n TAMBAH\n#endif', o.tambah).replace('void main(){', (o.fungsi || '') + '\nvoid main(){');
  m.userData.bayang = o.bayang ?? 1; semua.push(m); return m;
}
const mBayang = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: `out float z;void main(){
#ifdef USE_INSTANCING
 gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);
#else
 gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);
#endif
 z=gl_Position.z*.5+.5;}`, fragmentShader: `precision highp float;in float z;out vec4 o;void main(){o=vec4(z);}` });

// ---------- cetak
const gb = new THREE.WebGLRenderTarget(W, H, { count: 2, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); gb.textures[0].type = THREE.UnsignedByteType;
const ac = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
const tex = (n, isi, linear) => { const d = new Uint8Array(n * n * 4); isi(d, n); const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = linear ? THREE.LinearFilter : THREE.NearestFilter; t.needsUpdate = true; return t; };
const gelombang = tex(256, (d, n) => { const r = rng(9), o = []; for (let c = 0; c < 4; c++) { const g = [8, 16, 32].map(q => Array.from({ length: q * q }, r)); o.push((x, y) => { let s = 0, a = .55; g.forEach((v, i) => { const q = [8, 16, 32][i], u = x / n * q, w = y / n * q, i0 = Math.floor(u), j0 = Math.floor(w), fx = smooth(u - i0), fy = smooth(w - j0), G = (a, b) => v[(b % q) * q + a % q]; s += a * (lerp(lerp(G(i0, j0), G(i0 + 1, j0), fx), lerp(G(i0, j0 + 1), G(i0 + 1, j0 + 1), fx), fy)); a *= .5; }); return s / .96; }); } for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let c = 0; c < 4; c++) d[(y * n + x) * 4 + c] = 255 * o[c](x, y); }, true);
const butir = tex(512, (d, n) => { const r = rng(4); for (let i = 0; i < n * n * 4; i++) d[i] = 128 + (r() + r() - 1) * 105; }, true);
export const lapis = Object.assign(document.createElement('canvas'), { width: W, height: H }), g2 = lapis.getContext('2d'); const tLapis = new THREE.CanvasTexture(lapis); tLapis.minFilter = tLapis.magFilter = THREE.LinearFilter; tLapis.generateMipmaps = false; tLapis.premultiplyAlpha = true;
const layar = f => { const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, vertexShader: 'out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', ...f }), s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m)); return [s, m]; };
const kamL = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const [sCetak, mCetak] = layar({ transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
  uniforms: { a: { value: gb.textures[0] }, b: { value: gb.textures[1] }, nz: { value: gelombang }, lp: { value: tLapis }, bobot: { value: 1 }, seed: { value: 0 }, inv: { value: new THREE.Matrix4() }, ky: { value: 1 }, ink: { value: hx(C.ink) }, kertas: { value: hx(C.paper) }, krem: { value: hx(C.cream) }, tebal: { value: 3.2 }, adaL: { value: 0 }, malam: { value: 0 }, langitBawah: { value: hx(C.ink) } },
  fragmentShader: `precision highp float;in vec2 u;out vec4 o;uniform sampler2D a,b,nz,lp;uniform float bobot,seed,ky,tebal,adaL,malam;uniform mat4 inv;uniform vec3 ink,kertas,krem,langitBawah;const vec2 px=vec2(1./${W}.,1./${H}.);
float dots(vec2 p,float d,float c){float t=.61;p=mat2(cos(t),-sin(t),sin(t),cos(t))*p;vec2 q=fract(p/c)-.5;float r=sqrt(d)*.62;return smoothstep(.09,-.09,length(q)-r);}
vec3 langit(vec2 q){vec4 f=inv*vec4(q*2.-1.,1.,1.),n=inv*vec4(q*2.-1.,-1.,1.);vec3 d=normalize(f.xyz/f.w-n.xyz/n.w);return malam<-.5||malam<.5&&d.y>(ky>0.?-.02:0.)?kertas:langitBawah;}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){vec2 k=texture(nz,u*vec2(1.9,3.4)+seed*vec2(.37,.71)).rg-.5,k2=texture(nz,u*vec2(9.,16.)+seed*vec2(.13,.57)).ba-.5;vec2 q=u+(k*9.+k2*4.5)*px;
 vec4 c=texture(b,q);vec2 mp=vec2(4.5,-3.5)*px;vec4 w=texture(a,q-mp);float idw=texture(b,q-mp).w;vec3 col=idw<.5?langit(q-mp):w.rgb;float L=idw<.5?1.:w.a;
 // raster: gelap = titik tinta makin besar; benda hitam dibalik jadi titik krem
 float lm=lum(col);if(lm>.13)col=mix(col,ink,.92*dots(gl_FragCoord.xy,clamp((1.-L)*1.05-.075,0.,1.),11.));else if(idw>.5)col=mix(col,mix(col,krem,.55),dots(gl_FragCoord.xy,clamp((L<.999?L:0.)*.42-.06,0.,1.),11.));
 // garis tinta: beda benda, beda kedalaman, lipatan
 float r=tebal*(.72+1.1*(k.x+.5)*.62+.5*k2.x),e=0.,kr=0.;for(int i=0;i<4;i++){float t=float(i)*.7854;vec2 d=vec2(cos(t),sin(t))*r*px;vec4 p=texture(b,q+d),m=texture(b,q-d);
  for(int j=0;j<2;j++){vec4 s=j==0?p:m;if(abs(s.w-c.w)>.5){float dp=c.z>=s.z?c.w:s.w;if(dp<499.){e=1.;vec2 qs=j==0?q+d:q-d;vec3 cs=s.w<.5?langit(qs):texture(a,qs).rgb,cc=c.w<.5?langit(q):texture(a,q).rgb;if(max(lum(cs),lum(cc))<.13)kr=1.;}}}
  if(c.w<499.&&c.w>.5&&abs(p.w-c.w)<.5&&abs(m.w-c.w)<.5){if(c.z>.012&&abs(p.z+m.z-2.*c.z)>.05*c.z){e=1.;if(lum(texture(a,q).rgb)<.13)kr=1.;}}
  vec2 d2=d*.55;vec4 p2=texture(b,q+d2),m2=texture(b,q-d2);if(c.w<499.&&c.w>.5&&abs(p2.w-c.w)<.5&&abs(m2.w-c.w)<.5&&length(p2.xy-m2.xy)>.55){if(e<.5&&lum(texture(a,q).rgb)<.13)kr=1.;e=max(e,.96);}}
 col=mix(col,kr>.5?mix(ink,krem,.85):ink,e);
 if(adaL>.5){vec4 l=texture(lp,q);col=col*(1.-l.a)+l.rgb;}
 o=vec4(col*bobot,bobot);}` });
const [sAkhir, mAkhir] = layar({ uniforms: { a: { value: ac.texture }, bt: { value: butir }, f: { value: 0 }, off: { value: V() }, tint: { value: hx(C.ink) }, gel: { value: 0 } },
  fragmentShader: `precision highp float;in vec2 u;out vec4 o;uniform sampler2D a,bt;uniform float f,gel;uniform vec3 off;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c=texture(a,u).rgb;vec2 p=(u-vec2(.6,.66))*vec2(1.,1.78);float r=length(p);c*=mix(1.+.05*(1.-smoothstep(0.,.5,r)),.80,smoothstep(.25,1.5,r));
 vec3 n=vec3(texture(bt,gl_FragCoord.xy/820.+off.xy).r);vec3 ov=mix(2.*c*n,1.-2.*(1.-c)*(1.-n),step(.5,c));c=mix(c,ov,.30);
 for(int i=0;i<3;i++){float s=f*7.3+float(i)*3.1;if(h(vec2(s,1.))>.45)continue;vec2 d=(u-vec2(h(vec2(s,2.)),h(vec2(s,3.))))*vec2(1080.,1920.);float an=h(vec2(s,4.))*3.;d=mat2(cos(an),-sin(an),sin(an),cos(an))*d;float e=length(d/vec2(2.+4.*h(vec2(s,5.)),1.+2.*h(vec2(s,6.))));c=mix(c,i==0?vec3(1.,.98,.92):vec3(.08,.05,.04),.5*smoothstep(1.2,.8,e));}
 o=vec4(c,1.);}` });

// ---------- satu frame. atur(t) menata dunia dan mengembalikan {tepi:[pusat bayangan, setengah lebar]}
export function gambar(t, f, atur, tulis, N) {
  g2.clearRect(0, 0, W, H); const ada = tulis ? tulis(t, f) : false; mCetak.uniforms.adaL.value = ada ? 1 : 0; if (ada) tLapis.needsUpdate = true;
  mCetak.uniforms.seed.value = Math.floor(t * 12 + 1e-6) % 4 + 1; R.setRenderTarget(ac); R.setClearColor(0, 0); R.clear();
  const rana = .55 / FPS;
  for (let i = 0; i < N; i++) {
    const ts = t + rana * (i + .5) / N - rana / 2, s = atur(Math.max(0, ts)); dunia.updateMatrixWorld();
    mCetak.uniforms.malam.value = s.malam || 0; if (s.bayang) { const [p, b] = s.bayang; cahaya.left = cahaya.bottom = -b; cahaya.right = cahaya.top = b; cahaya.position.copy(p).addScaledVector(U.uL.value, 60); cahaya.up.set(0, 0, 1); cahaya.lookAt(p); cahaya.updateMatrixWorld(); cahaya.updateProjectionMatrix(); U.uSM.value.multiplyMatrices(cahaya.projectionMatrix, cahaya.matrixWorldInverse); U.uBy.value = 1;
      const off = []; dunia.traverseVisible(m => { if (m.isMesh && !(Array.isArray(m.material) ? m.material[0] : m.material).userData.bayang) { m.visible = false; off.push(m); } });
      dunia.overrideMaterial = mBayang; R.setRenderTarget(shRT); R.setClearColor(0xffffff, 1); R.clear(); R.render(dunia, cahaya); dunia.overrideMaterial = null; off.forEach(m => m.visible = true);
    } else U.uBy.value = 0;
    kam.setViewOffset(W, H, ((i * .618 + .25) % 1) - .5, (i + .5) / N - .5, W, H); kam.updateProjectionMatrix(); kam.updateMatrixWorld();
    R.setRenderTarget(gb); R.setClearColor(0, 0); R.clear(); R.render(dunia, kam);
    mCetak.uniforms.bobot.value = 1 / N; mCetak.uniforms.inv.value.multiplyMatrices(kam.matrixWorld, kam.projectionMatrixInverse); mCetak.uniforms.ky.value = kam.position.y; R.setRenderTarget(ac); R.render(sCetak, kamL);
  }
  const r = rng(f + 5); mAkhir.uniforms.off.value.set(r(), r(), 0); mAkhir.uniforms.f.value = f; R.setRenderTarget(null); R.render(sAkhir, kamL);
}

// ---------- huruf 3D
let HRF; export const muatHuruf = async () => { HRF = await (await fetch('assets/huruf.json')).json(); };
export const lebar = (s, uk = 1, tr = -.04) => [...s].reduce((a, c) => a + (c === ' ' ? .3 : HRF[c].w) + tr, -tr) * uk;
export function bentuk(s, uk, x0 = 0, y0 = 0, tr = -.04) { const out = []; let x = x0; for (const c of s) { if (c !== ' ') { const p = new THREE.ShapePath(); for (const [o, ...a] of HRF[c].d) { const q = a.map((v, i) => i % 2 ? y0 + v * uk : x + v * uk); o === 'M' ? p.moveTo(...q) : o === 'L' ? p.lineTo(...q) : o === 'Q' ? p.quadraticCurveTo(...q) : p.bezierCurveTo(...q); } out.push(...p.toShapes()); } x += ((c === ' ' ? .3 : HRF[c].w) + tr) * uk; } return out; }
// teks berdiri menghadap +z, garis dasar di y = 0. o: rata 'kiri|tengah|kanan', tebal, sisi (warna samping)
export function teks(s, uk, warna, o = {}) {
  const w = lebar(s, uk, o.tr), x = o.rata === 'kiri' ? 0 : o.rata === 'kanan' ? -w : -w / 2, d = o.tebal ?? uk * .22, G = new THREE.ExtrudeGeometry(bentuk(s, uk, x, 0, o.tr), { depth: d, bevelEnabled: false, curveSegments: o.seg ?? 7 }); G.translate(0, 0, -d);
  const id = o.id ?? nomor++, m = new THREE.Mesh(G, [bahan(warna, { rata: 1, id, ...o.b }), bahan(o.sisi || warna, { id, ...o.b })]); m.userData.w = w; return m;
}
export const kotak = (w, h, d, warna, o) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d, o?.senar ? 80 : 1, 1, 1), warna.isMaterial ? warna : bahan(warna, o));
export const grup = (...a) => { const g = new THREE.Group(); a.length && g.add(...a); return g; };
export const taruh = (m, x, y, z) => (m.position.set(x, y, z), m);

// ---------- kamera: daftar ambilan yang saling melebur, tidak pernah terpotong. fn(t) -> {p, ke, atas, miring, f}; lengkung = belokan jalur, pandang(t) = titik yang tetap ditatap selama melebur
const M4 = new THREE.Matrix4(), Q0 = new THREE.Quaternion();
const jadi = s => { M4.lookAt(s.p, s.ke, s.atas || V(0, 1, 0)); const q = new THREE.Quaternion().setFromRotationMatrix(M4); if (s.miring) q.multiply(Q0.setFromAxisAngle(V(0, 0, 1), s.miring)); return { p: s.p.clone(), q, f: s.f }; };
// slerp yang arah putarnya ditetapkan sekali per perpindahan: kalau dua arah kamera hampir berlawanan, slerp biasa bisa berganti arah di tengah jalan
function putar(A, i, q0, q1, e) { const a = A[i], r = a.acuan ||= (() => { const x = jadi(A[i - 1].fn(a.a)).q.clone(), y = jadi(a.fn(a.a + a.d)).q.clone(); if (x.dot(y) < 0) y.set(-y.x, -y.y, -y.z, -y.w); return [x, y]; })();
  const sj = (q, w) => { const k = q.dot(w) < 0 ? -1 : 1; return [q.x * k, q.y * k, q.z * k, q.w * k]; }, u = sj(q0, r[0]), v = sj(q1, r[1]), c = clamp(u.reduce((m, x, j) => m + x * v[j], 0), -1, 1), o = Math.acos(c), n = Math.sin(o), f = n < 1e-4 ? [1 - e, e] : [Math.sin((1 - e) * o) / n, Math.sin(e * o) / n]; return new THREE.Quaternion(...u.map((x, j) => x * f[0] + v[j] * f[1])).normalize(); }
export function kamera(A, t) { let i = Math.max(0, A.findLastIndex(a => t >= a.a)), s = jadi(A[i].fn(t)); const a = A[i]; if (i && t < a.a + a.d) { const e = (a.e || halus)(prog(t, a.a, a.d)), z = jadi(A[i - 1].fn(t)); s.p.lerpVectors(z.p, s.p, e); if (a.lengkung) s.p.addScaledVector(a.lengkung, Math.sin(Math.PI * e)); s.q = putar(A, i, z.q, s.q, (a.eq || a.e || halus)(prog(t, a.a, a.dq || a.d))); s.f = Math.exp(lerp(Math.log(z.f), Math.log(s.f), e));
    if (a.pandang && e > 0 && e < 1) { const k = a.pandang(t), up = V(0, 1, 0).applyQuaternion(s.q); M4.lookAt(s.p, k, up); s.q.slerp(new THREE.Quaternion().setFromRotationMatrix(M4), Math.sin(Math.PI * e) ** .5); } }
  kam.position.copy(s.p); kam.quaternion.copy(s.q); kam.fov = s.f; return s; }
export const proyeksi = p => { const v = p.clone().project(kam); return [(v.x + 1) * W / 2, (1 - v.y) * H / 2, v.z]; };
