// Order Terakhir — storyboard frames (t = shot number), the film (?film) and the model sheet (?sheet).
const W = window.innerWidth || 1080, H = window.innerHeight || 1920, Q = new URLSearchParams(location.search);
const ov = document.getElementById('ov'); ov.width = W; ov.height = H;
if (Q.has('sheet')) {
  const { drawModelSheet } = await import('./modelsheet.js');
  await drawModelSheet(ov);
  window.DUR = 1; window.render = () => {}; window.READY = true;
} else {
  const { start } = await import('./board.js');
  await start(W, H, ov, Q);
}
