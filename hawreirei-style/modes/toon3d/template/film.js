// Demo film: "Lupa 7 × 8?" (13,2 dtk, draf bisu). Satu dunia: lantai kertas berpetak.
// Beat 1 hook (papan 7 × 8 = ?), beat 2 urutan 5-6-7-8 tumbuh jadi 56 = 7 × 8, potong keras,
// beat 3 bukti 7 baris × 8 kolom kotak naik dari kertas, beat 4 host bersorak.
import {
  THREE, PAL, CELL, makeWorld, setCamera, paperFloor, signpost, pop, makeHost, poseHost,
  mesh, spring, ramp, ease, lerp, track, setCaption, fontsReady,
} from './engine.js';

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
const Y = PAL.yellow, I = PAL.ink, R = PAL.red;
const C = new THREE.Vector3(25 * CELL, 0, 0.5 * CELL);      // array centre, on cell centres

const CAM = [
  { t: 0, pos: [0.15, 1.5, 5.6], look: [0.15, 1.0, 0], fov: 40 },            // frame 0: host + whole hook board
  { t: 1.9, pos: [0.2, 1.5, 5.15], look: [0.18, 1.02, 0], fov: 40 },          // slow push on the hook
  { t: 3.3, pos: [0, 3.3, 7.9], look: [0, 0.75, 1.1], fov: 44 },             // crane back: the row in front
  { t: 7.25, pos: [0.15, 3.0, 7.3], look: [0, 0.8, 1.2], fov: 44 },
  // the proof is stacked vertically for 9:16: host behind the array, labels on its edges
  { t: 7.3, pos: [C.x + 6.2 * Math.sin(0.26), 5.6, C.z + 6.2 * Math.cos(0.26)], look: [C.x - 0.22, 0.45, C.z - 0.35], fov: 46, cut: true },
  { t: 10.9, pos: [C.x + 6.2 * Math.sin(-0.04), 5.3, C.z + 6.2 * Math.cos(-0.04)], look: [C.x - 0.22, 0.5, C.z - 0.35], fov: 46 },
  { t: 13.2, pos: [C.x + 5.8 * Math.sin(-0.1), 5.0, C.z + 5.8 * Math.cos(-0.1)], look: [C.x - 0.2, 0.6, C.z - 0.45], fov: 46 },
];

export async function build(canvas) {
  await fontsReady();
  const world = makeWorld(canvas), { scene } = world;
  scene.add(paperFloor());

  const host = makeHost(); scene.add(host);
  const hook = signpost([{ text: '7 × 8 = ', color: Y }, { text: '?', color: R }], { bw: 0.8, bh: 0.46, post: 1.15, texW: 640 });
  hook.position.set(0.68, 0, 0.3); hook.rotation.y = -0.18; scene.add(hook);

  // the row: 5 6 = 7 × 8  (5 and 6 slide together to read 56)
  const row = [['5', Y], ['6', Y], ['=', I], ['7', Y], ['×', I], ['8', Y]].map(([s, col]) => {
    const g = signpost([{ text: s, color: col }], { bw: 0.42, bh: 0.42, post: 0.55, texW: 256 }); scene.add(g); return g;
  });
  const rowStart = { 0: -0.96, 1: -0.32, 3: 0.32, 5: 0.96 }, rowEnd = [-1.24, -0.8, -0.28, 0.2, 0.68, 1.16];
  const rowIn = [3.5, 3.85, 5.55, 4.2, 5.8, 4.55];

  // the proof: 7 rows × 8 columns of blocks rising out of the paper
  const blocks = [];
  const geo = new THREE.BoxGeometry(CELL * 0.86, CELL * 0.86, CELL * 0.86);
  for (let r = 0; r < 7; r++) for (let c = 0; c < 8; c++) {
    const b = mesh(geo, r % 2 ? PAL.amber : PAL.yellow, { ol: 0.01 });
    b.position.set(C.x + (c - 3.5) * CELL, 0, C.z + (r - 3) * CELL); scene.add(b);
    blocks.push({ b, delay: 7.33 + r * 0.17 + c * 0.03 });
  }
  const sRows = signpost([{ text: '7 baris', color: I }], { bw: 0.7, bh: 0.28, post: 0.35, texW: 400, size: 96 });
  sRows.position.set(C.x - 1.5, 0, C.z + 0.55); sRows.rotation.y = 0.3; scene.add(sRows);
  const sCols = signpost([{ text: '8 kolom', color: I }], { bw: 0.7, bh: 0.28, post: 0.35, texW: 400, size: 96 });
  sCols.position.set(C.x + 0.1, 0, C.z + 1.6); scene.add(sCols);
  const s56 = signpost([{ text: '56', color: Y }], { bw: 0.62, bh: 0.42, post: 1.1, texW: 320 });
  s56.position.set(C.x + 0.95, 0, C.z - 1.85); scene.add(s56);

  const cap = document.getElementById('cap');

  function renderAt(t) {
    t = Math.max(0, Math.min(DURATION - 1e-4, t));
    setCamera(world, t, CAM);

    // host: beat 1–2 behind the row, beat 3–4 beside the array
    if (t < 7.3) { host.position.set(-0.38, 0, 0); host.rotation.y = 0.12; }
    else { host.position.set(C.x - 0.75, 0, C.z - 1.75); host.rotation.y = 0.1; }
    poseHost(host, t, [
      { t: 0, pose: 'pointL' }, { t: 2.0, pose: 'palms' }, { t: 5.3, pose: 'pointL' },
      { t: 7.3, pose: 'idle' }, { t: 7.6, pose: 'palms' }, { t: 9.35, pose: 'pointL' }, { t: 10.95, pose: 'cheer' },
    ]);
    host.userData.mouth.scale.y = t > 10.95 ? 1.6 : 1;

    pop(hook, t, -1, 3.2);
    row.forEach((g, i) => {
      const x = i in rowStart ? lerp(rowStart[i], rowEnd[i], ease.inOut(ramp(t, 5.2, 5.75))) : rowEnd[i];
      g.position.set(x, 0, 1.35); g.rotation.y = -x * 0.08; pop(g, t, rowIn[i]);
    });
    for (const { b, delay } of blocks) {
      const s = spring(t - delay, 0.62, 15);
      b.visible = t > delay; b.position.y = lerp(-CELL * 0.45, CELL * 0.43, s);
    }
    pop(sRows, t, 7.5, 10.85); pop(sCols, t, 7.75, 10.85);   // labels leave before the end push
    pop(s56, t, 9.4);

    setCaption(cap, t, CAPS);
    world.renderer.render(scene, world.camera);
  }
  return renderAt;
}
