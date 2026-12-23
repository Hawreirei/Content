// "The Endless Cake" — In This Town version (blok3d, English). Story: films/in-this-town/kue-tak-habis-kota.md
// Six fixed acts (in-this-town): world & rule 20% · oddity 16% · investigation 15% · truth 21% · crisis 19% · twist 9%.
// Captions: one word at a time. Cuts: about every 2 s, 2–3 frames before a key word. Roll only in the crisis.
import { THREE, PAL, MOODS, makeWorld, setMood, setCamera, spring, ramp, ease, lerp, fontsReady, mulberry32 } from './engine.js';
import { mergeGeometries } from './lib/addons/utils/BufferGeometryUtils.js';
import { blokLook, skyTexture, part, plastic, blockFigure, setFace, exprAt, poseBlock, label, labelTex, showLabel } from './blok.js';

// ---------- acts: [start, end] in seconds ----------
const ACTS = [[0, 27.0], [27.0, 51.4], [51.4, 70.8], [70.8, 100.8], [100.8, 126.4], [126.4, 137.6]];
export const DURATION = 138.4;
const END = 137.6;                                   // the closing line, then straight to black

// ---------- narration: [act, text, pause before (s)]. " | " splits SRT cards (whole phrases) ----------
const SCRIPT = [
  [0, 'In this town, | there is one rule.'],
  [0, 'When you share, | you must give away | exactly half | of what you have.'],
  [0, 'Not more. | Not less.'],
  [0, 'Mrs. Sari has ten oranges. | Her neighbor gets five.'],
  [0, 'Grandpa has two kites. | His grandson gets one.'],
  [0, 'The meatball seller | has one bowl. | His friend gets half a bowl.'],
  [0, 'Everyone follows the rule.'],
  [0, 'Today is my birthday.'],
  [0, 'Mom made one cake. | Just one.'],
  [0, 'And I invited | all my friends.'],
  [1, 'Raka comes first.'],
  [1, 'He gets half the cake.'],
  [1, 'Half is left | on my plate.'],
  [1, 'My second friend gets half | of what is left.'],
  [1, 'So does the third.'],
  [1, 'My cake gets smaller.'],
  [1, 'The line goes past the gate.'],
  [1, 'My tenth friend gets a piece | the size of a dice.'],
  [1, 'Then Raka asks,'],
  [1, '"Why isn\'t your cake | gone yet?"'],
  [1, 'I look at my plate.'],
  [1, 'There is still | a tiny piece.'],
  [2, 'We want to know | when it ends.'],
  [2, 'The mayor | of our town | brings a small knife.'],
  [2, 'All my friends watch.'],
  [2, 'He tries it himself.'],
  [2, 'Cut it in half.'],
  [2, 'Still there.'],
  [2, 'Cut it in half again.'],
  [2, 'Still there.'],
  [2, 'A third time.'],
  [2, 'Still there.'],
  [2, 'The piece gets smaller | every time, | but it never disappears.'],
  [3, 'Then I understand.'],
  [3, 'Every time I share, | I only give away half.'],
  [3, 'The other half | always stays on my plate.'],
  [3, 'However small it gets, | half always stays behind.'],
  [3, 'So my cake | will never be gone.'],
  [3, 'The mayor collects | all my friends\' pieces.'],
  [3, 'Half, | plus a quarter, | plus an eighth, | and so on.'],
  [3, 'Put back together, | they make one cake.'],
  [3, 'Almost whole.'],
  [3, 'The only thing missing | is the tiny piece | on my plate.'],
  [3, 'If I keep sharing forever, | their pieces make | one whole cake.'],
  [3, 'Exactly one.'],
  [4, 'But the line | is not over.'],
  [4, 'More friends | are still waiting.'],
  [4, 'My piece is now | as small as a crumb.'],
  [4, 'The knife | can barely cut it.'],
  [4, 'My friends | start to complain.'],
  [4, '"Where is my share?"'],
  [4, 'A rule is a rule.'],
  [4, 'I am not allowed | to give it all away.'],
  [4, 'I may only give half.'],
  [4, 'The night gets late.'],
  [4, 'The clock is past ten.'],
  [4, 'I cut the crumb slowly, | with shaking hands.'],
  [5, 'At last, | the final friend | gets his share.'],
  [5, 'I sigh with relief.'],
  [5, 'Then, knock, knock.', 0.9],                   // a short silence before the twist
  [5, 'Someone is at the door.'],
  [5, 'One more friend has come.'],
  [5, 'How long | do I keep cutting?', 0.3],
];

// sentence windows: inside each act, by word count, with a breath between sentences
const LINES = [];
{
  const GAP = 0.22, LEAD = 0.25, TAIL = 0.35;
  ACTS.forEach(([a0, a1], ai) => {
    const ss = SCRIPT.filter(s => s[0] === ai), wn = ss.map(s => s[1].replace(/\|/g, ' ').split(/\s+/).filter(Boolean).length + 0.6);
    const pauses = ss.reduce((p, s) => p + (s[2] || 0), 0), tail = ai === ACTS.length - 1 ? 0.15 : TAIL;
    const avail = a1 - a0 - LEAD - tail - GAP * (ss.length - 1) - pauses, tot = wn.reduce((a, b) => a + b, 0);
    let t = a0 + LEAD;
    ss.forEach((s, i) => { t += s[2] || 0; const d = avail * wn[i] / tot; LINES.push([t, t + d, s[1]]); t += d + GAP; });
  });
}
// SRT cards (whole phrases), then the words on screen
const CHUNKS = [];
for (const [t0, t1, text] of LINES) {
  const cards = text.split(' | '), len = cards.map(c => c.length + 6), tot = len.reduce((a, b) => a + b, 0);
  let t = t0; cards.forEach((c, i) => { const d = (t1 - t0) * len[i] / tot; CHUNKS.push({ t0: t, t1: i === cards.length - 1 ? t1 : t + d, text: c }); t += d; });
}
const WORDS = captionWords(CHUNKS);
// the k-th word (from 0) of sentence s starts at SW(s, k); cut 2–3 frames before it
const SWORDS = LINES.map(([t0, t1]) => WORDS.filter(w => w.t0 >= t0 - 1e-6 && w.t0 < t1 - 1e-6));
const SW = (s, k = 0) => SWORDS[s][k].t0, SE = s => LINES[s][1];
const CUT = (s, k = 0) => SW(s, k) - 0.08;

const Y = PAL.yellow, INK = '#1F2630', BLUE = PAL.blue, RED = PAL.red;
// sets live far apart: T the town plaza; D the house (inside), X the same house seen from outside (yard, queue, street)
const OT = new THREE.Vector3(0, 0, 0), OD = new THREE.Vector3(500, 0, 0);
const v = (o, x, y, z) => [o.x + x, o.y + y, o.z + z];
// act 1 vignettes on the plaza (the host stands at 0,0 under the rule sign)
const SARI = { x: -4.2, z: 3.4 }, MEAT = { x: 5.2, z: 1.9 }, KITE = { x: -3.4, z: 8.4 };
// the house: table 2.2 × 0.85 at the centre; my tray (the cake) at x 0, an empty bread board at x 0.75
const BOARD_X = 0.75, SPOT = { x: -1.4, z: 0.02 }, RAKA2 = { x: -2.0, z: 0.9 }, PRT = { x: 0.85, z: -0.85 }, FF = { x: -0.15, z: 1.05 };
const RSPOT = [[-1.45, 0.25, Math.PI / 2], [-1.45, -0.45, Math.PI / 2], [-2.15, 0.6, Math.PI / 2], [-2.15, -0.25, Math.PI / 2], [1.55, 0.45, -Math.PI / 2],
  [2.25, 0.15, -Math.PI / 2], [-0.95, 0.95, 2.4], [0.6, 1.0, -2.6], [1.55, -0.4, -Math.PI / 2], [-2.0, 1.2, 2.2]];
const CR = [0.24, 0.86, 0.24];                                          // the crumb: the front right corner of my tray
const GAP = [BOARD_X + 0.247, 0.86, 0.246];                             // …and the hole it leaves in the cake rebuilt on the board
// the queue: out of the back door, across the yard, through the gate, down the street
const ROADZ = -7.8, Q = [];
for (let i = 0; i < 7; i++) Q.push({ x: -1.3 + (i % 2 ? 0.07 : -0.05), z: -2.15 - i * 0.72, ry: 0 });
for (let j = 0; j < 55; j++) Q.push({ x: -2.05 - j * 0.75, z: ROADZ + (j % 2 ? 0.06 : -0.05), ry: Math.PI / 2 });
const KID = 4, ANGRY = [12, 15, 19, 24];

// ---------- the story clock (all on words) ----------
const T_CUT = [SW(11, 2), SW(13, 4), SW(14, 3)];                         // friends 1–3 (Raka first)
for (let k = 4; k <= 9; k++) T_CUT.push(SW(15, 0) + 0.15 + (k - 4) * 0.22);  // 4–9 while "my cake gets smaller"
T_CUT.push(SW(17, 3));                                                  // 10: the dice-sized piece
T_CUT.push(SW(26, 3), SW(28, 3), SW(30, 1));                            // 11–13: the mayor, three times
T_CUT.push(SW(56, 7) + 0.2);                                            // 14: the crumb, with shaking hands
const T_GIVE14 = SW(57, 5);                                             // …and that half goes to the final friend
const T_RAKA = SW(10, 0) - 0.1, T_GATHER = ACTS[2][0] - 0.2, T_RT = SW(23, 0) - 0.1, T_BACK = SW(38, 1);
const TR = [SW(39, 0), SW(39, 3), SW(39, 6)]; for (let k = 4; k <= 13; k++) TR.push(SW(39, 7) + (k - 4) * 0.12);   // pieces come home, to the board
const T_GIVE_ORANGE = SW(3, 7), T_GIVE_KITE = SW(4, 6), T_GIVE_BALLS = SW(5, 9), T_CAKE = SW(8, 1);
const T_RET = ACTS[4][0];                                               // act 5: the pieces are back on the plates
const T_COMPLAIN = SW(49, 2), T_POINT = SW(50, 0), T_DOOR_SHUT = SW(58, 3), T_KNOCK = [SW(59, 1), SW(59, 2)], T_DOOR2 = SW(60, 2), T_F21 = SW(61, 0);
const clockH = t => 15 + t * 0.0582;                                    // 15:00 at the start, past ten in the crisis

// ---------- shots: one slow move each, a cut about every 2 s, 2–3 frames before the key word ----------
// size: wide (figures small, the world above) · medium · close (only when a face changes) · insert (an object) · top (diagram) · aerial
const SH = [];
const S = (t, set, mood, size, desc, a, b, o = {}) => SH.push({ t, set, mood, size, desc, a, b, ...o });
// frame a target: camera at distance d, azimuth az (0 = in front, +z), elevation el (rad)
const F = (tg, d, az = 0, el = 0.1) => [[tg[0] + d * Math.sin(az) * Math.cos(el), tg[1] + d * Math.sin(el), tg[2] + d * Math.cos(az) * Math.cos(el)], tg];
const FS = (tg, d, az, el, push = 0.9, tg2 = tg) => [F(tg, d, az, el), F(tg2, d * push, az, el)];
const HEAD = [0, 1.52, -0.62], TRAY = [0, 0.9, 0], DOOR = [-1.3, 1.25, -1.8];
// act 1 · the world and its rule (day: blue sky, green plaza)
S(0, 'T', 'day', 'wide', 'Plaza from the kerb: the host small at the bottom under the rule sign; around him pairs split things in half', [[0.6, 2.4, 11.8], [0, 2.7, -3]], [[0.45, 2.2, 10.2], [0, 2.5, -3]]);
S(CUT(1, 7), 'T', 'day', 'medium', 'The host under the sign, pointing up at it', ...FS([0, 1.9, 0], 6.0, 0.12, 0.04));
S(CUT(2, 0), 'T', 'day', 'medium', 'The host, firm: not more, not less (finger up)', ...FS([0, 1.45, 0], 4.0, 0.15, 0.05));
S(CUT(3, 0), 'T', 'day', 'wide', 'Mrs. Sari\'s fruit stall: ten oranges, "10"', ...FS([SARI.x + 0.3, 1.2, SARI.z], 9.0, 0.5, 0.12, 0.92));
S(CUT(3, 5), 'T', 'day', 'medium', 'Five oranges hop into the neighbor\'s bag: "5" and "5"', ...FS([SARI.x + 0.5, 1.1, SARI.z], 5.2, 0.45, 0.15));
S(CUT(4, 0), 'T', 'day', 'wide', 'Low wide: Grandpa with two kites high over the plaza, "2"', [[KITE.x + 1.4, 0.9, KITE.z + 7.5], [KITE.x + 0.2, 3.2, KITE.z - 1.5]], [[KITE.x + 1.3, 0.88, KITE.z + 6.8], [KITE.x + 0.2, 3.2, KITE.z - 1.5]]);
S(CUT(4, 4), 'T', 'day', 'close', 'The grandson takes one string: surprise, then a big smile, "1"', ...FS([KITE.x + 0.4, 1.12, KITE.z + 0.15], 2.6, -0.3, 0.12, 0.9));
S(CUT(5, 0), 'T', 'day', 'wide', 'The meatball cart: the seller holds one full bowl, "1 bowl"', ...FS([MEAT.x + 0.5, 1.2, MEAT.z - 0.4], 9.5, 0.1, 0.12, 0.92));
S(CUT(5, 6), 'T', 'day', 'medium', 'Half the meatballs hop into the friend\'s bowl, "1/2" and "1/2"', ...FS([MEAT.x + 0.47, 1.15, MEAT.z], 5.2, 0.0, 0.2));
S(CUT(6, 0), 'T', 'day', 'aerial', 'High over the plaza: every pair has split something, "1/2" everywhere', [[14, 16, 24], [-1, 0, 2]], [[11, 13.5, 20], [-1.5, 0, 2]], { aerial: true });
S(CUT(7, 0), 'X', 'day', 'wide', 'My house from the street: balloons on the fence', [[5.5, 1.7, -11.6], [-1.2, 2.4, -3.5]], [[4.7, 1.7, -11.4], [-1.2, 2.4, -3.5]], { roof: true, fov: 50 });
S(CUT(8, 0), 'D', 'room', 'wide', 'Inside: Mom sets down one cake, "1 cake"', ...FS([0.2, 1.2, -0.4], 8.5, 0.1, 0.16, 0.93), { fov: 48 });
S(CUT(9, 0), 'D', 'room', 'medium', 'Me with a fan of invitations; the door behind me', ...FS([-0.35, 1.3, -0.8], 3.8, 0.15, 0.08));
// act 2 · the oddity (afternoon party: warm orange)
S(CUT(10, 0), 'D', 'party', 'wide', 'The door opens, Raka walks in waving', ...FS([-0.6, 1.2, -1.0], 8.5, 0.18, 0.14, 0.93), { fov: 48 });
S(CUT(11, 0), 'D', 'party', 'wide', 'High over the table: the knife halves the cake, half flies to Raka, "1/2"', ...FS([-0.6, 1.0, 0], 5.2, 0.35, 0.42), { fov: 45 });
S(CUT(12, 0), 'D', 'party', 'insert', 'The half left on my tray, "1/2"', ...FS([0.1, 0.92, 0], 1.3, 0.35, 0.5));
S(CUT(13, 0), 'D', 'party', 'wide', 'My second friend at the table gets a quarter, "1/4"', ...FS([-0.6, 1.15, -0.1], 8.0, -0.1, 0.15, 0.93), { fov: 48 });
S(CUT(14, 0), 'D', 'party', 'insert', 'Low on the tray: the knife cuts an eighth', ...FS([0.0, 0.9, 0.0], 0.95, 0.6, 0.3));
S(CUT(15, 0), 'D', 'party', 'top', 'From above: six quick cuts, the yellow outlines pile up', [[0.0, 2.6, 0.0], [0.0, 0.9, 0.0]], [[0.04, 2.3, 0.04], [0.04, 0.9, 0.04]], { top: true });
S(CUT(16, 0), 'X', 'afternoon', 'aerial', 'High over the house: the line runs out the gate and down the street', [[13, 19, 9], [-13, 0, -9]], [[11, 23, 7], [-16, 0, -9]], { roof: true, aerial: true });
S(CUT(17, 0), 'D', 'party', 'wide', 'My tenth friend gets a tiny piece, "1/1,024"', ...FS([-1.0, 1.25, 0], 7.0, -0.2, 0.15, 0.92), { fov: 45 });
S(CUT(17, 7), 'D', 'party', 'insert', 'The piece on the plate, next to a dice: the same size', ...FS([-0.88, 1.14, 0.04], 0.55, 0.6, 0.7));
S(CUT(18, 0), 'D', 'party', 'wide', 'Raka looks at my tray, then turns to me', ...FS([-1.2, 1.2, 0.3], 6.0, -0.55, 0.15), { fov: 45 });
S(CUT(19, 0), 'D', 'party', 'close', 'Raka, puzzled: "Why isn\'t your cake gone yet?"', ...FS([RAKA2.x, 1.55, RAKA2.z], 2.6, 1.9, 0.05, 0.9));
S(CUT(20, 0), 'D', 'party', 'close', 'I look down; the camera tilts with me to the tray', F(HEAD, 2.6, 0.25, 0.05), [F(HEAD, 2.5, 0.25, 0.08)[0], [0.05, 1.0, -0.15]]);
S(CUT(21, 0), 'D', 'party', 'insert', 'A tiny glowing piece in the corner of the tray; push in', [[0.62, 1.08, 0.62], CR], [[0.48, 1.0, 0.48], CR]);
// act 3 · the investigation (dusk: pink and gold)
S(CUT(22, 0), 'D', 'roomDusk', 'wide', 'Dusk light: me, Raka and all my friends around the table', ...FS([0, 1.15, -0.3], 9.0, 0.05, 0.18, 0.94), { fov: 50 });
S(CUT(23, 0), 'D', 'roomDusk', 'wide', 'The mayor comes in through the door with a small knife and walks round the table', [F([-0.4, 1.2, -1.1], 8, 0.25, 0.14)[0], [-0.6, 1.2, -1.2]], [F([-0.4, 1.2, -1.1], 7.5, 0.25, 0.14)[0], [0.6, 1.2, -0.8]], { fov: 48 });
S(CUT(24, 0), 'D', 'roomDusk', 'wide', 'All my friends watch: their faces, from across the table', ...FS([-1.7, 1.35, 0.2], 4.5, 1.2, 0.12), { fov: 45 });
S(CUT(25, 0), 'D', 'roomDusk', 'wide', 'From high in front: the mayor raises the knife over the tray', ...FS([0.6, 1.3, -0.6], 5.5, 0.15, 0.3), { fov: 45 });
S(CUT(26, 0), 'D', 'roomDusk', 'top', 'From above, close: cut in half', [[0.24, 1.38, 0.24], CR], [[0.24, 1.28, 0.24], CR], { top: true });
S(CUT(27, 0), 'D', 'roomDusk', 'medium', 'Two friends lean in, surprised: still there', ...FS([-2.15, 1.5, 0.18], 3.6, 1.0, 0.06));
S(CUT(28, 0), 'D', 'roomDusk', 'insert', 'Low on the tray: cut in half again', [[0.7, 1.04, 0.7], CR], [[0.62, 1.01, 0.62], CR]);
S(CUT(29, 0), 'D', 'roomDusk', 'close', 'The mayor, frowning: still there', ...FS([PRT.x, 1.55, PRT.z], 2.6, -0.25, 0.05));
S(CUT(30, 0), 'D', 'roomDusk', 'top', 'From above: a third time', [[0.24, 1.28, 0.24], CR], [[0.24, 1.2, 0.24], CR], { top: true });
S(CUT(31, 0), 'D', 'roomDusk', 'medium', 'Raka and me, eyes wide', ...FS([-0.75, 1.45, -0.2], 4.0, -0.15, 0.08));
S(CUT(32, 0), 'D', 'roomDusk', 'wide', 'The mayor scratches his head; everyone stares at the tray', ...FS([0.2, 1.2, -0.3], 8.0, 0.25, 0.16, 0.93), { fov: 48 });
// act 4 · the truth (night: deep blue room, gold lamp)
S(CUT(33, 0), 'D', 'roomNight', 'close', 'Me: it clicks', ...FS(HEAD, 2.6, 0.2, 0.05));
S(CUT(34, 0), 'D', 'roomNight', 'top', 'Diagram from above: every outline is a half I gave away', [[0.0, 2.05, 0.0], [0.0, 0.9, 0.0]], [[0.02, 1.9, 0.02], [0.02, 0.9, 0.02]], { top: true });
S(CUT(35, 0), 'D', 'roomNight', 'top', 'Closer on the corner: the half that stays, "stays"', [[0.17, 1.42, 0.17], [0.17, 0.9, 0.17]], [[0.2, 1.3, 0.2], [0.2, 0.9, 0.2]], { top: true });
S(CUT(36, 0), 'D', 'roomNight', 'insert', 'Macro on the glowing crumb, push in', [[0.6, 1.02, 0.6], CR], [[0.46, 0.96, 0.46], CR]);
S(CUT(37, 0), 'D', 'roomNight', 'wide', 'I smile; Raka and the friends around the lamp-lit table', ...FS([0, 1.2, -0.2], 8.5, 0.12, 0.16, 0.93), { fov: 50 });
S(CUT(38, 0), 'D', 'roomNight', 'wide', 'The mayor waves my friends over with their plates', ...FS([0.4, 1.15, -0.3], 7.5, 0.45, 0.15), { fov: 48 });
S(CUT(39, 0), 'D', 'roomNight', 'top', 'From above the board: half, a quarter, an eighth land', [[BOARD_X, 2.5, -0.08], [BOARD_X, 0.9, -0.08]], [[BOARD_X, 2.35, -0.08], [BOARD_X, 0.9, -0.08]], { top: true });
S(CUT(39, 4), 'D', 'roomNight', 'wide', 'The small pieces fly in from every plate, one after another', ...FS([0.3, 1.05, 0], 6.0, 0.05, 0.3), { fov: 48 });
S(CUT(40, 0), 'D', 'roomNight', 'wide', 'One cake again on the board; my friends cheer', ...FS([0.3, 1.15, -0.1], 7.5, -0.3, 0.15), { fov: 48 });
S(CUT(41, 0), 'D', 'roomNight', 'insert', 'Low on its corner: almost whole', [[GAP[0] + 0.42, 1.02, 0.62], GAP], [[GAP[0] + 0.36, 1.0, 0.55], GAP]);
S(CUT(42, 0), 'D', 'roomNight', 'top', 'From above: the one hole in the rebuilt cake, "missing 1/8,192"', [[GAP[0] - 0.05, 1.45, GAP[2] - 0.05], [GAP[0] - 0.05, 0.9, GAP[2] - 0.05]], [[GAP[0] - 0.04, 1.36, GAP[2] - 0.04], [GAP[0] - 0.04, 0.9, GAP[2] - 0.04]], { top: true });
S(CUT(43, 0), 'D', 'roomNight', 'wide', 'The lamp-lit table, slow push in: 1/2 + 1/4 + 1/8 + … = 1', ...FS([0.35, 1.45, 0], 8.5, 0.05, 0.14, 0.82), { fov: 50 });
// act 5 · the crisis (red and magenta; the horizon tilts, alternating; the lamp flickers)
S(CUT(45, 0), 'X', 'crisisOut', 'wide', 'Act 1\'s house shot again, at night: the line is still there', [[5.5, 1.7, -11.6], [-1.2, 2.4, -3.5]], [[4.9, 1.7, -11.45], [-1.2, 2.4, -3.5]], { roof: true, fov: 50, roll: 0.1 });
S(CUT(46, 0), 'X', 'crisisOut', 'wide', 'Along the line in the street: tired, cross faces', [[-7.6, 1.9, -11.6], [-14.0, 1.3, -7.8]], [[-7.9, 1.88, -11.4], [-14.0, 1.3, -7.8]], { roof: true, roll: -0.12 });
S(CUT(47, 0), 'D', 'crisis', 'insert', 'The crumb, smaller than ever', [[0.55, 1.02, 0.55], CR], [[0.45, 0.97, 0.45], CR], { roll: 0.08 });
S(CUT(48, 0), 'D', 'crisis', 'insert', 'The knife hovers; the blade is wider than the crumb', [[0.62, 1.3, 0.95], [0.2, 0.95, 0.15]], [[0.55, 1.27, 0.84], [0.2, 0.95, 0.15]], { roll: -0.14 });
S(CUT(49, 0), 'D', 'crisis', 'wide', 'Through the open door, the line starts to complain', ...FS([-1.3, 1.4, -2.2], 6.0, 0.2, 0.3), { fov: 46, roll: 0.12 });
S(CUT(50, 0), 'D', 'crisis', 'close', 'The first in line points: "Where is my share?"', ...FS([Q[0].x, 1.52, Q[0].z], 2.5, 0.15, 0.03), { roll: -0.16 });
S(CUT(51, 0), 'D', 'crisis', 'close', 'Me, jaw set: a rule is a rule', ...FS(HEAD, 2.6, 0.2, 0.05), { roll: 0.1 });
S(CUT(52, 0), 'D', 'crisis', 'wide', 'The rule sign on the wall above me: "SHARING = 1/2"', ...FS([0.3, 1.85, -1.0], 6.5, 0.1, 0.06), { fov: 46, roll: -0.12 });
S(CUT(53, 0), 'D', 'crisis', 'insert', 'Low on the tray: only half may go', [[0.7, 1.0, 0.7], CR], [[0.62, 0.98, 0.62], CR], { roll: 0.15 });
S(CUT(54, 0), 'X', 'crisisOut', 'wide', 'My house from across the street at night, every window lit', [[5.5, 5.5, -15.5], [-1, 2.0, -3]], [[4.8, 5.2, -15.0], [-1, 2.0, -3]], { roof: true, roll: -0.1 });
S(CUT(55, 0), 'D', 'crisis', 'insert', 'The wall clock: past ten', [[-2.3, 2.42, -0.75], [-2.55, 2.52, -1.7]], [[-2.34, 2.44, -0.9], [-2.55, 2.52, -1.7]], { roll: 0.14 });
S(CUT(56, 0), 'D', 'crisis', 'medium', 'I bend over the tray, the knife trembling', ...FS([0.05, 1.3, -0.4], 3.6, 0.3, 0.15), { roll: -0.15 });
S(CUT(56, 5), 'D', 'crisis', 'insert', 'Extreme close: the blade shakes, then cuts the crumb', [[0.44, 0.99, 0.44], CR], [[0.38, 0.96, 0.38], CR], { roll: 0.18 });
// act 6 · the twist (late night: cold blue, level again, a short silence before the knock)
S(CUT(57, 0), 'D', 'roomLate', 'wide', 'The final friend takes the last share, "1/16,384"', ...FS([-0.1, 1.2, 0.3], 7.0, 0.35, 0.3), { fov: 48 });
S(CUT(58, 0), 'D', 'roomLate', 'close', 'I breathe out; behind me the door swings shut. Silence', ...FS([-0.5, 1.5, -1.1], 3.4, 0.4, 0.04));
S(CUT(59, 0), 'D', 'roomLate', 'wide', 'The closed door. Knock, knock: it rattles; everyone turns', ...FS(DOOR, 7.0, 0.25, 0.1), { fov: 46 });
S(CUT(60, 0), 'D', 'roomLate', 'medium', 'The door swings open on the dark: someone stands there', ...FS([-1.3, 1.25, -2.0], 3.2, 0.1, 0.05));
S(CUT(61, 0), 'D', 'roomLate', 'close', 'One more friend steps in, smiling, holding out a plate', ...FS([-1.3, 1.5, -1.6], 2.5, 0.1, 0.03));
S(CUT(62, 0), 'D', 'roomLate', 'close', 'Me, worried, knife in hand; slow push in, then black', ...FS(HEAD, 2.8, 0.15, 0.05, 0.72));

const SHOTS = SH.map(s => ({ t: s.t, kind: s.set, mood: s.mood, top: !!s.top, aerial: !!s.aerial, roof: !!s.roof }));
const shotAt = t => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t) s = x; return s; };
const CAM = [];
SH.forEach((s, i) => {
  const o = s.set === 'T' ? OT : OD, t1 = i < SH.length - 1 ? SH[i + 1].t : DURATION, fov = s.fov ?? 42, roll = s.roll ?? 0;
  CAM.push({ t: s.t, pos: v(o, ...s.a[0]), look: v(o, ...s.a[1]), fov, roll, cut: i > 0 });
  CAM.push({ t: i < SH.length - 1 ? t1 - 1e-3 : t1, pos: v(o, ...s.b[0]), look: v(o, ...s.b[1]), fov, roll });
});
const isTop = t => shotAt(t).top;
window.__SHOTS = SH.map((s, i) => ({ t: s.t, t1: i < SH.length - 1 ? SH[i + 1].t : END, set: s.set, mood: s.mood, size: s.size, desc: s.desc, roll: s.roll || 0 }));
