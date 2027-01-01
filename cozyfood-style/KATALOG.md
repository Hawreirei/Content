# Katalog aset Cozyfood

Dibuat otomatis oleh `tools/katalog.py` dari `katalog/film.js`. Kode di tabel ini adalah kode yang dijalankan untuk gambarnya.
Impor: `import { film, rajang, P, B, F, X, S, C, Y, … } from 'cozyfood'`.

## Alat masak · P

![Alat masak · P](demo/katalog-1.jpg)

| Kode | Keterangan |
|---|---|
| `P.pot()` | kendi; kuah di y = LV, jari-jari RB |
| `P.lid()` | tutup kendi |
| `P.stove()` | tungku batu; kendi di y = P.POTY |
| `fireplace()` | tungku + kayu + bara + api |
| `P.grill()` | panggangan arang |
| `P.saucepan()` | panci besi |
| `P.ketel()` | ketel |
| `P.coals(26, (r, i) => [(i % 6) * .2 - .5, .06, Math.floor(i / 6) * .2 - .4])` | bara: jumlah, letak |
| `P.log(1.7, .17)` | kayu bakar: panjang, jari-jari |
| `P.sink()` | wastafel batu |
| `P.basin(1.5, .62)` | baskom enamel |
| `P.basket()` | keranjang anyam |
| `P.tray()` | tampah |
| `P.plate(2.7, 1.6)` | piring lonjong |
| `P.bowl(.7, .45)` | mangkuk; warna lewat { out, inn } |
| `whitebowl()` | mangkuk putih kecil |
| `bluebowl()` | mangkuk biru |
| `darkbowl()` | mangkuk gelap |
| `P.bottle()` | botol minyak |
| `P.board(2.7, 1.9)` | talenan |
| `C.golok()` | pisau besar (dipakai rajang) |
| `P.knife()` | pisau dapur |
| `P.spoon(1.6, .24)` | sendok kayu |
| `P.ladle(.5)` | sendok kuah |
| `P.brush()` | kuas |
| `P.tongs(.3)` | penjepit: bukaan |
| `P.scissors()` | gunting |

## Bahan siap iris · B

![Bahan siap iris · B](demo/katalog-2.jpg)

| Kode | Keterangan |
|---|---|
| `rajang({ bahan: 'wortel' })` | utuh: B.utuh('wortel') · sekeping: B.satu('wortel') |
| `rajang({ bahan: 'timun' })` | utuh: B.utuh('timun') · sekeping: B.satu('timun') |
| `rajang({ bahan: 'tomat' })` | utuh: B.utuh('tomat') · sekeping: B.satu('tomat') |
| `rajang({ bahan: 'limau' })` | utuh: B.utuh('limau') · sekeping: B.satu('limau') |
| `rajang({ bahan: 'tahu' })` | utuh: B.utuh('tahu') · sekeping: B.satu('tahu') |
| `rajang({ bahan: 'tempe' })` | utuh: B.utuh('tempe') · sekeping: B.satu('tempe') |
| `rajang({ bahan: 'daunBawang' })` | utuh: B.utuh('daunBawang') · sekeping: B.satu('daunBawang') |
| `rajang({ bahan: 'bawangMerah' })` | utuh: B.utuh('bawangMerah') · sekeping: B.satu('bawangMerah') |
| `rajang({ bahan: 'bawangPutih' })` | utuh: B.utuh('bawangPutih') · sekeping: B.satu('bawangPutih') |
| `rajang({ bahan: 'cabai' })` | utuh: B.utuh('cabai') · sekeping: B.satu('cabai') |
| `rajang({ bahan: 'batangSawi' })` | utuh: B.utuh('batangSawi') · sekeping: B.satu('batangSawi') |
| `rajang({ bahan: B.BAHAN.tahu({ goreng: true }) })` | tahu goreng: kulit cokelat |

## Bahan lain dan makanan jadi · B, F, Y

![Bahan lain dan makanan jadi · B, F, Y](demo/katalog-3.jpg)

| Kode | Keterangan |
|---|---|
| `B.telurBelah(.3)` | telur rebus belah |
| `B.ceplok(.6)` | telur ceplok |
| `B.nasi(.6, .34)` | nasi: jari-jari, tinggi |
| `B.lembar()` | selembar daun untuk kuah |
| `Y.sawi()` | sawi utuh; { cut } untuk terpotong |
| `Y.kembang()` | kembang sawi |
| `bundle()` | seikat batang sawi |
| `greens()` | sayur tumis untuk panci |
| `F.clove()` | siung bawang putih |
| `F.shallotHalf()` | bawang merah belah |
| `crescent(.3)` | irisan bawang merah |
| `B.keping('daunBawang', 40, i => ({ p: [(i % 7) * .15 - .45, .02, Math.floor(i / 7) * .15 - .4], r: [-Math.PI / 2, 0, i], s: 1 }))` | banyak keping sekaligus: n, letak tiap keping |
| `PR({ seed: 3 })` | udang galah mentah |
| `dressed(4)` | udang dibelah + mentega |
| `dressed(4)` | matang: userData.set(1, .3) |
| `clump(.4, 3)` | daging cincang: .userData.set(0 mentah → 1 matang) |
| `bakso(.4, 3)` | bakso |
| `soupTop(.85)` | sup sawi daging, siap di mangkuk |
| `semangkuk({ isi: [0, 1, 2, 3, 4].map(i => B.satu('wortel', { s: .9 })) })` | mangkuk kuah + isi apa saja |
| `semangkuk({ r: .8, taburan: 'daunBawang', isi: [1, 2, 3].map(i => B.telurBelah(.2)) })` | dengan taburan |

## Api, air, uap · X

![Api, air, uap · X](demo/katalog-4.jpg)

| Kode | Keterangan |
|---|---|
| `X.flame(.8, 1.2)` | lidah api: lebar, tinggi |
| `X.fireRing(1, .4)` | api melingkar di bawah kendi |
| `X.embers(40)` | percikan bara |
| `X.steam(2, 2.6)` | uap (selalu hadap kamera) |
| `F.soup(.9)` | permukaan kuah: jari-jari, warna |
| `F.water(.9)` | permukaan air bening |
| `X.splash({ r: .5 })` | percikan; waktu lewat .userData.k |
| `X.spray(40)` | butiran air; waktu lewat .userData.k |

## Latar · S dan set siap

![Latar · S dan set siap](demo/katalog-5.jpg)

| Kode | Keterangan |
|---|---|
| `terrace()` | dek, kolam, bambu, bangku |
| `boardSet()` | talenan di sudut dek (dipakai rajang) |
| `S.pond()` | kolam: { rocks, body, shore } |
| `S.bank()` | tepi seberang: gubuk, pisang, kebun |
| `S.deck()` | papan dek |
| `S.bamboo(5, .2)` | tiang bambu |
| `S.bench()` | bangku kayu |
| `S.sprig(7)` | tanaman dekat |
| `S.tuft(3)` | rumpun rumput |
| `S.banana(1, 2)` | pohon pisang |
| `palem(2.2, 3)` | siluet palem |

## Tangan

![Tangan](demo/katalog-6.jpg)

| Kode | Keterangan |
|---|---|
| `hand('relaxed', { side: 'L' })` | santai |
| `hand('claw', { side: 'L' })` | menahan bahan |
| `hand('fist', { side: 'L' })` | menggenggam gagang |
| `hand('knife', { side: 'L' })` | telunjuk di punggung pisau |
| `hand('pinch', { side: 'L' })` | menjumput |
| `hand('rim', { side: 'L' })` | memegang bibir wadah |
| `hand('flat', { side: 'L' })` | telapak datar |
