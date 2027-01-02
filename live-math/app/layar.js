{
const $ = id => document.getElementById(id), { Kuis, Simulasi } = Inti, KUNCI = 'live-math-latihan-v1';
const k = new Kuis(), opsi = { suara: true, jumlah: 40 };
let sim, antre = [], nomor = -1, ronde = null, kabarAkhir = 0, tickLalu = 0, hasilLalu = null, wajahSampai = 0, dipilih = null, wake = null, ac = null;

// ---------- simpan di HP ini
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify({ kuis: k.simpan(), opsi })); } catch {} };
try { const d = JSON.parse(localStorage.getItem(KUNCI)); if (d) { Object.assign(opsi, d.opsi); k.muat(d.kuis); } } catch {}
sim = new Simulasi(opsi.jumlah);

// ---------- zona aman
// Diukur dari layar live TikTok (923 x 2000): bar atas habis di 12,8%, komentar mulai sekitar 65%.
const ZONA = { atas: .135, bawah: .62, tutupAtas: .128, tutupBawah: .65 };
function ukur() {
  if (document.activeElement === $('jawabku') && ukur.sudah) return; // keyboard terbuka, jangan geser layar
  ukur.sudah = true;
  const t = innerHeight, hp = innerWidth < 600 && t > innerWidth && screen.height > screen.width, H = hp ? Math.max(screen.height, t) : t;
  // Tanpa layar penuh, bar browser mendorong isi ke bawah. Posisi dihitung terhadap layar HP, bukan jendela.
  const geser = Math.max(0, H - t - (H - t > H * .07 ? H * .05 : 0)), s = $('layar').style, px = n => Math.round(n) + 'px';
  const atas = Math.max(8, H * ZONA.atas - geser), bawah = H * ZONA.bawah - geser;
  s.setProperty('--atas', px(atas)); s.setProperty('--u', Math.min((bawah - atas) / 56, $('layar').clientWidth * .0195) + 'px');
  s.setProperty('--tAtas', px(Math.max(0, H * ZONA.tutupAtas - geser))); s.setProperty('--tBawah', px(H * ZONA.tutupBawah - geser));
}
addEventListener('resize', ukur); document.addEventListener('fullscreenchange', ukur); ukur();

// ---------- suara
function bunyi(f, lama = .12, mulai = 0, jenis = 'triangle', keras = .16) {
  if (!opsi.suara || !ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + mulai;
  o.type = jenis; o.frequency.value = f; g.gain.setValueAtTime(keras, t); g.gain.exponentialRampToValueAtTime(.001, t + lama);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + lama);
}
const SUARA = { soal: () => { bunyi(523); bunyi(784, .2, .1); }, benar: () => bunyi(1047, .08, 0, 'sine', .07) };

// ---------- tampilan
const wajah = (a, b) => { $('ani').src = `gambar/ani-${a}.webp`; $('budi').src = `gambar/budi-${b}.webp`; };
for (const o of ['ani', 'budi']) for (const m of ['n', 'wow', 'shout', 'worried']) new Image().src = `gambar/${o}-${m}.webp`;
function kabar(t) { $('kabar').textContent = t; kabarAkhir = Date.now() + 3500; }
function tulisSoal(t) { const e = $('soal'); e.textContent = t; e.style.setProperty('--kecil', Math.min(1, 9.2 / t.length)); }

function gambar() {
  const f = k.fase, s = k.soal, main = f === 'soal';
  $('layar').dataset.fase = f;
  $('label').textContent = main ? `Soal ${s.nomor}: ${s.nama}` : f === 'selesai' ? 'Hasil akhir' : 'Hitung cepat';
  $('info').textContent = f === 'selesai' ? 'Terima kasih sudah main!' : 'Benar 50, cepat sampai +50';
  $('utama').textContent = { siap: 'Mulai simulasi', jeda: 'Lanjut', selesai: 'Main lagi' }[f] || 'Jeda';
  $('lewati').disabled = !main;
  if (main) { tulisSoal(s.teks + ' = ?'); $('soal').animate?.([{ transform: 'scale(.6)' }, { transform: 'scale(1)' }], { duration: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 180, easing: 'ease-out' }); }
  if (f === 'siap') { tulisSoal('Siap?'); wajah('n', 'n'); }
  if (f === 'jeda') { tulisSoal('Jeda'); wajah('n', 'n'); }
  if (f === 'selesai') wajah('shout', 'shout');
  if (!main) { $('bar').firstChild.style.width = 0; $('detik').textContent = ''; }
  keterangan(); papan();
}
// Kunci soal lama baru ditulis setelah tidak ada lagi jawaban yang diterima, supaya tidak bisa disalin.
function keterangan() {
  const h = k.hasil, j = k.papan(1)[0];
  if (k.fase === 'selesai') { tulisSoal(j ? 'Juara 1' : 'Selesai'); $('ket').textContent = j ? `${j.nama}, ${j.poin.toLocaleString('id')} poin` : 'Belum ada skor'; }
  else $('ket').textContent = k.fase === 'jeda' ? 'Skor tersimpan, sebentar lagi lanjut' : h ? `Soal ${h.nomor}: ${h.teks} = ${h.jawab} (${h.benar} benar)` : 'Ketik angkanya di komentar';
}

const baris = new Map();
function papan() {
  const p = k.papan(), ol = $('baris'), ada = new Set();
  for (let i = 0; i < 10; i++) {
    const o = p[i], id = o ? 'p' + o.id : 'kosong' + i; ada.add(id);
    let li = baris.get(id);
    if (!li) {
      li = document.createElement('li'); const isi = document.createElement(o ? 'button' : 'div');
      if (o) { isi.type = 'button'; isi.onclick = () => pilih(o.id); } else isi.className = 'kosong';
      isi.append(document.createElement('b'), document.createElement('span'), document.createElement('strong')); li.append(isi); ol.append(li); baris.set(id, li);
    }
    li.style.setProperty('--k', i < 5 ? 0 : 1); li.style.setProperty('--b', i % 5); li.className = o && i < 3 ? 'top' : '';
    const [n, nama, poin] = li.firstChild.children;
    n.textContent = i + 1; nama.textContent = o ? o.nama : ''; poin.textContent = o ? o.poin.toLocaleString('id') : '';
  }
  for (const [id, li] of baris) if (!ada.has(id)) { li.remove(); baris.delete(id); }
}

// ---------- kejadian: satu pintu masuk untuk simulasi, dan nanti untuk TikTok
function masuk(e) {
  if (e.jenis === 'komentar') {
    const r = k.komentar(e.id, e.nama, e.teks, e.t); obrol(e.nama, e.teks);
    if (r.hasil === 'benar') { kabar(`${k.pemain.get(String(e.id)).nama} benar, +${r.poin}`); SUARA.benar(); papan(); if (k.fase === 'selesai') keterangan(); }
    return r;
  }
  if (e.jenis === 'follow' && k.follow(e.id, e.nama)) { kabar(`${k.pemain.get(String(e.id)).nama} follow, +50`); papan(); }
  if (e.jenis === 'gift') { const n = k.gift(e.id, e.nama, e.koin, e.kode); if (n) { kabar(`${k.pemain.get(String(e.id)).nama} gift, +${n}`); papan(); } }
}

function obrol(nama, teks) {
  const li = document.createElement('li'), b = document.createElement('b'); b.textContent = nama; li.append(b, teks);
  $('obrolan').append(li); while ($('obrolan').children.length > 8) $('obrolan').firstChild.remove();
}
function intip(ya) { $('tiktok').hidden = !ya; $('layar').classList.toggle('intip', ya); }
$('lihat').onclick = () => { ukur(); intip(true); }; $('tutupLihat').onclick = () => intip(false);

function putar() {
  const kini = Date.now();
  if (k.fase === 'soal' && k.soal !== ronde) { ronde = k.soal; antre = antre.concat(sim.untukSoal(k)).sort((a, b) => a.t - b.t); }
  while (antre.length && antre[0].t <= kini) { const e = antre.shift(); masuk({ ...e, id: e.o.id, nama: e.o.nama }); }
  const apa = k.detak();
  if (apa) {
    if (apa === 'soal') { SUARA.soal(); gambar(); tickLalu = 0; } else keterangan();
    if (k.hasil && k.hasil !== hasilLalu) { hasilLalu = k.hasil; k.hasil.benar ? wajah('shout', 'shout') : wajah('worried', 'worried'); wajahSampai = kini + 1500; }
    simpan();
  }
  if (wajahSampai && kini > wajahSampai && k.fase !== 'selesai') { wajah('n', 'n'); wajahSampai = 0; }
  if (k.fase === 'soal') {
    const s = k.sisa(), d = Math.ceil(s / 1000);
    $('bar').firstChild.style.width = s / k.soal.waktu / 10 + '%'; $('detik').textContent = d + ' detik';
    if (d <= 3 && d !== tickLalu) { tickLalu = d; bunyi(880, .07, 0, 'square', .05); }
  }
  if (kabarAkhir && kini > kabarAkhir) { $('kabar').textContent = ''; kabarAkhir = 0; }
}
setInterval(putar, 60);

// ---------- tombol
async function jagaLayar() { try { wake = await navigator.wakeLock.request('screen'); } catch {} }
document.addEventListener('visibilitychange', () => { if (!document.hidden && wake) jagaLayar(); });
$('utama').onclick = () => {
  try { ac ??= new AudioContext(); ac.resume(); } catch {}
  if (['siap', 'jeda', 'selesai'].includes(k.fase)) {
    if (k.fase === 'selesai') k.reset();
    k.mulai(); SUARA.soal(); jagaLayar();
    document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
  } else k.jeda();
  gambar(); simpan();
};
$('lewati').onclick = () => { k.lewati(); SUARA.soal(); gambar(); };
$('coba').onsubmit = e => {
  e.preventDefault(); const t = $('jawabku').value.trim(); if (!t) return;
  // Anda melihat layar tanpa delay, jadi delay siaran ditambahkan supaya adil dengan penonton palsu.
  const r = masuk({ jenis: 'komentar', id: 'saya', nama: 'Anda', teks: t, t: Date.now() + k.atur.delay * 1000 });
  if (r.hasil !== 'benar') kabar({ 'salah': 'Jawaban Anda belum tepat', 'sudah jawab': 'Anda sudah menjawab soal ini', 'tutup': 'Tunggu soal berikutnya', 'bukan angka': 'Ketik satu angka' }[r.hasil]);
  $('jawabku').value = '';
};

function isiAtur() {
  document.querySelector(`[name=tingkat][value=${k.atur.tingkat}]`).checked = true;
  for (const i of ['pakaiFollow', 'pakaiGift']) $(i).checked = k.atur[i];
  $('suara').checked = opsi.suara; $('delay').value = k.atur.delay; $('jumlah').value = opsi.jumlah; $('ulang').textContent = 'Reset skor'; $('akhiri').textContent = 'Akhiri live';
}
$('buka').onclick = () => { isiAtur(); $('atur').showModal(); };
$('atur').onchange = e => {
  const t = e.target;
  if (t.name === 'tingkat') k.atur.tingkat = t.value;
  if (t.id === 'pakaiFollow' || t.id === 'pakaiGift') k.atur[t.id] = t.checked;
  if (t.id === 'suara') opsi.suara = t.checked;
  if (t.id === 'delay') { const n = Math.min(15, Math.max(0, parseFloat(t.value))); k.atur.delay = Number.isFinite(n) ? n : 3; t.value = k.atur.delay; }
  if (t.id === 'jumlah') { opsi.jumlah = +t.value; sim = new Simulasi(opsi.jumlah); antre = []; }
  simpan();
};
const duaKali = (id, yakin, lakukan) => $(id).onclick = e => {
  if (e.target.textContent !== yakin) { e.target.textContent = yakin; return; }
  lakukan(); antre = []; gambar(); simpan(); $('atur').close();
};
// Di simulasi, daftar follow ikut dihapus. Di versi live daftar itu tetap disimpan.
duaKali('ulang', 'Yakin hapus?', () => { k.reset(); k.sudahFollow.clear(); });
duaKali('akhiri', 'Yakin akhiri?', () => k.akhiri());

function pilih(id) { dipilih = k.pemain.get(id); if (!dipilih) return; $('namaOrang').textContent = dipilih.nama; $('orang').showModal(); }
$('orang').onclick = e => {
  const a = e.target.dataset.aksi; if (!a || !dipilih) return;
  if (a === 'sembunyi') { dipilih.sembunyi = true; $('orang').close(); } else k.tambah(dipilih, +a);
  papan(); simpan();
};
gambar();
globalThis.__kuis = k;
}
