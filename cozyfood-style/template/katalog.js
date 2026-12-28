// Isi kotak alat: node render.mjs . --film katalog --at 0.5,1.5,2.5,3.5 --ss 1 --sheet katalog
import { THREE, makeWorld, aim, group, put, U, col } from './engine.js';
import * as P from './props.js'; import * as F from './food.js'; import * as X from './fx.js'; import * as S from './set.js'; import { hand, GRIP } from './hand.js';
export const DURATION = 4;
const PI = Math.PI, base = () => { const s = new THREE.Scene(); s.add(S.pond({ y: -1.5 }), put(S.deck({ n: 16, len: 11 }), [0, -.02, 0], [0, .12, 0])); return s; };
const P0 = [
  () => { // 0 alat besar: tungku + kendi, panggangan, keranjang, baskom
    const s = base(), st = P.stove(), p = put(P.pot(), [0, P.POTY, 0]), k = group(st, p, put(F.soup(.86), [0, P.LV, 0]), put(X.fireRing(.86, .3, 1), [0, .55, 0])); s.add(put(k, [-1.25, 0, -.6], [0, .5, 0], .72));
    s.add(put(P.grill(2.2, 1.3, .6), [1.35, .72, -1.2], [0, .4, 0], .72), put(P.basket(1.0, .7, .9), [1.35, 0, 1.0], null, .62), put(P.basin(1.0, .5), [-1.25, 0, 1.5], null, .85), put(P.lid(), [0, .02, 2.3], null, .5)); return [s, [0, 6.6, 6.6], [0, .3, .1], 34]; },
  () => { // 1 alat tangan dan wadah
    const s = base(); s.add(put(P.board(2.2, 1.5, .16), [-.95, 0, -1.3], [0, .2, 0]), put(P.knife(1.5, .5), [-.3, .22, -1.2], [-PI / 2, 0, .1]), put(P.spoon(1.5, .22, {}), [-1.6, .16, .5], [0, -.3, 0]), put(P.ladle(.34), [.4, .3, .5], [0, -.2, 0], .7), put(P.brush(), [1.6, .16, 1.0], [-PI / 2, 0, .3], .6), put(P.tongs(.3), [-1.7, .12, 1.5], [0, .15, 0], .7), put(P.bottle(), [1.6, 0, -1.4]), put(P.bowl(.5, .4, {}), [.7, 0, 1.9]), put(P.plate(1.3, .9), [-.7, 0, 2.5], null, .8)); return [s, [0, 6.8, 6.4], [0, .1, .4], 36]; },
  () => { // 2 udang: mentah, dikupas, matang, gosong + sayur
    const s = base(); [[0, 0], [.5, 0], [1, .1], [1, .8]].forEach(([c, g], i) => { const p = F.prawn({ seed: 3 + i, meat: i > 0, claws: i === 0, bend: .5 }); p.userData.set(c, g); if (i) { const b = F.butter(p.userData.S, i); p.add(b); b.userData.grow(1); b.userData.brown(g); } s.add(put(p, [.1, .34, -1.9 + i * .92], [0, .12, 0], .82)); });
    s.add(put(F.choysum({}), [-1.9, .3, 2.2], [0, 0, -PI / 2], .6)); return [s, [0, 6.4, 6.0], [0, .2, -.1], 38]; },
  () => { // 3 enam genggaman
    const s = base(); Object.keys(GRIP).forEach((g, i) => s.add(put(hand(g, { arm: 1.0 }), [-1.0 + (i % 2) * 2.1, .9, -1.9 + Math.floor(i / 2) * 1.8], [.35, .2, 0], .8))); return [s, [.2, 6.8, 5.6], [.1, .5, 0], 38]; },
];
export async function build(canvas, o) {
  const w = makeWorld(canvas, o), C = []; U.uSun.value.set(.55, .78, .26).normalize(); U.uLit.value.copy(col('#FFF1D8')); U.uShT.value.copy(col('#696771'));
  return t => { const i = Math.floor(t) % P0.length, [s, p, l, f] = C[i] = C[i] || P0[i](); aim(w, p, l, f); U.uTime.value = t; U.uFire.value.forEach(q => q.w = 0); s.updateMatrixWorld(true); w.render(s, t, { lut: 'close', look: [0, .3, 0], box: 4.2, dof: [30, 60, 0], haze: [40, .01, 0] }); };
}
