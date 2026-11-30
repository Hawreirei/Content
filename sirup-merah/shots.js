// "Sirup Merah": the shot list. Each shot is a still configuration (camera, actors, overlay); film.js animates them.
// cam: [position, look-at, fov]. actors: name → [x, y, z, frame, flip]. players: [x, z, frame, flip]. cu: a 2D close-up (ui.js).
const D = [-2, 0, -14.2], RK = [-3.25, 0, -14.3], TERAS = [-4.4, .35, -17.9], IX = 200;
const FIELD = [[-6, -4, 'a1'], [-2.5, 1, 'b1'], [1, -6, 'c2', 1], [4, 2.5, 'a2', 1], [7.5, -2, 'b2'], [-9, 3, 'c1'], [10.5, 4, 'a1', 1]];
export const SPOT = { D, RK, TERAS, IX, FIELD, DOOR: [-7.26, .35, -18.9], OFFER: [-.75, 0, -14.15] };
export const SHOTS = [
  { n: 1, cam: [[12, 5.5, 6], [-3, 1.2, -13], 46], actors: { dimas: [...D, 'sit'] }, players: FIELD, aper: 120,
    vo: 'N01', what: 'Lapangan desa saat senja. Peluit panjang; pertandingan selesai.' },
  { n: 2, cam: [[1.0, 1.1, -9.0], [-4.2, 1.0, -16.2], 44], actors: { dimas: [...D, 'sit'], laras: [-6.4, 0, -16.9, 'walk1'] }, door: 1, focus: D,
    vo: 'N01', what: 'Dimas duduk di pinggir lapangan. Laras keluar membawa nampan: satu gelas.' },
  { n: 3, ui: { cu: { art: 'laras' } }, vo: 'L01', what: 'Laras, dekat: "Diminum, Mas… biar seger."' },
  { n: 4, ui: { cu: { art: 'glass' }, title: 1 }, what: 'Judul: SIRUP MERAH, menetes.' },
  { n: 5, cam: [[-1.15, 1.4, -4.6], [-1.15, .6, -14.2], 30], actors: { dimas: [...D, 'sitHold'], laras: [-.15, 0, -14.05, 'crouch', 1] }, vo: 'N02', what: 'Sore demi sore: gelas demi gelas.' },
  { n: 6, ui: { cu: { art: 'glassDark' } }, vo: 'N02', what: 'Sirupnya makin pekat.' },
  { n: 7, cam: [[5, 1.3, -5], [-3, 1.0, -13], 40], actors: { laras: [-2.6, 0, -11.8, 'walk1'] }, players: [[.2, -10.4, 'a2'], [1.6, -11.6, 'b2'], [2.8, -9.6, 'c2']], vo: 'N02', what: 'Teman-temannya berhenti bermain dan memalingkan muka saat ia lewat.' },
  { n: 8, cam: [[-.6, .9, -11.6], [-3.5, 1.0, -16.5], 36], actors: { dimas: [...D, 'sitWait', 1] }, focus: D, vo: 'N02', what: 'Dimas sudah menunggu sebelum pertandingan selesai.' },
  { n: 9, cam: [[-2.5, 1.35, -5.4], [-2.5, .6, -14.25], 30], actors: { dimas: [...D, 'sit'], riko: [...RK, 'sitTease'] }, vo: 'R01 D01', what: 'Riko menyenggol: "kamu ngobrol sama siapa sih tiap sore?"' },
  { n: 10, cam: [[1.2, 1.15, -10.2], [-5.6, 1.1, -17.6], 36], actors: { dimas: [...D, 'sit'], riko: [...RK, 'sitLaugh'], laras: [...TERAS, 'stand'] }, focus: D, aper: 160, vo: 'R02', what: '"Rumah itu yang tinggal Mbah Sum." Di teras, Laras berdiri diam.' },
  { n: 11, cam: [[-2.4, 1.5, -11.0], [-4.4, 1.35, -17.9], 17], actors: { laras: [...TERAS, 'stand'] }, what: 'Laras menatap Riko. Terlalu lama.' },
  { n: 12, look: 'night', cam: [[IX + .25, 1.5, 4.4], [IX + .2, 1.1, -1], 50], actors: { dimas: [IX - .35, 0, .5, 'stand'], laras: [IX + .7, 0, .2, 'standGlass', 1] }, vo: 'N03', what: 'Malam, di dalam rumah kayu. Lampu teplok.' },
  { n: 13, look: 'night', cam: [[IX + 1.0, 1.6, .2], [IX + 1.3, 1.62, -2], 46], vo: 'N03', what: 'Dinding kosong: bekas paku, bekas bingkai.' },
  { n: 14, look: 'night', cam: [[IX - 1.0, 1.35, .9], [IX - 1.95, 1.2, -1.45], 42], vo: 'N03', what: 'Cermin lemari ditutup kain putih.' },
  { n: 15, look: 'night', cam: [[IX + .5, 1.5, 4.6], [IX + .65, 1.1, -1], 52], actors: { dimas: [IX - .1, 0, .5, 'stand'], laras: [IX + 1.4, 0, .3, 'walkIn1'] }, what: 'Laras ke belakang. Pintu dapur.' },
  { n: 16, ui: { cu: { art: 'rackDimas', x: .3 } }, vo: 'N04', what: 'Rak botol sirup: nama-nama laki-laki.' },
  { n: 17, ui: { cu: { art: 'labelDimas', z: 1.2, y: .55 } }, vo: 'N04', what: 'DIMAS. Sehelai rambut di dasarnya.' },
  { n: 18, look: 'night', cam: [[IX - .5, 1.35, 2.6], [IX - 1.75, 1.15, -1.3], 40], actors: { dimas: [IX - 1.15, 0, -.7, 'reach', 1] }, cloth: .5, what: 'Ia menarik kain dari cermin.' },
  { n: 19, ui: { cu: { art: 'mirror' } }, what: 'Di cermin: wujud asli Laras di belakang bahunya.' },
  { n: 20, ui: { cu: { art: 'larasLamp' } }, vo: 'L02', what: 'Ia menoleh: Laras yang cantik. "Minum dulu, Mas. Kamu pucat."' },
  { n: 0, ui: { black: 1 }, what: 'Hitam. Denting es batu.' },
  { n: 21, ui: { black: 1, card: 'Sejak sore itu, Dimas tidak pernah lagi terlihat main bola.' }, what: 'Kartu teks.' },
  { n: 22, look: 'later', cam: [[10, 4.5, 4], [-2, 1, -13], 44], players: FIELD.slice(0, 5), aper: 120, what: 'Beberapa minggu kemudian. Tanpa Dimas.' },
  { n: 23, look: 'later', cam: [[-1.0, 1.05, -12.5], [-1.6, 0, -14.3], 30], sandals: 'dusty', sandalAt: [-1.6, .015, -14.25], players: [[-1, -6, 'a1'], [2, -4, 'b2', 1]], aper: 110, what: 'Sandal jepit hijaunya, berdebu.' },
  { n: 24, ui: { cu: { art: 'rackRiko', x: .5 } }, what: 'Rak: DIMAS bergeser ke belakang. Botol baru: RIKO.' },
  { n: 25, cam: [[1.0, 1.1, -9.0], [-4.2, 1.0, -16.2], 44], actors: { riko: [...D, 'sit'], laras: [-6.4, 0, -16.9, 'walk1'] }, door: 1, focus: D, what: 'Sore berikutnya: Riko, di tempat Dimas biasa duduk.' },
  { n: 26, ui: { cu: { art: 'laras' } }, vo: 'L01', what: '"Diminum, Mas… biar seger."' },
  { n: 27, cam: [[-1.15, 1.4, -4.6], [-1.15, .6, -14.2], 30], actors: { riko: [...D, 'sitHold'], laras: [-.15, 0, -14.05, 'crouch', 1] }, vo: 'R03', what: '"Makasih, Mbak."' },
  { n: 28, ui: { cu: { art: 'glass', z: 1.6, y: .45 } }, what: 'Sirup merah memenuhi layar.' },
  { n: 99, ui: { black: 1, end: 1 }, what: 'Kartu akhir.' },
];
