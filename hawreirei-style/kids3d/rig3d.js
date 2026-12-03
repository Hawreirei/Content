// 3D cut-out kids (Budi, Ani): image parts from a parts sheet + meta.json pivots; 2-bone IK arms.
const K3 = { img: {}, meta: null };
async function loadKids3(base) {
  K3.meta = await fetch(base + 'meta.json').then(r => r.json());
  await Promise.all(Object.keys(K3.meta).map(async k => { const im = new Image(); im.src = base + k + '.png'; await im.decode(); K3.img[k] = im; }));
}
const R2D = 180 / Math.PI;
function limb(g, key, J, ang, s, mirror) {   // place pivot p at J, turn so p→d points along ang (radians)
  const m = K3.meta[key], im = K3.img[key]; if (!im) return;
  const vx = (m.d[0] - m.p[0]) * (mirror ? -1 : 1), vy = m.d[1] - m.p[1];
  g.save(); g.translate(J[0], J[1]); g.rotate(ang - Math.atan2(vy, vx)); const ks = s * (m.scale || 1); g.scale(mirror ? -ks : ks, ks); g.drawImage(im, -m.p[0], -m.p[1]); g.restore();
}
const llen = key => { const m = K3.meta[key]; return Math.hypot(m.d[0] - m.p[0], m.d[1] - m.p[1]) * (m.scale || 1); };
function ik2(S, H, L1, L2, bend) {   // returns [upper angle, fore angle]
  let dx = H[0] - S[0], dy = H[1] - S[1], D = Math.hypot(dx, dy); const Dm = Math.min(Math.max(D, Math.abs(L1 - L2) + 1), L1 + L2 - .5);
  const base = Math.atan2(dy, dx), a = Math.acos(clampK((L1 * L1 + Dm * Dm - L2 * L2) / (2 * L1 * Dm), -1, 1));
  const ua = base + bend * a, E = [S[0] + Math.cos(ua) * L1, S[1] + Math.sin(ua) * L1];
  return [ua, Math.atan2(H[1] - E[1], H[0] - E[0]), E];
}
function clampK(v, a, b) { return Math.max(a, Math.min(b, v)); }
// o: { head: 'n'|'worried'|'shout'|'wow', hA/hB: [x,y] hand targets (world) or null for rest, handA/handB: 'open'|'point'|'fist', headRot (deg), bob }
function drawKid3(g, who, x, yFoot, s, o = {}) {
  const T = K3.meta[who + '_torso'], legL = llen(who + '_leg_A') + 18;
  const T0 = [x - T.neck[0] * s, yFoot - (T.hipA[1] + legL) * s - (o.bob || 0)], J = p => [T0[0] + p[0] * s, T0[1] + p[1] * s];
  // legs
  limb(g, who + '_leg_A', J(T.hipA), (90 + (o.legA ?? 3)) / R2D, s, false);
  limb(g, who + '_leg_B', J(T.hipB), (90 - (o.legB ?? 3)) / R2D, s, false);
  const sides = { A: { sh: J(T.shA), rest: 103, ua: who + '_uarm_A' }, B: { sh: J(T.shB), rest: 77, ua: who + '_uarm_B' } };
  const plan = {};
  for (const sd of ['A', 'B']) {
    const S = sides[sd], kind = (sd === 'A' ? o.handA : o.handB) || 'open';
    const fk = who + '_farm_' + (kind === 'open' ? (sd === 'A' ? 'open' : 'open2') : kind), mir = kind !== 'open' && sd === 'A';
    const L1 = llen(S.ua) * s, L2 = llen(fk) * s, H = sd === 'A' ? o.hA : o.hB;
    let ua, fa, E;
    if (H) [ua, fa, E] = ik2(S.sh, H, L1, L2, sd === 'A' ? 1 : -1);
    else { ua = S.rest / R2D; E = [S.sh[0] + Math.cos(ua) * L1, S.sh[1] + Math.sin(ua) * L1]; fa = (S.rest + (sd === 'A' ? -6 : 6)) / R2D; }
    plan[sd] = { S, ua, fa, E, fk, mir };
  }
  for (const sd of ['A', 'B']) { const p = plan[sd]; limb(g, p.fk, p.E, p.fa, s, p.mir); }
  g.save(); g.drawImage(K3.img[who + '_torso'], T0[0], T0[1], T.w * s, T.h * s); g.restore();
  for (const sd of ['A', 'B']) { const p = plan[sd]; limb(g, p.S.ua, p.S.sh, p.ua, s, false); }
  // head: chin sits on the neck
  const hk = who + '_head_' + (o.head || 'n'), hm = K3.meta[hk], N = J(T.neck);
  g.save(); g.translate(N[0], N[1] + 34 * s); g.rotate((o.headRot || 0) / R2D); g.scale(s * (o.pop || 1), s * (o.pop || 1)); g.drawImage(K3.img[hk], -hm.chin[0], -hm.chin[1]); g.restore();
  return { neck: N, shA: sides.A.sh, shB: sides.B.sh, top: [N[0], N[1] - hm.chin[1] * s] };
}
