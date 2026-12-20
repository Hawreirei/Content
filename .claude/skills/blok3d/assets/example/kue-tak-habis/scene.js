
// ---------- light: dusk outside, lamp light inside ----------
MOODS.dusk = { bg: '#E9A27A', fog: ['#E6A584', 55, 210], hemi: ['#FFD6B0', '#5E4658', 0.85], key: ['#FFB27A', 2.5, [-7, 4, 3]], fill: ['#8C7FE0', 0.65, [5, 3, -2]],
  rim: ['#FFC89A', 1.0], grade: { exposure: 1.05, contrast: 1.12, sat: 1.18, vib: 0.4, bloom: 0.4, shadow: [0.88, 0.9, 1.12], high: [1.08, 0.99, 0.9] } };
MOODS.roomDusk = { bg: '#D9BC98', fog: ['#D9BC98', 14, 50], hemi: ['#FFE0BC', '#5E4A3E', 0.7], key: ['#FFC88C', 2.3, [2, 7, 4]], fill: ['#8E9AD8', 0.5, [-5, 3, -1]],
  rim: ['#FFD2A0', 0.8], grade: { exposure: 1.0, contrast: 1.1, sat: 1.08, vib: 0.32, bloom: 0.4, shadow: [0.86, 0.9, 1.12], high: [1.08, 1.0, 0.91] } };
MOODS.night = { bg: '#1B2546', fog: ['#1E2850', 60, 220], hemi: ['#5A6EB0', '#141826', 0.4], key: ['#9FB4FF', 0.75, [-6, 9, 4]], fill: ['#FFB46A', 0.45, [5, 3, -2]],
  rim: ['#8FA8FF', 0.7], grade: { exposure: 0.92, contrast: 1.12, sat: 1.14, vib: 0.45, bloom: 0.55, shadow: [0.84, 0.9, 1.18], high: [1.06, 1.0, 0.92] } };
MOODS.roomNight = { bg: '#3A3550', fog: ['#3A3550', 14, 50], hemi: ['#FFD2A0', '#2E2430', 0.5], key: ['#FFBE70', 1.9, [1, 7, 3]], fill: ['#7D8CD8', 0.45, [-5, 3, -1]],
  rim: ['#9DAEFF', 0.65], grade: { exposure: 0.98, contrast: 1.1, sat: 1.06, vib: 0.32, bloom: 0.5, shadow: [0.86, 0.9, 1.14], high: [1.08, 1.0, 0.9] } };
function nightTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#0E1530'); gr.addColorStop(0.6, '#25356A'); gr.addColorStop(1, '#4C4A7C');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512); const r = mulberry32(5);
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,255,240,${0.4 + r() * 0.6})`; g.fillRect(r() * 256, r() * 300, 1.6, 1.6); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
function duskTexture() {
  const c = document.createElement('canvas'); c.width = 8; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#4E4A9A'); gr.addColorStop(0.45, '#C4709A'); gr.addColorStop(0.75, '#F2946A'); gr.addColorStop(1, '#FFD08A');
  g.fillStyle = gr; g.fillRect(0, 0, 8, 256);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}

export async function build(canvas) {
  await fontsReady();
  const world = makeWorld(canvas, { mood: 'day' }), { scene, camera } = world;
  blokLook(world);
  MOODS.day.fog = ['#CFE8F8', 60, 230];
  camera.far = 260; camera.updateProjectionMatrix(); world.comp.uniforms.far.value = 260;
  const lampM = new THREE.MeshBasicMaterial({ color: '#FFF1C2' });
  const sky = skyTexture(), dusk = duskTexture(), nightSky = nightTexture(), roomBg = new THREE.Color(PAL.cream);
  const labels = [];
  const L = (lines, o) => { const lb = label(lines, o); scene.add(lb); world.noNormal.push(lb); labels.push(lb); return lb; };
  const host = blockFigure({ host: true, hair: 'host' }); scene.add(host);
  const sc = world.sun.shadow.camera;

  // ===== town: a plaza on a real street (houses, shophouses, a mosque, the skyline), traffic, birds, kites =====
  const T = new THREE.Group(); scene.add(T);
  ground(T, 400, '#7DBF58');
  street(T, { roadZ: -7.0, x0: -80, x1: 80, seed: 11, skipNear: [[-13, 13]], lampM, mosqueAt: 26 });
  { // the plaza: paving, a big shade tree, benches, flower beds, a notice board
    const pv = ctex('plaza', 128, 128, (c, w, h) => { c.fillStyle = '#E2D9C8'; c.fillRect(0, 0, w, h); c.fillStyle = '#D3C8B4'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) c.fillRect(i * 32, j * 32, 32, 32); }, [12, 6]);
    const pl = new THREE.Mesh(new THREE.BoxGeometry(26, 0.1, 13), plastic('#FFFFFF', { map: pv })); pl.position.set(0, 0.05, 5.1); pl.receiveShadow = true; T.add(pl);
    tree(T, -8.5, 5.5, 1.35, 0); tree(T, 11.0, 10.6, 1.15, 2); tree(T, -11.5, 9.5, 0.9, 1);
    for (const [x, z, ry] of [[-6.2, 3.4, 0.4], [6.8, 5.2, -0.5]]) { const b = new THREE.Group(); b.position.set(x, 0.1, z); b.rotation.y = ry; T.add(b);
      put(b, box(1.8, 0.08, 0.5, '#B9774A'), 0, 0.46, 0); put(b, box(1.8, 0.4, 0.06, '#B9774A'), 0, 0.75, -0.22); for (const sx of [-0.8, 0.8]) put(b, box(0.08, 0.46, 0.45, DARK), sx, 0.23, 0); }
    for (const [x, z] of [[-4.5, 10.2], [4.5, 10.2], [-11, 2.5], [11, 2.5]]) { put(T, box(3.0, 0.4, 1.0, '#C9C2B4'), x, 0.3, z); for (let k = 0; k < 6; k++) put(T, part(0.4, 0.35, 0.4, ['#E24B4B', '#F2B632', '#F07FB0', '#FFFFFF'][k % 4], { r: 0.12 }), x - 1.2 + k * 0.48, 0.65, z); }
    const nb = new THREE.Group(); nb.position.set(-11.2, 0.1, 0.4); T.add(nb); for (const sx of [-0.9, 0.9]) put(nb, box(0.1, 2.0, 0.1, DARK), sx, 1.0, 0);
    signBoard(nb, 'RT 04 / RW 07', 0, 1.75, 0, 2.0, 0.6, '#FFFFFF', '#2F7A4A');
    gerobak(T, 5.8, 1.2, -0.3);
    cat(T, -6.0, 0.62, 3.4, 1.2); cat(T, 12.4, 0.75, 2.5, -0.6, '#F4F1E6');
  }
  bake(T);
  traffic(T, -7.0, -80, 80, 5, { cars: 6, bikes: 4, walkers: [[-11.6, 5], [-2.9, 3]] });
  { // kids with a kite on the plaza, people sitting
    const kid1 = npc(900, { scale: 0.7 }), kid2 = npc(901, { scale: 0.68, hat: 'cap', capColor: '#E24B4B' }); kid1.position.set(-9.8, 0.1, 7.2); kid2.position.set(-10.6, 0.1, 6.4); kid1.rotation.y = 2.6; kid2.rotation.y = 2.3; T.add(kid1, kid2);
    const sit = npc(902); sit.position.set(6.8, 0.1, 5.15); sit.rotation.y = -0.5 + Math.PI; T.add(sit);
    const vendor = npc(903, { hat: 'cap', capColor: '#F4F1E6' }); vendor.position.set(6.7, 0.1, 1.9); vendor.rotation.y = -0.3 + Math.PI; T.add(vendor);
    kite(T, -16, 17, -14, '#E24B4B', 1); kite(T, 12, 21, -26, '#3D7DD8', 2); kite(T, 30, 19, -34, '#F2B632', 3);
    LIFE.push({ g: T, f: t => { poseBlock(kid1, t, [{ t: 0, pose: 'point' }], { look: [{ t: 0, v: [0, -0.5] }] }); poseBlock(kid2, t, [{ t: 0, pose: 'cheer' }], { look: [{ t: 0, v: [0, -0.4] }] });
      poseBlock(sit, t, [{ t: 0, pose: 'idle' }]); poseBlock(vendor, t, [{ t: 0, pose: 'idle' }], { look: [{ t: 0, v: [0.3, 0] }] }); } });
    const prtT = blockFigure({ shirt: '#F4F1E6', pants: '#3A3A3A', hair: 'short', hairColor: '#8E8E8E', hat: 'peci', skin: '#C98E6B' }); prtT.position.set(-10.2, 0.1, 1.9); prtT.rotation.y = 0.5; T.add(prtT);
    LIFE.push({ g: T, f: t => { if (!T.visible) return; poseBlock(prtT, t, [{ t: 0, pose: 'hip' }], { nod: [{ t0: 15.9, t1: 16.7 }] }); setFace(prtT, 'smile', t, 71); } });
    birdFlock(T, 0, 18, -30, 7, 3); birdFlock(T, 40, 24, -45, 5, 4); clouds(T, 10, 5, 42, -90, 260);
  }
  const signRule = L([[{ text: LANG === 'en' ? 'IN THIS WORLD' : 'DI DUNIA INI', color: INK }], [{ text: LANG === 'en' ? 'SHARING = ' : 'BERBAGI = ', color: INK }, { text: '1/2', color: BLUE }]], { w: 1.9, h: 0.79 });
  // pairs all over the street, each passing half of something; the first is the close-up pair
  const ITEMS = ['#D99A4E', '#E24B4B', '#F2B632', '#3FAE5A', '#9B59D0'];
  const PAIRS = [[-2.9, 1.6, 3.9], [3.2, 3.4, 2.0], [0.9, 7.2, 2.3], [-7.4, -2.6, 2.6], [8.6, -2.6, 2.8]].map(([x, z, tEx], i) => {
    const r = mulberry32(300 + i), pick = a => a[Math.floor(r() * a.length)];
    const giver = npc(100 + i * 2), taker = npc(101 + i * 2);
    giver.position.set(x - 0.5, 0, z); giver.rotation.y = 0.85; taker.position.set(x + 0.5, 0, z); taker.rotation.y = -0.85; T.add(giver, taker);
    const m = plastic(ITEMS[i]), mk = () => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.11, 0.14), m); b.castShadow = true; scene.add(b); return b; };
    const lab = L([[{ text: '1/2', color: BLUE }]], i ? { w: 0.75, h: 0.42 } : { w: 0.42, h: 0.24 });
    return { giver, taker, a: mk(), b: mk(), tEx, lab, seed: 120 + i };
  });
  const carry = new THREE.Group(); scene.add(carry);
  { const tr = part(0.64, 0.025, 0.64, '#C9CDD3', { r: 0.01 }); carry.add(tr);
    const ck = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.13, 0.5), [0, 0, 1, 1, 0, 0].map(i => i ? plastic('#5A2C14') : plastic('#FFFFFF', { map: lapisSide() })));
    ck.position.y = 0.078; ck.castShadow = true; carry.add(ck); }

  // ===== Ibu's living room =====
  const H = new THREE.Group(); H.position.copy(OH); scene.add(H);
  ground(H, 12, '#D9B48A');
  wallWithDoor(H, -1.6, 9, 4.4, '#F2D7A6');
  for (const sx of [-1, 1]) { const w = part(0.1, 4.4, 9, '#EFCF98', { r: 0.01 }); w.position.set(sx * 4.5, 2.2, 2.9); H.add(w); }
  put(H, box(9, 0.14, 0.06, '#FFFFFF'), 0, 1.0, -1.53); put(H, box(9, 0.12, 0.08, '#FFFFFF'), 0, 4.3, -1.53);
  windowOn(H, 1.1, 1.85, -1.53, 1.2, 1.1);
  for (const sx of [-1, 1]) put(H, box(0.45, 1.6, 0.04, '#C8467A'), 1.1 + sx * 0.85, 1.95, -1.49);
  { // frames, a clock, a shelf with books and plants, a TV cabinet, a rug, a ceiling lamp, a calendar
    [[-2.9, 2.35, 0.9, 0.7, '#7FB2D3'], [-1.75, 2.55, 0.6, 0.8, '#F2B632'], [-0.6, 2.3, 0.7, 0.55, '#9BD08A'], [3.0, 2.4, 0.8, 1.0, '#F5CACA']].forEach(([x, y, w, h, c]) => {
      put(H, box(w + 0.12, h + 0.12, 0.05, '#8A5A36'), x, y, -1.53); put(H, box(w, h, 0.06, c), x, y, -1.51); put(H, box(w * 0.5, h * 0.3, 0.07, '#FFFFFF'), x - w * 0.12, y - h * 0.15, -1.5); });
    const ck = cyl(0.26, 0.26, 0.06, '#FFFFFF', 24); ck.rotation.x = Math.PI / 2; ck.position.set(-1.75, 3.45, -1.52); H.add(ck);
    put(H, box(0.03, 0.18, 0.02, '#1F2630'), -1.75, 3.5, -1.48); put(H, box(0.14, 0.03, 0.02, '#1F2630'), -1.69, 3.45, -1.48);
    put(H, box(1.6, 0.06, 0.35, '#8A5A36'), 3.0, 3.35, -1.4);
    for (let k = 0; k < 7; k++) put(H, box(0.12, 0.3 + (k % 3) * 0.05, 0.25, SHIRTS[k % SHIRTS.length]), 2.35 + k * 0.14, 3.55 + (k % 3) * 0.025, -1.4);
    plant(H, 3.55, -1.38, 0.5, 3.38);
    put(H, box(2.0, 0.6, 0.5, '#B9774A'), -2.9, 0.3, -1.3); put(H, box(1.4, 0.8, 0.08, '#262A30'), -2.9, 1.05, -1.32); put(H, box(1.3, 0.7, 0.02, '#3E6FB0'), -2.9, 1.05, -1.27);
    const rug = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.02, 2.4), plastic('#C8574A')); rug.position.set(0, 0.01, 0.4); rug.receiveShadow = true; H.add(rug);
    put(H, box(3.2, 0.025, 2.0, '#E9B44C'), 0, 0.02, 0.4);
    put(H, cyl(0.015, 0.015, 1.2, DARK, 6), 0, 3.8, 0.2); put(H, cyl(0.12, 0.35, 0.3, '#F2B632', 16), 0, 3.1, 0.2);
    plant(H, 4.0, 0.4, 1.2); plant(H, -4.0, -0.9, 1.0);
    signBoard(H, LANG === 'en' ? 'DECEMBER' : 'DESEMBER', 0.0, 2.6, -1.52, 0.6, 0.18, '#FFFFFF', '#E24B4B'); put(H, box(0.6, 0.55, 0.02, '#FFFFFF'), 0.0, 2.25, -1.53);
    const cat1 = cat(H, -1.6, 0.5, -1.1, 0.4, '#5A4632');
  }
  { const s = part(1.5, 0.45, 0.6, '#C8574A', { r: 0.06 }); s.position.set(-1.6, 0.25, -1.15); H.add(s); const b = part(1.5, 0.5, 0.18, '#B84A3E', { r: 0.06 }); b.position.set(-1.6, 0.65, -1.4); H.add(b); }
  table(H, 0, 0.1, 1.6, 0.7, '#E8E2D6', '#8A7A66');
  const ibu = blockFigure({ shirt: '#F0A23B', pants: '#6A3E2A', hair: 'kerudung', hairColor: '#C8467A', skin: '#E2B596' }); ibu.position.set(-0.6, 0, -0.55); ibu.rotation.y = 0.3; H.add(ibu);
  const adik = blockFigure({ shirt: '#5BB0E8', pants: '#2C3E66', hair: 'short', hat: 'cap', capColor: '#F2B632', skin: '#E2B596', scale: 0.7 }); adik.position.set(0.65, 0, -0.3); adik.rotation.y = -0.45; H.add(adik);
  { const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.22, 20), plastic('#BFE6F5', { transparent: true, opacity: 0.55 })); jar.position.set(-0.75, 0.89, -0.12); H.add(jar);
    const lid = part(0.21, 0.04, 0.21, '#E24B4B', { r: 0.015 }); lid.position.set(-0.75, 1.02, -0.12); H.add(lid); }
  const CANDY = ['#E24B4B', '#3D7DD8', '#3FAE5A', '#F2B632', '#9B59D0'];
  const candies = [];
  for (let i = 0; i < 10; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 10), plastic(CANDY[i % 5])); c.castShadow = true; scene.add(c); candies.push(c); }
  const ibu10 = L([[{ text: '10', color: Y }]], { w: 0.36, h: 0.24 }), ibu5 = L([[{ text: '5', color: Y }]], { w: 0.3, h: 0.24 }), adik5 = L([[{ text: '5', color: Y }]], { w: 0.3, h: 0.24 });

  // ===== pizza shop =====
  const P = new THREE.Group(); P.position.copy(OP); scene.add(P);
  { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#F4EFE6' : '#2F3A4A'; g.fillRect(i * 32, j * 32, 32, 32); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(6, 6);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), plastic('#FFFFFF', { map: tx })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; P.add(f); }
  wallWithDoor(P, -1.5, 9, 4.4, '#E9C7A0');
  for (const sx of [-1, 1]) { const w = part(0.1, 4.4, 9, '#E2BC92', { r: 0.01 }); w.position.set(sx * 4.5, 2.2, 3.0); P.add(w); }
  { // menu board, shelves of boxes, a drinks fridge, stools, pendant lamps, a window to the street
    signBoard(P, 'MENU', -2.6, 3.4, -1.44, 1.6, 0.4, '#FFFFFF', '#2F3B35'); put(P, box(1.6, 1.0, 0.05, '#2F3B35'), -2.6, 2.7, -1.46);
    for (let k = 0; k < 4; k++) put(P, box(1.1, 0.05, 0.02, '#F4F1E6'), -2.75, 3.0 - k * 0.2, -1.42);
    for (let k = 0; k < 4; k++) put(P, box(0.25, 0.05, 0.02, '#F2B632'), -1.95, 3.0 - k * 0.2, -1.42);
    put(P, box(1.8, 0.06, 0.4, '#8A5A36'), 2.9, 1.9, -1.3); put(P, box(1.8, 0.06, 0.4, '#8A5A36'), 2.9, 2.6, -1.3);
    for (let k = 0; k < 5; k++) { put(P, box(0.32, 0.12, 0.32, '#F4F1E6'), 2.2 + k * 0.35, 1.99 + (k % 2) * 0.12, -1.3); put(P, box(0.3, 0.3, 0.2, ['#E24B4B', '#3FAE5A', '#F2B632'][k % 3]), 2.2 + k * 0.35, 2.78, -1.3); }
    const fr = new THREE.Group(); fr.position.set(3.7, 0, -1.0); P.add(fr); put(fr, part(0.9, 2.0, 0.7, '#E24B4B', { r: 0.04 }), 0, 1.0, 0); put(fr, box(0.75, 1.5, 0.05, '#CFEFFF'), 0, 1.15, 0.36);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) put(fr, cyl(0.06, 0.06, 0.25, ['#F2B632', '#3FAE5A', '#E24B4B', '#3D7DD8'][(r + k) % 4], 8), -0.25 + k * 0.17, 0.6 + r * 0.36, 0.1);
    for (const x of [-2.6, -3.4]) { put(P, cyl(0.22, 0.22, 0.06, '#E24B4B', 16), x, 0.75, 1.4); put(P, cyl(0.04, 0.04, 0.72, DARK, 6), x, 0.36, 1.4); }
    put(P, box(1.3, 0.05, 0.7, '#F2E3C8'), -3.0, 1.05, 2.2); put(P, cyl(0.05, 0.05, 1.0, DARK, 6), -3.0, 0.52, 2.2);
    for (const x of [-1.6, 1.8]) { put(P, cyl(0.015, 0.015, 1.4, DARK, 6), x, 3.7, 0.2); put(P, cyl(0.1, 0.3, 0.28, '#2F3B35', 16), x, 2.95, 0.2); }
    windowOn(P, 3.0, 3.6, -1.43, 1.3, 0.6);
    plant(P, -4.0, -0.9, 1.1);
  }
  { const ov = part(1.0, 1.1, 0.6, '#B5523B', { r: 0.06 }); ov.position.set(-1.45, 0.95, -1.15); P.add(ov); const mo = part(0.55, 0.3, 0.05, '#2A1A14', { r: 0.1 }); mo.position.set(-1.45, 0.95, -0.84); P.add(mo);
    const leg = part(1.0, 0.4, 0.6, '#7A3A2A', { r: 0.02 }); leg.position.set(-1.45, 0.2, -1.15); P.add(leg); }
  const pizzaSign = wallSign([[{ text: 'PIZZA', color: RED }]], 1.1, 0.4); pizzaSign.position.set(1.15, 2.45, -1.44); P.add(pizzaSign);
  { const ct = part(1.9, 0.9, 0.6, '#C0533C', { r: 0.03 }); ct.position.set(0.1, 0.45, 0); P.add(ct); const tp = part(2.0, 0.05, 0.68, '#F2E3C8', { r: 0.02 }); tp.position.set(0.1, 0.925, 0); P.add(tp); }
  const chef = blockFigure({ shirt: '#FAFAF6', pants: '#3A3A3A', hair: 'short', hat: 'chef', skin: '#C98E6B', sleeve: false }); chef.position.set(-0.45, 0, -0.6); chef.rotation.y = 0.3; P.add(chef);
  const buyer = blockFigure({ shirt: '#3FAE5A', pants: '#1F5F8B', hair: 'long', hairColor: '#5A3A22', skin: '#F0C9A8' }); buyer.position.set(1.15, 0, 0.45); buyer.rotation.y = -0.8; P.add(buyer);
  const pizzaHalf = (start) => {
    const g = new THREE.Group();
    const crust = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.035, 24, 1, false, start, Math.PI), plastic('#E0A050')); crust.castShadow = true; g.add(crust);
    const sauce = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 24, 1, false, start, Math.PI), plastic('#D9452E')); g.add(sauce);
    const cut = part(0.44, 0.035, 0.004, '#E8B060', { r: 0.001 }); cut.rotation.y = start + Math.PI / 2; g.add(cut);
    const r = mulberry32(start > 1 ? 3 : 7);
    for (let i = 0; i < 4; i++) { const a = start + 0.3 + r() * 2.5, d = 0.06 + r() * 0.1; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.045, 12), plastic('#9E2A22')); p.position.set(Math.sin(a) * d, 0.002, Math.cos(a) * d); g.add(p); }
    scene.add(g); return g;
  };
  const pzL = pizzaHalf(Math.PI), pzR = pizzaHalf(0);
  const pizza1 = L([[{ text: LANG === 'en' ? '1 pizza' : '1 loyang', color: INK }]], { w: 0.62, h: 0.22 }), buyerHalf = L([[{ text: '1/2', color: BLUE }]], { w: 0.42, h: 0.24 });

  // ===== the narrator's house and the street behind it =====
  const D = new THREE.Group(); D.position.copy(OD); scene.add(D);
  { // wooden plank floor
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = mulberry32(9);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const k = 0.9 + r() * 0.2; g.fillStyle = `rgb(${201 * k | 0},${147 * k | 0},${94 * k | 0})`; g.fillRect(j * 128 + (i % 2) * 64, i * 64, 128, 64); }
    g.fillStyle = 'rgb(201,147,94)'; g.fillRect(0, 0, 64, 64); g.fillRect(0, 128, 64, 64);
    for (let k = 0; k < 60; k++) { g.strokeStyle = `rgba(90,55,25,${0.05 + r() * 0.08})`; g.lineWidth = 1; const y = r() * 256; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + r() * 6 - 3, 170, y + r() * 6 - 3, 256, y); g.stroke(); }
    g.fillStyle = 'rgba(70,40,20,.5)'; for (let i = 0; i <= 4; i++) g.fillRect(0, i * 64 - 1, 256, 2);
    for (let i = 0; i < 4; i++) { const x = (i % 2) * 64; for (const xx of [x, x + 128]) g.fillRect(xx - 1, i * 64, 2, 64); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(12 / 1.8, 12 / 1.8); tx.anisotropy = 8;
    const fl = ground(D, 12, '#FFFFFF'); fl.material = plastic('#FFFFFF', { map: tx }); }
  { // green ground everywhere outside the house; the yard, the back fence with its gate, the path out
    const gm = plastic('#7DBF58');
    for (const [w, d, x, z] of [[400, 200, 0, -101.85], [200, 40, -106, 18.2], [200, 40, 106, 18.2], [12, 6, 0, 10]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), gm); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.004, z); m.receiveShadow = true; D.add(m); }
    put(D, box(1.1, 0.06, 4.3, '#CFC6B6'), -1.3, 0.03, -3.95); put(D, box(1.1, 0.2, 2.4, '#D8D2C4'), -1.3, 0.1, -7.3);
    fence(D, -6.0, 6.0, -6.15, [[-2.1, -0.5]]);
    put(D, box(13, 0.03, 4.3, '#8CCB64'), 0, 0.012, -3.95);
    plant(D, 1.0, -2.4, 1.1); plant(D, 2.2, -2.4, 0.9); plant(D, -3.2, -2.4, 1.0); tree(D, 5.0, -3.0, 0.9, 0); motorbike(D, 4.0, -5.2, 0.2, '#3D7DD8');
    const ac = part(0.8, 0.55, 0.3, '#ECEEF0', { r: 0.03 }); ac.position.set(3.2, 2.4, -2.0); D.add(ac);
    put(D, box(9.6, 0.12, 0.35, '#E9E2D2'), 0, 3.65, -2.0);
    cat(D, 4.6, 1.33, -6.15, 0.4);
  }
  const lineG = new THREE.Group(); lineG.userData.keep = true; lineG.position.set(1.6, 0, -3.6); D.add(lineG);
  { put(lineG, box(0.06, 1.9, 0.06, DARK), -1.4, 0.95, 0); put(lineG, box(0.06, 1.9, 0.06, DARK), 1.4, 0.95, 0);
    const cl = []; ['#E24B4B', '#FFFFFF', '#3D7DD8', '#F2B632', '#F07FB0'].forEach((c, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.55, 0.02), plastic(c)); m.castShadow = true; m.position.set(-1.1 + i * 0.55, 1.58, 0); lineG.add(m); cl.push(m); });
    put(lineG, box(2.8, 0.02, 0.02, DARK), 0, 1.86, 0);
    LIFE.push({ g: lineG, f: t => cl.forEach((m, i) => (m.rotation.x = 0.18 * Math.sin(t * 2.2 + i))) }); }
  street(D, { roadZ: -12.0, x0: -110, x1: 40, seed: 23, skipNear: [[-7.5, 7.5]], lampM, mosqueAt: -46 });
  
  wallWithDoor(D, -1.8, 9, 3.6, '#CFE3D3', -1.3, 0.9, 2.1);
  for (const x of [-4.5, 4.5]) { const sw = part(0.1, 3.6, 9, '#CFE3D3', { r: 0.01 }); sw.position.set(x, 1.8, 2.7); D.add(sw); }
  windowOn(D, 1.6, 1.7, -1.73, 0.9, 0.75);
  { const f = part(0.98, 0.83, 0.06, '#FFFFFF', { r: 0.015 }); f.position.set(1.6, 1.7, -1.87); D.add(f); const gl = part(0.9, 0.75, 0.07, '#BFE6F7', { r: 0.01 }); gl.position.set(1.6, 1.7, -1.875); D.add(gl); }
  const roof = new THREE.Group(); roof.userData.keep = true; roof.position.set(0, 3.6, 2.7); D.add(roof);
  { const slab = part(9.4, 0.15, 9.4, '#E9E2D2', { r: 0.02 }); roof.add(slab);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 6.9, 2.2, 4, 1), plastic('#B5523B')); r.rotation.y = Math.PI / 4; r.position.y = 1.15; r.castShadow = true; roof.add(r); }
  const door = new THREE.Group(); door.userData.keep = true; door.position.set(-1.3 - 0.44, 0, -1.8); D.add(door);
  { const dp = part(0.86, 2.08, 0.05, '#8A5A36', { r: 0.015 }); dp.position.set(0.44, 1.04, 0); door.add(dp); const kn = part(0.05, 0.05, 0.06, PAL.gold, { r: 0.02 }); kn.position.set(0.76, 1.05, 0.04); door.add(kn); }
  table(D, 0, 0, 1.5, 0.85, '#E8E2D6', '#8A7A66');
  { // the room's dressing: skirting, wainscot with a rail, curtains, framed photos, a clock, a rug, a cabinet with a plant
    const WZ = -1.74, segs = [[-4.45, -1.76], [-0.84, 4.45]];
    for (const [a, b] of segs) { const w = b - a, x = (a + b) / 2;
      put(D, part(w, 0.95, 0.025, '#B9D6C2', { r: 0.005 }), x, 0.475, WZ + 0.01);
      put(D, part(w, 0.05, 0.05, '#FFFFFF', { r: 0.01 }), x, 0.95, WZ + 0.02);
      put(D, part(w, 0.12, 0.04, '#7A5A3E', { r: 0.008 }), x, 0.06, WZ + 0.025);
      for (let px = a + 0.45; px < b - 0.2; px += 0.75) put(D, part(0.5, 0.55, 0.012, '#C6DFCC', { r: 0.004 }), px, 0.47, WZ + 0.03); }
    for (const sx of [-1, 1]) { put(D, part(0.04, 0.12, 9, '#7A5A3E', { r: 0.008 }), sx * 4.43, 0.06, 2.7); put(D, part(0.025, 0.95, 9, '#B9D6C2', { r: 0.005 }), sx * 4.44, 0.475, 2.7); put(D, part(0.05, 0.05, 9, '#FFFFFF', { r: 0.01 }), sx * 4.42, 0.95, 2.7); }
    put(D, part(1.5, 0.03, 0.03, '#8A6A4A', { r: 0.01 }), 1.6, 2.2, -1.66);
    for (const sx of [-1, 1]) { const cu = part(0.24, 1.15, 0.05, '#E8735A', { r: 0.02 }); cu.position.set(1.6 + sx * 0.58, 1.6, -1.65); D.add(cu);
      for (let k = -1; k <= 1; k++) put(D, part(0.012, 1.1, 0.055, '#C95A44', { r: 0.004, shadow: false }), 1.6 + sx * 0.58 + k * 0.07, 1.6, -1.65);
      put(D, part(0.26, 0.05, 0.07, '#F2B632', { r: 0.01, shadow: false }), 1.6 + sx * 0.58, 1.35, -1.64); }
    const photo = (x, y, w, h, cols) => { put(D, part(w + 0.08, h + 0.08, 0.035, '#5A3E2A', { r: 0.01 }), x, y, WZ + 0.02);
      const c = document.createElement('canvas'); c.width = 128; c.height = Math.round(128 * h / w); const g = c.getContext('2d');
      const gr = g.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0, cols[0]); gr.addColorStop(1, cols[1]); g.fillStyle = gr; g.fillRect(0, 0, 128, c.height);
      g.fillStyle = cols[2]; g.beginPath(); g.arc(64, c.height * 0.62, c.height * 0.2, 0, 7); g.fill(); g.fillRect(64 - c.height * 0.24, c.height * 0.78, c.height * 0.48, c.height * 0.3);
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx })); m.position.set(x, y, WZ + 0.04); D.add(m); };
    photo(-2.55, 1.75, 0.42, 0.52, ['#9FD3F2', '#E8F4FB', '#3B5A7A']); photo(-3.2, 1.55, 0.36, 0.3, ['#F2C27A', '#F8E6C2', '#7A4A2A']); photo(3.05, 1.75, 0.5, 0.4, ['#8FD08A', '#E2F2D2', '#2F6A3A']);
    { const ck = new THREE.Group(); ck.position.set(-2.55, 2.55, WZ + 0.03); D.add(ck);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 28), plastic('#2B2F36')); rim.rotation.x = Math.PI / 2; ck.add(rim);
      const fc = new THREE.Mesh(new THREE.CircleGeometry(0.17, 28), new THREE.MeshBasicMaterial({ color: '#FBF7EE' })); fc.position.z = 0.03; ck.add(fc);
      for (let k = 0; k < 12; k++) { const tk = part(0.012, 0.03, 0.005, '#2B2F36', { r: 0.002, shadow: false }); const a = k / 12 * Math.PI * 2; tk.position.set(Math.sin(a) * 0.145, Math.cos(a) * 0.145, 0.032); tk.rotation.z = -a; ck.add(tk); }
      const hh = part(0.014, 0.09, 0.006, '#2B2F36', { r: 0.003, shadow: false }); hh.geometry.translate(0, 0.04, 0); hh.position.z = 0.036; hh.rotation.z = -2.3; ck.add(hh);
      const mh = part(0.01, 0.13, 0.006, '#2B2F36', { r: 0.003, shadow: false }); mh.geometry.translate(0, 0.06, 0); mh.position.z = 0.038; ck.add(mh);
      const sh = part(0.005, 0.14, 0.004, '#E24B4B', { r: 0.002, shadow: false }); sh.geometry.translate(0, 0.06, 0); sh.position.z = 0.04; ck.add(sh);
      ck.userData.keep = true; LIFE.push({ g: ck, f: t => { sh.rotation.z = -Math.floor(t) / 60 * Math.PI * 2; mh.rotation.z = -(t / 3600 + 0.1) * Math.PI * 2; } }); }
    { const c = document.createElement('canvas'); c.width = 256; c.height = 180; const g = c.getContext('2d');
      g.fillStyle = '#7C93A6'; g.fillRect(0, 0, 256, 180); g.fillStyle = '#E9DFC8'; g.fillRect(8, 8, 240, 164); g.fillStyle = '#8CA2B4'; g.fillRect(16, 16, 224, 148);
      g.strokeStyle = 'rgba(233,223,200,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(128, 46); g.lineTo(188, 90); g.lineTo(128, 134); g.lineTo(68, 90); g.closePath(); g.stroke();
      g.fillStyle = 'rgba(233,223,200,.5)'; for (let x = 24; x < 236; x += 14) { g.fillRect(x, 20, 6, 4); g.fillRect(x, 156, 6, 4); }
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
      const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), plastic('#FFFFFF', { map: tx })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.006, 0.1); rug.receiveShadow = true; D.add(rug); }
    put(D, part(1.1, 0.8, 0.42, '#9C6B45', { r: 0.02 }), 3.4, 0.4, -1.5); put(D, part(1.12, 0.04, 0.44, '#7E5536', { r: 0.01 }), 3.4, 0.82, -1.5);
    for (const sx of [-1, 1]) put(D, part(0.5, 0.6, 0.012, '#AE7A52', { r: 0.006 }), 3.4 + sx * 0.27, 0.4, -1.285);
    plant(D, 3.75, -1.5, 0.55);
  }
  const LAMP = [];
  const lampLight = new THREE.PointLight('#FFC870', 0, 7, 1.3); lampLight.position.set(OD.x, 2.08, OD.z); scene.add(lampLight);
  { const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), new THREE.MeshBasicMaterial({ color: '#FFF4D0' })); bulb.position.set(0, 2.17, 0); bulb.userData.keep = true; D.add(bulb); LAMP.push(bulb); }
  { const cord = part(0.02, 0.9, 0.02, '#3A3F48', { r: 0.005 }); cord.position.set(0, 3.15, 0); cord.userData.keep = true; D.add(cord); LAMP.push(cord);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.2, 20, 1, true), plastic('#F2B632', { side: THREE.DoubleSide })); shade.position.set(0, 2.25, 0); shade.userData.keep = true; D.add(shade); LAMP.push(shade); }
  const balloons = [];
  { const BC = ['#E24B4B', '#F2B632', '#3D7DD8', '#F07FB0', '#3FAE5A', '#9B59D0'];
    [[-3.7, 2.3, -1.25], [-3.3, 2.55, -1.35], [-3.95, 2.6, -1.15], [3.6, 2.4, -1.25], [3.95, 2.25, -1.1], [-2.25, 1.95, -6.4], [-2.45, 2.25, -6.5], [-2.0, 2.4, -6.3], [-0.35, 2.0, -6.4], [-0.15, 2.3, -6.5], [-0.5, 2.45, -6.3]].forEach(([x, y, z], i) => {
      const b = new THREE.Group(); const s = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), plastic(BC[i % 6])); s.scale.y = 1.15; s.castShadow = true; b.add(s);
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.9, 0.01), plastic('#F4F1E6')); st.position.y = -0.65; b.add(st);
      b.userData = { x: OD.x + x, y, z: OD.z + z, ph: i * 1.3 }; scene.add(b); balloons.push(b); }); }
  const prt = blockFigure({ shirt: '#F4F1E6', pants: '#3A3A3A', hair: 'short', hairColor: '#8E8E8E', hat: 'peci', skin: '#C98E6B' }); scene.add(prt);
  const calc = new THREE.Group(); scene.add(calc);
  { put(calc, part(0.16, 0.035, 0.24, '#2B2F36', { r: 0.01 }), 0, 0, 0); put(calc, box(0.12, 0.01, 0.06, '#BFD9A8'), 0, 0.02, -0.07);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) put(calc, box(0.028, 0.012, 0.028, b === 3 ? '#F2B632' : '#E9ECEF'), -0.04 + a * 0.04, 0.02, -0.01 + b * 0.034); }
  const RSPOT = [[-1.0, 0.05, Math.PI / 2], [-1.0, -0.7, Math.PI / 2], [-1.75, 0.45, Math.PI / 2], [-1.75, -0.4, Math.PI / 2], [1.8, 0.45, -Math.PI / 2],
    [1.05, 0.25, -Math.PI / 2], [-0.7, -1.25, 0], [0.75, -1.3, 0], [1.8, -0.35, -Math.PI / 2], [-1.65, 1.05, 2.0]];
  const tray = part(0.64, 0.025, 0.64, '#C9CDD3', { r: 0.01 }); tray.position.set(OD.x, 0.7925, OD.z); scene.add(tray);
  { const rim = (w, d, x, z) => { const m = part(w, 0.035, d, '#B8BCC4', { r: 0.008 }); m.position.set(OD.x + x, 0.81, OD.z + z); scene.add(m); };
    rim(0.66, 0.02, 0, -0.32); rim(0.66, 0.02, 0, 0.32); rim(0.02, 0.66, -0.32, 0); rim(0.02, 0.66, 0.32, 0); }
  const counterBoard = part(0.66, 0.42, 0.05, '#2F3B35', { r: 0.02 }); counterBoard.position.set(0.62, 2.02, -1.74); D.add(counterBoard);
  const cntTex = new Map(), counterMat = new THREE.MeshBasicMaterial();
  const counterFace = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.34), counterMat); counterFace.position.set(0.62, 2.02, -1.71); counterFace.userData.keep = true; D.add(counterFace);
  { const bn = signBoard(D, LANG === 'en' ? 'HAPPY BIRTHDAY!' : 'SELAMAT ULANG TAHUN!', 0.1, 3.0, -1.72, 2.5, 0.4, '#FFFFFF', '#E24B4B'); bn.userData.keep = true;
    const FL = ['#F2B632', '#3D7DD8', '#3FAE5A', '#F07FB0', '#9B59D0'];
    for (let k = 0; k < 22; k++) { const x = -4.2 + k * 0.4, y = 3.38 - 0.22 * Math.sin(Math.PI * ((k % 11) / 10)); const f = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.26, 3), plastic(FL[k % 5])); f.rotation.set(Math.PI, 0, 0); f.position.set(x, y, -1.7); D.add(f); } }
  bake(D);
  traffic(D, -12.0, -110, 40, 9, { cars: 5, bikes: 3, walkers: [[-16.4, 5]], only: -1 });
  birdFlock(D, -20, 18, -35, 6, 7); clouds(D, 10, 8, 42, -95, 260);
  kite(D, -26, 18, -30, '#F2B632', 4); kite(D, 8, 21, -42, '#E24B4B', 5);
  const counterTex = n => { if (!cntTex.has(n)) cntTex.set(n, labelTex([[{ text: String(n), color: Y }]], { w: 512, h: 300, bg: '#2F3B35', border: '#1B2420' })); return cntTex.get(n); };
  // the cake: the remaining block + pieces + yellow outlines of every piece given
  const sideM = plastic('#FFFFFF', { map: lapisSide() }), topM = plastic('#5A2C14');
  const cakeMats = [sideM, sideM, topM, topM, sideM, sideM];
  const rest = new THREE.Mesh(new THREE.BoxGeometry(1, CAKE.h, 1), cakeMats); rest.castShadow = true; scene.add(rest);
  const pieces = REG.map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, CAKE.h, 1), cakeMats); m.castShadow = true; scene.add(m); return m; });
  const lineM = new THREE.MeshBasicMaterial({ color: Y });
  const outlines = REG.slice(0, 14).map(r => {
    const g = new THREE.Group(), th = 0.006, w = r.x1 - r.x0, d = r.z1 - r.z0;
    for (const [x, z, ww, dd] of [[(r.x0 + r.x1) / 2, r.z0, w, th], [(r.x0 + r.x1) / 2, r.z1, w, th], [r.x0, (r.z0 + r.z1) / 2, th, d], [r.x1, (r.z0 + r.z1) / 2, th, d]]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(ww + th, 0.003, dd + th), lineM); m.position.set(x, 0, z); g.add(m);
    }
    g.position.set(OD.x, CAKE.y + 0.002, OD.z); scene.add(g); world.noNormal.push(g); return g;
  });
  const glow = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#FFE27A' })); scene.add(glow);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: '#FFE27A', transparent: true, opacity: 0.55, depthWrite: false })); halo.rotation.x = -Math.PI / 2; scene.add(halo); world.noNormal.push(halo);
  const knife = new THREE.Group(); scene.add(knife);
  { const bl = part(0.008, 0.1, 0.34, '#E2E6EC', { r: 0.003 }); bl.position.y = 0.05; knife.add(bl); const hd = part(0.03, 0.05, 0.14, '#2B2B30', { r: 0.01 }); hd.position.set(0, 0.07, 0.24); knife.add(hd); }
  // friends: the first ten take turns at the left side of the table
  const SPOT = new THREE.Vector3(OD.x - 0.95, 0, OD.z + 0.02);
  const friends = Array.from({ length: 10 }, (_, i) => { const f = npc(i + 1); scene.add(f); return f; });
  const plateM = plastic('#FAFAF6');
  const plates = friends.map(() => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.02, 24), plateM); p.castShadow = true; scene.add(p); return p; });
  // the queue
  const QF = Q.map((p, i) => { const f = npc(40 + i, i === KID ? { scale: 0.72, hair: 'short', hat: 'cap', capColor: '#F2B632' } : {}); f.position.set(OD.x + p.x, 0, OD.z + p.z); f.rotation.y = p.ry; scene.add(f); return f; });
  const f21 = npc(77, { hat: 'cap', capColor: '#3FA34D' }); scene.add(f21);
  const plate21 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.02, 24), plateM); plate21.castShadow = true; scene.add(plate21);
  const hopePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.02, 24), plateM); hopePlate.castShadow = true; scene.add(hopePlate);
  const lens = new THREE.Group(); scene.add(lens);
  { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.014, 10, 32), plastic('#2B2B30')); lens.add(ring);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(0.08, 32), new THREE.MeshBasicMaterial({ color: '#CFEFFF', transparent: true, opacity: 0.35, depthWrite: false })); lens.add(gl);
    const hd = part(0.03, 0.16, 0.03, '#2B2B30', { r: 0.01 }); hd.position.y = -0.16; lens.add(hd); }
  // labels in the house and the street
  const cake1 = L([[{ text: '1 kue', color: INK }]], { w: 0.4, h: 0.2 });
  const FR = ['1/2', '1/4', '1/8', '1/16', '1/32', '1/64', '1/128', '1/256', '1/512', LANG === 'en' ? '1/1,024' : '1/1.024'];
  const frLab = FR.map(s => L([[{ text: s, color: Y }]], { w: s.length > 5 ? 0.5 : 0.38, h: 0.21 }));
  const doubt = Array.from({ length: 7 }, (_, i) => L([[{ text: '0?', color: RED }]], i >= 3 ? { w: 0.6, h: 0.42 } : { w: 0.3, h: 0.21 }));
  const sisa = L([[{ text: LANG === 'en' ? 'left ' : 'sisa ', color: INK }, { text: LANG === 'en' ? '1/1,048,576' : '1/1.048.576', color: Y }]], { w: 0.62, h: 0.15 });
  const calcLab = L([[{ text: LANG === 'en' ? '0.999999…' : '0,999999…', color: INK }]], { w: 0.62, h: 0.2 });
  const EQ = [['1/2'], ['1/2 + 1/4'], ['1/2 + 1/4 + 1/8'], ['1/2 + 1/4 + 1/8', '+ 1/16'], ['1/2 + 1/4 + 1/8', '+ 1/16 + …']];
  const eqL = EQ.map((ls, i) => L(ls.map(s => [{ text: s, color: Y }]), { w: [0.3, 0.48, 0.64, 0.64, 0.64][i], h: ls.length > 1 ? 0.27 : 0.14 }));
  const eqF = L([[{ text: '1/2 + 1/4 + 1/8 + …', color: Y }], [{ text: '= 1', color: INK }]], { w: 0.66, h: 0.28 });
  const START = REG.map((r, k) => { const s = RSPOT[Math.min(k, 9)], a = k * 2.4; return k < 10 ? new THREE.Vector3(OD.x + s[0] * 0.75, 1.25, OD.z + s[1] * 0.75) : new THREE.Vector3(OD.x + Math.sin(a) * 0.35, 1.5, OD.z + Math.cos(a) * 0.35); });

  const cap = document.getElementById('cap'), black = document.getElementById('black');
  const hp = new THREE.Vector3(), hq = new THREE.Vector3(), h2 = new THREE.Vector3();
  const handPos = (fig, side, out) => { fig.userData.arms[side].hand.getWorldPosition(out); return out; };
  const above = (lb, fig, dy = 0.3) => { const p = fig.userData.head.getWorldPosition(hq); lb.position.set(p.x, p.y + dy, p.z); };
  const nCut = t => { let n = 0; for (const tc of T_CUT) if (t >= tc) n++; return n; };

  function renderAt(t) {
    t = Math.max(0, Math.min(DURATION - 1e-4, t));
    const S = shotAt(t), kind = S.kind, inHouse = kind === 'D' || kind === 'X';
    setMood(world, S.mood);
    lampLight.intensity = S.kind === 'D' ? ({ room: 0.6, roomDusk: 1.3, roomNight: 2.0 }[S.mood] ?? 0) : 0;
    if (S.aerial) { scene.fog.near = 110; scene.fog.far = 420; }
    T.visible = kind === 'T'; H.visible = kind === 'H'; P.visible = kind === 'P'; D.visible = inHouse;
    for (const l of LIFE) l.f(t);
    const duskOut = S.mood === 'dusk' || S.mood === 'roomDusk', night = S.mood === 'night' || S.mood === 'roomNight';
    scene.background = kind === 'H' || kind === 'P' ? roomBg : night ? nightSky : duskOut ? dusk : sky;
    { const gm = plastic(GLASS); gm.emissive.set(night ? '#FFC870' : duskOut ? '#F5B26A' : '#000000'); gm.emissiveIntensity = night ? 0.9 : duskOut ? 0.3 : 0; }
    if (kind === 'H') roomBg.set('#F3E6CF'); if (kind === 'P') roomBg.set('#F6E1C2');
    const outdoor = kind === 'T' || kind === 'X', big = S.aerial ? 48 : outdoor ? 20 : 6; if (sc.right !== big) { sc.left = sc.bottom = -big; sc.right = sc.top = big; sc.far = outdoor ? 160 : 30; sc.updateProjectionMatrix(); }
    const top = isTop(t);
    camera.up.set(0, top ? 0 : 1, top ? -1 : 0);
    if (S.aerial) { world.sun.position.multiplyScalar(1); }
    setCamera(world, t, CAM, { sway: top ? 0 : 0.012 });
    if (outdoor) { const k = world.keyDir; world.sun.position.set(world.sun.target.position.x + k[0] * 6, k[1] * 6, world.sun.target.position.z + k[2] * 6); }
    for (const lb of labels) lb.visible = false;
    roof.visible = !!S.roof;

    // --- host ---
    if (kind === 'T') {
      host.visible = true; host.position.set(0, 0, 0); host.rotation.y = 0;
      poseBlock(host, t, [{ t: 0, pose: 'hold' }], { nod: [{ t0: 15.9, t1: 16.7 }] });
      setFace(host, exprAt([{ t: 0, e: 'neutral' }, { t: 1.2, e: 'smile' }], t), t, 2);
    } else if (inHouse) {
      host.visible = !top;
      host.position.set(OD.x, 0, OD.z - 0.62); host.rotation.y = 0;
      poseBlock(host, t, [{ t: 0, pose: 'idle' }, { t: 19.5, pose: 'wave' }, { t: 20.8, pose: 'idle' }, { t: 29.9, pose: 'cut' }, { t: 44.6, pose: 'idle' }, { t: 64.8, pose: 'shrug' }, { t: 66.9, pose: 'idle' }, { t: 80.1, pose: 'cheer' }, { t: 90.2, pose: 'idle' }, { t: 91.6, pose: 'think' }, { t: 96.4, pose: 'cut' }],
        { look: [{ t: 0, v: [0, 0.05] }, { t: T_DOOR, v: [0, 0] }, { t: T_DOOR + 0.2, v: [0.65, -0.05] }, { t: 29.9, v: [0.3, 0.3] }, { t: 54.2, v: [0.6, 0] }, { t: 56.6, v: [0, 0.05] }, { t: 58.4, v: [0, 0.12] }, { t: 58.9, v: [0, 0.5] },
          { t: 62.4, v: [-0.55, 0.05] }, { t: 67.8, v: [0.65, 0] }, { t: 69.6, v: [0, 0.3] }, { t: 80.0, v: [0, -0.05] }, { t: 90.4, v: [0, 0.32] }, { t: 92.4, v: [-0.15, 0.02] }, { t: 94.4, v: [0.65, 0] }, { t: 96.6, v: [0, 0.45] }, { t: 99.2, v: [0, 0.06] }], wave: t > 19.5 && t < 20.8 });
      setFace(host, exprAt([{ t: 0, e: 'smile' }, { t: 21.0, e: 'flat' }, { t: T_DOOR + 0.05, e: 'surprise' }, { t: 29.9, e: 'neutral' }, { t: 42.2, e: 'worried' }, { t: 44.6, e: 'flat' }, { t: 56.6, e: 'worried' },
        { t: 59.2, e: 'flat' }, { t: 62.4, e: 'skeptic' }, { t: 67.8, e: 'surprise' }, { t: 69.6, e: 'neutral' }, { t: 74.0, e: 'smile' }, { t: 90.6, e: 'flat' }, { t: 91.8, e: 'skeptic' }, { t: 93.0, e: 'worried' }, { t: 94.4, e: 'surprise' }, { t: 96.6, e: 'worried' }], t), t, 2);
    } else host.visible = false;

    // --- town ---
    const inT = kind === 'T';
    carry.visible = inT; PAIRS.forEach(p => (p.a.visible = p.b.visible = inT));
    if (inT) {
      scene.updateMatrixWorld();
      const a = handPos(host, 'L', hp), b = handPos(host, 'R', h2);
      carry.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.06, (a.z + b.z) / 2 + 0.06);
      signRule.position.set(0, 2.62, -0.25); showLabel(signRule, camera, t, -1, 1.8);
      PAIRS.forEach((p, i) => {
        poseBlock(p.giver, t, [{ t: 0, pose: 'give' }, { t: p.tEx + 0.7, pose: 'idle' }], { nod: [{ t0: 15.85 + i * 0.07, t1: 16.75 }] });
        poseBlock(p.taker, t, [{ t: 0, pose: 'idle' }, { t: p.tEx - 0.3, pose: 'takeL' }], { nod: [{ t0: 15.9 + i * 0.05, t1: 16.75 }] });
        setFace(p.giver, t < p.tEx ? 'neutral' : 'smile', t, p.seed); setFace(p.taker, t < p.tEx + 0.2 ? 'neutral' : 'smile', t, p.seed + 50);
      });
      scene.updateMatrixWorld();
      PAIRS.forEach((p, i) => {
        const ha = handPos(p.giver, 'R', hp), hb = handPos(p.taker, 'L', h2), u = ease.inOut(ramp(t, p.tEx, p.tEx + 0.5)), split = 0.03 * ramp(t, p.tEx - 0.1, p.tEx);
        const mx = (ha.x + hb.x) / 2, my = Math.max(ha.y, hb.y) + 0.05, mz = (ha.z + hb.z) / 2;
        const a0 = new THREE.Vector3(lerp(ha.x, mx, 0.7) - 0.1 - split, my, lerp(ha.z, mz, 0.7)), b0 = new THREE.Vector3(lerp(ha.x, mx, 0.7) + 0.1 + split, my, lerp(ha.z, mz, 0.7));
        const after = t > p.tEx + 0.6;
        p.a.position.copy(a0); if (after) p.a.position.set(ha.x, ha.y + 0.06, ha.z);
        p.b.position.set(lerp(b0.x, hb.x, u), lerp(b0.y, hb.y + 0.06, u) + 0.08 * Math.sin(Math.PI * u), lerp(b0.z, hb.z, u));
        above(p.lab, p.taker, i ? 0.5 : 0.3);
        showLabel(p.lab, camera, t, p.tEx + 0.3, 5.6); if (t >= 15.4) showLabel(p.lab, camera, t, 15.45 + i * 0.06);
      });
    }

    // --- Ibu ---
    if (kind === 'H') {
      poseBlock(ibu, t, [{ t: 0, pose: 'idle' }, { t: 7.3, pose: 'give' }]); poseBlock(adik, t, [{ t: 0, pose: 'idle' }, { t: 7.8, pose: 'cheer' }]);
      setFace(ibu, exprAt([{ t: 0, e: 'smile' }, { t: 7.3, e: 'neutral' }], t), t, 8); setFace(adik, t < 7.7 ? 'neutral' : 'smile', t, 9);
      candies.forEach((c, i) => {
        const x0 = -0.62 + i * 0.075, give = i >= 5, u = give ? ease.inOut(ramp(t, 7.4 + (i - 5) * 0.06, 7.9 + (i - 5) * 0.06)) : 0;
        const s = spring(t - (5.85 + i * 0.07), 0.5, 15); c.scale.setScalar(Math.max(s, 1e-4)); c.visible = s > 0.002;
        c.position.set(OH.x + x0 + u * 0.75, 0.81 + 0.06 * Math.sin(Math.PI * u), OH.z + 0.3 + u * 0.02);
      });
      scene.updateMatrixWorld();
      above(ibu10, ibu); showLabel(ibu10, camera, t, 6.05, 7.55);
      above(ibu5, ibu); showLabel(ibu5, camera, t, 7.65);
      above(adik5, adik, 0.3); showLabel(adik5, camera, t, 7.85);
    } else candies.forEach(c => (c.visible = false));

    // --- pizza ---
    if (kind === 'P') {
      poseBlock(chef, t, [{ t: 0, pose: 'idle' }, { t: 11.0, pose: 'give' }, { t: 12.7, pose: 'hip' }], { nod: [{ t0: 12.8, t1: 13.3 }] });
      poseBlock(buyer, t, [{ t: 0, pose: 'idle' }, { t: 11.5, pose: 'takeL' }], { nod: [{ t0: 12.85, t1: 13.3 }] });
      setFace(chef, t < 12.6 ? 'neutral' : 'smile', t, 11); setFace(buyer, t < 11.6 ? 'neutral' : 'smile', t, 12);
      const u = ease.inOut(ramp(t, 11.1, 11.7)), sep = 0.03 * ramp(t, 10.9, 11.05);
      pzL.visible = pzR.visible = true;
      pzL.position.set(OP.x + 0.1 - sep, 0.97, OP.z);
      pzR.position.set(OP.x + 0.1 + sep + u * 0.5, 0.97 + 0.08 * Math.sin(Math.PI * u), OP.z + u * 0.15);
      scene.updateMatrixWorld();
      pizza1.position.set(OP.x + 0.1, 1.28, OP.z + 0.05); showLabel(pizza1, camera, t, 9.5, 10.85);
      above(buyerHalf, buyer, 0.3); showLabel(buyerHalf, camera, t, 11.65);
    } else pzL.visible = pzR.visible = false;

    // --- the house, inside and out ---
    [rest, tray, knife, glow, halo, f21, plate21, ...pieces, ...outlines, ...friends, ...plates, lens, hopePlate, calc, ...balloons].forEach(o => (o.visible = inHouse));
    prt.visible = false; calc.visible = false;
    const qn = t < T_DOOR - 0.1 ? 0 : t < T_DUSK ? 42 : Math.min(Q.length, 42 + Math.floor((t - T_DUSK) * 14));
    QF.forEach((f, i) => (f.visible = inHouse && i < qn));
    if (inHouse) {
      const n = nCut(t), back = t >= T_BACK;
      balloons.forEach(b => { const u = b.userData; b.position.set(u.x + 0.04 * Math.sin(t * 0.9 + u.ph), u.y + 0.06 * Math.sin(t * 1.4 + u.ph), u.z); b.rotation.z = 0.08 * Math.sin(t * 1.1 + u.ph); });
      door.rotation.y = -1.75 * ease.out(ramp(t, T_DOOR, T_DOOR + 0.3));
      counterMat.map = counterTex(Math.min(n, 20)); counterMat.needsUpdate = true;
      const R = n ? REG[n - 1].rest : { x0: -CAKE.s / 2, x1: CAKE.s / 2, z0: -CAKE.s / 2, z1: CAKE.s / 2 };
      const minS = 0.016, rw = Math.max(R.x1 - R.x0, minS), rd = Math.max(R.z1 - R.z0, minS);
      rest.scale.set(rw, 1, rd); rest.position.set(OD.x + R.x1 - rw / 2, CAKE.y + CAKE.h / 2, OD.z + R.z1 - rd / 2);
      const lit = t >= T_CUT[9];
      glow.visible = halo.visible = lit;
      if (lit) {
        const gs = 0.02 + (top ? 0.004 * Math.sin(t * 6) : 0);
        glow.scale.set(gs, CAKE.h * 0.5, gs); glow.position.set(OD.x + CAKE.s / 2 - 0.012, CAKE.y + CAKE.h * 0.25, OD.z + CAKE.s / 2 - 0.012);
        halo.scale.setScalar(top ? 0.075 + 0.012 * Math.sin(t * 6) : 0.045); halo.position.set(glow.position.x, CAKE.y + CAKE.h * 0.5 + 0.004, glow.position.z);
        rest.visible = false;
      }
      // friends: one by one at the left of the table; at the end all ten come back and stand around it
      friends.forEach((f, i) => {
        const on = (back && (i < 3 || t >= 69.6)) || (!back && t >= (i ? T_CUT[i] - 0.45 : 29.6) && (i === 9 || t < T_CUT[i + 1] - 0.45) && t < T_DOUBT);
        f.visible = on && !top; plates[i].visible = f.visible;
        if (!f.visible) return;
        if (!back) {
          f.position.copy(SPOT); f.rotation.y = Math.PI / 2;
          poseBlock(f, t, [{ t: 0, pose: 'hold' }, ...(i === 9 ? [{ t: T_LENS, pose: 'lens' }] : [])], { look: [{ t: 0, v: [0, 0.25] }, { t: T_LENS, v: [0, 0.05] }] });
          setFace(f, i === 9 ? (t < T_LENS ? 'neutral' : 'squint') : t < T_CUT[i] + 0.3 ? 'surprise' : 'smile', t, 20 + i);
          return;
        }
        const tw0 = T_BACK + 0.15 + i * 0.6, tw1 = tw0 + 1.3, s = RSPOT[i];
        if (i < 3 && t < Math.min(tw1, 69.6)) {          // the first three walk in through the back door
          f.visible = t >= tw0; plates[i].visible = f.visible;
          f.position.set(OD.x - 1.3, 0, OD.z - 2.7 + ramp(t, tw0, tw1) * 1.8); f.rotation.y = 0;
          poseBlock(f, t, [{ t: 0, pose: 'hold' }], { walk: [{ t0: tw0, t1: tw1 }] });
        } else {
          f.position.set(OD.x + s[0], 0, OD.z + s[1]); f.rotation.y = s[2];
          poseBlock(f, t, [{ t: 0, pose: 'hold' }, { t: TR[i] + 0.1, pose: 'idle' }, { t: 80.1 + i * 0.04, pose: 'cheer' }, { t: 90.3 + i * 0.05, pose: 'idle' }], { look: [{ t: 0, v: [0, 0.3] }, { t: 80.0, v: [0, -0.05] }, { t: 94.5, v: [0.5, 0] }] });
        }
        setFace(f, t < 74 ? 'neutral' : t < 90.6 ? 'smile' : t < 94.4 ? 'neutral' : 'surprise', t, 20 + i);
      });
      // Pak RT: up the street at dusk, in through the door, then by the table with his calculator
      const rtOn = (kind === 'X' && t >= T_RT && t < T_RT + 1.2) || (kind === 'D' && t >= T_RT + 1.2 && !top);
      prt.visible = calc.visible = rtOn;
      if (rtOn) {
        if (kind === 'X') { prt.position.set(OD.x + lerp(RT_PATH[0].x, RT_PATH[1].x, ramp(t, T_RT, T_RT + 1.2)), 0, OD.z - 9.3); prt.rotation.y = Math.PI / 2; poseBlock(prt, t, [{ t: 0, pose: 'calc' }], { walk: [{ t0: T_RT - 1, t1: T_RT + 1.3 }] }); }
        else if (t < T_NIGHT) { prt.position.set(OD.x - 1.3, 0, OD.z - 2.6 + ramp(t, 54.0, 55.0) * 1.5); prt.rotation.y = 0; poseBlock(prt, t, [{ t: 0, pose: 'calc' }], { walk: [{ t0: 54.0, t1: 55.0 }] }); }
        else { prt.position.set(OD.x + 1.25, 0, OD.z - 0.55); prt.rotation.y = -1.1;
          poseBlock(prt, t, [{ t: 0, pose: 'calc' }, { t: 64.8, pose: 'think' }, { t: 69.6, pose: 'calc' }, { t: 80.2, pose: 'cheer' }, { t: 90.3, pose: 'calc' }], { look: [{ t: 0, v: [0, 0.35] }, { t: 64.8, v: [-0.45, 0.05] }, { t: 69.6, v: [0, 0.35] }, { t: 80.2, v: [0, -0.05] }] }); }
        setFace(prt, exprAt([{ t: 0, e: 'skeptic' }, { t: 62.4, e: 'surprise' }, { t: 64.6, e: 'worried' }, { t: 72, e: 'neutral' }, { t: 79.8, e: 'smile' }, { t: 90.8, e: 'skeptic' }, { t: 94.4, e: 'surprise' }], t), t, 77);
      }
      // the queue: hopeful by day, tired at dusk, doubtful at the end
      QF.forEach((f, i) => {
        if (!f.visible) return;
        const lean = i === WH_A ? [{ t: 0, v: [0, 0] }, { t: 50.1, v: [-1.2, 0.05] }] : [{ t: 0, v: [0, 0] }];
        poseBlock(f, t, [{ t: 0, pose: i === HOPE ? 'hold' : 'idle' }, ...(i === 0 ? [{ t: T_DOOR + 0.1, pose: 'wave' }, { t: T_DOOR + 1.5, pose: 'idle' }] : []),
          ...(t >= T_DOUBT && i % 3 === 1 ? [{ t: T_DOUBT, pose: 'shrug' }] : [])], { look: lean, wave: i === 0 && t < T_DOOR + 1.5 });
        if (i === KID) f.userData.body.position.y = 0.04 * Math.abs(Math.sin(t * 6));
        if (i === WH_B) f.userData.body.rotation.x = t >= 50.0 ? 0.12 : 0;
        const e = t < T_DUSK ? (i === KID ? (t < 28.9 ? 'surprise' : 'smile') : i % 4 === 3 ? 'neutral' : 'smile')
          : t < T_DOUBT ? (i % 3 === 0 ? 'worried' : i % 3 === 1 ? 'neutral' : 'sad')
          : (i === WH_B ? 'flat' : i % 2 === 0 ? 'skeptic' : 'worried');
        setFace(f, e, t, 60 + i);
      });
      scene.updateMatrixWorld();
      { const a = handPos(QF[HOPE], 'L', hp), b = handPos(QF[HOPE], 'R', h2); hopePlate.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.05, (a.z + b.z) / 2); hopePlate.visible = QF[HOPE].visible; }
      if (prt.visible) { const a = handPos(prt, 'R', hp); calc.position.set(a.x, a.y + 0.04, a.z); calc.rotation.set(0.5, prt.rotation.y + Math.PI / 2, 0); }
      friends.forEach((f, i) => {
        if (!f.visible) return;
        const a = handPos(f, 'L', hp), b = handPos(f, 'R', h2);
        plates[i].position.set((a.x + b.x) / 2 + 0.04, (a.y + b.y) / 2 + 0.05, (a.z + b.z) / 2);
        if (i === 9 && t >= T_LENS && !back) plates[i].position.set(a.x + 0.06, a.y + 0.05, a.z);
        if (back && t >= TR[i] + 0.1) plates[i].visible = false;
      });
      const c0 = new THREE.Vector3();
      pieces.forEach((m, k) => {
        const r = REG[k], tc = T_CUT[k], w = Math.max(r.x1 - r.x0, 0.006), d = Math.max(r.z1 - r.z0, 0.006);
        m.scale.set(w, 1, d); m.rotation.x = 0;
        c0.set(OD.x + (r.x0 + r.x1) / 2, CAKE.y + CAKE.h / 2, OD.z + (r.z0 + r.z1) / 2);
        if (back) {                                  // every piece goes home
          const tr = TR[k], fi = k < 10 ? k : -1, onPlate = fi >= 0 && friends[fi].visible && plates[fi].visible;
          if (t >= tr + 0.5) { m.visible = true; m.position.copy(c0); return; }
          if (t < tr) { m.visible = onPlate; if (onPlate) { const pl = plates[fi].position; m.position.set(pl.x, pl.y + 0.01 + CAKE.h / 2, pl.z); } return; }
          const s0 = onPlate ? plates[fi].position : START[k], u = ease.inOut(ramp(t, tr, tr + 0.5));
          m.visible = true; m.position.set(lerp(s0.x, c0.x, u), lerp(s0.y + (onPlate ? CAKE.h / 2 : 0), c0.y, u) + 0.22 * Math.sin(Math.PI * u), lerp(s0.z, c0.z, u));
          return;
        }
        m.rotation.x = k === 9 ? Math.PI / 2 * ease.inOut(ramp(t, tc + 0.3, tc + 0.55)) : 0;
        const fi = Math.min(k, 9), onPlate = k < 10 && friends[fi].visible;
        if (t < tc - 0.05 || (!onPlate && t > tc + 0.6) || k >= 10 || top) { m.visible = false; return; }
        const pl = plates[fi].position, u = ease.inOut(ramp(t, tc + 0.08, tc + 0.55));
        m.visible = true;
        m.position.set(lerp(c0.x, pl.x, u), lerp(c0.y, pl.y + 0.01 + CAKE.h / 2, u) + 0.18 * Math.sin(Math.PI * u), lerp(c0.z, pl.z, u));
      });
      outlines.forEach((o, k) => { o.visible = t >= T_CUT[k] + 0.1; o.position.y = back && t >= TR[k] + 0.5 ? CAKE.y + CAKE.h + 0.003 : CAKE.y + 0.002; });
      const kc = back ? -1 : T_CUT.findIndex(tc => t >= tc - 0.4 && t < tc + 0.1);
      knife.visible = kc >= 0 && kc < 10;
      if (knife.visible) {
        const r = REG[kc], u = ramp(t, T_CUT[kc] - 0.4, T_CUT[kc]);
        const cx = r.vertical ? r.x1 : (r.x0 + r.x1) / 2, cz = r.vertical ? (r.z0 + r.z1) / 2 : r.z1;
        knife.position.set(OD.x + cx, CAKE.y + CAKE.h + 0.12 - (CAKE.h + 0.1) * ease.inOut(Math.min(1, u * 1.4)), OD.z + cz);
        knife.rotation.set(0, r.vertical ? 0 : Math.PI / 2, 0);
      }
      // v5 ending: the knife over the last glowing corner, then in the host's hand
      if (t >= 96.6) {
        knife.visible = !top;
        if (t < 99.2) { const u = ease.inOut(ramp(t, 97.0, 98.4)), w = ease.inOut(ramp(t, 98.6, 99.1));
          knife.position.set(glow.position.x + 0.068, CAKE.y + CAKE.h + 0.16 - 0.18 * u + 0.12 * w, glow.position.z + 0.099); knife.rotation.set(0, 0.6, 0); }
        else { const h = handPos(host, 'R', hp); knife.position.set(h.x, h.y - 0.06, h.z + 0.08); knife.rotation.set(-0.5, 0, 0); }
      }
      f21.visible = plate21.visible = t >= 94.0 && !top;
      if (f21.visible) {
        f21.position.set(OD.x - 1.3, 0, OD.z - 2.45 + 0.9 * ease.out(ramp(t, 94.1, 95.1))); f21.rotation.y = 0;
        poseBlock(f21, t, [{ t: 0, pose: 'hold' }], { walk: [{ t0: 94.1, t1: 95.1 }], look: [{ t: 0, v: [0, 0.05] }] });
        setFace(f21, 'smile', t, 81);
        const h = handPos(f21, 'L', hp), g = handPos(f21, 'R', h2); plate21.position.set((h.x + g.x) / 2, (h.y + g.y) / 2 + 0.02, (h.z + g.z) / 2 + 0.06);
      }
      if (f21.visible && t >= 94.0 && t < 96.6) {       // the door shot: nobody between the lens and friend 21
        const ax = camera.position.x, az = camera.position.z, bx = f21.position.x - ax, bz = f21.position.z - az, bb = bx * bx + bz * bz;
        friends.forEach(f => { if (!f.visible) return; const u = Math.max(0, Math.min(1, ((f.position.x - ax) * bx + (f.position.z - az) * bz) / bb));
          if (Math.hypot(f.position.x - ax - u * bx, f.position.z - az - u * bz) < 0.55 && u < 0.92) { f.visible = false; if (friends.includes(f)) plates[friends.indexOf(f)].visible = false; } });
      }
      lens.visible = friends[9].visible && t >= T_LENS && !back;
      if (lens.visible) { const h = handPos(friends[9], 'R', hp); lens.position.set(h.x + 0.12, h.y + 0.12, h.z); lens.rotation.set(0, Math.PI / 2, 0); }
      // labels: kept off faces and off each other
      cake1.visible = false; LAMP.forEach(m => (m.visible = !top && !(t >= 59.0 && t < 59.8)));
      const cur = back ? -1 : friends.findIndex(f => f.visible);
      if (cur >= 0) { above(frLab[cur], friends[cur], 0.3); frLab[cur].position.z += 0.02; showLabel(frLab[cur], camera, t, T_CUT[cur] + 0.35, cur === 9 ? T_DOUBT : Infinity); }
      doubt[0].visible = false;
      above(doubt[1], QF[WH_A], 0.3); doubt[1].position.x += 0.1; showLabel(doubt[1], camera, t, 50.15, 51.2);
      above(doubt[2], QF[WH_B], 0.3); doubt[2].position.x -= 0.1; showLabel(doubt[2], camera, t, 50.3, 51.2);
      CROWD.forEach((ci, j) => { above(doubt[3 + j], QF[ci], 0.5); showLabel(doubt[3 + j], camera, t, 51.35 + j * 0.15, 52.8); });
      sisa.position.set(OD.x, 1.0, OD.z - 0.43); showLabel(sisa, camera, t, 60.2, 62.4);
      if (prt.visible) { calcLab.position.set(lerp(prt.position.x, calc.position.x, 0.35), calc.position.y + 0.1, lerp(prt.position.z, calc.position.z, 0.35)); showLabel(calcLab, camera, t, 62.9, 64.6); }
      const landed = TR.slice(0, 4).filter(x => t >= x + 0.3).length, stage = t >= 77.6 ? 4 : landed - 1;
      if (stage >= 0) { eqL[stage].position.set(OD.x, 1.0, OD.z - (stage >= 3 ? 0.45 : 0.5)); showLabel(eqL[stage], camera, t, 72.0, 79.8); }
      eqF.position.set(OD.x, 1.0, OD.z - 0.44); showLabel(eqF, camera, t, 84.4, 90.0);
      // no head right at the lens: hide queue figures standing within reach of the camera
      QF.forEach(f => { if (f.visible && Math.hypot(f.position.x - camera.position.x, f.position.z - camera.position.z) < 0.95) f.visible = false; });
    }

    scene.updateMatrixWorld();
    for (const o of world.noNormal) o.userData.update?.(t);
    // caption: word chunks; digits and fractions in yellow; nothing after the twist line
    const c = CHUNKS.find(c => t >= c.t0 && t < c.t1);
    if (!c || t >= TWIST_CAP_END) cap.style.opacity = 0;
    else {
      const html = c.text.replace(/(\d(?:[\d./]|,\d)*)/g, '<b>$1</b>');
      if (cap.innerHTML !== html) cap.innerHTML = html;
      const u = ramp(t, c.t0, c.t0 + 0.09);
      cap.style.opacity = 1; cap.style.transform = `scale(${0.82 + 0.18 * ease.out(u)})`;
    }
    black.style.opacity = t >= END ? 1 : 0;
    world.render(t);
  }
  return renderAt;
}
