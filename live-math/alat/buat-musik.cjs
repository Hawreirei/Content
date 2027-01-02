// node alat/buat-musik.cjs  -> app/musik.ogg, dan suara untuk aplikasi Android di android/assets/suara (butuh Playwright dan ffmpeg)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), app = path.join(__dirname, '../app'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'musik-'));
  await p.goto('file://' + app + '/index.html'); await p.addScriptTag({ path: path.join(__dirname, 'lagu.js') });
  const z = await p.evaluate(async () => { const u = new Uint8Array((await buatLagu()).getChannelData(0).buffer); let z = ''; for (let i = 0; i < u.length; i += 32768) z += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(z); });
  // Efek suara untuk Android: PCM 16 bit, mono, 32 kHz, ekor yang hening dipotong.
  const efek = await p.evaluate(async () => {
    const out = {}, R = 32000;
    for (const nama in Suara.EFEK) for (let n = Suara.VARIAN[nama] === 3 ? 1 : 0; n <= (Suara.VARIAN[nama] || 0); n++) {
      const c = new OfflineAudioContext(1, R * 5, R); Suara.EFEK[nama](c, c.destination, .005, n);
      const d = (await c.startRendering()).getChannelData(0); let z = d.length; while (z && Math.abs(d[z - 1]) < .0015) z--;
      out[nama + (Suara.VARIAN[nama] ? n : '')] = Array.from(d.subarray(0, z), x => Math.round(Math.max(-1, Math.min(1, x)) * 32767));
    }
    return out;
  });
  await b.close();
  const and = path.join(__dirname, '../android/assets/suara'); fs.mkdirSync(and, { recursive: true });
  for (const [n, d] of Object.entries(efek)) fs.writeFileSync(path.join(and, n + '.pcm'), Buffer.from(Int16Array.from(d).buffer));
  const satu = Buffer.from(z, 'base64'), pcm = path.join(tmp, 'a.pcm'); fs.writeFileSync(pcm, Buffer.concat([satu, satu, satu]));
  const RATA = 'acompressor=threshold=-22dB:ratio=3:attack=5:release=120:makeup=10dB,alimiter=limit=0.7:attack=3:release=60:level=false';
  // Diratakan di atas tiga putaran lalu diambil bagian tengahnya, supaya ujung dan awal lagu tetap menyambung.
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', '48000', '-ac', '1', '-i', pcm, '-af', RATA + ',atrim=47.5:96.5,asetpts=N/SR/TB', '-c:a', 'libopus', '-b:a', '64k', path.join(app, 'musik.ogg')]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', '48000', '-ac', '1', '-i', pcm, '-af', RATA + ',atrim=48:96,asetpts=N/SR/TB,aresample=32000', '-f', 's16le', path.join(and, 'musik.pcm')]);
  fs.rmSync(tmp, { recursive: true }); console.log('app/musik.ogg', fs.statSync(path.join(app, 'musik.ogg')).size);
})();
