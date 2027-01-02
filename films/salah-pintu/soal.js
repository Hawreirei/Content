// 5 babak × 5 soal; babak terakhir campur semua operasi. [soal, kiri, kanan, jawaban, asal jebakan]. '^' = pangkat.
const SOAL = [
  { nama: 'TAMBAH', cap: 'Gerakkan kepalamu ke pintu yang benar!', q: [
    ['27 + 15', 42, 32, 42, 'lupa menyimpan'], ['38 + 24', 52, 62, 62, 'lupa menyimpan'], ['46 + 19', 55, 65, 65, 'lupa menyimpan'],
    ['57 + 36', 93, 83, 93, 'lupa menyimpan'], ['48 + 34', 72, 82, 82, 'lupa menyimpan']] },
  { nama: 'KURANG', cap: 'Pengurangan. Awas kebalik!', q: [
    ['52 − 18', 46, 34, 34, 'satuan dibalik: 8 − 2'], ['63 − 27', 36, 44, 36, 'satuan dibalik: 7 − 3'], ['90 − 43', 53, 47, 47, 'satuan dibalik: 3 − 0'],
    ['72 − 26', 46, 54, 46, 'satuan dibalik: 6 − 2'], ['61 − 35', 26, 34, 26, 'satuan dibalik: 5 − 1']] },
  { nama: 'KALI', cap: 'Perkalian. Masih gampang?', q: [
    ['9 × 7', 64, 63, 63, 'tertukar 8 × 8'], ['7 × 8', 56, 54, 56, 'tertukar 6 × 9'], ['8 × 6', 42, 48, 48, 'tertukar 7 × 6'],
    ['12 × 6', 72, 62, 72, 'lupa menyimpan'], ['15 × 4', 60, 40, 60, 'lupa menyimpan']] },
  { nama: 'BAGI', cap: 'Pembagian. Jangan ngerem!', q: [
    ['72 ÷ 8', 9, 8, 9, 'tertukar pembagi'], ['56 ÷ 7', 7, 8, 8, 'tertukar pembagi'], ['96 ÷ 4', 24, 26, 24, 'sisa 1 puluhan salah dibagi'],
    ['84 ÷ 6', 16, 14, 14, 'sisa 2 puluhan salah dibagi'], ['75 ÷ 5', 11, 15, 15, 'sisa 2 puluhan dilupakan']] },
  { nama: 'CAMPUR', cap: 'Campur semua. Awas tandanya!', q: [
    ['13 × 4', 52, 42, 52, 'lupa menyimpan'], ['68 + 27', 85, 95, 95, 'lupa menyimpan'], ['91 ÷ 7', 14, 13, 13, 'tertukar 98 ÷ 7'],
    ['83 − 47', 36, 44, 36, 'satuan dibalik: 7 − 3'], ['2^5', 10, 32, 32, 'dikira 2 × 5']] },
];
if (typeof module !== 'undefined') module.exports = { SOAL };
