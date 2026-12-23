// ---------- light: one dominant colour per act ----------
// act 1 day / room · act 2 party (warm orange) · act 3 roomDusk (pink-gold) · act 4 roomNight (blue room, gold lamp)
// act 5 crisis (red-magenta) · act 6 roomLate (cold blue)
MOODS.party = { bg: '#F6CFA0', fog: ['#F6CFA0', 14, 44], hemi: ['#FFE2BC', '#8F6A4E', 0.95], key: ['#FFC88A', 2.5, [3, 6, 5]], fill: ['#B9C6F2', 0.5, [-5, 3, -1]],
  rim: ['#FFD6A0', 0.85], grade: { exposure: 1.06, contrast: 1.12, sat: 1.2, vib: 0.42, bloom: 0.35, shadow: [0.92, 0.9, 1.04], high: [1.09, 1.0, 0.86] } };
MOODS.afternoon = { bg: '#F2C08A', fog: ['#F4D2A6', 60, 230], hemi: ['#FFE6C4', '#7E8A5A', 0.95], key: ['#FFC888', 2.6, [-6, 6, 4]], fill: ['#9FB6F0', 0.5, [5, 3, -2]],
  rim: ['#FFD9A8', 0.9], grade: { exposure: 1.07, contrast: 1.12, sat: 1.2, vib: 0.42, bloom: 0.35, shadow: [0.9, 0.92, 1.08], high: [1.09, 1.0, 0.86] } };
MOODS.roomDusk = { bg: '#D9BC98', fog: ['#D9BC98', 14, 50], hemi: ['#FFE0BC', '#5E4A3E', 0.7], key: ['#FFC88C', 2.3, [2, 7, 4]], fill: ['#B08AD8', 0.55, [-5, 3, -1]],
  rim: ['#FFC0B0', 0.85], grade: { exposure: 1.0, contrast: 1.1, sat: 1.14, vib: 0.36, bloom: 0.4, shadow: [0.9, 0.86, 1.12], high: [1.1, 0.98, 0.92] } };
MOODS.roomNight = { bg: '#2E3352', fog: ['#2E3352', 14, 50], hemi: ['#FFD2A0', '#23243A', 0.45], key: ['#FFBE70', 1.9, [1, 7, 3]], fill: ['#6D80D8', 0.5, [-5, 3, -1]],
  rim: ['#9DAEFF', 0.7], grade: { exposure: 0.98, contrast: 1.12, sat: 1.1, vib: 0.34, bloom: 0.55, shadow: [0.84, 0.9, 1.18], high: [1.1, 1.0, 0.86] } };
MOODS.crisis = { bg: '#3A1E34', fog: ['#3A1E34', 14, 50], hemi: ['#FF9AA8', '#2A1424', 0.5], key: ['#FF6A5A', 1.9, [1, 7, 3]], fill: ['#8A5AE0', 0.6, [-5, 3, -1]],
  rim: ['#FF7AB0', 0.85], grade: { exposure: 0.97, contrast: 1.16, sat: 1.14, vib: 0.36, bloom: 0.5, shadow: [0.94, 0.82, 1.1], high: [1.12, 0.95, 0.94] } };
MOODS.crisisOut = { bg: '#2A1838', fog: ['#2E1A3E', 60, 220], hemi: ['#D080C8', '#3A2440', 0.85], key: ['#FF9A9A', 1.4, [-6, 9, 4]], fill: ['#FFB46A', 0.45, [5, 3, -2]],
  rim: ['#C08AFF', 0.75], grade: { exposure: 1.05, contrast: 1.12, sat: 1.16, vib: 0.45, bloom: 0.55, shadow: [0.94, 0.82, 1.14], high: [1.1, 0.96, 0.94] } };
MOODS.roomLate = { bg: '#1E2740', fog: ['#1E2740', 14, 50], hemi: ['#9FB4FF', '#141826', 0.45], key: ['#AFC4FF', 1.4, [1, 7, 3]], fill: ['#5A6ED8', 0.5, [-5, 3, -1]],
  rim: ['#8FA8FF', 0.7], grade: { exposure: 0.95, contrast: 1.12, sat: 1.02, vib: 0.3, bloom: 0.45, shadow: [0.84, 0.9, 1.2], high: [1.0, 1.0, 1.06] } };
const LAMP_ON = { room: 0.6, party: 0.7, roomDusk: 1.3, roomNight: 2.0, crisis: 1.7, roomLate: 1.3 };
function gradTexture(stops, stars = 0, seed = 5) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512); stops.forEach(([u, col]) => gr.addColorStop(u, col));
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512); const r = mulberry32(seed);
  for (let i = 0; i < stars; i++) { g.fillStyle = `rgba(255,255,240,${0.4 + r() * 0.6})`; g.fillRect(r() * 256, r() * 300, 1.6, 1.6); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
// a thin stick between two points (kite strings)
function stick(scene, color = '#F4F1E6', r = 0.006) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(r, r, 1), new THREE.MeshBasicMaterial({ color })); m.userData.keep = true; scene.add(m);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), z = new THREE.Vector3(0, 0, 1);
  m.userData.set = (p, q) => { a.copy(p); b.copy(q); const d = b.clone().sub(a), L = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(z, d.normalize()); m.scale.set(1, 1, L); };
  return m;
}
function smallKite(color) {
  const k = new THREE.Group(); const d = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), plastic(color, { side: THREE.DoubleSide })); d.rotation.z = Math.PI / 4; k.add(d);
  const x = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.95), plastic('#FFFFFF', { side: THREE.DoubleSide })); x.position.z = 0.005; k.add(x);
  const tail = []; for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.22), plastic(i % 2 ? '#FFFFFF' : color, { side: THREE.DoubleSide })); k.add(t); tail.push(t); }
  k.userData.tail = tail; return k;
}

export async function build(canvas) {
  await fontsReady();
  const world = makeWorld(canvas, { mood: 'day' }), { scene, camera } = world;
  blokLook(world);
  MOODS.day.fog = ['#CFE8F8', 60, 230];
  camera.far = 260; camera.updateProjectionMatrix(); world.comp.uniforms.far.value = 260;
  const lampM = new THREE.MeshBasicMaterial({ color: '#FFF1C2' });
  const sky = skyTexture(), warmSky = gradTexture([[0, '#7FB8E8'], [0.55, '#F6D2A0'], [1, '#FFE2B0']]),
    duskSky = gradTexture([[0, '#4E4A9A'], [0.45, '#C4709A'], [0.75, '#F2946A'], [1, '#FFD08A']]),
    nightSky = gradTexture([[0, '#0E1530'], [0.6, '#25356A'], [1, '#4C4A7C']], 120),
    crisisSky = gradTexture([[0, '#1A0E26'], [0.55, '#4A1E4A'], [1, '#8A2E4E']], 90, 8),
    lateSky = gradTexture([[0, '#070B1C'], [0.6, '#16224A'], [1, '#2A3A66']], 140, 9);
  const labels = [];
  const L = (lines, o) => { const lb = label(lines, o); scene.add(lb); world.noNormal.push(lb); labels.push(lb); return lb; };
  const host = blockFigure({ host: true, hair: 'host' }); scene.add(host);
  const sc = world.sun.shadow.camera;
  const hp = new THREE.Vector3(), hq = new THREE.Vector3(), h2 = new THREE.Vector3();
  const handPos = (fig, side, out) => { fig.userData.arms[side].hand.getWorldPosition(out); return out; };
  const above = (lb, fig, dy = 0.3) => { const p = fig.userData.head.getWorldPosition(hq); lb.position.set(p.x, p.y + dy, p.z); };
  const between = (fig, out) => { const a = handPos(fig, 'L', hp), b = handPos(fig, 'R', h2); return out.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); };
  const plateM = plastic('#FAFAF6');
  const mkPlate = () => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.02, 24), plateM); p.castShadow = true; scene.add(p); return p; };

  // ===== T: the plaza on a living street =====
  const T = new THREE.Group(); scene.add(T);
  ground(T, 400, '#7DBF58');
  street(T, { roadZ: -7.0, x0: -80, x1: 80, seed: 11, skipNear: [[-13, 13]], lampM, mosqueAt: 26 });
  { const pv = ctex('plaza', 128, 128, (c, w, h) => { c.fillStyle = '#E2D9C8'; c.fillRect(0, 0, w, h); c.fillStyle = '#D3C8B4'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) c.fillRect(i * 32, j * 32, 32, 32); }, [12, 6]);
    const pl = new THREE.Mesh(new THREE.BoxGeometry(26, 0.1, 13), plastic('#FFFFFF', { map: pv })); pl.position.set(0, 0.05, 5.1); pl.receiveShadow = true; T.add(pl);
    tree(T, -8.5, 5.5, 1.35, 0); tree(T, 11.0, 10.6, 1.15, 2); tree(T, -11.5, 9.5, 0.9, 1);
    for (const [x, z, ry] of [[-6.9, 3.0, 0.4], [8.0, 5.2, -0.5]]) { const b = new THREE.Group(); b.position.set(x, 0.1, z); b.rotation.y = ry; T.add(b);
      put(b, box(1.8, 0.08, 0.5, '#B9774A'), 0, 0.46, 0); put(b, box(1.8, 0.4, 0.06, '#B9774A'), 0, 0.75, -0.22); for (const sx of [-0.8, 0.8]) put(b, box(0.08, 0.46, 0.45, DARK), sx, 0.23, 0); }
    for (const [x, z] of [[-7.5, 10.4], [4.5, 10.4], [-11, 2.5], [11, 2.5]]) { put(T, box(3.0, 0.4, 1.0, '#C9C2B4'), x, 0.3, z); for (let k = 0; k < 6; k++) put(T, part(0.4, 0.35, 0.4, ['#E24B4B', '#F2B632', '#F07FB0', '#FFFFFF'][k % 4], { r: 0.12 }), x - 1.2 + k * 0.48, 0.65, z); }
    const nb = new THREE.Group(); nb.position.set(-11.2, 0.1, 0.4); T.add(nb); for (const sx of [-0.9, 0.9]) put(nb, box(0.1, 2.0, 0.1, DARK), sx, 1.0, 0);
    signBoard(nb, 'TOWN NOTICES', 0, 1.75, 0, 2.0, 0.6, '#FFFFFF', '#2F7A4A');
    gerobak(T, MEAT.x + 0.5, MEAT.z - 1.05, 0);
    // Mrs. Sari's fruit stall: a table with an awning
    const st = new THREE.Group(); st.position.set(SARI.x, 0.1, SARI.z); T.add(st);
    put(st, part(1.5, 0.08, 0.7, '#B9774A', { r: 0.02 }), 0, 0.74, 0); put(st, part(1.4, 0.7, 0.62, '#9C6B45', { r: 0.02 }), 0, 0.35, 0);
    for (const sx of [-0.7, 0.7]) put(st, box(0.06, 2.3, 0.06, DARK), sx, 1.15, -0.3);
    put(st, part(1.7, 0.06, 1.0, '#E24B4B', { r: 0.02 }), 0, 2.3, -0.05);
    for (let k = 0; k < 6; k++) put(st, part(0.27, 0.05, 1.02, '#FFFFFF', { r: 0.01, shadow: false }), -0.7 + k * 0.28, 2.335, -0.05);
    signBoard(st, 'BUAH', 0, 2.42, 0.42, 0.7, 0.24, '#E24B4B', '#FFFFFF');
    for (let k = 0; k < 3; k++) put(st, part(0.32, 0.18, 0.3, '#C9A46A', { r: 0.02 }), -0.55 + k * 0.4, 0.88, -0.2);
    cat(T, -6.7, 0.62, 3.0, 1.2); cat(T, 12.4, 0.75, 2.5, -0.6, '#F4F1E6');
  }
  bake(T);
  traffic(T, -7.0, -80, 80, 5, { cars: 6, bikes: 4, walkers: [[-11.6, 5], [-2.9, 3]] });
  birdFlock(T, 0, 18, -30, 7, 3); birdFlock(T, 40, 24, -45, 5, 4); clouds(T, 10, 5, 42, -90, 260);
  kite(T, -16, 17, -14, '#E24B4B', 1); kite(T, 14, 21, -26, '#3D7DD8', 2);
  const signRule = L([[{ text: 'IN THIS TOWN', color: INK }], [{ text: 'SHARING = ', color: INK }, { text: '1/2', color: BLUE }]], { w: 1.9, h: 0.79 });
  // Mrs. Sari, ten oranges, the neighbor with a bag
  const sari = blockFigure({ shirt: '#F07FB0', pants: '#5A4632', hair: 'kerudung', hairColor: '#C8467A', skin: '#E2B596' }); sari.position.set(SARI.x - 0.2, 0.1, SARI.z - 0.6); T.add(sari);
  const nbr = npc(31, { hair: 'short', hat: undefined }); nbr.position.set(SARI.x + 1.05, 0.1, SARI.z + 0.05); nbr.rotation.y = -Math.PI / 2; T.add(nbr);
  const bag = part(0.24, 0.2, 0.16, '#C9A46A', { r: 0.02 }); bag.userData.keep = true; scene.add(bag);
  const oranges = Array.from({ length: 10 }, () => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), plastic('#F08A1C')); o.castShadow = true; scene.add(o); return o; });
  const sari10 = L([[{ text: '10', color: Y }]], { w: 0.36, h: 0.24 }), sari5 = L([[{ text: '5', color: Y }]], { w: 0.3, h: 0.24 }), nbr5 = L([[{ text: '5', color: Y }]], { w: 0.3, h: 0.24 });
  // Grandpa, two kites, his grandson
  const gpa = blockFigure({ shirt: '#8A5A36', pants: '#3A3A3A', hair: 'short', hairColor: '#DADADA', hat: 'peci', skin: '#C98E6B' }); gpa.position.set(KITE.x - 0.3, 0.1, KITE.z); gpa.rotation.y = 0.35; T.add(gpa);
  const gson = npc(905, { scale: 0.7, hair: 'spiky', hat: undefined }); gson.position.set(KITE.x + 0.45, 0.1, KITE.z + 0.15); gson.rotation.y = -0.6; T.add(gson);
  const kites = ['#E24B4B', '#3D7DD8'].map(c => { const k = smallKite(c); k.userData.keep = true; scene.add(k); return k; });
  const strings = kites.map(() => stick(scene));
  const gp2 = L([[{ text: '2', color: Y }]], { w: 0.3, h: 0.24 }), gp1 = L([[{ text: '1', color: Y }]], { w: 0.3, h: 0.24 }), gs1 = L([[{ text: '1', color: Y }]], { w: 0.3, h: 0.24 });
  // the meatball seller and his friend, a bowl each
  const seller = blockFigure({ shirt: '#FAFAF6', pants: '#3A3A3A', hair: 'short', hat: 'cap', capColor: '#3D7DD8', skin: '#B97E5B' }); seller.position.set(MEAT.x, 0.1, MEAT.z); seller.rotation.y = Math.PI / 2 - 0.25; T.add(seller);
  const mfr = npc(33, { hair: 'long' }); mfr.position.set(MEAT.x + 0.95, 0.1, MEAT.z + 0.05); mfr.rotation.y = -Math.PI / 2 - 0.25; T.add(mfr);
  const bowlM = plastic('#FFFFFF'), mkBowl = () => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.07, 0.07, 20), bowlM); b.castShadow = true; scene.add(b);
    const soup = new THREE.Mesh(new THREE.CircleGeometry(0.095, 20), plastic('#E8C890')); soup.rotation.x = -Math.PI / 2; soup.position.y = 0.03; b.add(soup); return b; };
  const bowls = [mkBowl(), mkBowl()];
  const balls = Array.from({ length: 6 }, () => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 9), plastic('#B07A4A')); b.castShadow = true; scene.add(b); return b; });
  const bowl1 = L([[{ text: '1 bowl', color: Y }]], { w: 0.56, h: 0.24 }), sellHalf = L([[{ text: '1/2', color: Y }]], { w: 0.42, h: 0.24 }), mfrHalf = L([[{ text: '1/2', color: Y }]], { w: 0.42, h: 0.24 });
  // pairs all over the plaza, each splitting something in half while I talk
  const ITEMS = ['#D99A4E', '#E24B4B', '#F2B632', '#3FAE5A', '#9B59D0'];
  const PAIRS = [[-2.2, 1.5, 1.6], [2.4, 2.6, 2.4], [3.6, 8.8, 3.1], [-8.0, 0.6, 3.7], [9.4, 7.8, 4.2]].map(([x, z, tEx], i) => {
    const giver = npc(100 + i * 2), taker = npc(101 + i * 2);
    giver.position.set(x - 0.5, 0.1, z); giver.rotation.y = 0.85; taker.position.set(x + 0.5, 0.1, z); taker.rotation.y = -0.85; T.add(giver, taker);
    const m = plastic(ITEMS[i]), mk = () => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.11, 0.14), m); b.castShadow = true; scene.add(b); return b; };
    return { giver, taker, a: mk(), b: mk(), tEx, lab: L([[{ text: '1/2', color: BLUE }]], { w: 0.75, h: 0.42 }), seed: 120 + i };
  });
  const prtT = blockFigure({ shirt: '#F4F1E6', pants: '#3A3A3A', hair: 'short', hairColor: '#8E8E8E', hat: 'peci', skin: '#C98E6B' }); prtT.position.set(-10.2, 0.1, 1.9); prtT.rotation.y = 0.5; T.add(prtT);
  const sit = npc(902); sit.position.set(8.0, 0.1, 5.15); sit.rotation.y = -0.5 + Math.PI; T.add(sit);

  // ===== D / X: my house, the yard, the street behind it =====
  const D = new THREE.Group(); D.position.copy(OD); scene.add(D);
  plankFloor(D, 12);
  { const gm = plastic('#7DBF58');
    for (const [w, d, x, z] of [[400, 200, 0, -101.85], [200, 40, -106, 18.2], [200, 40, 106, 18.2], [12, 6, 0, 10]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), gm); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.004, z); m.receiveShadow = true; D.add(m); }
    put(D, box(1.1, 0.06, 4.3, '#CFC6B6'), -1.3, 0.03, -3.95); put(D, box(1.1, 0.2, 2.4, '#D8D2C4'), -1.3, 0.1, -7.3);
    fence(D, -6.0, 6.0, -6.15, [[-2.1, -0.5]]);
    put(D, box(13, 0.03, 4.3, '#8CCB64'), 0, 0.012, -3.95);
    plant(D, 1.0, -2.4, 1.1); plant(D, 2.2, -2.4, 0.9); plant(D, -3.2, -2.4, 1.0); tree(D, 5.0, -3.0, 0.9, 0); motorbike(D, 4.0, -5.2, 0.2, '#3D7DD8');
    const ac = part(0.8, 0.55, 0.3, '#ECEEF0', { r: 0.03 }); ac.position.set(3.2, 2.4, -2.0); D.add(ac);
    put(D, box(9.6, 0.12, 0.35, '#E9E2D2'), 0, 3.65, -2.0);
    cat(D, 4.6, 1.33, -6.15, 0.4);
  }
  street(D, { roadZ: -12.0, x0: -110, x1: 40, seed: 23, skipNear: [[-7.5, 7.5]], lampM, mosqueAt: -46 });
  wallWithDoor(D, -1.8, 9, 3.6, '#CFE3D3', -1.3, 0.9, 2.1);
  for (const x of [-4.5, 4.5]) { const sw = part(0.1, 3.6, 9, '#CFE3D3', { r: 0.01 }); sw.position.set(x, 1.8, 2.7); D.add(sw); }
  windowOn(D, 1.6, 1.7, -1.73, 0.9, 0.75);
  { const f = part(0.98, 0.83, 0.06, '#FFFFFF', { r: 0.015 }); f.position.set(1.6, 1.7, -1.87); D.add(f); const gl = part(0.9, 0.75, 0.07, '#BFE6F7', { r: 0.01 }); gl.position.set(1.6, 1.7, -1.875); D.add(gl); }
  const roof = new THREE.Group(); roof.userData.keep = true; roof.position.set(0, 3.6, 2.7); D.add(roof);
  { const slab = part(9.4, 0.15, 9.4, '#E9E2D2', { r: 0.02 }); roof.add(slab);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 6.9, 2.2, 4, 1), plastic('#B5523B')); r.rotation.y = Math.PI / 4; r.position.y = 1.15; r.castShadow = true; roof.add(r); }
  const door = new THREE.Group(); door.userData.keep = true; door.position.set(-1.3 - 0.44, 0, -1.8); D.add(door);
  { const dp = part(0.86, 2.08, 0.05, '#8A5A36', { r: 0.015 }); dp.position.set(0.44, 1.04, 0); door.add(dp); const kn = part(0.05, 0.05, 0.06, PAL.gold, { r: 0.02 }); kn.position.set(0.76, 1.05, 0.04); door.add(kn);
    for (const y of [0.55, 1.5]) { const pn = part(0.6, 0.6, 0.02, '#7A4C2C', { r: 0.01, shadow: false }); pn.position.set(0.44, y, 0.03); door.add(pn); } }
  table(D, 0, 0, 2.2, 0.85, '#E8E2D6', '#8A7A66');
  { // the room: skirting, wainscot, curtains, photos, a rug, a cabinet with a plant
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
    { const c = document.createElement('canvas'); c.width = 256; c.height = 180; const g = c.getContext('2d');
      g.fillStyle = '#7C93A6'; g.fillRect(0, 0, 256, 180); g.fillStyle = '#E9DFC8'; g.fillRect(8, 8, 240, 164); g.fillStyle = '#8CA2B4'; g.fillRect(16, 16, 224, 148);
      g.strokeStyle = 'rgba(233,223,200,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(128, 46); g.lineTo(188, 90); g.lineTo(128, 134); g.lineTo(68, 90); g.closePath(); g.stroke();
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
      const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.0), plastic('#FFFFFF', { map: tx })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.006, 0.1); rug.receiveShadow = true; D.add(rug); }
    put(D, part(1.1, 0.8, 0.42, '#9C6B45', { r: 0.02 }), 3.4, 0.4, -1.5); put(D, part(1.12, 0.04, 0.44, '#7E5536', { r: 0.01 }), 3.4, 0.82, -1.5);
    for (const sx of [-1, 1]) put(D, part(0.5, 0.6, 0.012, '#AE7A52', { r: 0.006 }), 3.4 + sx * 0.27, 0.4, -1.285);
    plant(D, 3.75, -1.5, 0.55);
    // a stack of invitations on the table (the twist is already on screen in act 1)
    ['#F07FB0', '#3D7DD8', '#F2B632', '#3FAE5A', '#FFFFFF'].forEach((c, i) => put(D, part(0.16, 0.008, 0.11, c, { r: 0.002 }), -0.8 + i * 0.006, 0.786 + i * 0.009, -0.22 + i * 0.004, 0.15 * i - 0.2));
    // the bread board next to my tray
    put(D, part(0.64, 0.03, 0.64, '#C99A62', { r: 0.01 }), BOARD_X, 0.795, 0);
    for (let k = 0; k < 6; k++) put(D, part(0.62, 0.002, 0.004, '#B5874F', { r: 0.001, shadow: false }), BOARD_X, 0.811, -0.25 + k * 0.1);
  }
  // the wall clock: its hands follow the story clock
  const clock = new THREE.Group(); clock.position.set(-2.55, 2.55, -1.71); D.add(clock); clock.userData.keep = true;
  const hands = {};
  { const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 28), plastic('#2B2F36')); rim.rotation.x = Math.PI / 2; clock.add(rim);
    const fc = new THREE.Mesh(new THREE.CircleGeometry(0.17, 28), new THREE.MeshBasicMaterial({ color: '#FBF7EE' })); fc.position.z = 0.03; clock.add(fc);
    for (let k = 0; k < 12; k++) { const tk = part(0.014, k % 3 ? 0.03 : 0.05, 0.005, '#2B2F36', { r: 0.002, shadow: false }); const a = k / 12 * Math.PI * 2; tk.position.set(Math.sin(a) * 0.14, Math.cos(a) * 0.14, 0.032); tk.rotation.z = -a; clock.add(tk); }
    const hand = (w, l, c, z) => { const m = part(w, l, 0.006, c, { r: 0.003, shadow: false }); m.geometry.translate(0, l * 0.42, 0); m.position.z = z; clock.add(m); return m; };
    hands.h = hand(0.018, 0.09, '#2B2F36', 0.036); hands.m = hand(0.012, 0.13, '#2B2F36', 0.038); hands.s = hand(0.005, 0.14, '#E24B4B', 0.04); }
  const ruleSign = wallSign([[{ text: 'RULE', color: INK }], [{ text: 'SHARING = ', color: INK }, { text: '1/2', color: BLUE }]], 0.9, 0.44); ruleSign.position.set(0.55, 2.18, -1.71); ruleSign.userData.keep = true; D.add(ruleSign);
  const LAMP = [];
  const lampLight = new THREE.PointLight('#FFC870', 0, 7, 1.3); lampLight.position.set(OD.x + 0.3, 2.08, OD.z); scene.add(lampLight);
  { const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), new THREE.MeshBasicMaterial({ color: '#FFF4D0' })); bulb.position.set(0.3, 2.17, 0); bulb.userData.keep = true; D.add(bulb); LAMP.push(bulb);
    const cord = part(0.02, 0.9, 0.02, '#3A3F48', { r: 0.005 }); cord.position.set(0.3, 3.15, 0); cord.userData.keep = true; D.add(cord); LAMP.push(cord);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.2, 20, 1, true), plastic('#F2B632', { side: THREE.DoubleSide })); shade.position.set(0.3, 2.25, 0); shade.userData.keep = true; D.add(shade); LAMP.push(shade); }
  const balloons = [];
  { const BC = ['#E24B4B', '#F2B632', '#3D7DD8', '#F07FB0', '#3FAE5A', '#9B59D0'];
    [[-3.7, 2.3, -1.25], [-3.3, 2.55, -1.35], [-3.95, 2.6, -1.15], [3.6, 2.4, -1.25], [3.95, 2.25, -1.1], [-2.25, 1.95, -6.4], [-2.45, 2.25, -6.5], [-2.0, 2.4, -6.3], [-0.35, 2.0, -6.4], [-0.15, 2.3, -6.5], [-0.5, 2.45, -6.3]].forEach(([x, y, z], i) => {
      const b = new THREE.Group(); const s = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), plastic(BC[i % 6])); s.scale.y = 1.15; s.castShadow = true; b.add(s);
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.9, 0.01), plastic('#F4F1E6')); st.position.y = -0.65; b.add(st);
      b.userData = { x: OD.x + x, y, z: OD.z + z, ph: i * 1.3 }; scene.add(b); balloons.push(b); }); }
  { const bn = signBoard(D, 'HAPPY BIRTHDAY!', 0.1, 3.0, -1.72, 2.5, 0.4, '#FFFFFF', '#E24B4B'); bn.userData.keep = true;
    const FL = ['#F2B632', '#3D7DD8', '#3FAE5A', '#F07FB0', '#9B59D0'];
    for (let k = 0; k < 22; k++) { const x = -4.2 + k * 0.4, y = 3.38 - 0.22 * Math.sin(Math.PI * ((k % 11) / 10)); const f = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.26, 3), plastic(FL[k % 5])); f.rotation.set(Math.PI, 0, 0); f.position.set(x, y, -1.7); D.add(f); } }
  bake(D);
  traffic(D, -12.0, -110, 40, 9, { cars: 5, bikes: 3, walkers: [[-16.4, 5]], only: -1 });
  birdFlock(D, -20, 18, -35, 6, 7); clouds(D, 10, 8, 42, -95, 260);
  kite(D, -26, 18, -30, '#F2B632', 4); kite(D, 8, 21, -42, '#E24B4B', 5);

  // people in the house
  const mom = blockFigure({ shirt: '#F0A23B', pants: '#6A3E2A', hair: 'kerudung', hairColor: '#3FA7A0', skin: '#E2B596' }); scene.add(mom);
  const raka = blockFigure({ shirt: '#E24B4B', pants: '#2C3E66', hair: 'short', hat: 'cap', capColor: '#F2B632', skin: '#C98E6B' });
  const friends = [raka, ...Array.from({ length: 9 }, (_, i) => npc(i + 2))]; friends.forEach(f => scene.add(f));
  const plates = friends.map(mkPlate);
  const prt = blockFigure({ shirt: '#F4F1E6', pants: '#3A3A3A', hair: 'short', hairColor: '#8E8E8E', hat: 'peci', skin: '#C98E6B' }); scene.add(prt);
  const QF = Q.map((p, i) => { const f = npc(40 + i, i === KID ? { scale: 0.72, hair: 'short', hat: 'cap', capColor: '#F2B632' } : {}); f.position.set(OD.x + p.x, 0, OD.z + p.z); f.rotation.y = p.ry; scene.add(f); return f; });
  const ff = npc(88, { hat: 'cap', capColor: '#9B59D0' }); scene.add(ff); const ffPlate = mkPlate();          // the final friend
  const f21 = npc(77, { hat: 'cap', capColor: '#3FA34D' }); scene.add(f21); const plate21 = mkPlate();       // …and one more
  const cards = ['#F07FB0', '#3D7DD8', '#F2B632', '#3FAE5A', '#FFFFFF'].map(c => { const m = part(0.11, 0.16, 0.006, c, { r: 0.004 }); scene.add(m); return m; });
  const dice = new THREE.Group(); scene.add(dice);
  { const s = 0.028; put(dice, part(s, s, s, '#FFFFFF', { r: 0.004 }), 0, 0, 0); const pip = (x, y, z) => { const p = new THREE.Mesh(new THREE.SphereGeometry(0.0028, 8, 6), new THREE.MeshBasicMaterial({ color: '#1F2630' })); p.position.set(x, y, z); dice.add(p); };
    pip(0, s / 2, 0); pip(-0.007, 0.007, s / 2); pip(0.007, -0.007, s / 2); pip(s / 2, 0.007, -0.007); pip(s / 2, 0, 0); pip(s / 2, -0.007, 0.007); }

  // the cake: what is left on my tray + every piece given + yellow outlines of the gaps
  const tray = part(0.64, 0.025, 0.64, '#C9CDD3', { r: 0.01 }); tray.position.set(OD.x, 0.7925, OD.z); scene.add(tray);
  { const rim = (w, d, x, z) => { const m = part(w, 0.035, d, '#B8BCC4', { r: 0.008 }); m.position.set(OD.x + x, 0.81, OD.z + z); scene.add(m); };
    rim(0.66, 0.02, 0, -0.32); rim(0.66, 0.02, 0, 0.32); rim(0.02, 0.66, -0.32, 0); rim(0.02, 0.66, 0.32, 0); }
  const sideM = plastic('#FFFFFF', { map: lapisSide() }), topM = plastic('#5A2C14'), cakeMats = [sideM, sideM, topM, topM, sideM, sideM];
  const rest = new THREE.Mesh(new THREE.BoxGeometry(1, CAKE.h, 1), cakeMats); rest.castShadow = true; scene.add(rest);
  const NP = T_CUT.length;
  const pieces = REG.slice(0, NP).map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, CAKE.h, 1), cakeMats); m.castShadow = true; scene.add(m); return m; });
  const lineM = new THREE.MeshBasicMaterial({ color: Y });
  const outline = (r, ox) => { const g = new THREE.Group(), th = 0.006, w = r.x1 - r.x0, d = r.z1 - r.z0;
    for (const [x, z, ww, dd] of [[(r.x0 + r.x1) / 2, r.z0, w, th], [(r.x0 + r.x1) / 2, r.z1, w, th], [r.x0, (r.z0 + r.z1) / 2, th, d], [r.x1, (r.z0 + r.z1) / 2, th, d]]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(ww + th, 0.003, dd + th), lineM); m.position.set(x, 0, z); g.add(m); }
    g.position.set(OD.x + ox, CAKE.y + 0.002, OD.z); scene.add(g); world.noNormal.push(g); return g; };
  const outlines = REG.slice(0, NP).map(r => outline(r, 0));
  const glow = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#FFE27A' })); scene.add(glow);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: '#FFE27A', transparent: true, opacity: 0.55, depthWrite: false })); halo.rotation.x = -Math.PI / 2; scene.add(halo); world.noNormal.push(halo);
  const gapRing = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 40), new THREE.MeshBasicMaterial({ color: Y, transparent: true, opacity: 0.9, depthWrite: false })); gapRing.rotation.x = -Math.PI / 2; scene.add(gapRing); world.noNormal.push(gapRing);
  const half14 = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#FFE27A' })); scene.add(half14);   // the crumb's last half
  const knife = new THREE.Group(); scene.add(knife);
  const rtKnife = new THREE.Group(); scene.add(rtKnife);
  for (const k of [knife, rtKnife]) { const bl = part(0.008, 0.1, 0.34, '#E2E6EC', { r: 0.003 }); bl.position.y = 0.05; k.add(bl); const hd = part(0.03, 0.05, 0.14, '#2B2B30', { r: 0.01 }); hd.position.set(0, 0.07, 0.24); k.add(hd); }
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.015, 20), plateM); saucer.position.set(OD.x + BOARD_X, 0.82, OD.z - 0.17); scene.add(saucer);
  // labels in the house
  const cake1 = L([[{ text: '1 cake', color: INK }]], { w: 0.7, h: 0.3 });
  const FR = ['1/2', '1/4', '1/8', '1/16', '1/32', '1/64', '1/128', '1/256', '1/512', '1/1,024'];
  const frLab = FR.map(s => L([[{ text: s, color: Y }]], { w: s.length > 5 ? 0.5 : 0.38, h: 0.21 }));
  const restHalf = L([[{ text: '1/2', color: Y }]], { w: 0.26, h: 0.15 });
  const stays = L([[{ text: 'stays', color: Y }]], { w: 0.09, h: 0.04 });
  const EQ = [['1/2'], ['1/2 + 1/4'], ['1/2 + 1/4 + 1/8'], ['1/2 + 1/4 + 1/8', '+ …']];
  const eqL = EQ.map((ls, i) => L(ls.map(s => [{ text: s, color: Y }]), { w: [0.3, 0.48, 0.64, 0.64][i], h: ls.length > 1 ? 0.27 : 0.14 }));
  const gapLab = L([[{ text: 'missing', color: INK }], [{ text: '1/8,192', color: Y }]], { w: 0.1, h: 0.06 });
  const eqF = L([[{ text: '1/2 + 1/4 + 1/8 + …', color: Y }], [{ text: '= 1', color: INK }]], { w: 1.5, h: 0.64 });
  const ffLab = L([[{ text: '1/16,384', color: Y }]], { w: 0.5, h: 0.21 });
  const C0 = { x0: -CAKE.s / 2, x1: CAKE.s / 2, z0: -CAKE.s / 2, z1: CAKE.s / 2 };

  const SHOT_LT = SH.map(s => Math.hypot(s.a[0][0] - s.a[1][0], s.a[0][2] - s.a[1][2]));
  const cap = document.getElementById('cap'), black = document.getElementById('black');
  window.__CHUNKS = CHUNKS; window.__WORDS = WORDS;          // for scripts/captions.mjs (word width check + SRT)
  const nCut = t => { let n = 0; for (const tc of T_CUT) if (t >= tc) n++; return n; };
  const crumbSide = n => 0.022 * Math.pow(Math.SQRT1_2, Math.max(0, n - 10));
  const c0 = new THREE.Vector3(), tmp = new THREE.Vector3();
  // where friend i stands and how
  const friendAt = (i, t) => {
    if (t >= T_GATHER) { const s = RSPOT[i]; return { x: s[0], z: s[1], ry: s[2], walk: null }; }
    if (i === 0) {                                     // Raka: in through the door, his turn at the table, then aside
      if (t < T_RAKA + 1.3) { const u = ramp(t, T_RAKA, T_RAKA + 1.3), a = u < 0.6 ? u / 0.6 : 1, b = u < 0.6 ? 0 : (u - 0.6) / 0.4;
        return { x: lerp(-1.3, SPOT.x, b), z: lerp(-2.4, -0.8, a) + (0.02 + 0.8) * b, ry: b > 0 ? Math.PI / 2 : 0, walk: [{ t0: T_RAKA, t1: T_RAKA + 1.3 }] }; }
      const tg = T_CUT[1] - 0.45;
      if (t < tg) return { x: SPOT.x, z: SPOT.z, ry: Math.PI / 2, walk: null };
      const u = ease.inOut(ramp(t, tg, tg + 0.6));
      return { x: lerp(SPOT.x, RAKA2.x, u), z: lerp(SPOT.z, RAKA2.z, u), ry: lerp(Math.PI / 2, 2.22, u), walk: [{ t0: tg, t1: tg + 0.6 }] };
    }
    return { x: SPOT.x, z: SPOT.z, ry: Math.PI / 2, walk: null };
  };
  const friendOn = (i, t) => {
    if (t >= T_GATHER) return true;
    if (i === 0) return t >= T_RAKA;
    const t0 = T_CUT[i] - 0.45, t1 = i < 9 ? T_CUT[i + 1] - 0.45 : SH.find(s => s.desc.startsWith('Raka looks')).t;
    return t >= t0 && t < t1;
  };

  function renderAt(t) {
    t = Math.max(0, Math.min(DURATION - 1e-4, t));
    const S = shotAt(t), kind = S.kind, inHouse = kind === 'D' || kind === 'X', top = isTop(t);
    setMood(world, S.mood);
    const flick = S.mood === 'crisis' ? 0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 7.3) : 1;
    lampLight.intensity = kind === 'D' ? (LAMP_ON[S.mood] ?? 0) * flick : 0;
    if (S.aerial) { scene.fog.near = 110; scene.fog.far = 420; }
    T.visible = kind === 'T'; D.visible = inHouse;
    for (const l of LIFE) l.f(t);
    const m = S.mood;
    scene.background = m === 'afternoon' || m === 'party' ? warmSky : m === 'roomDusk' ? duskSky : m === 'roomNight' ? nightSky : m === 'crisis' || m === 'crisisOut' ? crisisSky : m === 'roomLate' ? lateSky : sky;
    { const gm = plastic(GLASS), lit = m === 'roomNight' || m === 'crisis' || m === 'crisisOut' || m === 'roomLate';
      gm.emissive.set(lit ? '#FFC870' : m === 'roomDusk' ? '#F5B26A' : '#000000'); gm.emissiveIntensity = lit ? 0.9 : m === 'roomDusk' ? 0.3 : 0; }
    const outdoor = kind === 'T' || kind === 'X', big = S.aerial ? 48 : outdoor ? 20 : 6; if (sc.right !== big) { sc.left = sc.bottom = -big; sc.right = sc.top = big; sc.far = outdoor ? 160 : 30; sc.updateProjectionMatrix(); }
    camera.up.set(0, top ? 0 : 1, top ? -1 : 0);
    setCamera(world, t, CAM, { sway: top ? 0 : 0.012 });
    if (outdoor) { const k = world.keyDir; world.sun.position.set(world.sun.target.position.x + k[0] * 6, k[1] * 6, world.sun.target.position.z + k[2] * 6); }
    for (const lb of labels) lb.visible = false;
    roof.visible = !!S.roof;
    { const h = clockH(t); hands.h.rotation.z = -((h % 12) / 12) * Math.PI * 2; hands.m.rotation.z = -(h % 1) * Math.PI * 2; hands.s.rotation.z = -Math.floor(t) / 60 * Math.PI * 2; }

    // ===== act 1 on the plaza =====
    const inT = kind === 'T';
    [bag, ...oranges, ...kites, ...strings, ...bowls, ...balls].forEach(o => (o.visible = inT));
    PAIRS.forEach(p => (p.a.visible = p.b.visible = inT));
    if (inT) {
      host.visible = true; host.position.set(0, 0.1, 0); host.rotation.y = 0;
      poseBlock(host, t, [{ t: 0, pose: 'idle' }, { t: SW(1, 6), pose: 'point' }, { t: SE(1), pose: 'idle' }, { t: SW(2, 0) - 0.1, pose: 'point' }, { t: SE(2) + 0.2, pose: 'idle' }],
        { look: [{ t: 0, v: [0, 0] }, { t: SW(1, 6), v: [0.25, -0.45] }, { t: SE(1) - 0.2, v: [0, 0] }], nod: [{ t0: SW(2, 0), t1: SW(2, 0) + 0.4 }, { t0: SW(2, 2), t1: SW(2, 2) + 0.4 }] });
      setFace(host, exprAt([{ t: 0, e: 'smile' }, { t: SW(2, 0) - 0.1, e: 'neutral' }, { t: SE(2) + 0.3, e: 'smile' }], t), t, 2);
      signRule.position.set(0, 2.72, -0.25); showLabel(signRule, camera, t, -1, 1e9);
      // Mrs. Sari
      poseBlock(sari, t, [{ t: 0, pose: 'idle' }, { t: T_GIVE_ORANGE - 0.4, pose: 'give' }, { t: T_GIVE_ORANGE + 0.9, pose: 'hip' }]); poseBlock(nbr, t, [{ t: 0, pose: 'hold' }], { look: [{ t: 0, v: [0, 0.3] }] });
      setFace(sari, t < T_GIVE_ORANGE ? 'smile' : 'smile', t, 31); setFace(nbr, t < T_GIVE_ORANGE + 0.2 ? 'neutral' : 'smile', t, 32);
      // Grandpa and the kites
      poseBlock(gpa, t, [{ t: 0, pose: 'cheer' }, { t: T_GIVE_KITE - 0.3, pose: 'give' }, { t: T_GIVE_KITE + 0.8, pose: 'wave' }], { look: [{ t: 0, v: [0, -0.4] }, { t: T_GIVE_KITE - 0.3, v: [0.4, 0.1] }] });
      poseBlock(gson, t, [{ t: 0, pose: 'idle' }, { t: T_GIVE_KITE - 0.1, pose: 'takeL' }, { t: T_GIVE_KITE + 0.6, pose: 'cheer' }], { look: [{ t: 0, v: [-0.3, -0.2] }, { t: T_GIVE_KITE + 0.6, v: [0, -0.5] }] });
      setFace(gpa, 'smile', t, 41); setFace(gson, exprAt([{ t: 0, e: 'neutral' }, { t: T_GIVE_KITE - 0.1, e: 'surprise' }, { t: T_GIVE_KITE + 0.5, e: 'smile' }], t), t, 42);
      // the meatball seller
      poseBlock(seller, t, [{ t: 0, pose: 'hold' }], { look: [{ t: 0, v: [0, 0.25] }] }); poseBlock(mfr, t, [{ t: 0, pose: 'hold' }], { look: [{ t: 0, v: [0, 0.25] }] });
      setFace(seller, 'smile', t, 51); setFace(mfr, t < T_GIVE_BALLS + 0.3 ? 'neutral' : 'smile', t, 52);
      PAIRS.forEach(p => {
        poseBlock(p.giver, t, [{ t: 0, pose: 'give' }, { t: p.tEx + 0.7, pose: 'idle' }]); poseBlock(p.taker, t, [{ t: 0, pose: 'idle' }, { t: p.tEx - 0.3, pose: 'takeL' }]);
        setFace(p.giver, t < p.tEx ? 'neutral' : 'smile', t, p.seed); setFace(p.taker, t < p.tEx + 0.2 ? 'neutral' : 'smile', t, p.seed + 50);
      });
      scene.updateMatrixWorld();
      // oranges: two rows of five on the stall; five hop into the bag
      const bp = between(nbr, tmp).clone(); bag.position.set(bp.x + 0.05, bp.y + 0.06, bp.z); bag.rotation.y = nbr.rotation.y;
      oranges.forEach((o, i) => {
        const x0 = SARI.x - 0.5 + (i % 5) * 0.11 + (i >= 5 ? 0.05 : 0), z0 = SARI.z + (i >= 5 ? 0.1 : -0.05), give = i >= 5;
        const u = give ? ease.inOut(ramp(t, T_GIVE_ORANGE + (i - 5) * 0.07, T_GIVE_ORANGE + 0.45 + (i - 5) * 0.07)) : 0;
        const tx = bag.position.x - 0.06 + (i - 5) * 0.03, ty = bag.position.y + 0.11 + (i % 2) * 0.03, tz = bag.position.z + ((i % 2) - 0.5) * 0.04;
        o.position.set(lerp(x0, tx, u), lerp(0.94 + 0.1, ty, u) + 0.25 * Math.sin(Math.PI * u), lerp(z0, tz, u));
      });
      above(sari10, sari); showLabel(sari10, camera, t, SW(3, 3), T_GIVE_ORANGE + 0.1);
      above(sari5, sari); showLabel(sari5, camera, t, T_GIVE_ORANGE + 0.2, SE(3) + 0.3);
      above(nbr5, nbr); showLabel(nbr5, camera, t, T_GIVE_ORANGE + 0.5, SE(3) + 0.3);
      // kites: both strings in Grandpa's hands, then one goes to the grandson
      const gh = handPos(gpa, 'R', hp).clone(), gl = handPos(gpa, 'L', h2).clone(), sh = handPos(gson, 'L', tmp).clone();
      kites.forEach((k, i) => {
        const u = i === 1 ? ease.inOut(ramp(t, T_GIVE_KITE, T_GIVE_KITE + 0.5)) : 0;
        const kx = KITE.x - 0.9 + i * 1.6 + u * 0.6 + Math.sin(t * 0.8 + i * 2) * 0.35, ky = 4.3 + i * 0.5 + Math.sin(t * 1.1 + i) * 0.25, kz = KITE.z - 1.6 - i * 0.4;
        k.position.set(kx, ky, kz); k.rotation.z = Math.sin(t * 1.3 + i * 3) * 0.2;
        k.userData.tail.forEach((s, j) => s.position.set(Math.sin(t * 3 + j * 0.8 + i) * 0.1 * (j + 1) * 0.4, -0.55 - j * 0.22, 0));
        const hand = i === 0 ? gh : u < 0.5 ? gl : sh;
        strings[i].userData.set(hand, tmp.set(kx, ky - 0.3, kz));
      });
      above(gp2, gpa); showLabel(gp2, camera, t, SW(4, 2), T_GIVE_KITE + 0.1);
      above(gp1, gpa); showLabel(gp1, camera, t, T_GIVE_KITE + 0.3, SE(4) + 0.3);
      above(gs1, gson, 0.28); showLabel(gs1, camera, t, T_GIVE_KITE + 0.5, SE(4) + 0.3);
      // meatballs: six in the seller's bowl, three hop across
      const sb = between(seller, tmp).clone(), fb = between(mfr, h2).clone();
      bowls[0].position.set(sb.x, sb.y + 0.06, sb.z); bowls[1].position.set(fb.x, fb.y + 0.06, fb.z);
      balls.forEach((b, i) => {
        const a = i * 2.1, give = i >= 3, u = give ? ease.inOut(ramp(t, T_GIVE_BALLS + (i - 3) * 0.08, T_GIVE_BALLS + 0.45 + (i - 3) * 0.08)) : 0;
        const p0 = bowls[0].position, p1 = bowls[1].position, r0 = 0.04;
        b.position.set(lerp(p0.x + Math.cos(a) * r0, p1.x + Math.cos(a) * r0, u), lerp(p0.y + 0.05, p1.y + 0.05, u) + 0.2 * Math.sin(Math.PI * u), lerp(p0.z + Math.sin(a) * r0, p1.z + Math.sin(a) * r0, u));
      });
      above(bowl1, seller); showLabel(bowl1, camera, t, SW(5, 4), T_GIVE_BALLS + 0.1);
      above(sellHalf, seller); showLabel(sellHalf, camera, t, T_GIVE_BALLS + 0.3, SE(6));
      above(mfrHalf, mfr); showLabel(mfrHalf, camera, t, T_GIVE_BALLS + 0.5, SE(6));
      PAIRS.forEach(p => {
        const ha = handPos(p.giver, 'R', hp), hb = handPos(p.taker, 'L', h2), u = ease.inOut(ramp(t, p.tEx, p.tEx + 0.5)), split = 0.03 * ramp(t, p.tEx - 0.1, p.tEx);
        const mx = (ha.x + hb.x) / 2, my = Math.max(ha.y, hb.y) + 0.05, mz = (ha.z + hb.z) / 2;
        const ax = lerp(ha.x, mx, 0.7), az = lerp(ha.z, mz, 0.7), after = t > p.tEx + 0.6;
        p.a.position.set(ax - 0.1 - split, my, az); if (after) p.a.position.set(ha.x, ha.y + 0.06, ha.z);
        p.b.position.set(lerp(ax + 0.1 + split, hb.x, u), lerp(my, hb.y + 0.06, u) + 0.08 * Math.sin(Math.PI * u), lerp(az, hb.z, u));
        above(p.lab, p.taker, 0.5); showLabel(p.lab, camera, t, SW(6, 0), SE(6) + 0.2);
      });
      if (S.aerial) [sari5, nbr5, gp1, gs1, sellHalf, mfrHalf].forEach(lb => (lb.visible = false));
    }

    // ===== the house =====
    const houseThings = [rest, tray, knife, rtKnife, glow, halo, gapRing, half14, saucer, mom, prt, ff, ffPlate, f21, plate21, dice, ...cards, ...pieces, ...outlines, ...friends, ...plates, ...balloons];
    houseThings.forEach(o => (o.visible = inHouse));
    if (inHouse) {
      const n = nCut(t);
      balloons.forEach(b => { const u = b.userData; b.position.set(u.x + 0.04 * Math.sin(t * 0.9 + u.ph), u.y + 0.06 * Math.sin(t * 1.4 + u.ph), u.z); b.rotation.z = 0.08 * Math.sin(t * 1.1 + u.ph); });
      // the door: open for Raka, shut after the final friend, rattles at the knock, opens again
      const knock = T_KNOCK.reduce((a, k) => a + Math.max(0, 1 - Math.abs(t - k) / 0.12), 0);
      door.rotation.y = t < T_DOOR_SHUT ? -1.75 * ease.out(ramp(t, T_RAKA - 0.2, T_RAKA + 0.2)) * (1 - ease.inOut(ramp(t, T_DOOR_SHUT - 0.6, T_DOOR_SHUT)))
        : -0.03 * knock - 1.75 * ease.out(ramp(t, T_DOOR2, T_DOOR2 + 0.5));
      // the queue: from Raka's arrival to the end of the crisis
      const qn = t < T_RAKA ? 0 : t < ACTS[1][1] ? Math.min(Q.length, 18 + Math.floor((t - T_RAKA) * 1.6)) : t < SH.find(s => s.desc.startsWith('The final friend')).t ? Q.length : 0;
      QF.forEach((f, i) => (f.visible = i < qn));
      QF.forEach((f, i) => {
        if (!f.visible) return;
        const crisis = t >= ACTS[4][0];
        poseBlock(f, t, [{ t: 0, pose: 'idle' }, ...(i === 0 && crisis ? [{ t: T_POINT - 0.2, pose: 'point' }] : []), ...(crisis && ANGRY.includes(i) ? [{ t: T_COMPLAIN, pose: 'hip' }] : [])],
          { look: [{ t: 0, v: [0, 0] }], nod: crisis && i % 3 === 1 ? [{ t0: T_COMPLAIN + i * 0.03, t1: T_COMPLAIN + 0.5 + i * 0.03 }] : [] });
        if (i === KID) f.userData.body.position.y = crisis ? 0 : 0.04 * Math.abs(Math.sin(t * 6));
        const e = t < ACTS[2][0] ? (i % 4 === 3 ? 'neutral' : 'smile') : t < ACTS[4][0] ? (i % 3 === 0 ? 'neutral' : 'smile') : (i === 0 || ANGRY.includes(i) ? 'skeptic' : i % 2 ? 'worried' : 'sad');
        setFace(f, e, t, 60 + i);
      });
      // me, behind the table
      host.visible = !top; host.position.set(OD.x, 0, OD.z - 0.62); host.rotation.y = 0;
      const cutPose = [];
      for (let k = 0; k < 10;) { let j = k; while (j < 9 && T_CUT[j + 1] - 0.5 <= T_CUT[j] + 0.35) j++; cutPose.push({ t: T_CUT[k] - 0.5, pose: 'cut' }, { t: T_CUT[j] + 0.25, pose: 'idle' }); k = j + 1; }
      poseBlock(host, t, [{ t: 0, pose: 'idle' }, { t: SW(9, 0) - 0.3, pose: 'hold' }, { t: SE(9) + 0.3, pose: 'idle' }, ...cutPose, { t: SW(33, 0), pose: 'think' }, { t: SW(37, 0), pose: 'idle' }, { t: SW(40, 3), pose: 'cheer' }, { t: SE(41), pose: 'idle' },
        { t: SW(48, 0), pose: 'cut' }, { t: SW(51, 0), pose: 'idle' }, { t: SW(56, 0) - 0.2, pose: 'cut' }, { t: SW(57, 0), pose: 'idle' }, { t: SW(58, 1), pose: 'shrug' }, { t: SE(58), pose: 'idle' }, { t: SW(62, 0) - 0.3, pose: 'cut' }],
        { look: [{ t: 0, v: [0, 0.05] }, { t: T_RAKA, v: [0.55, -0.05] }, { t: T_CUT[0] - 0.6, v: [0, 0.35] }, { t: SW(18, 0), v: [0.6, 0.05] }, { t: SW(20, 1), v: [0, 0.5] }, { t: SE(21), v: [0, 0.3] },
          { t: SW(33, 0), v: [0, -0.05] }, { t: SW(34, 0), v: [0, 0.35] }, { t: SW(37, 0), v: [0, 0.02] }, { t: SW(47, 0), v: [0, 0.45] }, { t: SW(50, 0), v: [0.6, 0] }, { t: SW(51, 0), v: [0, 0] },
          { t: SW(56, 0), v: [0, 0.55] }, { t: SW(58, 0), v: [0, -0.05] }, { t: T_KNOCK[0], v: [0.6, 0] }, { t: SW(62, 0), v: [0.15, 0.05] }] });
      setFace(host, exprAt([{ t: 0, e: 'smile' }, { t: T_CUT[0] - 0.6, e: 'neutral' }, { t: SW(15, 0), e: 'skeptic' }, { t: SW(19, 0), e: 'surprise' }, { t: SW(20, 0), e: 'worried' }, { t: SW(22, 0), e: 'flat' },
        { t: SW(27, 0), e: 'surprise' }, { t: SW(31, 0), e: 'surprise' }, { t: SW(33, 0), e: 'skeptic' }, { t: SW(33, 2), e: 'surprise' }, { t: SW(37, 0), e: 'smile' }, { t: SW(42, 0), e: 'neutral' }, { t: SW(44, 0), e: 'smile' },
        { t: SW(45, 0), e: 'worried' }, { t: SW(51, 0), e: 'flat' }, { t: SW(54, 0), e: 'worried' }, { t: SW(58, 0), e: 'smile' }, { t: T_KNOCK[0], e: 'surprise' }, { t: SW(62, 0), e: 'worried' }], t), t, 2);
      // Mom: act 1 only
      mom.visible = t < ACTS[0][1] && !top; mom.position.set(OD.x + 0.75, 0, OD.z - 0.62); mom.rotation.y = -0.35;
      poseBlock(mom, t, [{ t: 0, pose: 'hold' }, { t: T_CAKE - 0.1, pose: 'give' }, { t: T_CAKE + 0.7, pose: 'idle' }], { look: [{ t: 0, v: [0, 0.3] }, { t: T_CAKE + 0.7, v: [-0.4, 0] }] });
      setFace(mom, 'smile', t, 7);
      // friends
      friends.forEach((f, i) => {
        f.visible = friendOn(i, t) && !top; plates[i].visible = f.visible;
        if (!f.visible) return;
        const at = friendAt(i, t); f.position.set(OD.x + at.x, 0, OD.z + at.z); f.rotation.y = at.ry;
        const gather = t >= T_GATHER, crisis = t >= ACTS[4][0];
        const poses = [{ t: 0, pose: 'hold' }];
        if (i === 0 && t < T_RAKA + 1.5) poses.push({ t: T_RAKA, pose: 'wave' }, { t: T_RAKA + 1.2, pose: 'hold' });
        if (gather) poses.push({ t: SW(27, 0) - 0.2, pose: i % 2 ? 'shrug' : 'hold' }, { t: SW(28, 0), pose: 'hold' }, { t: T_BACK, pose: 'hold' }, { t: TR[i] + 0.1, pose: 'idle' }, { t: SW(40, 3) + i * 0.04, pose: 'cheer' }, { t: SE(41) + i * 0.05, pose: 'hold' });
        if (crisis) poses.push({ t: ACTS[4][0], pose: 'hold' }, { t: T_KNOCK[0] + 0.1, pose: 'idle' });
        const look = [{ t: 0, v: [0, 0.3] }];
        if (i === 0) look.push({ t: SW(18, 0), v: [0, 0.45] }, { t: SW(18, 2), v: [0.6, 0.0] }, { t: SE(19) + 0.3, v: [0, 0.3] });
        if (gather) look.push({ t: SW(38, 0), v: [0.5, 0.05] }, { t: T_BACK + 0.5, v: [0, 0.3] }, { t: T_KNOCK[0] + i * 0.05, v: [i < 4 || i === 9 ? -0.6 : 0.6, 0] });
        poseBlock(f, t, poses, { look, walk: at.walk || [], wave: i === 0 && t > T_RAKA && t < T_RAKA + 1.2, nod: i === 0 ? [{ t0: SW(19, 0), t1: SW(19, 0) + 0.5 }] : [] });
        const e = !gather ? (i === 0 ? exprAt([{ t: 0, e: 'smile' }, { t: SW(18, 0), e: 'neutral' }, { t: SW(19, 0), e: 'skeptic' }, { t: SE(19) + 0.5, e: 'neutral' }], t) : t < T_CUT[i] + 0.3 ? 'surprise' : 'smile')
          : exprAt([{ t: 0, e: 'neutral' }, { t: SW(27, 0) - 0.1, e: 'surprise' }, { t: SW(28, 0), e: 'neutral' }, { t: SW(31, 0), e: 'surprise' }, { t: SW(33, 0), e: 'neutral' }, { t: SW(40, 3), e: 'smile' }, { t: ACTS[4][0], e: 'worried' }, { t: SW(57, 0), e: 'smile' }, { t: T_KNOCK[0], e: 'surprise' }], t);
        setFace(f, e, t, 20 + i);
      });
      // The mayor: in through the door with a small knife at dusk, then at the table to the end
      const rtOn = t >= T_RT && !top; prt.visible = rtOn;
      if (rtOn) {
        const w0 = T_RT, w1 = T_RT + 2.6, u = ramp(t, w0, w1);
        const path = [[-1.3, -2.4], [-1.3, -1.25], [PRT.x, -1.25], [PRT.x, PRT.z]], seg = [0, 0.3, 0.85, 1];
        let x = path[3][0], z = path[3][1], ry = -0.55;
        for (let s = 0; s < 3; s++) if (u < seg[s + 1]) { const v2 = (u - seg[s]) / (seg[s + 1] - seg[s]); x = lerp(path[s][0], path[s + 1][0], v2); z = lerp(path[s][1], path[s + 1][1], v2); ry = s === 1 ? Math.PI / 2 : 0; break; }
        if (u >= 1) ry = -0.55;
        prt.position.set(OD.x + x, 0, OD.z + z); prt.rotation.y = ry;
        const rtCut = [10, 11, 12].flatMap(k => [{ t: T_CUT[k] - 0.5, pose: 'cut' }, { t: T_CUT[k] + 0.3, pose: 'calc' }]);
        poseBlock(prt, t, [{ t: 0, pose: 'calc' }, { t: SW(25, 1), pose: 'cut' }, ...rtCut, { t: SW(32, 0), pose: 'think' }, { t: SE(32) + 0.2, pose: 'calc' }, { t: SW(38, 0), pose: 'wave' }, { t: SE(38), pose: 'calc' }, { t: SW(40, 3), pose: 'cheer' }, { t: SE(41), pose: 'calc' }],
          { walk: [{ t0: w0, t1: w1 }], wave: t > SW(38, 0) && t < SE(38), look: [{ t: 0, v: [0, 0.1] }, { t: w1, v: [0, 0.4] }, { t: SW(38, 0), v: [-0.5, 0] }, { t: SE(38), v: [0.2, 0.35] }, { t: T_KNOCK[0], v: [-0.6, 0] }] });
        setFace(prt, exprAt([{ t: 0, e: 'neutral' }, { t: SW(26, 0), e: 'skeptic' }, { t: SW(27, 0), e: 'surprise' }, { t: SW(29, 0), e: 'skeptic' }, { t: SW(31, 0), e: 'worried' }, { t: SW(37, 0), e: 'smile' }, { t: ACTS[4][0], e: 'worried' }, { t: T_KNOCK[0], e: 'surprise' }], t), t, 77);
      }
      // the final friend: takes the last half, then leaves before the door shuts
      const tFF = SH.find(s => s.desc.startsWith('The final friend')).t, tFFout = SH.find(s => s.desc.startsWith('I breathe out')).t + 0.4;
      ff.visible = t >= tFF - 0.2 && t < tFFout && !top; ffPlate.visible = ff.visible;
      if (ff.visible) { ff.position.set(OD.x + FF.x, 0, OD.z + FF.z); ff.rotation.y = Math.PI; poseBlock(ff, t, [{ t: 0, pose: 'hold' }], { look: [{ t: 0, v: [0, 0.3] }] }); setFace(ff, t < T_GIVE14 + 0.3 ? 'neutral' : 'smile', t, 88); }
      // one more friend at the door
      f21.visible = plate21.visible = t >= T_DOOR2 && !top;
      if (f21.visible) {
        f21.position.set(OD.x - 1.3, 0, OD.z - 2.5 + 1.0 * ease.out(ramp(t, T_F21, T_F21 + 1.0))); f21.rotation.y = 0;
        poseBlock(f21, t, [{ t: 0, pose: 'hold' }, { t: T_F21 + 1.0, pose: 'give' }], { walk: [{ t0: T_F21, t1: T_F21 + 1.0 }], look: [{ t: 0, v: [0, 0.05] }] });
        setFace(f21, 'smile', t, 81);
      }
      // invitations in my hands (act 1)
      scene.updateMatrixWorld();
      cards.forEach((c, i) => { c.visible = t >= SW(9, 0) - 0.3 && t < SE(9) + 0.3 && !top;
        if (c.visible) { const p = between(host, tmp); c.position.set(p.x - 0.12 + i * 0.06, p.y + 0.1 + Math.sin(i / 4 * Math.PI) * 0.03, p.z + 0.06); c.rotation.set(-0.2, 0, 0.5 - i * 0.25); } });
      friends.forEach((f, i) => { if (!f.visible) return; const p = between(f, tmp); plates[i].position.set(p.x + 0.04 * Math.sin(f.rotation.y), p.y + 0.05, p.z + 0.04 * Math.cos(f.rotation.y)); });
      if (ff.visible) { const p = between(ff, tmp); ffPlate.position.set(p.x, p.y + 0.05, p.z - 0.04); }
      if (f21.visible) { const p = between(f21, tmp); plate21.position.set(p.x, p.y + 0.04, p.z + 0.08); }
      // what is left on my tray
      const cakeOn = t >= T_CAKE - 0.05;
      rest.visible = cakeOn;
      { const R = n ? REG[n - 1].rest : C0, rw = Math.max(R.x1 - R.x0, 0.016), rd = Math.max(R.z1 - R.z0, 0.016), s = t < T_CAKE + 0.6 ? spring(t - T_CAKE, 0.5, 14) : 1;
        rest.scale.set(rw * s, Math.max(s, 1e-3), rd * s); rest.position.set(OD.x + R.x1 - rw / 2, CAKE.y + CAKE.h / 2 * s, OD.z + R.z1 - rd / 2); }
      const lit = n >= 10;
      glow.visible = halo.visible = lit;
      if (lit) {
        rest.visible = false;
        const gs = crumbSide(n), pulse = top ? 1 + 0.12 * Math.sin(t * 6) : 1;
        glow.scale.set(gs, gs, gs); glow.position.set(OD.x + CAKE.s / 2 - gs / 2 - 0.002, CAKE.y + gs / 2, OD.z + CAKE.s / 2 - gs / 2 - 0.002);
        halo.scale.setScalar(Math.max(0.03, gs * 2.4) * pulse); halo.position.set(glow.position.x, CAKE.y + 0.004, glow.position.z);
      }
      // the 14th cut: half the crumb slides aside, then flies to the final friend
      half14.visible = t >= T_CUT[13] && t < T_GIVE14 + 0.6;
      if (half14.visible) { const gs = crumbSide(14), u = ease.inOut(ramp(t, T_GIVE14, T_GIVE14 + 0.55)), sep = 0.012 * ease.out(ramp(t, T_CUT[13], T_CUT[13] + 0.3));
        const a = tmp.set(glow.position.x - gs - sep, glow.position.y, glow.position.z), b = ffPlate.position;
        half14.scale.set(gs, gs, gs); half14.position.set(lerp(a.x, b.x, u), lerp(a.y, b.y + 0.02, u) + 0.2 * Math.sin(Math.PI * u), lerp(a.z, b.z, u)); }
      // the pieces
      const back = t >= TR[0] && t < T_RET;
      pieces.forEach((p, k) => {
        const r = REG[k], tc = T_CUT[k], w = Math.max(r.x1 - r.x0, 0.006), d = Math.max(r.z1 - r.z0, 0.006);
        p.scale.set(w, 1, d); p.rotation.set(0, 0, 0);
        c0.set(OD.x + (r.x0 + r.x1) / 2, CAKE.y + CAKE.h / 2, OD.z + (r.z0 + r.z1) / 2);
        const home = tmp.set(c0.x + BOARD_X, c0.y, c0.z);
        const onFriend = k < 10, holder = onFriend ? plates[k] : saucer, held = onFriend ? friends[k].visible : true;
        const hp0 = holder.position, restOn = new THREE.Vector3(hp0.x + (onFriend ? 0 : (k - 11) * 0.03), hp0.y + 0.01 + CAKE.h / 2, hp0.z);
        if (t < tc - 0.05) { p.visible = false; return; }
        if (k === 13) { p.visible = false; return; }                 // drawn as half14
        if (back) {                                                   // act 4: every piece flies to the board
          const tr = TR[k];
          if (t >= tr + 0.5) { p.visible = true; p.position.copy(home); return; }
          if (t < tr) { p.visible = held; p.position.copy(restOn); return; }
          const u = ease.inOut(ramp(t, tr, tr + 0.5)); p.visible = true;
          p.position.set(lerp(restOn.x, home.x, u), lerp(restOn.y, home.y, u) + 0.25 * Math.sin(Math.PI * u), lerp(restOn.z, home.z, u)); return;
        }
        if (top && t < T_GATHER) { p.visible = false; return; }
        const u = ease.inOut(ramp(t, tc + 0.08, tc + 0.55));
        if (t < tc + 0.55) { p.visible = true; p.position.set(lerp(c0.x, restOn.x, u), lerp(c0.y, restOn.y, u) + 0.18 * Math.sin(Math.PI * u), lerp(c0.z, restOn.z, u));
          if (k === 9) { const cs = 0.0316, mx = lerp(w, cs, u), my = lerp(1, cs / CAKE.h, u), mz = lerp(d, cs, u); p.scale.set(mx, my, mz); p.position.y = lerp(c0.y, hp0.y + 0.01 + cs / 2, u) + 0.18 * Math.sin(Math.PI * u); }
          return; }
        p.visible = held; p.position.copy(restOn);
        if (k === 9) { const cs = 0.0316; p.scale.set(cs, cs / CAKE.h, cs); p.position.y = hp0.y + 0.01 + cs / 2; }
      });
      outlines.forEach((o, k) => { o.visible = t >= T_CUT[k] + 0.1 && k < 13; o.position.y = CAKE.y + 0.002; });
      // the dice next to piece 10 on its plate
      dice.visible = friends[9].visible && t >= T_CUT[9] + 0.6 && t < T_GATHER;
      if (dice.visible) { const pp = plates[9].position; dice.position.set(pp.x - 0.01, pp.y + 0.024, pp.z + 0.05); dice.rotation.y = 0.5; }
      // the hole in the rebuilt cake
      gapRing.visible = t >= TR[12] + 0.5 && t < T_RET && (top || S.size === 'insert');
      if (gapRing.visible) { gapRing.scale.setScalar(0.016 + 0.003 * Math.sin(t * 6)); gapRing.position.set(OD.x + GAP[0] - 0.002, CAKE.y + CAKE.h + 0.004, OD.z + GAP[2] - 0.004); }
      // the knife: my cuts in act 2, the mayor's in act 3, my trembling one in act 5
      knife.visible = false; rtKnife.visible = false;
      const kc = T_CUT.findIndex(tc => t >= tc - 0.4 && t < tc + 0.1);
      const placeKnife = (cx, cz, vertical, u, shake = 0) => { knife.visible = true;
        knife.position.set(OD.x + cx + shake, CAKE.y + CAKE.h + 0.12 - (CAKE.h + 0.1) * ease.inOut(Math.min(1, u * 1.4)), OD.z + cz); knife.rotation.set(0, vertical ? 0 : Math.PI / 2, 0); };
      if (kc >= 0 && kc < 10) { const r = REG[kc]; placeKnife(r.vertical ? r.x1 : (r.x0 + r.x1) / 2, r.vertical ? (r.z0 + r.z1) / 2 : r.z1, r.vertical, ramp(t, T_CUT[kc] - 0.4, T_CUT[kc])); }
      else if (kc >= 10) { const gs = crumbSide(kc), gx = CAKE.s / 2 - gs; placeKnife(gx, CAKE.s / 2 - gs / 2, true, ramp(t, T_CUT[kc] - 0.4, T_CUT[kc]), kc === 13 ? 0.002 * Math.sin(t * 60) : 0); }
      else if (t >= SW(48, 0) - 0.1 && t < SW(49, 0) - 0.1) { const gs = crumbSide(13); placeKnife(CAKE.s / 2 - gs / 2, CAKE.s / 2 - gs / 2, true, 0.15, 0.003 * Math.sin(t * 50)); }
      else if (t >= SW(56, 0) - 0.2 && t < T_CUT[13] - 0.4) { const gs = crumbSide(13); placeKnife(CAKE.s / 2 - gs / 2, CAKE.s / 2 - gs / 2, true, 0.1, 0.004 * Math.sin(t * 55)); }
      if (prt.visible && !(kc >= 10 && kc < 13) && t < SW(33, 0)) { const h = handPos(prt, 'R', hp); rtKnife.visible = true; rtKnife.position.set(h.x, h.y - 0.05, h.z); rtKnife.rotation.set(-0.6, prt.rotation.y, 0); }
      if (t >= SW(62, 0) - 0.3 && !top) { const h = handPos(host, 'R', hp); knife.visible = true; knife.position.set(h.x, h.y - 0.06, h.z + 0.05); knife.rotation.set(-0.5, 0, 0); }
      // labels: kept off faces and out of the caption band
      LAMP.forEach(o => (o.visible = !top));
      cake1.position.set(OD.x, 1.1, OD.z + 0.2); showLabel(cake1, camera, t, T_CAKE + 0.3, SE(8) + 0.2);
      const cur = t < T_GATHER ? friends.findIndex((f, i) => f.visible && i >= 1) : -1;
      if (t < T_CUT[1] - 0.45 && friends[0].visible) { above(frLab[0], friends[0], 0.3); showLabel(frLab[0], camera, t, T_CUT[0] + 0.35, T_CUT[1] - 0.45); }
      if (cur >= 1) { above(frLab[cur], friends[cur], 0.3); showLabel(frLab[cur], camera, t, T_CUT[cur] + 0.35); }
      restHalf.position.set(OD.x + 0.125, CAKE.y + CAKE.h + 0.12, OD.z); showLabel(restHalf, camera, t, SW(12, 0), SE(12) + 0.15);
      stays.position.set(OD.x + 0.19, CAKE.y + 0.05, OD.z + 0.2); showLabel(stays, camera, t, SW(35, 3), SE(36));
      const landed = TR.slice(0, 3).filter(x => t >= x + 0.3).length, stage = t >= TR[3] ? 3 : landed - 1;
      if (stage >= 0) { eqL[stage].position.set(OD.x + BOARD_X, 1.0, OD.z - (top ? 0.42 : 0.47)); showLabel(eqL[stage], camera, t, TR[0] + 0.3, SE(40)); }
      gapLab.position.set(OD.x + GAP[0] - 0.085, CAKE.y + CAKE.h + 0.03, OD.z + GAP[2] - 0.075); showLabel(gapLab, camera, t, SW(42, 1), SE(42) + 0.2);
      eqF.position.set(OD.x + 0.38, 2.15, OD.z + 0.5); showLabel(eqF, camera, t, SW(43, 5), ACTS[3][1]);
      if (ff.visible) { above(ffLab, ff, 0.3); showLabel(ffLab, camera, t, T_GIVE14 + 0.5); }
      // nobody right at the lens, nobody between the lens and the subject
      if (!top) { const cp = camera.position, dir = camera.getWorldDirection(tmp), dl = Math.hypot(dir.x, dir.z) || 1, dx = dir.x / dl, dz = dir.z / dl, lt = SHOT_LT[SHOTS.indexOf(S)];
        [...friends, ...QF, prt, mom, ff, f21, host].forEach(f => { if (!f.visible) return;
          const wx = f.position.x - cp.x, wz = f.position.z - cp.z, along = wx * dx + wz * dz, lat = Math.abs(wx * dz - wz * dx);
          const near = Math.hypot(wx, wz) < 0.6 && f !== host, blocks = along > 0.15 && along < Math.min(lt - 0.6, lt * 0.68) && lat < 0.42;
          if (near || blocks) { f.visible = false; const i = friends.indexOf(f); if (i >= 0) plates[i].visible = false; if (f === ff) ffPlate.visible = false; } }); }
    } else host.visible = host.visible && inT;

    scene.updateMatrixWorld();
    for (const o of world.noNormal) o.userData.update?.(t);
    drawCaption(cap, WORDS, t, END);                          // one word at a time; nothing after the closing line
    black.style.opacity = t >= END ? 1 : 0;
    world.render(t);
  }
  return renderAt;
}
