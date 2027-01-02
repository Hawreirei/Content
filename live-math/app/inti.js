// Aturan permainan. Tidak menyentuh layar, jadi bisa diuji dengan Node (uji/uji.js).
(function (root) {
  const AWAL = {
    tingkat: 'sedang',
    waktuBiasa: 5, waktuCampuran: 15,   // detik, yang dilihat penonton
    delay: 3, toleransi: 4,             // detik menunggu jawaban setelah timer habis
    waktuKunci: 4,                      // detik kunci jawaban ditampilkan
    poinBenar: 50, poinCepat: 50,
    poinFollow: 50, poinPerKoin: 10, maksGift: 100,
    pakaiFollow: true, pakaiGift: true,
  };
  const BATAS = { mudah: { jumlah: 10, kali: 5 }, sedang: { jumlah: 50, kali: 10 }, sulit: { jumlah: 150, kali: 15 } };
  const KASAR = /anjing|anjg|bangsat|kontol|memek|ngentot|jancok|goblok|tolol|babi|pepek|perek|fuck|bitch/i;

  // "12", "12 kak!", "7+5=12" -> 12. Dua angka tanpa "=" atau tanpa angka -> null.
  function bacaJawaban(teks) {
    let t = String(teks || '').normalize('NFKC').replace(/[−–]/g, '-');
    if (t.includes('=')) t = t.slice(t.lastIndexOf('=') + 1);
    const a = t.match(/(?<![\d.,])-?\d+(?!\d|[.,]\d)/g);
    return a && a.length === 1 ? Number(a[0]) : null;
  }

  function bersihNama(nama, id) {
    const n = String(nama || '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim();
    if (!n || KASAR.test(n.replace(/[^a-z]/gi, ''))) return 'Pemain ' + String(id).slice(-4);
    return [...n].slice(0, 24).join('');
  }

  function buatSoal(jenis, tingkat, acak) {
    const R = (a, b) => a + Math.floor(acak() * (b - a + 1)), { jumlah: J, kali: K } = BATAS[tingkat] || BATAS.sedang;
    let a, b, c, x;
    switch (jenis) {
      case 'tambah': a = R(2, J); b = R(2, J); return { nama: 'Penjumlahan', teks: `${a} + ${b}`, jawab: a + b };
      case 'kurang': b = R(1, J); x = R(1, J); return { nama: 'Pengurangan', teks: `${b + x} − ${b}`, jawab: x };
      case 'kali': a = R(2, K); b = R(2, K); return { nama: 'Perkalian', teks: `${a} × ${b}`, jawab: a * b };
      case 'bagi': a = R(2, K); b = R(2, K); return { nama: 'Pembagian', teks: `${a * b} ÷ ${b}`, jawab: a };
    }
    a = R(2, K); b = R(2, K); c = R(2, Math.min(K, 10)); x = R(2, J);
    const teks = [[`${x} + ${a} × ${b}`, x + a * b], [`${a * b + x} − ${a} × ${b}`, x], [`(${a} + ${b}) × ${c}`, (a + b) * c], [`${x} + ${a * b} ÷ ${b}`, x + a]][R(0, 3)];
    return { nama: 'Campuran', teks: teks[0], jawab: teks[1], campuran: true };
  }

  class Kuis {
    constructor(atur, jam, acak) {
      this.atur = { ...AWAL, ...atur };
      this.jam = jam || (() => Date.now());
      this.acak = acak || Math.random;
      this.sudahFollow = new Set();
      this.gelar = [];
      this.reset();
    }
    reset() {
      this.pemain = new Map(); this.giftMasuk = new Set(); this.riwayat = [];
      this.antre = []; this.nomor = 0; this.soal = null; this.hasil = null; this.jawaban = new Map();
      this.urut = 0; this.fase = 'siap'; this.sejak = this.jam();
    }
    ambil(id, nama) {
      id = String(id);
      let p = this.pemain.get(id);
      if (!p) this.pemain.set(id, p = { id, nama: bersihNama(nama, id), poin: 0, benar: 0, gift: 0, capai: 0, sembunyi: false });
      else if (nama) p.nama = bersihNama(nama, id);
      return p;
    }
    tambah(p, n) { p.poin = Math.max(0, p.poin + n); p.capai = ++this.urut; }

    mulai() { if (this.fase === 'siap' || this.fase === 'jeda' || this.fase === 'selesai') this.soalBaru(); }
    jeda() { if (this.fase !== 'siap' && this.fase !== 'selesai') { if (this.fase !== 'buka') this.nomor--; this.ganti('jeda'); } }
    lewati() { if (this.fase === 'soal' || this.fase === 'hitung') { this.nomor--; this.soalBaru(); } else if (this.fase === 'buka') this.soalBaru(); }
    akhiri() { this.ganti('selesai'); }
    ganti(f) { this.fase = f; this.sejak = this.jam(); }

    soalBaru() {
      if (!this.antre.length) {
        const j = ['tambah', 'kurang', 'kali', 'bagi'];
        for (let i = 3; i > 0; i--) { const k = Math.floor(this.acak() * (i + 1)); [j[i], j[k]] = [j[k], j[i]]; }
        this.antre = [...j, 'campuran'];
      }
      const jenis = this.antre.shift();
      let s, coba = 0;
      do s = buatSoal(jenis, this.atur.tingkat, this.acak); while (this.riwayat.includes(s.teks) && ++coba < 30);
      this.riwayat.push(s.teks); if (this.riwayat.length > 20) this.riwayat.shift();
      s.waktu = s.campuran ? this.atur.waktuCampuran : this.atur.waktuBiasa;
      this.soal = s; this.nomor++; this.jawaban = new Map(); this.hasil = null;
      this.ganti('soal'); this.mulaiSoal = this.sejak;
    }
    tunggu() { return Number(this.atur.delay) + Number(this.atur.toleransi); }
    lama() { return { soal: this.soal?.waktu, hitung: this.tunggu(), buka: this.atur.waktuKunci }[this.fase] * 1000; }
    sisa() { const l = this.lama(); return l ? Math.max(0, l - (this.jam() - this.sejak)) : 0; }

    // Dipanggil terus-menerus. Mengembalikan true kalau fase berganti.
    detak() {
      if (!['soal', 'hitung', 'buka'].includes(this.fase) || this.sisa() > 0) return false;
      if (this.fase === 'soal') this.ganti('hitung');
      else if (this.fase === 'hitung') this.nilai();
      else this.soalBaru();
      return true;
    }

    komentar(id, nama, teks, t = this.jam()) {
      if (this.fase !== 'soal' && this.fase !== 'hitung') return 'tutup';
      const n = bacaJawaban(teks);
      if (n === null) return 'bukan angka';
      const lewat = (t - this.mulaiSoal) / 1000;
      // Terlalu cepat untuk soal ini: kiriman telat dari soal sebelumnya. Kesempatannya tidak dipakai.
      if (lewat < this.atur.delay / 2) return 'soal lama';
      if (lewat > this.soal.waktu + this.tunggu()) return 'telat';
      id = String(id);
      if (this.jawaban.has(id)) return 'sudah jawab';
      const pakai = Math.min(this.soal.waktu, Math.max(0, lewat - this.atur.delay));
      this.jawaban.set(id, { id, nama, n, t, pakai });
      return 'diterima';
    }
    nilai() {
      const benar = [...this.jawaban.values()].filter(j => j.n === this.soal.jawab).sort((a, b) => a.t - b.t);
      for (const j of benar) {
        const p = this.ambil(j.id, j.nama);
        j.poin = this.atur.poinBenar + Math.round(this.atur.poinCepat * (1 - j.pakai / this.soal.waktu));
        p.benar++; this.tambah(p, j.poin);
      }
      this.hasil = { benar: benar.length, masuk: this.jawaban.size, tercepat: benar.find(j => !this.pemain.get(j.id).sembunyi) || null };
      this.ganti('buka');
    }
    follow(id, nama) {
      id = String(id);
      if (!this.atur.pakaiFollow || this.sudahFollow.has(id)) return 0;
      this.sudahFollow.add(id);
      this.tambah(this.ambil(id, nama), this.atur.poinFollow);
      return this.atur.poinFollow;
    }
    // koin = total koin setelah gift beruntun selesai
    gift(id, nama, koin, kode) {
      if (!this.atur.pakaiGift || this.giftMasuk.has(kode)) return 0;
      this.giftMasuk.add(kode);
      const p = this.ambil(id, nama), n = Math.min(this.atur.maksGift - p.gift, Math.round(koin * this.atur.poinPerKoin));
      if (n <= 0) return 0;
      p.gift += n; this.tambah(p, n);
      return n;
    }
    papan(n = 10) {
      return [...this.pemain.values()].filter(p => !p.sembunyi && p.poin > 0)
        .sort((a, b) => b.poin - a.poin || b.benar - a.benar || a.capai - b.capai).slice(0, n);
    }
    simpan() { return { v: 1, atur: this.atur, pemain: [...this.pemain.values()], follow: [...this.sudahFollow], gift: [...this.giftMasuk], nomor: this.nomor, urut: this.urut }; }
    muat(d) {
      if (!d || d.v !== 1) return false;
      this.atur = { ...AWAL, ...d.atur }; this.reset();
      this.pemain = new Map(d.pemain.map(p => [p.id, p])); this.sudahFollow = new Set(d.follow); this.giftMasuk = new Set(d.gift);
      this.nomor = d.nomor; this.urut = d.urut; if (this.pemain.size || this.nomor) this.ganti('jeda');
      return true;
    }
  }

  // Penonton palsu untuk latihan. Kejadian dikembalikan sebagai daftar {t, jenis, ...}.
  class Simulasi {
    constructor(jumlah, acak) {
      this.acak = acak || Math.random; const U = (a, b) => a + this.acak() * (b - a);
      const N = ['Rani', 'Dimas', 'Sinta', 'Bayu', 'Lala', 'Fajar', 'Putri', 'Galih', 'Nadia', 'Reza', 'Tiwi', 'Yoga', 'Maya', 'Ilham', 'Wulan', 'Arif'];
      this.orang = Array.from({ length: jumlah }, (_, i) => ({ id: 'sim' + i, nama: `${N[i % N.length]} ${String(i + 1).padStart(2, '0')}`, delay: U(2, 7), pintar: U(.45, .97), cepat: U(2, 4.6), rajin: U(.3, .95) }));
    }
    untukSoal(k) {
      const out = [], U = (a, b) => a + this.acak() * (b - a), s = k.soal;
      for (const o of this.orang) {
        if (this.acak() > o.rajin) continue;
        const pikir = o.cepat * (s.campuran ? 2.2 : 1) * U(.7, 1.3), ok = this.acak() < o.pintar;
        const n = ok ? s.jawab : Math.max(0, s.jawab + [-10, -2, -1, 1, 2, 10][Math.floor(U(0, 6))]);
        out.push({ t: k.mulaiSoal + (o.delay + pikir + U(.3, .9)) * 1000, jenis: 'komentar', o, teks: this.acak() < .12 ? `${n} kak` : String(n) });
      }
      const pilih = () => this.orang[Math.floor(this.acak() * this.orang.length)];
      if (this.acak() < .35) out.push({ t: k.mulaiSoal + U(0, 9000), jenis: 'follow', o: pilih() });
      if (this.acak() < .25) out.push({ t: k.mulaiSoal + U(0, 9000), jenis: 'gift', o: pilih(), koin: [1, 1, 3, 5, 10, 99][Math.floor(U(0, 6))], kode: 'g' + k.nomor + '-' + this.acak() });
      return out.sort((a, b) => a.t - b.t);
    }
  }
  root.Inti = { AWAL, Kuis, Simulasi, bacaJawaban, bersihNama, buatSoal };
  if (typeof module !== 'undefined') module.exports = root.Inti;
})(globalThis);
