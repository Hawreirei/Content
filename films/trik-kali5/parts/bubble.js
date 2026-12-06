
function bubble(g, id, x, y, w, h, parts, size, tail) {
  g.save(); g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 8; g.shadowOffsetX = 4; g.shadowOffsetY = 6; g.fillStyle = '#FBF8F0';
  g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 28); g.moveTo(x + tail[0], y + h / 2 - 2); g.lineTo(x + tail[1], y + h / 2 + 46); g.lineTo(x + tail[0] + 50, y + h / 2 - 2); g.fill();
  g.shadowColor = 'transparent'; g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke(); g.restore();
  rich(g, id, parts, x, y + size * .36, size);
}
