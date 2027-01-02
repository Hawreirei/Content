// node cek.cjs: tangan yang tampil harus menghasilkan jawabannya; contoh, pemanasan, dan senamnya memuat semua 25 pasangan 6–10; di babak cepat tiap tangan selalu berganti.
const { Q, TUTOR, SELESAI } = require('./soal.js'), fs = require('fs'); let bad = 0;
for (const q of [...TUTOR, ...Q]) bad += (q.x + q.y) * 10 + (5 - q.x) * (5 - q.y) !== q.hasil || q.x < 1 || q.y > 5;
bad += new Set([...TUTOR, ...Q].map(q => q.a + 'x' + q.c)).size !== 25;
for (let i = 1; i < Q.length; i++) if (Q[i].r > 2 && Q[i].r === Q[i - 1].r && (Q[i].a === Q[i - 1].a || Q[i].c === Q[i - 1].c)) { bad++; console.log('tangan tidak berganti', Q[i].a, Q[i].c); }
const d = +fs.readFileSync(__dirname + '/film.js', 'utf8').match(/DUR = ([\d.]+)/)[1]; bad += d !== SELESAI; console.log(Q.length, 'gerakan, durasi', d, SELESAI, bad ? 'ADA MASALAH' : 'beres'); process.exit(bad ? 1 : 0);
