// HAWREIREI — Pecahan senilai (1): kenapa 1/2 = 4/8? 9:16, one continuous paper world (see hawreirei-style/STYLE.md).
// Story: Ani and Budi share two equal chocolate bars. Budi gets 1/2 (one big piece), Ani 4/8 (four small) — "not fair!".
// Stack Ani's four pieces on Budi's: the same amount. Meaning: same amount, cut differently. Why the numbers change: halve every piece,
// Budi's pieces and all the pieces both double → 1/2 = 2/4 = 4/8 (×2 top and bottom). Number line: one point, many names.
// Trap (motivated): Budi wants more chocolate — 'if ×2 is allowed, +1 is too?' 1/2 → 2/3; chocolate check shows 2/3 > 1/2. Callback: Budi laughs. Challenge 3/4 = ?/12 (= 9, pinned later).
// Safe space for Instagram Reels: all text inside x 60–1020, y 220–1560, and x ≤ 940 below y 1000.
const DUR = 97.0;
window.DUR = DUR;
const T = {   // voiced: beats = audio time (vo/el/align.json) + VO_OFF 0.3
  pull0: 4.85, toMeja: 4.95, budiGet: 9.26, aniGet: 12.42, protest: 15.8, stack: 22.3, same: 26.12,
  toCut: 26.6, def1: 27.21, def2: 29.89, bar: 33.13, cut1: 34.89, c1: 37.24, f2: 40.6, cut2: 43.56, c2: 44.68, f3: 47.27, why: 50.74,
  toLine: 55.5, d1: 57.32, d2: 58.5, d3: 59.7, name: 62.68, trap: 64.93, tslip: 69.0, tmove: 72.03, choc: 73.13, more: 74.79, wrong: 77.71, rule: 78.71,
  toBack: 81.1, happy: 81.8, toBonus: 85.3, bonus: 86.0, comment: 90.09, cta: 91.75, out: 94.7, end: 96.0,
};
let VO_OFF = 0.3;
const SAY = {
  v01: { s: [1], p: ['F{1}{2}, atau F{4}{8}.', 'Mana yang lebih banyak?'] },
  v02: { s: [1, 2], p: ['Ani dan Budi berbagi cokelat batang yang sama besar.', 'Budi dapat F{1}{2}: satu potong besar.', 'Ani dapat F{4}{8}: empat potong kecil.'] },
  v03: { s: [1], p: ['Budi protes.', 'Ani dapat 4 potong, aku cuma 1! Nggak adil!'] },
  v04: { s: [1], p: ['Coba kita tumpuk. Empat potong Ani…', 'pas menutup satu potong Budi. Sama banyak!'] },
  v05: { s: [1], p: ['Jadi, pecahan senilai artinya:', 'jumlahnya sama, cara memotongnya yang berbeda.'] },
  v06: { s: [1, 2, 3], p: ['Kenapa angkanya bisa berubah?', 'Kita belah setiap potongan jadi dua.', 'Potongan Budi jadi 2, seluruh cokelat jadi 4.', 'F{1}{2} sama dengan F{2}{4}.'] },
  v07: { s: [1], p: ['Belah dua lagi. Budi punya 4, seluruhnya 8.', 'F{4}{8}.'] },
  v08: { s: [1, 2], p: ['Lihat: setiap kali dibelah,', 'angka atas dan bawah sama-sama dikali 2.', 'Karena keduanya menghitung potongan yang sama.'] },
  v09: { s: [1, 2], p: ['Di garis bilangan, F{1}{2}, F{2}{4}, dan F{4}{8}', 'jatuh di titik yang sama.', 'Satu bilangan, banyak nama.'] },
  v10: { s: [1, 2], p: ['Budi punya ide: kalau dikali boleh,', 'ditambah juga boleh dong?', 'F{1}{2}, tambah 1 di atas dan bawah: F{2}{3}.'] },
  v11: { s: [1, 2], p: ['Ani mengecek pakai cokelat.', 'F{2}{3} ternyata lebih banyak dari F{1}{2}! Salah!', 'Yang boleh hanya dikali atau dibagi.'] },
  v12: { p: ['Budi tertawa. Dari awal, cokelatnya memang sama banyak.'] },
  v13: { s: [1, 2], p: ['Sekarang giliranmu.', 'F{3}{4} sama dengan berapa per 12?', 'Tulis angkanya saja di komentar!'] },
  v14: { p: ['Follow untuk matematika sehari-hari lainnya!'] },
};
const DRAFT = {
  v01: [.3, 3.6, [2.0]], v02: [4.0, 13.4, [7.2, 10.3]], v03: [13.8, 18.8, [14.9]], v04: [19.2, 24.8, [22.4]], v05: [25.2, 30.2, [27.6]],
  v06: [30.6, 43.0, [32.4, 35.6, 40.4]], v07: [43.4, 48.1, [46.8]], v08: [48.5, 56.8, [50.4, 53.6]], v09: [57.2, 64.6, [60.4, 62.6]],
  v10: [65.0, 72.6, [67.6, 69.6]], v11: [73.0, 80.6, [74.8, 78.8]], v12: [81.0, 85.0, []], v13: [85.4, 92.0, [86.6, 90.0]], v14: [92.4, 95.0, []],
};
