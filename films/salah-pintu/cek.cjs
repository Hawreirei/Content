// node cek.cjs: semua jawaban dihitung ulang, dan pola kiri/kanan diperiksa.
const { SOAL } = require('./soal.js'); let seq = '', bad = 0;
for (const b of SOAL) for (const [s, l, r, a] of b.q) {
  const [, x, o, y] = s.match(/(\d+)\s*([+−×÷^])\s*(\d+)/), v = { '+': +x + +y, '−': x - y, '×': x * y, '÷': x / y, '^': x ** y }[o];
  const ok = v === a && (l === a) !== (r === a); bad += !ok; seq += l === a ? 'L' : 'R'; console.log(ok ? 'ok   ' : 'SALAH', s, '=', v, `| ${l}  ${r}`);
}
const n = seq.length, run = Math.max(...seq.match(/L+|R+/g).map(q => q.length)); console.log(seq, 'kiri', seq.split('L').length - 1, 'kanan', seq.split('R').length - 1, 'beruntun maks', run);
process.exit(bad || n !== 25 || run > 3 ? 1 : 0);
