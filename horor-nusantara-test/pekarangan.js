// Style-frame set: a village yard after maghrib. Bayu walks the dirt path with a teplok toward the old banyan;
// a white figure stands between its hanging roots by the sesajen; the joglo behind has one dim window.
// LOOK = 'nus' (Horor Nusantara) or 'base' (the 2.5D Pixel Art settings, for the side-by-side).
import * as THREE from 'three';
import { PPM, texOf, spriteMats, billboard, glow, mulberry } from './px.js';
import { mat, mesh, windowMat } from './kit.js';
import { particles, flick } from './fx.js';
import { forestGround, grassTuft, treeline, pathZ } from './forest_art.js';
import { makeBayu, makeFigure } from './chars_nus.js';
import { banana, bambooFence, sesajen, joglo, beringin } from './nus_art.js';

export const LOOKS = {
  nus: {
    bg: '#16241c', fog: '#1f3026', fogD: .034, hemiSky: '#5a7e66', hemiGnd: '#0a0d0b', hemiI: 1.9, moon: '#b4d2bc', moonI: 1.9,
    lampI: 11, lampCol: '#ffa448', winI: .9, figEm: '#c9dccd', figEmI: .45, red: true,
    ff: [1.4, 2.4, .8], mist: [.42, .58, .5], mistA: .16,
    exposure: 1.32, bloom: .7, thr: .8, vig: .8, sat: .8, contrast: .26, warm: 0,
    grass: ['#060a07', '#0c1610', '#132018', '#1b2e20', '#25402a'],
  },
  base: {
    bg: '#132540', fog: '#152a48', fogD: .04, hemiSky: '#34507e', hemiGnd: '#07090c', hemiI: 1.0, moon: '#86a4e0', moonI: 1.2,
    lampI: 14, lampCol: '#ffa648', winI: 2.2, figEm: '#ffffff', figEmI: .15, red: false,
    ff: [2.2, 2.8, .7], mist: [.5, .6, .8], mistA: 0,
    exposure: 1.2, bloom: .6, thr: .8, vig: .72, sat: 1.05, contrast: .28, warm: 0,
    grass: null,
  },
};

export function buildPekarangan(LOOK = 'nus', O = {}) {
  const L = LOOKS[LOOK], R = mulberry(17);
  const [SX, SZ] = O.vert ? [3.75, -.35] : [4.05, -.75];   // sesajen spot (closer to the figure in 9:16)
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(L.bg); scene.fog = new THREE.FogExp2(L.fog, L.fogD);

  // —— light: dim moon (shadows) + sky fill; the teplok is the key ——
  const moon = new THREE.DirectionalLight(L.moon, L.moonI); moon.position.set(-9, 20, 6); moon.target.position.set(0, 0, -1);
  moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -20, right: 20, top: 16, bottom: -16, near: 1, far: 60 }); moon.shadow.bias = -.0008; moon.shadow.normalBias = .03;
  scene.add(moon, moon.target, new THREE.HemisphereLight(L.hemiSky, L.hemiGnd, L.hemiI));

  // —— ground: dirt path through tired grass ——
  const GW = 44, GD = 30, GZ = -4;
  const gc = forestGround(GW * PPM, GD * PPM, (u, v) => [-GW / 2 + u * GW, GZ - GD / 2 + v * GD]);
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(GW, GD), new THREE.MeshStandardMaterial({ map: texOf(gc), roughness: .95 }));
  gnd.rotation.x = -Math.PI / 2; gnd.position.z = GZ; gnd.receiveShadow = true; scene.add(gnd);

  // —— the joglo, the bamboo fence, banana plants ——
  const house = joglo({ x: -5.2, z: -7.2, w: 8, d: 6.5 }); scene.add(house);
  windowMat().emissiveIntensity = L.winI;
  const fenceTex = texOf(bambooFence(9, 1.3));
  for (const [x, z, ry] of [[-6.2, -2.6, 0], [-.9, -2.9, -.08]]) { const f = billboard(fenceTex, 9, 1.3, { receive: true }); f.position.set(x, 0, z); f.rotation.y = ry; scene.add(f); }
  [[-9.4, -3.6, 3.4, 1], [-1.6, -4.2, 3.0, 2], [.9, -3.6, 2.6, 3], [-10.6, 1.6, 3.2, 4]].forEach(([x, z, s, sd]) => { const b = billboard(texOf(banana(sd)), s, s * 1.19); b.position.set(x, 0, z); scene.add(b); });

  // —— the banyan, sesajen at its foot ——
  beringin(scene, 4.6, -3.3, { seed: 7, barkCols: ['#121210', '#22211d', '#36342d', '#4c4940', '#646056', '#7e786c'], canopyCols: LOOK === 'nus' ? ['#08100b', '#122218', '#1e3424', '#2c4a32', '#3e6444', '#548058'] : ['#03070a', '#081210', '#0e1f19', '#163024', '#21432f', '#2f5a3c'] });
  const ses = sesajen(), sesB = billboard(texOf(ses.c), 1.2, .7, { em: texOf(ses.e), emCol: '#ffffff', emI: 1.6, shadow: false });
  sesB.position.set(SX, 0, SZ); sesB.rotation.x = -.35; scene.add(sesB);
  const emb = new THREE.PointLight('#ff8a3a', 1.2, 3, 2); emb.position.set(SX, .5, SZ + .3); scene.add(emb);
  const smoke = particles(40, (i, t, o) => { const k = (i / 40 + t * .05) % 1, sx = SX + (i % 2 ? .35 : -.35); o.x = sx + Math.sin(k * 9 + i) * .08 * k * 3; o.y = .35 + k * 2.6; o.z = SZ + .05; o.a = (1 - k) * .22; o.s = .06 + k * .25; o.r = .75; o.g = .8; o.b = .78; }, { soft: 1, blend: THREE.NormalBlending });
  scene.add(smoke);

  // —— grass tufts ——
  const tex = [grassTuft(18, 12, 4), grassTuft(20, 14, 9)].map(c => texOf(c));
  tex.forEach(t => { const M = spriteMats(t, null), geo = new THREE.PlaneGeometry(.75, .5).translate(0, .25, 0), im = new THREE.InstancedMesh(geo, M.m, 90); im.castShadow = true; im.customDepthMaterial = M.depth;
    const o3 = new THREE.Object3D(); for (let i = 0; i < 90; i++) { let x, z; do { x = -14 + R() * 28; z = -6 + R() * 11; } while (Math.abs(z - pathZ(x)) < .9); o3.position.set(x, 0, z); o3.scale.setScalar(.8 + R() * .7); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); } scene.add(im); });

  // —— distant bamboo grove / treeline ——
  const tl = new THREE.Mesh(new THREE.PlaneGeometry(80, 14).translate(0, 7, 0), new THREE.MeshBasicMaterial({ map: texOf(treeline(240, 42, 5)), transparent: true, alphaTest: .5, fog: true })); tl.position.set(0, 0, -17); scene.add(tl);

  // —— Bayu + teplok ——
  const bayu = makeBayu(); scene.add(bayu.root);
  bayu.mesh.material.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = min(outgoingLight, diffuseColor.rgb * 1.35 + totalEmissiveRadiance);\n#include <opaque_fragment>'); };
  bayu.mesh.material.customProgramCacheKey = () => 'bayuCap'; bayu.mesh.material.needsUpdate = true;
  const lamp = new THREE.PointLight(L.lampCol, L.lampI, 15, 1.3); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -.003; lamp.shadow.camera.near = .08; scene.add(lamp);
  const lampG = glow('#ffc070', 1.0, 1.1), lampG2 = glow('#ff9a40', 3.6, .3); scene.add(lampG, lampG2);
  const fill = new THREE.PointLight('#8fa6b8', 1.0, 6, 2); scene.add(fill);

  // —— the figure: between the roots, no shadow ——
  const fig = makeFigure({ emCol: L.figEm, emI: L.figEmI }); fig.frame(L.red ? 'stand' : 'standDark'); scene.add(fig.root);
  const eyeG = glow('#ff2a1a', .14, L.red ? 1.1 : 0); scene.add(eyeG);

  // —— kunang-kunang + low ground mist ——
  const FF = [...Array(L.red ? 16 : 50)].map(() => [-12 + R() * 24, .3 + R() * 2.2, -5 + R() * 8, R() * 20, .5 + R()]);
  const flies = particles(FF.length, (i, t, o) => { const f = FF[i]; o.x = f[0] + Math.sin(t * .31 * f[4] + f[3]) * 1.1; o.y = f[1] + Math.sin(t * .47 + f[3]) * .35; o.z = f[2] + Math.cos(t * .23 * f[4] + f[3]) * .7;
    const bl = Math.max(0, Math.sin(t * (.9 + f[4] * .6) + f[3] * 3)); o.a = .15 + Math.pow(bl, 3) * 1.5; o.s = .1; [o.r, o.g, o.b] = L.ff; }, { soft: 1 });
  scene.add(flies);
  const MI = [...Array(70)].map(() => [-14 + R() * 28, .15 + R() * .5, -7 + R() * 10, R() * 10]);
  const mist = particles(MI.length, (i, t, o) => { const m = MI[i]; o.x = m[0] + t * .12 + Math.sin(t * .1 + m[3]) * .6; o.y = m[1]; o.z = m[2]; o.a = L.mistA * (.6 + .4 * Math.sin(t * .3 + m[3])); o.s = 3.2; [o.r, o.g, o.b] = L.mist; }, { soft: 1, blend: THREE.NormalBlending });
  scene.add(mist);

  function update(t, cam, post, renderer) {
    // 16:9: wide high 3/4. 9:16: same angle, taller lens, so the banyan canopy and the joglo roof stack above the pair
    if (O.vert) { cam.fov = 44; cam.updateProjectionMatrix(); cam.position.set(1.7, 6.2, 9.6); cam.lookAt(1.75, 1.15, -1.4); }
    else { cam.fov = 30; cam.updateProjectionMatrix(); cam.position.set(.4, 7.0, 12.6); cam.lookAt(.5, .9, -1.2); }
    const bx = O.vert ? .15 : -1.6, bz = pathZ(bx) * .9;
    bayu.root.position.set(bx, 0, bz); bayu.frame('w1'); bayu.face(cam);
    const lp = bayu.lampPos('w1'), toCam = cam.position.clone().sub(lp).setY(0).normalize();
    const fk = LOOK === 'nus' ? 1 + .16 * Math.sin(t * 17.3) * Math.sin(t * 5.1) - .08 : flick(t, 3);
    lamp.position.copy(lp).addScaledVector(toCam, .42); lamp.intensity = L.lampI * fk;
    lampG.position.copy(lp).addScaledVector(toCam, .05); lampG2.position.copy(lampG.position); lampG2.material.opacity = .3 * fk;
    fill.position.set(bx - .6, 1.7, bz + 1.6);
    fig.root.position.set(2.75, 0, -.95); fig.face(cam);
    eyeG.position.copy(fig.eyePos()).addScaledVector(toCam, .06);
    emb.intensity = 1.2 * flick(t, 9);
    smoke.userData.update(t); flies.userData.update(t); mist.userData.update(t);
    renderer.toneMappingExposure = L.exposure; post.bloom.strength = L.bloom; post.bloom.threshold = L.thr;
    const V = post.vig.uniforms; V.amt.value = L.vig; V.sat.value = L.sat; V.contrast.value = L.contrast; V.warm.value = L.warm;
    post.dof.focus = cam.position.distanceTo(new THREE.Vector3(bx + 2, .8, bz - .6)); post.dof.aper = 360; post.dof.maxCoc = 22;
    // tilt-shift band across Bayu and the figure
    post.dof.tiltAmt = 12; post.dof.tiltC = O.vert ? .56 : .45; post.dof.tiltW = .13; post.dof.tiltF = .35; post.dof.maxCoc = 18;
  }
  return { scene, update };
}
