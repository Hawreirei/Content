// node render.mjs --at 0,1.2,4.5 [--sheet out/x.jpg]   |   node render.mjs [--out out/video.mp4] [--workers 4] [--frames 132-719: render ulang sebagian]   |   node render.mjs --cover
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = (() => { for (const b of [import.meta.url, '/opt/node22/lib/node_modules/']) try { return createRequire(b)('playwright'); } catch {} return createRequire(import.meta.url)('playwright'); })();
const dir = path.dirname(fileURLToPath(import.meta.url)), av = process.argv.slice(2), opt = (k, d) => { const i = av.indexOf('--' + k); return i < 0 ? d : av[i + 1]; };
const M = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const p = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(dir) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': M[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const out = path.join(dir, 'out'); fs.mkdirSync(out, { recursive: true });
const br = await chromium.launch();
const open = async () => { const p = await br.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.error('page error:', e.message)); await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await p.waitForFunction(() => window.__ready, null, { timeout: 30000 }); return p; };
const grab = async (p, t, file) => fs.writeFileSync(file, Buffer.from(await p.evaluate(t => { t === 'cover' ? renderCover() : renderAt(t); return document.getElementById('c').toDataURL('image/jpeg', .95).split(',')[1]; }, t), 'base64'));
const run = async (jobs, n) => { let i = 0; await Promise.all(Array.from({ length: Math.min(n, jobs.length) }, async () => { const p = await open(); while (i < jobs.length) await grab(p, ...jobs[i++]); })); };
if (av.includes('--cover')) { await run([['cover', path.join(out, 'cover.jpg')]], 1); }
else if (opt('at')) {
  const ts = opt('at').split(',').map(Number), fs_ = ts.map(t => path.join(out, `at_${t.toFixed(3)}.jpg`)); await run(ts.map((t, i) => [t, fs_[i]]), 4);
  const cols = Number(opt('cols', 6)), rows = Math.ceil(ts.length / cols);
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...fs_.flatMap(f => ['-i', f]), '-filter_complex', fs_.map((_, i) => `[${i}]scale=${opt('w', 300)}:-1,drawtext=text='${ts[i].toFixed(2)}':x=6:y=6:fontsize=20:fontcolor=white:box=1:boxcolor=black@.6[s${i}]`).join(';') + ';' + fs_.map((_, i) => `[s${i}]`).join('') + `concat=n=${ts.length}:v=1:a=0,tile=${cols}x${rows}`, '-frames:v', '1', path.resolve(dir, opt('sheet', 'out/sheet.jpg'))]);
} else {
  const N = 24 * Number(fs.readFileSync(path.join(dir, 'film.js'), 'utf8').match(/DUR = (\d+)/)[1]), [fa, fb] = opt('frames', `0-${N - 1}`).split('-').map(Number), fd = path.join(out, 'frames'); if (!opt('frames')) fs.rmSync(fd, { recursive: true, force: true }); fs.mkdirSync(fd, { recursive: true }); await run(Array.from({ length: fb - fa + 1 }, (_, i) => i + fa).map(f => [f / 24, path.join(fd, String(f).padStart(4, '0') + '.jpg')]), Number(opt('workers', 4)));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '24', '-i', path.join(fd, '%04d.jpg'), '-c:v', 'libx264', '-preset', 'medium', '-crf', '24', '-maxrate', '14M', '-bufsize', '28M', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.resolve(dir, opt('out', 'out/video.mp4'))]);
}
await br.close(); srv.close();
