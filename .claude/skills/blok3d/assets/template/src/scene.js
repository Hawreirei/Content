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
  MOODS.day.fog = ['#CFE8F8', 60, 230];                       // outdoor sets are big: push the fog back
  camera.far = 260; camera.updateProjectionMatrix(); world.comp.uniforms.far.value = 260;
  const lampM = new THREE.MeshBasicMaterial({ color: '#FFF1C2' });
  const sky = skyTexture(), duskSky = duskTexture(), nightSky = nightTexture(), roomBg = new THREE.Color('#F3E6CF');
  const labels = [];
  const L = (lines, o) => { const lb = label(lines, o); scene.add(lb); world.noNormal.push(lb); labels.push(lb); return lb; };
  const host = blockFigure({ host: true, hair: 'host' }); scene.add(host);
  const sc = world.sun.shadow.camera;

  // ===== T: a plaza on a living street =====
  const T = new THREE.Group(); scene.add(T);
  ground(T, 400, '#7DBF58');
  street(T, { roadZ: -8, x0: -70, x1: 70, seed: 11, skipNear: [[-8, 8]], lampM, mosqueAt: -30 });
  put(T, box(16, 0.05, 5.6, '#E8DCC4'), 0, 0.025, 0.4);                      // plaza paving
  for (let x = -7.5; x <= 7.5; x += 1.5) put(T, box(0.04, 0.052, 5.6, '#D6C8AE'), x, 0.026, 0.4);
  tree(T, -5.2, -1.2, 1.1, 0); tree(T, 5.6, -1.4, 1.0, 2); plant(T, -2.6, -1.9, 0.9); plant(T, 2.8, -2.0, 1.0);
  gerobak(T, 3.4, -0.6, -0.4); cat(T, -1.9, 0.05, 1.2, 0.6);
  kite(T, -6, 11, -14, '#E24B4B', 2); kite(T, 7, 13, -20, '#3D7DD8', 5);
  birdFlock(T, 0, 16, -24, 7, 3); clouds(T, 10, 4, 34, -90, 220);
  traffic(T, -8, -70, 70, 4, { cars: 5, bikes: 4, walkers: [[-3.9, 3], [-12.1, 3]] });
  const chat = [npc(21), npc(22)]; chat[0].position.set(-3.4, 0, 0.6); chat[0].rotation.y = 0.9; chat[1].position.set(-2.6, 0, 1.1); chat[1].rotation.y = -2.2;
  chat.forEach((f, i) => { f.userData.keep = true; T.add(f); LIFE.push({ g: f, f: t => { poseBlock(f, t, [{ t: 0, pose: i ? 'idle' : 'give' }], { nod: [{ t0: 1.5 + i, t1: 2.2 + i }] }); setFace(f, 'smile', t, 30 + i); } }); });
  bake(T);
  const rule = L([[{ text: TX.rule[0], color: INK }], [{ text: TX.rule[1], color: INK }, { text: '1/2', color: BLUE }]], { w: 1.9, h: 0.79 });

  // ===== D: inside the house =====
  const D = new THREE.Group(); D.position.copy(OD); scene.add(D);
  plankFloor(D, 12);
  { const gm = plastic('#7DBF58'); const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), gm); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.004, -21.9); m.receiveShadow = true; D.add(m); }
  wallWithDoor(D, -1.8, 9, 3.6, '#CFE3D3', -1.3, 0.9, 2.1);
  for (const x of [-4.5, 4.5]) put(D, part(0.1, 3.6, 9, '#CFE3D3', { r: 0.01 }), x, 1.8, 2.7);
  windowOn(D, 1.6, 1.7, -1.73, 0.9, 0.75);
  table(D, 0, 0, 1.5, 0.85, '#E8E2D6', '#8A7A66');
  roomDressing(D);
  { const bn = signBoard(D, TX.banner, 0.1, 3.0, -1.72, 2.2, 0.4, '#FFFFFF', '#3D7DD8'); bn.userData.keep = true; }
  const door = new THREE.Group(); door.userData.keep = true; door.position.set(-1.3 - 0.44, 0, -1.8); D.add(door);
  { const dp = part(0.86, 2.08, 0.05, '#8A5A36', { r: 0.015 }); dp.position.set(0.44, 1.04, 0); door.add(dp); const kn = part(0.05, 0.05, 0.06, PAL.gold, { r: 0.02 }); kn.position.set(0.76, 1.05, 0.04); door.add(kn); }
  // pendant lamp: a real light source plus the shade and bulb
  const lampLight = new THREE.PointLight('#FFC870', 0, 7, 1.3); lampLight.position.set(OD.x, 2.08, OD.z); scene.add(lampLight);
  { const cord = part(0.02, 0.9, 0.02, '#3A3F48', { r: 0.005 }); cord.position.set(0, 3.15, 0); cord.userData.keep = true; D.add(cord);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.2, 20, 1, true), plastic('#F2B632', { side: THREE.DoubleSide })); shade.position.set(0, 2.25, 0); shade.userData.keep = true; D.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), new THREE.MeshBasicMaterial({ color: '#FFF4D0' })); bulb.position.set(0, 2.17, 0); bulb.userData.keep = true; D.add(bulb); }
  bake(D);

  // the cake: two halves of a lapis on a tray
  const CK = { s: 0.5, h: 0.13, y: 0.81 };
  const tray = part(0.64, 0.025, 0.64, '#C9CDD3', { r: 0.01 }); tray.position.set(OD.x, 0.7925, OD.z); scene.add(tray);
  const lapis = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d');
    for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#F0C15A' : '#6A3418'; g.fillRect(0, i * 128 / 9, 64, 128 / 9 + 1); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return plastic('#FFFFFF', { map: tx }); })();
  const topM = plastic('#5A2A12');
  const halves = [-1, 1].map(sx => { const m = new THREE.Mesh(new THREE.BoxGeometry(CK.s / 2 - 0.004, CK.h, CK.s), [lapis, lapis, topM, topM, lapis, lapis]); m.castShadow = true;
    m.position.set(OD.x + sx * CK.s / 4, CK.y + CK.h / 2, OD.z); scene.add(m); return m; });
  // Raka, his plate, the label
  const raka = npc(3, { shirt: '#2BB6B0', hair: 'short', hat: 'cap', capColor: '#F2B632' }); scene.add(raka);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.02, 24), plastic('#FAFAF6')); plate.castShadow = true; scene.add(plate);
  const half = L([[{ text: '1/2', color: Y }]], { w: 0.38, h: 0.21 });

  const cap = document.getElementById('cap'), black = document.getElementById('black');
  window.__CHUNKS = CHUNKS;                                   // for scripts/captions.mjs (wrap check + SRT)
  const hp = new THREE.Vector3(), hq = new THREE.Vector3(), h2 = new THREE.Vector3();
  const handPos = (fig, side, out) => { fig.userData.arms[side].hand.getWorldPosition(out); return out; };
  const above = (lb, fig, dy = 0.3) => { const p = fig.userData.head.getWorldPosition(hq); lb.position.set(p.x, p.y + dy, p.z); };

  function renderAt(t) {
    t = Math.max(0, Math.min(DURATION - 1e-4, t));
    const S = shotAt(t), kind = S.kind, outdoor = kind === 'T';
    setMood(world, S.mood);
    lampLight.intensity = kind === 'D' ? ({ room: 0.6, roomDusk: 1.3, roomNight: 2.0 }[S.mood] ?? 0) : 0;
    T.visible = kind === 'T'; D.visible = kind === 'D';
    for (const l of LIFE) l.f(t);
    const night = S.mood === 'night' || S.mood === 'roomNight', duskOut = S.mood === 'dusk' || S.mood === 'roomDusk';
    scene.background = kind === 'D' ? roomBg : night ? nightSky : duskOut ? duskSky : sky;
    { const gm = plastic(GLASS); gm.emissive.set(night ? '#FFC870' : duskOut ? '#F5B26A' : '#000000'); gm.emissiveIntensity = night ? 0.9 : duskOut ? 0.3 : 0; }
    const big = outdoor ? 20 : 6; if (sc.right !== big) { sc.left = sc.bottom = -big; sc.right = sc.top = big; sc.far = outdoor ? 160 : 30; sc.updateProjectionMatrix(); }
    camera.up.set(0, 1, 0);
    setCamera(world, t, CAM, { sway: 0.012 });
    if (outdoor) { const k = world.keyDir; world.sun.position.set(world.sun.target.position.x + k[0] * 6, k[1] * 6, world.sun.target.position.z + k[2] * 6); }
    for (const lb of labels) lb.visible = false;
    [tray, ...halves, raka, plate].forEach(o => (o.visible = kind === 'D'));

    // --- host ---
    if (outdoor) {
      host.position.set(OT.x, 0, OT.z); host.rotation.y = 0;
      poseBlock(host, t, [{ t: 0, pose: 'idle' }, { t: 0.9, pose: 'wave' }, { t: 2.1, pose: 'idle' }], { wave: t > 0.9 && t < 2.1, look: [{ t: 0, v: [0, 0.05] }] });
      setFace(host, 'smile', t, 2);
      above(rule, host, 0.62); showLabel(rule, camera, t, 0.6);
    } else {
      host.position.set(OD.x, 0, OD.z - 0.62); host.rotation.y = 0;
      poseBlock(host, t, [{ t: 0, pose: 'idle' }, { t: T_DOOR + 0.3, pose: 'wave' }, { t: T_DOOR + 1.4, pose: 'idle' }, { t: T_GIVE - 0.4, pose: 'cut' }, { t: T_GIVE + 0.9, pose: 'idle' }],
        { wave: t > T_DOOR + 0.3 && t < T_DOOR + 1.4, nod: [{ t0: 10.3, t1: 11.0 }],
          look: [{ t: 0, v: [0, 0.1] }, { t: T_DOOR, v: [0, 0.1] }, { t: T_DOOR + 0.25, v: [0.6, 0] }, { t: T_WALK[1], v: [0.35, 0.3] }, { t: 9.8, v: [0, 0.05] }] });
      setFace(host, exprAt([{ t: 0, e: 'neutral' }, { t: T_DOOR + 0.1, e: 'surprise' }, { t: T_DOOR + 0.8, e: 'smile' }], t), t, 2);
    }

    // --- Raka: in through the door, to the table, holds out his plate ---
    if (kind === 'D') {
      door.rotation.y = -1.75 * ease.out(ramp(t, T_DOOR, T_DOOR + 0.35));
      const u1 = ease.inOut(ramp(t, T_WALK[0], 5.5)), u2 = ease.inOut(ramp(t, 5.5, T_WALK[1]));
      raka.position.set(OD.x - 1.3 + 0.35 * u2, 0, OD.z - 2.7 + 1.5 * u1 + 1.22 * u2);
      raka.rotation.y = Math.PI / 2 * ease.inOut(ramp(t, T_WALK[1] - 0.1, T_WALK[1] + 0.4));
      poseBlock(raka, t, [{ t: 0, pose: 'idle' }, { t: 6.5, pose: 'hold' }], { walk: [{ t0: T_WALK[0], t1: T_WALK[1] }], look: [{ t: 0, v: [0, 0.05] }, { t: 6.6, v: [0, 0.25] }, { t: T_GIVE + 0.6, v: [0, 0] }] });
      setFace(raka, exprAt([{ t: 0, e: 'smile' }, { t: T_GIVE + 0.5, e: 'surprise' }, { t: T_GIVE + 1.0, e: 'smile' }], t), t, 9);
      plate.visible = t >= 6.6;
      if (plate.visible) { const a = handPos(raka, 'L', hp), b = handPos(raka, 'R', h2); plate.position.set((a.x + b.x) / 2 + 0.04, (a.y + b.y) / 2 + 0.05, (a.z + b.z) / 2); }
      // the left half flies over in an arc and lands on his plate
      const u = ease.inOut(ramp(t, T_GIVE, T_GIVE + 0.55)), c0x = OD.x - CK.s / 4, c0y = CK.y + CK.h / 2, c0z = OD.z;
      const px = plate.position.x, py = plate.position.y + 0.01 + CK.h / 2, pz = plate.position.z;
      halves[0].position.set(lerp(c0x, px, u), lerp(c0y, py, u) + 0.2 * Math.sin(Math.PI * u), lerp(c0z, pz, u));
      halves[0].rotation.y = Math.PI / 2 * u;
      above(half, raka, 0.3); showLabel(half, camera, t, T_GIVE + 0.6);
    }

    scene.updateMatrixWorld();
    for (const o of world.noNormal) o.userData.update?.(t);
    // caption: one whole-phrase card at a time; digits and fractions in yellow (1/1,024 and 1/1.024 stay whole)
    const c = CHUNKS.find(c => t >= c.t0 && t < c.t1);
    if (!c) cap.style.opacity = 0;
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
