// "Kurang satu": promosi SKORIN, satu ambilan tanpa potongan, tanpa narasi. Tinggi bola = skor (1 satuan = 10 poin); garis merah = ambang batas.
// Semua waktu ada di T; mix.py membaca T dan DUR dari berkas ini, jadi bunyi selalu jatuh di benturan bola.
import { THREE, W, H, FPS, TAU, C, U, V, clamp, lerp, prog, smooth, halus, outExpo, inExpo, inOutExpo, outBack, inQuad, inCubic, outCubic, rng, dunia, kam, bahan, teks, bentuk, lebar, kotak, grup, taruh, gambar, kamera, proyeksi, muatHuruf, g2 } from './mesin.js';
const DUR = 45.3;
const T = {
  rebah: 1.55, ancang: 1.75, l1: [2.2, 3.85], l2: [3.85, 5.5], l3: [6.6, 8.3],          // tanya -> TWK 90 -> TIU 105 -> TKP 165
  makro: 8.35, selisih: 9.2, lepas: 11.1, tembus: 11.9,                                 // kurang 1 -> jatuh menembus kertas
  total: 12.9, gugur: 14.3, dasar: [15.4, 15.92, 16.25, 16.46, 16.59], terang: 17.0, mundur: 17.0,   // 360 -> gugur -> dasar -> sampul Paket 1
  buka: 19.0, halaman: 19.7, tiang: 19.75, naik: 20.9, pola: [21.9, 22.2, 22.6, 23.0, 23.3], cap: [23.55, 23.8, 24.05, 24.3],   // soal nomor 55: dari bawah kacau, dari atas berpola +1
  lorong: 24.9, dinding: [25.3, 26.45, 27.45, 28.3],                                    // 3 paket = 3 dinding x 110
  tangga: [28.6, 28.9, 29.2, 29.5, 31.1], satu: 30.0, dorong: 32.0, pindah: 32.3, tembus2: 32.7,   // nilai TKP 1..5; 4 -> 5 = +1
  m0: 33.4, m1: [33.4, 34.25], m2: [34.25, 35.1], m3: [35.1, 35.95], beku: 35.95, lagi: 36.65, sama: 37.15, lewat: 37.5,   // percobaan kedua: 165 ... 166
  masuk: 39.3, papan: [39.8, 40.2, 40.6, 41.0, 41.4],                                   // bola menjadi titik di huruf O
};
const RB = .45, GARIS = [['TWK', 65, -6.5], ['TIU', 80, -17.5], ['TKP', 166, -29]], YB = -46, ZM = -78;
const UF = V(0, 0, -1);   // "atas" layar saat kamera menunduk
const st = {};            // semua benda

// ---------- benda
function rebahkan(m, x, y, z, arah = 1) { m.rotation.set(-Math.PI / 2, 0, arah > 0 ? 0 : Math.PI); m.position.set(x, y, z); return m; }   // teks rebah, dibaca dari atas
function gawang([n, v, z], i) {
  const y = v / 10, l = i === 2 ? 4.6 : 4.2, G = grup(), merah = bahan(C.red, { rata: 1, tanpaGaris: true, senar: true }), bar = kotak(2 * l, .3, .3, merah, { senar: true }); merah.uniforms.uGetar.value.w = l; taruh(bar, 0, y + .15, 0); G.add(bar);
  for (const s of [-1, 1]) { const p = kotak(.34, y + .6, .34, C.ink); taruh(p, s * (l + .17), (y + .6) / 2, 0); G.add(p, taruh(kotak(1.3, .16, 1.3, C.ink), s * (l + .17), .08, 0)); }
  const uk = i === 2 ? 1.75 : 1.5, a = teks(n, uk, C.ink, { rata: 'kiri', tebal: .3 }), b = teks(String(v), uk, C.red, { rata: 'kiri', tebal: .3, sisi: '#A8230E' }), w = a.userData.w + .28 * uk + b.userData.w; const T0 = grup(taruh(a, -w / 2, 0, 0), taruh(b, w / 2 - b.userData.w, 0, 0)); T0.position.set(0, y - uk * .75 - .28, .1); if (i === 2) { T0.scale.setScalar(1.05); T0.position.y = y + .34; } G.add(T0);
  G.position.z = z; dunia.add(G); return { G, bar, merah, papan: T0 };
}
function mistar() { // penggaris tegak di gawang TKP: tiap 10 poin satu garis, angka tiap 20
  const G = grup(), x0 = 1.15, w = 1.5; G.add(taruh(kotak(w, 16.6, .12, C.cream), x0 + w / 2, 8.3, 0)); const mt = bahan(C.ink, { rata: 1, tanpaGaris: true, bayang: 0 });
  for (let i = 1; i < 83; i++) { const p = i * 2, b = p % 10 === 0; G.add(taruh(kotak(b ? .55 : .26, b ? .07 : .035, .02, mt), x0 + (b ? .275 : .13), p / 10, .075)); }
  for (let p = 20; p < 166; p += 10) { const t = teks(String(p), .42, C.ink, { rata: 'kiri', tebal: .02, b: { tanpaGaris: true, bayang: 0 } }); G.add(taruh(t, x0 + .66, p / 10 - .155, .09)); }
  G.position.z = -29.05; dunia.add(G); return G;
}
const LANTAI = `
 vec2 q=vW.xz-uLubang.xy;float an=atan(q.y,q.x);if(length(q)<uLubang.w*(.8+.24*abs(fract(an*1.432)*2.-1.)+.08*sin(an*5.+1.)))discard;
 vec2 q2=vW.xz-uP.xy;an=atan(q2.y,q2.x);if(length(q2)<uP.w*(.8+.24*abs(fract(an*1.432+.3)*2.-1.)+.08*sin(an*5.+2.)))discard;
 if(!dpn){col=uInk;rata=1.;}else{float ax=abs(vW.x),aw=fwidth(vW.x)+.001;if(abs(ax-5.9)<.05&&vW.z>-40.)col=uInk;if(ax>5.9&&ax<6.45&&abs(fract(vW.z)-.5)<.035&&vW.z>-40.)col=uInk;
  if(uP.z>0.){float d=distance(vW.xz,vec2(0.,${ZM}.)),k=clamp((uP.z-d)/9.,0.,1.);col=mix(col,vec3(.129,.349,.741),k>=1.?1.:dots(gl_FragCoord.xy,k,24.));}}`;
function lubang(z, arah) { const G = grup(), b = bahan(C.cream), n = 9; for (let i = 0; i < n; i++) { const a = i / n * TAU + .2, h = new THREE.Group(), s = new THREE.Shape([[-.5, 0], [.5, 0], [.08, 1.05]].map(p => new THREE.Vector2(...p))), m = new THREE.Mesh(new THREE.ShapeGeometry(s), b); m.rotation.x = Math.PI / 2; h.add(m); h.position.set(1.25 * Math.sin(a), 0, 1.25 * Math.cos(a)); h.rotation.y = a + Math.PI; h.userData.arah = arah; G.add(h); } G.position.set(0, .01, z); dunia.add(G); return G; }
const engsel = (G, k, arah) => { G.visible = k > 0; G.children.forEach((h, i) => { h.children[0].rotation.x = Math.PI / 2 + arah * -(1.75 + .35 * Math.sin(i * 2.4)) * outBack(k, 1.2); h.scale.setScalar(.35 + .75 * Math.min(1, k * 2)); }); };

function kanvas(w, h, f) { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d'); f(g, w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.minFilter = THREE.LinearMipmapLinearFilter; return t; }
const hf = (g, s, x, y, uk, w = 800, col = C.ink, al = 'left') => { g.font = `${w} ${uk}px Jakarta`; g.letterSpacing = (w > 700 ? -.035 : 0) * uk + 'px'; g.textAlign = al; g.fillStyle = col; g.fillText(s, x, y); };
const bulat = (g, x, y, w, h, r, col) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = col; g.fill(); };
function logo2(g, x, y, s, col, titik = C.yellow) { // logo SKORIN, diukur dari carousel: lebar 1647, tinggi huruf 315
  const q = s / 1647; g.save(); g.translate(x, y); g.scale(q, q); g.fillStyle = col; g.font = '800 423px Jakarta'; g.letterSpacing = '0px'; g.textAlign = 'left'; for (const [c, a] of LG) g.fillText(c, a - g.measureText(c).actualBoundingBoxLeft * -1 - 2 * 0 - 54 + 0, 315); g.beginPath(); g.arc(750, 157, 134, 0, TAU); g.lineWidth = 66; g.strokeStyle = col; g.stroke(); if (titik) { g.beginPath(); g.arc(750, 157, 57, 0, TAU); g.fillStyle = titik; g.fill(); } g.restore(); }
const LG = [['S', 54], ['K', 348], ['R', 1025], ['I', 1315], ['N', 1444]];
const sampul = (n, titik) => kanvas(1108, 1568, (g, w, h) => { g.scale(1.3, 1.3); g.fillStyle = C.blue; g.fillRect(0, 0, 852, 1206); g.beginPath(); g.arc(735, 142, 264, 0, TAU); g.lineWidth = 80; g.strokeStyle = C.biruMuda; g.stroke(); if (titik) { g.beginPath(); g.arc(735, 142, 69, 0, TAU); g.fillStyle = C.yellow; g.fill(); } logo2(g, 83, 92, 238, C.putih);
  hf(g, 'Tryout SKD CPNS', 80, 547, 27, 600, C.putih); hf(g, 'Paket ' + n, 78, 663, 112, 800, C.putih); hf(g, '110 soal baru tingkat sulit, lengkap dengan kunci, nilai', 80, 725, 20.5, 500, C.putih); hf(g, 'TKP, dan pembahasan.', 80, 754, 20.5, 500, C.putih);
  [['30', 'TWK'], ['35', 'TIU'], ['45', 'TKP'], ['100', 'menit']].forEach(([a, b], i) => { const x = 81 + i * 177.5; bulat(g, x, 956, 157, 102, 20, C.putih); hf(g, a, x + 23, 1010, 37, 800, C.ink); hf(g, b, x + 24, 1033, 16, 600, '#4A4A55'); }); });
const LP = 5.56, TP = LP * 1206 / 852, SP = LP / 852, CX = (426 - 735) * SP, CZ = -29 + (603 - 142) * SP;   // sampul: titik kuningnya tepat di bawah bola
const KOTAK = { A: [-1.6, -1.65], B: [1.6, -1.65], K: [-1.6, 1.0], D: [1.6, 1.0] };
const halaman = () => kanvas(1112, 1573, (g, w, h) => { const s = w / LP, X = v => (v + LP / 2) * s, Y = v => (v + TP / 2) * s; g.fillStyle = C.cream; g.fillRect(0, 0, w, h); hf(g, '55', 74, 118, 58, 800, C.blue); hf(g, 'Gambar 1 ke gambar 2 punya aturan. Pakai', 168, 98, 40, 600); hf(g, 'aturan yang sama pada gambar 3.', 168, 150, 40, 600);
  for (const k in KOTAK) { const [x, z] = KOTAK[k], b = 1.0; g.beginPath(); g.roundRect(X(x - b), Y(z - b), 2 * b * s, 2 * b * s, 26); if (k === 'D') { g.fillStyle = '#FBE3A0'; g.fill(); } g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); }
  for (const z of [-1.65, 1.0]) { g.beginPath(); g.moveTo(X(-.38), Y(z + .3)); g.lineTo(X(.38), Y(z + .3)); g.moveTo(X(.2), Y(z + .16)); g.lineTo(X(.38), Y(z + .3)); g.lineTo(X(.2), Y(z + .44)); g.lineWidth = 10; g.lineCap = 'round'; g.strokeStyle = C.ink; g.stroke(); } hf(g, '?', X(1.6), Y(1.0 + .42), 250, 800, C.ink, 'center'); });
const keatas = G => (G.rotateX(-Math.PI / 2), G);   // bentuk datar -> tegak ke atas
const prisma = (s, h, m) => { const G = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 24 }); keatas(G); return new THREE.Mesh(G, m); };
const poli = (n, r, a = Math.PI / 2) => new THREE.Shape(Array.from({ length: n }, (_, i) => new THREE.Vector2(r * Math.cos(a + i / n * TAU), r * Math.sin(a + i / n * TAU))));
const bolong = (b, t = .055) => { const s = new THREE.Shape([[-b, -b], [b, -b], [b, b], [-b, b]].map(p => new THREE.Vector2(...p))), c = b - t; s.holes.push(new THREE.Path([[-c, -c], [-c, c], [c, c], [c, -c]].map(p => new THREE.Vector2(...p)))); return s; };
function soal() {
  const G = grup(); G.position.set(CX, YB, CZ); const hal = new THREE.Mesh(new THREE.PlaneGeometry(LP, TP).rotateX(-Math.PI / 2), bahan(C.cream, { peta: halaman(), rata: 1 })); hal.position.y = .02; hal.receive = 1; G.add(hal);
  const tb = [bahan(C.ink, { rata: 1, tanpaGaris: false }), bahan(C.ink)]; tb[1].uniforms.uId.value = tb[0].uniforms.uId.value; const tiang = [], add = (s, x, z, i) => { const m = prisma(s, 1, tb); taruh(m, x, .03, z); m.userData.i = i; G.add(m); tiang.push(m); return m; };
  const [A, B, K, D] = ['A', 'B', 'K', 'D'].map(k => KOTAK[k]); let i = 0; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(poli(5, .4), A[0] + a * .45, A[1] + b * .45, i++);
  for (const [a, b] of [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]]) add(bolong(.29), B[0] + a * .62, B[1] + b * .62, i++); for (const [a, b] of [[0, -1], [-1, .8], [1, .8]]) add(poli(40, .38), K[0] + a * .47, K[1] + b * .47, i++);
  const cap = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => { const m = prisma(bolong(.36, .07), .08, tb); taruh(m, D[0] + a * .5, .04, D[1] + b * .5); G.add(m); return m; }), tutup = taruh(kotak(1.9, .02, 1.9, '#FBE3A0', { rata: 1, tanpaGaris: true }), D[0], .03, D[1]); G.add(tutup);
  const o = { tebal: .05, b: { bayang: 0, tanpaGaris: true } }, angka = [['4', -1.6, -.33], ['+1', 0, -1.63], ['5', 1.6, -.33], ['3', -1.6, 2.32], ['+1', 0, 1.02], ['4', 1.6, 2.32]].map(([s, x, z]) => { const m = teks(s, s[0] === '+' ? .78 : .56, C.red, o); rebahkan(m, x, .12, z + (s[0] === '+' ? 0 : .22)); G.add(m); return m; });
  const kt = teks('pembahasan tiap soal', .44, C.ink, { ...o }); rebahkan(kt, 0, .12, 3.2); G.add(kt); dunia.add(G); return { G, hal, tiang, cap, tutup, angka, kt };
}
// lorong segitiga: tiga lembar jawaban, masing-masing 10 x 11 = 110 bulatan
const SL = 6.6, RL = 11 * .74, ZL = CZ + TP / 2 + .1, YS = SL * Math.sqrt(3) / 6, DIND = `
 float L0=${RL.toFixed(3)},k=floor(vP.z/L0);vec2 c=vec2(vP.x/.6+5.,mod(vP.z,L0)/.74);col=vec3(.984,.953,.875);rata=1.;
 if(!dpn){col=uInk;}else if(abs(k-uP.y)<.5&&c.x>0.&&c.x<10.){vec2 q=(fract(c)-.5)*vec2(.6,.74);float r=length(q),n=floor(c.y)*10.+floor(c.x);if(r<.235){if(n<uP.x)col=vec3(.957,.714,.102);else col=vec3(.984,.953,.875);}if(r>.19&&r<.235)col=uInk;}
 else if(k>=0.&&k<3.){vec2 b=vec2(vP.x,mod(vP.z,L0)*3.2);float ln=floor(b.y),h1=fract(sin(ln*12.9+k*7.+uP.y*3.)*4375.5);if(fract(b.y)>.3&&fract(b.y)<.62&&b.x>-2.7&&b.x<(mod(ln,5.)==4.?-9.:2.7-h1*2.2))col=mix(uInk,col,.35);}`;
function lorong() {
  const G = grup(), P = []; G.position.set(CX, YB, ZL);
  for (let k = 0; k < 3; k++) { const m = bahan(C.cream, { tambah: DIND, fungsi: 'in vec3 vP;' }); m.vertexShader = m.vertexShader.replace('out vec3 vW', 'out vec3 vP,vW').replace('vec3 p=position;', 'vec3 p=position;vP=position;'); m.uniforms.uP.value.y = k; const g = new THREE.PlaneGeometry(SL, 3 * RL).rotateX(-Math.PI / 2).translate(0, 0, 1.5 * RL), q = new THREE.Mesh(g, m), h = grup(q); if (k) { const s = k === 1 ? 1 : -1; q.position.x = s * SL / 2; h.position.x = s * SL / 2; h.userData.s = s; } G.add(h); P.push({ h, m }); }
  dunia.add(G); return { G, P };
}
const ZT = ZL + 3 * RL + 1.2, TH = 1.15, DT = 1.75;
function tangga() {
  const G = grup(), S = []; G.position.set(CX, YB, ZT);
  for (let i = 1; i <= 5; i++) { const lima = i === 5, h = TH * i, g = grup(), b = kotak(3.7, h + 3, DT - .08, lima ? C.red : C.cream); b.position.set(0, h / 2 - 1.5, 0); const a = teks(String(i), 1.25, lima ? C.cream : C.ink, { tebal: .06, b: { bayang: 0 } }); a.rotation.y = Math.PI; a.position.set(0, h - 1.03, -DT / 2 + .02); g.add(b, a); g.position.z = (i - .5) * DT; G.add(g); S.push(g); }
  const p1 = teks('+1', 1.5, C.red, { tebal: .15, b: { bayang: 0 } }); p1.rotation.y = Math.PI; p1.position.set(-2.75, 4.12 * TH, 4 * DT); G.add(p1);
  const k1 = teks('kenapa 5,', 1.45, C.cream, { tebal: .16 }), k2 = teks('bukan 4?', 1.45, C.cream, { tebal: .16 }), kt = grup(k1, taruh(k2, 0, -1.55, 0)), kj = teks('dijelaskan.', 1.5, C.cream, { tebal: .2 }); for (const m of [kt, kj]) { m.rotation.y = Math.PI; m.position.set(0, 5 * TH + (m === kt ? 4.3 : 3.4), 4.4 * DT + .8); G.add(m); } dunia.add(G); return { G, S, p1, kt, kj };
}
function jatuhan() { // kata yang dilewati saat jatuh; huruf nol di 360 tepat di jalur kamera
  const G = grup(), uk = 3.4, w0 = lebar('36', uk), nol = lebar('0', uk) / 2, a = teks('360', uk, C.yellow, { rata: 'kiri', tebal: .8, sisi: '#8A6410' }), A = grup(rebahkan(a, 0, 0, 0)), xk = w0 + nol; a.position.set(-xk, 0, uk * .37);
  const j = teks('90 + 105 + 165', .86, C.cream, { tebal: .12 }), b = teks('total', 1.5, C.cream, { rata: 'kiri', tebal: .3 }); rebahkan(j, -xk + a.userData.w / 2, 0, uk * .37 + 1.35); rebahkan(b, -xk + .1, 0, -uk * .37 - .5); A.add(j, b); A.position.set(0, -15, -29);
  const kb = { b: { kebal: true } }, c = teks('tetap', 2.05, C.cream, { tebal: .5, ...kb }), d = teks('gugur.', 2.3, C.red, { tebal: .6, sisi: '#8E1D0A', ...kb }), B = grup(rebahkan(c, 0, 0, -.75), rebahkan(d, 0, 0, 1.95)); B.position.set(0, -31, -29); G.add(A, B); dunia.add(G); return { G, A, B, geser: -xk + a.userData.w / 2 };
}
function coretan(n, seed) { const G = new THREE.BoxGeometry(.05, 1, .05), m = new THREE.InstancedMesh(G, bahan(C.cream, { rata: 1, tanpaGaris: true, bayang: 0, kebal: true }), n), r = rng(seed), M = new THREE.Matrix4(); for (let i = 0; i < n; i++) { const a = r() * TAU, d = 4 + r() * 9; M.makeScale(1, 1.5 + r() * 3.5, 1); M.setPosition(d * Math.cos(a), -r() * 60, d * Math.sin(a)); m.setMatrixAt(i, M); } m.frustumCulled = false; dunia.add(m); return m; }
function serpih() { const r = rng(21), m = bahan(C.cream), b = bahan(C.red, { rata: 1 }), G = grup(); for (let i = 0; i < 70; i++) { const q = new THREE.Mesh(new THREE.PlaneGeometry(.12 + r() * .22, .1 + r() * .16), i % 7 ? m : b); q.userData = { v: V((r() - .5) * 7, 6 + r() * 15, (r() - .5) * 5), w: V(r() * 6, r() * 6, r() * 6), o: V((r() - .5) * 1.4, 0, (r() - .5) * 1.4) }; G.add(q); } dunia.add(G); return G; }
const LW = 13, Q = LW / 1647;   // logo besar: jari-jari titiknya = jari-jari bola
function menara() {
  const G = grup(); G.position.set(0, 0, ZM); const top = 26.4, polos = { b: { tanpaGaris: true } }, dx = -LW / 2, uk = 423 * Q, hur = grup(); for (const [c, x] of LG) { const m = teks(c, uk, C.blue, { rata: 'kiri', tebal: 1, sisi: '#143A85' }); m.geometry.computeBoundingBox(); m.position.set(dx + (x - 54) * Q - m.geometry.boundingBox.min.x, top - 315 * Q, .5); hur.add(m); }
  const s = new THREE.Shape(); s.absarc(0, 0, 167 * Q, 0, TAU); const l = new THREE.Path(); l.absarc(0, 0, 101 * Q, 0, TAU, true); s.holes.push(l); const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 40 }).translate(0, 0, -.5), (id => [bahan(C.blue, { rata: 1, id }), bahan('#143A85', { id })])(900 * 0 + 77)); const O = V((750) * Q + dx, top - 157 * Q, 0); o.position.copy(O); G.add(hur, o);
  const merah = kotak(LW, .3, .3, bahan(C.red, { rata: 1, tanpaGaris: true, senar: true }), { senar: true }); merah.material.uniforms.uGetar.value.w = LW / 2; merah.position.set(0, top - 3.4, .2); G.add(merah);
  const cek = teks('cek skormu.', 2.1, C.ink, { tebal: .1, ...polos }); cek.position.set(0, top - 5.7, .3); G.add(cek);
  const buku = [0, 1, 2].map(i => { const b = grup(), lb = 3.55, tb = lb * 1206 / 852, m = new THREE.Mesh(new THREE.PlaneGeometry(lb, tb), bahan(C.blue, { peta: sampul(i + 1, true), rata: 1, id: 80 + i })), k = kotak(lb, tb, .4, C.blue, { id: 80 + i }); m.position.z = .27; b.add(m, k); b.position.set((i - 1) * 4.35, top - 9.05, .2 + (i === 1 ? .5 : 0)); b.rotation.z = (1 - i) * .035; G.add(b); return b; });
  const isi = teks('330 soal + pembahasan', 1.13, C.ink, { tebal: .1, ...polos }); isi.position.set(0, top - 12.95, .3); G.add(isi);
  const lempeng = (w, h, col, rad = .9) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2, r = Math.min(rad, h / 2); s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, 1.5 * Math.PI); const id = 90 + (w * 10 | 0) % 9; return new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .6, bevelEnabled: false }).translate(0, 0, -.6), [bahan(col, { rata: 1, id }), bahan(col, { id })]); };
  const rp = teks('Rp19.900', 2.05, C.ink, { rata: 'kiri', tebal: .1, ...polos }), t1 = teks('untuk', .8, C.ink, { rata: 'kiri', tebal: .1, ...polos }), t2 = teks('3 paket', .8, C.ink, { rata: 'kiri', tebal: .1, ...polos }), wh = rp.userData.w + .45 + t2.userData.w, harga = grup(rp, t1, t2); rp.position.x = -wh / 2; t1.position.set(wh / 2 - t2.userData.w, .87, 0); t2.position.set(wh / 2 - t2.userData.w, 0, 0); harga.position.set(0, top - 15.15, .3); G.add(harga);
  const tombol = grup(lempeng(9.4, 2.15, C.yellow, 1.08)), lb = teks('link di bio', 1.4, C.ink, { tebal: .1, ...polos }); lb.position.set(0, -.44, .1); tombol.add(lb); tombol.position.set(0, top - 17.15, .5); G.add(tombol);
  for (const s of [-1, 1]) G.add(taruh(kotak(.34, 8, .34, C.ink), s * 3.2, 4.0, -.4)); dunia.add(G); return { G, O: O.clone().add(G.position), merah, cek, buku, isi, harga, tombol, hur, o };
}
function bangun() {
  st.lantai = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2), bahan(C.paper, { tambah: LANTAI, bayang: 0 })); dunia.add(st.lantai);
  st.bola = new THREE.Mesh(new THREE.SphereGeometry(RB, 64, 48), bahan(C.yellow, { kebal: true, rata: .58, tambah: 'if(dot(n,normalize(vec3(.30,.82,.50)))>.957)col=vec3(1.,.96,.84);' })); dunia.add(st.bola);
  st.g = GARIS.map(gawang); st.mistar = mistar(); st.l1 = lubang(-29, 1); st.l2 = lubang(2, -1);
  // pertanyaan pembuka berdiri di atas garis TWK, tiap baris selebar garisnya
  const w = 8.3; let y = 0; const rows = [['garis ini?', C.red, '#A8230E'], ['lewat', C.ink], ['SKD-mu', C.ink], ['skor', C.ink]]; st.tanya = grup(); for (const [s, c, sd] of rows) { const uk = w / lebar(s, 1), m = teks(s, uk, c, { tebal: .22, sisi: sd }), turun = /[gj]/.test(s) ? .2 * uk : 0; m.position.set(0, y + turun, 0); st.tanya.add(m); y += turun + uk * (/[SKDlkti?]/.test(s) ? .76 : .6) + .42; } st.tanya.position.set(0, 6.82, -6.5); dunia.add(st.tanya);
  const o = { tebal: .12, b: { bayang: 0 } }; st.n90 = taruh(teks('90', 1.9, C.ink, o), -2.3, 8.0, -5.2); st.n105 = teks('105', 1.7, C.ink, o); st.tiu2 = grup(taruh(teks('TIU', 1.5, C.ink, { ...o, rata: 'kanan' }), -.2, 0, 0), taruh(teks('80', 1.5, C.red, { ...o, rata: 'kiri' }), .2, 0, 0)); for (const m of [st.n105, st.tiu2]) m.rotation.set(Math.PI / 2, 0, Math.PI); st.tiu2.position.set(0, 8.1, -15.9); st.n105.position.set(-2.3, 9.8, -19.8); dunia.add(st.n90, st.n105, st.tiu2);
  // selisih satu poin, dilihat dari jarak setengah satuan
  const k = { tebal: .0008, b: { bayang: 0, tanpaGaris: true } }; st.kurang = grup(taruh(teks('kurang ', .052, C.ink, { ...k, rata: 'kiri' }), 0, 0, 0), taruh(teks('1', .052, C.red, { ...k, rata: 'kiri' }), lebar('kurang ', .052), 0, 0)); st.kurang.position.set(-lebar('kurang 1', .052) / 2, 16.531, -28.95); st.n166 = taruh(teks('166', .085, C.cream, k), 0, 16.635, -28.84); st.n165 = taruh(teks('165', .06, C.ink, k), 0, 16.425, -28.72); st.n166b = teks('166', .06, C.ink, k); dunia.add(st.kurang, st.n166, st.n165, st.n166b);
  st.jatuh = jatuhan(); st.garisA = coretan(150, 5); st.garisA.position.set(0, -2, -29); st.garisB = coretan(150, 8);
  st.sampul = grup(new THREE.Mesh(new THREE.PlaneGeometry(LP, TP).rotateX(-Math.PI / 2).translate(LP / 2, 0, 0), bahan(C.blue, { peta: sampul(1), rata: 1 }))); st.sampul.position.set(CX - LP / 2, YB + .06, CZ); dunia.add(st.sampul);
  st.meja = new THREE.Mesh(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), bahan(C.ink, { rata: 1 })); st.meja.position.y = YB - .05; dunia.add(st.meja);
  st.soal = soal(); st.lorong = lorong(); st.tangga = tangga(); st.serpih = serpih(); st.menara = menara();
  st.lewat = teks('lewat.', 15 / lebar('lewat.', 1), C.ink, { tebal: 1.2 }); st.lewat.position.set(2.7, 28.9, -66); dunia.add(st.lewat);   // jawaban untuk pertanyaan pembuka, berdiri di langit
}

// ---------- bola
const lompat = (t, [a, b], p, q, h) => { const u = clamp((t - a) / (b - a)), A = Math.sqrt(h - p.y), B = Math.sqrt(h - q.y), m = A / (A + B); return V(lerp(p.x, q.x, u), h - (A + B) ** 2 * (u - m) ** 2, lerp(p.z, q.z, u)); };
const P0 = V(0, RB, 1.5), P1 = V(0, RB, -11.5), P2 = V(0, RB, -23.5), PU = V(0, 16.5 - RB, -29), PD = V(0, YB + RB + .06, -29), PM = V(0, RB, 2), PH = V(CX, YB + RB + .02, CZ);
const sudutL = t => { const d = T.dinding; return TAU / 3 * (smooth(prog(t, d[1] - .16, .34)) + smooth(prog(t, d[2] - .16, .34))); }, majuL = t => { const d = T.dinding; for (let k = 0; k < 3; k++) if (t < d[k + 1] || k === 2) return RL * (k + clamp((t - d[k]) / (d[k + 1] - d[k]), k ? 0 : -.6, k === 2 ? 1.12 : 1)); };
const putarL = (x, y, a) => V(CX + x * Math.cos(a) - (y - YS) * Math.sin(a), YB + YS + x * Math.sin(a) + (y - YS) * Math.cos(a), 0);   // titik di lorong pada dinding bersudut a
const injak = i => V(CX, YB + TH * i + RB, ZT + (i - .5) * DT);
function bola(t) {
  if (t < T.l1[0]) return P0.clone(); if (t < T.l1[1]) return lompat(t, T.l1, P0, P1, 8.55); if (t < T.l2[1]) return lompat(t, T.l2, P1, P2, 10.05); if (t < T.l3[0]) return P2.clone();
  if (t < T.l3[1]) { const u = prog(t, ...[T.l3[0], T.l3[1] - T.l3[0]]); return V(0, RB + (PU.y - RB) * (1 - (1 - u) ** 2.7), lerp(P2.z, PU.z, smooth(u * 1.35))); }
  if (t < T.lepas) return PU.clone().add(V(0, .003 * Math.sin((t - T.l3[1]) * 5), 0));
  if (t < T.tembus) return V(0, lerp(PU.y, 0, prog(t, T.lepas, T.tembus - T.lepas) ** 2), -29);
  if (t < T.dasar[0]) { const u = prog(t, T.tembus, T.dasar[0] - T.tembus); return V(.35 * Math.sin(u * 5), lerp(0, PD.y, u * 1.0), -29); }
  const D = T.dasar; for (let i = 0; i < 4; i++) if (t < D[i + 1]) return lompat(t, [D[i], D[i + 1]], PD, PD, PD.y + [1.7, .72, .3, .11][i]);
  if (t < T.buka) return PD.clone(); if (t < T.halaman) return lompat(t, [T.buka, T.halaman], PD, PH, PD.y + 3.1);
  const M = V(CX + KOTAK.D[0], PH.y, CZ + KOTAK.D[1]);
  const KD = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => M.clone().add(V(a * .5, .06, b * .5))), cp = T.cap;
  if (t < cp[0] - .3) { const k = 0, e = smooth(prog(t, T.halaman, .3)) * (1 - smooth(prog(t, T.naik + .3, .8))); return PH.clone().add(V(.42 * Math.sin((t - T.halaman) * 4.2) * e, 0, .38 * Math.sin((t - T.halaman) * 2.9) * e)).lerp(M, k); }
  if (t < cp[0]) return lompat(t, [cp[0] - .3, cp[0]], PH, KD[0], PH.y + 1.3); for (let i = 0; i < 3; i++) if (t < cp[i + 1]) return lompat(t, [cp[i], cp[i + 1]], KD[i], KD[i + 1], PH.y + .8); if (t < T.lorong - .35) return KD[3]; const Z0 = putarL(0, RB, 0); Z0.z = ZL + majuL(T.dinding[0] - .02);
  if (t < T.dinding[0] - .02) return lompat(t, [T.lorong - .35, T.dinding[0] - .02], KD[3], Z0, M.y + 1.5);
  if (t < T.dinding[3]) { const a = sudutL(t), d = T.dinding, x = 1.9 * Math.sin((t - d[0]) * 5.4) * smooth(prog(t, d[0], .3)) * (1 - smooth(prog(t, d[3] - .3, .3))), lp = Math.max(0, ...[d[1], d[2]].map(v => 1 - ((t - v) / .2) ** 2)), p = putarL(x, RB + 1.1 * lp, a); p.z = ZL + majuL(t); return p; }
  const g = T.tangga, akhir = putarL(0, RB, 2 * TAU / 3); akhir.z = ZL + RL * 3; if (t < g[0]) return lompat(t, [T.dinding[3], g[0]], akhir, injak(1), Math.max(akhir.y, injak(1).y) + .35);
  for (let i = 0; i < 3; i++) if (t < g[i + 1]) return lompat(t, [g[i], g[i + 1]], injak(i + 1), injak(i + 2), injak(i + 2).y + .85); if (t < g[4] - .55) return injak(4); if (t < g[4]) return lompat(t, [g[4] - .55, g[4]], injak(4), injak(5), injak(5).y + 1.9);
  if (t < T.pindah) return injak(5).add(V(0, 14 * inQuad(prog(t, T.dorong, T.pindah - T.dorong)), 0)); if (t < T.tembus2) return V(0, lerp(-24, 0, prog(t, T.pindah, T.tembus2 - T.pindah)), 2);
  if (t < T.m0) { const u = prog(t, T.tembus2, T.m0 - T.tembus2), h = 5.2; return V(0, u < .55 ? h * (1 - (1 - u / .55) ** 2) : h - (h - RB) * ((u - .55) / .45) ** 2, lerp(2, P0.z - 1.5, u)); }
  const S0 = V(0, RB, 0); if (t < T.m1[1]) return lompat(t, T.m1, S0, P1, 9.6); if (t < T.m2[1]) return lompat(t, T.m2, P1, P2, 11.6);
  const PB = V(0, PU.y, -28.36); if (t < T.m3[1]) { const u = prog(t, T.m3[0], T.m3[1] - T.m3[0]); return V(0, RB + (PB.y - RB) * (1 - (1 - u) ** 2.4), lerp(P2.z, PB.z, smooth(u * 1.3))); }
  if (t < T.lewat) return PB.clone().add(V(0, .1 * halus(prog(t, T.sama - .4, .4)) + .05 * inQuad(prog(t, T.sama + .08, T.lewat - T.sama - .08)), 0));
  const u = prog(t, T.lewat, T.masuk - T.lewat), O = st.menara.O, s = PB.clone().add(V(0, .15, 0)), h = 33.5, A = Math.sqrt(h - s.y), B = Math.sqrt(h - O.y), m = A / (A + B), e = u; if (u < 1) return V(lerp(0, O.x, smooth(u)), h - (A + B) ** 2 * (e - m) ** 2, lerp(s.z, O.z, u ** 1.15)); return O.clone();
}
const INJAK = () => [[T.l1[0], .3], [T.l1[1], .3], [T.l2[1], .42], [T.dasar[0], .4], [T.dasar[1], .25], [T.dasar[2], .15], [T.dasar[3], .08], [T.halaman, .3], ...T.cap.map(t => [t, .24]), ...T.tangga.map(t => [t, .24]), [T.m0, .3], [T.m1[1], .32], [T.m2[1], .36], [T.masuk, .3]];
let TJ; const pecut = (t, a) => t < a ? 0 : Math.exp(-(t - a) * 7) * Math.cos((t - a) * 24);
function bentukBola(t) { const p = bola(t), v = bola(t + .012).sub(bola(Math.max(0, t - .012))).multiplyScalar(1 / .024); let s = 1; for (const [a, k] of TJ) s -= k * pecut(t, a); // ancang-ancang
  s -= .30 * smooth(prog(t, T.ancang, .3)) * (t < T.l1[0] ? 1 : 0); if (t > T.l2[1] && t < T.l3[0]) s -= .42 * smooth(prog(t, T.l2[1] + .35, .6)) + .02 * Math.sin(t * 70) * prog(t, T.l2[1] + .5, .5); if (t > T.tangga[3] + .5 && t < T.tangga[4] - .55) s -= .25 * smooth(prog(t, T.tangga[4] - .85, .28)); if (t > T.tangga[4] && t < T.dorong) s -= .2 * smooth(prog(t, T.dorong - .2, .2));
  const lj = v.length(), arah = lj > 3 && t !== T.masuk ? v.clone().normalize() : V(0, 1, 0), udara = lj > 3 && (t < T.lepas || t > T.lepas) ? Math.min(.34, lj * .009) : 0; st.bola.position.copy(p); const y = V(0, 1, 0), campur = udara > .02 && s > .97; st.bola.quaternion.setFromUnitVectors(y, campur ? arah : y); const k = campur ? 1 + udara : clamp(s, .45, 1.3); st.bola.scale.set(1 / Math.sqrt(k), k, 1 / Math.sqrt(k)); if (!campur && t < T.lepas) st.bola.position.y -= RB * (1 - k) * (p.y < 1 ? 1 : 0); if (!campur && (p.y < YB + 8)) st.bola.position.y -= RB * (1 - k); return p; }

// ---------- menata dunia pada waktu t
const getar = (m, t, a, A, f = 9, z = 0) => { const u = t - a, k = u < 0 ? 0 : A * Math.exp(-u * 2.6) * Math.cos(u * f * TAU); m.uniforms.uGetar.value.x = k; m.uniforms.uGetar.value.y = z * k; };
const muncul = (m, t, a, d = .3) => { const k = prog(t, a, d); m.visible = k > 0; m.scale.setScalar(Math.max(.001, outBack(k))); };
const silang1 = T.l1[0] + .62 * (T.l1[1] - T.l1[0]), silang2 = T.l2[0] + .5 * (T.l2[1] - T.l2[0]), silang3 = T.m1[0] + .56 * (T.m1[1] - T.m1[0]), silang4 = T.m2[0] + .5 * (T.m2[1] - T.m2[0]);
function atur(t) {
  const lz = smooth(prog(t, T.lorong - .1, .5)) - (t > T.pindah ? 1 : 0); U.uL.value.set(lerp(.45, .32, lz), lerp(.8, .62, lz), lerp(.42, -.8, lz)).normalize();
  const p = bentukBola(t), atas = t < T.tembus + 1.2 || t > T.pindah, lubA = prog(t, T.tembus, .12), lubB = prog(t, T.tembus2, .1), kedua = t > T.pindah, akhir = t > T.lewat;
  st.lantai.visible = (t < T.tembus + 1.2 || t > T.pindah - .01) && !(t > T.makro + .5 && t < T.lepas + .03) && !(t > T.lagi + .1 && t < T.lewat); U.uLubang.value.set(0, -29, 0, 1.55 * outExpo(lubA)); st.lantai.material.uniforms.uP.value.set(0, 2, t > T.masuk ? 9 + 900 * inQuad(prog(t, T.masuk, .8)) : 0, 1.55 * outExpo(lubB)); engsel(st.l1, atas ? lubA : 0, 1); engsel(st.l2, lubB, -1);
  st.g.forEach((q, i) => { q.G.visible = atas && t < T.masuk + .5; }); st.mistar.visible = atas && !kedua; { const k = kedua ? prog(t, T.lewat, .42) : 0, q = st.g[2].papan; q.rotation.x = -2.6 * k; q.position.y = 16.94 + 7 * k; q.position.z = .1 - 5 * k; q.visible = t > 2.1 && !(t > 3 && t < 5.35) && k < 1; } getar(st.g[0].merah, t, kedua ? silang3 : silang1, .42); getar(st.g[1].merah, t, kedua ? silang4 : silang2, .42, 11); if (akhir) getar(st.g[2].merah, t, T.lewat, .8, 8); else { getar(st.g[2].merah, t, 999, 0); st.g[2].merah.uniforms.uGetar.value.x = .05 * inQuad(prog(t, T.sama + .08, T.lewat - T.sama - .08)); } getar(st.menara.merah.material, t, T.papan[0], .7, 8);
  { const u = prog(t, T.rebah, .75), k = u * u; st.tanya.visible = t < T.l1[1]; st.tanya.rotation.x = -1.72 * k; st.tanya.position.y = 6.82 - 7.0 * inQuad(prog(t, T.rebah + .4, .55)); st.tanya.position.z = -6.7 - 1.5 * k; }
  muncul(st.n90, t, silang1 - .5); st.n90.visible &&= t < 6; muncul(st.n105, t, silang2 - .12); st.n105.visible &&= t < 5.42; st.tiu2.visible = t > 3 && t < 5.6; st.g[1].papan.visible = t > 2.1 && !(t > 3 && t < 6.2); if (t < 3) muncul(st.g[0].papan, t, T.rebah + .5, .3); else st.g[0].papan.visible = true;
  const mk = (t > T.makro + .3 && t < T.lepas + .2) || (t > T.lagi && t < T.lewat + .4), cek2 = t > T.lagi; st.n166.visible = mk; st.n165.visible = mk && !(cek2 && t > T.lewat - .3); st.n165.visible = mk && (!cek2 || (t < T.sama && t > T.lagi + .1)); st.n165.position.set(0, cek2 ? p.y + RB - .092 : 16.425, cek2 ? p.z + .325 : -28.72); st.n165.scale.setScalar(cek2 ? .9 : 1); st.n166b.visible = cek2 && t >= T.sama && t < T.lewat; st.n166b.position.set(0, p.y + RB - .092, p.z + .325); st.n166b.scale.setScalar(.9 * (1 + .25 * Math.exp(-(t - T.sama) * 14))); st.n166.position.y = (cek2 ? 16.70 : 16.635) + (cek2 && t < T.lewat ? st.g[2].merah.uniforms.uGetar.value.x : 0); st.kurang.visible = t > T.selisih && t < T.lepas + .25; if (st.kurang.visible) st.kurang.scale.set(1, outBack(prog(t, T.selisih, .22)), 1);
  st.jatuh.G.visible = t > T.tembus - .1 && t < T.dasar[0] + .6; st.garisA.visible = t > T.tembus - .1 && t < T.dasar[1]; st.garisB.visible = t > T.dorong && t < T.m0; if (t < T.pindah) st.garisB.position.set(CX, injak(5).y + 48, injak(5).z); else st.garisB.position.set(0, -3, 2);
  // dasar: sampul, soal, lorong, tangga
  const bawah = t > T.gugur && t < T.pindah; st.meja.visible = false; st.sampul.visible = bawah && t < T.lorong; U.uGelap.value.set(t < T.terang ? 1 : 1 - smooth(prog(t, T.terang, 1.0)), 11, 1.4); U.uPusat.value.set(0, YB, -29); if (t < T.gugur || t > T.buka) U.uGelap.value.x = 0; st.sampul.rotation.z = 3.05 * halus(prog(t, T.buka - .05, .75));
  const S = st.soal; S.G.visible = t > T.buka - .1 && t < T.lorong + 1; const tegak = lerp(.05, 2.7, outBack(prog(t, T.tiang, .4), 1.1)), rata = halus(prog(t, T.naik + .35, .75)); S.tiang.forEach((m, i) => { m.scale.y = Math.max(.02, lerp(i < 0 ? 0 : lerp(.02, 2.7 + .5 * Math.sin(i * 1.7), outBack(prog(t, T.tiang + .025 * i, .35), 1.2)), .05, rata)); });
  [T.pola[0], T.pola[1], T.pola[0] + .15, T.pola[2], T.pola[3], T.cap[3] + .1].forEach((a, i) => muncul(S.angka[i], t, a, .25)); S.cap.forEach((m, i) => muncul(m, t, T.cap[i], .18)); S.tutup.visible = t > T.cap[0] - .1; muncul(S.kt, t, T.pola[3] + .2, .25);
  const Lr = st.lorong; Lr.G.visible = t > T.lorong - .5 && t < T.dorong; const lip = outBack(prog(t, T.lorong - .45, .7), 1.1) - 1.35 * smooth(prog(t, T.dinding[3] - .12, .45)); Lr.P.forEach(({ h, m }, k) => { if (k) h.rotation.z = h.userData.s * TAU / 3 * lip; m.uniforms.uP.value.x = 110 * clamp((majuL(t) + .5) / RL - k, 0, 1); });
  const Tg = st.tangga; Tg.G.visible = t > T.dinding[1] && t < T.pindah; Tg.S.forEach((g, i) => { const a = T.tangga[i]; g.position.y = -.22 * Math.max(0, pecut(t, a)); if (i === 4) g.position.y += 3.2 * outCubic(prog(t, T.dorong, .22)); }); muncul(Tg.kt, t, T.tangga[3] + .1, .3); if (t > T.tangga[4] - .12) Tg.kt.visible = false; muncul(Tg.kj, t, T.tangga[4], .22); if (t > T.dorong + .1) Tg.kj.visible = false; muncul(Tg.p1, t, T.satu + .08, .25);
  // serpihan kertas: meledak bersama bola, membeku saat waktu berhenti
  const te = t < T.beku ? t : t < T.lewat ? T.beku + .04 * (t - T.beku) : T.beku + .04 * (T.lewat - T.beku) + (t - T.lewat), u = te - T.m3[0]; st.serpih.visible = t > T.m3[0] && t < T.masuk; if (st.serpih.visible) st.serpih.children.forEach(q => { const d = q.userData; q.position.set(d.o.x + d.v.x * u * .6, .2 + d.v.y * u * 1.25 - 4.9 * u * u * .9, -27.6 + d.o.z + d.v.z * u * .6); q.rotation.set(d.w.x * u, d.w.y * u, d.w.z * u); });
  st.lewat.visible = t > T.lewat + .47 && t < T.masuk;
  const M = st.menara, P = T.papan; M.G.visible = t > T.lewat - .02; const jatuhin = (m, a, y) => { const k = prog(t, a - .28, .28); m.visible = k > 0; m.position.y = y + 26 * (1 - k * k); const s = pecut(t, a); m.scale.y = 1 - .12 * s; };
  M.y ??= [M.cek, ...M.buku, M.isi, M.harga, M.tombol].map(m => m.position.y); M.merah.visible = t > P[0] - .25; M.merah.scale.x = Math.max(.001, outExpo(prog(t, P[0] - .25, .3))); jatuhin(M.cek, P[1], M.y[0]); M.buku.forEach((b, i) => jatuhin(b, P[2] + i * .1, M.y[1 + i])); jatuhin(M.isi, P[3], M.y[4]); jatuhin(M.harga, P[4], M.y[5]); const TH_ = window.TANPA_HARGA; jatuhin(M.tombol, P[4] + (TH_ ? 0 : .4), M.y[TH_ ? 5 : 6] + (TH_ ? -.35 : 0)); if (TH_) M.harga.visible = false;
  const dn = 1 + .035 * Math.exp(-((t - P[4]) % .8) * 7); if (t > P[4] + .8) M.tombol.scale.set(dn, dn, 1);   // tombol berdenyut di tiap ketukan pertama
  const s = kamera(AMBIL, t); const jauh = t > T.lewat + .5, mak = (t > T.makro + .45 && t < T.lepas + .03) || (t > T.lagi + .1 && t < T.lewat); return { malam: mak ? -1 : t > T.lorong - .25 && t < T.pindah ? 1 : 0, bayang: mak ? null : t < T.tembus + .6 || t > T.tembus2 ? [jauh ? V(0, 12, lerp(-29, ZM, smooth(prog(t, T.lewat + .5, .8)))) : V(0, p.y > 12 ? 9 : 5, clamp(p.z - 4, -29, 0)), jauh ? 26 : 20] : t > T.buka - .1 && t < T.pindah ? [V(CX, YB + 1, t < T.lorong ? CZ : t < T.dinding[2] ? ZL + RL : ZT + 3), t < T.lorong ? 7 : 14] : null };
}

// ---------- kamera: satu ambilan
const di = (x, y, z) => V(x, y, z), b_ = (t, x, y, z) => bola(t).add(V(x, y, z));
const jalurJatuh = t => { const y0 = 20.6, a = T.lepas + .55, b = T.tembus + .62; if (t < a) return y0; if (t < b) return lerp(y0, -3.5, inQuad(prog(t, a, b - a)) * .55 + .45 * smooth(prog(t, a, b - a))); return NaN; };
const jatuhKam = t => { const K = [[T.tembus + .62, -3.5], [T.total, -5.6], [T.total + .55, -7.6], [T.gugur - .25, -20.5], [T.gugur + .3, -23.0], [T.gugur + .75, -24.4], [T.dasar[0] - .1, -38.6], [T.dasar[0] + .5, YB + 5.2]]; const i = clamp(K.findLastIndex(k => t >= k[0]), 0, K.length - 2), [a, x] = K[i], [b, y] = K[i + 1], m = j => j <= 0 || j >= K.length - 1 ? (j <= 0 ? -10 : 0) : (K[j + 1][1] - K[j - 1][1]) / (K[j + 1][0] - K[j - 1][0]), u = clamp((t - a) / (b - a)), h = b - a; return (2 * u ** 3 - 3 * u * u + 1) * x + (u ** 3 - 2 * u * u + u) * h * m(i) + (-2 * u ** 3 + 3 * u * u) * y + (u ** 3 - u * u) * h * m(i + 1); };
const AMBIL = [
  { a: 0, d: 0, fn: t => ({ p: di(.9 - .25 * t, .30, 4.6 - .5 * t), ke: di(-.1, 8.0 - .2 * t, -6.5), miring: -.085 + .05 * t, f: 66 }) },                               // cacing: hampir menempel lantai, lensa lebar, miring
  { a: 1.8, d: .75, fn: t => { const p = bola(t); return { p: di(-1.5, .5 + p.y * .28, p.z + 6.3), ke: di(.3, p.y * .82 + 1.2, p.z - 3.2), miring: .10, f: 76 }; } },   // mengejar dari belakang bawah
  { a: 3.25, d: .75, fn: t => ({ p: di(.0, .35, -16.9 - .5 * prog(t, 3.8, 1.6)), ke: di(0, 10, -17.3 - .5 * prog(t, 3.8, 1.6)), atas: UF, miring: lerp(.32, -.06, smooth(prog(t, 3.6, 1.8))), f: 103 }) },       // telentang: menatap langit, bola melintasi garis di atas kepala
  { a: 5.15, d: .8, fn: t => { const k = halus(prog(t, 5.5, 1.15)); return { p: di(-.4, .55, lerp(-7.5, -19.9, k)), ke: di(-.1, lerp(7.6, 9.4, k), -29), miring: 0, f: lerp(41, 98, k) }; } },             // vertigo: maju sambil melebar, garis TKP menjauh ke langit
  { a: 6.55, d: .65, fn: t => { const p = bola(t); return { p: di(-1.1, p.y - .5, p.z + 6.4), ke: di(.75, p.y + .6, p.z), miring: -.07, f: 58 }; } },                                // lift: naik di samping penggaris
  { a: T.makro, d: .8, e: inOutExpo, fn: t => { const u = prog(t, T.makro, 2.75); return { p: di(lerp(-.035, .03, u), 16.552, -29 + lerp(.80, .70, u)), ke: di(lerp(-.012, .01, u), 16.552, -29), miring: lerp(-.05, .03, u), f: 38 }; } },     // makro: jarak setengah satuan
  { a: T.lepas, d: .55, e: outCubic, fn: t => ({ p: di(0, Number.isNaN(jalurJatuh(t)) ? jatuhKam(t) : jalurJatuh(t), lerp(-28.0, -28.95, smooth(prog(t, T.tembus, .5)))), ke: di(0, -200, lerp(-28.0, -28.95, smooth(prog(t, T.tembus, .5)))), atas: UF, miring: lerp(.5, -.25, smooth(prog(t, T.lepas, 1.6))), f: 92 }) },   // sumur: tegak lurus ke bawah
  { a: T.tembus + .62, d: .5, fn: t => { const k = smooth(prog(t, T.total + .35, .8)), q = smooth(prog(t, T.dasar[0] - .2, .7)), x = lerp(st.jatuh.geser, 0, k); return { p: di(x, jatuhKam(t), -29 + .0), ke: di(x, -200, -29), atas: UF, miring: lerp(-.25, .12, smooth(prog(t, 12.6, 1))) + lerp(0, -.27, smooth(prog(t, T.gugur - .5, .8))) + 1.0 * q, f: lerp(77, 60, q) }; } },
  { a: T.mundur, d: 1.35, e: halus, fn: t => ({ p: di(CX, YB + 11.3 - .35 * prog(t, 18, 1.2), CZ), ke: di(CX, YB, CZ), atas: UF, miring: 0, f: 50 }) },                                      // mundur: bola ternyata titik kuning di sampul
  { a: T.buka + .1, d: .75, fn: t => { const a = 1.78 - 1.25 * (t - T.halaman), r = 1.05; return { p: di(CX + 2.35 * Math.sin(a), YB + .42 + .1 * (t - T.halaman), CZ + 2.35 * Math.cos(a)), ke: di(CX - .5 * Math.sin(a), YB + 1.25, CZ - .5 * Math.cos(a)), miring: .22 - .16 * (t - T.halaman), f: 98 }; } },   // semut: di sela tiang
  { a: T.naik, d: 1.0, e: inOutExpo, fn: t => ({ p: di(CX, YB + 11.4 - .35 * prog(t, T.naik + 1, 2.8), CZ + .55), ke: di(CX, YB, CZ + .55), atas: UF, miring: 0, f: 48 }) },                 // elang: 90 derajat ke atas, polanya terbaca
  { a: T.lorong - .35, d: .75, pandang: bola, fn: t => { const a = sudutL(t - .07), q = putarL(0, 2.15, a), p = bola(t); return { p: di(q.x, q.y, p.z - 4.4), ke: (r => di(r.x, r.y, p.z + 5))(putarL(0, 1.3, a)), atas: (r => di(r.x - CX, r.y - YB - YS, 0))(putarL(0, YS + 1, a)), miring: .12 * Math.sin((t - 25) * 4), f: 104 }; } },   // lorong: berguling 120 derajat tiap paket
  { a: T.dinding[3] - .12, d: .6, fn: t => { const u = t - T.dinding[3], p = bola(t); return { p: di(CX + 1.7 - .55 * u, YB + 1.6 + .95 * u, ZT - 4.4 + .9 * u), ke: di(CX - .1, YB + 4.7 + .3 * u, ZT + 5), miring: -.09 + .03 * u, f: 74 }; } },   // tangga: dari kaki tangga, merayap naik
  { a: T.dorong - .12, d: .42, pandang: bola, lengkung: V(3.4, 0, 0), fn: t => { const p = bola(t), k = smooth(prog(t, T.tembus2 - .3, .36)); return { p: di(p.x + lerp(.6, .12, k), p.y - lerp(3.4, 2.7, k), p.z + lerp(2.9, .75, k)), ke: di(p.x, p.y + .9, p.z), atas: di(0, 1, 0), miring: .9 * (t - T.dorong), f: 88 }; } },               // didorong: dari bawah bola ke lubang terang
  { a: T.tembus2 + .08, d: .55, pandang: bola, fn: t => { const p = bola(t); return { p: di(-1.6, p.y * .7 + .9, p.z + 4.4), ke: di(0, p.y + .1, p.z - 1.2), miring: .2, f: 86 }; } },
  { a: T.m0 - .1, d: .42, pandang: bola, lengkung: V(2.6, .7, 0), fn: t => { const p = bola(t); return { p: di(.55, p.y + .75, p.z - 2.1), ke: di(0, p.y + .05, p.z + .2), miring: -.18, f: 116 }; } },                   // kamera menempel di depan bola, menghadap ke belakang
  { a: T.m1[1] - .1, d: .42, pandang: bola, lengkung: V(-2.7, .3, 0), fn: t => { const p = bola(t), u = prog(t, T.m2[0] - .1, .95); return { p: di(-1.2, Math.max(.4, p.y - 1.1), p.z + 3.0), ke: di(0, p.y + .5, p.z - 1.5), miring: -TAU * halus(u), f: 96 }; } },           // berguling 360 derajat melewati TIU
  { a: T.m2[1] - .05, d: .45, pandang: bola, fn: t => { const p = bola(t); return { p: di(1.9, Math.max(.35, p.y - 2.6), p.z + 3.4), ke: di(-.2, p.y + 1.4, p.z - .4), miring: .24 + TAU, f: 82 }; } },
  { a: T.beku - .1, d: .3, fn: t => { const p = bola(t), a = .5 + (TAU - .5) * smooth(prog(t, T.beku - .1, .95)); return { p: p.clone().add(V(3.1 * Math.sin(a), .55 - 1.1 * Math.sin(a / 2), 3.1 * Math.cos(a))), ke: p.clone().add(V(0, .3, 0)), miring: .1 * Math.sin(a), f: 72 }; } },     // waktu berhenti: mengitari bola 330 derajat
  { a: T.lagi - .12, d: .42, e: inOutExpo, fn: t => ({ p: di(0, 16.552, -29 + lerp(1.32, 1.24, prog(t, T.lagi, .7))), ke: di(0, 16.552, -29), miring: 0, f: 38 }) },          // makro yang sama; kali ini celahnya menutup
  { a: T.lewat + .02, d: .42, e: outCubic, fn: t => { const u = t - T.lewat; return { p: di(0, 15.4 + 3.2 * u, -23.2), ke: di(0, 19 + 7 * u, -31), miring: 0, f: 98 }; } },
  { a: T.lewat + .2, d: .5, pandang: bola, fn: t => { const p = bola(t); return { p: di(-1.7, p.y - 1.2, p.z + 6.6), ke: di(.2, p.y - .4, p.z - 5), miring: .16, f: 84 }; } },   // mengejar bola di langit
  { a: T.masuk - .85, d: 1.0, fn: t => ({ p: di(0, 8.4, ZM + 36 + 1.3 * (1 - prog(t, T.masuk, 6))), ke: di(0, 14.4, ZM), miring: 0, f: 44 }) },                                           // kamera ikut lewat di atas garis merah
];

// ---------- tulisan layar (hanya penghitung yang menempel pada bola dan catatan kecil)
const tulisan = (s, x, y, uk, col, tepi, al = 'left') => { g2.font = `800 ${uk}px Jakarta`; g2.letterSpacing = -.04 * uk + 'px'; g2.textAlign = al; g2.textBaseline = 'alphabetic'; if (tepi) { g2.strokeStyle = tepi; g2.lineWidth = uk * .2; g2.lineJoin = 'round'; g2.strokeText(s, x, y); } g2.fillStyle = col; g2.fillText(s, x, y); if (window.__TXT) window.__TXT.push(s); };
function tulis(t) {
  let ada = false; const p = bola(t);
  if ((t > T.l3[0] + .1 && t < T.makro + .45) || (t > T.m3[0] + .08 && t < T.lagi + .1)) { kamera(AMBIL, t); kam.updateProjectionMatrix(); kam.updateMatrixWorld(); kam.clearViewOffset(); const [x, y] = proyeksi(p), n = Math.round((p.y + RB) * 10); const a = (t < T.lepas ? 1 - prog(t, T.makro + .3, .15) : 1 - prog(t, T.lagi - .05, .12)); g2.save(); g2.globalAlpha = a; const tahan = n >= 165, uk = tahan ? 210 : 170; tulisan(String(n), clamp(x - 90, 300, 900), y + (t > T.beku ? 330 : 40), uk, C.ink, C.paper, t > T.beku ? 'center' : 'right'); g2.restore(); ada = true; }
  if (t > T.dinding[0] - .1 && t < T.dinding[3] + .22) { const d = T.dinding, k = t < d[1] ? 0 : t < d[2] ? 1 : 2, n = Math.min(110 * (k + 1), Math.max(0, Math.round(110 * clamp((majuL(t) + .5) / RL, 0, 3)))), q = outBack(prog(t, d[k] - .1, .22)); g2.save(); g2.translate(540, 560); g2.scale(1, q); tulisan('paket ' + (k + 1), 0, -48, 104, C.cream, C.ink, 'center'); g2.restore(); tulisan(String(n), 540, 800, 300, C.yellow, C.ink, 'center'); tulisan('soal', 540, 925, 104, C.cream, C.ink, 'center'); ada = true; }
  if (t > T.papan[4] + .8) { g2.save(); g2.globalAlpha = smooth(prog(t, T.papan[4] + .8, .3)); g2.font = '600 27px Jakarta'; g2.letterSpacing = '0px'; g2.textAlign = 'center'; g2.fillStyle = C.putih; g2.fillText('Ambang batas jalur umum,', 536, 1545); g2.fillText('KepmenPANRB No. 674/2026', 536, 1582); g2.restore(); ada = true; }
  return ada;
}

// ---------- banyaknya sub-frame mengikuti cepatnya gerak di layar
function cepat(t) { const h = .55 / FPS; atur(t); kam.clearViewOffset(); kam.updateProjectionMatrix(); kam.updateMatrixWorld(); const p = bola(t), q = [V(0, 0, -3), V(-.35, .5, -6), V(.35, -.5, -6), V(0, .6, -30)].map(v => v.applyMatrix4(kam.matrixWorld)), a = [p, ...q].map(proyeksi); kamera(AMBIL, t + h); kam.updateMatrixWorld(); kam.updateProjectionMatrix(); const b = [bola(t + h), ...q].map(proyeksi); return Math.max(...a.map((v, i) => Math.abs(v[2]) < 1 && Math.abs(b[i][2]) < 1 && (i || (v[0] > -200 && v[0] < W + 200 && v[1] > -200 && v[1] < H + 200)) ? Math.min(600, Math.hypot(v[0] - b[i][0], v[1] - b[i][1])) : 0)); }
window.renderAt = (t, Nx) => { const f = Math.round(t * FPS); t = f / FPS; const N = Nx || clamp(Math.ceil(cepat(t) / 11), 4, 12); gambar(t, f, atur, tulis, N); return N; };
window.lihat = t => { kamera(AMBIL, t); const p = bola(t), f = V(0, 0, -1).applyQuaternion(kam.quaternion), r = v => [v.x, v.y, v.z].map(x => +x.toFixed(2)); return { t, bola: r(p), kam: r(kam.position), arah: r(f), fov: +kam.fov.toFixed(0) }; };
window.gerakKamera = () => { const v = [], w = [], y = [], h = 1 / FPS; let a = null, q = null; for (let f = 0; f <= DUR * FPS; f++) { const t = f / FPS; kamera(AMBIL, t); const p = kam.position.clone(), r = kam.quaternion.clone(); v.push(a ? p.distanceTo(a) / h : 0); w.push(q ? r.angleTo(q) / h : 0); y.push(bola(t).y); a = p; q = r; } return { v, w, y }; };   // untuk mix.py: angin mengikuti kamera
window.DURATION = DUR; window.T = T;
await Promise.all(['800 40px Jakarta', '600 40px Jakarta', '500 40px Jakarta'].map(f => document.fonts.load(f, 'aS7'))); await muatHuruf(); TJ = INJAK(); bangun(); atur(0); window.__ready = true;
