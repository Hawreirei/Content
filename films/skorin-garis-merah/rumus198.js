// 194 kartu di dinding (ditambah 4 rumus film = 198). Semuanya benar secara matematika, tetapi ini ilustrasi, bukan salinan isi PDF-nya.
const KARTU = (() => {
  const id = n => n.toLocaleString('id-ID'), A = [];
  for (let n = 11; n <= 30; n++) A.push(`${n}² = ${id(n * n)}`);
  for (let n = 3; n <= 12; n++) A.push(`${n}³ = ${id(n ** 3)}`);
  for (const [a, b] of [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 8], [3, 8], [5, 8], [7, 8], [1, 16], [3, 16], [1, 20], [3, 20], [7, 20], [9, 20], [1, 25], [1, 40], [1, 50]]) A.push(`${a}/${b} = ${id(a / b * 100)}%`);
  A.push(...`n × 5 = 10n ÷ 2|n × 25 = 100n ÷ 4|n × 125 = 1000n ÷ 8|n × 50 = 100n ÷ 2|n × 9 = 10n − n|n × 11 = 10n + n|n × 99 = 100n − n|n × 101 = 100n + n|n × 15 = 10n + 5n|n ÷ 5 = 2n ÷ 10|n ÷ 25 = 4n ÷ 100|n ÷ 125 = 8n ÷ 1000
|a² − b² = (a+b)(a−b)|(a+b)² = a² + 2ab + b²|(a−b)² = a² − 2ab + b²|a(b+c) = ab + ac|a³ + b³ = (a+b)(a² − ab + b²)|a³ − b³ = (a−b)(a² + ab + b²)
|1+2+…+n = n(n+1) ÷ 2|1+3+5+… = n²|2+4+6+… = n(n+1)|suku ke-n = a + (n−1)b|jumlah = n ÷ 2 × (a + akhir)|beda = suku ke-2 − suku ke-1|segitiga: 1, 3, 6, 10|fibonacci: 1, 1, 2, 3, 5|kuadrat: 1, 4, 9, 16|kubik: 1, 8, 27, 64
|untung = jual − beli|rugi = beli − jual|% untung = untung ÷ beli|netto = bruto − tara|diskon 20% lalu 25% = 40%|naik 20% lalu 10% = 32%|turun 10% lalu 10% = 19%|harga × (1 − diskon)|lama = baru ÷ (1 + naik)
|orang × hari = tetap|rata-rata = jumlah ÷ n|jumlah = rata-rata × n|sudut ÷ 360° × total|kerja per jam = 1 ÷ waktu
|s = v × t|v = s ÷ t|t = s ÷ v|36 km/jam = 10 m/s|72 km/jam = 20 m/s|berpapasan: v1 + v2|menyusul: v1 − v2|skala = peta ÷ asli
|persegi = s²|persegi panjang = p × l|keliling = 2(p + l)|segitiga = a × t ÷ 2|jajar genjang = a × t|trapesium = (a+b) × t ÷ 2|belah ketupat = d1 × d2 ÷ 2|kubus = s³|permukaan kubus = 6s²|balok = p × l × t|3, 4, 5|5, 12, 13|8, 15, 17|7, 24, 25|9, 40, 41|20, 21, 29|segitiga = 180°|segi empat = 360°|segi-n = (n−2) × 180°|sudut lurus = 180°
|1 jam = 3.600 detik|1 ha = 10.000 m²|1 km² = 100 ha|1 m³ = 1.000 liter|1 lusin = 12|1 gros = 144|1 kodi = 20|1 rim = 500|1 kuintal = 100 kg|1 ton = 1.000 kg|1 abad = 100 tahun|1 windu = 8 tahun
|habis dibagi 2: genap|habis dibagi 3: jumlah digit|habis dibagi 4: 2 digit akhir|habis dibagi 5: akhir 0, 5|habis dibagi 6: 2 dan 3|habis dibagi 8: 3 digit akhir|habis dibagi 9: jumlah digit
|genap + genap = genap|ganjil + ganjil = genap|genap + ganjil = ganjil|ganjil × ganjil = ganjil|(−) × (−) = (+)|(−) × (+) = (−)
|p maka q, p: jadi q|p maka q, bukan q: bukan p|p maka q, q maka r: p maka r|bukan semua = ada yang tidak|bukan ada = semua tidak|p atau q, bukan p: jadi q
|putar 90°|putar 180°|putar 45°|cermin kiri-kanan|cermin atas-bawah|dua cermin = putar 180°`.replace(/\n/g, '').split('|'));
  for (let a = 12; a <= 19 && A.length < 194; a++) for (let b = a + 1; b <= 22 && A.length < 194; b++) A.push(`${a} × ${b} = ${a * b}`);
  for (let i = A.length - 1, R = rng(8); i > 0; i--) { const j = Math.floor(R() * (i + 1)); [A[i], A[j]] = [A[j], A[i]]; }   // diacak supaya temanya tidak menggerombol
  return A;
})();
