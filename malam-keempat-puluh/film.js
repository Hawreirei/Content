// Malam Keempat Puluh — the film. window.render(t) turns the timeline (timeline.json) into a shot configuration for the
// storyboard renderer (board.js drawShot) plus the overlay state (ui.js drawUI). Everything is a function of t.
import { drawUI } from './ui.js';
import { pathZ } from './forest_art.js';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const lerp3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const h1 = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

// dolly: move the camera toward (k > 0) its look-at point along the line between them
const dolly = (cam, k) => [lerp3(cam[0], cam[1], k), cam[1], cam[2]];

export async function startFilm(world, ov, W, H) {
  const TL = await (await fetch('timeline.json')).json();
  const base = Object.fromEntries(world.SHOTS.map(s => [s.n, s]));
  const evAt = type => TL.ev.filter(e => e.type === type);
  const lampOuts = evAt('lamp_out'), flickers = evAt('flicker');
  const one = type => (evAt(type)[0] || {}).t;

  // ragged oil-lamp flicker, stepped at 12 fps like the sprites; returns ~0.75..1.1
  const flame = t => { const q = Math.floor(t * 12); return .92 + .1 * Math.sin(q * 1.7) * Math.sin(q * .37) + .06 * (h1(q) - .5); };
  // the shiver of someone who doesn't dare move (on twos)
  const shiver = (t, a = .006) => a * Math.sin(Math.floor(t * 12) * 2.3) + a * .6 * (h1(Math.floor(t * 12) + 9) - .5);

  function shotState(t) {
    const sh = TL.shots.find(s => t >= s.a && t < s.b) || TL.shots[TL.shots.length - 1];
    const lt = t - sh.a, u = clamp(lt / (sh.b - sh.a));
    if (sh.n === 0) return { sh, s: null };
    const b = base[sh.n], s = { ...b, actors: { ...(b.actors || {}) } };
    const outs = lampOuts.filter(e => e.t <= t).length;
    s.lampsOut = Math.max(b.lampsOut ?? 0, outs);
    switch (sh.n) {
      case 1: s.cam = dolly(b.cam, .16 * ss(u)); s.lampsOut = 5; s.jitter = { bayu: shiver(t) }; s.lampK = .9 * flame(t); s.win = 0; break;
      case 2: s.cam = [lerp3(b.cam[0], [b.cam[0][0], b.cam[0][1] + .8, b.cam[0][2] - .6], ss(u)), b.cam[1], b.cam[2]]; s.lampsOut = 5; break;
      case 3: s.cam = dolly(b.cam, .08 * ss(u)); break;
      case 4: {
        s.cam = dolly(b.cam, .14 * ss(u));
        const d2 = TL.vo.find(v => v.id === 'D02').t;
        s.actors.darmo = [...b.actors.darmo]; s.actors.darmo[3] = t < d2 - .3 ? 'glance' : 'whisper';
        break;
      }
      case 5: s.cam = [lerp3(b.cam[0], [b.cam[0][0] + 1.5, b.cam[0][1] - 3, b.cam[0][2] - 2], ss(u)), b.cam[1], b.cam[2]]; s.simbahLamp = true; break;
      case 6: {
        s.cam = dolly(b.cam, .12 * ss(u)); s.lampK = flame(t);
        if (t < one('shadow_reveal')) delete s.actors.caster;   // the second shadow is not there… until it is
        break;
      }
      case 7: {   // rack focus: Bayu (near) → the jerrycan by the banyan
        const r = ss(seg(t, one('rack'), one('rack') + .9));
        const cp = b.cam[0], near = Math.hypot(cp[0] + 6.6, cp[1] - 1.2, cp[2] + .7), far = Math.hypot(cp[0] - 4.95, cp[1] - .3, cp[2] + .85);
        s.focusD = lerp(near, far, r); s.lampK = .5 * flame(t);
        break;
      }
      case 8: {   // the walk: the figure exists only in the dark between flickers, nearer each time
        const bx = lerp(-1.0, .85, u), bz = pathZ(bx) * .9;
        const drop = flickers.findIndex(e => t >= e.t && t < e.t + .2);
        s.actors.bayu = [bx, 0, bz, drop >= 0 ? 'wdDark' : 'wd' + (Math.floor(t * 9) % 4)];
        s.cam = [[b.cam[0][0] + bx - .15, b.cam[0][1], b.cam[0][2]], [b.cam[1][0] + bx - .15, b.cam[1][1], b.cam[1][2]], b.cam[2]];
        s.focus = [bx + .5, .9, bz - .3];
        const FP = [[2.7, -1.5], [2.1, -.8], [1.7, -.25], [bx + .55, bz - .25]];
        if (drop >= 0) { s.actors.fig = [FP[drop][0], 0, FP[drop][1], 'a']; s.figA = .9; s.lampK = .06; }
        else { delete s.actors.fig; s.lampK = .45 * flame(t); }
        break;
      }
      case 9: s.cam = dolly(b.cam, .14 * ss(u)); s.lampK = .45 * flame(t); break;
      case 10: {
        s.cam = dolly(b.cam, .12 * ss(u)); s.jitter = { bayu: shiver(t, .009) }; s.lampK = .8 * flame(t);
        const sv = one('swell'); s.figA = .6 * ss(seg(t, sv, sv + 3.5)); if (s.figA < .02) delete s.actors.fig;
        break;
      }
      case 11: {
        s.cam = dolly(b.cam, .06 * ss(u)); s.jitter = { bayu: shiver(t, .007) };
        const die = one('lamp_die'), k = 1 - ss(seg(t, die - .25, die + .1));
        s.lampK = .7 * flame(t) * Math.max(.0, k);
        if (k < .5) { s.actors.bayu = [...s.actors.bayu]; s.actors.bayu[3] = 'frozenDark'; }
        break;
      }
      case 12: {
        s.cam = dolly(b.cam, .08 * ss(u));
        const bob = i => .02 * Math.abs(Math.sin(Math.floor(t * 8) * 1.3 + i));
        s.actors.wPr = [lerp(-6.4, -5.2, u), bob(0), -.6, 'a'];
        s.actors.wLk = [lerp(-3.4, -2.8, u), bob(2), -.3, 'a', true];
        break;
      }
      case 13: s.cam = dolly(b.cam, .2 * ss(u)); s.ghost = .36 + .06 * Math.sin(t * 1.3); break;
    }
    return { sh, s, lt, u };
  }

  function overlay(t, sh) {
    const o = {};
    // narration and voices: subtitle, held at least max(1.8 s, speech + 0.6 s)
    for (const v of TL.vo) {
      if (v.kind === 'dlg') continue;
      const end = v.t + Math.max(1.8, v.d + .6);
      if (t >= v.t - .15 && t < end + .2) { o.sub = { kind: v.kind, text: v.text }; o.subA = ss(seg(t, v.t - .15, v.t + .15)) * (1 - ss(seg(t, end - .05, end + .2))); }
    }
    // dialogue boxes, typed over 92 % of the voice
    for (const v of TL.vo) {
      if (v.kind !== 'dlg') continue;
      const end = v.t + Math.max(1.8, v.d + .6);
      if (t >= v.t - .25 && t < end + .25) {
        o.dlg = { who: v.who, text: v.text }; o.dlgA = ss(seg(t, v.t - .25, v.t + .05)) * (1 - ss(seg(t, end - .05, end + .25)));
        o.dlgShown = Math.floor(v.text.length * clamp((t - v.t + .05) / (v.d * .92))); o.caret = Math.floor(t * 2.5) % 2 === 0;
      }
    }
    // title card
    if (sh.n === 2) { o.title = true; o.titleA = ss(seg(t, sh.a + .1, sh.a + .7)) * (1 - ss(seg(t, sh.b - .45, sh.b - .05))); }
    // fades: in from black at the start, short dips between shots, the black after the lamp dies, out at the end
    let black = 1 - ss(seg(t, 0, .8));
    for (const s of TL.shots) {
      if (s.a === 0) continue;
      const hard = s.n === 10 || s.n === 13;   // the rhymes cut straight back to the banyan
      const w = hard ? .06 : .22;
      if (Math.abs(t - s.a) < w) black = Math.max(black, 1 - Math.abs(t - s.a) / w);
    }
    if (sh.n === 0) black = 1;
    black = Math.max(black, ss(seg(t, TL.dur - .9, TL.dur - .1)));
    o.black = black;
    return o;
  }

  window.DUR = TL.dur;
  window.EV = TL.ev;
  window.render = t => {
    const { sh, s } = shotState(t);
    if (s) world.drawShot(s, t);
    drawUI(ov, overlay(t, sh));
  };
  window.READY = true;
}
