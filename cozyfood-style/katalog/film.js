// Katalog: satu adegan per aset. Kode yang dicetak di katalog adalah kode yang dijalankan di sini, jadi tidak bisa beda.
// Gambar + KATALOG.md dibuat ulang dengan: python3 cozyfood-style/tools/katalog.py
import * as K from 'cozyfood'; const { THREE, film, group, put, mesh, scene, terrace, boardSet, face, P, B, F, X, S, C, Y } = K, PI = Math.PI;
const nama = ['THREE', 'K', 'P', 'B', 'F', 'X', 'S', 'C', 'Y', 'put', 'group', 'mesh', 'hand', 'whitebowl', 'bluebowl', 'darkbowl', 'PR', 'dressed', 'clump', 'dome', 'bakso', 'pangkal', 'stick', 'crescent', 'bundle', 'greens', 'soupTop', 'semangkuk', 'permukaan', 'palem', 'terrace', 'boardSet', 'fireplace'], isi = nama.map(n => n === 'K' ? K : K[n]);
const jalan = kode => new Function(...nama, `return ${kode}`)(...isi);

// whole piece at the back, the same surface cut and fanned out in front
const jajar = b => { const q = B.ambil(b), n = 4, w = q.top, g = group(put(B.utuh(q), [0, 0, -.35])); for (let i = 0; i < n; i++) { const th = q.th, z = -q.len * .12 - i * th; g.add(put(B.bagian(q, z - th, z, { nv: 2 }), [0, 0, -z + w * .75 + i * Math.max(th * 2.2, w * .80)])); } const o = group(put(g, null, [0, .62, 0])); return o; };

// [kode, keterangan, { f: benda lain untuk difoto, asli: kamera tanpa pengecilan, sudut: tinggi kamera, api, tick }]
export const DAFTAR = [
  ['Alat masak · P', [
    ['P.pot()', 'kendi; kuah di y = LV, jari-jari RB'], ['P.lid()', 'tutup kendi'], ['P.stove()', 'tungku batu; kendi di y = P.POTY'], ['fireplace()', 'tungku + kayu + bara + api', { api: 1 }], ['P.grill()', 'panggangan arang'], ['P.saucepan()', 'panci besi'], ['P.ketel()', 'ketel'], ['P.coals(26, (r, i) => [(i % 6) * .2 - .5, .06, Math.floor(i / 6) * .2 - .4])', 'bara: jumlah, letak'], ['P.log(1.7, .17)', 'kayu bakar: panjang, jari-jari'], ['P.sink()', 'wastafel batu'],
    ['P.basin(1.5, .62)', 'baskom enamel'], ['P.basket()', 'keranjang anyam'], ['P.tray()', 'tampah'], ['P.plate(2.7, 1.6)', 'piring lonjong'], ['P.bowl(.7, .45)', 'mangkuk; warna lewat { out, inn }'], ['whitebowl()', 'mangkuk putih kecil'], ['bluebowl()', 'mangkuk biru'], ['darkbowl()', 'mangkuk gelap'], ['P.bottle()', 'botol minyak'], ['P.board(2.7, 1.9)', 'talenan'],
    ['C.golok()', 'pisau besar (dipakai rajang)', { rot: [-PI / 2, 0, .2] }], ['P.knife()', 'pisau dapur', { rot: [-PI / 2, 0, .2] }], ['P.spoon(1.6, .24)', 'sendok kayu', { rot: [0, .5, 0] }], ['P.ladle(.5)', 'sendok kuah', { rot: [0, .5, 0] }], ['P.brush()', 'kuas', { rot: [-PI / 2, 0, .5] }], ['P.tongs(.3)', 'penjepit: bukaan', { rot: [0, .5, 0] }], ['P.scissors()', 'gunting', { rot: [-PI / 2, 0, .5] }],
  ]],
  ['Bahan siap iris · B', Object.keys(B.BAHAN).map(k => [`rajang({ bahan: '${k}' })`, `utuh: B.utuh('${k}') · sekeping: B.satu('${k}')`, { f: () => jajar(k) }]).concat([["rajang({ bahan: B.BAHAN.tahu({ goreng: true }) })", 'tahu goreng: kulit cokelat', { f: () => jajar(B.BAHAN.tahu({ goreng: true })) }]])],
  ['Bahan lain dan makanan jadi · B, F, Y', [
    ['B.telurBelah(.3)', 'telur rebus belah'], ['B.ceplok(.6)', 'telur ceplok'], ['B.nasi(.6, .34)', 'nasi: jari-jari, tinggi'], ['B.lembar()', 'selembar daun untuk kuah'], ['Y.sawi()', 'sawi utuh; { cut } untuk terpotong', { rot: [-PI / 2, 0, .5] }], ['Y.kembang()', 'kembang sawi', { rot: [-PI / 2, 0, .5] }], ['bundle()', 'seikat batang sawi'], ['greens()', 'sayur tumis untuk panci'],
    ['F.clove()', 'siung bawang putih'], ['F.shallotHalf()', 'bawang merah belah'], ['crescent(.3)', 'irisan bawang merah', {}], ["B.keping('daunBawang', 40, i => ({ p: [(i % 7) * .15 - .45, .02, Math.floor(i / 7) * .15 - .4], r: [-Math.PI / 2, 0, i], s: 1 }))", 'banyak keping sekaligus: n, letak tiap keping'],
    ['PR({ seed: 3 })', 'udang galah mentah'], ['dressed(4)', 'udang dibelah + mentega'], ['dressed(4)', 'matang: userData.set(1, .3)', { f: () => { const p = K.dressed(4); p.userData.set(1, .3); p.userData.b.userData.grow(1); p.userData.b.userData.brown(.4); return p; } }], ['clump(.4, 3)', 'daging cincang: .userData.set(0 mentah → 1 matang)'], ['bakso(.4, 3)', 'bakso'], ['soupTop(.85)', 'sup sawi daging, siap di mangkuk'],
    ["semangkuk({ isi: [0, 1, 2, 3, 4].map(i => B.satu('wortel', { s: .9 })) })", 'mangkuk kuah + isi apa saja'], ["semangkuk({ r: .8, taburan: 'daunBawang', isi: [1, 2, 3].map(i => B.telurBelah(.2)) })", 'dengan taburan'],
  ]],
  ['Api, air, uap · X', [
    ['X.flame(.8, 1.2)', 'lidah api: lebar, tinggi', { api: 1, dek: 'gelap' }], ['X.fireRing(1, .4)', 'api melingkar di bawah kendi', { api: 1, dek: 'gelap' }], ['X.embers(40)', 'percikan bara', { api: 1, dek: 'gelap', R: 1.6 }], ['X.steam(2, 2.6)', 'uap (selalu hadap kamera)', { dek: 'gelap', R: 1.5, hadap: 1 }], ['F.soup(.9)', 'permukaan kuah: jari-jari, warna'], ['F.water(.9)', 'permukaan air bening'], ['X.splash({ r: .5 })', 'percikan; waktu lewat .userData.k'], ['X.spray(40)', 'butiran air; waktu lewat .userData.k', { f: () => { const p = X.spray(40); p.userData.k.value = .45; return p; }, R: .9 }],
  ]],
  ['Latar · S dan set siap', [
    ['terrace()', 'dek, kolam, bambu, bangku', { asli: [[0, 4.6, 6.2], [0, .2, -1.2], 40], bank: 1 }], ['boardSet()', 'talenan di sudut dek (dipakai rajang)', { asli: [[.05, 3.4, 6.0], [.02, .3, .2], 40], bank: 1 }], ['S.pond()', 'kolam: { rocks, body, shore }', { asli: [[0, 3.6, 6], [0, -1, -3], 42], bank: 1 }], ['S.bank()', 'tepi seberang: gubuk, pisang, kebun', { asli: [[0, 2.6, 6], [.6, .8, -6], 30], kolam: 1 }], ['S.deck()', 'papan dek', { asli: [[0, 4.6, 5], [0, 0, -.6], 42], kolam: 1 }],
    ['S.bamboo(5, .2)', 'tiang bambu'], ['S.bench()', 'bangku kayu'], ['S.sprig(7)', 'tanaman dekat'], ['S.tuft(3)', 'rumpun rumput'], ['S.banana(1, 2)', 'pohon pisang'], ['palem(2.2, 3)', 'siluet palem'],
  ]],
  ['Tangan', Object.keys(K.GRIP).map(k => [`hand('${k}', { side: 'L' })`, { relaxed: 'santai', claw: 'menahan bahan', fist: 'menggenggam gagang', knife: 'telunjuk di punggung pisau', pinch: 'menjumput', rim: 'memegang bibir wadah', flat: 'telapak datar' }[k], { f: () => { const h = K.hand(k, { side: 'L', arm: 1.5 }), g = group(h); K.place(h, [-.5, .6, -.5], [.86, -.30, .42], [.05, -.95, -.2], .78); return g; } }])],
];
export const SEMUA = DAFTAR.flatMap(([grup, L]) => L.map(([kode, ket, o = {}]) => ({ grup, kode, ket, o })));
const { add, selesai } = film();
for (const { kode, o } of SEMUA) add(1, () => {
  const b = o.f ? o.f() : jalan(kode), bank = o.bank ? [.6, -.55, -12, .6] : undefined;
  if (o.asli) { const g = b.isScene ? b : scene(b), G = g.isScene ? g : scene(g); if (o.kolam) G.add(S.pond({ y: -1.05 })); return { scene: G, light: 'day', cam: o.asli, bank }; }
  // everything else is scaled to the same size and set on the same deck. x, z centred; the lowest point touches the boards
  const r = group(o.rot ? put(b, null, o.rot) : b); r.updateMatrixWorld(true); const x = new THREE.Box3().setFromObject(r, true), c = x.getCenter(new THREE.Vector3()), z = x.getSize(new THREE.Vector3()), k = o.R ? 1.1 / o.R : 1.50 / Math.max(z.x, z.z * .80, z.y * 1.15 + z.z * .35, .01);
  const s = scene(put(S.deck({ n: 14, len: 11, ...(o.dek ? { c: '#4A4238' } : {}) }), [0, -.02, 0], [0, .5, 0]), put(r, [-c.x * k, (o.R ? .05 : -x.min.y * k), -c.z * k], null, k)), h = o.R ? 1 : z.y * k;
  return { scene: s, light: o.api ? 'pot' : 'close', cam: [[0, 3.9 + h * .45, 4.9], [0, h * .42, 0], 27], tick: () => { if (o.hadap) face(b); } };
});
export const { build, DURATION, SHOTS } = selesai();
window.LEMBAR.katalog = SEMUA.map(({ grup, kode, ket }) => ({ grup, kode, ket }));
