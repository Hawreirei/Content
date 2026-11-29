// Model sheet: every character frame drawn large (nearest-neighbour) with what it is for.
import { atlasOf } from './chars.js';

const ROWS = [
  ['Bayu', 'bayu', [['stand', 'Berdiri · netral', 'pulang, mendengar pesan'], ['walk', 'Berjalan · takut', 'mata melebar, alis naik'], ['standDim', 'Teplok meredup', 'minyak hampir habis'], ['frozen', 'Kaku · mata terpejam', 'bahu naik, keringat dingin'], ['kneel', 'Berlutut · menatap', 'kain mori bertuliskan namanya'], ['noLamp', 'Tanpa teplok', 'di gerbang, sore hari']]],
  ['Yang tertukar', 'bayu', [['other', '“Bayu” di teras', 'mata hitam, senyum terlalu lebar'], ['lost', 'Bayu yang tertinggal', 'pucat, kosong, tanpa bayangan']]],
  ['Pak Darmo', 'darmo', [['grip', 'Memegang lengan', 'berat, menahan sesuatu'], ['glance', 'Melirik ke beringin', 'mata bergeser ke samping'], ['whisper', 'Berbisik', 'tangan di samping mulut']]],
  ['Sosok & warga', null, [['figure:a', 'Sosok putih', 'mata merah, rambut menutup wajah'], ['wargaPr:a', 'Warga · ibu', 'menyapa “Bayu” di pagi hari'], ['wargaLk:a', 'Warga · bapak', 'melambai, membawa cangkul']]],
];

export async function drawModelSheet(cv) {
  const W = cv.width, H = cv.height, g = cv.getContext('2d');
  await Promise.all(['400 40px "IM Fell English"', 'italic 400 40px "IM Fell English"'].map(f => document.fonts.load(f)));
  g.fillStyle = '#0d1210'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#e9e4d6'; g.font = '400 54px "IM Fell English"'; g.textBaseline = 'alphabetic'; g.fillText('MALAM KEEMPAT PULUH', 70, 92);
  g.fillStyle = 'rgba(150,26,20,.9)'; g.fillRect(70, 110, 70, 3);
  g.font = 'italic 400 34px "IM Fell English"'; g.fillStyle = '#b9b3a2'; g.fillText('Model sheet · Horor Nusantara · semua digambar per piksel dengan kode', 70, 158);
  const S = 6, colW = 300; let y = 210;
  for (const [title, kind0, frames] of ROWS) {
    g.fillStyle = '#e9e4d6'; g.font = '400 36px "IM Fell English"'; g.fillText(title, 70, y + 30);
    let x = 70; const top = y + 50;
    for (const [key, label, note] of frames) {
      const [kind, fr] = key.includes(':') ? key.split(':') : [kind0, key];
      const A = atlasOf(kind), i = A.names.indexOf(fr), w = A.FW * S, h = A.FH * S;
      g.fillStyle = '#17201b'; g.fillRect(x, top, colW - 20, 58 * S + 10);
      g.imageSmoothingEnabled = false;
      g.drawImage(A.canvas, i * A.FW, 0, A.FW, A.FH, x + (colW - 20 - w) / 2, top + 58 * S + 5 - h, w, h);
      g.fillStyle = '#e9e4d6'; g.font = '400 25px "IM Fell English"'; g.fillText(label, x + 6, top + 58 * S + 46);
      g.fillStyle = '#9a9484'; g.font = 'italic 400 22px "IM Fell English"'; g.fillText(note, x + 6, top + 58 * S + 76);
      x += colW;
    }
    y += 58 * S + 150;
  }
}
