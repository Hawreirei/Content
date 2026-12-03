
function buildEvents() {
  const ev = [], E = (t, type, o = {}) => ev.push({ t: +t.toFixed(3), type, pan: 0, ...o });
  [[0, 'intro'], [T.toBudi, 'go'], [T.toR1, 'run'], [T.toR2, 'meet'], [T.salah, 'tree'], [T.toR3, 'answer'], [T.bonus, 'bonus'], [T.cta, 'cta'], [T.out, 'end']].forEach(([t, name]) => E(t, 'sec', { name }));
  E(0, 'room', { d: DUR }); if (ALIGN) E(VO_OFF, 'vo', { id: 'full' });
  const move = (t0, d = 1.0, pan = 0) => { E(t0, 'swish', { d, pan }); E(t0 + .1, 'hop', { pan }); };
  move(T.toBudi, .9, .3); E(T.toBudi + .3, 'slapS'); E(T.doubt, 'pop'); E(T.aniUp, 'pop', { pan: .3 });
  move(T.toR1, .9, -.3); E(T.toR1 + .6, 'slapS'); E(T.fist, 'pop'); E(T.minusL, 'slapS', { pan: -.3 }); E(T.poseL, 'pop', { pan: -.3 }); E(T.minusR, 'slapS', { pan: .3 }); E(T.poseR, 'pop', { pan: .3 });
  E(T.up, 'pop'); E(T.sumUp, 'slapS'); E(T.fifty, 'pop'); E(T.dn, 'pop'); E(T.prod, 'slapS'); E(T.sum1, 'slapS'); E(T.res1, 'stamp'); E(T.res1 + .1, 'chime'); E(T.save, 'pop', { pan: .3 });
  move(T.toR2, .9, .3); E(T.toR2 + .5, 'slapS'); E(T.pose2, 'pop'); E(T.up2, 'pop'); E(T.dn2, 'pop'); E(T.glue, 'slapS'); E(T.salah - .3, 'swish', { d: .3 }); E(T.salah, 'stamp'); E(T.salah + .9, 'slapS'); E(T.res2, 'chime');
  move(T.toR3, 1.1, .3); E(T.toR3 + .6, 'slapS'); E(T.pose3, 'pop'); E(T.up3, 'pop'); E(T.dn3, 'pop'); E(T.res3, 'stamp'); E(T.res3 + .1, 'chime');
  E(T.toBack, 'swish', { d: 1.0 }); E(T.toBack + .1, 'hop'); E(T.win, 'stamp'); E(T.win + .05, 'chime');
  move(T.toBonus, 1.0, -.3); E(T.bonus, 'slap'); E(T.hint, 'pop'); E(T.hati, 'pop'); E(T.comment, 'pop');
  E(T.cta - .5, 'swish', { d: .8 }); E(T.cta - .4, 'hop', { pan: .3 }); E(T.cta + .2, 'slap');
  E(T.out, 'pageout', { d: 1.6 });
  return ev.sort((a, b) => a.t - b.t);
}

// ---------------------------------------------------------------- boot
async function boot() {
  await Promise.all([document.fonts.load('92px Lilita', 'TRIK 0123456789 ×→…²?!−'), document.fonts.load('40px Fell', 'Angka'), document.fonts.load('62px OldStdB', '0123456789±–×=°/−+…?'),
    document.fonts.load('62px OldStd', '0123456789'), document.fonts.load('italic 96px OldStdIt', '35 ×'), document.fonts.load('52px FellSC', 'A')]);
  paperTex = makePaper(W * MS, H * MS, 7);
  { const pc = canvas(1024, 1024), pg = pc.getContext('2d'); pg.drawImage(makePaper(1024, 1024, 11), 0, 0); PAT.paper = MAIN.createPattern(pc, 'repeat');
    const tb = canvas(1024, 1024), bg = tb.getContext('2d'); bg.fillStyle = C.table; bg.fillRect(0, 0, 1024, 1024); bg.globalCompositeOperation = 'overlay'; bg.globalAlpha = .7; bg.drawImage(makePaper(1024, 1024, 33), 0, 0);
    tablePat = MAIN.createPattern(tb, 'repeat'); }
  try { ALIGN = await fetch('vo/el/align.json').then(r => { if (!r.ok) throw 0; return r.json(); }); VOENV = await fetch('vo/el/env.json').then(r => r.json()); }
  catch (e) { ALIGN = null; VOENV = []; VO_OFF = 0; }
  buildCaps(); window.EV = buildEvents();
  buildPuppets(); LAYER = canvas(W, H);
  const load = async (key, src) => { const im = new Image(); im.src = src; await im.decode(); SPR[key] = im; };
  await Promise.all([...['idle', 'scratch', 'think', 'idea', 'wow', 'cheer', 'sad', 'card', 'wave', 'give'].flatMap(p => ['budi', 'ani'].map(w => load('k_' + w + '_' + p, `stickers/${w}_${p}.png`))), ...['open_a', 'open_b', 'fist_a', 'fist_b', 'one_a', 'one_b', 'two_a', 'three_b', 'four_a', 'four_b', 'two2_a', 'one2_b'].map(k => load('h_' + k, `hands/${k}.png`)), ...[0, 1, 2, 3, 4, 5].map(i => load('a' + i, `sprites/hw_${i}.png`)), ...Array.from({ length: 30 }, (_, i) => load('b' + (i + 1), `sprites30/p${String(i + 1).padStart(2, '0')}.png`))]);
  const plain = (w, h, seed, col) => bakeCard({ path: rectPath(w, h), bw: w, bh: h, col: '#FBF3DF', seed, dashed: false, rim: 9, print: g => { g.strokeStyle = col; g.lineWidth = 5; g.strokeRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40); } });
  PAT.hook = bakeCard({ path: rectPath(1000, 720), bw: 1000, bh: 720, col: '#FBF8F0', seed: 61, dashed: false, rim: 9, print: g => {
    g.strokeStyle = 'rgba(95,147,166,.45)'; g.lineWidth = 2; for (let y = -230; y < 340; y += 64) { g.beginPath(); g.moveTo(-480, y); g.lineTo(480, y); g.stroke(); }
    g.strokeStyle = 'rgba(200,70,58,.5)'; g.beginPath(); g.moveTo(-420, -340); g.lineTo(-420, 340); g.stroke(); } });
    PAT.why = plain(1000, 900, 64, 'rgba(43,34,25,.8)');
  PAT.why = plain(1000, 1000, 64, 'rgba(43,34,25,.8)');
  PAT.bonus = bakeCard({ path: rectPath(1000, 760), bw: 1000, bh: 760, col: '#FBF3DF', seed: 62, dashed: false, rim: 9, print: g => { g.strokeStyle = 'rgba(184,57,44,.8)'; g.lineWidth = 5; g.setLineDash([22, 12]); g.strokeRect(-480, -360, 960, 720); } });
  PAT.cta = plain(900, 620, 83, 'rgba(45,95,138,.8)');
  window.render = t => renderFilm(t);
  window.READY = true;
}
boot();
window.__ALLTXT = () => TXT.map(e => ({ id: e.id, text: e.text, x0: e.x0, y0: e.y0, x1: e.x1, y1: e.y1 }));
window.__HOST = () => window.__HB;
window.__MOVING = t => { const a = camAt(t), b = camAt(t - .15); return Math.abs(a.f[0] - b.f[0]) + Math.abs(a.f[1] - b.f[1]) > 2 || Math.abs(a.z - b.z) > .005; };
