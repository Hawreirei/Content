// Overlay for 9:16: narration subtitles, voices from nowhere (grey, with a dash), the dialogue box, the title card.
// Safe areas for vertical feeds: nothing above y ≈ 230 or below y ≈ H − 380.
export async function uiReady() {
  await Promise.all(['400 40px "IM Fell English"', 'italic 400 40px "IM Fell English"'].map(f => document.fonts.load(f)));
}
function wrap(g, text, maxW) { const ws = text.split(' '), out = []; let cur = ''; for (const w of ws) { const n = cur ? cur + ' ' + w : w; if (g.measureText(n).width > maxW && cur) { out.push(cur); cur = w; } else cur = n; } out.push(cur); return out; }

export function drawUI(cv, s) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height;
  g.clearRect(0, 0, W, H);
  if (s.title) {
    g.save(); g.globalAlpha = s.titleA ?? 1; g.textAlign = 'center'; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#e9e4d6'; g.font = '400 92px "IM Fell English"'; g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 18;
    g.fillText('MALAM', W / 2, H * .44); g.fillText('KEEMPAT PULUH', W / 2, H * .44 + 104);
    g.shadowBlur = 0; g.fillStyle = 'rgba(150,26,20,.95)'; g.fillRect(W / 2 - 50, H * .44 + 146, 100, 3);
    g.restore();
  }
  if (s.sub) {
    const voice = s.sub.kind === 'voice';
    g.save(); g.globalAlpha = s.subA ?? 1; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.font = voice ? 'italic 400 64px "IM Fell English"' : 'italic 400 56px "IM Fell English"';
    const text = voice ? '— ' + s.sub.text : s.sub.text, lines = wrap(g, text, W - 170), lh = voice ? 78 : 70;
    const y1 = H - 440, y0 = y1 - (lines.length - 1) * lh, tw = Math.max(...lines.map(l => g.measureText(l).width));
    const sh = g.createLinearGradient(0, y0 - 80, 0, y1 + 45); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(.5, 'rgba(0,0,0,.5)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sh; g.fillRect(W / 2 - tw / 2 - 140, y0 - 80, tw + 280, y1 - y0 + 125);
    g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 10; g.shadowOffsetY = 2;
    g.fillStyle = voice ? '#b8c4bc' : '#e9e4d6';
    lines.forEach((l, i) => g.fillText(l, W / 2, y0 + i * lh)); g.restore();
  }
  if (s.dlg) {   // dark plate, thin dried-blood border, bone-white text, name plate on the top edge
    const bw = W - 110, x = 55, lines = (() => { g.font = '400 50px "IM Fell English"'; return wrap(g, s.dlg.text, bw - 110); })();
    const bh = 90 + lines.length * 64, y = H - 400 - bh + (1 - (s.dlgA ?? 1)) * 14;
    g.save(); g.globalAlpha = s.dlgA ?? 1;
    const bg = g.createLinearGradient(0, y, 0, y + bh); bg.addColorStop(0, 'rgba(12,16,14,.88)'); bg.addColorStop(1, 'rgba(6,8,7,.92)');
    g.fillStyle = bg; g.fillRect(x, y, bw, bh);
    g.strokeStyle = 'rgba(140,34,26,.9)'; g.lineWidth = 2; g.strokeRect(x + .5, y + .5, bw - 1, bh - 1);
    g.strokeStyle = 'rgba(233,228,214,.18)'; g.lineWidth = 1; g.strokeRect(x + 8.5, y + 8.5, bw - 17, bh - 17);
    g.font = '400 40px "IM Fell English"'; const nw = g.measureText(s.dlg.who).width + 56;
    g.fillStyle = 'rgba(8,10,9,.96)'; g.fillRect(x + 36, y - 30, nw, 58); g.strokeStyle = 'rgba(140,34,26,.9)'; g.lineWidth = 1.5; g.strokeRect(x + 36.5, y - 29.5, nw - 1, 57);
    g.fillStyle = '#e9e4d6'; g.textBaseline = 'middle'; g.fillText(s.dlg.who, x + 64, y - 1);
    g.font = '400 50px "IM Fell English"'; g.fillStyle = '#f0ebdc'; g.textBaseline = 'alphabetic';
    let k = s.dlgShown ?? 1e9;   // typewriter: characters shown so far
    lines.forEach((l, i) => { g.fillText(l.slice(0, Math.max(0, k)), x + 56, y + 96 + i * 64); k -= l.length + 1; });
    if ((s.dlgShown ?? 1e9) >= s.dlg.text.length && s.caret) { g.fillStyle = 'rgba(140,34,26,.95)'; const tx = x + bw - 50, ty = y + bh - 34; g.beginPath(); g.moveTo(tx - 9, ty - 5); g.lineTo(tx + 9, ty - 5); g.lineTo(tx, ty + 6); g.fill(); }
    g.restore();
  }
  if (s.black) { g.fillStyle = `rgba(0,0,0,${Math.min(1, s.black)})`; g.fillRect(0, 0, W, H); }
}
