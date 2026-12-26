#!/usr/bin/env python3
"""Unggah satu reel ke @hawreirei lewat API resmi, dalam dua langkah terpisah.

    python3 library-instagram/alat/unggah.py siapkan NASKAH.md URL_VIDEO [--biasa] [--label-ai]   # belum tayang; mencetak id wadah
    python3 library-instagram/alat/unggah.py tayangkan NASKAH.md ID_WADAH               # TAYANG, tidak bisa dibatalkan lewat API

Jalankan "tayangkan" hanya setelah kreator menyetujui video itu. Caption diambil dari blok kode di bawah "## Caption".
URL_VIDEO harus bisa dibuka siapa pun, karena Meta yang mengunduhnya. Label AI hanya bisa dipasang saat "siapkan".
Bawaannya Trial Reel: hanya ditunjukkan ke bukan pengikut dan tidak tampil di grid, sampai kreator menekan "Bagikan ke semua orang"
di aplikasi Instagram (tidak bisa lewat API). Dipilih MANUAL, bukan otomatis, supaya angka 72 jam tidak tercampur pengikut.
Pakai --biasa untuk reel biasa. Jenisnya tidak bisa diubah menjadi trial setelah tayang.
Token tidak ada di sini: proxy sesi cloud menambahkannya dari environment "Content".
"""
import json
import re
import subprocess
import sys
import time
from pathlib import Path

API = "https://graph.facebook.com/v25.0"
AKUN = "hawreirei"


def panggil(path, post=None, **q):
    a = ["curl", "-sS", "-m", "60"]
    if post is None:
        a += ["-G"]
        for k, v in q.items(): a += ["--data-urlencode", f"{k}={v}"]
    else:
        for k, v in post.items(): a += ["--form-string", f"{k}={v}"]
    r = subprocess.run(a + [f"{API}/{path}"], capture_output=True, text=True)   # tidak diulang otomatis: menghindari unggahan ganda
    try: d = json.loads(r.stdout)
    except json.JSONDecodeError: sys.exit(f"jawaban tidak terbaca: {(r.stderr or r.stdout)[:300]}")
    if "error" in d: sys.exit("ditolak Meta: " + json.dumps(d["error"], ensure_ascii=False))
    return d


def akun():
    d = [x for x in panggil("me", fields="assigned_instagram_accounts{id,username}")["assigned_instagram_accounts"]["data"] if x["username"] == AKUN]
    assert len(d) == 1, "akun tidak ditemukan"
    return d[0]["id"]


def caption(f):
    c = re.search(r"## Caption\s+```\n(.*?)\n```", Path(f).read_text(encoding="utf-8"), re.S).group(1).strip()
    assert 0 < len(c) <= 2200 and len(re.findall(r"#\w+", c)) <= 30, "caption di luar batas Instagram"
    return c


def belum_tayang(ig, c):
    for m in panggil(f"{ig}/media", fields="caption,permalink,timestamp", limit=15)["data"]:
        if (m.get("caption") or "").strip() == c: sys.exit(f"BERHENTI: caption ini sudah tayang {m['timestamp']} {m['permalink']}")


mode, naskah, x = sys.argv[1:4]
ig, c = akun(), caption(naskah)
belum_tayang(ig, c)
if mode == "siapkan":
    p = {"media_type": "REELS", "video_url": x, "caption": c, "thumb_offset": "0"}
    p.update({"share_to_feed": "true"} if "--biasa" in sys.argv else {"trial_params": json.dumps({"graduation_strategy": "MANUAL"})})
    print("jenis:", "reel biasa" if "--biasa" in sys.argv else "Trial Reel", "| label AI:", "ya" if "--label-ai" in sys.argv else "tidak")
    if "--label-ai" in sys.argv: p["is_ai_generated"] = "true"
    w = panggil(f"{ig}/media", post=p)["id"]
    print("wadah", w, flush=True)
    for _ in range(18):
        s = panggil(w, fields="status_code,status")
        print(s.get("status_code"), s.get("status"), flush=True)
        if s.get("status_code") != "IN_PROGRESS": break
        time.sleep(5)
elif mode == "tayangkan":
    s = panggil(x, fields="status_code,status")
    if s.get("status_code") != "FINISHED": sys.exit(f"wadah belum siap: {s}")
    m = panggil(f"{ig}/media_publish", post={"creation_id": x})["id"]
    print(json.dumps(panggil(m, fields="id,permalink,timestamp,media_product_type,caption"), ensure_ascii=False, indent=1))
else: sys.exit(__doc__)
