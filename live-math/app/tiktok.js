// Sambungan ke TikTok Live lewat Euler Stream. Mengubah pesan menjadi {jenis, id, nama, ...} untuk layar.js.
(function (root) {
  function baca(pesan, kini = Date.now(), host = '') {
    const d = pesan?.data, u = d?.user; if (!u) return null;
    const id = String(u.userId || u.id || ''), akun = u.uniqueId || u.displayId || '';
    if (!id || id === '0' || (host && akun.toLowerCase() === host.toLowerCase())) return null;
    let t = Number(d.common?.createTime) || 0; if (t && t < 1e12) t *= 1000;
    if (t && kini - t > 60000) return null; // riwayat lama yang dikirim ulang saat baru tersambung
    const o = { id, nama: u.nickname || akun, t: kini, kode: String(d.common?.msgId || '') };
    if (pesan.type === 'WebcastChatMessage') return { ...o, jenis: 'komentar', teks: d.comment ?? d.content ?? '' };
    if (pesan.type === 'WebcastSocialMessage') {
      const k = String(d.common?.displayText?.displayType || d.common?.displayText?.key || '');
      return (k ? k.includes('follow') : String(d.action) === '1') ? { ...o, jenis: 'follow' } : null;
    }
    if (pesan.type === 'WebcastGiftMessage') {
      const g = d.giftDetails || d.gift || {}, beruntun = (g.giftType ?? g.type) === 1 || g.combo === true;
      if (beruntun && !d.repeatEnd) return null; // tunggu sampai gift beruntun selesai
      const grup = d.groupId && d.groupId !== '0' ? `${id}/${d.giftId}/${d.groupId}` : '';
      return { ...o, jenis: 'gift', koin: Number(g.diamondCount) || 0, jumlah: Math.max(1, Number(d.repeatCount) || 1), kode: (beruntun && grup) || o.kode || `${id}/${kini}` };
    }
    return null;
  }

  const ARTI = { 4401: 'Tiket ditolak Euler Stream', 4403: 'API key tidak boleh membuka akun ini', 4423: 'Live ini dibatasi (misalnya khusus 18+)', 4400: 'Username tidak valid', 4005: 'Live sudah selesai' };
  const GALAT = { kode: 'Link host salah. Buka lagi link lengkap dari Claude', 'belum-ada-kunci': 'API key belum dipasang di Cloudflare', 'kunci-salah': 'API key ditolak Euler Stream' };

  class Sambungan {
    // lapor(status, teks): status = menyambung | menunggu | tersambung | putus | berhenti
    constructor({ kode, terima, lapor }) { Object.assign(this, { kode, terima, lapor }); this.ke = 0; this.hidup = false; this.lihat = new Set(); this.nomor = 0; }
    mulai() { if (this.hidup) return; this.hidup = true; this.ke = 0; this.buka(); }
    berhenti(teks = '') { this.hidup = false; this.nomor++; clearTimeout(this.jeda); this.ws?.close(); this.ws = null; this.lapor('berhenti', teks); }
    lagi(status, teks, detik) { this.lapor(status, teks); clearTimeout(this.jeda); this.jeda = setTimeout(() => this.buka(), detik * 1000); }
    mundur() { return Math.min(30, 2 ** Math.min(5, ++this.ke)); }
    async buka() {
      const n = ++this.nomor, aktif = () => this.hidup && n === this.nomor;
      if (!this.hidup) return;
      this.lapor('menyambung', 'Menyambung ke live…');
      let r, d = {};
      try { r = await fetch('/api/tiket', { method: 'POST', headers: { 'x-kode': this.kode } }); d = await r.json(); } catch {}
      if (!aktif()) return;
      if (!d.url) return GALAT[d.galat] ? this.berhenti(GALAT[d.galat]) : this.lagi('putus', 'Belum tersambung, mencoba lagi…', this.mundur());
      const ws = this.ws = new WebSocket(d.url); let ada = false;
      const siap = () => { if (!ada && aktif()) { ada = true; this.ke = 0; this.lapor('tersambung', 'Tersambung ke @' + d.username); } };
      ws.onmessage = e => {
        if (!aktif() || typeof e.data !== 'string') return;
        let b; try { b = JSON.parse(e.data); } catch { return; }
        const isi = Array.isArray(b) ? b : b.messages || [b]; if (isi.length) siap();
        for (const p of isi) {
          const k = baca(p, Date.now(), d.username); if (!k) continue;
          const sidik = k.jenis + k.kode; if (k.kode && this.lihat.has(sidik)) continue;
          if (k.kode) { this.lihat.add(sidik); if (this.lihat.size > 5000) this.lihat.delete(this.lihat.values().next().value); }
          try { this.terima(k); } catch (x) { console.error(x); }
        }
      };
      ws.onclose = e => {
        if (!aktif()) return;
        if (e.code === 4404) return this.lagi('menunggu', 'Menunggu Anda mulai live…', 15);
        if (ARTI[e.code] && e.code !== 4401) return this.berhenti(ARTI[e.code]);
        if (e.code === 4401 && this.ke >= 2) return this.berhenti(ARTI[4401]);
        this.lagi('putus', 'Terputus, menyambung lagi…', e.code === 4429 ? 30 : this.mundur());
      };
    }
  }
  root.TikTok = { baca, Sambungan };
  if (typeof module !== 'undefined') module.exports = root.TikTok;
})(globalThis);
