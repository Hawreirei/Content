// Sirup Merah — the film. window.render(t) turns timeline.json into a shot configuration for board.js drawShot
// plus the overlay state for ui.js drawUI. Everything is a function of t.
import { drawUI } from './ui.js';
import { SPOT } from './shots.js';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const lerp3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const h1 = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const dolly = (cam, k) => [lerp3(cam[0], cam[1], k), cam[1], cam[2]];
const tremor = (t, a = 3) => { const q = Math.floor(t * 12); return [a * (h1(q) - .5) * 2, a * (h1(q + 7) - .5) * 2]; };
const step = (t, fps = 3.6) => Math.floor(t * fps) % 2 ? 2 : 1;   // walk / run cycle, stepped like the sprites
// along a polyline of [x, y, z] points at speed v (m/s), from time 0
function along(pts, v, t) {
  let d = Math.max(0, t * v);
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[2] - a[2]); if (d <= l) return lerp3(a, b, d / l); d -= l; }
  return pts[pts.length - 1];
}
// the players: each runs back and forth on its own line; after `stop` (s) they stand
function field(t, stop = 1e9, n = 7) {
  return SPOT.FIELD.slice(0, n).map(([x, z, f, fl], i) => {
    const ph = i * 1.7, run = t < stop, k = run ? t : stop;
    const dx = Math.sin(k * .55 + ph) * 3.2, dz = Math.sin(k * .37 + ph * 2) * 1.6, dir = Math.cos(k * .55 + ph) >= 0;
    return [x + dx, z + dz, f[0] + (run ? step(t + i * .13, 4.2) : 2), !dir];
  });
}
const WALK = [SPOT.DOOR, [-7.0, 0, -17.0], [-3.4, 0, -15.0], [-1.2, 0, -14.3]];

export async function startFilm(world, ov, W, H) {
  const TL = await (await fetch('timeline.json')).json();
  const base = Object.fromEntries(world.SHOTS.map(s => [s.n, s]));
  const one = (type, k = 0) => (TL.ev.filter(e => e.type === type)[k] || {}).t;
  const VO = Object.fromEntries(TL.vo.map(v => [v.id, v]));
  const speaking = (id, t, pad = 0) => { const v = VO[id]; return t > v.t - pad && t < v.t + v.d + pad; };

  function shotState(t) {
    const sh = TL.shots.find(s => t >= s.a && t < s.b) || TL.shots[TL.shots.length - 1];
    const lt = t - sh.a, len = sh.b - sh.a, u = clamp(lt / len);
    const b = base[sh.n], s = { ...b, actors: { ...(b.actors || {}) } }, ui = { ...(b.ui || {}) };
    if (b.ui?.cu) ui.cu = { ...b.ui.cu };
    delete ui.sub; delete ui.dlg;
    switch (sh.n) {
      case 1: s.players = field(t, one('whistle') + .8); s.cam = dolly(b.cam, .06 * ss(u)); break;
      case 2: case 25: {
        const who = sh.n === 2 ? 'dimas' : 'riko', d0 = one('door', sh.n === 2 ? 0 : 1) - sh.a;
        s.door = ss(seg(lt, d0, d0 + .6));
        const p = along(WALK, 1.15, lt - d0 - .5); s.actors.laras = [...p, 'walk' + step(lt)];
        if (lt < d0 + .5) s.actors.laras = [...SPOT.DOOR, 'walk1'];
        s.actors[who] = [...SPOT.D, 'sit', 1];
        s.cam = dolly(b.cam, .05 * ss(u)); break;
      }
      case 3: case 26: ui.cu.z = lerp(1, 1.06, ss(u)); break;
      case 4: ui.cu.z = lerp(1.05, 1, ss(u)); ui.titleA = ss(seg(lt, 0, .4)) * (1 - ss(seg(lt, len - .5, len))); ui.drip = ss(seg(lt, .2, 2.4)); break;
      case 5: s.actors.dimas[3] = lt > len * .5 ? 'sitDrink' : 'sitHold'; s.cam = dolly(b.cam, .04 * ss(u)); break;
      case 6: ui.cu.z = lerp(1, 1.1, ss(u)); break;
      case 7: { const x = lerp(-3.6, -.8, u); s.actors.laras = [x, 0, -11.8, 'walk' + step(lt)]; break; }
      case 8: case 23: s.cam = dolly(b.cam, .08 * ss(u)); break;
      case 9: s.actors.riko[3] = speaking('R01', t, .1) ? 'sitTease' : 'sit'; break;
      case 10: s.actors.riko[3] = t < VO.R02.t + 1.6 && t > VO.R02.t - .2 ? 'sitLaugh' : 'sit'; break;
      case 11: s.cam = [b.cam[0], b.cam[1], lerp(17, 13.5, ss(u))]; break;
      case 12: case 13: case 14: s.cam = dolly(b.cam, .05 * ss(u)); break;
      case 15: { const x = lerp(SPOT.IX + .9, SPOT.IX + 2.7, ss(seg(lt, .2, len))); s.actors.laras = [x, 0, lerp(.2, .6, u), 'walkIn' + step(lt)]; break; }
      case 16: ui.cu.x = lerp(.22, .5, ss(u)); break;
      case 17: ui.cu.z = lerp(1.15, 1.55, ss(u)); [ui.jx, ui.jy] = tremor(t, 1.5); break;
      case 18: { const c0 = one('cloth') - sh.a; s.cloth = 1 - ss(seg(lt, c0 - .1, c0 + .35)); if (lt > c0 + .35) { s.cloth = 0; s.clothOnFloor = 1; } s.actors.dimas[3] = lt > c0 - .6 && lt < c0 + .5 ? 'reach' : 'stand'; [ui.jx, ui.jy] = tremor(t, 2); break; }
      case 19: ui.cu.z = lerp(1, 1.08, ss(u)); [ui.jx, ui.jy] = tremor(t, 2.5); break;
      case 20: ui.cu.z = lerp(1, 1.05, ss(u)); break;
      case 21: ui.cardA = ss(seg(lt, .3, .9)) * (1 - ss(seg(lt, len - .6, len - .1))); break;
      case 22: s.players = field(t, one('whistle', 1) + .6, 5); break;
      case 24: ui.cu.z = lerp(1, 1.3, ss(u)); ui.cu.x = .5; ui.cu.y = lerp(.5, .72, ss(u)); break;
      case 27: s.actors.riko[3] = 'sitHold'; s.cam = dolly(b.cam, .05 * ss(u)); break;
      case 28: ui.cu.z = lerp(1.6, 3.6, ss(u) ** 1.4); break;
      case 99: ui.endA = ss(seg(lt, .3, 1.1)); break;
    }
    return { sh, s, ui, lt, u };
  }

  function overlay(t, sh, o) {
    for (const v of TL.vo) {
      const end = v.t + Math.max(1.8, v.d + .6), a = v.kind === 'dlg' ? .25 : .15;
      if (t < v.t - a || t >= end + .2) continue;
      if (v.kind === 'vo') { o.sub = { text: v.text }; o.subA = ss(seg(t, v.t - .15, v.t + .15)) * (1 - ss(seg(t, end - .05, end + .2))); }
      else { o.dlg = { who: v.who, text: v.text }; o.dlgA = ss(seg(t, v.t - .25, v.t + .05)) * (1 - ss(seg(t, end - .05, end + .25))); o.dlgShown = Math.floor(v.text.length * clamp((t - v.t + .05) / (v.d * .92))); }
    }
    // fades: in from black; short dips into the night and into "weeks later"; black after the mirror; out at the end
    let black = Math.max(o.black ?? 0, 1 - ss(seg(t, 0, .8)));
    for (const s of TL.shots) { if (![12, 22, 3].includes(s.n)) continue; if (Math.abs(t - s.a) < .3) black = Math.max(black, 1 - Math.abs(t - s.a) / .3); }
    if (sh.n === 0 || sh.n === 21 || sh.n === 99) black = 1;
    o.black = Math.max(black, sh.n === 99 ? 1 : 0);
    if (o.endA != null) o.end = o.endA > 0;
    if (sh.n === 99) o.endA = o.endA * (1 - ss(seg(t, TL.dur - .7, TL.dur - .05)));
    return o;
  }

  window.DUR = TL.dur;
  window.EV = TL.ev;
  window.render = t => {
    const { sh, s, ui } = shotState(t);
    if (s.cam) world.drawShot(s, t); else world.drawShot({ ...s, cam: null }, t);
    drawUI(ov, overlay(t, sh, ui));
  };
  window.READY = true;
}
