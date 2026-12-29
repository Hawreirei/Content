#!/usr/bin/env python3
"""Tarik Insights lewat API resmi Instagram (Unified login, graph.facebook.com).

    python3 library-instagram/alat/tarik_insight.py

Token tidak pernah ditulis di sini. Di sesi cloud, proxy menambahkannya dari
network secret environment "Content". Hanya membaca, tidak mengunggah apa pun.

Keluaran, semuanya di-gitignore karena repo ini publik dan angkanya pribadi:
  web/insight.json      data untuk tab Insights (bagian "temuan" ditulis tangan dan dipertahankan)
  data/insight/*.json   satu dokumen db per video untuk koleksi angka/ di halaman
"""
import concurrent.futures as cf
import json
import statistics as st
import subprocess
import sys
import textwrap
import time
import urllib.parse
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

LIB = Path(__file__).resolve().parents[1]
API = "https://graph.facebook.com/v25.0"
WIB = timezone(timedelta(hours=7))
HARI = 29
REEL = "views,reach,likes,comments,shares,saved,reposts,ig_reels_avg_watch_time,reels_skip_rate"
FEED = "views,reach,likes,comments,shares,saved,reposts"


def get(path, **q):
    url = f"{API}/{path}?{urllib.parse.urlencode(q)}"
    for ulang in range(3):
        r = subprocess.run(["curl", "-sS", "-m", "40", url], capture_output=True, text=True)
        try:
            d = json.loads(r.stdout)
        except json.JSONDecodeError:
            d = {"error": {"message": (r.stderr or r.stdout)[:200], "is_transient": True}}
        if "error" not in d:
            return d
        if not d["error"].get("is_transient"):
            break
        time.sleep(2 * (ulang + 1))
    raise SystemExit(f"API menolak {path}: {d['error'].get('message')}")


def nilai(d):
    return {i["name"]: i["values"][0]["value"] for i in d["data"]}


def pecah(d):
    b = d["data"][0]["total_value"].get("breakdowns", [{}])[0].get("results", [])
    return {"|".join(x["dimension_values"]): x["value"] for x in b}


def per_media(m):
    reel = m["media_product_type"] == "REELS"
    v = nilai(get(f"{m['id']}/insights", metric=REEL if reel else FEED))
    r = v.get("reach") or 0
    rate = lambda k: round(v.get(k, 0) / r * 1000, 1) if r else None
    t = datetime.fromisoformat(m["timestamp"].replace("+0000", "+00:00")).astimezone(WIB)
    judul = textwrap.shorten((m.get("caption") or "").strip().split("\n")[0], 48, placeholder="…")
    return dict(kode=m["shortcode"], jenis="reel" if reel else "carousel", judul=judul, terbit=t.isoformat(),
                digrid=m.get("is_shared_to_feed", True) if reel else True, labelAI=m.get("is_ai_generated"),
                tayang=v.get("views", 0), jangkau=r, suka=v.get("likes", 0), komen=v.get("comments", 0),
                kirim=v.get("shares", 0), simpan=v.get("saved", 0), ulang=v.get("reposts", 0),
                tonton=round(v["ig_reels_avg_watch_time"] / 1000, 1) if reel else None,
                geser=v.get("reels_skip_rate") if reel else None,
                sukaR=rate("likes"), kirimR=rate("shares"), simpanR=rate("saved"), ulangR=rate("reposts"))


def main():
    akun = get("me", fields="assigned_instagram_accounts{id,username}")["assigned_instagram_accounts"]["data"]
    ig = akun[0]["id"]
    kini = int(time.time())
    rentang = dict(period="day", metric_type="total_value", since=kini - HARI * 86400, until=kini)
    demo = dict(period="lifetime", metric_type="total_value", timeframe="this_month", breakdown="age")
    ins = f"{ig}/insights"
    with cf.ThreadPoolExecutor(8) as p:
        a = p.submit(get, ig, fields="username,followers_count,media_count")
        media = p.submit(get, f"{ig}/media", limit=100, fields="id,media_product_type,timestamp,caption,shortcode,is_shared_to_feed,is_ai_generated")
        jk = p.submit(get, ins, metric="reach", breakdown="follow_type", **rentang)
        fu = p.submit(get, ins, metric="follows_and_unfollows", breakdown="follow_type", **rentang)
        hr = p.submit(get, ins, metric="reach", period="day", since=kini - HARI * 86400, until=kini)
        fc = p.submit(get, ins, metric="follower_count", period="day", since=kini - HARI * 86400, until=kini)
        ol = p.submit(get, ins, metric="online_followers", period="lifetime", since=kini - 5 * 86400, until=kini - 2 * 86400)
        du = p.submit(get, ins, metric="follower_demographics", **demo)
        da = p.submit(get, ins, metric="engaged_audience_demographics", **demo)
        semua = list(p.map(per_media, media.result()["data"]))

    cat = json.loads((LIB / "data/catatan.json").read_text())
    uji = {k["kode"] for k in cat.get("uji", [])}      # video jadwal harian: ikut dicatat, tidak ikut nilai tengah kelompok
    kat = {k["kode"]: k for k in cat["konten"] + cat.get("uji", [])}
    dur = {k["slug"]: k["durasi"] for k in json.loads((LIB / "data/konten.json").read_text())["konten"]}
    for r in semua:
        if r["kode"] in kat:
            k = kat[r["kode"]]
            r.update(slug=k["slug"], judul=k["judul"], kelompok=k["kelompok"], durasi=k["durasi"] if r["kode"] in uji else dur[k["slug"]], uji=r["kode"] in uji)
            r["persen"] = round(r["tonton"] / r["durasi"] * 100, 1)
    masuk = [r for r in semua if r.get("slug")]
    if len(masuk) != len(kat):
        print("Peringatan: ada reel di katalog yang tidak ditemukan di akun.", file=sys.stderr)
    med = lambda L, f: round(st.median(r[f] for r in L), 1)
    kel = {g: {"n": len(L), **{f: med(L, f) for f in ("jangkau", "geser", "persen", "tonton", "sukaR", "kirimR", "simpanR", "ulangR")}}
           for g in ("trik", "konsep", "cpns") if (L := [r for r in masuk if r["kelompok"] == g and not r["uji"]])}

    # Dicocokkan dengan jam unggah: nilai bertanggal D mencakup D 15.00 WIB sampai D+1 15.00 WIB,
    # walau kolomnya bernama end_time. Hari terakhir belum lengkap, jadi dibuang.
    tgl = lambda x: x["end_time"][:10]
    ikut = {tgl(x): x["value"] for x in fc.result()["data"][0]["values"]}
    harian = [dict(tgl=tgl(x), jangkau=x["value"], ikut=ikut.get(tgl(x))) for x in hr.result()["data"][0]["values"]][:-1]
    jam = [x["value"] for x in ol.result()["data"][0]["values"] if x["value"]]
    # online_followers memakai jam Pasifik (UTC-8 di musim dingin); WIB = +15 jam.
    geser_jam = 7 - int(datetime.now(timezone.utc).astimezone(ZoneInfo("America/Los_Angeles")).utcoffset().total_seconds() / 3600)
    aktif = [0] * 24
    for h in range(24):
        aktif[(h + geser_jam) % 24] = round(st.mean(x.get(str(h), 0) for x in jam)) if jam else 0
    j, f = pecah(jk.result()), pecah(fu.result())
    keluar = LIB / "web/insight.json"
    temuan = json.loads(keluar.read_text()).get("temuan", []) if keluar.exists() else []
    a = a.result()
    json.dump(dict(diambil=datetime.now(WIB).isoformat(timespec="minutes"), hari=HARI,
                   akun=dict(pengikut=a["followers_count"], postingan=a["media_count"]),
                   bulan=dict(jangkau=jk.result()["data"][0]["total_value"]["value"], orangBaru=j.get("NON_FOLLOWER", 0),
                              pengikut=j.get("FOLLOWER", 0), ikut=f.get("FOLLOWER", 0), lepas=f.get("NON_FOLLOWER", 0)),
                   kelompok=kel, harian=harian, jam=aktif, usia=dict(pengikut=pecah(du.result()), aktif=pecah(da.result())),
                   temuan=temuan, media=semua), keluar.open("w"), ensure_ascii=False, indent=1)
    d = LIB / "data/insight"
    d.mkdir(exist_ok=True)
    sekarang = datetime.now(WIB)
    hari = sekarang.date().isoformat()
    for r in masuk:
        (d / f"{'baru-' if r['uji'] else ''}{r['slug']}.json").write_text(json.dumps(dict(
            judul=r["judul"], kelompok=r["kelompok"], durasi=r["durasi"], tgl=r["terbit"][:10],
            riwayat=[dict(tgl=hari, umur=round((sekarang - datetime.fromisoformat(r["terbit"])).total_seconds() / 3600, 1), **{k: r[k] for k in ("tayang", "jangkau", "suka", "komen", "kirim", "simpan", "tonton")})]), ensure_ascii=False))
    print(json.dumps(kel, ensure_ascii=False, indent=1))
    print(f"{len(semua)} postingan, {len(masuk)} cocok dengan katalog, {a['followers_count']} pengikut")


if __name__ == "__main__":
    main()
