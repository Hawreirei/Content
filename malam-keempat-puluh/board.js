// Storyboard frames for "Malam Keempat Puluh" (9:16). window.render(n) draws shot n (1..13) with the real set, light and sprites.
import * as THREE from 'three';
import { makePost } from './post_ts.js';
import { PPM, PX, ramp, hex, texOf, spriteMats, billboard, glow, mulberry } from './px.js';
import { mat, mesh, box, windowMat, mats } from './kit.js';
import { particles, flick } from './fx.js';
import { forestGround, grassTuft, treeline, pathZ } from './forest_art.js';
import { banana, bambooFence, sesajen, joglo, beringin } from './nus_art.js';
import { makeSprite, LAMP_PX } from './chars.js';
import { SHOTS } from './shots.js';
import { drawUI, uiReady } from './ui.js';

const LOOK = {
  night: { bg: '#16241c', fog: '#1f3026', fogD: .034, hemi: ['#5a7e66', '#0a0d0b', 1.9], key: ['#b4d2bc', 1.9, [-9, 20, 6]], exp: 1.32, bloom: [.7, .8], vig: .8, sat: .8, con: .26, win: .9 },
  dusk: { bg: '#3a2634', fog: '#5e3e4c', fogD: .03, hemi: ['#e29a72', '#1a1018', 1.5], key: ['#ffb070', 2.6, [-24, 7, 6]], exp: 1.2, bloom: [.55, .85], vig: .72, sat: .92, con: .24, win: .4 },
  morning: { bg: '#909c94', fog: '#a8b2a8', fogD: .045, hemi: ['#e4ece4', '#4a5048', 1.7], key: ['#f2eedc', 1.5, [-6, 18, 10]], exp: 1.12, bloom: [.3, .9], vig: .6, sat: .7, con: .2, win: 0 },
};

async function buildWorld(W, H, Q) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;   // crisper: the shadows carry story here
  document.getElementById('stage').appendChild(renderer.domElement);
  const camera = new THREE.PerspectiveCamera(42, W / H, .2, 2000);
  const R = mulberry(17), scene = new THREE.Scene();
  scene.background = new THREE.Color(); scene.fog = new THREE.FogExp2('#000', .03);

  // —— light rig ——
  const key = new THREE.DirectionalLight('#fff', 1); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -30, right: 30, top: 24, bottom: -24, near: 1, far: 90 }); key.shadow.bias = -.0008; key.shadow.normalBias = .03;
  key.target.position.set(0, 0, -2); scene.add(key, key.target);
  const hemi = new THREE.HemisphereLight('#fff', '#000', 1); scene.add(hemi);

  // —— ground, road ——
  const GW = 90, GD = 46, GZ = -5;
  const gc = forestGround(GW * PPM, GD * PPM, (u, v) => [-GW / 2 + u * GW, GZ - GD / 2 + v * GD]);
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(GW, GD), new THREE.MeshStandardMaterial({ map: texOf(gc), roughness: .95 }));
  gnd.rotation.x = -Math.PI / 2; gnd.position.z = GZ; gnd.receiveShadow = true; scene.add(gnd);

  // —— houses: Simbah's joglo + the village; a teplok on every veranda ——
  const simbah = joglo({ x: -5.2, z: -7.2, w: 8, d: 6.5 }); scene.add(simbah);
  const HOUSES = [   // [x, z, front row?]  ordered east → west: the order the lamps go out
    [30, -9, 0], [26, 8, 1], [22, -9, 0], [16, 8, 1], [11, -9.5, 0],   // 11 = "rumah sebelah"
    [6, 8, 1], [-6, 8, 1], [-16, 8, 1], [-18, -9, 0], [-28, -9, 0], [-26, 8, 1],
  ];
  const lamps = [];
  const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc060').multiplyScalar(2.2) });
  function addLamp(x, y, z, id) {
    const g = glow('#ffb050', 1.6, 1.3), g2 = glow('#ff9a40', 5.0, .4), b = new THREE.Mesh(new THREE.BoxGeometry(.1, .22, .1), lampMat);
    g.position.set(x, y, z); g2.position.set(x, y, z); b.position.set(x, y - .05, z); scene.add(g, g2, b);
    const L = { id, p: new THREE.Vector3(x, y, z), set(on) { g.visible = g2.visible = b.visible = on; } }; lamps.push(L); return L;
  }
  HOUSES.forEach(([x, z, f], i) => {
    const h = joglo({ x, z, w: 6.5, d: 5.5, ry: f ? Math.PI : 0, seed: 10 + i }); scene.add(h);
    addLamp(x + (f ? -2.2 : 2.2), 1.45, z + (f ? -3.0 : 3.0), i);
  });
  const simbahLamp = addLamp(-2.4, 1.45, -3.7, 'simbah');

  // veranda furniture: bamboo bench (lincak)
  const benchM = new THREE.MeshStandardMaterial({ color: '#7a6a3a', roughness: .9 });
  const bench = new THREE.Mesh(new THREE.BoxGeometry(1.6, .42, .55).translate(0, .21, 0), benchM); bench.position.set(-7.0, .45, -5.6); bench.castShadow = bench.receiveShadow = true; scene.add(bench);

  // —— fence with a gate gap, banana plants, grass, far grove ——
  for (const [x, z, w] of [[-8.9, -2.7, 6.4], [-.5, -2.8, 6.6]]) { const f = billboard(texOf(bambooFence(w, 1.3, (x * 7) | 0)), w, 1.3, { receive: true }); f.position.set(x, 0, z); scene.add(f); }
  const postM = new THREE.MeshStandardMaterial({ color: '#5e5028', roughness: .9 });
  for (const x of [-5.65, -3.75]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, 1.7, 6).translate(0, .85, 0), postM); p.position.set(x, 0, -2.75); p.castShadow = true; scene.add(p); }
  [[-9.6, -3.6, 3.4, 1], [-11.2, -5.4, 3.0, 2], [1.8, -7.4, 2.6, 3], [-12, 2.2, 3.2, 4], [13.5, 3.5, 3, 5], [-20, -4, 3.2, 6], [19, -4.5, 3, 7]]
    .forEach(([x, z, s, sd]) => { const b = billboard(texOf(banana(sd)), s, s * 1.19); b.position.set(x, 0, z); scene.add(b); });
  [grassTuft(18, 12, 4), grassTuft(20, 14, 9)].map(c => texOf(c)).forEach(t => {
    const M = spriteMats(t, null), geo = new THREE.PlaneGeometry(.75, .5).translate(0, .25, 0), n = 260, im = new THREE.InstancedMesh(geo, M.m, n); im.castShadow = true; im.customDepthMaterial = M.depth;
    const o3 = new THREE.Object3D(); for (let i = 0; i < n; i++) { let x, z; do { x = -40 + R() * 80; z = -20 + R() * 32; } while (Math.abs(z - pathZ(x)) < 1.0); o3.position.set(x, 0, z); o3.scale.setScalar(.8 + R() * .7); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); } scene.add(im);
  });
  { const tl = new THREE.Mesh(new THREE.PlaneGeometry(140, 16).translate(0, 8, 0), new THREE.MeshBasicMaterial({ map: texOf(treeline(420, 48, 5)), transparent: true, alphaTest: .5, fog: true })); tl.position.set(0, 0, -26); scene.add(tl); }

  // —— the banyan, the sesajen, the jerrycan, the shroud with his name ——
  beringin(scene, 4.6, -3.3, { seed: 7, barkCols: ['#121210', '#22211d', '#36342d', '#4c4940', '#646056', '#7e786c'], canopyCols: ['#08100b', '#122218', '#1e3424', '#2c4a32', '#3e6444', '#548058'] });
  const ses = sesajen(), sesB = billboard(texOf(ses.c), 1.2, .7, { em: texOf(ses.e), emCol: '#ffffff', emI: 1.6, shadow: false });
  sesB.position.set(4.15, 0, -.8); sesB.rotation.x = -.35; scene.add(sesB);
  const ember = new THREE.PointLight('#ff8a3a', 1.2, 3, 2); ember.position.set(4.15, .5, -.5); scene.add(ember);
  const smoke = particles(40, (i, t, o) => { const k = (i / 40 + t * .05) % 1, sx = 4.15 + (i % 2 ? .35 : -.35); o.x = sx + Math.sin(k * 9 + i) * .24 * k; o.y = .35 + k * 2.6; o.z = -.75; o.a = (1 - k) * .22; o.s = .06 + k * .25; o.r = .75; o.g = .8; o.b = .78; }, { soft: 1, blend: THREE.NormalBlending });
  scene.add(smoke);
  const jer = (() => {   // jerrycan: faded blue plastic, handle on top
    const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#3e5a72', roughness: .7 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(.32, .42, .18).translate(0, .21, 0), m); b.castShadow = true; g.add(b);
    const h = new THREE.Mesh(new THREE.BoxGeometry(.2, .06, .05).translate(0, .47, 0), m); g.add(h);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .06, 6).translate(.11, .47, 0), new THREE.MeshStandardMaterial({ color: '#c9b040' })); g.add(c);
    g.position.set(4.95, 0, -.85); scene.add(g); return g;
  })();
  const jerHome = new THREE.Vector3(-1.9, .45, -4.0);   // its usual corner of the veranda
  const mori = (() => {   // folded white cloth, "B A Y U" in charcoal (3×5 pixel letters)
    const P = new PX(28, 18), W_ = ramp(['#7c7a70', '#a8a698', '#cecbbc', '#e8e5d6'], .3);
    P.fill((x, y) => { if (x < 1 || y < 1 || x > 26 || y > 16) return null; let v = .46 - (y === 9 ? .25 : 0) + ((x * 5 + y * 3) % 7 === 0 ? -.12 : 0); return W_(v, x, y); });
    const F = { B: ['110', '101', '110', '101', '110'], A: ['010', '101', '111', '101', '101'], Y: ['101', '101', '010', '010', '010'], U: ['101', '101', '101', '101', '111'] };
    [...'BAYU'].forEach((ch, k) => F[ch].forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') P.set(4 + k * 5 + i, 2 + j, [26, 22, 20]); })));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.56, .36), new THREE.MeshStandardMaterial({ map: texOf(P.done()), transparent: true, alphaTest: .5, roughness: .95 }));
    m.rotation.x = -Math.PI / 2; m.position.set(3.85, .035, -.3); m.receiveShadow = true; scene.add(m); return m;
  })();

  // —— people ——
  const bayu = makeSprite('bayu'), other = makeSprite('bayu'), darmo = makeSprite('darmo'), fig = makeSprite('figure', { emCol: '#c9dccd', emI: .45, shadow: false, blob: false, lift: .1 });
  const caster = makeSprite('figure', { shadow: true, blob: false });   // a shadow with no one casting it
  caster.mesh.material.colorWrite = false; caster.mesh.material.depthWrite = false;
  const wPr = makeSprite('wargaPr'), wLk = makeSprite('wargaLk');
  const ALL = [bayu, other, darmo, fig, caster, wPr, wLk]; ALL.forEach(s => scene.add(s.root));
  // the second shadow: a long-haired silhouette cast on the gedek wall, soft-edged, with no one standing there
  const ghostShadow = (() => {
    const c = document.createElement('canvas'); c.width = 96; c.height = 192; const x = c.getContext('2d');
    x.filter = 'blur(2.5px)'; x.fillStyle = '#000';
    x.beginPath(); x.ellipse(48, 30, 13, 15, 0, 0, Math.PI * 2); x.fill();                       // head
    x.beginPath(); x.moveTo(33, 28); x.quadraticCurveTo(28, 70, 30, 112); x.lineTo(66, 112); x.quadraticCurveTo(68, 70, 63, 28); x.fill();   // hair down past the waist
    x.beginPath(); x.moveTo(34, 50); x.lineTo(62, 50); x.lineTo(74, 186); x.lineTo(22, 186); x.closePath(); x.fill();   // dress to the floor
    x.fillRect(24, 60, 6, 60); x.fillRect(66, 60, 6, 60);                                           // arms hanging
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 2.1), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: .62, depthWrite: false, fog: false }));
    m.position.set(-4.45, .45 + 1.05, -6.985); m.renderOrder = 2; m.visible = false; scene.add(m); return m;
  })();
  const eyeG = glow('#ff2a1a', .14, 1.1); scene.add(eyeG);
  const lamp = new THREE.PointLight('#ffa448', 11, 15, 1.3); lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048); lamp.shadow.bias = -.003; lamp.shadow.camera.near = .08; scene.add(lamp);
  const lampG = glow('#ffc070', 1.0, 1.1), lampG2 = glow('#ff9a40', 3.6, .3); scene.add(lampG, lampG2);
  const fill = new THREE.PointLight('#8fa6b8', 1.0, 6, 2); scene.add(fill);
  const pool = [0, 1, 2].map(() => { const p = new THREE.PointLight('#ffa040', 0, 9, 1.6); scene.add(p); return p; });   // light from the nearest lit verandas

  // —— kunang-kunang, ground mist ——
  const FF = [...Array(30)].map(() => [-14 + R() * 28, .3 + R() * 2.2, -6 + R() * 9, R() * 20, .5 + R()]);
  const flies = particles(FF.length, (i, t, o) => { const f = FF[i]; o.x = f[0] + Math.sin(t * .31 * f[4] + f[3]) * 1.1; o.y = f[1] + Math.sin(t * .47 + f[3]) * .35; o.z = f[2] + Math.cos(t * .23 * f[4] + f[3]) * .7; const bl = Math.max(0, Math.sin(t * (.9 + f[4] * .6) + f[3] * 3)); o.a = .15 + Math.pow(bl, 3) * 1.5; o.s = .1; o.r = 1.4; o.g = 2.4; o.b = .8; }, { soft: 1 });
  scene.add(flies);
  const MI = [...Array(110)].map(() => [-30 + R() * 60, .15 + R() * .5, -14 + R() * 20, R() * 10]);
  let mistCol = [.42, .58, .5], mistA = .16;
  const mist = particles(MI.length, (i, t, o) => { const m = MI[i]; o.x = m[0] + Math.sin(t * .1 + m[3]) * .6; o.y = m[1]; o.z = m[2]; o.a = mistA * (.6 + .4 * Math.sin(t * .3 + m[3])); o.s = 3.4; [o.r, o.g, o.b] = mistCol; }, { soft: 1, blend: THREE.NormalBlending });
  scene.add(mist);

  const post = makePost(renderer, scene, camera, W, H, { ssaa: +(Q.get('ss') ?? 2) }); post.bloom.radius = .75;
  renderer.domElement.style.width = W + 'px'; renderer.domElement.style.height = H + 'px';
  await uiReady();

  function applyLook(L) {
    scene.background.set(L.bg); scene.fog.color.set(L.fog); scene.fog.density = L.fogD;
    hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2];
    key.color.set(L.key[0]); key.intensity = L.key[1]; key.position.set(...L.key[2]);
    windowMat().emissiveIntensity = L.win;
    renderer.toneMappingExposure = L.exp; post.bloom.strength = L.bloom[0]; post.bloom.threshold = L.bloom[1];
    const V = post.vig.uniforms; V.amt.value = L.vig; V.sat.value = L.sat; V.contrast.value = L.con; V.warm.value = 0;
  }
  const place = (S, x, y, z, frame, cam, flip) => { S.root.visible = true; S.root.position.set(x, y, z); if (frame) S.frame(frame); S.face(cam, flip); };

  // draw one shot configuration `s` at time t (t drives flicker, particles); the storyboard calls it with a fixed t, the film every frame
  function drawShot(s, t) {
    const L = LOOK[s.look];
    applyLook(L);
    if (s.exp) renderer.toneMappingExposure = s.exp;
    if (s.fogD != null) scene.fog.density = s.fogD;
    if (s.win != null) windowMat().emissiveIntensity = s.win;
    mistCol = s.look === 'morning' ? [.86, .9, .86] : s.look === 'dusk' ? [.7, .5, .55] : [.42, .58, .5]; mistA = s.look === 'morning' ? .3 : .16;
    const [cp, cl, fov] = s.cam; camera.fov = fov; camera.updateProjectionMatrix(); camera.position.set(...cp); camera.lookAt(...cl);
    ALL.forEach(S => S.root.visible = false); eyeG.visible = false;
    const A = s.actors ?? {};
    for (const [k, v] of Object.entries(A)) { const S = { bayu, other, darmo, fig, caster, wPr, wLk }[k]; place(S, v[0], v[1], v[2], v[3], camera, v[4]); }
    // the lost one: pale, see-through, no shadow
    const lost = A.bayu && A.bayu[3] === 'lost'; bayu.mesh.material.transparent = lost; bayu.mesh.material.opacity = lost ? (s.ghost ?? .55) : 1; bayu.mesh.material.alphaTest = lost ? .15 : .5; bayu.mesh.material.needsUpdate = true; bayu.mesh.castShadow = !lost; if (bayu.blob) bayu.blob.visible = !lost;
    bayu.mesh.material.emissive.set(lost ? '#b8d0c4' : '#ffffff'); bayu.mesh.material.emissiveIntensity = lost ? .9 : 2.2;
    if (A.fig) { eyeG.visible = true; eyeG.position.copy(fig.at(17, 9)).addScaledVector(camera.position.clone().sub(fig.root.position).setY(0).normalize(), .06); eyeG.material.opacity = s.figA ?? 1; fig.mesh.material.transparent = (s.figA ?? 1) < 1; fig.mesh.material.opacity = s.figA ?? 1; fig.mesh.material.alphaTest = (s.figA ?? 1) < 1 ? .15 : .5; fig.mesh.material.needsUpdate = true; }
    // carried teplok
    const fr = A.bayu && A.bayu[3], lp = fr && LAMP_PX[fr];
    if (lp && s.look !== 'morning') {
      const p = bayu.at(...lp), toCam = camera.position.clone().sub(p).setY(0).normalize();
      const k = (s.lampK ?? 1) * (1 + .12 * Math.sin(t * 17.3) * Math.sin(t * 5.1));
      lamp.visible = true; lamp.intensity = 11 * k; lamp.position.copy(p).addScaledVector(toCam, .42);
      lampG.visible = lampG2.visible = true; lampG.position.copy(p).addScaledVector(toCam, .05); lampG2.position.copy(lampG.position); lampG.material.opacity = Math.min(1, k); lampG2.material.opacity = .3 * k;
      fill.position.copy(bayu.root.position).add(new THREE.Vector3(-.6, 1.7, 1.6)); fill.intensity = 1;
    } else { lamp.visible = false; lampG.visible = lampG2.visible = false; fill.intensity = s.look === 'night' ? .6 : 0; }
    // village lamps: lit / out, the nearest lit ones also light their verandas
    const outN = s.lampsOut ?? 0, night = s.look === 'night';
    lamps.forEach(l => l.set(night && (l.id === 'simbah' ? !!s.simbahLamp : l.id >= outN)));
    const lit = lamps.filter(l => night && (l.id === 'simbah' ? !!s.simbahLamp : l.id >= outN)).sort((a, b) => a.p.distanceTo(camera.position) - b.p.distanceTo(camera.position));
    pool.forEach((p, i) => { const l = lit[i]; p.intensity = l ? 5 : 0; if (l) p.position.copy(l.p).add(new THREE.Vector3(0, 0, 0)); });
    if (s.houseGlow) { pool[0].intensity = 4; pool[0].position.set(-3.4, 1.6, -6.4); }
    // props
    mori.visible = s.n >= 9;
    bench.position.set(s.n === 12 ? -4.3 : -7.0, .45, s.n === 12 ? -5.5 : -5.6);
    jer.position.copy(s.jerHome ? jerHome : new THREE.Vector3(4.95, 0, -.85));
    ember.intensity = night ? 1.2 * flick(t, 9) : 0; smoke.visible = s.look !== 'dusk';
    flies.visible = night; flies.userData.update(t); smoke.userData.update(t); mist.userData.update(t);
    // focus: on the subject, tilt band from the shot
    const fp = new THREE.Vector3(...(s.focus ?? cl));
    post.dof.focus = s.focusD ?? camera.position.distanceTo(fp); post.dof.aper = s.aper ?? 300; post.dof.maxCoc = 18;
    post.dof.tiltAmt = s.tilt ? 12 : 0; post.dof.tiltC = s.tilt ?? .5; post.dof.tiltW = .13; post.dof.tiltF = .35;
    ghostShadow.visible = !!(s.actors && s.actors.caster); caster.root.visible = false;
    if (s.jitter) for (const k of Object.keys(s.jitter)) { const S = { bayu, other, darmo, fig, caster, wPr, wLk }[k]; S.root.position.x += s.jitter[k]; }
    post.composer.render();
  }
  return { drawShot, SHOTS };
}

export async function start(W, H, ov, Q) {
  const world = await buildWorld(W, H, Q);
  if (Q.has('film')) { const { startFilm } = await import('./film.js'); await startFilm(world, ov, W, H); return; }
  window.DUR = SHOTS.length + 1;
  window.render = n => { const s = SHOTS[Math.max(1, Math.min(SHOTS.length, Math.round(n))) - 1]; world.drawShot(s, 3 + s.n * 1.7); drawUI(ov, s); };
  window.READY = true;
}
