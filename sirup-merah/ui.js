// Overlay (2D canvas over the 3D frame): the pixel close-ups, the dripping title, narration subtitles, dialogue boxes,
// the text card, fades and the end card. Absolute sizes are for a 1080×1920 frame.
import { larasArt, glassArt, rackArt, labelArt, mirrorArt } from './closeups.js';

export async function uiReady() { try { await document.fonts.load('400 60px "IM Fell English"'); await document.fonts.load('italic 400 60px "IM Fell English"'); } catch (e) { } }
function wrap(g, text, maxW) { const ws = text.split(' '), out = []; let cur = ''; for (const w of ws) { const n = cur ? cur + ' ' + w : w; if (g.measureText(n).width > maxW && cur) { out.push(cur); cur = w; } else cur = n; } out.push(cur); return out; }

const ART = {}, MAKE = {
  laras: () => larasArt(), larasLamp: () => larasArt({ light: 'lamp' }), larasDark: () => larasArt({ dark: .8 }),
  glass: () => glassArt(), glassDark: () => glassArt({ dark: 1 }),
  rackDimas: () => rackArt('DIMAS'), rackRiko: () => rackArt('RIKO'), labelDimas: () => labelArt('DIMAS'), labelRiko: () => labelArt('RIKO'),
  mirror: () => mirrorArt(),
};
const art = k => ART[k] ?? (ART[k] = MAKE[k]());

// a close-up: cover the frame, then zoom z about the point (x, y) of the picture (0..1)
function closeup(g, W, H, cu) {
  const c = art(cu.art), k = Math.max(W / c.width, H / c.height) * (cu.z ?? 1), w = c.width * k, h = c.height * k;
  const px = (cu.x ?? .5) * w, py = (cu.y ?? .5) * h;
  let x = W / 2 - px, y = H / 2 - py; x = Math.min(0, Math.max(W - w, x)); y = Math.min(0, Math.max(H - h, y));
  g.save(); g.globalAlpha = cu.a ?? 1; g.imageSmoothingEnabled = false; g.drawImage(c, Math.round(x), Math.round(y), Math.round(w), Math.round(h)); g.restore();
}

export function drawUI(cv, s) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height;
  g.clearRect(0, 0, W, H); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.save(); g.translate((s.jx ?? 0) - 20, (s.jy ?? 0) - 20);
  if (s.cu) closeup(g, W + 40, H + 40, s.cu);
  g.restore();
  if (s.title) {
    const a = s.titleA ?? 1, d = s.drip ?? 1;
    g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, W, H);
    g.font = '400 128px "IM Fell English"'; g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 20;
    const y1 = H * .42, y2 = y1 + 140; g.fillStyle = '#c4180f';
    g.fillText('SIRUP', W / 2, y1); g.fillText('MERAH', W / 2, y2); g.shadowBlur = 0;
    // drips run down from the bottoms of a few letters
    const drips = [[-150, y1, 70, 9], [-40, y1, 130, 11], [95, y1, 50, 8], [-175, y2, 110, 12], [-20, y2, 190, 13], [130, y2, 80, 9]];
    for (const [dx, by, len, w] of drips) { const l = len * Math.min(1, d * (1 + w / 30)); g.fillRect(W / 2 + dx - w / 2, by, w, l); g.beginPath(); g.arc(W / 2 + dx, by + l, w * .8, 0, Math.PI * 2); g.fill(); }
    g.font = 'italic 400 36px "IM Fell English"'; g.fillStyle = '#d8d2c2'; g.fillText('Arsip Seram #03', W / 2, y2 + 300);
    g.restore();
  }
  if (s.sub) {
    g.save(); g.globalAlpha = s.subA ?? 1; g.textAlign = 'center'; g.font = 'italic 400 56px "IM Fell English"';
    const lines = wrap(g, s.sub.text, W - 170), lh = 70, y1 = s.subY ?? H - 440, y0 = y1 - (lines.length - 1) * lh, tw = Math.max(...lines.map(l => g.measureText(l).width));
    const sh = g.createLinearGradient(0, y0 - 80, 0, y1 + 45); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(.5, 'rgba(0,0,0,.55)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sh; g.fillRect(W / 2 - tw / 2 - 140, y0 - 80, tw + 280, y1 - y0 + 125);
    g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 10; g.shadowOffsetY = 2; g.fillStyle = '#ede6d4';
    lines.forEach((l, i) => g.fillText(l, W / 2, y0 + i * lh)); g.restore();
  }
  if (s.dlg) {
    const bw = W - 110, x = 55, lines = (() => { g.font = '400 50px "IM Fell English"'; return wrap(g, s.dlg.text, bw - 110); })();
    const bh = 90 + lines.length * 64, y = H - 400 - bh + (1 - (s.dlgA ?? 1)) * 14;
    g.save(); g.globalAlpha = s.dlgA ?? 1;
    const bg = g.createLinearGradient(0, y, 0, y + bh); bg.addColorStop(0, 'rgba(16,10,10,.9)'); bg.addColorStop(1, 'rgba(8,5,5,.94)');
    g.fillStyle = bg; g.fillRect(x, y, bw, bh);
    g.strokeStyle = 'rgba(176,26,18,.95)'; g.lineWidth = 2; g.strokeRect(x + .5, y + .5, bw - 1, bh - 1);
    g.strokeStyle = 'rgba(233,228,214,.18)'; g.lineWidth = 1; g.strokeRect(x + 8.5, y + 8.5, bw - 17, bh - 17);
    g.font = '400 40px "IM Fell English"'; const nw = g.measureText(s.dlg.who).width + 56;
    g.fillStyle = 'rgba(10,6,6,.96)'; g.fillRect(x + 36, y - 30, nw, 58); g.strokeStyle = 'rgba(176,26,18,.95)'; g.lineWidth = 1.5; g.strokeRect(x + 36.5, y - 29.5, nw - 1, 57);
    g.fillStyle = '#ede6d4'; g.textBaseline = 'middle'; g.fillText(s.dlg.who, x + 64, y - 1);
    g.font = '400 50px "IM Fell English"'; g.fillStyle = '#f2ecdc'; g.textBaseline = 'alphabetic';
    let k = s.dlgShown ?? 1e9;
    lines.forEach((l, i) => { g.fillText(l.slice(0, Math.max(0, k)), x + 56, y + 96 + i * 64); k -= l.length + 1; });
    g.restore();
  }
  if (s.black) { g.fillStyle = `rgba(0,0,0,${Math.min(1, s.black)})`; g.fillRect(0, 0, W, H); }
  if (s.card) {
    g.save(); g.globalAlpha = s.cardA ?? 1; g.textAlign = 'center'; g.fillStyle = '#ede6d4'; g.font = 'italic 400 58px "IM Fell English"';
    const lines = wrap(g, s.card, W - 220); lines.forEach((l, i) => g.fillText(l, W / 2, H * .47 + (i - (lines.length - 1) / 2) * 76));
    g.restore();
  }
  if (s.end) {
    g.save(); g.globalAlpha = s.endA ?? 1; g.textAlign = 'center';
    g.fillStyle = '#c4180f'; g.font = '400 84px "IM Fell English"'; g.fillText('SIRUP MERAH', W / 2, H * .45);
    g.fillStyle = '#d8d2c2'; g.font = 'italic 400 40px "IM Fell English"'; g.fillText('Fiksi.', W / 2, H * .45 + 80);
    g.fillStyle = 'rgba(176,26,18,.95)'; g.fillRect(W / 2 - 40, H * .45 + 130, 80, 3);
    g.font = '400 40px "IM Fell English"'; g.fillStyle = '#ede6d4'; g.fillText('ARSIP SERAM #03', W / 2, H * .45 + 200);
    g.restore();
  }
}
