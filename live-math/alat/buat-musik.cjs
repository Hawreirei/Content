// node alat/buat-musik.cjs  -> app/musik.ogg (butuh Playwright dan ffmpeg)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), app = path.join(__dirname, '../app'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'musik-'));
  await p.goto('file://' + app + '/index.html'); await p.addScriptTag({ path: path.join(__dirname, 'lagu.js') });
  const z = await p.evaluate(async () => { const u = new Uint8Array((await buatLagu()).getChannelData(0).buffer); let z = ''; for (let i = 0; i < u.length; i += 32768) z += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(z); });
  await b.close();
  const satu = Buffer.from(z, 'base64'), pcm = path.join(tmp, 'a.pcm'); fs.writeFileSync(pcm, Buffer.concat([satu, satu, satu]));
  // Diratakan di atas tiga putaran lalu diambil bagian tengahnya, supaya ujung dan awal lagu tetap menyambung.
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', '48000', '-ac', '1', '-i', pcm, '-af', 'acompressor=threshold=-22dB:ratio=3:attack=5:release=120:makeup=10dB,alimiter=limit=0.7:attack=3:release=60:level=false,atrim=47.5:96.5,asetpts=N/SR/TB', '-c:a', 'libopus', '-b:a', '64k', path.join(app, 'musik.ogg')]);
  fs.rmSync(tmp, { recursive: true }); console.log('app/musik.ogg', fs.statSync(path.join(app, 'musik.ogg')).size);
})();
