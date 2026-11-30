// Model sheet: every sprite frame, the props and the 2D close-ups (?sheet)
import { atlasOf, TABLES } from './chars.js';
import { coconut, bush, rattanChair, table, teplok, clock, toples, sandals, cloth } from './desa_art.js';
export async function drawModelSheet(cv) {
  const g = cv.getContext('2d'), W = cv.width; g.fillStyle = '#5a5048'; g.fillRect(0, 0, W, cv.height); g.imageSmoothingEnabled = false;
  let y = 20;
  for (const k of Object.keys(TABLES)) {
    const A = atlasOf(k), s = Math.min(5, (W - 40) / A.canvas.width);
    g.drawImage(A.canvas, 20, y, A.canvas.width * s, A.canvas.height * s); y += A.canvas.height * s + 16;
  }
  let x = 20; const props = [coconut(1), bush(2), rattanChair(), table(), teplok().c, clock(), toples(), sandals(), sandals(true), cloth(30, 40)];
  for (const c of props) { const s = c.height > 100 ? 2 : 4; g.drawImage(c, x, y, c.width * s, c.height * s); x += c.width * s + 14; }
  y += 320;
  try { const { sheetCloseups } = await import('./closeups.js'); await sheetCloseups(g, 20, y, W); } catch (e) { console.log('closeups', e.message); }
}
