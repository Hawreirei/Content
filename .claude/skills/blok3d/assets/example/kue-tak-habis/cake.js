// ---------- the cake: lapis legit, halved again and again ----------
function lapisSide() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d');
  for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#F0C15A' : '#6A3418'; g.fillRect(0, i * 128 / 9, 64, 128 / 9 + 1); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
const CAKE = { s: 0.5, h: 0.13, y: 0.81 };                       // on the tray, tray top at y 0.81
const N_CUTS = 20;
// region k (1-based): odd k = the left half of what is left, even k = the far ("top" seen from above) half
function regions() {
  let x0 = -CAKE.s / 2, x1 = CAKE.s / 2, z0 = -CAKE.s / 2, z1 = CAKE.s / 2; const out = [];
  for (let k = 1; k <= N_CUTS; k++) {
    if (k % 2) { const xm = (x0 + x1) / 2; out.push({ x0, x1: xm, z0, z1, vertical: true }); x0 = xm; }
    else { const zm = (z0 + z1) / 2; out.push({ x0, x1, z0, z1: zm, vertical: false }); z0 = zm; }
    out[k - 1].rest = { x0, x1, z0, z1 };
  }
  return out;
}
const REG = regions();
