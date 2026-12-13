// Demo film: "Lupa 7 × 8?" (13.2 s, silent draft). Two sets, each its own mood:
// the study (beat 1 hook on the chalkboard, beat 2 number cards 5-6-7-8 on the table → 56 = 7 × 8),
// hard cut, the storehouse (beat 3 crates stack up 7 levels × 8 columns, beat 4 the host holds up 56).
import {
  THREE, PAL, makeWorld, setMood, setCamera, card, pop, loadFigure, setMouth, poseFigure, box, face, textTexture,
  spring, ramp, ease, lerp, setCaption, fontsReady, dust,
} from './engine.js';
import * as P from './props.js';

export const DURATION = 13.2;

const CAPS = [
  { t0: 0.3, t1: 2.1, text: 'Lupa 7 × 8?' },
  { t0: 2.1, t1: 3.5, text: 'Lihat urutannya:' },
  { t0: 3.5, t1: 5.2, text: '5, 6, 7, 8.' },
  { t0: 5.2, t1: 7.25, text: 'Jadi\n56 = 7 × 8.' },
  { t0: 7.3, t1: 9.3, text: '7 baris,\n8 kolom,' },
  { t0: 9.3, t1: 11.0, text: 'pas 56 kotak.' },
  { t0: 11.0, t1: 13.2, text: 'Ingat saja:\n5, 6, 7, 8.' },
];
const Y = PAL.yellow, I = PAL.ink, R = PAL.red, CH = PAL.chalk;
const CUT = 7.3;
const O = new THREE.Vector3(20, 0, 0);                  // the storehouse set, far out of sight of the study
const PITCH = 0.2, SX = O.x + 0.3, SZ = -1.18;          // crate stack: 8 columns × 7 levels against the back wall

// low camera at eye height of the host, close; every shot keeps moving
const CAM = [
  { t: 0, pos: [0.05, 1.6, 3.7], look: [-0.05, 1.55, -0.9], fov: 42 },      // frame 0: host + chalkboard question
  { t: 2.0, pos: [0.12, 1.56, 3.35], look: [0.02, 1.5, -0.9], fov: 42 },     // slow push on the hook
  { t: 3.4, pos: [0.0, 1.4, 4.5], look: [0.0, 1.22, 0.2], fov: 42 },        // tilt down to the table
  { t: 5.1, pos: [-0.1, 1.35, 4.3], look: [-0.05, 1.18, 0.25], fov: 42 },
  { t: 5.85, pos: [-0.28, 1.28, 3.75], look: [-0.32, 1.12, 0.3], fov: 42 },  // push in on 56
  { t: 7.25, pos: [0.15, 1.5, 4.9], look: [0.1, 1.3, -0.3], fov: 44 },       // pull back: board answer + cards
  { t: CUT, pos: [O.x + 0.12, 1.45, 5.2], look: [O.x + 0.12, 1.1, -0.9], fov: 44, cut: true },
  { t: 9.3, pos: [O.x + 0.02, 1.5, 4.85], look: [O.x + 0.02, 1.12, -0.9], fov: 44 },
  { t: 11.0, pos: [O.x - 0.15, 1.52, 4.6], look: [O.x - 0.2, 1.15, -0.9], fov: 44 },
  { t: 13.2, pos: [O.x - 0.72, 1.72, 2.9], look: [O.x - 0.78, 1.6, -0.5], fov: 42 }, // push to the host and 56
];

function study(scene) {
  const g = new THREE.Group(); scene.add(g);
  const back = -1.6;
  g.add(P.floor(9, 9, P.plankTex([9, 9])));
  const w = P.wall(9, 4.2, { color: '#3F6B66' }); w.position.z = back; g.add(w);
  const ws = P.wainscot(9, 0.92); ws.position.z = back; g.add(ws);
  const sh = P.shelf(0.85, 1.3, 3, 5); sh.position.set(-0.9, 0.98, back + 0.12); g.add(sh);
  const board = P.chalkboard([
    [{ text: '7 × 8 = ', color: CH }, { text: '?', color: '#F08A7A' }],
    [{ text: '7 × 8 = ', color: CH }, { text: '56', color: '#F6D262' }],
  ], { w: 1.25, h: 0.82, y: 1.98 }); board.position.set(0.38, 0, back); g.add(board);
  const win = P.windowFrame({ w: 0.75, h: 1.0, y: 1.8 }); win.position.set(1.62, 0, back); g.add(win);
  const pl = P.plant({ seed: 4, h: 1.0 }); pl.position.set(1.3, 0, back + 0.45); g.add(pl);
  const tb = P.table(2.4, 0.75, 0.78); tb.position.set(0, 0, 0.22); g.add(tb);
  const st = P.bookStack(4, 3); st.position.set(1.0, 0.78, 0.12); g.add(st);
  const mg = P.mug('#C8463A'); mg.position.set(-1.0, 0.78, 0.18); g.add(mg);
  // foreground chair, seen from behind: gives the low camera something to look past
  const ch = new THREE.Group(); ch.position.set(-0.75, 0, 1.55); ch.rotation.y = 0.35; g.add(ch);
  const seat = box(0.46, 0.05, 0.44, '#5E3E28', { surf: 'wood' }); seat.position.y = 0.46; ch.add(seat);
  for (const x of [-0.19, 0.19]) { const up = box(0.05, 0.95, 0.05, '#4E3322', { surf: 'wood' }); up.position.set(x, 0.48, 0.2); ch.add(up); }
  for (const y of [0.72, 0.88]) { const rail = box(0.42, 0.07, 0.03, '#5E3E28', { surf: 'wood' }); rail.position.set(0, y, 0.2); ch.add(rail); }
  for (const x of [-0.19, 0.19]) { const leg = box(0.05, 0.46, 0.05, '#4E3322', { surf: 'wood' }); leg.position.set(x, 0.23, -0.18); ch.add(leg); }
  const lp = P.lamp({ y: 2.6, top: 4.2 }); lp.position.set(0.15, 0, 0.1); g.add(lp);
  return { board };
}

function storehouse(scene) {
  const g = new THREE.Group(); g.position.copy(O); scene.add(g);
  const back = -1.4;
  g.add(P.floor(9, 9, P.plankTex([7, 7], { base: '#5A3E2B', seed: 8 })));
  const w = P.wall(9, 4.2, { map: P.brickTex([9, 4.2 / 0.72]) }); w.position.z = back; g.add(w);
  const bm = P.beam(9); bm.position.set(0, 2.9, back + 0.3); g.add(bm);
  for (const x of [-1.9, 2.4]) { const post = box(0.16, 2.9, 0.16, '#4E3524', { surf: 'wood' }); post.position.set(x, 1.45, back + 0.3); g.add(post); }
  const bl = P.bulb({ y: 2.45, top: 2.85 }); bl.position.set(0.3, 0, back + 0.55); g.add(bl);
  // dressing around the stack
  const br = P.barrel(); br.position.set(-1.75, 0, back + 0.45); g.add(br);
  [[1.05, 0.55, 1, 1.1], [1.4, 0.75, 2, 0.95], [-1.55, 0.95, 3, 1.0]].forEach(([x, z, seed, s]) => { const k = P.sack({ seed, s }); k.position.set(x, 0, z); g.add(k); });
  const spare = P.crate(0.26); spare.position.set(1.55, 0.13, -0.35); spare.rotation.y = 0.4; g.add(spare);
  const spare2 = P.crate(0.26); spare2.position.set(1.5, 0.39, -0.32); spare2.rotation.y = 0.15; g.add(spare2);
  // crates, in world space (they fall in level by level)
  const tints = ['#FFFFFF', '#F2E2CC', '#E6D2BA'];
  const crates = [];
  for (let r = 0; r < 7; r++) for (let c = 0; c < 8; c++) {
    const k = P.crate(PITCH * 0.94, tints[(r * 3 + c * 5) % 3]);
    k.position.set(SX + (c - 3.5) * PITCH, PITCH / 2 + r * PITCH, SZ); k.rotation.y = ((r * 7 + c * 3) % 5 - 2) * 0.015;
    scene.add(k); crates.push({ k, r, c, y: k.position.y, at: CUT + 0.1 + r * 0.22 + c * 0.025 });
  }
  // chalk on the wall: column numbers above, level numbers to the right, the two labels on top
  const cols = [], rows = [];
  for (let c = 0; c < 8; c++) { const m = P.chalkText([{ text: String(c + 1), color: CH }], { w: 0.16, h: 0.16, texW: 128, seed: 20 + c }); m.position.set(SX - O.x + (c - 3.5) * PITCH, 7 * PITCH + 0.13, back + 0.005); g.add(m); cols.push(m); }
  for (let r = 0; r < 7; r++) { const m = P.chalkText([{ text: String(r + 1), color: '#F6D262' }], { w: 0.16, h: 0.16, texW: 128, seed: 40 + r }); m.position.set(SX - O.x + 4 * PITCH + 0.14, PITCH / 2 + r * PITCH, back + 0.005); g.add(m); rows.push(m); }
  const lCols = P.chalkText([{ text: '8 kolom', color: CH }], { w: 0.62, h: 0.2, texW: 512, seed: 61 }); lCols.position.set(SX - O.x - 0.38, 7 * PITCH + 0.34, back + 0.005); g.add(lCols);
  const lRows = P.chalkText([{ text: '7 baris', color: '#F6D262' }], { w: 0.62, h: 0.2, texW: 512, seed: 62 }); lRows.position.set(SX - O.x + 0.5, 7 * PITCH + 0.34, back + 0.005); g.add(lRows);
  return { crates, cols, rows, lCols, lRows };
}

// chalk marks appear like they're drawn: a quick wipe in scale
function draw(m, t, t0) { const u = ease.out(ramp(t, t0, t0 + 0.2)); m.visible = u > 0; m.scale.set(Math.max(u, 1e-4), 1, 1); }

export async function build(canvas) {
  await fontsReady();
  const world = makeWorld(canvas, { mood: 'study' }), { scene } = world;
  const A = study(scene), B = storehouse(scene);
  dust(world, new THREE.Vector3(0, 0, 0.2), { n: 220, size: [3, 2.8, 3], seed: 5 });
  dust(world, new THREE.Vector3(O.x, 0, 0), { n: 320, size: [3.4, 2.8, 3.4], seed: 9 });

  const host = await loadFigure('./assets/host.glb'); scene.add(host);

  // number cards on the table: 5 6 = 7 × 8 (5 and 6 slide together to read 56)
  const row = [['5', Y], ['6', Y], ['=', I], ['7', Y], ['×', I], ['8', Y]].map(([s, col]) => { const c = card([{ text: s, color: col }]); scene.add(c); return c; });
  const rowStart = { 0: -0.74, 1: -0.25, 3: 0.24, 5: 0.73 }, rowEnd = [-0.8, -0.55, -0.22, 0.08, 0.38, 0.68];
  const rowIn = [3.5, 3.85, 5.55, 4.2, 5.8, 4.55];

  // the 56 board the host raises in the storehouse
  const b56 = new THREE.Group(); scene.add(b56);
  const bb = box(0.5, 0.32, 0.04, PAL.wood, { surf: 'wood' }); bb.position.y = 0.2; b56.add(bb);
  const bf = face(textTexture([{ text: '56', color: Y }], { w: 320, h: 205, size: 150 }), 0.46, 0.28); bf.position.set(0, 0.2, 0.022); b56.add(bf);
  const hp = new THREE.Vector3();

  const cap = document.getElementById('cap');

  function renderAt(t) {
    t = Math.max(0, Math.min(DURATION - 1e-4, t));
    const inB = t >= CUT;
    setMood(world, inB ? 'storehouse' : 'study');
    setCamera(world, t, CAM);

    if (!inB) {
      host.position.set(-0.48, 0, -0.45); host.rotation.y = 0.14;
      poseFigure(host, t, [
        { t: 0, pose: 'pointL' }, { t: 1.9, pose: 'palms' }, { t: 3.45, pose: 'pointDown' },
        { t: 5.25, pose: 'explain' }, { t: 6.2, pose: 'pointL' },
      ], { look: [{ t: 0, v: [0, 0] }, { t: 3.3, v: [0, 0] }, { t: 3.6, v: [0.1, 0.2] }, { t: 5.0, v: [0, 0] }] });
    } else {
      // walks in from the left, turns to camera, explains, raises 56, cheers
      const x = lerp(O.x - 2.1, O.x - 0.95, ease.out(ramp(t, CUT, 8.05)));
      host.position.set(x, 0, -0.32);
      host.rotation.y = lerp(Math.PI / 2, 0.22, ease.inOut(ramp(t, 7.9, 8.35)));
      poseFigure(host, t, [
        { t: 0, pose: 'idle' }, { t: 8.25, pose: 'explain' }, { t: 9.35, pose: 'holdUp' }, { t: 10.95, pose: 'cheer' },
      ], { walk: [{ t0: CUT, t1: 8.05 }], blinkSeed: 7,
        look: [{ t: CUT, v: [0, 0] }, { t: 8.3, v: [0, 0] }, { t: 8.6, v: [0.45, 0.05] }, { t: 9.2, v: [0.45, 0.05] }, { t: 9.5, v: [0, 0] }] });
    }
    setMouth(host, t > 10.95 || (t > 0.3 && t < 1.2));

    // study
    A.board.userData.faces[0].visible = t < 6.2; A.board.userData.faces[1].visible = t >= 6.2;
    row.forEach((g, i) => {
      const x = i in rowStart ? lerp(rowStart[i], rowEnd[i], ease.inOut(ramp(t, 5.2, 5.75))) : rowEnd[i];
      g.position.set(x, 0.78, 0.36); g.rotation.y = -x * 0.12; pop(g, t, rowIn[i]);
      g.visible = g.visible && !inB;
    });

    // storehouse: crates drop in level by level (spring on position, never on opacity)
    for (const { k, y, at } of B.crates) {
      k.visible = t >= at; k.position.y = y + 0.55 * (1 - spring(t - at, 0.55, 16));
    }
    B.cols.forEach((m, c) => draw(m, t, 7.8 + c * 0.1));
    B.rows.forEach((m, r) => draw(m, t, 8.55 + r * 0.09));
    draw(B.lCols, t, 8.35); draw(B.lRows, t, 9.0);

    scene.updateMatrixWorld();
    host.userData.arms.L.hand.getWorldPosition(hp);
    b56.position.set(hp.x + 0.03, hp.y + 0.02, hp.z + 0.06); b56.rotation.set(0, 0.15, 0.05 * Math.sin(t * 3));
    pop(b56, t, 9.5); b56.visible = b56.visible && inB;

    for (const o of world.noNormal) o.userData.update?.(t);
    setCaption(cap, t, CAPS);
    world.render(t);
  }
  return renderAt;
}
