// Film contoh: sup tahu wortel (9 adegan). Salin lewat tools/new_film.sh, lalu ganti bahan, isi, dan urutannya.
// Semua adegan di sini "siap pakai" (lib/siap.js). Adegan sendiri: add(panjang, () => ({ scene, cam, light, tick })), contohnya di contoh/udang-galah/film.js.
import { film, rajang, kuah, tuang, aduk, bukaTutup, tabur, saji, permukaan, semangkuk, B, P, RB } from 'cozyfood';
const { add, selesai } = film({ musik: { tempo: 84, nada: 0 } });

// isi panci: potongan yang sama dari papan sampai meja. s = besar potongan di kuah
const KUAH = '#C99F5C', BENING = { warna: '#BE9C5E', tint: '#F0E0B4' };
const wortel = (n, s = .62) => [...Array(n)].map((_, i) => B.satu('wortel', { di: .1 + i * .05, s }));
const tahu = (n, s = .70) => [...Array(n)].map((_, i) => B.satu('tahu', { outline: i % 4, di: .2, s, rebah: false }));
const daun = (n, k = 1) => [...Array(n)].map((_, i) => B.lembar({ L: .46 * k, W: .32 * k, seed: 3 + i, hue: .15 + .2 * (i % 3) }));
const campur = (...L) => { const o = [], n = Math.max(...L.map(l => l.length)); for (let i = 0; i < n; i++) for (const l of L) if (l[i]) o.push(l[i]); return o; };   // selang-seling supaya tersebar rata

add(1.20, rajang({ bahan: 'wortel' }));
add(1.05, rajang({ bahan: 'tahu' }));
add(.80, rajang({ bahan: 'daunBawang' }));
add(1.15, kuah({ warna: KUAH, isi: () => wortel(8) }));
add(.95, tuang({ warna: KUAH, isi: () => tahu(9), sudah: () => wortel(8) }));
add(.95, aduk({ warna: KUAH, isi: () => campur(tahu(9), wortel(8)) }));
add(1.30, bukaTutup({ isi: () => permukaan({ r: RB, ...BENING, isi: campur(daun(5), tahu(8), wortel(7)) }) }));
const mangkuk = (r, k = 1, o = {}) => semangkuk({ r, ...BENING, ...o, isi: campur(daun(5, 1.15 * k), tahu(7, .86 * k), wortel(6, .80 * k)) });
add(1.05, tabur({ mangkuk: () => mangkuk(1.10), butir: 'daunBawang' }));
add(1.15, saji({ benda: () => [[mangkuk(.86, .80, { taburan: ['daunBawang', 60, .44] }), [-.20, 0, 1.12]], [P.bowl(.44, .34), [.88, 0, .26]], [B.nasi(.38, .26), [.88, .20, .26]], [P.spoon(1.4, .20), [-.50, .17, 2.34], .34]], uap: [[-.2, .6, 1.1, .34], [.88, .45, .2, .16]], geser: .5 }));

export const { build, DURATION, SHOTS } = selesai();
