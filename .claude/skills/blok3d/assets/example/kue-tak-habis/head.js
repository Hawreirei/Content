// "Kue yang Tidak Pernah Habis" — format "Di dunia ini…", mode blok, silent draft v5 (±104 s).
// v4: a longer story with a resolution: the birthday, the whole kampung in line, Pak RT and his calculator,
// night, then every friend brings their piece back and the cake is whole again: 1/2 + 1/4 + 1/8 + … = 1.
// v5: …but exactly 1 only if the cutting never stops. Friend 21 knocks. Until when do I have to cut?
// Naskah: vo/el/lines.txt; shot list: TREATMENT.md; fakta: FACTS.md.
import { THREE, PAL, MOODS, makeWorld, setMood, setCamera, spring, ramp, ease, lerp, fontsReady, mulberry32 } from './engine.js';
import { mergeGeometries } from './lib/addons/utils/BufferGeometryUtils.js';
import { blokLook, skyTexture, part, plastic, blockFigure, setFace, exprAt, poseBlock, label, labelTex, showLabel } from './blok.js';

export const DURATION = 104.0;
const END = 103.4;                                  // hard cut to black on the open question

// spoken lines (estimate until the VO is recorded): [t0, t1, caption text, digits as digits]
const LINES = [
  [0.3, 5.3, 'Di dunia ini, kalau kamu berbagi, kamu wajib memberi tepat 1/2 dari yang kamu punya.'],
  [5.8, 8.7, 'Ibu punya 10 permen. Adik dapat 5.'],
  [9.2, 12.8, 'Tukang pizza punya 1 loyang. Pembeli pertama dapat setengahnya.'],
  [13.6, 17.0, 'Aturan ini sudah turun-temurun. Nggak ada yang protes.'],
  [17.6, 22.6, 'Hari ini aku ulang tahun. Ibu membuatkan 1 kue lapis. Cuma 1.'],
  [23.0, 25.4, 'Masalahnya, aku mengundang 1 kampung.'],
  [26.0, 28.6, 'Semua datang. Semua berharap.'],
  [29.8, 33.6, 'Raka, sahabatku, dapat 1/2. Potongan paling besar hari ini.'],
  [34.0, 38.4, 'Kedua, 1/4. Ketiga, 1/8. Keempat, 1/16.'],
  [38.8, 42.0, 'Siang berganti sore. Antreannya sampai ujung jalan.'],
  [42.4, 48.6, 'Potongannya makin tipis. Teman kesepuluh dapat 1/1.024. Dia butuh kaca pembesar.'],
  [49.0, 52.4, 'Orang-orang mulai berbisik. Kuemu pasti sudah habis.'],
  [52.8, 55.0, 'Pak RT datang membawa kalkulator.'],
  [55.4, 58.6, 'Malam tiba. Sudah 20 orang kebagian.'],
  [59.4, 61.4, 'Tapi kueku masih ada.'],
  [62.6, 67.4, 'Pak RT bingung. Kalau kuenya nggak pernah habis, ke mana semua potongannya?'],
  [67.8, 71.8, 'Jadi semua teman kembali, dan menaruh potongannya di atas nampan.'],
  [72.2, 73.5, '1/2,'], [73.5, 74.9, 'ditambah 1/4,'], [74.9, 76.0, 'ditambah 1/8,'], [76.0, 77.1, 'ditambah 1/16.'],
  [77.4, 79.8, 'Potongan demi potongan, kuenya menyatu lagi.'],
  [80.4, 87.6, 'Kesimpulannya: 1/2 + 1/4 + 1/8, terus sampai tak terhingga, hasilnya tepat 1.'],
  [88.2, 90.0, 'Satu kue utuh.'],
  [90.4, 93.8, 'Tapi tunggu. Hasilnya baru tepat 1 kalau aku memotong tanpa henti.'],
  [94.2, 96.4, 'Tok, tok. Teman ke-21 datang.'],
  [96.8, 99.0, 'Berarti aku harus memotong lagi.'],
  [99.6, 102.8, 'Sampai kapan aku harus memotongnya?'],
];
// English version: each caption card is a whole phrase (" | " between cards, "\n" a line break inside one)
const LINES_EN = [
  [0.3, 5.3, 'In this world, | when you share, | you must give away | exactly 1/2 | of what you have.'],
  [5.8, 8.7, 'Mom has 10 candies. | My little brother\ngets 5.'],
  [9.2, 12.8, 'The pizza man\nhas 1 pizza. | The first customer\ngets half.'],
  [13.6, 17.0, 'This rule is\ncenturies old. | Nobody complains.'],
  [17.6, 22.6, 'Today is\nmy birthday. | Mom baked me\n1 layer cake. | Just 1.'],
  [23.0, 25.4, 'The problem is, | I invited\nthe whole village.'],
  [26.0, 28.6, 'Everyone came. | Everyone hoped.'],
  [29.8, 33.6, 'Raka, my best friend, | gets 1/2. | The biggest piece\nof the day.'],
  [34.0, 38.4, 'The second, 1/4. | The third, 1/8. | The fourth, 1/16.'],
  [38.8, 42.0, 'Noon turns\nto evening. | The line reaches\nthe end of the street.'],
  [42.4, 48.6, 'The pieces\nget thinner. | Friend number ten\ngets 1/1,024. | He needs\na magnifying glass.'],
  [49.0, 52.4, 'People start\nto whisper. | Your cake\nmust be gone by now.'],
  [52.8, 55.0, 'The neighborhood\nchief shows up | with a calculator.'],
  [55.4, 58.6, 'Night falls. | 20 people\nhave had a piece.'],
  [59.4, 61.4, 'But my cake\nis still here.'],
  [62.6, 67.4, 'The chief is puzzled. | If the cake\nnever runs out, | where did\nall the pieces go?'],
  [67.8, 71.8, 'So every friend\ncame back | and put their piece\non the tray.'],
  [72.2, 73.5, '1/2,'], [73.5, 74.9, 'plus 1/4,'], [74.9, 76.0, 'plus 1/8,'], [76.0, 77.1, 'plus 1/16.'],
  [77.4, 79.8, 'Piece by piece, | the cake\nbecame whole again.'],
  [80.4, 87.6, 'The conclusion: | 1/2 + 1/4 + 1/8, | on and on\nto infinity, | equals exactly 1.'],
  [88.2, 90.0, 'One whole cake.'],
  [90.4, 93.8, 'But wait. | It is exactly 1 | only if I keep\ncutting forever.'],
  [94.2, 96.4, 'Knock, knock. | Friend number 21\nis here.'],
  [96.8, 99.0, 'So I have to\ncut again.'],
  [99.6, 102.8, 'How long do I\nhave to keep cutting?'],
];
const TWIST_CAP_END = 1e9;
const WHOLE = ['Tapi kueku', 'Satu kue', 'Sampai kapan'];             // lines kept as one caption
// word chunks of ≤ 3 words, timed by length
const CHUNKS = [];
for (const [t0, t1, text] of (LANG === 'en' ? LINES_EN : LINES)) {
  if (text.includes(' | ') || LANG === 'en') {        // hand-made cards: whole phrases, timed by length
    const cards = text.split(' | '), len = cards.map(c => c.length + 6), tot = len.reduce((a, b) => a + b, 0);
    let t = t0; cards.forEach((c, i) => { const d = (t1 - t0) * len[i] / tot; CHUNKS.push({ t0: t, t1: i === cards.length - 1 ? t1 : t + d, text: c }); t += d; });
    continue;
  }
  const words = text.split(' '), groups = [];
  if (WHOLE.some(w => text.startsWith(w))) groups.push(words);
  else for (let i = 0; i < words.length;) { let n = Math.min(3, words.length - i); if (words.length - i - n === 1) n = 2; groups.push(words.slice(i, i + n)); i += n; }
  const len = groups.map(g => g.join(' ').length + 4), tot = len.reduce((a, b) => a + b, 0);
  let t = t0; groups.forEach((g, i) => { const d = (t1 - t0) * len[i] / tot; CHUNKS.push({ t0: t, t1: i === groups.length - 1 ? t1 : t + d, text: g.join(' ') }); t += d; });
}

// on screen: one word at a time (src/kit.js captionWords); the cards above make the SRT
const WORDS = captionWords(CHUNKS);

const Y = PAL.yellow, INK = '#1F2630', BLUE = PAL.blue, RED = PAL.red;
const OT = new THREE.Vector3(0, 0, 0), OH = new THREE.Vector3(0, 0, 300), OP = new THREE.Vector3(60, 0, 300), OD = new THREE.Vector3(500, 0, 0);
const v = (o, x, y, z) => [o.x + x, o.y + y, o.z + z];

// ---------- the queue behind the narrator's house: out the back door, down the path, along the street ----------
const ROADZ = -7.8;
const Q = [];
for (let i = 0; i < 7; i++) Q.push({ x: -1.3 + (i % 2 ? 0.07 : -0.05), z: -2.15 - i * 0.72, ry: 0 });
for (let j = 0; j < 55; j++) Q.push({ x: -2.05 - j * 0.75, z: ROADZ + (j % 2 ? 0.06 : -0.05), ry: Math.PI / 2 });
const KID = 4, HOPE = 9, DOUBT1 = 14, WH_A = 18, WH_B = 19, CROWD = [23, 26, 29, 32];
const q = i => Q[i];

// ---------- story clock ----------
const T_CUT = [30.6, 34.5, 35.9, 37.3, 42.7, 43.0, 43.3, 43.6, 43.9, 44.2];       // friend k takes piece k
for (let k = 11; k <= 20; k++) T_CUT.push(56.8 + (k - 11) * 0.2);                // 11–20 while night falls
const T_DOOR = 24.5, T_DUSK = 38.6, T_DOUBT = 48.8, T_LENS = 47.2, T_RT = 52.8, T_NIGHT = 55.2, T_BACK = 67.6;
const TR = [72.4, 73.6, 75.0, 76.1]; for (let k = 4; k < 20; k++) TR.push(77.4 + (k - 4) * 0.14);   // pieces return
const TOPS = [[59.8, 62.4], [72.0, 79.8], [84.0, 90.0]];
const isTop = t => TOPS.some(([a, b]) => t >= a && t < b);

// ---------- shots: set, light, background; the camera keys follow ----------
// kind: T town, H Ibu, P pizza, D inside the house, X outside the house; aerial: wide shadow box; roof: the house gets its roof
const SHOTS = [
  { t: 0, kind: 'T', mood: 'day' },
  { t: 5.6, kind: 'H', mood: 'room' },
  { t: 9.0, kind: 'P', mood: 'shop' },
  { t: 13.4, kind: 'T', mood: 'day', aerial: true },
  { t: 17.4, kind: 'X', mood: 'day', roof: true },
  { t: 19.4, kind: 'D', mood: 'room' },
  { t: 25.6, kind: 'X', mood: 'day', roof: true, aerial: true },
  { t: 27.4, kind: 'X', mood: 'day', roof: true },
  { t: 29.6, kind: 'D', mood: 'room' },
  { t: 38.6, kind: 'X', mood: 'dusk', roof: true, aerial: true },
  { t: 42.2, kind: 'D', mood: 'roomDusk' },
  { t: 48.8, kind: 'X', mood: 'dusk', roof: true },
  { t: 51.2, kind: 'X', mood: 'dusk', roof: true, aerial: true },
  { t: 52.8, kind: 'X', mood: 'dusk', roof: true },
  { t: 54.0, kind: 'D', mood: 'roomDusk' },
  { t: 55.2, kind: 'X', mood: 'night', roof: true, aerial: true },
  { t: 56.6, kind: 'D', mood: 'roomNight' },
];
const shotAt = t => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t) s = x; return s; };

// every shot leaves air around the people: wide sets, full bodies, headroom; close-ups stop at the chest
const side = (i, t, { dx = 2.5, dz = -4.3, y = 1.8, ly = 1.42, lx = -0.4, cut = true, fov = 42 } = {}) => {   // a queue member, three-quarter front, from the kerb
  const p = q(i); return { t, pos: v(OD, p.x + dx, y, ROADZ + dz), look: v(OD, p.x + lx, ly, p.z), fov, cut };
};
const RT_PATH = [{ t: T_RT, x: -5.2 }, { t: T_RT + 1.2, x: -3.4 }];   // Pak RT walks up the street, by the kerb
const MED = (t, z = 4.6, x = -0.5, cut = true) => ({ t, pos: v(OD, x, 1.75, z), look: v(OD, -0.5, 1.25, -0.2), fov: 42, cut });
const FACE = (t, d = 0, cut = true) => ({ t, pos: v(OD, 1.0 - d * 0.1, 1.7, 1.7 - d * 0.15), look: v(OD, -0.95, 1.45, 0.0), fov: 42, cut });
const TOPCAM = (t, cut = true) => ({ t, pos: v(OD, 0.0, 2.75, 0.0), look: v(OD, 0.0, 0.9, 0.0), fov: 42, cut });
const CAM = [
  // 1 · the rule: frame 0 = host + sign in the plaza; the whole town from above; one pair
  { t: 0, pos: v(OT, 0.5, 1.75, 6.4), look: v(OT, 0, 1.75, 0), fov: 42 },
  { t: 1.8, pos: v(OT, 0.35, 1.72, 5.9), look: v(OT, 0, 1.75, 0), fov: 42 },
  { t: 1.8, pos: v(OT, 15, 16, 24), look: v(OT, -1, 0, -4), fov: 42, cut: true },
  { t: 3.6, pos: v(OT, 11, 13.5, 20), look: v(OT, -1.5, 0, -4), fov: 42 },
  { t: 3.6, pos: v(OT, -4.2, 1.45, 6.9), look: v(OT, -2.8, 1.3, 1.6), fov: 42, cut: true },
  { t: 5.6, pos: v(OT, -4.1, 1.45, 6.4), look: v(OT, -2.8, 1.3, 1.6), fov: 42 },
  // 2 · Ibu
  { t: 5.6, pos: v(OH, -0.5, 1.7, 5.6), look: v(OH, -0.3, 1.35, -0.2), fov: 42, cut: true },
  { t: 7.2, pos: v(OH, -0.35, 1.68, 5.2), look: v(OH, -0.25, 1.33, -0.2), fov: 42 },
  { t: 7.2, pos: v(OH, 0.9, 1.6, 6.0), look: v(OH, 0.1, 1.2, -0.2), fov: 42, cut: true },
  { t: 9.0, pos: v(OH, 1.1, 1.6, 5.8), look: v(OH, 0.2, 1.2, -0.2), fov: 42 },
  // 3 · pizza
  { t: 9.0, pos: v(OP, -0.3, 1.8, 5.8), look: v(OP, 0.1, 1.4, -0.3), fov: 42, cut: true },
  { t: 10.8, pos: v(OP, -0.2, 1.75, 5.4), look: v(OP, 0.15, 1.38, -0.3), fov: 42 },
  { t: 10.8, pos: v(OP, 1.2, 1.65, 5.5), look: v(OP, 0.5, 1.25, 0.0), fov: 42, cut: true },
  { t: 12.6, pos: v(OP, 1.1, 1.65, 5.2), look: v(OP, 0.5, 1.25, 0.0), fov: 42 },
  { t: 12.6, pos: v(OP, 0.3, 2.0, 6.8), look: v(OP, 0.3, 1.3, -0.2), fov: 43, cut: true },
  { t: 13.4, pos: v(OP, 0.3, 2.05, 7.1), look: v(OP, 0.3, 1.3, -0.2), fov: 43 },
  // 4 · the rule is old: the whole kampung from high up, then everyone nods
  { t: 13.4, pos: v(OT, 16, 30, 30), look: v(OT, -6, 0, -10), fov: 42, cut: true },
  { t: 15.4, pos: v(OT, 12, 25, 26), look: v(OT, -5, 0, -9), fov: 42 },
  { t: 15.4, pos: v(OT, -4.5, 5.5, 19), look: v(OT, 0.5, 1.0, -1), fov: 42, cut: true },
  { t: 17.4, pos: v(OT, -2.5, 5.0, 18), look: v(OT, 0.5, 1.0, -1), fov: 42 },
  // 5 · my birthday: the house with balloons; inside, the banner; one cake
  { t: 17.4, pos: v(OD, 4.2, 1.9, -11.4), look: v(OD, -1.4, 2.0, -4.0), fov: 42, cut: true },
  { t: 19.4, pos: v(OD, 3.4, 1.9, -11.1), look: v(OD, -1.4, 2.0, -4.0), fov: 42 },
  { t: 19.4, pos: v(OD, 0.2, 1.8, 5.4), look: v(OD, 0.0, 1.7, -0.8), fov: 42, cut: true },
  { t: 21.2, pos: v(OD, 0.15, 1.75, 4.8), look: v(OD, 0.0, 1.65, -0.8), fov: 42 },
  { t: 21.2, pos: v(OD, 0.4, 1.55, 2.3), look: v(OD, 0.0, 0.95, 0.0), fov: 42, cut: true },
  { t: 22.8, pos: v(OD, 0.35, 1.5, 2.0), look: v(OD, 0.0, 0.95, 0.0), fov: 42 },
  // 6 · the whole kampung: the door bursts open; the line down the street; faces waiting
  { t: 22.8, pos: v(OD, 0.15, 1.55, 4.0), look: v(OD, 0.05, 1.4, -0.6), fov: 42, cut: true },
  { t: 24.4, pos: v(OD, 0.1, 1.5, 3.6), look: v(OD, 0.05, 1.38, -0.6), fov: 42 },
  { t: 24.4, pos: v(OD, 0.9, 1.55, 3.6), look: v(OD, -1.3, 1.3, -1.8), fov: 42, cut: true },
  { t: 25.6, pos: v(OD, 0.7, 1.55, 3.3), look: v(OD, -1.3, 1.32, -1.8), fov: 42 },
  { t: 25.6, pos: v(OD, 13, 19, 9), look: v(OD, -13, 0, -9), fov: 42, cut: true },
  { t: 27.4, pos: v(OD, 11, 23, 7), look: v(OD, -16, 0, -9), fov: 42 },
  side(HOPE, 27.4), { ...side(HOPE, 28.6, { dx: 2.3, dz: -4.0, y: 1.78 }), cut: false },
  { t: 28.6, pos: v(OD, -4.7, 1.55, -3.2), look: v(OD, -1.35, 1.0, -5.05), fov: 42, cut: true },
  { t: 29.6, pos: v(OD, -4.5, 1.53, -3.3), look: v(OD, -1.35, 1.0, -5.05), fov: 42 },
  // 7 · Raka: the biggest piece of the day
  MED(29.6), MED(32.2, 4.3, -0.5, false),
  FACE(32.2), FACE(34.0, 1, false),
  // 8 · two, three (wide), four (close)
  MED(34.0, 4.6, -0.2), MED(37.0, 4.2, -0.22, false),
  FACE(37.0), FACE(38.6, 1, false),
  // 9 · dusk: the line reaches the end of the street
  { t: 38.6, pos: v(OD, 12, 24, 7), look: v(OD, -24, 0, -10), fov: 42, cut: true },
  { t: 42.2, pos: v(OD, 9, 29, 6), look: v(OD, -30, 0, -10), fov: 42 },
  // 10 · thinner and thinner; friend ten and the lens
  { t: 42.2, pos: v(OD, 0.55, 1.9, 1.35), look: v(OD, 0.05, 0.9, 0.0), fov: 42, cut: true },
  { t: 44.4, pos: v(OD, 0.5, 1.82, 1.2), look: v(OD, 0.08, 0.9, 0.0), fov: 42 },
  { t: 44.4, pos: v(OD, 0.25, 1.95, 0.75), look: v(OD, -0.6, 1.0, 0.02), fov: 40, cut: true },
  { t: 45.8, pos: v(OD, 0.18, 1.9, 0.68), look: v(OD, -0.62, 1.0, 0.02), fov: 40 },
  { t: 45.8, pos: v(OD, 1.5, 1.75, 1.5), look: v(OD, -0.95, 1.55, 0.0), fov: 42, cut: true },
  { t: 48.8, pos: v(OD, 1.3, 1.75, 1.3), look: v(OD, -0.95, 1.57, 0.0), fov: 42 },
  // 11 · the whispers
  side(DOUBT1, 48.8), { ...side(DOUBT1, 50.0, { dx: 2.3, dz: -4.0, y: 1.78 }), cut: false },
  { t: 50.0, pos: v(OD, q(WH_A).x + 1.2, 1.95, ROADZ - 3.8), look: v(OD, q(WH_A).x - 0.4, 1.4, ROADZ), fov: 42, cut: true },
  { t: 51.2, pos: v(OD, q(WH_A).x + 1.1, 1.92, ROADZ - 3.6), look: v(OD, q(WH_A).x - 0.4, 1.4, ROADZ), fov: 42 },
  { t: 51.2, pos: v(OD, q(CROWD[0]).x + 7, 3.4, ROADZ - 6.5), look: v(OD, q(CROWD[1]).x - 1.5, 1.4, ROADZ), fov: 42, cut: true },
  { t: 52.8, pos: v(OD, q(CROWD[0]).x + 6.4, 3.2, ROADZ - 6.0), look: v(OD, q(CROWD[1]).x - 1.5, 1.4, ROADZ), fov: 42 },
  // 12 · Pak RT walks up the line with his calculator, and comes in
  { t: 52.8, pos: v(OD, -1.2, 1.7, -11.4), look: v(OD, -5.4, 1.35, -9.2), fov: 42, cut: true },
  { t: 54.0, pos: v(OD, -0.6, 1.7, -11.2), look: v(OD, -3.6, 1.35, -9.2), fov: 42 },
  { t: 54.0, pos: v(OD, 0.9, 1.6, 3.8), look: v(OD, -1.3, 1.3, -1.6), fov: 42, cut: true },
  { t: 55.2, pos: v(OD, 0.75, 1.6, 3.5), look: v(OD, -1.2, 1.3, -1.4), fov: 42 },
  // 13 · night: the street under the lamps; inside, the counter runs to twenty
  { t: 55.2, pos: v(OD, 12, 20, 6), look: v(OD, -16, 0, -10), fov: 42, cut: true },
  { t: 56.6, pos: v(OD, 10.5, 18.5, 5), look: v(OD, -16, 0, -10), fov: 42 },
  { t: 56.6, pos: v(OD, 0.45, 1.85, 4.2), look: v(OD, 0.35, 1.6, -0.8), fov: 42, cut: true },
  { t: 59.0, pos: v(OD, 0.42, 1.82, 3.6), look: v(OD, 0.35, 1.62, -0.8), fov: 42 },
  // 14 · over the shoulder, down: the piece is still there
  { t: 59.0, pos: v(OD, 0.85, 2.35, -1.6), look: v(OD, 0.0, 0.88, 0.1), fov: 42, cut: true },
  { t: 59.8, pos: v(OD, 0.78, 2.3, -1.45), look: v(OD, 0.0, 0.88, 0.08), fov: 42 },
  TOPCAM(59.8), TOPCAM(62.4, false),
  // 15 · Pak RT's calculator; then the two of them, puzzled
  { t: 62.4, pos: v(OD, -1.0, 1.72, 0.95), look: v(OD, 1.15, 1.36, -0.5), fov: 42, cut: true },
  { t: 64.6, pos: v(OD, -0.82, 1.71, 0.82), look: v(OD, 1.15, 1.38, -0.5), fov: 42 },
  { t: 64.6, pos: v(OD, 1.7, 1.8, 4.4), look: v(OD, 0.45, 1.4, -0.3), fov: 42, cut: true },
  { t: 67.6, pos: v(OD, 1.5, 1.78, 4.0), look: v(OD, 0.45, 1.4, -0.3), fov: 42 },
  // 16 · everyone comes back with their piece
  { t: 67.6, pos: v(OD, 0.9, 1.6, 3.8), look: v(OD, -1.3, 1.3, -1.4), fov: 42, cut: true },
  { t: 69.6, pos: v(OD, 0.75, 1.6, 3.5), look: v(OD, -1.2, 1.3, -1.2), fov: 42 },
  { t: 69.6, pos: v(OD, 0.2, 2.2, 5.2), look: v(OD, 0.0, 1.1, -0.2), fov: 42, cut: true },
  { t: 72.0, pos: v(OD, 0.2, 2.1, 4.7), look: v(OD, 0.0, 1.1, -0.2), fov: 42 },
  // 17 · the pieces go home: straight down
  TOPCAM(72.0), TOPCAM(79.8, false),
  // 18 · the whole cake again, everyone cheers; then the conclusion, from above
  { t: 79.8, pos: v(OD, 0.2, 2.1, 5.0), look: v(OD, 0.0, 1.25, -0.2), fov: 42, cut: true },
  { t: 84.0, pos: v(OD, 0.2, 2.0, 4.4), look: v(OD, 0.0, 1.25, -0.2), fov: 42 },
  TOPCAM(84.0), TOPCAM(90.0, false),
  // 19 · the host works it out: exactly 1 only if the cutting never stops
  { t: 90.0, pos: v(OD, 0.15, 1.72, 2.4), look: v(OD, 0.0, 1.45, -0.6), fov: 42, cut: true },
  { t: 94.0, pos: v(OD, 0.12, 1.7, 1.95), look: v(OD, 0.0, 1.47, -0.6), fov: 42 },
  // 20 · knock knock: friend 21 at the door with an empty plate
  { t: 94.0, pos: v(OD, 0.6, 1.8, 1.85), look: v(OD, -1.3, 1.36, -1.75), fov: 42, cut: true },
  { t: 96.6, pos: v(OD, 0.45, 1.77, 1.55), look: v(OD, -1.3, 1.38, -1.75), fov: 42 },
  // 21 · the knife over the glowing corner
  { t: 96.6, pos: v(OD, 0.78, 1.45, 1.2), look: v(OD, 0.18, 0.92, 0.15), fov: 42, cut: true },
  { t: 99.2, pos: v(OD, 0.68, 1.38, 1.02), look: v(OD, 0.18, 0.92, 0.15), fov: 42 },
  // 22 · close on the host: until when?
  { t: 99.2, pos: v(OD, 0.3, 1.66, 1.45), look: v(OD, 0.0, 1.5, -0.62), fov: 42, cut: true },
  { t: END, pos: v(OD, 0.25, 1.64, 1.05), look: v(OD, 0.0, 1.52, -0.62), fov: 42 },
];
const TOP_T = 0;   // (v4 uses isTop)

