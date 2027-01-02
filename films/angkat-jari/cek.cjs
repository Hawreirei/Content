// node cek.cjs: trik jari diuji untuk semua 6–10, tiap soal dihitung ulang, dan durasi di film.js harus cocok dengan jadwal.
const { Q, SELESAI, INTRO } = require('./soal.js'), fs = require('fs'); let bad = 0;
for (let a = 6; a <= 10; a++) for (let b = 6; b <= 10; b++) bad += (a - 5 + b - 5) * 10 + (10 - a) * (10 - b) !== a * b;
for (const q of Q) { const ok = q.pul + q.sat === q.a * q.c && q.hasil === q.a * q.c; bad += !ok; console.log(ok ? 'ok' : 'SALAH', `${q.t.toFixed(1)}s babak ${q.r + 1}: ${q.a} × ${q.c} | jari ${q.x} & ${q.y} → ${q.pul} + ${q.sat} = ${q.hasil}`); }
const d = +fs.readFileSync(__dirname + '/film.js', 'utf8').match(/DUR = ([\d.]+)/)[1]; console.log('durasi', d, 'jadwal', SELESAI); if (d !== SELESAI || new Set(Q.map(q => [q.a, q.c].sort() + '')).size !== Q.length) bad++; process.exit(bad ? 1 : 0);
