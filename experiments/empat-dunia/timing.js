// Shared timing for all four worlds (mirror of timing.py).
export const W = 1080, H = 420, FPS = 30, SEG = 3.5;
export const N = Math.round(4 * SEG * FPS); // 420

export function charState(t, k) {
  const u = (t - SEG * k) / SEG;
  const last = k === 3;
  if (u < 0 || (u > 1 && !last)) return {present: false, x: -1, hop: 0, moving: false, phase: 0, wave: 0, u};
  let x, moving, hop = 0, wave = 0;
  if (u < 0.4) { x = -0.1 + 0.6 * (u / 0.4); moving = true; }
  else if (u < 0.6) { x = 0.5; moving = false; hop = Math.sin(Math.PI * (u - 0.4) / 0.2) * 0.55; }
  else if (last) { x = 0.5; moving = false; wave = Math.min(1, (u - 0.6) / 0.1); }
  else { x = 0.5 + 0.6 * (u - 0.6) / 0.4; moving = true; }
  const phase = moving ? t * 2 * Math.PI * 2.2 : 0;
  return {present: true, x, hop, moving, phase, wave, u};
}
