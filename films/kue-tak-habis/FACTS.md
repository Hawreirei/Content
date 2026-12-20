# Fakta (dicek dengan Python, `fractions.Fraction`)
- Aturan: setiap kali berbagi, beri tepat setengah dari yang dimiliki.
- Ibu: 10 permen → adik dapat 10 / 2 = 5.
- Teman ke-n mendapat 1/2ⁿ kue: ½, ¼, ⅛, 1/16, …; teman ke-10 dapat 1/2¹⁰ = 1/1.024.
- Setelah 20 teman: total dibagikan ½ + ¼ + … + 1/2²⁰ = 1.048.575/1.048.576; sisa 1/2²⁰ = 1/1.048.576.
- Setelah n teman sisa kue selalu 1/2ⁿ > 0, jadi kue tidak pernah habis.
- Latar (tidak diucapkan): jika dibagi terus tanpa akhir, ½ + ¼ + ⅛ + … = 1.
- Diagram nampan: potongan berselang tegak/datar pada persegi satuan adalah bukti visual klasik deret ini.

## Versi 4: kesimpulan
- Teman ke-n mendapat 1/2ⁿ; setelah n teman, jumlah yang dibagikan = 1 − 1/2ⁿ.
- Setelah 20 teman: 1.048.575/1.048.576 ≈ 0,999999046, yang ditampilkan kalkulator Pak RT sebagai "0,999999…".
- Kue di tangan host tidak pernah nol, dan semua potongan disatukan kembali di nampan.
- Kesimpulan yang diucapkan: ½ + ¼ + ⅛ + … (tanpa akhir) = 1, karena sisa 1/2ⁿ menuju 0.
  Jumlah parsial tidak pernah melewati 1 dan bisa dibuat sedekat apa pun dengan 1, jadi limitnya tepat 1.

## Versi 5: penutup
- Teman ke-21 akan mendapat setengah dari sisa 1/2²⁰, yaitu 1/2²¹ = 1/2.097.152, dan sisanya tetap 1/2²¹.
- Jumlah tepat 1 adalah limit: untuk setiap n berhingga, jumlahnya 1 − 1/2ⁿ < 1. Karena itu "sampai kapan?"
  tidak punya jawaban berhingga.
