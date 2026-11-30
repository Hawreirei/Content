// "Sirup Merah" (9:16): the village set, lights and sprites. drawShot(s, t) renders one shot configuration;
// the stills call it with a fixed t (?still, window.render(n) = shot n), the film every frame (?film, film.js).
// Map: the field is centred at the origin (x −20..20, z −13..13), goals at x = ±19. Its north edge (z ≈ −14) is where Dimas sits;
// Laras's house stands behind it at (−6, −22), door facing the field. The inside of the house is its own room at x ≈ 200.
import * as THREE from 'three';
import { makePost } from './post_ts.js';
import { PPM, texOf, billboard, glow, mulberry } from './px.js';
import { mat, mesh, box } from './kit.js';
import { particles, sky, flick } from './fx.js';
import { banana, bambooFence } from './nus_art.js';
import { treeline } from './forest_art.js';
import { fieldTex, coconut, bush, goal, plankWall, cloth, mirrorGlass, rattanChair, table, teplok, clock, toples, sandals, rumahKayu } from './desa_art.js';
import { makeSprite } from './chars.js';
import { SHOTS } from './shots.js';
import { drawUI, uiReady } from './ui.js';

const SUN = new THREE.Vector3(-1, .09, -.42).normalize();
const LOOK = {
  dusk: { bg: '#2a1a24', fog: '#a86a52', fogD: .011, hemi: ['#e8aa88', '#4a3626', 1.55], key: ['#ffb070', 2.6], exp: 1.18, bloom: [.45, .78], vig: .7, sat: 1.0, con: .2, sky: ['#2c2250', '#a4505a', '#ffa860', 1] },
  later: { bg: '#2a1a24', fog: '#8a5a4e', fogD: .013, hemi: ['#d0927e', '#3a2a20', 1.35], key: ['#f8a068', 2.1], exp: 1.05, bloom: [.4, .8], vig: .78, sat: .78, con: .22, sky: ['#241c40', '#8a4652', '#e8904e', .85] },
  night: { bg: '#05070a', fog: '#0a0c10', fogD: .02, hemi: ['#3a4a6a', '#0a0806', .35], key: ['#6a80b0', .35], exp: 1.15, bloom: [.6, .7], vig: .86, sat: .85, con: .26, sky: null },
};

async function buildWorld(W, H, Q) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  document.getElementById('stage').appendChild(renderer.domElement);
  const camera = new THREE.PerspectiveCamera(42, W / H, .1, 1200);
  const R = mulberry(31), scene = new THREE.Scene();
  scene.background = new THREE.Color(); scene.fog = new THREE.FogExp2('#000', .02);
  const key = new THREE.DirectionalLight('#fff', 1); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 140 }); key.shadow.bias = -.0008; key.shadow.normalBias = .03;
  scene.add(key, key.target);
  const hemi = new THREE.HemisphereLight('#fff', '#000', 1); scene.add(hemi);
  const SKY = sky({ moonDir: SUN, moonCol: '#ffd8a0', moonI: 1.4 }); scene.add(SKY.mesh);

  // —— the field ——
  const ext = new THREE.Group(); scene.add(ext);
  const fM = mat(fieldTex(960, 624), { rough: .95 }); fM.map.repeat.set(1, 1);
  const field = new THREE.Mesh(new THREE.PlaneGeometry(40, 26).rotateX(-Math.PI / 2), fM); field.receiveShadow = true; ext.add(field);
  const outer = new THREE.Mesh(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), mat(fieldTex(192, 192, { seed: 9 }), { rough: 1 }));
  outer.material.map.wrapS = outer.material.map.wrapT = THREE.RepeatWrapping; outer.material.map.repeat.set(30, 30); outer.position.y = -.01; outer.receiveShadow = true; ext.add(outer);
  goal(ext, -19, 0, 0); goal(ext, 19, 0, 0);
  const house = rumahKayu({ x: -6, z: -22 }); ext.add(house);
  // palms, bananas, bushes, a bamboo fence along the field's north edge (with a gap at the house path)
  const face = []; const add = (o, x, y, z) => { o.position.set(x, y, z); ext.add(o); o.userData.face = true; face.push(o); return o; };
  [[-13, -21, 1, 8.5], [-1.5, -20.5, 2, 9], [3.5, -24, 3, 10], [-17, -16, 4, 8], [10, -17, 5, 9.5], [16, -21, 6, 8.5], [-24, -8, 7, 9], [24, -10, 8, 9], [20, 16, 9, 8], [-20, 17, 10, 9]].forEach(([x, z, sd, h]) => add(billboard(texOf(coconut(sd)), h * .48, h), x, 0, z));
  [[-10.5, -18.5, 1], [-1, -18, 2], [2.5, -19.5, 3], [-14.5, -15.5, 4]].forEach(([x, z, sd]) => add(billboard(texOf(banana(sd)), 3, 3.5), x, 0, z));
  for (let x = -20; x < 20; x += 2.6) if (Math.abs(x + 7) > 2.2) add(billboard(texOf(bush((x * 7 | 0) + 40)), 2.6, 1.4), x + R() * .8, 0, -15.6 - R() * .6);
  const fence = billboard(texOf(bambooFence(10, 1.2, 5)), 10, 1.2, { shadow: true }); fence.position.set(8, 0, -16.6); ext.add(fence);
  // far treeline and village roofs as silhouettes against the sky
  for (const [x, z, w, h, sd] of [[-60, -90, 140, 16, 3], [40, -100, 150, 18, 7], [-120, 0, 120, 14, 5]]) { const t = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ map: texOf(treeline(w * 3, h * 3, sd)), transparent: true, alphaTest: .5, fog: true, color: '#3a2a2a' })); t.position.set(x, 0, z); t.lookAt(0, h / 2, 0); ext.add(t); }

  // —— people ——
  const ACT = { dimas: makeSprite('dimas'), riko: makeSprite('riko'), laras: makeSprite('laras') };
  Object.values(ACT).forEach(s => scene.add(s.root));
  const players = [...Array(7)].map(() => { const s = makeSprite('pemain'); scene.add(s.root); return s; });
  const sand = { clean: new THREE.MeshLambertMaterial({ map: texOf(sandals(false)), transparent: true, alphaTest: .5 }), dusty: new THREE.MeshLambertMaterial({ map: texOf(sandals(true)), transparent: true, alphaTest: .5 }) };
  const sandal = new THREE.Mesh(new THREE.PlaneGeometry(.75, .6).rotateX(-Math.PI / 2), sand.clean); sandal.receiveShadow = true; scene.add(sandal);

  // —— inside the house: a room at x 197..203, z −2..2 (open to the front), 2.8 m high ——
  const int = new THREE.Group(); scene.add(int);
  const IX = 200;
  const floor = box(6, .05, 4, mat(plankWall(96, 96, { seed: 11, bw: 6, cols: ['#140c08', '#22160e', '#322016', '#422c1e', '#52382a'] }))); floor.position.set(IX, -.05, 0); int.add(floor);
  const backM = mat(plankWall(144, 68, { seed: 3, marks: [[14, 18, 14, 18], [40, 14, 22, 16], [70, 20, 12, 15], [92, 12, 16, 20], [120, 22, 12, 12]] }), { rough: .95 });
  backM.map.repeat.set(1, 1); backM.userData.tile = 6;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.8), backM); back.position.set(IX, 1.4, -2); back.receiveShadow = true; int.add(back);
  const sideM = mat(plankWall(96, 68, { seed: 8, marks: [[30, 16, 16, 20]] }), { rough: .95 });
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.8), sideM); w.position.set(IX + s * 3, 1.4, 0); w.rotation.y = -s * Math.PI / 2; w.receiveShadow = true; int.add(w); }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(6, 4).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#120c08', roughness: 1 })); ceil.position.set(IX, 2.8, 0); int.add(ceil);
  // the window on the back wall: night outside
  const win = new THREE.Mesh(new THREE.PlaneGeometry(.8, 1.0), new THREE.MeshBasicMaterial({ color: '#16233a' })); win.position.set(IX + 1.9, 1.7, -1.99); int.add(win);
  for (const [w, h, x, y] of [[.9, .06, 0, .53], [.9, .06, 0, -.53], [.06, 1.1, -.43, 0], [.06, 1.1, .43, 0], [.05, 1.0, 0, 0]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .05), new THREE.MeshStandardMaterial({ color: '#1e140c' })); b.position.set(IX + 1.9 + x, 1.7 + y, -1.97); int.add(b); }
  // the lemari against the back wall, left: its mirror under a white cloth
  const lem = box(1.3, 2.05, .55, mat(plankWall(48, 64, { seed: 14, bw: 64, cols: ['#0e0806', '#1a100a', '#26180e', '#341f12'] }))); lem.position.set(IX - 2.05, 0, -1.7); int.add(lem);
  const mirror = new THREE.Mesh(new THREE.PlaneGeometry(.62, 1.3), new THREE.MeshStandardMaterial({ map: texOf(mirrorGlass(20, 40)), roughness: .2, metalness: .3 })); mirror.position.set(IX - 2.05, 1.15, -1.415); int.add(mirror);
  const clothM = new THREE.MeshStandardMaterial({ map: texOf(cloth(30, 48)), roughness: 1, side: THREE.DoubleSide });
  const lcloth = new THREE.Mesh(new THREE.PlaneGeometry(.8, 1.55).translate(0, -.775, 0), clothM); lcloth.position.set(IX - 2.05, 1.92, -1.41); lcloth.castShadow = true; int.add(lcloth);
  const wcloth = new THREE.Mesh(new THREE.PlaneGeometry(.5, .62).translate(0, -.31, 0), clothM); wcloth.position.set(IX + .9, 1.95, -1.98); int.add(wcloth);   // the small wall mirror, covered too
  const wcl2 = new THREE.Mesh(new THREE.PlaneGeometry(.42, .55).translate(0, -.275, 0), clothM); wcl2.position.set(IX + 2.99, 1.85, -1.2); wcl2.rotation.y = -Math.PI / 2; int.add(wcl2);
  const bb = (c, w, h, x, y, z, o = {}) => { const b = billboard(texOf(c), w, h, o); b.position.set(x, y, z); int.add(b); return b; };
  bb(rattanChair(), .87, 1.0, IX - .9, 0, -.6); bb(rattanChair(), .87, 1.0, IX + 1.3, 0, -.9).scale.x = -1;
  bb(table(), 1.13, .73, IX + .2, 0, -.55);
  bb(toples(), .25, .3, IX + .5, .72, -.5, { shadow: false });
  bb(clock(), .38, .38, IX - .2, 2.05, -1.97, { shadow: false });
  const tp = teplok(); const lampB = bb(tp.c, .2, .36, IX - .05, .72, -.5, { em: texOf(tp.e), emI: 3, shadow: false });
  const lampGlow = glow('#ffb060', .9, 1.1); lampGlow.position.set(IX - .05, .95, -.45); int.add(lampGlow);
  const lamp = new THREE.PointLight('#ffa850', 7, 9, 1.4); lamp.position.set(IX - .05, 1.05, -.35); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -.002; int.add(lamp);
  // the doorway to the dapur, right wall: dark, a faint warm glow from deep inside
  const dw = new THREE.Mesh(new THREE.PlaneGeometry(.9, 2.0), new THREE.MeshBasicMaterial({ color: '#0a0604' })); dw.position.set(IX + 2.99, 1.0, .6); dw.rotation.y = -Math.PI / 2; int.add(dw);
  const dwg = glow('#ff8a3a', 1.2, .35); dwg.position.set(IX + 3.3, 1.0, .6); int.add(dwg);
  const moon = new THREE.SpotLight('#8aa0d0', 3, 8, .5, .6, 1.2); moon.position.set(IX + 1.9, 2.4, -3); moon.target.position.set(IX + .8, 0, .5); int.add(moon, moon.target);

  const fill = new THREE.PointLight('#c8a080', 0, 14, 1.4); scene.add(fill);
  // dust in the low sun / moths at the lamp
  const DU = [...Array(120)].map(() => [R() * 24 - 12, R() * 4, R() * 10 - 5, R() * 10]);
  let duAt = new THREE.Vector3(), duCol = [1, .8, .5];
  const dust = particles(DU.length, (i, t, o) => { const d = DU[i]; o.x = duAt.x + d[0] + Math.sin(t * .3 + d[3]) * .5; o.y = .3 + (d[1] + Math.sin(t * .4 + d[3]) * .3); o.z = duAt.z + d[2]; o.a = .25; o.s = .05; [o.r, o.g, o.b] = duCol; }, { soft: 1 });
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
    SKY.mesh.visible = !!L.sky;
    if (L.sky) { SKY.u.top.value.set(L.sky[0]); SKY.u.mid.value.set(L.sky[1]); SKY.u.hor.value.set(L.sky[2]); SKY.u.k.value = L.sky[3]; }
  }

  function drawShot(s, t) {
    const look = s.look ?? 'dusk', L = LOOK[look], inside = look === 'night';
    applyLook(L);
    if (s.exp) renderer.toneMappingExposure = s.exp;
    if (s.sat != null) post.vig.uniforms.sat.value = s.sat;
    ext.visible = !inside; int.visible = inside;
    if (!s.cam) { renderer.clear(); return; }
    const [cp, cl, fov] = s.cam; camera.fov = fov; camera.updateProjectionMatrix(); camera.position.set(...cp); camera.lookAt(...cl); camera.updateMatrixWorld();
    if (inside) { key.position.set(IX + 6, 10, 6); key.target.position.set(IX, 0, 0); }
    else { key.position.set(cl[0] + SUN.x * 60, 8, cl[2] + SUN.z * 60); key.target.position.set(cl[0], 0, cl[2]); }
    // actors: name → [x, y, z, frame, flip]
    Object.values(ACT).forEach(S => S.root.visible = false); players.forEach(p => p.root.visible = false);
    for (const [k, v] of Object.entries(s.actors ?? {})) { const S = ACT[k]; S.root.visible = true; S.root.position.set(v[0], v[1], v[2]); S.frame(v[3]); S.face(camera, v[4]); if (S.blob) S.blob.visible = v[1] < .1; }
    (s.players ?? []).forEach((v, i) => { const S = players[i]; S.root.visible = true; S.root.position.set(v[0], 0, v[1]); S.frame(v[2]); S.face(camera, v[3]); });
    sandal.visible = !!s.sandals; if (s.sandals) { sandal.material = sand[s.sandals]; sandal.position.set(...s.sandalAt); }
    house.userData.door.rotation.y = -(s.door ?? 0) * 1.35;
    // inside: the lamp flickers; the cloth falls
    const fk = flick(t, 2);
    lamp.intensity = (s.lamp ?? 7) * fk; lampGlow.material.color.set('#ffb060').multiplyScalar(1.1 * fk);
    const ck = s.cloth ?? 1; lcloth.scale.y = Math.max(.02, ck); lcloth.position.y = 1.92 - (1 - ck) * .1; lcloth.rotation.x = (1 - ck) * .5; lcloth.visible = ck > .03;
    if (s.clothOnFloor) { lcloth.visible = true; lcloth.scale.y = .25; lcloth.position.set(IX - 2.05, .05, -1.2); lcloth.rotation.x = -1.35; } else lcloth.position.set(IX - 2.05, lcloth.position.y, -1.41);
    face.forEach(o => { o.rotation.y = Math.atan2(camera.position.x - o.position.x, camera.position.z - o.position.z); });
    { const f = new THREE.Vector3(...cl).sub(camera.position).normalize(); fill.position.copy(camera.position).addScaledVector(f, Math.min(4, camera.position.distanceTo(new THREE.Vector3(...cl)) * .5)).add(new THREE.Vector3(0, 1.2, 0)); fill.intensity = s.fill ?? (inside ? 2.6 : 2.8); fill.color.set(inside ? '#c8a078' : '#f0b890'); }
    duAt.set(cl[0], 0, cl[2]); duCol = inside ? [1, .8, .5] : [1, .85, .6]; dust.userData.update(t);
    const fp = new THREE.Vector3(...(s.focus ?? cl));
    post.dof.focus = s.focusD ?? camera.position.distanceTo(fp); post.dof.aper = s.aper ?? (inside ? 160 : 110); post.dof.maxCoc = 18;
    post.dof.tiltAmt = 0;
    post.composer.render();
  }
  return { drawShot, SHOTS };
}

export async function start(W, H, ov, Q) {
  const world = await buildWorld(W, H, Q);
  if (Q.has('film')) { const { startFilm } = await import('./film.js'); await startFilm(world, ov, W, H); return; }
  window.DUR = 100;
  window.render = n => { const s = SHOTS.find(x => x.n === Math.round(n)) ?? SHOTS[0]; world.drawShot(s, 3 + s.n * 1.7); drawUI(ov, s.ui ?? {}); };
  window.READY = true;
}
