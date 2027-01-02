// Render draf tanpa pustaka luar: node render_draf.mjs <folder film rakitan> <folder keluaran> [--cek]
// Folder rakitan = template/ + berkas film ini + mathtext.js dari films/kali-11 + kids-sticker/. Hasil: video.mp4 (tanpa suara) dan events.json.
import { createRequire } from 'module'; import fs from 'fs'; import http from 'http'; import path from 'path'; import { spawn } from 'child_process'; import { execSync } from 'child_process';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire(execSync('npm root -g').toString().trim() + '/x.js')('playwright'); }
const [dir, out] = process.argv.slice(2), cek = process.argv.includes('--cek'), FPS = 24, N = 4;
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); }).listen(0);
const br = await pw.chromium.launch(), url = `http://localhost:${srv.address().port}/index.html`;
const buka = async () => { const p = await br.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => { console.log('ERR', e.message); process.exitCode = 1; }); await p.goto(url); await p.waitForFunction('window.READY===true', null, { timeout: 60000 }); return p; };
const p0 = await buka(); fs.mkdirSync(out, { recursive: true });
const info = await p0.evaluate(() => ({ dur: DUR, ev: EV, T: TIMES, caps: SUBS })); fs.writeFileSync(path.join(out, 'events.json'), JSON.stringify(info));
if (cek) {   // teks terpotong tepi, tertutup kotak caption, atau saling menindih saat kamera diam
  const r = await p0.evaluate(() => { const seen = {}; for (let t = 0; t < DUR; t += .2) { if (__MOVING(t)) continue; const X = TEXTS(t), cap = X.find(x => x.id.startsWith('cap')); for (const a of X) { if (a.id === 'wm') continue; let m = null;
    if (a.x0 < 8 || a.x1 > 1072 || a.y0 < 150) m = 'tepi'; else if (cap && a !== cap && a.y1 > cap.y0 + 4 && a.x1 > cap.x0 && a.x0 < cap.x1) m = 'caption';
    else for (const b of X) if (a.id < b.id && !b.id.startsWith('cap') && b.id !== 'wm') { const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); if (w > 10 && h > 14) m = 'tindih ' + b.id; }
    if (m) { const k = a.id + ' | ' + m; (seen[k] ||= [t, t])[1] = t; } } } return seen; }); console.log(JSON.stringify(r, null, 1)); await br.close(); srv.close(); process.exit(); }
const F = Math.round(info.dur * FPS), per = Math.ceil(F / N);
const kerja = async (p, k) => { const a = k * per, b = Math.min(F, a + per), ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', String(FPS), path.join(out, `b${k}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = a; i < b; i++) { const d = await p.evaluate(t => { render(t); return document.getElementById('c').toDataURL('image/jpeg', .94); }, i / FPS); if (!ff.stdin.write(Buffer.from(d.slice(23), 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); };
const pages = [p0, ...await Promise.all(Array.from({ length: N - 1 }, buka))]; await Promise.all(pages.map(kerja));
fs.writeFileSync(path.join(out, 'daftar.txt'), Array.from({ length: N }, (_, k) => `file 'b${k}.mp4'`).join('\n'));
await new Promise(r => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(out, 'daftar.txt'), '-c', 'copy', path.join(out, 'video.mp4')], { stdio: 'inherit' }).on('close', r));
console.log(F, 'frame,', info.dur, 'detik'); await br.close(); srv.close();
