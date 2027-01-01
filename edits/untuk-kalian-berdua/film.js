// "Untuk Kalian Berdua": mikro drama 9:16 dari tiga gambar diam.
// Tiap gambar = latar + tokoh; shader menggerakkan kepala, kelopak, dan mulut. Semua fungsi dari waktu t.
(() => {
const W = 1080, H = 1920, IW = 1672, IH = 941, END = 32.4;
const cv = document.getElementById('c'), x = cv.getContext('2d');
const V = OM.vars(), N = Math.round(Number(V.kunjungan) || 47);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;
const ss = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const out = (k) => 1 - Math.pow(1 - clamp(k), 3);
const back = (k) => { k = clamp(k) - 1; return 1 + 2.7 * k * k * k + 1.7 * k * k; };
const rad = Math.PI / 180;

// ---------- rig: koordinat piksel gambar asli ----------
// eye/mouth: [cx, cy, rx, ry, miring°]; head: pivot, pusat, jari-jari
const RIG = {
  A: { heads: { dia: [690, 500, 695, 350, 175, 165], mas: [1085, 345, 1010, 170, 180, 165] },
       eyes: { dia: [[613, 334, 22, 21, 4], [710, 355, 31, 21, 12]], mas: [[939, 220, 20, 21, -8], [1027, 184, 28, 22, -14]] },
       mouth: { dia: [640, 419, 36, 19, 11] }, paint: [1003.5, 275, 41, -24.4] },
  B: { heads: { dia: [640, 560, 650, 350, 215, 190], mas: [1120, 330, 1000, 190, 165, 150] },
       eyes: { dia: [[637, 390, 36, 25, -9], [754, 357, 26, 27, -18]], mas: [[931, 271, 27, 21, 5], [1031, 234, 31, 25, -14]] },
       mouth: { dia: [707, 462, 48, 25, -17], mas: [1016, 346, 43, 23, -23] } },
  C: { heads: { dia: [650, 640, 655, 400, 200, 190], mas: [1040, 360, 935, 180, 190, 150] },
       eyes: { dia: [[757, 372, 28, 27, -16]], mas: [[859, 262, 29, 23, -6], [966, 208, 33, 26, -16]] },
       mouth: { dia: [726, 483, 52, 28, -23], mas: [951, 315, 60, 21, -29] } },
};

// ---------- WebGL ----------
const gc = document.createElement('canvas'); gc.width = W; gc.height = H;
const gl = gc.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, alpha: false });
const VS = `#version 300 es
in vec2 a; out vec2 s; void main(){ s = vec2(a.x*.5+.5, .5-a.y*.5); gl_Position = vec4(a,0,1); }`;
const FS = `#version 300 es
precision highp float; in vec2 s; out vec4 o;
uniform sampler2D bg, fg; uniform vec2 size; uniform vec4 cam, bcam; // cx cy lebar-sumber roll
uniform vec4 hp[2], hr[2]; uniform vec4 e0[6]; uniform vec3 e1[6]; // e0: c, r   e1: miring, buka, arah tutup
uniform vec4 pm; uniform float pmo; uniform vec3 light; uniform float breath, glow;
const vec2 IS = vec2(1672., 941.);
mat2 R(float a){ float c=cos(a), n=sin(a); return mat2(c,n,-n,c); }
vec2 view(vec4 c){ vec2 p = (s-.5)*vec2(c.z, c.z*size.y/size.x); return R(c.w)*p + c.xy; }
vec4 tex(sampler2D t, vec2 p){ return texture(t, clamp(p/IS, vec2(.0006), vec2(.9994))); }
void main(){
  vec3 col = tex(bg, view(bcam)).rgb;
  vec2 p = view(cam);
  p.y += breath * (1.-clamp(p.y/IS.y,0.,1.));
  for(int i=0;i<2;i++){ if(hr[i].x<=0.) continue;
    float d = length((p-hp[i].zw)/hr[i].xy); float w = 1.-smoothstep(.75,1.35,d);
    p = hp[i].xy + R(-hr[i].z*w)*(p-hp[i].xy) + vec2(0., hr[i].w*w); }
  float lidA = 0., lash = 0.; vec3 lidC = vec3(0.);
  for(int i=0;i<6;i++){ if(e0[i].z<=0.) continue;
    if(e1[i].z>0. && e1[i].y<.999){ // kelopak dicat di dalam lensa
      vec2 q = R(-e1[i].x)*(p-e0[i].xy)/(e0[i].zw*vec2(1.1,1.15)); float d = length(q), cl = 1.-e1[i].y;
      if(d<1.15){ float h = sqrt(max(0.,1.-q.x*q.x)), y = mix(-1.05,.42,cl)*h, px = 1./e0[i].w;
        vec3 sk = textureLod(fg,(e0[i].xy + R(e1[i].x)*vec2(q.x*.65*e0[i].z, 1.36*e0[i].w))/IS, 3.5).rgb;
        float inside = 1.-smoothstep(.93,1.06,d), up = 1.-smoothstep(y-px,y+px,q.y), full = smoothstep(.85,1.,cl);
        lidA = inside*max(up,full); lidC = sk*(1.-.13*smoothstep(.1,-.95,q.y));
        float th = .085*(1.-.5*q.x*q.x); lash = (1.-smoothstep(th*.55,th,abs(q.y-y)))*smoothstep(.05,.3,cl)*(1.-smoothstep(.86,1.,abs(q.x))); }
      continue; }
    const float KX=1.22, KY=1.42, m=.704; vec2 q = R(-e1[i].x)*(p-e0[i].xy) / (e0[i].zw*vec2(KX,KY));
    if(abs(q.x)>=1.) continue; float h = sqrt(1.-q.x*q.x), t = q.y/h; if(abs(t)>=1.) continue;
    float op = e1[i].y, t0 = e1[i].z*m, a = mix(t0,-m,op), b = mix(t0,m,op), r;
    if(t<a) r = -1. + (t+1.)*(1.-m)/max(a+1.,.001); else if(t>b) r = m + (t-b)*(1.-m)/max(1.-b,.001); else r = -m + (t-a)*2.*m/max(b-a,.001);
    p = e0[i].xy + R(e1[i].x)*(vec2(q.x, r*h)*e0[i].zw*vec2(KX,KY)); }
  float inM = 0.; vec3 mc = vec3(0.);
  if(pmo>.01){ vec2 q = R(-pm.w)*(p-pm.xy); float u = q.x/(pm.z*.82);
    if(abs(q.x)<pm.z*1.3){ float L = 3.*(1.-pow(q.x/pm.z,2.)), op = 15.*pmo*max(0.,1.-u*u), y = q.y-L;
      if(y>0. && y<46.){ if(y<op){ inM = smoothstep(0.,1.2,y)*smoothstep(0.,1.2,op-y); float v=y/15.;
          mc = mix(vec3(.24,.05,.05), vec3(.93,.89,.85), 1.-smoothstep(.24,.32,v)); mc = mix(mc, vec3(.74,.27,.23), smoothstep(.55,.75,v)); y = 0.; }
        else y = (y-op)*46./(46.-op);
        p = pm.xy + R(pm.w)*vec2(q.x, L+y); } } }
  vec4 f = tex(fg, p); vec3 c = mix(f.rgb, mc, inM); c = mix(c, lidC, lidA); c = mix(c, vec3(.13,.07,.07), lash*.92);
  col = mix(col, c, f.a);
  vec2 v = s-.5; col *= light; col *= 1.-dot(v,v)*(.55+glow*1.1);
  o = vec4(col,1.);
}`;
const sh = (type, src) => { const k = gl.createShader(type); gl.shaderSource(k, src); gl.compileShader(k); if (!gl.getShaderParameter(k, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(k)); return k; };
const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
const U = (n) => gl.getUniformLocation(pr, n), loc = Object.fromEntries(['bg', 'fg', 'size', 'cam', 'bcam', 'hp', 'hr', 'e0', 'e1', 'pm', 'pmo', 'light', 'breath', 'glow'].map((n) => [n, U(n)]));
const TEX = {}, IMG = {};
const ready = Promise.all([...Object.entries(PLATES).map(async ([k, src]) => {
  const im = new Image(); im.src = src; await im.decode(); IMG[k] = im;
  const t = TEX[k] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}), document.fonts.load('800 40px Poppins'), document.fonts.load('700 40px Kalam')]);

// ---------- akting ----------
const talk = (who, t) => { for (const l of LINES) if (l.who === who && t >= l.t - .05 && t < l.end + .08) { let m = 0;
  for (const w of l.words) for (const [a, d, y] of w.s) { const k = (t - a) / d; if (k > -.15 && k < 1.15) m = Math.max(m, Math.sin(Math.PI * clamp((k + .15) / 1.3)) * (/[ao]/.test(y) ? 1 : /[e]/.test(y) ? .75 : .5)); } return [1, m]; } return [0, 0]; };
const BL = { dia: [1.55, 3.9, 8.9, 17.0, 18.2, 24.6, 26.4], mas: [4.35, 6.2, 9.85, 11.1, 17.55, 22.5, 25.9] };
const blink = (who, t) => { let k = 1; for (const b of BL[who]) { const d = (t - b) / .09; if (Math.abs(d) < 1) k = Math.min(k, Math.abs(d)); } return k; };
const sway = (t, p) => Math.sin(t * 1.7 + p) * .6 + Math.sin(t * 2.9 + p * 2.1) * .4;

// Satu pandangan gambar ke kotak [dx,dy,dw,dh]. c = pusat x, pusat y, lebar sumber, roll°
function view(k, box, c, t, o = {}) {
  const r = RIG[k], [dx, dy, dw, dh] = box.map(Math.round), par = o.par ?? .05;
  gl.viewport(0, H - dh, dw, dh); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TEX[k + 'bg']); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, TEX[k + 'fg']);
  gl.uniform1i(loc.bg, 0); gl.uniform1i(loc.fg, 1); gl.uniform2f(loc.size, dw, dh);
  const roll = (c[3] || 0) * rad, b0 = o.base || c, as = dh / dw, A = Math.abs(roll);
  // bingkai tidak pernah keluar dari gambar, termasuk saat miring
  const w = Math.min(c[2], (IH - 6) / (as * Math.cos(A) + Math.sin(A)), (IW - 6) / (Math.cos(A) + as * Math.sin(A))), hx = w / 2 * (Math.cos(A) + as * Math.sin(A)) + 2, hy = w / 2 * (as * Math.cos(A) + Math.sin(A)) + 2;
  c = [clamp(c[0], hx, IW - hx), clamp(c[1], hy, IH - hy), w, c[3]];
  gl.uniform4f(loc.cam, c[0], c[1], c[2], roll); gl.uniform4f(loc.bcam, c[0] + (b0[0] - c[0]) * par * 6, c[1] + (b0[1] - c[1]) * par * 6, c[2] + (b0[2] - c[2]) * par * 6, roll * .6);
  const hp = [], hr = [], e0 = [], e1 = []; let paint = 0;
  for (const who of ['dia', 'mas']) {
    const [on, m] = o.mute ? [0, 0] : talk(who, t), h = r.heads[who], a = o.act?.[who] || {};
    hp.push(h[0], h[1], h[2], h[3]); hr.push(h[4], h[5], ((a.tilt || 0) + sway(t, who === 'dia' ? 0 : 2) * .7 + on * Math.sin(t * 7) * .55) * rad, (a.dy || 0) + on * m * 2.2);
    for (const e of r.eyes[who]) { e0.push(e[0], e[1], e[2], e[3]); e1.push(e[4] * rad, blink(who, t) * (a.eye ?? 1), .45); }
    if (r.mouth[who]) { const q = r.mouth[who]; e0.push(q[0], q[1], q[2], q[3]); e1.push(q[4] * rad, on ? .22 + .9 * m : (a.mouth ?? 1), -.5); } else paint = on ? m : 0;
  }
  while (e0.length < 24) { e0.push(0, 0, 0, 0); e1.push(0, 0, 0); }
  gl.uniform4fv(loc.hp, hp); gl.uniform4fv(loc.hr, hr); gl.uniform4fv(loc.e0, e0); gl.uniform3fv(loc.e1, e1);
  const pm = r.paint || [0, 0, 1, 0]; gl.uniform4f(loc.pm, pm[0], pm[1], pm[2], pm[3] * rad); gl.uniform1f(loc.pmo, r.paint ? paint : 0);
  const li = o.light || [1, 1, 1]; gl.uniform3f(loc.light, ...li); gl.uniform1f(loc.glow, o.glow || 0); gl.uniform1f(loc.breath, Math.sin(t * 2.1) * 1.6);
  gl.drawArrays(gl.TRIANGLES, 0, 3); x.drawImage(gc, 0, 0, dw, dh, dx, dy, dw, dh);
}
const lerpC = (a, b, k) => a.map((v, i) => mix(v, b[i], k));

// ---------- teks ----------
const COL = { dia: '#ffd84a', mas: '#8fd8ff' };
function caption(t, y, maxW = 940, size = 88) {
  const cut = Math.max(...Object.values(S).filter((v) => v <= t + 1e-6)), l = LINES.find((l) => l.who !== 'rek' && l.t >= cut && t >= l.t - .05 && t < l.end + .5); if (!l) return;
  x.font = `800 ${size}px Poppins`; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.lineJoin = 'round';
  const sp = x.measureText(' ').width * 1.55, wrap = (lim) => { const rows = [[]]; let w = 0; for (const q of l.words) { const m = x.measureText(q.w).width; if (w + m > lim && rows.at(-1).length) { rows.push([]); w = 0; } rows.at(-1).push([q, m]); w += m + sp; } return rows; };
  // baris seimbang: lebar tersempit yang jumlah barisnya tetap
  let rows = wrap(maxW); for (let lim = maxW - 20; lim > 200; lim -= 20) { const q = wrap(lim); if (q.length > rows.length || q.some((r) => r.reduce((s, v) => s + v[1] + sp, -sp) > maxW)) break; rows = q; }
  rows.forEach((r, i) => { const tot = r.reduce((s, q) => s + q[1] + sp, -sp); let px = (W - tot) / 2; const py = y + (i - (rows.length - 1) / 2) * size * 1.16 + size * .34;
    for (const [q, m] of r) { const k = (t - q.t + .04) / .2; if (k > 0) { const s = mix(.6, 1, back(k)); x.save(); x.translate(px + m / 2, py - size * .34); x.scale(s, s); x.globalAlpha = clamp(k * 3);
      x.strokeStyle = '#1a0507'; x.lineWidth = size * .24; x.strokeText(q.w, -m / 2, size * .34); x.fillStyle = COL[l.who]; x.fillText(q.w, -m / 2, size * .34); x.restore(); } px += m + sp; } });
}
// Kalimat dari piringan: melengkung mengikuti alur
function grooveText(t, cx, cy, R) {
  const l = LINES.find((l) => l.who === 'rek' && t >= l.t - .05 && t < l.end + .55); if (!l) return;
  const full = l.words.map((w) => w.w).join(' '); x.font = '700 104px Kalam'; x.font = `700 ${Math.min(104, 104 * R * 1.42 / x.measureText(full).width)}px Kalam`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
  const str = l.words.map((w) => w.w).join(' '), chars = [...str]; let wi = 0; const tot = x.measureText(str).width; let a = -tot / 2 / R; const fade = 1 - ss(l.end + .3, l.end + .55, t);
  const drift = (t - l.t) * .03 - .16;
  for (const ch of chars) { const m = x.measureText(ch).width; if (ch === ' ') wi++; const k = (t - l.words[wi].t + .04) / .22;
    if (k > 0 && ch !== ' ') { x.save(); x.translate(cx, cy); x.rotate(a + m / 2 / R + drift); x.translate(0, -R + Math.sin(t * 23 + a * 9) * 2.5); x.scale(mix(.7, 1, back(k)), mix(.7, 1, back(k))); x.globalAlpha = clamp(k * 2.5) * fade;
      x.shadowColor = '#ffb37a'; x.shadowBlur = 34; x.strokeStyle = '#1a0507'; x.lineWidth = 18; x.strokeText(ch, 0, 0); x.fillStyle = '#fff1dc'; x.fillText(ch, 0, 0); x.restore(); } a += m / R; }
}

// ---------- pemutar piringan (digambar) ----------
const ANG = (t) => { const s = t - 11.9; return s < 0 ? 0 : (s < .8 ? s * s / 1.6 : s - .4) * 200 * rad; };
function turntable(t, z, cx, cy, o = {}) {
  const dim = o.dim || 0, a = ANG(t), R = 660 * z;
  let g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#3a2a2c'); g.addColorStop(.5, '#231a1c'); g.addColorStop(1, '#120c0e'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  g = x.createRadialGradient(cx - 500, 0, 0, cx - 500, 0, 1500); g.addColorStop(0, 'rgba(214,40,38,.55)'); g.addColorStop(1, 'rgba(214,40,38,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.save(); x.translate(cx, cy + 1.2 * Math.sin(a));
  x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 60; x.shadowOffsetY = 24; x.fillStyle = '#8d8688'; x.beginPath(); x.arc(0, 0, R * 1.035, 0, 7); x.fill(); x.shadowColor = 'transparent';
  x.fillStyle = '#4b4547'; x.beginPath(); x.arc(0, 0, R * 1.018, 0, 7); x.fill(); x.fillStyle = '#0d0b0c'; x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill();
  if (o.ghost) { x.save(); x.beginPath(); x.arc(0, 0, R * .985, 0, 7); x.clip(); x.globalCompositeOperation = 'screen'; x.globalAlpha = o.ghost; const s = R * 2 / 1300; x.filter = 'saturate(.6) brightness(1.25) blur(2px)';
    x.drawImage(IMG.Cfg, -1640 * s, 50 - 680 * s, IMG.Cfg.width * s, IMG.Cfg.height * s); x.restore(); }
  for (let i = 0; i < 74; i++) { const r = R * (.36 + i * .0086); x.strokeStyle = i % 15 === 7 ? 'rgba(0,0,0,.9)' : `rgba(255,255,255,${.035 + .035 * ((i * 37) % 5) / 4})`; x.lineWidth = i % 15 === 7 ? 5 * z : 1.6 * z; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }
  const cg = x.createConicGradient(.6 + Math.sin(a) * .03, 0, 0), hi = (p, v) => cg.addColorStop(p, `rgba(255,232,220,${v})`); [[0, 0], [.05, .02], [.085, .3], [.12, .02], [.3, 0], [.5, 0], [.55, .02], [.585, .26], [.625, .02], [.8, 0], [1, 0]].forEach((q) => hi(...q));
  x.fillStyle = cg; x.beginPath(); x.arc(0, 0, R * .985, 0, 7); x.arc(0, 0, R * .33, 0, 7, true); x.fill();
  x.rotate(a); const L = R * .325; g = x.createRadialGradient(-L * .3, -L * .3, 0, 0, 0, L); g.addColorStop(0, '#e8413c'); g.addColorStop(1, '#b81f22'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, L, 0, 7); x.fill();
  x.strokeStyle = 'rgba(255,225,205,.55)'; x.lineWidth = 3 * z; x.beginPath(); x.arc(0, 0, L * .9, 0, 7); x.stroke();
  x.fillStyle = '#fff1dc'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${92 * z}px Kalam`; x.fillText('hari ini', 0, -L * .42); x.font = `700 ${44 * z}px Kalam`; x.fillText('untuk kalian berdua', 0, L * .45);
  x.restore();
  g = x.createRadialGradient(cx - 5, cy - 6, 0, cx, cy, 20 * z); g.addColorStop(0, '#fff'); g.addColorStop(.5, '#a9a2a2'); g.addColorStop(1, '#4b4444'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 17 * z, 0, 7); x.fill();
  // lengan
  const down = ss(11.5, 12.25, t), px = cx + 470 * z, py = cy - 850 * z, th = mix(-14, 9.5 + (t - 12.2) * .12, down) * rad, lift = 1 - ss(12.2, 12.45, t), LEN = 1120 * z;
  for (const sdw of [1, 0]) { x.save(); x.translate(px + sdw * (14 + 26 * lift), py + sdw * (20 + 40 * lift)); x.rotate(th); x.lineCap = 'round';
    if (sdw) { x.globalAlpha = .45; x.filter = `blur(${6 + 10 * lift}px)`; }
    const met = x.createLinearGradient(-16 * z, 0, 16 * z, 0); met.addColorStop(0, '#6d6667'); met.addColorStop(.35, '#fbf6f2'); met.addColorStop(1, '#575052'); const f = sdw ? '#000' : met;
    x.fillStyle = f; x.fillRect(-13 * z, -60 * z, 26 * z, LEN); x.translate(0, LEN - 70 * z); x.rotate(20 * rad); x.fillStyle = sdw ? '#000' : '#1c1718'; x.beginPath(); x.roundRect(-36 * z, -10 * z, 72 * z, 150 * z, 12 * z); x.fill();
    if (!sdw) { x.fillStyle = '#d42a2a'; x.fillRect(-36 * z, 96 * z, 72 * z, 14 * z); x.fillStyle = '#4c4546'; x.fillRect(-24 * z, 10 * z, 48 * z, 8 * z); } x.restore(); }
  x.fillStyle = '#2b2425'; x.beginPath(); x.arc(px, py, 92 * z, 0, 7); x.fill(); x.fillStyle = '#a59d9d'; x.beginPath(); x.arc(px, py, 60 * z, 0, 7); x.fill();
  if (dim) { g = x.createRadialGradient(cx, cy - 120, 120, cx, cy, 1150); g.addColorStop(0, `rgba(20,2,8,${dim * .12})`); g.addColorStop(1, `rgba(8,1,5,${dim * .95})`); x.fillStyle = g; x.fillRect(0, 0, W, H); }
}

// ---------- kaset & dinding ----------
const CW = 760, CH = 1160; // kartu
const cardPhoto = document.createElement('canvas'); cardPhoto.width = 700; cardPhoto.height = 800;
let cardReady = false;
const PC = [862, 470, 823]; // potret C di kartu: pusat x, y, lebar sumber
function card(n, hero, t) {
  x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.roundRect(-CW / 2 + 16, -CH / 2 + 26, CW, CH, 26); x.fill();
  x.fillStyle = '#f5ead0'; x.beginPath(); x.roundRect(-CW / 2, -CH / 2, CW, CH, 22); x.fill();
  x.drawImage(cardPhoto, -CW / 2 + 30, -CH / 2 + 30, 700, 800);
  if (!hero) { const h = (n * 47) % 5; x.fillStyle = ['rgba(255,190,80,.22)', 'rgba(60,110,200,.2)', 'rgba(230,80,90,.16)', 'rgba(90,70,40,.3)', 'rgba(70,160,140,.2)'][h]; x.fillRect(-CW / 2 + 30, -CH / 2 + 30, 700, 800); }
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#3a1a1c'; x.font = '700 62px Kalam'; x.fillText('untuk kalian berdua', 0, CH / 2 - 222);
  x.fillStyle = '#c4262a'; x.font = `800 ${96}px Poppins`; x.fillText('ke-' + n, 0, CH / 2 - 110);
  x.fillStyle = 'rgba(255,255,255,.10)'; x.beginPath(); x.moveTo(-CW / 2, -CH / 2 + 20); x.lineTo(-CW / 2 + 330, -CH / 2); x.lineTo(-CW / 2, -CH / 2 + 620); x.fill();
}
function wall(t) {
  const k = ss(28.15, 31.0, t), e = k * k * (3 - 2 * k), z = Math.exp(mix(Math.log(1.28), Math.log(.262), e)), rot = mix(-1.5, 0, e);
  let g = x.createRadialGradient(W / 2, H * .45, 100, W / 2, H / 2, 1250); g.addColorStop(0, '#d8332f'); g.addColorStop(1, '#8e1518'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.save(); x.translate(W / 2, H / 2 + mix(-40, 0, e)); x.rotate(rot * rad); x.scale(z, z);
  const cols = 5, GX = CW + 74, GY = CH + 90; let n = N; // terbaru di tengah, sisanya melingkar ke luar
  const cells = []; for (let r = -4; r <= 4; r++) for (let c = -3; c <= 3; c++) cells.push([c, r, Math.hypot(c * GX, r * GY)]); cells.sort((a, b) => a[2] - b[2] || a[1] - b[1] || a[0] - b[0]);
  cells.forEach(([c, r], i) => { const num = N - i; if (num < 1) return; if (Math.abs(c * GX * z) > W || Math.abs(r * GY * z) > H) return; x.save(); x.translate(c * GX, r * GY); if (i) x.rotate((((i * 53) % 7) - 3) * .5 * rad); card(num, !i, t); x.restore(); });
  x.restore();
  g = x.createRadialGradient(W / 2, H / 2, 420, W / 2, H / 2, 1200); g.addColorStop(0, 'rgba(20,0,4,0)'); g.addColorStop(1, `rgba(20,0,4,${.75 * e})`); x.fillStyle = g; x.fillRect(0, 0, W, H);
}

// ---------- shot ----------
const S = { lihat: 0, label: 1.8, masa: 4.2, judul: 7.2, putar: 9.6, jarum: 11.4, suara: 13.8, kaget: 16.8, besok: 18.6, tanya: 21.6, senyum: 22.8, dia2: 24.0, foto: 25.2, kaset: 27.0 };
const DARK = [.74, .56, .64];
function shots(t) {
  const P = (a, b) => clamp((t - a) / (b - a));
  if (t < S.label) { const k = out(P(0, .55)), k2 = P(0, 1.8), b = [600, 430, 470, 0], c = [mix(560, 602, k), mix(440, 425, k), mix(529, 466, k) - 26 * k2, mix(-5, 0, k)]; view('A', [0, 0, W, H], c, t, { base: b, act: { dia: { tilt: mix(-4, 1.5, ss(.1, .6, t)) } } }); caption(t, 1480); }
  else if (t < S.masa) { const k = out(P(S.label, S.label + .5)), k2 = P(S.label, S.masa), c = [mix(330, 232, k) - 12 * k2, mix(400, 392, k), mix(520, 372, k) - 34 * k2, mix(3, -1, k)]; view('A', [0, 0, W, H], c, t, { base: [232, 392, 380, 0], par: .012 }); caption(t, 1560); }
  else if (t < S.judul) { const k2 = P(S.masa, S.judul), c = [1030 + 10 * k2, 400, 500 - 34 * k2, 1 - k2]; view('A', [0, 0, W, H], c, t, { base: [1030, 400, 500, 0], act: { mas: { tilt: mix(0, -3.5, ss(5.0, 5.4, t)) + mix(0, 4, ss(6.1, 6.5, t)) } } }); caption(t, 1440); }
  else if (t < S.putar) { const k = out(P(S.judul, S.judul + .4)), k2 = P(S.judul, S.putar); x.fillStyle = '#140406'; x.fillRect(0, 0, W, H);
    view('B', [0, mix(-954, 0, k), W, 954], [858, 292 + 4 * k2, 700 - 30 * k2, 0], t, { base: [858, 292, 700, 0], act: { dia: { tilt: 1.5 * Math.sin(k2 * 3) }, mas: { mouth: .3, tilt: -1.5 } } });
    view('B', [0, mix(H, 966, k), W, 954], [846, 700, 500 - 60 * k2, -2 + 3 * k2], t, { base: [846, 700, 500, 0], par: .02 }); caption(t, 960, 960, 84); }
  else if (t < S.jarum) { const k2 = P(S.putar, S.jarum), c = [1030, 405, 520 - 40 * k2, 1.5 * k2]; view('B', [0, 0, W, H], c, t, { base: [1030, 400, 520, 0], act: { mas: { mouth: .35, tilt: mix(-2, 3, ss(9.9, 10.5, t)) } } }); caption(t, 1530); }
  else if (t < S.suara) { const k2 = ss(S.jarum, S.suara, t); turntable(t, mix(.8, .9, k2), 500, 1040, { dim: ss(12.3, 12.9, t) * .6 }); }
  else if (t < S.kaget) { const k2 = P(S.suara, S.kaget); turntable(t, mix(1.0, 1.1, k2), 540, 1060, { dim: .62, ghost: .22 * ss(14.2, 16.4, t) }); grooveText(t, 540, 1060, 455); }
  else if (t < S.besok) { const k2 = P(S.kaget, S.besok), wide = mix(1, 1.26, back(P(S.kaget, S.kaget + .25))), j = (1 - P(S.kaget, S.kaget + .3)) * 9 * Math.sin(t * 90); x.fillStyle = '#0a0204'; x.fillRect(0, 0, W, H);
    view('B', [0, 0, W, 954], [690 + j, 395, 430 - 45 * k2, -2], t, { base: [690, 395, 430, 0], light: DARK, glow: .55, act: { dia: { eye: wide, mouth: .1, tilt: -3 } } });
    view('B', [0, 966, W, 954], [1000 - j, 262, 430 - 45 * k2, 2], t, { base: [1000, 262, 430, 0], light: DARK, glow: .55, act: { mas: { eye: wide, mouth: 1.1, tilt: 3 } } }); caption(t, 960, 980, 88); }
  else if (t < S.tanya) { const k2 = P(S.besok, S.tanya); turntable(t, mix(1.14, 1.26, k2), 540, 1090, { dim: .62, ghost: mix(.22, .85, ss(18.8, 20.8, t)) }); grooveText(t, 540, 1090, 505); }
  else if (t < S.senyum) { const k2 = P(S.tanya, S.senyum), c = [1010, 330, 400 - 40 * k2, -2]; view('B', [0, 0, W, H], c, t, { base: [1010, 330, 400, 0], light: DARK, glow: .55, act: { mas: { eye: 1.22, mouth: .12, tilt: -2 } } }); caption(t, 1500); }
  else if (t < S.dia2) { const k = back(P(S.senyum, S.senyum + .3)), k2 = P(S.senyum, S.dia2), c = [670, 455, mix(620, 500, k) - 20 * k2, mix(6, -1.5, k)]; view('C', [0, 0, W, H], c, t, { base: [670, 455, 520, 0], act: { dia: { tilt: mix(-5, 1, k) } } }); caption(t, 1500); }
  else if (t < S.foto) { const k = back(P(S.dia2, S.dia2 + .3)), k2 = P(S.dia2, S.foto), c = [1038, 440, mix(640, 528, k) - 20 * k2, mix(-6, 1.5, k)]; view('C', [0, 0, W, H], c, t, { base: [1038, 440, 528, 0], act: { mas: { tilt: mix(5, -1, k) } } }); }
  else if (t < S.kaset) { // jendela bidik
    let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#b3211f'); g.addColorStop(1, '#6f0f12'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const k2 = P(S.foto, S.kaset), h = 1120; view('C', [0, 300, W, h], [862, 470, 900 - 30 * k2, 0], t, { base: [862, 470, 900, 0] });
    x.strokeStyle = '#fff8ec'; x.lineWidth = 9; x.lineCap = 'round'; const m = 52, q = 92; for (const [a, b, sx, sy] of [[m, 300 + m, 1, 1], [W - m, 300 + m, -1, 1], [m, 300 + h - m, 1, -1], [W - m, 300 + h - m, -1, -1]]) { x.beginPath(); x.moveTo(a + q * sx, b); x.lineTo(a, b); x.lineTo(a, b + q * sy); x.stroke(); }
    const cd = Math.ceil(S.kaset - t - .0001); if (t > 25.2) { x.fillStyle = '#ffffff'; x.globalAlpha = Math.sin(t * 10) > 0 ? 1 : .25; x.beginPath(); x.arc(112, 395, 15, 0, 7); x.fillStyle = '#ff4b42'; x.fill(); x.globalAlpha = 1; } caption(t, 1600); }
  else { wall(t); if (t > 31) { x.fillStyle = `rgba(10,0,2,${.45 * ss(31, 31.3, t)})`; x.fillRect(0, 0, W, H); } caption(t, 960, 1000, 150); }
}
// kilat dan butir
const noise = document.createElement('canvas'); noise.width = noise.height = 256; { const n = noise.getContext('2d'), d = n.createImageData(256, 256), r = OM.random(7); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } n.putImageData(d, 0, 0); }
let ok = false, last = 0;
function draw(t) {
  last = t; if (!ok) return; t = Math.min(t, END - 1e-3);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none';
  if (!cardReady) { view('C', [0, 0, 700, 800], PC, 27.4, { mute: 1 }); cardPhoto.getContext('2d').drawImage(cv, 0, 0, 700, 800, 0, 0, 700, 800); cardReady = true; }
  shots(t);
  for (const [a, d, v] of [[S.senyum, .22, .55], [S.kaset, .55, 1]]) if (t >= a && t < a + d) { x.fillStyle = `rgba(255,248,236,${v * Math.pow(1 - (t - a) / d, 2)})`; x.fillRect(0, 0, W, H); }
  const f = Math.round(t * 30), ox = (f * 97) % 256, oy = (f * 61) % 256; x.globalAlpha = .07; x.globalCompositeOperation = 'overlay'; for (let i = -1; i < 5; i++) for (let j = -1; j < 8; j++) x.drawImage(noise, i * 256 + ox, j * 256 + oy); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
}
const tl = gsap.timeline({ paused: true }); for (const [k, v] of Object.entries(S)) tl.addLabel('scene:' + k, v);
OM.clock(tl, draw, END);
window.__timelines = window.__timelines || {}; window.__timelines.film = tl;
const wait = ready.then(() => { ok = true; draw(last); window.__ready = true; });
if (OM.ready) OM.ready(wait);
})();
