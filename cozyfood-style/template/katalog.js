import { THREE, makeWorld, aim, group, put, U, cel, mesh } from './engine.js';
import * as P from './props.js'; import * as F from './food.js'; import * as X from './fx.js'; import { hand, GRIP } from './hand.js';
export const DURATION = 10;
export async function build(canvas, o) {
  const w = makeWorld(canvas, o), S = [];
  { const s = new THREE.Scene(); s.add(X.pond({ y: -.5 })); const st = P.stove(), p = P.pot(); p.position.y = .86; s.add(st, p, put(F.soup(.875), [0, 1.52, 0])); s.add(put(P.deck({ n: 7 }), [3.2, .1, -3.2], [0, .5, 0]), put(P.deck({ n: 12, len: 9 }), [0, -.02, .6], [0, .12, 0]));
    const l = P.log(1.9, .2, 2); put(l, [-.75, .32, 1.35], [0, 1.05, .12]); const l2 = P.log(1.7, .15, 5); put(l2, [-.25, .26, 1.5], [0, 1.35, .10]); s.add(l, l2); for (let i = 0; i < 5; i++) s.add(put(X.flame(.8, .85, i), [-.9 + i * .35, .15, .55 + (i % 2) * .15])); s.add(put(X.glow(2.6, 1.6), [-.4, .5, 1.1]));
    const h = hand('claw', { arm: 3 }); put(h, [1.6, 3.2, -.4], [0, Math.PI - .5, -.5], .85); s.add(h);
    S.push([s, () => { aim(w, [0, 5.2, 5.0], [0, .95, .15], 33); U.uFire.value[0].set(-.3, .5, .9, 1.1); }, [0, .6, 0]]); }
  { const s = new THREE.Scene(); s.add(X.pond({ y: -1.5 }), put(P.deck({ n: 12, len: 9 }), [0, 0, 0])); const a = F.prawn({ meat: false }), b = F.prawn({ seed: 2, meat: true }), c = F.prawn({ seed: 3, claws: false }); const bt = F.butter(1); c.add(bt); bt.userData.brown(.8); c.userData.set(1, .7); put(a, [0, .5, -1.1], [0, -.2, 0]); put(b, [0, .5, 0], [0, -.2, 0]); put(c, [0, .5, 1.1], [0, -.2, 0]); s.add(a, b, c);
    S.push([s, () => { aim(w, [1.2, 4.2, 4.6], [0, .3, 0], 34); U.uFire.value[0].w = 0; }, [0, 0, 0]]); }
  { const s = new THREE.Scene(); s.add(X.pond({ y: -1.5 }), put(P.deck({ n: 12, len: 9 }), [0, 0, 0])); Object.keys(GRIP).forEach((g, i) => { const h = hand(g, { arm: 1.0 }); put(h, [-1.5 + (i % 2) * 2.3, 1.0, -2.2 + Math.floor(i / 2) * 1.9], [.35, .2, 0], .85); s.add(h); });
    S.push([s, () => { aim(w, [.6, 6.5, 5.0], [.3, .6, 0], 38); }, [0, 0, 0]]); }
  { const s = new THREE.Scene(); s.add(X.pond({ y: -1.5 }), put(P.deck({ n: 12, len: 9 }), [0, 0, 0])); const g = P.grill(); put(g, [.2, .1, -2.6], [0, .4, 0], .8); const c = F.choysum({}); put(c, [-.4, .35, 1.6], [-1.45, 0, 0]); const k = P.knife(); put(k, [-.6, .2, 2.4]); const b = P.bowl(.6, .42, { out: '#EEE', pat: 'delft' }); put(b, [1.3, 0, .4]); const br = P.brush(); put(br, [1.6, .5, 1.8], [0, 0, -.4], .7); s.add(g, c, k, b, br, put(P.bamboo(7), [-2.6, -1, -4]), put(P.bench(), [-3.4, -1, -3.2]));
    S.push([s, () => { aim(w, [0, 4.2, 6.6], [0, .6, 0], 36); U.uFire.value[0].set(.2, .8, -2.6, .7); }, [0, 0, 0]]); }
  return t => { const [s, f, l] = S[Math.floor(t) % S.length]; f(t); w.render(s, t, l); };
}
