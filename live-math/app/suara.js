// Musik latar dan efek suara. Semuanya dibuat dari nada, tanpa lagu orang lain. musik.ogg dibuat oleh ../alat/buat-musik.cjs.
{
  // Berkas musik berisi setengah detik ekor lagu, lagu 48 detik, lalu setengah detik awal lagu, supaya putarannya tidak terputus.
  const AWAL = .5, LAMA = 48, KERAS = { mati: 0, pelan: .3, sedang: .55, keras: .85 };
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  // ---------- alat musik: c = konteks, ke = tujuan, t = waktu mulai
  function nada(c, ke, f, t, lama, { jenis = 'sine', keras = .2, naik = .004, ke2 = 0, getar = 0 } = {}) {
    const o = c.createOscillator(), g = c.createGain(); o.type = jenis; o.frequency.setValueAtTime(f, t);
    if (ke2) o.frequency.exponentialRampToValueAtTime(ke2, t + lama);
    if (getar) { const v = c.createOscillator(), a = c.createGain(); v.frequency.value = 5.5; a.gain.value = f * getar; v.connect(a).connect(o.frequency); v.start(t); v.stop(t + lama); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(keras, t + naik); g.gain.exponentialRampToValueAtTime(.0008, t + lama);
    o.connect(g).connect(ke); o.start(t); o.stop(t + lama + .02);
  }
  const derau = new WeakMap();
  function desis(c, ke, t, lama, { jenis = 'highpass', f = 6000, keras = .1, q = .8, naik = .002 } = {}) {
    let b = derau.get(c); if (!b) { b = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; derau.set(c, b); }
    const s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; l.type = jenis; l.frequency.value = f; l.Q.value = q;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(keras, t + naik); g.gain.exponentialRampToValueAtTime(.0008, t + lama);
    s.connect(l).connect(g).connect(ke); s.start(t, Math.random() * .8); s.stop(t + lama + .02);
  }
  const marimba = (c, ke, m, t, keras = .2, lama = .5) => { nada(c, ke, hz(m), t, lama, { keras }); nada(c, ke, hz(m) * 4, t, .09, { keras: keras * .35 }); };
  const lonceng = (c, ke, m, t, keras = .14, lama = .9) => { nada(c, ke, hz(m), t, lama, { keras }); nada(c, ke, hz(m) * 2.76, t, lama * .45, { keras: keras * .3 }); };
  const terompet = (c, ke, m, t, lama, keras = .09) => { nada(c, ke, hz(m), t, lama, { jenis: 'sawtooth', keras: keras * .6, naik: .02 }); nada(c, ke, hz(m) * 1.004, t, lama, { jenis: 'square', keras: keras * .5, naik: .02 }); };
  const tepuk = (c, ke, t, keras = .2) => { for (const d of [0, .011, .024]) desis(c, ke, t + d, .1, { jenis: 'bandpass', f: 1500, keras, q: 1.1 }); };

  // ---------- efek. Tiap efek: (c, ke, t, n)
  const TANGGA = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93];
  const EFEK = {
    soal: (c, ke, t) => { desis(c, ke, t, .2, { jenis: 'bandpass', f: 1800, keras: .1, naik: .1 }); [72, 76, 79, 84].forEach((m, i) => marimba(c, ke, m, t + .06 + i * .065, .24)); },
    campuran: (c, ke, t) => { [67, 72, 76, 79, 84, 88].forEach((m, i) => marimba(c, ke, m, t + i * .07, .24)); for (const m of [72, 76, 79]) terompet(c, ke, m, t + .44, .5, .07); tepuk(c, ke, t + .44, .2); },
    benar: (c, ke, t, n) => { const m = TANGGA[Math.min(n, 9)]; marimba(c, ke, m, t, n ? .13 : .24, .3); if (!n) { lonceng(c, ke, 88, t + .07, .12, .6); lonceng(c, ke, 91, t + .14, .1, .7); } },
    detik: (c, ke, t, n) => { nada(c, ke, hz(76 + (3 - n) * 3), t, .12, { jenis: 'square', keras: .13 }); nada(c, ke, hz(76 + (3 - n) * 3), t, .2, { keras: .22 }); desis(c, ke, t, .04, { f: 3000, keras: .12 }); },
    juara: (c, ke, t) => { [76, 79, 84, 88].forEach((m, i) => terompet(c, ke, m, t + i * .08, i === 3 ? .45 : .14, .16)); },
    follow: (c, ke, t) => { [[79, 0], [84, .11], [88, .22]].forEach(([m, d]) => lonceng(c, ke, m, t + d, .17, .8)); tepuk(c, ke, t + .34, .2); tepuk(c, ke, t + .5, .22); },
    mawar: (c, ke, t) => { [84, 88, 91, 96].forEach((m, i) => lonceng(c, ke, m, t + i * .055, .15, .8)); desis(c, ke, t, .5, { f: 9000, keras: .03, naik: .1 }); },
    donat: (c, ke, t) => {
      [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => marimba(c, ke, m, t + i * .06, .24)); for (const m of [72, 76, 79, 84]) terompet(c, ke, m, t + .46, .8, .07);
      [91, 96, 100].forEach((m, i) => lonceng(c, ke, m, t + .5 + i * .09, .12)); for (const d of [.46, .66, .86, 1.0, 1.14]) tepuk(c, ke, t + d, .2);
    },
    topi: (c, ke, t) => {
      for (let i = 0; i < 10; i++) desis(c, ke, t + i * .045, .07, { jenis: 'bandpass', f: 900, keras: .06 + i * .014 });
      for (const [d, l, ...ms] of [[.48, .16, 67, 72, 76], [.66, .16, 67, 72, 76], [.84, .3, 69, 72, 77], [1.16, 1.3, 72, 76, 79, 84]]) ms.forEach(m => terompet(c, ke, m, t + d, l, .09));
      nada(c, ke, 120, t + .48, .3, { keras: .24, ke2: 45 }); nada(c, ke, 120, t + 1.16, .5, { keras: .28, ke2: 40 }); desis(c, ke, t + 1.16, 1.2, { f: 5000, keras: .12 });
      [84, 88, 91, 96, 100, 103].forEach((m, i) => lonceng(c, ke, m, t + 1.3 + i * .08, .11));
      for (let i = 0; i < 46; i++) desis(c, ke, t + 1.2 + Math.random() * 1.7, .06, { jenis: 'bandpass', f: 1100 + Math.random() * 1100, keras: .05 + Math.random() * .05, q: 1.2 }); // tepuk tangan ramai
    },
    akhir: (c, ke, t) => { EFEK.donat(c, ke, t); EFEK.topi(c, ke, t + 1.1); },
  };
  const JEDA = { benar: 70, mawar: 220, donat: 900, topi: 1800, follow: 260, juara: 1500 }; // ms minimal antara dua bunyi yang sama
  const REDAM = { donat: 1.5, topi: 3, akhir: 4, follow: .7, mawar: .6, campuran: .8 }; // musik dikecilkan selama sekian detik

  const VARIAN = { benar: 9, detik: 3 }; // efek yang nadanya bergantung pada n
  const HP = globalThis.HP; // ada di aplikasi Android: suaranya diputar aplikasi, lihat ../android

  // Ucapan terima kasih yang direkam lebih dulu. Teksnya sama dengan yang tertulis di popup.
  const UCAPAN = {
    follow: [['follow1', 'ani', 'Terima kasih sudah follow!'], ['follow2', 'ani', 'Hore, teman baru! Makasih sudah follow!'], ['follow3', 'budi', 'Makasih ya, sudah follow! Selamat bermain!'], ['follow4', 'budi', 'Selamat datang! Terima kasih sudah follow!']],
    gift: [['gift1', 'ani', 'Asyik, dapat gift! Terima kasih, ya!'], ['gift2', 'ani', 'Makasih banyak! Kamu baik sekali!'], ['gift3', 'ani', 'Wah, keren! Terima kasih gift-nya!'], ['gift4', 'budi', 'Terima kasih gift-nya, mantap!'], ['gift5', 'budi', 'Makasih dukungannya! Semangat terus, ya!'], ['gift6', 'budi', 'Hore! Gift-nya keren, terima kasih banyak!']],
    besar: [['besar1', 'ani', 'Wow, gift besar! Terima kasih banyak, kamu luar biasa!'], ['besar2', 'budi', 'Luar biasa! Terima kasih banyak, kamu hebat sekali!']],
  };

  class Suara {
    constructor() { this.efek = this.ucapan = true; this.musik = 'sedang'; this.fase = ''; this.akhir = {}; this.n = 0; }
    // Browser hanya mengizinkan suara setelah layar diketuk.
    siapkan() {
      if (HP) { if (!this.c) { this.c = HP; HP.mulai(); this.muatUcapan(); } return; }
      if (this.c) { if (this.c.state !== 'running') this.c.resume().catch(() => {}); return; }
      try { this.c = new AudioContext({ latencyHint: 'playback' }); } catch { return; }
      const c = this.c, batas = c.createDynamicsCompressor(); batas.threshold.value = -12; batas.ratio.value = 12; batas.attack.value = .003; batas.release.value = .15; const keluar = c.createGain(); keluar.gain.value = .85; batas.connect(keluar).connect(c.destination);
      this.keEfek = c.createGain(); this.keEfek.gain.value = 1.8; this.keEfek.connect(batas);
      this.redam = c.createGain(); this.keMusik = c.createGain(); this.keMusik.gain.value = 0; this.keMusik.connect(this.redam).connect(batas);
      c.resume().catch(() => {}); this.muatUcapan();
      fetch('musik.ogg').then(r => r.arrayBuffer()).then(d => c.decodeAudioData(d)).then(b => {
        const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = AWAL; s.loopEnd = AWAL + LAMA; s.connect(this.keMusik); s.start(0, AWAL); this.lagu = true; this.atur();
      }).catch(() => {});
    }
    // Musik penuh saat soal berjalan, pelan saat jeda.
    suasana(fase) { if (fase !== this.fase) { this.fase = fase; this.atur(); } }
    atur() {
      if (!this.c) return; const n = (KERAS[this.musik] ?? KERAS.sedang) * (this.fase === 'soal' ? 1 : .45);
      if (HP) { HP.jalur(this.jalur || 'game'); HP.musik(n); } else this.keMusik.gain.setTargetAtTime(n, this.c.currentTime, .25);
    }
    main(nama, n = 0) {
      if (!this.efek || !this.c || (!HP && this.c.state !== 'running')) return false;
      const kini = performance.now(); if (kini - (this.akhir[nama] ?? -1e9) < (JEDA[nama] || 0)) return false; this.akhir[nama] = kini;
      if (HP) { HP.putar(nama + (VARIAN[nama] ? Math.min(n, VARIAN[nama]) : ''), REDAM[nama] || 0); return true; }
      const t = this.c.currentTime + .01;
      this.kecilkan(t, REDAM[nama] || 0); EFEK[nama](this.c, this.keEfek, t, n); return true;
    }
    // Musik dikecilkan selama sekian detik.
    kecilkan(t, lama) {
      if (!lama || t + lama <= (this.redamSampai || 0)) return;
      const g = this.redam.gain; this.redamSampai = t + lama; g.cancelScheduledValues(t); g.setTargetAtTime(.35, t, .04); g.setTargetAtTime(1, this.redamSampai, .3);
    }
    // Aplikasi Android versi 1.1 menerima suara baru lewat HP.muat. Di versi 1.0 ucapan diputar oleh halaman ini sendiri.
    async muatUcapan() {
      if (this.kata) return; this.kata = {};
      const kirim = HP && typeof HP.muat === 'function', c = kirim ? new OfflineAudioContext(1, 1, 32000) : HP ? (this.cadangan = new AudioContext()) : this.c;
      for (const [nama] of Object.values(UCAPAN).flat()) try {
        const b = await c.decodeAudioData(await (await fetch(`ucapan/${nama}.ogg`)).arrayBuffer());
        if (kirim) { const u = new Uint8Array(Int16Array.from(b.getChannelData(0), x => Math.max(-1, Math.min(1, x)) * 32767).buffer); let z = ''; for (let i = 0; i < u.length; i += 32768) z += String.fromCharCode(...u.subarray(i, i + 32768)); HP.muat(nama, btoa(z)); }
        this.kata[nama] = { lama: b.duration, b: kirim ? null : b };
      } catch {}
    }
    ucap(nama) {
      const k = this.kata?.[nama]; if (!this.ucapan || !this.c || !k) return false;
      if (!k.b) { HP.putar(nama, k.lama + .2); return true; }
      const c = this.cadangan || this.c, s = c.createBufferSource(); s.buffer = k.b;
      if (this.cadangan) { c.resume().catch(() => {}); const g = c.createGain(); g.gain.value = 1.5; s.connect(g).connect(c.destination); } else { s.connect(this.keEfek); this.kecilkan(c.currentTime, k.lama + .2); }
      s.start(); return true;
    }
  }
  globalThis.Suara = Object.assign(Suara, { EFEK, UCAPAN, KERAS, AWAL, LAMA, VARIAN, alat: { hz, nada, desis, marimba, lonceng, tepuk } });
}
