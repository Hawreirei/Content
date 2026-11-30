// Model sheet: every character frame drawn large (nearest-neighbour) with what it is for.
import { atlasOf } from './chars.js';
import { drawCloseups } from './closeups.js';

const ROWS = [
  ['Rudi & motornya', [['motor:solo', 'Rudi · narik sendiri', 'jaket & helm ungu aplikasi'], ['motor:duo', 'Membonceng', 'penumpang memeluk tas'], ['motor:duoLean', 'Penumpang berbisik', 'mendekat ke helm Rudi'], ['motor:duoStop', 'Berhenti di lampu merah', 'kaki Rudi turun']]],
  ['Penumpang, Anto, pagi', [['woman:phone', 'Penumpang · menunggu', 'hoodie, masker, rambut panjang'], ['woman:look', 'Menoleh ke ujung jalan', 'gelisah'], ['anto:stop', 'Anto', 'visor terbuka, mata merah, berteriak'], ['rudiSit:a', 'Rudi di warung', 'HP di tangan, menunduk'], ['dog:a', 'Anjing gang', 'menggonggong']]],
];
export async function drawModelSheet(cv) {
  const W = cv.width, H = cv.height, g = cv.getContext('2d');
  await Promise.all(['400 40px "IM Fell English"', 'italic 400 40px "IM Fell English"', '600 30px "Fredoka"'].map(f => document.fonts.load(f)));
  g.fillStyle = '#0c0e12'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#e9e4d6'; g.font = '400 54px "IM Fell English"'; g.fillText('ORDER TERAKHIR', 70, 92);
  g.fillStyle = 'rgba(150,26,20,.9)'; g.fillRect(70, 110, 70, 3);
  g.font = 'italic 400 32px "IM Fell English"'; g.fillStyle = '#b9b3a2'; g.fillText('Model sheet · Horor Nusantara (kota malam) · semua digambar per piksel dengan kode', 70, 156);
  const S = 5, colW = 360; let y = 200;
  for (const [title, frames] of ROWS) {
    g.fillStyle = '#e9e4d6'; g.font = '400 36px "IM Fell English"'; g.fillText(title, 70, y + 30);
    let x = 70; const top = y + 50, boxH = 56 * S + 10;
    for (const [key, label, note] of frames) {
      const [kind, fr] = key.split(':'), A = atlasOf(kind), i = A.names.indexOf(fr), w = A.FW * S, h = A.FH * S;
      g.fillStyle = '#161a20'; g.fillRect(x, top, colW - 20, boxH);
      g.imageSmoothingEnabled = false; g.drawImage(A.canvas, i * A.FW, 0, A.FW, A.FH, x + (colW - 20 - w) / 2, top + boxH - 5 - h, w, h);
      g.fillStyle = '#e9e4d6'; g.font = '400 25px "IM Fell English"'; g.fillText(label, x + 6, top + boxH + 36);
      g.fillStyle = '#9a9484'; g.font = 'italic 400 22px "IM Fell English"'; g.fillText(note, x + 6, top + boxH + 64);
      x += colW;
    }
    y += boxH + 140;
  }
  await drawCloseups(g, 70, y, W - 140);
}
