// blok3d demo film: "Di dunia ini, berbagi = 1/2" (±12 s). Copy the patterns, replace the story.
// Build: sh make.sh [id|en]  →  film.js = lang_<L>.js + head.js + kit.js + scene.js (one ES module).
// head.js holds the story: narration, caption cards, shots, camera. scene.js builds the sets and animates them.
import { THREE, PAL, MOODS, makeWorld, setMood, setCamera, spring, ramp, ease, lerp, fontsReady, mulberry32 } from './engine.js';
import { mergeGeometries } from './lib/addons/utils/BufferGeometryUtils.js';
import { blokLook, skyTexture, part, plastic, blockFigure, setFace, exprAt, poseBlock, label, labelTex, showLabel } from './blok.js';

export const DURATION = 12.5;
const END = 12.0;                                    // hard cut to black

// ---------- narration ----------
// [t0, t1, text]: one spoken sentence group. " | " separates the phrase cards of the SRT; every card is a WHOLE phrase
// (never cut "Hari ini aku | ulang tahun"). The screen shows the words one at a time (in-this-town captions).
// Digits stay digits; the VO file spells them out. Pace: id ~2.3–2.5 words/s, en ~2.7.
const LINES = {
  id: [
    [0.3, 3.8, 'Di dunia ini, | kalau kamu berbagi, | kamu wajib memberi\ntepat 1/2.'],
    [4.4, 7.4, 'Hari ini Raka datang. | Kueku cuma 1.'],
    [7.8, 11.4, 'Jadi dia dapat 1/2. | Aturan tetap aturan.'],
  ],
  en: [
    [0.3, 3.8, 'In this world, | when you share, | you must give away\nexactly 1/2.'],
    [4.4, 7.4, 'Today Raka came over. | I had just 1 cake.'],
    [7.8, 11.4, 'So he gets 1/2. | Rules are rules.'],
  ],
};
// text inside the scenes, per language
const TX = {
  id: { rule: ['DI DUNIA INI', 'BERBAGI = '], banner: 'RUMAH RAKA' },
  en: { rule: ['IN THIS WORLD', 'SHARING = '], banner: "RAKA'S HOUSE" },
}[LANG];

// cards timed by length inside their sentence window. The cards make the SRT; the screen shows one word at a time.
const CHUNKS = [];
for (const [t0, t1, text] of LINES[LANG]) {
  const cards = text.split(' | '), len = cards.map(c => c.length + 6), tot = len.reduce((a, b) => a + b, 0);
  let t = t0; cards.forEach((c, i) => { const d = (t1 - t0) * len[i] / tot; CHUNKS.push({ t0: t, t1: i === cards.length - 1 ? t1 : t + d, text: c }); t += d; });
}
const WORDS = captionWords(CHUNKS);                  // (src/kit.js)
const cutAt = (word, n = 0) => wordAt(WORDS, word, n) - 0.08;   // cut 2–3 frames before the key word

const Y = PAL.yellow, INK = '#1F2630', BLUE = PAL.blue, RED = PAL.red;
// sets live far apart and are shown one at a time: T town, D the house (inside)
const OT = new THREE.Vector3(0, 0, 0), OD = new THREE.Vector3(500, 0, 0);
const v = (o, x, y, z) => [o.x + x, o.y + y, o.z + z];

// ---------- story clock ----------
const T_DOOR = 4.5, T_WALK = [4.7, 6.3], T_GIVE = 8.0;

// ---------- shots ----------
const SHOTS = [
  { t: 0, kind: 'T', mood: 'day' },
  { t: 4.2, kind: 'D', mood: 'room' },
];
const shotAt = t => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t) s = x; return s; };

// ---------- camera: in-this-town rhythm, a cut about every 2 s, 2–3 frames before the key word ----------
// One slow move per shot. About half the shots wide (figures small, the world above them); close-ups only when a face changes.
// Words differ per language, so the cuts are placed on words of the current language.
const K = LANG === 'en' ? { s2: ['you', 1], s4: ['I'], s5: ['So'], s6: ['Rules'] }
                        : { s2: ['kamu', 1], s4: ['Kueku'], s5: ['Jadi'], s6: ['Aturan'] };
const C2 = cutAt(...K.s2), C4 = cutAt(...K.s4), C5 = cutAt(...K.s5), C6 = cutAt(...K.s6);
const CAM = [
  // 1 · wide street: the host small in a living town
  { t: 0, pos: v(OT, 2.0, 2.3, 10.2), look: v(OT, 0.0, 1.7, -1.5), fov: 42 },
  { t: C2, pos: v(OT, 1.6, 2.2, 9.0), look: v(OT, 0.0, 1.7, -1.3), fov: 42 },
  // 2 · medium on the host and the rule
  { t: C2, pos: v(OT, 1.0, 1.95, 4.4), look: v(OT, 0.0, 1.85, 0.0), fov: 42, cut: true },
  { t: 4.2, pos: v(OT, 0.8, 1.95, 3.9), look: v(OT, 0.0, 1.85, 0.0), fov: 42 },
  // 3 · the room, wide: Raka comes in through the door
  { t: 4.2, pos: v(OD, 0.6, 1.8, 4.6), look: v(OD, -0.45, 1.2, -0.7), fov: 42, cut: true },
  { t: C4, pos: v(OD, 0.5, 1.78, 4.25), look: v(OD, -0.45, 1.2, -0.65), fov: 42 },
  // 4 · the one cake, the host behind it
  { t: C4, pos: v(OD, 0.5, 1.6, 2.45), look: v(OD, 0.0, 1.25, -0.35), fov: 42, cut: true },
  { t: C5, pos: v(OD, 0.42, 1.58, 2.2), look: v(OD, 0.0, 1.25, -0.35), fov: 42 },
  // 5 · over the table: half the cake flies to his plate, the 1/2 pops up; drift toward Raka
  { t: C5, pos: v(OD, 1.55, 1.95, 3.7), look: v(OD, -0.45, 1.25, -0.3), fov: 42, cut: true },
  { t: C6, pos: v(OD, 1.25, 1.9, 3.2), look: v(OD, -0.6, 1.3, -0.2), fov: 42 },
  // 6 · close on the host: rules are rules
  { t: C6, pos: v(OD, 0.3, 1.68, 1.7), look: v(OD, 0.0, 1.5, -0.62), fov: 42, cut: true },
  { t: END, pos: v(OD, 0.25, 1.66, 1.4), look: v(OD, 0.0, 1.52, -0.62), fov: 42 },
];
