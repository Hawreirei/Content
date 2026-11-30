// "Order Terakhir" (9:16): the city set, lights and sprites. drawShot(s, t) renders one shot configuration;
// the storyboard calls it with a fixed t (window.render(n) = shot n), the film every frame (?film, film.js).
// Map: main road along x (left-hand traffic: the near lane is z ≈ -1.8, heading +x). North side (z < 0): ruko row,
// the SERBA 24 minimarket at x ≈ -30, the crossroads with the traffic light at x ≈ 40. The gang is its own street at x ≈ 300.
// The warung for the morning sits on the south side at x ≈ -100.
import * as THREE from 'three';
import { makePost } from './post_ts.js';
import { PPM, PX, ramp, texOf, billboard, glow, mulberry } from './px.js';
import { mat, mesh, box } from './kit.js';
import { particles } from './fx.js';
import { banana } from './nus_art.js';
import { asphalt, concrete, curbTex, wallTex, ruko, minimarket, streetLamp, lightPool, streaks, cables, trafficLight, clothes, plant, posRonda, wallBulb, warung } from './city_art.js';
import { makeSprite, HEAD_PX, TAIL_PX } from './chars.js';
import { SHOTS } from './shots.js';
import { drawUI, uiReady } from './ui.js';

const LOOK = {
  night: { bg: '#120e0c', fog: '#1c1512', fogD: .028, hemi: ['#4a5470', '#0a0806', 1.1], key: ['#8ea0c8', .5, [-20, 30, 12]], exp: 1.15, bloom: [.7, .8], vig: .82, sat: .9, con: .26 },
  morning: { bg: '#a8b0b0', fog: '#b4bab4', fogD: .02, hemi: ['#e8ecec', '#5a5850', 1.6], key: ['#fff0d8', 2.2, [-14, 22, 18]], exp: 1.05, bloom: [.25, .9], vig: .55, sat: .75, con: .18 },
};

async function buildWorld(W, H, Q) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  document.getElementById('stage').appendChild(renderer.domElement);
  const camera = new THREE.PerspectiveCamera(42, W / H, .1, 600);
  const R = mulberry(23), scene = new THREE.Scene();
  scene.background = new THREE.Color(); scene.fog = new THREE.FogExp2('#000', .03);

  const key = new THREE.DirectionalLight('#fff', 1); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 120 }); key.shadow.bias = -.0008; key.shadow.normalBias = .03;
  scene.add(key, key.target);
  const hemi = new THREE.HemisphereLight('#fff', '#000', 1); scene.add(hemi);

  // —— ground: wet asphalt everywhere, glossy ——
  const asM = mat(asphalt(192, 192), { rough: .38 }); asM.metalness = .15;
  const gnd = mesh(new THREE.PlaneGeometry(900, 120).rotateX(-Math.PI / 2), asM); gnd.position.x = 100; gnd.castShadow = false; scene.add(gnd);
  const paint = new THREE.MeshStandardMaterial({ color: '#c8c4b4', roughness: .5 }), paintY = new THREE.MeshStandardMaterial({ color: '#c8a838', roughness: .5 });
  const flat = (w, d, m, x, z, ry = 0) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m); q.rotation.y = ry; q.position.set(x, .012, z); q.receiveShadow = true; scene.add(q); return q; };
  const ROAD = [-150, 150], CROSS = [36.5, 43.5];
  for (let x = ROAD[0]; x < ROAD[1]; x += 4) if (x + 2 < CROSS[0] || x > CROSS[1]) flat(2, .14, paint, x + 1, 0);           // dashed centre line
  for (const z of [-3.25, 3.25]) for (const [a, b] of [[ROAD[0], CROSS[0] - 3], [CROSS[1] + .5, ROAD[1]]]) flat(b - a, .12, paint, (a + b) / 2, z);
  for (let k = 0; k < 7; k++) flat(.5, 3.2, paint, CROSS[0] - 2.2, -2.9 + k * .55, Math.PI / 2);                           // stop line + zebra
  for (let k = 0; k < 10; k++) flat(2.6, .45, paint, CROSS[0] - 1.6, -3.0 + k * .62);
  flat(.25, 3.3, paint, CROSS[0] - 3.4, -1.65);

  // —— sidewalks + curbs (black-and-white), both sides, with gaps for the crossroads and the minimarket apron ——
  const swM = mat(concrete(48, 48, { seed: 4, tile: 12 }), { rough: .7 }), curbM = new THREE.MeshStandardMaterial({ map: texOf(curbTex(), { repeat: [1, 1] }), roughness: .6 });
  curbM.map.wrapS = THREE.RepeatWrapping;
  function sidewalk(a, b, z0, z1) {
    const s = box(b - a, .15, Math.abs(z1 - z0), swM); s.position.set((a + b) / 2, 0, (z0 + z1) / 2); s.castShadow = false; scene.add(s);
    const zc = Math.abs(z0) < Math.abs(z1) ? z0 : z1, c = new THREE.Mesh(new THREE.PlaneGeometry(b - a, .16), curbM.clone()); c.material.map = curbM.map.clone(); c.material.map.repeat.set((b - a) / 4, 1); c.material.map.needsUpdate = true;
    c.position.set((a + b) / 2, .08, zc + (zc < 0 ? .002 : -.002)); c.rotation.y = zc < 0 ? 0 : Math.PI; scene.add(c);
  }
  for (const [a, b] of [[ROAD[0], CROSS[0] - .2], [CROSS[1] + .2, ROAD[1]]]) { sidewalk(a, b, -3.6, -6.2); sidewalk(a, b, 3.6, 6.2); }
  for (const s of [-1, 1]) { const c = box(7, .15, 2.6, swM); c.position.set(40, 0, s * 4.9); c.visible = false; }
  const apron = box(13, .15, 4.2, mat(concrete(48, 48, { seed: 7, tile: 16, cols: ['#2a2b2e', '#3b3d42', '#4e5056', '#63656a'] }), { rough: .45 })); apron.position.set(-30, 0, -8.3); scene.add(apron);

  // —— buildings ——
  const north = [], south = [];
  for (let x = ROAD[0] + 3; x < ROAD[1]; x += 5) {
    if (x > CROSS[0] - 3 && x < CROSS[1] + 3) continue;
    if (!(x > -38 && x < -22)) north.push(ruko({ x, z: -6.3, w: 5, seed: (x * 7 + 1000) % 97 | 0, lit: .22 }));
    if (!(x > -110 && x < -90)) south.push(ruko({ x, z: 6.3, w: 5, ry: Math.PI, seed: (x * 13 + 2000) % 89 | 0, lit: .3 }));
  }
  [...north, ...south].forEach(b => scene.add(b));
  const mm = minimarket({ x: -30, z: -10.4 }); scene.add(mm);
  // corner buildings around the crossroads: taller, with a billboard frame
  for (const [x, z, ry] of [[CROSS[0] - 6, -6.3, 0], [CROSS[1] + 6, -6.3, 0], [CROSS[0] - 6, 6.3, Math.PI], [CROSS[1] + 6, 6.3, Math.PI]]) scene.add(ruko({ x, z, w: 7, ry, seed: (x + z) | 0, lit: .5 }));

  // —— street lamps (north sidewalk, arm over the road), utility poles + cables (south) ——
  const LIGHTS = [];   // { p, col, i, d } candidates for the per-frame light pool
  const st = streaks(); scene.add(st.group);
  for (let x = ROAD[0] + 6; x < ROAD[1]; x += 16) {
    if (x > CROSS[0] - 2 && x < CROSS[1] + 2) continue;
    const p = streetLamp(scene, x, -4.3, { side: 1 }); LIGHTS.push({ p, col: '#ff9a40', i: 7, d: 20 });
    lightPool(scene, x, -2.0, 6.5, '#ff8a30', .5); st.add(x, -2.0, '#ff9a40', .55, 9, .9);
  }
  const poleM = mat(concrete(24, 24, { seed: 3, cols: ['#3a3a36', '#56564e', '#706e64', '#8a8678'] }));
  const polePts = [];
  for (let x = ROAD[0] + 2; x < ROAD[1]; x += 28) { const p = box(.22, 8.5, .22, poleM); p.position.set(x, 0, 4.4); scene.add(p); polePts.push([x, 8.2, 4.4]); }
  cables(scene, polePts, { n: 4 });
  for (let i = 0; i < polePts.length; i += 2) cables(scene, [[polePts[i][0], 8.0, 4.4], [polePts[i][0] + 6, 7.0, -6.2]], { n: 2 });   // drops across to the ruko

  // minimarket light: two cool lights over the apron, its glass + fascia reflect on the wet road
  LIGHTS.push({ p: new THREE.Vector3(-30, 3.4, -8.2), col: '#d8ecff', i: 6, d: 14 }, { p: new THREE.Vector3(-30, 2.0, -4.0), col: '#cfe6ff', i: 2.5, d: 10 });
  lightPool(scene, -30, -6.5, 7, '#cfe2ff', .3); st.add(-30, -3.6, '#dfefff', .7, 8, 2.6); st.add(-31.5, -3.6, '#3a6ae0', .5, 8, 1.6);

  // traffic light at the crossroads, facing the near lane
  const tl = trafficLight(scene, CROSS[0] - 1.2, -4.0, 0); tl.set('red');
  const tlLight = { p: new THREE.Vector3(CROSS[0] - 1.6, 4.0, -1.7), col: '#ff2a1a', i: 5, d: 14 }; LIGHTS.push(tlLight);
  const tlStreak = st.add(CROSS[0] - 1.5, -1.7, '#ff3a2a', .9, 8, .8);
  const tl2 = trafficLight(scene, CROSS[1] + 1.2, 4.0, Math.PI); tl2.set('green');

  // —— the gang: x 290..330, 2.6 m wide, opening at x = 290 onto a lit cross street ——
  const GX0 = 290, GX1 = 336, gw = 1.35;
  const gangFloor = box(GX1 - GX0, .06, gw * 2, mat(concrete(48, 48, { seed: 12, tile: 0, cols: ['#1c1d1c', '#2a2b28', '#3a3b36', '#4c4c46'] }), { rough: .6 })); gangFloor.position.set((GX0 + GX1) / 2, 0, 0); scene.add(gangFloor);
  const gutter = box(GX1 - GX0, .02, .25, new THREE.MeshStandardMaterial({ color: '#06080a', roughness: .1, metalness: .4 })); gutter.position.set((GX0 + GX1) / 2, .05, gw - .2); scene.add(gutter);
  const GW_ = [['#262a22', '#3a3f32', '#52584a', '#6c7262', '#868c7a'], ['#2e2622', '#463a32', '#62524a', '#7e6c62', '#9a887c'], ['#22282e', '#343e46', '#4a5660', '#626f7a', '#7c8994']];
  for (let x = GX0; x < GX1; x += 4) for (const s of [-1, 1]) {
    const k = ((x / 4) | 0) + (s > 0 ? 1 : 0), wm = mat(wallTex(GW_[k % 3], k, { flyers: k % 2 }), { rough: .9 });
    const w = box(4, 2.6 + (k % 3) * .4, .3, wm); w.position.set(x + 2, 0, s * (gw + .15)); scene.add(w);
    if (k % 2 === 0) { const d = box(.9, 1.9, .05, mat(concrete(24, 48, { seed: k, cols: ['#1a120c', '#2e2016', '#44301e'], tile: 6 }))); d.position.set(x + 1.6, 0, s * (gw - .02)); scene.add(d); }
    const roofE = mesh(new THREE.BoxGeometry(4.2, .08, 1.4), mat(concrete(48, 48, { seed: 5, cols: ['#140c0a', '#2a1610', '#43231a', '#5c3222'] }))); roofE.position.set(x + 2, 3.1 + (k % 3) * .4, s * (gw + .4)); roofE.rotation.x = s * -.3; scene.add(roofE);
  }
  for (const [x, sd] of [[298, 3], [312, 6], [326, 9]]) { const c = billboard(texOf(clothes(sd)), 3.2, 1.0, { shadow: false }); c.position.set(x, 1.75, 0); c.rotation.y = Math.PI / 2 * 0; scene.add(c); c.userData.face = true; }
  [[295, -1.1, 1], [303, 1.1, 2], [313.5, -1.05, 3], [329, 1.1, 4]].forEach(([x, z, sd]) => { const p = billboard(texOf(plant(sd)), .7, .9); p.position.set(x, 0, z); scene.add(p); p.userData.face = true; });
  const bump = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, gw * 2, 10, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#2a2a26', roughness: .7 })); bump.position.set(306, 0, 0); scene.add(bump);
  for (let k = 0; k < 4; k++) flat(.18, .5, paintY, 306, -1 + k * .66);
  posRonda(scene, 321, -2.4, 0);
  const gangBulbs = [wallBulb(scene, 300, 2.5, -1.18), wallBulb(scene, 318, 2.6, 1.18), wallBulb(scene, 331, 2.4, -1.18)];
  gangBulbs.forEach(p => LIGHTS.push({ p, col: '#ffc070', i: 5, d: 10 }));
  cables(scene, [[GX0, 4.2, -1.2], [GX0 + 15, 4.0, 1.2], [GX0 + 30, 4.1, -1.2], [GX1, 4.0, 1.0]], { n: 3 });
  // the cross street at the mouth: a sodium lamp, a sliver of lit ruko
  { const p = streetLamp(scene, GX0 - 4, -2.5, { side: 1 }); LIGHTS.push({ p, col: '#ff9a40', i: 7, d: 20 }); lightPool(scene, GX0 - 4, 0, 6, '#ff8a30', .45); }
  // a dog by the pos ronda
  const dog = makeSprite('dog'); scene.add(dog.root);

  // —— the warung, morning: south side x ≈ -100 ——
  warung(scene, -100, 8.4, Math.PI);
  [[-96.5, 1], [-104, 2]].forEach(([x, sd]) => { const b = billboard(texOf(banana(sd)), 3, 3.4); b.position.set(x, 0, 10.5); scene.add(b); b.userData.face = true; });
  const parked = [makeSprite('motor'), makeSprite('motor')]; parked.forEach(p => scene.add(p.root));

  // —— people ——
  const rudiM = makeSprite('motor'), antoM = makeSprite('anto'), woman = makeSprite('woman'), rudiSit = makeSprite('rudiSit');
  const ACT = { motor: rudiM, anto: antoM, woman, rudiSit, dog };
  Object.values(ACT).forEach(s => scene.add(s.root));
  // headlights: a spot + glow per motor; tail light glow
  const mkHead = () => { const sp = new THREE.SpotLight('#fff4dc', 0, 26, .42, .5, 1.3); scene.add(sp, sp.target); const g = glow('#fff2d0', .45, 1.3), g2 = glow('#ffe8b0', 1.8, .22), tg = glow('#ff2a1a', .3, 1.1); scene.add(g, g2, tg); return { sp, g, g2, tg }; };
  const HL = { motor: mkHead(), anto: mkHead() };
  const headStreak = st.add(0, 0, '#fff0d0', .8, 6, .9);
  // a far headlight (the follower), used when he is only a light
  const far = { g: glow('#fff6e0', .7, 1.5), g2: glow('#ffe8c0', 3, .25) }; scene.add(far.g, far.g2);
  const farStreak = st.add(0, 0, '#fff0d0', .6, 7, .8);

  // —— per-frame light pool: the nearest sources get real point lights (shading + wet-road speculars) ——
  const fill = new THREE.PointLight('#9fb0d0', 0, 14, 1.4); scene.add(fill);   // soft fill from the camera side so sprites read
  const pool = [...Array(8)].map(() => { const p = new THREE.PointLight('#fff', 0, 20, 1.6); scene.add(p); return p; });

  // drizzle haze + dust in the light
  const DU = [...Array(140)].map(() => [R() * 30 - 15, R() * 6, R() * 10 - 5, R() * 10]);
  let duAt = new THREE.Vector3(), duCol = [1, .7, .4];
  const dust = particles(DU.length, (i, t, o) => { const d = DU[i]; o.x = duAt.x + d[0] + Math.sin(t * .2 + d[3]) * .4; o.y = (d[1] - t * .25 + 60) % 6; o.z = duAt.z + d[2]; o.a = .18; o.s = .05; [o.r, o.g, o.b] = duCol; }, { soft: 1 });
  scene.add(dust);

  const post = makePost(renderer, scene, camera, W, H, { ssaa: +(Q.get('ss') ?? 2) }); post.bloom.radius = .7;
  renderer.domElement.style.width = W + 'px'; renderer.domElement.style.height = H + 'px';
  await uiReady();

  function applyLook(L) {
    scene.background.set(L.bg); scene.fog.color.set(L.fog); scene.fog.density = L.fogD;
    hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2];
    key.color.set(L.key[0]); key.intensity = L.key[1];
    renderer.toneMappingExposure = L.exp; post.bloom.strength = L.bloom[0]; post.bloom.threshold = L.bloom[1];
    const V = post.vig.uniforms; V.amt.value = L.vig; V.sat.value = L.sat; V.contrast.value = L.con; V.warm.value = 0;
  }

  function drawShot(s, t) {
    const L = LOOK[s.look ?? 'night'], night = (s.look ?? 'night') === 'night';
    applyLook(L);
    if (s.exp) renderer.toneMappingExposure = s.exp;
    if (s.fogD != null) scene.fog.density = s.fogD;
    const [cp, cl, fov] = s.cam; camera.fov = fov; camera.updateProjectionMatrix(); camera.position.set(...cp); camera.lookAt(...cl); camera.updateMatrixWorld();
    key.position.set(cp[0] + L.key[2][0], L.key[2][1], cp[2] + L.key[2][2]); key.target.position.set(cl[0], 0, cl[2]);
    // actors: name → [x, y, z, frame, flip]
    Object.values(ACT).forEach(S => S.root.visible = false); parked.forEach(p => p.root.visible = false);
    for (const [k, v] of Object.entries(s.actors ?? {})) { const S = ACT[k]; S.root.visible = true; S.root.position.set(v[0], v[1], v[2]); S.frame(v[3]); S.face(camera, v[4]); }
    (s.parked ?? []).forEach((v, i) => { const S = parked[i]; S.root.visible = true; S.root.position.set(v[0], 0, v[1]); S.frame('parked'); S.face(camera, v[2]); });
    // headlights follow their bikes; heading +x unless flipped
    for (const k of ['motor', 'anto']) {
      const S = ACT[k], h = HL[k], on = S.root.visible && night && s.lights !== false;
      h.sp.intensity = on ? 16 : 0; h.g.visible = h.g2.visible = h.tg.visible = on;
      if (!on) continue;
      const dir = (s.actors[k][4] ? -1 : 1), hp = S.at(...HEAD_PX), tp = S.at(...TAIL_PX), toCam = camera.position.clone().sub(hp).setY(0).normalize();
      h.sp.position.copy(hp); h.sp.target.position.set(hp.x + dir * 12, 0, hp.z); h.g.position.copy(hp).addScaledVector(toCam, .1); h.g2.position.copy(h.g.position); h.tg.position.copy(tp).addScaledVector(toCam, .1);
      if (k === 'motor') { headStreak.x = hp.x + dir * 1.2; headStreak.z = hp.z; }
    }
    if (s.headCam && night) {   // rider's eye: his own headlight lights the road ahead
      const h = HL.motor, f = new THREE.Vector3(...cl).sub(camera.position).setY(0).normalize(), hp = camera.position.clone().addScaledVector(f, .9).setY(.95);
      h.sp.intensity = 18; h.sp.position.copy(hp); h.sp.target.position.copy(hp).addScaledVector(f, 14).setY(0); headStreak.x = hp.x + f.x * 3; headStreak.z = hp.z + f.z * 3;
    }
    far.g.visible = far.g2.visible = farStreak.m.visible = !!s.follower;
    if (s.follower) { far.g.position.set(...s.follower); far.g2.position.set(...s.follower); farStreak.x = s.follower[0]; farStreak.z = s.follower[2]; }
    // traffic light state
    tl.set(s.signal ?? 'red'); tlLight.col = s.signal === 'green' ? '#30ff80' : '#ff2a1a'; tlStreak.m.material.color.set(new THREE.Color(tlLight.col).multiplyScalar(.9));
    // light pool: nearest sources to the camera's look point
    const focusPt = new THREE.Vector3(...cl);
    const src = night ? LIGHTS.map(l => ({ l, d: l.p.distanceTo(focusPt) })).sort((a, b) => a.d - b.d) : [];
    pool.forEach((p, i) => { const e = src[i]; if (e && e.d < 40) { p.intensity = e.l.i; p.distance = e.l.d; p.color.set(e.l.col); p.position.copy(e.l.p); } else p.intensity = 0; });
    { const f = new THREE.Vector3(...cl).sub(camera.position).normalize(); fill.position.copy(camera.position).addScaledVector(f, Math.min(4, camera.position.distanceTo(new THREE.Vector3(...cl)) * .5)).add(new THREE.Vector3(0, 1.2, 0)); fill.intensity = night ? (s.fill ?? 2.2) : 0; }
    if (s.follower) { pool[7].intensity = 3; pool[7].color.set('#fff2d8'); pool[7].distance = 12; pool[7].position.set(s.follower[0], 1.0, s.follower[2]); }
    st.list.forEach(x => { x.m.visible = night; }); headStreak.m.visible = night && (ACT.motor.root.visible || !!s.headCam); farStreak.m.visible = night && !!s.follower;
    st.update(camera);
    scene.traverse(o => { if (o.userData.face) o.rotation.y = Math.atan2(camera.position.x - o.position.x, camera.position.z - o.position.z); });
    duAt.set(cl[0], 0, cl[2]); duCol = night ? [1, .7, .4] : [1, 1, 1]; dust.visible = night; dust.userData.update(t);
    // focus
    const fp = new THREE.Vector3(...(s.focus ?? cl));
    post.dof.focus = s.focusD ?? camera.position.distanceTo(fp); post.dof.aper = s.aper ?? 300; post.dof.maxCoc = 18;
    post.dof.tiltAmt = s.tilt ? 12 : 0; post.dof.tiltC = s.tilt ?? .5; post.dof.tiltW = .13; post.dof.tiltF = .35;
    post.composer.render();
  }
  return { drawShot, SHOTS };
}

export async function start(W, H, ov, Q) {
  const world = await buildWorld(W, H, Q);
  if (Q.has('film')) { const { startFilm } = await import('./film.js'); await startFilm(world, ov, W, H); return; }
  window.DUR = SHOTS.length + 1;
  window.render = n => { const s = SHOTS[Math.max(1, Math.min(SHOTS.length, Math.round(n))) - 1]; world.drawShot(s, 3 + s.n * 1.7); drawUI(ov, s.ui ?? {}); };
  window.READY = true;
}
