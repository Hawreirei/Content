#!/usr/bin/env python3
"""Bangun data library dari catatan.json + naskah dan waktu bicara di films/.

    python3 library-instagram/alat/bangun.py

Keluaran: data/konten.json, web/konten.json, KATALOG.md, dan ringkasan di layar.
Hanya memakai pustaka standar.
"""
import json, re, statistics as st
from datetime import datetime
from pathlib import Path

LIB = Path(__file__).resolve().parents[1]
REPO = LIB.parent
VO_OFF = 0.3          # suara dimulai 0,3 dtk setelah video (hawreirei-style/STYLE.md bagian 7)
NAMA = {"trik": "Trik 2 Detik", "konsep": "Soal & konsep", "cpns": "TIU CPNS"}


def berkas(slug, nama):
    akar = REPO / "hawreirei-style/template" if slug == "perpus-kpk" else REPO / "films" / slug
    return next(akar.rglob(nama))


def durasi(slug):
    """DUR film gaya rumah tertulis di film.js; film CPNS memakai ujung suara + ekor."""
    f = (REPO / "hawreirei-style/template/film.js") if slug == "perpus-kpk" else REPO / "films" / slug / "film.js"
    if f.exists():
        m = re.search(r"const DUR = ([\d.]+)", f.read_text())
        if m:
            return float(m[1])
    return None


def spearman(x, y):
    r = lambda v: [sorted(v).index(a) + 1 for a in v]
    a, b = r(x), r(y)
    n = len(a)
    return 1 - 6 * sum((p - q) ** 2 for p, q in zip(a, b)) / (n * (n * n - 1))


cat = json.loads((LIB / "data/catatan.json").read_text())
layar = json.loads((LIB / "data/layar-pertama.json").read_text())
ambil = datetime.fromisoformat(cat["diambil"])
out = []
for i, c in enumerate(cat["konten"], 1):
    s = c["slug"]
    L = [x.strip() for x in berkas(s, "lines.txt").read_text().splitlines() if x.strip()]
    A = json.loads(berkas(s, "align.json").read_text())
    assert len(L) == len(A), (s, len(L), len(A))
    B = [[round(a["a"] + VO_OFF, 1), round(a["b"] + VO_OFF, 1), t] for a, t in zip(A, L)]
    dur = durasi(s) or layar[s]["dur"]
    tant = next(k for k, t in enumerate(L) if re.match(r"(Sekarang giliranmu|Giliranmu|Now you try|Seratus pangkat seratus satu)", t))
    tutup = next(k for k in range(tant + 1, len(L)) if re.match(r"(Follow|Mau |Sampai)", L[k]))
    iklan = [k for k, t in enumerate(L) if "SKORIN" in t]
    d = dict(slug=s, urut=i, judul=c["judul"], label=c["label"], kelompok=c["kelompok"], tayang=c["tayang"],
             bulat=c.get("bulat", False), durasi=round(dur, 1), hook=B[0][1],
             cara=B[c["cara"] - 1][0], jawab=B[c["jawab"] - 1][1], tantangan=B[tant][0], tutup=B[tutup][0],
             iklan=round(sum(B[k][1] - B[k][0] for k in iklan), 1), kata=layar[s]["kata"],
             kirim=any(re.search(r"\b(kirim|bagikan|share|send)\b", t, re.I) for t in L),
             kunci=c["kunci"], kuat=c["kuat"], perbaiki=c["perbaiki"], naskah=B)
    if c.get("terbit"):
        d["terbit"] = c["terbit"]
        d["umur"] = round((ambil - datetime.fromisoformat(c["terbit"])).total_seconds() / 3600, 1)
    out.append(d)

G = {k: [d for d in out if d["kelompok"] == k] for k in NAMA}
total = sum(d["tayang"] for d in out)
ring = dict(diambil=cat["diambil"], sumber=cat["sumber"], total=total, jumlah=len(out), kelompok={
    k: dict(nama=NAMA[k], n=len(v), total=sum(d["tayang"] for d in v), porsi=round(100 * sum(d["tayang"] for d in v) / total, 1),
            median=st.median(d["tayang"] for d in v), min=min(d["tayang"] for d in v), maks=max(d["tayang"] for d in v),
            durasi=st.median(d["durasi"] for d in v), jawab=st.median(d["jawab"] for d in v), kata=st.median(d["kata"] for d in v),
            ekor=st.median(round(d["durasi"] - d["tantangan"], 1) for d in v)) for k, v in G.items()})
t = G["trik"]
ring["uji"] = dict(n=len(t), durasi=round(spearman([d["durasi"] for d in t], [d["tayang"] for d in t]), 2),
                   jawab=round(spearman([d["jawab"] for d in t], [d["tayang"] for d in t]), 2))
pan = json.loads((LIB / "data/panduan.json").read_text())
# "uji" = video jadwal harian. Dipisah, supaya angka beberapa hari tidak bercampur dengan statistik 21 reel lama.
hasil = json.dumps(dict(ringkasan=ring, konten=out, uji=cat.get("uji", []), panduan=pan), ensure_ascii=False, indent=1)
(LIB / "data/konten.json").write_text(hasil)
(LIB / "web/konten.json").write_text(hasil)

rb = lambda n: f"{n:,}".replace(",", ".")
km = lambda n: f"{n:g}".replace(".", ",")
md = ["# Katalog konten", "", f"Dibuat oleh `alat/bangun.py` dari {cat['sumber'].rstrip('.')}, {ambil:%d-%m-%Y %H:%M} WIB. Jangan disunting langsung; ubah `data/catatan.json`.", "",
      "Diurutkan dari yang terbaru. Waktu dalam detik, dihitung dari berkas sinkronisasi suara.", "",
      "| # | Konten | Kelompok | Tayangan | Durasi | Cara mulai | Jawaban | Kata di layar 1 | Kunci tantangan |", "|--:|---|---|--:|--:|--:|--:|--:|---|"]
md += [f"| {d['urut']} | [{d['judul']}](../{'hawreirei-style/examples/perpus-kpk' if d['slug']=='perpus-kpk' else 'films/'+d['slug']}) | {NAMA[d['kelompok']]} | {rb(d['tayang'])}{' (dibulatkan)' if d['bulat'] else ''} | {km(d['durasi'])} | {km(d['cara'])} | {km(d['jawab'])} | {d['kata']} | {d['kunci']} |" for d in out]
md += ["", "## Catatan per video", ""]
for d in out:
    md += [f"### {d['urut']}. {d['judul']}", "", f"- **Yang kuat:** {d['kuat']}", f"- **Yang diperbaiki:** {d['perbaiki']}", ""]
(LIB / "KATALOG.md").write_text("\n".join(md))

pd = ["# Panduan: algoritma, perbaikan, uji coba, dan ide", "", "Dibuat oleh `alat/bangun.py` dari `data/panduan.json`. Jangan disunting langsung.", "",
      "## Cara Instagram menilai reel", "", "Kutipan dibaca lewat hasil pencarian; halaman aslinya tidak bisa dibuka dari sesi kerja. Bobot pasti tiap sinyal tidak pernah diumumkan.", ""]
for x in pan["sinyal"]:
    pd += [f"### {x['nama']}", "", f"{x['isi']} ({x['status']}, [{x['situs']}]({x['url']}))", "", f"**Untuk akun ini:** {x['artinya']}", ""]
pd += ["## Yang diperbaiki, urut prioritas", ""]
for n, x in enumerate(pan["perbaikan"], 1):
    pd += [f"### {n}. {x['judul']}", "", f"*{x['kapan']} · {x['yakin']}*", "", x["kenapa"], ""] + [f"- [ ] {l}" for l in x["langkah"]] + [""]
pd += ["## Jadwal harian dan ujinya", "", "Satu video per hari sampai 6 Januari. 27 Desember ada dua video: 115² pukul 05.13 sebagai reel biasa dan 342 × 11 pukul 18.01. 28 Desember juga dua video: 12,5% × 640 pukul 05.27 dan 98 × 97 pukul 18.19. Mulai 342 × 11 semuanya Trial Reel, kecuali 98 × 97 yang tercatat sebagai reel biasa. Sejak 28 Desember semua video diunggah manual dari aplikasi. 115² dan 342 × 11 diunggah lewat API dan tertahan, sedangkan 12,5% × 640 dan 98 × 97 dari aplikasi langsung jalan. Pengaruh API belum terbukti, karena satu video lain dari aplikasi juga tertahan. Untuk sementara hasil dua video API itu tidak dipakai untuk menilai format. Dua hal diuji sekaligus: jalur (Umum atau SKD) dan ajakan (kirim atau komentar). Setiap video dibaca pada umur 72 jam. Lihat sementara Selasa 5 Januari dari enam video, putuskan Selasa 12 Januari dari sebelas video.", "", "| Tanggal | Konten | Jalur | Ajakan |", "|---|---|---|---|"]
pd += [f"| {x['hari']}{' (sudah tayang)' if x.get('tayang') else ''} | {x['konten']} | {x['jalur']} | {x['ajakan']} |" for x in pan["jadwal"]]
pd += ["", f"## Cetakan naskah: {pan['naskah']['judul']} ({pan['naskah']['total']})", "", "| Detik | Narasi | Layar |", "|---|---|---|"]
pd += [f"| {a} | {b} | {c} |" for a, b, c in pan["naskah"]["baris"]]
pd += ["", "## Bank ide", "", "Semua hasil hitung sudah diperiksa.", "", "| Soal | Jalur | Trik | Jawaban | Jebakan | Tantangan | Kunci | Turunan dari |", "|---|---|---|--:|---|---|--:|---|"]
pd += ["| " + " | ".join(x[k].replace("|", "\\|") for k in ("soal", "jalur", "trik", "jawab", "jebakan", "tantangan", "kunci", "dari")) + " |" for x in pan["ide"]]
pd += ["", "## Stok di repo yang belum tayang", ""] + [f"- [`{x['film']}`](../films/{x['film']}): {x['isi']}" for x in pan["stok"]] + [""]
(LIB / "PANDUAN.md").write_text("\n".join(pd))
print(json.dumps(ring, ensure_ascii=False, indent=1))
for d in out:
    print(f"{d['slug']:26}{d['tayang']:>7} dur{d['durasi']:6} hook{d['hook']:5} cara{d['cara']:5} jawab{d['jawab']:5} sisa{d['durasi']-d['jawab']:6.1f} ekor{d['durasi']-d['tantangan']:5.1f} iklan{d['iklan']:4} kata{d['kata']:3} kirim={d['kirim']} umur={d.get('umur')}")
