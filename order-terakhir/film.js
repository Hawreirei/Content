// Order Terakhir — the film. window.render(t) turns timeline.json into a shot configuration for board.js drawShot
// plus the overlay state for ui.js drawUI. Everything is a function of t.
import { drawUI } from './ui.js';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const lerp3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const h1 = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const dolly = (cam, k) => [lerp3(cam[0], cam[1], k), cam[1], cam[2]];
const shift = (cam, dx) => [[cam[0][0] + dx, cam[0][1], cam[0][2]], [cam[1][0] + dx, cam[1][1], cam[1][2]], cam[2]];
// a hand-held phone: small slow drift, plus a tremor when he is shaken (stepped at 12 fps like the sprites)
const drift = (t, a = 4) => [a * Math.sin(t * .9), a * .6 * Math.sin(t * 1.3 + 1)];
const tremor = (t, a = 3) => { const q = Math.floor(t * 12); return [a * (h1(q) - .5) * 2, a * (h1(q + 7) - .5) * 2]; };

export async function startFilm(world, ov, W, H) {
  const TL = await (await fetch('timeline.json')).json();
  const base = Object.fromEntries(world.SHOTS.map(s => [s.n, s]));
  const one = type => (TL.ev.find(e => e.type === type) || {}).t;
  const VO = Object.fromEntries(TL.vo.map(v => [v.id, v]));

  function shotState(t) {
    const sh = TL.shots.find(s => t >= s.a && t < s.b) || TL.shots[TL.shots.length - 1];
    const lt = t - sh.a, u = clamp(lt / (sh.b - sh.a));
    if (sh.n === 0) return { sh, s: null, ui: {} };
    const b = base[sh.n], s = { ...b, actors: { ...(b.actors || {}) } }, ui = { ...(b.ui || {}) };
    delete ui.sub; delete ui.dlg;   // subtitles and dialogue come from the VO timing below
    switch (sh.n) {
      case 1: {   // riding: the road comes at us; the phone pings
        const x = 7 * lt; s.cam = [[b.cam[0][0] + x, b.cam[0][1] + .02 * Math.sin(lt * 9), b.cam[0][2]], [b.cam[1][0] + x, b.cam[1][1], b.cam[1][2]], b.cam[2]];
        ui.popup = ss(seg(t, one('notif'), one('notif') + .35)); [ui.jx, ui.jy] = [0, 3 * Math.sin(lt * 9)];
        break;
      }
      case 2: s.actors.motor = [-47 + 5.5 * lt, 0, -1.8, 'solo']; ui.titleA = ss(seg(lt, .15, .8)) * (1 - ss(seg(lt, sh.b - sh.a - .6, sh.b - sh.a - .1))); break;
      case 3: {
        const k = clamp(lt / 2.2); s.actors.motor = [lerp(-33, -25.8, 1 - (1 - k) * (1 - k)), 0, -3.0, 'solo'];
        s.actors.woman = [...b.actors.woman]; s.actors.woman[3] = Math.floor(lt / 1.1) % 2 ? 'phone' : 'look';
        s.cam = dolly(b.cam, .05 * ss(u)); break;
      }
      case 4: s.cam = dolly(b.cam, .06 * ss(u)); ui.phA = ss(seg(lt, 0, .3)); [ui.jx, ui.jy] = drift(t); break;
      case 5: s.cam = dolly(b.cam, .1 * ss(u)); break;
      case 6: {   // riding alongside; she leans in for the whisper
        const dx = 8 * lt; s.cam = shift(b.cam, dx); s.focus = [-5.2 + dx, 1.3, -1.8];
        const p = VO.P02, lean = t > p.t - .5 && t < p.t + p.d + .3;
        s.actors.motor = [-5.2 + dx, .01 * Math.sin(lt * 14), -1.8, lean ? 'duoLean' : 'duo']; break;
      }
      case 7: s.cam = shift(b.cam, 9 * lt); [ui.jx, ui.jy] = tremor(t, 2.5); break;
      case 8: {
        s.actors.motor = [300.5 + 1.6 * lt, .015 * Math.abs(Math.sin(lt * 6)), -.2, 'duo'];
        const fl = lt > 2.2; s.follower = fl ? [291.5, .95, -.3] : null; break;
      }
      case 9: s.cam = shift(b.cam, 1.6 * lt); [ui.jx, ui.jy] = tremor(t, 3); break;
      case 10: {
        const k = clamp((t - one('anto_arrive')) / 1.3); s.actors.anto = [lerp(27.5, 34.3, 1 - (1 - k) * (1 - k)), 0, -.55, 'stop'];
        s.cam = dolly(b.cam, .08 * ss(u)); break;
      }
      case 11: [ui.jx, ui.jy] = tremor(t, 5); break;
      case 12: ui.phW = lerp(.6, .66, ss(u)); ui.phY = lerp(330, 300, ss(u)); [ui.jx, ui.jy] = tremor(t, 2); break;
      case 13: [ui.jx, ui.jy] = tremor(t, 1.5); break;
      case 14: {
        const g = t >= one('green'); s.signal = g ? 'green' : 'red'; ui.mirror = g ? 'stare' : 'away'; ui.tint = g ? 'green' : 'red';
        [ui.jx, ui.jy] = g ? [0, 0] : tremor(t, 1.5); break;   // when she speaks, nothing moves
      }
      case 15: s.cam = dolly(b.cam, .05 * ss(u)); break;
      case 16: ui.phA = ss(seg(lt, .3, .6)); [ui.jx, ui.jy] = tremor(t, 2.5); break;
      case 17: [ui.jx, ui.jy] = tremor(t, 2.5); break;
      case 18: ui.dim = 0; ui.refl = ss(seg(lt, .4, 2.0)); ui.black = .55 * ss(seg(lt, .4, 1.4)); ui.endA = ss(seg(lt, 1.2, 2.2)); [ui.jx, ui.jy] = tremor(t, 1); break;
    }
    return { sh, s, ui, lt, u };
  }

  function overlay(t, sh, o) {
    for (const v of TL.vo) {   // narration: subtitle, held at least max(1.8 s, speech + 0.6 s)
      if (v.kind === 'dlg') continue;
      const end = v.t + Math.max(1.8, v.d + .6);
      if (t >= v.t - .15 && t < end + .2) { o.sub = { kind: v.kind, text: v.text }; o.subA = ss(seg(t, v.t - .15, v.t + .15)) * (1 - ss(seg(t, end - .05, end + .2))); if (sh.n === 1) o.subY = 360; }
    }
    for (const v of TL.vo) {   // dialogue boxes, typed over 92 % of the voice
      if (v.kind !== 'dlg') continue;
      const end = v.t + Math.max(1.8, v.d + .6);
      if (t >= v.t - .25 && t < end + .25) {
        o.dlg = { who: v.who, text: v.text }; o.dlgA = ss(seg(t, v.t - .25, v.t + .05)) * (1 - ss(seg(t, end - .05, end + .25)));
        o.dlgShown = Math.floor(v.text.length * clamp((t - v.t + .05) / (v.d * .92)));
      }
    }
    // fades: in from black, short dips into the slower shots, hard cuts elsewhere (it is a chase); the black after the horn; out at the end
    let black = Math.max(o.black ?? 0, 1 - ss(seg(t, 0, .7)));
    for (const s of TL.shots) {
      if (s.a === 0 || ![2, 3, 15, 16].includes(s.n)) continue;
      if (Math.abs(t - s.a) < .2) black = Math.max(black, 1 - Math.abs(t - s.a) / .2);
    }
    if (sh.n === 0) black = 1;
    o.black = Math.max(black, ss(seg(t, TL.dur - 1.0, TL.dur - .1)));
    if (o.endA != null) o.end = o.endA > 0;
    return o;
  }

  window.DUR = TL.dur;
  window.EV = TL.ev;
  window.render = t => {
    const { sh, s, ui } = shotState(t);
    if (s) world.drawShot(s, t);
    drawUI(ov, overlay(t, sh, ui));
  };
  window.READY = true;
}
