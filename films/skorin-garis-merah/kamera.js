// Kamera sungguhan untuk gaya Garis Merah: lembar cetak 2D ditaruh di ruang 3D (WebGL kecil, tanpa pustaka), garis merah digambar di atasnya dengan proyeksi yang sama.
// Dimuat sesudah gaya.js. Satuan dunia = piksel pada zoom 1. x ke kanan, y ke bawah, z ke arah penonton.
// lensa({x,y,z,zoom,yaw,pitch,roll,f,sx,sy}): titik (x,y,z) jatuh di layar (sx,sy). pitch > 0 = ujung atas menjauh. f kecil = lensa lebar, f besar = tele; zoom tetap + f berubah = dolly zoom.
const GLK = Object.assign(document.createElement('canvas'), { width: W, height: H }), gl = GLK.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
const NEAR = 30, RAD = Math.PI / 180; let KM = null;
(() => { const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }, p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec4 p;attribute vec2 u;varying vec2 v;void main(){gl_Position=p;v=u;}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision highp float;varying vec2 v;uniform sampler2D s;uniform float a;uniform vec3 m;void main(){vec4 c=texture2D(s,v)*a;gl_FragColor=vec4(mix(c.rgb,m*c.a,0.),c.a);}'));
  gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); const P = gl.getAttribLocation(p, 'p'), U = gl.getAttribLocation(p, 'u'); gl.enableVertexAttribArray(P); gl.enableVertexAttribArray(U); gl.vertexAttribPointer(P, 4, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(U, 2, gl.FLOAT, false, 24, 16);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.viewport(0, 0, W, H); gl.uA = gl.getUniformLocation(p, 'a'); })();

function lensa(o) { const k = { x: 0, y: 0, z: 0, zoom: 1, yaw: 0, pitch: 0, roll: 0, f: 2400, sx: 540, sy: 800, ...o }; for (const n of ['yaw', 'pitch', 'roll']) { k['c' + n] = Math.cos(k[n] * RAD); k['s' + n] = Math.sin(k[n] * RAD); } k.d = k.f / k.zoom; return KM = k; }
function lihat([px, py, pz = 0]) { const k = KM, x = px - k.x, y = py - k.y, z = pz - k.z, x1 = x * k.cyaw + z * k.syaw, z1 = -x * k.syaw + z * k.cyaw, y2 = y * k.cpitch - z1 * k.spitch, z2 = y * k.spitch + z1 * k.cpitch; return [x1 * k.croll - y2 * k.sroll, x1 * k.sroll + y2 * k.croll, k.d - z2]; }   // ruang kamera; [2] = jarak
const layar = p => { const [x, y, w] = lihat(p), s = KM.f / Math.max(NEAR, w); return [KM.sx + x * s, KM.sy + y * s, s, w]; };                    // [x, y, skala, jarak] di layar
const campur = (a, b, k) => { const o = {}; for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) { const d = { x: 0, y: 0, z: 0, zoom: 1, yaw: 0, pitch: 0, roll: 0, f: 2400, sx: 540, sy: 800 }[n]; const u = a[n] ?? d, v = b[n] ?? d; o[n] = n === 'zoom' || n === 'f' ? u * (v / u) ** k : lerp(u, v, k); } return o; };   // zoom dan f berubah secara geometris supaya terasa rata
function rel(KK, t) { let i = Math.max(0, KK.findLastIndex(k => t >= k[0])); if (!i) return KK[0][1]; const [t0, b, d = .5, e = smooth] = KK[i]; return campur(rel(KK.slice(0, i), t0), b, e(prog(t, t0, d))); }   // jalur kamera: [[waktu, posisi, lama, kurva], ...]

// ---------- lembar
const isiTex = (T, fn) => { const q = T.q; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, T.cv.width, T.cv.height); q.scale(T.s, T.s); fn(q); gl.bindTexture(gl.TEXTURE_2D, T.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, T.cv); gl.generateMipmap(gl.TEXTURE_2D); return T; };
function lembar(w, h, fn, s = 1) { const cv = Object.assign(document.createElement('canvas'), { width: Math.round(w * s), height: Math.round(h * s) }), tex = gl.createTexture(), an = gl.getExtension('EXT_texture_filter_anisotropic'); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); return isiTex({ cv, tex, w, h, s, q: cv.getContext('2d'), kunci: '' }, fn || (() => {})); }
const segar = (T, kunci, fn) => { if (T.kunci !== kunci) { T.kunci = kunci; isiTex(T, fn); } return T; };                                             // gambar ulang hanya bila isinya berubah
const polos = {}, warnaTex = c => polos[c] ??= lembar(4, 4, q => { q.fillStyle = c; q.fillRect(0, 0, 4, 4); });
function empat(T, P4, o = {}) { // P4: kiri atas, kanan atas, kanan bawah, kiri bawah (titik dunia)
  const [u0, v0, u1, v1] = o.uv || [0, 0, 1, 1], UV = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], ax = KM.sx / W * 2 - 1, ay = KM.sy / H * 2 - 1, V = P4.map((p, i) => { const [x, y, w] = lihat(p); return [ax * w + 2 / W * KM.f * x, -(ay * w + 2 / H * KM.f * y), w - 2 * NEAR, w, ...UV[i]]; });
  gl.bindTexture(gl.TEXTURE_2D, T.tex); gl.uniform1f(gl.uA, o.a ?? 1); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 1, 2, 0, 2, 3].flatMap(i => V[i])), gl.STREAM_DRAW); gl.drawArrays(gl.TRIANGLES, 0, 6);
}
function sudut(o, w, h) { // empat sudut lembar: putar rz (di bidangnya), rx, ry, lalu geser. ax, ay = titik jangkar 0..1
  const { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, k = 1, ax = .5, ay = .5 } = o, [cz, sz, cx, sx, cy, sy] = [rz, rz, rx, rx, ry, ry].map((v, i) => i % 2 ? Math.sin(v * RAD) : Math.cos(v * RAD));
  return (p => [[0, 0], [1, 0], [1, 1], [0, 1]].map(p))(([u, v]) => { const a = (u - ax) * w * k, b = (v - ay) * h * k, X1 = a * cz - b * sz, Y1 = a * sz + b * cz, Y2 = Y1 * cx, Z2 = Y1 * sx; return [x + X1 * cy + Z2 * sy, y + Y2, z - X1 * sy + Z2 * cy]; });
}
const taruh = (T, o = {}) => empat(T, sudut(o, o.w ?? T.w, o.h ?? T.h), o);
const titikDi = (o, w, h, u, v) => { const [a, b, , d] = sudut(o, w, h); return [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * u + (d[i] - a[i]) * v); };            // titik (u, v) 0..1 di atas lembar
const hadap = P4 => { const [a, b, c] = P4.map(layar); return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0; };
function balok(o) { // o: x, y (tengah), z, w, h, d, ry, depan, belakang (lembar), sisi, atas (warna)
  const { w, h, d } = o, r = (o.ry || 0) * RAD, c = Math.cos(r), s = Math.sin(r), P = (a, b, e) => [o.x + a * w / 2 * c + e * d / 2 * s, o.y + b * h / 2, (o.z || 0) - a * w / 2 * s + e * d / 2 * c];
  const muka = [[P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1), o.depan], [P(1, -1, -1), P(-1, -1, -1), P(-1, 1, -1), P(1, 1, -1), o.belakang || o.depan], [P(1, -1, 1), P(1, -1, -1), P(1, 1, -1), P(1, 1, 1), o.sisi], [P(-1, -1, -1), P(-1, -1, 1), P(-1, 1, 1), P(-1, 1, -1), o.sisi], [P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1), P(-1, -1, 1), o.atas || o.sisi], [P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1), o.sisi]];
  for (const [a, b, e, f, T] of muka) if (hadap([a, b, e, f])) empat(typeof T === 'string' ? warnaTex(T) : T, [a, b, e, f], o);
}
function panggung(fn) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); fn(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(GLK, 0, 0); g.restore(); }

// ---------- garis di ruang: tebalnya ikut jarak. k 0..1 menurut panjang di ruang
function garis3(pts, k, col, w, o = {}) {
  if (k <= 0) return; const D = pts.slice(1).map((p, i) => Math.hypot(...[0, 1, 2].map(j => (p[j] || 0) - (pts[i][j] || 0)))), tot = D.reduce((a, b) => a + b, 0); let sisa = tot * clamp(k), dari = tot * (o.dari || 0), lalu = 0; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = col; g.lineCap = o.cap || 'round';
  for (let i = 0; i < D.length && lalu < sisa; i++) { const a = clamp((dari - lalu) / (D[i] || 1)), b = clamp((sisa - lalu) / (D[i] || 1)); lalu += D[i]; if (b <= a) continue; const P = u => [0, 1, 2].map(j => lerp(pts[i][j] || 0, pts[i + 1][j] || 0, u)), A = layar(P(a)), B = layar(P(b)); if (A[3] < NEAR * 1.2 || B[3] < NEAR * 1.2 || (o.pilih && !o.pilih((A[3] + B[3]) / 2))) continue; g.lineWidth = Math.max(1.5, w * (A[2] + B[2]) / 2); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); }
  g.restore();
}
const lurus = (a, b, n = 48) => Array.from({ length: n + 1 }, (_, i) => [0, 1, 2].map(j => lerp(a[j] || 0, b[j] || 0, i / n)));
const senar = (pts, u, amp, mode = 1, arah = 1) => { const e = u < 0 ? 0 : amp * Math.exp(-u * 3.4) * Math.cos(u * TAU * 8.3), n = pts.length - 1; return pts.map((p, i) => p.map((v, j) => j === arah ? v + e * Math.sin(mode * Math.PI * i / n) : v)); };   // garis merah sebagai senar: dipetik pada u = 0, bergetar lalu diam

// ---------- lensa: bidang fokus sempit (miniatur) dan gerak kabur sungguhan (beberapa sub-frame dirata-rata)
const LB = Object.assign(document.createElement('canvas'), { width: W, height: H }), qb = LB.getContext('2d'), LA = Object.assign(document.createElement('canvas'), { width: W, height: H }), qa = LA.getContext('2d');
function fokus(y0, y1, r = 9, lunak = 260) { qb.globalCompositeOperation = 'source-over'; qb.filter = `blur(${r}px)`; qb.drawImage(L, 0, 0); qb.filter = 'none'; qb.globalCompositeOperation = 'destination-out'; const G = qb.createLinearGradient(0, y0 - lunak, 0, y1 + lunak), s = y1 - y0 + 2 * lunak; G.addColorStop(0, 'rgba(0,0,0,0)'); G.addColorStop(lunak / s, '#000'); G.addColorStop(1 - lunak / s, '#000'); G.addColorStop(1, 'rgba(0,0,0,0)'); qb.fillStyle = G; qb.fillRect(0, 0, W, H); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(LB, 0, 0); g.restore(); }
window.renderAt = t => { // FILM.adegan: [[mulai, fungsi], ...]; FILM.gerak: [[dari, sampai, jumlah sub-frame, bukaan 0..1], ...]
  const N = Math.round(DUR * FPS), f = Math.round(t * FPS) % N; t = f / FPS; let b = 0; for (const [a, v] of FILM.blur) if (t >= a - .001 && t < a + .2) b = Math.max(b, v * (1 - (t - a) / .2) ** 2);
  const i = FILM.adegan.findLastIndex(a => t >= a[0] - 1e-6), isi = FILM.adegan[i][1], akhir = (FILM.adegan[i + 1]?.[0] ?? DUR) - 1e-4, [, , n = 1, buka_ = .5] = FILM.gerak.find(([a, z]) => t >= a - 1e-6 && t < z) || [];
  for (let j = 0; j < n; j++) { bersih(); isi(Math.min(akhir, t + j / n * buka_ / FPS), f); if (n > 1) { qa.globalAlpha = 1 / (j + 1); qa.drawImage(L, 0, 0); } }
  bersih(); if (n > 1) g.drawImage(LA, 0, 0); const q = FILM.getar?.(t) ?? 7; document.querySelectorAll('feDisplacementMap').forEach(e => e.setAttribute('scale', q)); finish(f, f < 3 ? 0 : b, t);
};
const FILMscene = (t, f) => FILM.adegan.findLast(a => t >= a[0] - 1e-6)[1](t, f);

// ---------- huruf di lembar (konteks bebas) dan catatan untuk --baca
const KT = Object.assign(document.createElement('canvas'), { width: 2, height: 2 }).getContext('2d');
function huruf(q, s, x, y, size, col, o = {}) { q.save(); q.font = `${o.w || 800} ${size}px ${o.font || (o.w ? 'JakartaV' : 'Jakarta')}`; q.letterSpacing = (o.ls ?? (o.font ? 0 : -.04)) * size + 'px'; q.wordSpacing = (o.font || o.w ? 0 : .1 * size) + 'px'; q.textAlign = o.align || 'left'; q.textBaseline = o.base || 'alphabetic'; q.fillStyle = col; const w = q.measureText(s).width; if (o.k !== 0) q.fillText(s, x, y); q.restore(); return w; }
const lebar = (s, size, o = {}) => huruf(KT, s, 0, 0, size, '#000', { ...o, k: 0 });
const catat = (s, p, size, w) => { if (!window.__TXT) return; const [x, y, k] = layar(p); window.__TXT.push({ s, x: x - w * k / 2, y, px: size * k, w: w * k, a: 1 }); };
