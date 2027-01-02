{
const $ = id => document.getElementById(id), { Kuis, Simulasi } = Inti;
let KUNCI = 'live-math-latihan-v1', mode = 'latihan', status = '', sambungan = null, lanjutkan = false, tampilSampai = 0;
const k = new Kuis(), opsi = { suara: true, ucapan: true, musik: 'sedang', jalur: 'game', jumlah: 40 };
let sim, antre = [], nomor = -1, ronde = null, kabarAkhir = 0, tickLalu = 0, hasilLalu = null, wajahSampai = 0, dipilih = null, wake = null;

// ---------- simpan di HP ini
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify({ kuis: k.simpan(), opsi })); } catch {} };
const muat = () => { try { const d = JSON.parse(localStorage.getItem(KUNCI)); if (d) { Object.assign(opsi, d.opsi); k.muat(d.kuis); } } catch {} };
muat();
sim = new Simulasi(opsi.jumlah);

// ---------- zona aman
// Diukur dari layar live TikTok (923 x 2000): bar atas habis di 12,8%, komentar mulai sekitar 65%.
const ZONA = { atas: .135, bawah: .638, tutupAtas: .128, tutupBawah: .65 };
function ukur() {
  if (document.activeElement === $('jawabku') && ukur.sudah) return; // keyboard terbuka, jangan geser layar
  ukur.sudah = true;
  const t = innerHeight, hp = innerWidth < 600 && t > innerWidth && screen.height > screen.width, H = hp ? Math.max(screen.height, t) : t;
  // Tanpa layar penuh, bar browser mendorong isi ke bawah. Posisi dihitung terhadap layar HP, bukan jendela.
  const geser = Math.max(0, H - t - (H - t > H * .07 ? H * .05 : 0)), s = $('layar').style, px = n => Math.round(n) + 'px';
  const atas = Math.max(8, H * ZONA.atas - geser), bawah = H * ZONA.bawah - geser;
  s.setProperty('--atas', px(atas)); s.setProperty('--u', Math.min((bawah - atas) / 65, $('layar').clientWidth * .0195) + 'px');
  const c = H * (ZONA.bawah + .012) - geser, akar = document.documentElement.style; akar.setProperty('--cAtas', px(c)); akar.setProperty('--cTinggi', px(Math.max(80, Math.min(H * .25, t - c - 80))));
  s.setProperty('--tAtas', px(Math.max(0, H * ZONA.tutupAtas - geser))); s.setProperty('--tBawah', px(H * ZONA.tutupBawah - geser));
}
addEventListener('resize', ukur); document.addEventListener('fullscreenchange', ukur); ukur();

// ---------- suara
const suara = new Suara(); let urutBenar = 0, pertama = null;
const aturSuara = () => { suara.efek = opsi.suara; suara.ucapan = opsi.ucapan; suara.musik = opsi.musik; suara.jalur = opsi.jalur; suara.atur(); };
const bunyiSoal = () => { urutBenar = 0; suara.main(k.soal?.campuran ? 'campuran' : 'soal'); };
// Juara baru dibunyikan hanya kalau posisi pertama direbut orang lain.
function cekJuara() { const j = k.papan(1)[0]?.id ?? null; if (j && pertama && j !== pertama) suara.main('juara'); pertama = j; }

// ---------- tampilan
const wajah = (a, b) => { $('ani').src = `gambar/ani-${a}.webp`; $('budi').src = `gambar/budi-${b}.webp`; };
// Tokoh bergantian tiap 10 detik. Posenya ganti tiap 2,5 detik, kalimatnya tiap 5 detik.
const TOKOH = [
  { siapa: 'host', pose: ['wave', 'phone', 'point', 'thumbs'], kata: ['Ayo jawab, ketik angkanya di komentar!', 'Makin cepat, poinnya makin besar!', 'Benar 3x beruntun, soal berikutnya double!'] },
  { siapa: 'ani', pose: ['wave', 'idea', 'give', 'cheer'], kata: ['Hitung dulu, lalu tulis di komentar!', ['pakaiFollow', 'Follow dapat +500 poin, sekali saja']] },
  { siapa: 'budi', pose: ['wow', 'idea', 'give', 'cheer'], kata: ['Siapa paling cepat? Jawab sekarang!', ['pakaiGift', 'Gift: Mawar +50, Donat +1.500, Topi +5.000', 'Setiap gift langsung menambah poin', 'Gift lain ikut tingkat sesuai harga koinnya']] },
];
const simpanGambar = [...TOKOH.flatMap(o => o.pose.map(p => `${o.siapa}-${p}`)), 'host-clap', ...['ani', 'budi'].flatMap(o => ['wave', 'think', 'wow', 'cheer', 'sad'].map(p => `${o}-${p}`))].map(n => { const g = new Image(); g.src = `gambar/${n}.webp`; return g; });
let langkah = '', giliran = 0;
function ajak() {
  const kini = Date.now(), n = Math.floor(kini / 1e4) % 3, i = Math.floor(kini % 1e4 / 2500), kunci = `${n}/${i}/${k.fase}`, o = TOKOH[n];
  if (kunci === langkah) return; langkah = kunci;
  let kata = o.siapa === 'host' && i > 1 ? o.kata[1 + Math.floor(kini / 3e4) % 2] : o.kata[i >> 1], pose = o.pose[i];
  if (Array.isArray(kata)) kata = k.atur[kata[0]] ? kata[1 + Math.floor(kini / 3e4) % (kata.length - 1)] : 'Jawaban benar langsung dapat poin!';
  if (k.fase === 'siap') kata = 'Sebentar lagi mulai, siap-siap ya!';
  if (k.fase === 'jeda') kata = 'Sebentar ya, kuisnya lanjut lagi';
  if (k.fase === 'selesai') { kata = 'Selamat untuk para juara!'; pose = o.siapa === 'host' ? 'clap' : 'cheer'; }
  const e = $('tokoh').querySelector('img'), b = $('balon').firstElementChild, src = `gambar/${o.siapa}-${pose}.webp`;
  const ganti = () => { e.src = src; if (b.textContent !== kata) { b.textContent = kata; b.animate([{ scale: .85, opacity: .3 }, { scale: 1, opacity: 1 }], { duration: 220, easing: 'ease-out' }); } };
  if (n === giliran) { ganti(); e.animate([{ scale: '1.06 .9' }, { scale: '.97 1.04', offset: .5 }, { scale: '1 1' }], { duration: 320, easing: 'ease-out' }); return; }
  giliran = n; // tokoh lama keluar ke kanan, tokoh baru melompat masuk
  e.animate([{ translate: '0 0' }, { translate: '130% 0' }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).onfinish = a => { ganti(); a.target.cancel(); e.animate([{ translate: '130% 0' }, { translate: '30% -14%', offset: .5 }, { translate: '0 0', offset: .8 }, { translate: '0 -3%', offset: .9 }, { translate: '0 0' }], { duration: 620, easing: 'ease-out' }); };
}
$('bunga').innerHTML = [[22, 74, '#C8463A'], [112, 30, '#FFFDF7'], [196, 96, '#F2B632'], [60, 168, '#FFFDF7'], [138, 196, '#C8463A'], [232, 214, '#FFFDF7'], [16, 262, '#F2B632'], [104, 276, '#C8463A'], [262, 24, '#C8463A'], [376, 40, '#FFFDF7'], [384, 190, '#F2B632'], [300, 276, '#FFFDF7']]
  .map(([x, y, w], i) => `<g style="animation-delay:-${i * .37}s"><path d="M${x} ${y}v20" stroke="#2F6F2D" stroke-width="3"/><g fill="${w}" stroke="#2B2219" stroke-width="1.2" style="animation:none">${[0, 72, 144, 216, 288].map(a => `<circle cx="${x + 6 * Math.sin(a / 57.3)}" cy="${y - 6 * Math.cos(a / 57.3)}" r="4.6"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="3.6" fill="${w === '#F2B632' ? '#FFFDF7' : '#F2B632'}"/></g>`).join('');
const lompat = id => $(id).animate([{ scale: 1 }, { scale: 1.16 }, { scale: 1 }], { duration: 450 });
function kabar(t) { $('kabar').textContent = t; kabarAkhir = Date.now() + 3500; }
function tulisSoal(t) { const e = $('soal'); e.textContent = t; e.style.setProperty('--kecil', Math.min(1, 9.2 / t.length)); }

function gambar() {
  const f = k.fase, s = k.soal, main = f === 'soal';
  $('layar').dataset.fase = f;
  $('label').textContent = main ? `Soal ${s.nomor}: ${s.nama}` : f === 'selesai' ? 'Hasil akhir' : 'Hitung cepat';
  $('chipFollow').hidden = !k.atur.pakaiFollow; $('chipGift').hidden = !k.atur.pakaiGift;
  $('layar').dataset.mode = mode;
  $('utama').textContent = mode === 'live' && !main && status !== 'tersambung' ? (status === '' || status === 'berhenti' ? 'Sambungkan' : 'Batal') : { siap: mode === 'live' ? 'Mulai' : 'Mulai simulasi', jeda: 'Lanjut', selesai: 'Main lagi' }[f] || 'Jeda';
  $('lewati').disabled = !main;
  if (main) { tulisSoal(s.teks + ' = ?'); $('soal').animate?.([{ transform: 'scale(.6)' }, { transform: 'scale(1)' }], { duration: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 180, easing: 'ease-out' }); }
  if (f === 'siap') { tulisSoal('Siap?'); wajah('wave', 'wave'); }
  if (f === 'jeda') { tulisSoal('Jeda'); wajah('wave', 'wave'); }
  if (f === 'selesai') wajah('cheer', 'cheer');
  if (main && !wajahSampai) wajah('think', 'think');
  if (!main) { $('bar').firstChild.style.width = 0; $('detik').textContent = ''; }
  keterangan(); papan();
}
// Kunci soal lama baru ditulis setelah tidak ada lagi jawaban yang diterima, supaya tidak bisa disalin.
function keterangan() {
  const h = k.hasil, j = k.papan(1)[0];
  if (k.fase === 'selesai') { tulisSoal(j ? `Juara sesi ${k.sesi}` : 'Selesai'); $('ket').textContent = j ? `${j.nama}, ${j.poin.toLocaleString('id')} poin` : 'Belum ada skor'; }
  else $('ket').textContent = k.fase === 'jeda' ? (lanjutkan ? 'Menyambung ulang, skor aman' : 'Skor tersimpan, sebentar lagi lanjut') : h ? `Soal ${h.nomor}: ${h.teks} = ${h.jawab} (${h.benar} benar)` : 'Ketik angkanya di komentar';
}

// ---------- popup follow, gift, dan rekor. Tampil bergantian supaya ucapannya tidak bertumpuk.
const popup = []; let tampil = null, jamPopup = 0; const terakhir = {};
const JEDA_UCAP = { follow: 550, mawar: 600, donat: 1300, topi: 2600 }; // menunggu puncak efek suaranya lewat
function beri(o) {
  // Yang masih menunggu digabung: gift dari orang yang sama, semua follow, dan gift kalau antreannya sudah panjang.
  const gift = popup.filter(x => x.jenis === 'gift'), sama = o.jenis === 'rekor' ? null : o.jenis === 'follow' ? popup.find(x => x.jenis === 'follow') : gift.find(x => x.id === o.id && !x.lain) || (gift.length >= 3 && gift.at(-1));
  if (sama) { if (sama.id !== o.id) sama.lain++; if (o.jenis === 'gift') { sama.poin += o.poin; sama.jumlah += o.jumlah; if (o.harga > sama.harga) { sama.harga = o.harga; sama.efek = o.efek; } } }
  else { const i = o.jenis === 'follow' ? -1 : popup.findIndex(x => x.jenis === 'follow'); popup.splice(i < 0 ? popup.length : i, 0, { lain: 0, ...o }); }
  if (!tampil) popupBaru();
}
function popupBaru() {
  clearTimeout(jamPopup); const o = tampil = popup.shift() || null, e = $('notif'); if (!o) { e.hidden = true; return; }
  const jenis = o.efek === 'topi' ? 'besar' : o.jenis, [img, p, angka] = e.children, siapa = o.nama + (o.lain ? ` dan ${o.lain} lainnya` : ''); let lama = 4200;
  e.dataset.jenis = jenis; suara.main(o.efek); if (o.jenis !== 'rekor') lompat(o.jenis === 'gift' ? 'chipGift' : 'chipFollow');
  angka.textContent = o.jenis === 'gift' ? '+' + o.poin.toLocaleString('id') : o.jenis === 'follow' ? '+' + k.atur.poinFollow : o.poin.toLocaleString('id');
  if (o.jenis === 'rekor') { p.firstChild.textContent = siapa; p.lastChild.textContent = 'Rekor baru! All time high!'; img.src = 'gambar/host-clap.webp'; }
  else {
    const semua = Suara.UCAPAN[jenis], pilihan = semua.filter(u => u[0] !== terakhir[jenis]), [kunci, tokoh, kata] = pilihan[Math.floor(Math.random() * pilihan.length)], tunggu = opsi.suara ? JEDA_UCAP[o.efek] : 200;
    terakhir[jenis] = kunci; p.firstChild.textContent = siapa + (o.jenis === 'follow' ? ' follow' : o.jumlah > 1 ? ` kirim ${o.jumlah} gift` : ' kirim gift'); p.lastChild.textContent = kata; img.src = `gambar/${tokoh}-cheer.webp`;
    setTimeout(() => suara.ucap(kunci), tunggu); lama = tunggu + 1000 * (suara.kata?.[kunci]?.lama || 2.2) + 700;
  }
  e.hidden = false; e.animate([{ translate: '0 -60%', opacity: 0 }, { translate: '0 4%', opacity: 1, offset: .7 }, { translate: '0 0', opacity: 1 }], { duration: 320, easing: 'ease-out' });
  img.animate([{ rotate: '-4deg' }, { rotate: '4deg' }], { duration: 420, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
  jamPopup = setTimeout(popupBaru, lama);
}

// ---------- rekor sepanjang masa dan power-up
function info() {
  const r = k.rekor(), d = k.daftarDobel();
  $('namaRekor').textContent = r ? r.nama : 'Belum ada'; $('poinRekor').textContent = r ? r.poin.toLocaleString('id') : '';
  $('daya').className = d.length ? 'ada' : ''; $('judulDaya').textContent = d.length > 1 ? `Double untuk ${d.length} orang` : d.length ? 'Double untuk' : 'Benar 3x beruntun';
  $('isiDaya').textContent = d.length ? d.slice(0, 4).map(p => p.nama).join(', ') : 'lalu poin double';
  $('judulPapan').textContent = `10 besar sesi ${k.sesi}`;
  if (k.cekRekor()) beri({ jenis: 'rekor', id: r.id, nama: r.nama, poin: r.poin, efek: 'juara' });
}

const baris = new Map();
function papan() {
  info();
  const p = k.papan(), ol = $('baris'), ada = new Set();
  for (let i = 0; i < 10; i++) {
    const o = p[i], id = o ? 'p' + o.id : 'kosong' + i; ada.add(id);
    let li = baris.get(id);
    if (!li) {
      li = document.createElement('li'); const isi = document.createElement(o ? 'button' : 'div');
      if (o) { isi.type = 'button'; isi.onclick = () => pilih(o.id); } else isi.className = 'kosong';
      isi.append(document.createElement('b'), document.createElement('span'), document.createElement('strong')); li.append(isi); ol.append(li); baris.set(id, li);
    }
    li.style.setProperty('--k', i < 5 ? 0 : 1); li.style.setProperty('--b', i % 5); li.className = (o && i < 3 ? 'top' : '') + (o && k.siapDobel(o) ? ' dobel' : '');
    const [n, nama, poin] = li.firstChild.children;
    n.textContent = i + 1; nama.textContent = o ? o.nama : ''; poin.textContent = o ? o.poin.toLocaleString('id') : '';
  }
  for (const [id, li] of baris) if (!ada.has(id)) { li.remove(); baris.delete(id); }
}

// ---------- kejadian: satu pintu masuk untuk simulasi, dan nanti untuk TikTok
function masuk(e) {
  if (e.jenis === 'komentar') {
    const r = k.komentar(e.id, e.nama, e.teks, e.t); obrol(e.nama, e.teks);
    if (r.hasil === 'benar') { kabar(`${k.pemain.get(String(e.id)).nama} benar${r.dobel ? ', double' : ''} +${r.poin}`); suara.main('benar', urutBenar++); papan(); cekJuara(); if (k.fase === 'selesai') keterangan(); }
    return r;
  }
  const nama = Inti.bersihNama(e.nama, e.id), id = String(e.id);
  if (e.jenis === 'follow' && k.follow(id, e.nama)) { beri({ jenis: 'follow', id, nama, efek: 'follow' }); papan(); cekJuara(); }
  if (e.jenis === 'gift') {
    const jumlah = e.jumlah || 1, n = k.gift(id, e.nama, e.koin, e.kode, jumlah);
    if (n) { beri({ jenis: 'gift', id, nama, poin: n, jumlah, harga: e.koin, efek: e.koin >= 99 ? 'topi' : e.koin >= 30 ? 'donat' : 'mawar' }); papan(); cekJuara(); }
  }
}

function obrol(nama, teks) {
  const li = document.createElement('li'), b = document.createElement('b'); b.textContent = nama; li.append(b, teks);
  $('obrolan').append(li); while ($('obrolan').children.length > 8) $('obrolan').firstChild.remove();
}
function intip(ya) { $('tiktok').hidden = !ya; $('layar').classList.toggle('intip', ya); }
$('lihat').onclick = () => { ukur(); intip(true); }; $('tutupLihat').onclick = () => intip(false);

function putar() {
  const kini = Date.now();
  if (mode === 'latihan' && k.fase === 'soal' && k.soal !== ronde) { ronde = k.soal; antre = antre.concat(sim.untukSoal(k)).sort((a, b) => a.t - b.t); }
  while (antre.length && antre[0].t <= kini) { const e = antre.shift(); masuk({ ...e, id: e.o.id, nama: e.o.nama }); }
  const apa = k.detak();
  if (apa) {
    if (apa === 'usai') { suara.main('akhir'); gambar(); }
    else if (apa === 'hasil') keterangan();
    else {
      if (apa === 'sesi') { pertama = null; hasilLalu = null; if (mode === 'live' && status !== 'tersambung') { lanjutkan = status !== 'berhenti'; k.jeda(); } }
      if (k.fase === 'soal') bunyiSoal(); gambar(); tickLalu = 0;
    }
    if (k.hasil && k.hasil !== hasilLalu) { hasilLalu = k.hasil; k.hasil.benar ? wajah('cheer', 'cheer') : wajah('sad', 'sad'); wajahSampai = kini + 1800; }
    simpan();
  }
  if (wajahSampai && kini > wajahSampai && k.fase !== 'selesai') { k.fase === 'soal' ? wajah('think', 'think') : wajah('wave', 'wave'); wajahSampai = 0; }
  if (k.fase === 'soal') {
    const s = k.sisa(), d = Math.ceil(s / 1000);
    $('bar').firstChild.style.width = s / k.soal.waktu / 10 + '%'; $('detik').textContent = d + ' detik';
    if (d <= 3 && d !== tickLalu) { tickLalu = d; if (!wajahSampai) wajah('wow', 'wow'); suara.main('detik', d); }
  }
  if (k.fase === 'selesai' && k.lanjut) $('detik').textContent = `Sesi ${k.sesi + 1} mulai ${Math.max(1, Math.ceil((k.lanjut - kini) / 1000))} detik lagi`;
  ajak(); suara.suasana(k.fase);
  if (kabarAkhir && kini > kabarAkhir) { $('kabar').textContent = ''; kabarAkhir = 0; }
}
setInterval(putar, 60);

// ---------- mode live
function laporan(s, teks) {
  status = s; $('palsu').dataset.status = s; $('palsu').textContent = teks || 'Belum tersambung ke live';
  // Kalau sambungan putus di tengah soal, permainan dijeda lalu lanjut sendiri setelah tersambung.
  if (s === 'putus' && k.fase === 'soal') { lanjutkan = true; k.jeda(); }
  if (s === 'berhenti') { lanjutkan = false; if (k.fase === 'soal') k.jeda(); }
  if (s === 'tersambung' && lanjutkan) { lanjutkan = false; if (k.fase === 'jeda') k.mulai(); }
  gambar(); simpan();
}
let kode = '';
try { kode = localStorage.getItem('live-math-kode') || ''; } catch {}
async function cariServer() {
  let d; try { const r = await fetch('api/status'); if (!r.ok) return; d = await r.json(); } catch { return; }
  if (!d?.live) return;
  // Kode host dibaca dari link, disimpan di HP, lalu dihapus dari alamat supaya tidak ikut tersiar.
  const m = /^#host-([\w-]+)$/.exec(location.hash);
  if (m) { kode = m[1]; try { localStorage.setItem('live-math-kode', kode); } catch {} history.replaceState(null, '', location.pathname); }
  $('barisLatihan').hidden = false; opsi.latihan ??= false; pakaiMode(opsi.latihan ? 'latihan' : 'live');
}
function pakaiMode(m) {
  sambungan?.berhenti(); sambungan = null; simpan(); mode = m; antre = []; lanjutkan = false;
  KUNCI = m === 'live' ? 'live-math-live-v1' : 'live-math-latihan-v1'; k.atur = { ...Inti.AWAL }; k.kosongkan(); popup.length = 0; muat(); opsi.latihan = m === 'latihan';
  aturSuara(); pertama = null; sim = new Simulasi(opsi.jumlah); $('barisJumlah').hidden = m === 'live'; status = '';
  if (m === 'live') laporan('', 'Belum tersambung ke live'); else { delete $('palsu').dataset.status; $('palsu').textContent = 'Simulasi: pemain di layar ini palsu'; gambar(); }
}
// Ketukan pertama di layar bersih hanya memunculkan tombol.
const munculkan = () => { tampilSampai = Date.now() + 5000; };
$('layar').addEventListener('pointerdown', munculkan);
setInterval(() => $('layar').classList.toggle('bersih', mode === 'live' && k.fase === 'soal' && Date.now() > tampilSampai && !document.querySelector('dialog[open]')), 250);
$('latihan').onchange = e => { e.stopPropagation(); pakaiMode(e.target.checked ? 'latihan' : 'live'); isiAtur(); };
$('pakaiUkuran').onclick = () => { k.atur.delay = k.perkiraanDelay() ?? k.atur.delay; isiAtur(); simpan(); };
cariServer();

// ---------- tombol
const layarPenuh = () => { if (!globalThis.HP && !document.fullscreenElement) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {}); };
// Di HP, ketukan mana pun mengembalikan layar penuh, misalnya setelah pindah ke TikTok lalu kembali.
document.addEventListener('click', e => { if (matchMedia('(pointer: coarse)').matches && !e.target.closest('#pasang')) layarPenuh(); });
let undangan = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); undangan = e; $('pasang').hidden = false; });
addEventListener('appinstalled', () => { undangan = null; $('pasang').hidden = true; });
$('pasang').onclick = async () => { const u = undangan; undangan = null; $('pasang').hidden = true; await u?.prompt(); };
async function jagaLayar() { try { wake = await navigator.wakeLock.request('screen'); } catch {} }
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (wake) jagaLayar(); if (suara.c) suara.siapkan(); });
// Panggilan telepon bisa menghentikan suara. Ketukan berikutnya menyalakannya lagi.
document.addEventListener('pointerdown', () => { if (suara.c) suara.siapkan(); });
$('utama').onclick = () => {
  suara.siapkan(); aturSuara();
  if (mode === 'live' && k.fase !== 'soal' && status !== 'tersambung') {
    if (sambungan?.hidup) return sambungan.berhenti();
    sambungan = new TikTok.Sambungan({ kode, terima: masuk, lapor: laporan }); return sambungan.mulai();
  }
  if (['siap', 'jeda', 'selesai'].includes(k.fase)) {
    if (k.fase === 'selesai') k.reset();
    k.mulai(); bunyiSoal(); jagaLayar();
    layarPenuh();
  } else k.jeda();
  gambar(); simpan();
};
$('lewati').onclick = () => { k.lewati(); bunyiSoal(); gambar(); };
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
  const p = k.perkiraanDelay(); $('ukuran').hidden = p === null || p === k.atur.delay; $('ukuran').firstChild.textContent = `Terukur dari jawaban penonton: sekitar ${String(p).replace('.', ',')} detik`;
  $('latihan').checked = mode === 'latihan'; $('suara').checked = opsi.suara; $('ucapan').checked = opsi.ucapan; $('musik').value = opsi.musik; $('jalur').value = opsi.jalur; $('barisJalur').hidden = !globalThis.HP; $('versiAndroid').hidden = !!globalThis.HP || !/Android/.test(navigator.userAgent); $('delay').value = k.atur.delay; $('jumlah').value = opsi.jumlah; $('ulang').textContent = 'Reset skor'; $('akhiri').textContent = 'Akhiri live'; $('hapusRekor').textContent = 'Hapus rekor';
}
$('buka').onclick = () => { isiAtur(); $('atur').showModal(); };
$('atur').onchange = e => {
  const t = e.target;
  if (t.name === 'tingkat') k.atur.tingkat = t.value;
  if (t.id === 'pakaiFollow' || t.id === 'pakaiGift') { k.atur[t.id] = t.checked; gambar(); }
  if (t.id === 'suara') { opsi.suara = t.checked; aturSuara(); }
  if (t.id === 'ucapan') { opsi.ucapan = t.checked; aturSuara(); }
  if (t.id === 'jalur') { opsi.jalur = t.value; aturSuara(); }
  if (t.id === 'musik') { opsi.musik = t.value; aturSuara(); }
  if (t.id === 'delay') { const n = Math.min(15, Math.max(0, parseFloat(t.value))); k.atur.delay = Number.isFinite(n) ? n : 3; t.value = k.atur.delay; }
  if (t.id === 'jumlah') { opsi.jumlah = +t.value; sim = new Simulasi(opsi.jumlah); antre = []; }
  simpan();
};
const duaKali = (id, yakin, lakukan) => $(id).onclick = e => {
  if (e.target.textContent !== yakin) { e.target.textContent = yakin; return; }
  lakukan(); antre = []; gambar(); simpan(); $('atur').close();
};
// Di latihan, daftar follow ikut dihapus. Saat live daftar itu tetap disimpan supaya bonusnya hanya sekali.
duaKali('ulang', 'Yakin hapus?', () => { k.reset(); pertama = null; if (mode === 'latihan') k.sudahFollow.clear(); });
duaKali('akhiri', 'Yakin akhiri?', () => { k.akhiri(); suara.main('akhir'); });

duaKali('hapusRekor', 'Yakin hapus rekor?', () => k.hapusRekor());

function pilih(id) { dipilih = k.pemain.get(id); if (!dipilih) return; $('namaOrang').textContent = dipilih.nama; $('orang').showModal(); }
$('orang').onclick = e => {
  const a = e.target.dataset.aksi; if (!a || !dipilih) return;
  if (a === 'sembunyi') { dipilih.sembunyi = true; if (k.rekorLama?.id === dipilih.id) k.hapusRekor(); $('orang').close(); } else k.tambah(dipilih, +a);
  papan(); simpan();
};
gambar();
globalThis.__kuis = k;
}
