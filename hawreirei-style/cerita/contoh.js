// HAWREIREI — contoh cerita: semua latar, benda, dan transisi. Salin berkas ini menjadi films/<judul>/film.js, lalu ganti isinya.
const LINES = {   // narasi persis seperti diucapkan; angka ditulis dengan huruf
  v01: 'Taman pagi. Ani punya permen!',
  v02: 'Taman sore. Aku mau!',
  v03: 'Kelas. Permen masuk toples.',
  v04: 'Warung senja. Semangkuk bakso.',
  v05: 'Warung malam. Pak Guru datang.',
  v06: 'Ruang sorot. Budi dicurigai.',
  v07: 'Latar polos. Sampai jumpa!',
};
const SAY = {   // caption: [teks, kata pertama]; angka ditulis sebagai digit
  v01: [['Taman pagi.', 0], ['Ani punya permen!', 2]], v02: [['Taman sore.', 0], ['“Aku mau!”', 2]], v03: [['Kelas.', 0], ['Permen masuk toples.', 1]],
  v04: [['Warung senja.', 0], ['Semangkuk bakso.', 2]], v05: [['Warung malam.', 0], ['Pak Guru datang.', 2]], v06: [['Ruang sorot.', 0], ['Budi dicurigai.', 2]], v07: [['Latar polos.', 0], ['Sampai jumpa!', 2]],
};
const GAP = { v02: .3 };   // jeda tambahan setelah satu baris (draf saja)
const waktu = e => ({ sore: at('v02') - .4, kelas: at('v03') - .4, senja: at('v04') - .4, malam: at('v05') - .4, sorot: at('v06') - .4, polos: at('v07') - .4 });   // e(id) = akhir baris
const adegan = () => [['pagi', -9], ['sore', T.sore], ['kelas', T.kelas], ['senja', T.senja], ['malam', T.malam], ['sorot', T.sorot], ['polos', T.polos]];
const guncang = () => [[at('v06', 2), 8]];   // [kapan, seberapa kuat]
const AMBIL = () => [['b', 2, at('v03', 1)], ['a', 1, at('v03', 3)]];

function pagiScene(g, t) {
  const b = at('v01', 2) - .1, s = shot(t, [[-9, 540, 800, 1.16, 2, 0], [.1, 540, 800, 1, 0, .8], [b, 760, 840, 1.35, -3, .35]]); taman(g, s, t, 0);
  lay(g, s, 1, () => { kid(g, 'budi_wow', 250, 1260, 560, t, b, 0); kid(g, 'ani_cheer', 830, 1260, 560, t, b, 1.3, { jump: says(t, 'v01', 2) }); bangku(g); for (let i = 0; i < 5; i++) permen(g, 400 + i * 70, 972, .62, [YEL, RED, COLB, GRN][i % 4], .15 * Math.sin(i * 2)); });
  popRich(g, 'a-1', [['Punya ', C.ink], ['PERMEN!', RED]], 540, 300, 120, t, b);
}
function soreScene(g, t) {
  const b = at('v02', 2) - .08, s = shot(t, [[0, 540, 800, 1.2, -4, 0], [T.sore + .1, 540, 800, 1, 0, .7], [b, 380, 830, 1.4, 3, .3]]); taman(g, s, t, 1);
  lay(g, s, 1, () => { kid(g, 'budi_' + (t > b ? 'idea' : 'think'), 300, FLOOR, 540, t, b, 0, { jump: says(t, 'v02', 2) }); kid(g, 'ani_idle', 790, FLOOR, 530, t, 0, 1.3); }); balloon(g, 'b-1', ['Aku MAU!'], 540, 330, 120, [480, 480], t, b + .05);
}
function kelasScene(g, t) {
  const M = AMBIL(), s = shot(t, [[0, 540, 800, 1.2, -3, 0], [T.kelas + .1, 540, 800, 1, 0, .7]]); kelas(g, s, t);
  lay(g, s, 1, () => { kid(g, 'budi_give', 355, 1230, 560, t, 0, 0); kid(g, 'ani_idle', 735, 1230, 560, t, 0, 1.3); bangku(g); fly(M, t, i => [428 + i * 112, 978, 0, popIn(t, T.kelas + .3 + i * .05, .2)], (q, m) => [(q === 'b' ? 110 : 970) + (m % 2 ? 42 : -42), 966], .46, .44, g); toples(g, 110, RED); toples(g, 970, COLB); }); angka(g, M, t, { b: [330, 330], a: [750, 330] });
}
function senjaScene(g, t) {
  const s = shot(t, [[0, 540, 800, 1.25, 4, 0], [T.senja + .1, 540, 800, 1, 0, .8]]); warung(g, s, t, .25); lay(g, s, .85, () => gerobak(g, 540, 1110, .8, t)); lay(g, s, 1, () => { kid(g, 'budi_cheer', 215, 1260, 560, t, 0, 0); kid(g, 'ani_give', 865, 1260, 560, t, 0, 1.3); bangku(g); bowl(g, 540, 960, popIn(t, at('v04', 2), .2), t); });
}
function malamScene(g, t) {
  const b = at('v05', 2) - .1, s = shot(t, [[0, 540, 800, 1.2, -4, 0], [T.malam + .1, 540, 800, 1, 0, .7], [b, 660, 780, 1.3, 2, .35]]); warung(g, s, t, 1); gelap(g, .35); lay(g, s, 1, () => { kid(g, 'budi_wow', 230, FLOOR, 500, t, b, 0); host(g, t > b ? 'palms' : 'neutral', 750, FLOOR, 680, t); }); stampel(g, 'm-1', 'HALO!', 540, 320, 120, t, b + .1, RED);
}
function sorotScene(g, t) {
  const b = at('v06', 2) - .08, s = shot(t, [[0, 540, 800, 1, 0, 0], [b, 540, 860, 1.4, -4, .25]]); sorot(g, s, t, 1); lay(g, s, 1, () => kid(g, 'budi_' + (t > b ? 'sad' : 'scratch'), 540, FLOOR, 560, t, b, 0));
}
function polosScene(g, t) {
  const s = shot(t, [[0, 540, 800, 1.15, 3, 0], [T.polos + .1, 540, 800, 1, 0, .7]]); latar(g, s, '#E9B44C'); hud(g, () => rays(g, 540, 850, t, '#FFF1B8', .45)); bintang(g, t, 10, 540, 760, 460);
  lay(g, s, 1, () => { kid(g, 'budi_wave', 320, FLOOR, 500, t, 0, 0); kid(g, 'ani_wave', 770, FLOOR, 500, t, 0, 1.3); }); popRich(g, 'p-1', [['Sampai ', C.ink], ['JUMPA!', RED]], 540, 310, 120, t, at('v07', 2));
}
const DRAW = { pagi: pagiScene, sore: soreScene, kelas: kelasScene, senja: senjaScene, malam: malamScene, sorot: sorotScene, polos: polosScene };
const TRANS = { sore: ['zoom', .45], kelas: ['whipL', .4], senja: ['drop', .5], malam: ['iris', .6], sorot: ['whip', .35], polos: ['tear', .5] };   // adegan masuk: [jenis, lama]
function kejadian(E, p) { p('v01', 2, 'pop'); p('v02', 2, 'pop'); for (const [, , a] of AMBIL()) E(a, 'slapS'); p('v04', 2, 'pop'); p('v05', 2, 'stamp'); p('v06', 2, 'wrong'); p('v07', 2, 'chime', { m: 1 }); }   // efek suara
boot();
