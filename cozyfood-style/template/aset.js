// Lembar aset: setiap bahan dari utuh → irisan → detail. node render.mjs . --film aset --at 0.5,1.5 --ss 1 --sheet aset
import { THREE, V, makeWorld, aim, group, put, U, col, mesh, rng } from './engine.js';
import * as P from './props.js'; import * as S from './set.js'; import * as C from './potong.js'; import * as Y from './sayur.js';
import { hand, place, hold, gripRod, GRIP } from './hand.js';
export const DURATION = 6; const PI = Math.PI;
const base = () => { const s = new THREE.Scene(); s.add(S.pond({ y: -1.5 }), put(P.board(5.2, 7.2, .2), [0, -.2, 0])); return s; };
const urai = (O, M, a0, n, th, gap, o = {}) => { const g = group(); for (let i = 0; i < n; i++) { const z = a0 - i * th; g.add(put(mesh(C.irisan(O, z - th, z, o), M), [0, 0, (n / 2 - i) * gap])); } return g; };
const P0 = [
  () => { const s = base(), rows = [[C.merah(.42, .95), C.merahM(), -1.65, .0], [C.putih(.32, .7), C.putihM(), -.55, .24], [C.batang(0, 0, .15), C.batangM(), .45, .15]];
    for (const [O, M, x, y] of rows) { s.add(put(mesh(C.irisan(O, -.9, 0, { nu: 60, nv: 30 }), M), [x, y, -1.9])); s.add(put(urai(O, M, 0, 6, .13, 0, { nu: 60 }), [x, y, -.55])); s.add(put(urai(O, M, 0, 6, .13, .30, { nu: 60 }), [x, y, 1.05])); }
    s.add(put(C.cabai(1, () => ({ p: [0, 0, 0], s: [.13, .13, 1.0] })), [1.45, .13, -2.2]), C.cabai(6, i => ({ p: [1.45, .13, -1.0 + i * .12], s: [.13, .13, .118] })), C.cabai(6, i => ({ p: [1.45, .13, .3 + i * .28], s: [.13, .13, .118] })));
    return [s, [0, 5.6, 5.4], [0, .1, .1], 40]; },
  () => { const s = base(), o = { n: 7, seed: 3 }; s.add(put(Y.sawi(o), [-1.0, .35, 1.1], [-PI / 2 + .0, 0, 0], .95)); const k = Y.sawi({ ...o, cut: [[0, 1, 0], .60] }); k.userData.bawah.position.y = -.28; s.add(put(k, [1.0, .35, 1.1], [-PI / 2, 0, 0], .95)); return [s, [0, 6.4, 4.6], [0, .1, 0], 40]; },
  () => { const s = base(), g = C.golok(); s.add(put(g, [-.9, .2, 1.2], [-.5, 0, 0])); s.add(put(Y.kembang({ H: 1.0 }), [-1.2, 0, 0], [-.6, 0, 0], 1.2), put(mesh(Y.daunGeo({ hue: .3 }), Y.daunM()), [.3, .3, .6], [-1.1, 0, 0], 1.2), put(mesh(Y.daunGeo({ hue: .9, seed: 4 }), Y.daunM()), [1.3, .3, .6], [-1.1, 0, 0], 1.2)); return [s, [0, 4.0, 5.4], [0, .5, .2], 40]; },
  () => { const s = base(); Object.keys(GRIP).slice(0, 9).forEach((g, i) => { const h = hand(g, { side: 'L', arm: 1.6 }); s.add(h); place(h, [-1.5 + (i % 2) * 1.9, 1.0, -2.0 + Math.floor(i / 2) * 1.35], [.92, -.25, .10], [.0, -1, .0], .72); }); return [s, [0, 5.2, 6.2], [0, .5, .3], 40]; },
  () => { const s = base(); [['fist', 'L', [.55, -.25, -.75], [.25, -.85, .35]], ['knife', 'L', [.75, -.25, -.55], [.15, -.9, .35]], ['fist', 'R', [.45, -.85, .1], [0, -.1, -1]], ['knife', 'R', [.6, -.75, .1], [.1, .1, -1]], ['fist', 'R', [.70, -.50, .35], [-.2, -.6, -.8]], ['fist', 'L', [.75, .1, -.6], [.5, -.6, .6]]].forEach(([g, side, f, p], i) => { const x = -1.0 + (i % 2) * 2.3, y = .15, z = -2.0 + Math.floor(i / 2) * 1.9, k = put(C.golok(1.2, .70), [x, y, z], [-.35, 0, 0]), h = hand(g, { side, arm: 1.6 }); s.add(k, h); k.updateMatrix(); const c = V(-.24, .45, 0).applyMatrix4(k.matrix); hold(h, [c.x, c.y, c.z], f, p, .70); }); return [s, [0, 5.4, 5.6], [0, .3, .2], 42]; },
];
export async function build(canvas, o) { const w = makeWorld(canvas, o), Q = []; U.uSun.value.set(.55, .78, .26).normalize(); U.uLit.value.copy(col('#FFF1D8')); U.uShT.value.copy(col('#696771'));
  return t => { const i = Math.floor(t) % P0.length, [s, p, l, f] = Q[i] = Q[i] || P0[i](); aim(w, p, l, f); U.uTime.value = t; U.uFire.value.forEach(q => q.w = 0); s.updateMatrixWorld(true); w.render(s, t, { lut: 'close', look: [0, .3, 0], box: 4.4, dof: [30, 60, 0], haze: [40, .01, 0] }); }; }
