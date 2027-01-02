// node render.mjs <folder edit> --at 0,45,90          still (nomor frame) → kerja/at.jpg (lembar) + kerja/at_<n>.jpg
// node render.mjs <folder edit> [--n 4] [--out x.mp4]  film bisu + kerja/edl.json (dipakai mix.py)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn, execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(process.env.PW || '/opt/node22/lib/node_modules/')('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), dir = path.resolve(process.argv[2]), K = path.join(dir, 'kerja'), opt = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(root) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/${path.relative(root, dir)}/index.html`;
async function buka() { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => { console.error('GALAT', e.message); process.exitCode = 1; }); await p.goto(url); await p.waitForFunction(() => window.__siap, null, { timeout: 60000 }); return [b, p]; }
const ambil = async (p, F) => Buffer.from((await p.evaluate(F => window.frame(F), F)).split(',')[1], 'base64');
const [b0, p0] = await buka(); const info = await p0.evaluate(() => window.info()); fs.writeFileSync(path.join(K, 'edl.json'), JSON.stringify(info, null, 1)); console.log(info.total, 'frame', (info.total / info.fps).toFixed(2), 'dtk', info.shots.length, 'shot');
if (opt('at')) {
  const fs_ = opt('at').split(',').map(Number), out = []; for (const F of fs_) { const f = path.join(K, `at_${String(F).padStart(4, '0')}.jpg`); fs.writeFileSync(f, await ambil(p0, F)); out.push(f); }
  const c = Math.min(+opt('kol', 6), out.length); execFileSync('ffmpeg', ['-v', 'error', '-y', ...out.flatMap(f => ['-i', f]), '-filter_complex', out.map((_, i) => `[${i}]scale=360:-1[a${i}]`).join(';') + ';' + out.map((_, i) => `[a${i}]`).join('') + (out.length > 1 ? `xstack=inputs=${out.length}:fill=black:layout=${out.map((_, i) => `${i % c * 360}_${Math.floor(i / c) * 640}`).join('|')}` : 'copy'), '-frames:v', '1', path.join(K, 'at.jpg')]);
  await b0.close();
} else {
  const n = +opt('n', 4), T0 = Date.now(), parts = [];
  await Promise.all([...Array(n).keys()].map(async i => {
    const [b, p] = i ? await buka() : [b0, p0], a = Math.round(info.total * i / n), z = Math.round(info.total * (i + 1) / n), f = path.join(K, `bagian${i}.mp4`); parts[i] = f;
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(info.fps), '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-threads', '1', f], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let F = a; F < z; F++) { if (!ff.stdin.write(await ambil(p, F))) await new Promise(r => ff.stdin.once('drain', r)); if (!i && F % 30 == 0) console.log(F, ((Date.now() - T0) / (F - a + 1) / 1000).toFixed(2), 'dtk/frame'); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
  }));
  fs.writeFileSync(path.join(K, 'daftar.txt'), parts.map(f => `file '${f}'`).join('\n')); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(K, 'daftar.txt'), '-c', 'copy', path.resolve(opt('out', path.join(K, 'bisu.mp4')))]);
  console.log('selesai', ((Date.now() - T0) / 1000).toFixed(0), 'dtk');
}
srv.close();
