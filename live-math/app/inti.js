// Aturan permainan. Tidak menyentuh layar, jadi bisa diuji dengan Node (uji/uji.js).
(function (root) {
  const AWAL = {
    tingkat: 'sedang',
    waktuBiasa: 10, waktuCampuran: 15,   // detik, yang dilihat penonton
    delay: 3, toleransi: 5,             // detik jawaban masih diterima di belakang layar setelah soal berganti
    poinBenar: 50, poinCepat: 50,
    poinFollow: 500,
    // Tingkat gift menurut harga satu gift. Gift lain masuk tingkat sesuai harganya. Setiap gift menambah poin, tanpa batas.
    tingkatGift: [{ nama: 'Mawar', koin: 1, poin: 50 }, { nama: 'Donat', koin: 30, poin: 1500 }, { nama: 'Topi', koin: 99, poin: 5000 }],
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
      this.antre = []; this.nomor = 0; this.soal = null; this.hasil = null; this.terbuka = []; this.lampau = []; this.sampel = [];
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

    mulai() { if (this.fase !== 'soal') this.soalBaru(); }
    jeda() { if (this.fase === 'soal') this.ganti('jeda'); }
    lewati() { if (this.fase === 'soal') { this.terbuka.pop(); this.nomor--; this.soalBaru(); } }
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
      // Kunci harus berbeda dari soal yang masih menerima jawaban, supaya komentar "12" jelas untuk soal yang mana.
      const bentrok = s => this.terbuka.some(q => q.jawab === s.jawab);
      do s = buatSoal(jenis, this.atur.tingkat, this.acak); while ((bentrok(s) || this.riwayat.includes(s.teks)) && ++coba < 200);
      this.riwayat.push(s.teks); if (this.riwayat.length > 20) this.riwayat.shift();
      s.waktu = s.campuran ? this.atur.waktuCampuran : this.atur.waktuBiasa;
      s.nomor = ++this.nomor; s.mulai = this.jam(); s.sudah = new Map(); s.benar = 0; s.tercepat = null;
      s.tutup = s.mulai + (s.waktu + Number(this.atur.delay) + Number(this.atur.toleransi)) * 1000;
      this.soal = s; this.terbuka.push(s); this.lampau.push(s); if (this.lampau.length > 8) this.lampau.shift(); this.ganti('soal');
    }
    sisa() { return this.fase === 'soal' ? Math.max(0, this.soal.waktu * 1000 - (this.jam() - this.sejak)) : 0; }

    // Dipanggil terus-menerus. Mengembalikan 'soal' kalau soal berganti, 'hasil' kalau kunci soal lama boleh ditampilkan.
    detak() {
      let apa = '';
      while (this.terbuka.length && this.jam() > this.terbuka[0].tutup) { this.hasil = this.terbuka.shift(); apa = 'hasil'; }
      if (this.fase === 'soal' && this.sisa() <= 0) { this.soalBaru(); apa = 'soal'; }
      return apa;
    }

    // Poin langsung masuk. Beberapa soal bisa terbuka bersamaan karena penonton melihat siaran lebih lambat.
    komentar(id, nama, teks, t = this.jam()) {
      const n = bacaJawaban(teks);
      if (n === null) return { hasil: 'bukan angka' };
      this.catat(n, t);
      const d = Number(this.atur.delay) * 1000, buka = this.terbuka.filter(s => t >= s.mulai + d / 2 && t <= s.tutup);
      if (!buka.length) return { hasil: 'tutup' };
      id = String(id);
      const cocok = buka.find(s => s.jawab === n);
      // Jawaban salah dihitung untuk soal yang paling mungkin sedang dilihat penonton itu.
      const i = Math.max(0, buka.findLastIndex(s => t >= s.mulai + d + 4000));
      const s = cocok || buka.slice(i).find(s => !s.sudah.has(id)) || buka[i];
      if (s.sudah.has(id)) return { hasil: 'sudah jawab', nomor: s.nomor };
      s.sudah.set(id, n);
      if (!cocok) return { hasil: 'salah', nomor: s.nomor };
      const pakai = Math.min(s.waktu, Math.max(0, (t - s.mulai - d) / 1000)), p = this.ambil(id, nama);
      const poin = this.atur.poinBenar + Math.round(this.atur.poinCepat * (1 - pakai / s.waktu));
      s.benar++; p.benar++; this.tambah(p, poin);
      if (!p.sembunyi && (!s.tercepat || t < s.tercepat.t)) s.tercepat = { id, t, poin };
      return { hasil: 'benar', nomor: s.nomor, poin };
    }
    // Delay siaran diperkirakan dari jarak antara soal tampil dan jawaban benar tiba.
    catat(n, t) {
      const s = this.lampau.findLast(s => !s.campuran && s.jawab === n && t - s.mulai > 1500);
      if (s) { this.sampel.push((t - s.mulai) / 1000); if (this.sampel.length > 150) this.sampel.shift(); }
    }
    perkiraanDelay() {
      if (this.sampel.length < 20) return null;
      const a = [...this.sampel].sort((x, y) => x - y);
      return Math.round(2 * Math.min(12, Math.max(0, a[Math.floor(a.length * .1)] - 2.5))) / 2;
    }
    follow(id, nama) {
      id = String(id);
      if (!this.atur.pakaiFollow || this.sudahFollow.has(id)) return 0;
      this.sudahFollow.add(id);
      this.tambah(this.ambil(id, nama), this.atur.poinFollow);
      return this.atur.poinFollow;
    }
    // koin = harga satu gift, jumlah = banyaknya dalam satu gift beruntun
    gift(id, nama, koin, kode, jumlah = 1) {
      if (!this.atur.pakaiGift || this.giftMasuk.has(kode)) return 0;
      this.giftMasuk.add(kode);
      const p = this.ambil(id, nama), g = this.atur.tingkatGift.findLast(g => koin >= g.koin), n = g ? g.poin * jumlah : 0;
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
      this.atur = { ...AWAL };
      for (const i of ['tingkat', 'delay', 'pakaiFollow', 'pakaiGift']) if (d.atur && i in d.atur) this.atur[i] = d.atur[i]; // angka lain ikut versi terbaru
      this.reset();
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
        out.push({ t: s.mulai + (o.delay + pikir + U(.3, .9)) * 1000, jenis: 'komentar', o, teks: this.acak() < .12 ? `${n} kak` : String(n) });
      }
      const pilih = () => this.orang[Math.floor(this.acak() * this.orang.length)];
      if (this.acak() < .2) out.push({ t: s.mulai + U(0, 4500), jenis: 'follow', o: pilih() });
      if (this.acak() < .15) out.push({ t: s.mulai + U(0, 4500), jenis: 'gift', o: pilih(), koin: [1, 1, 5, 10, 30, 99][Math.floor(U(0, 6))], jumlah: this.acak() < .3 ? 3 : 1, kode: 'g' + k.nomor + '-' + this.acak() });
      return out.sort((a, b) => a.t - b.t);
    }
  }
  root.Inti = { AWAL, Kuis, Simulasi, bacaJawaban, bersihNama, buatSoal };
  if (typeof module !== 'undefined') module.exports = root.Inti;
})(globalThis);
