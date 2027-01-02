// node render.mjs --at 0,1.2,4.5 [--sheet out/x.jpg]   |   node render.mjs [--out out/video.mp4] [--workers 4] [--frames 132-719: render ulang sebagian]   |   node render.mjs --cover   |   node render.mjs --baca [--teks 3.5]: cek lama teks terbaca (dan daftar teks di detik itu)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = (() => { for (const b of [import.meta.url, '/opt/node22/lib/node_modules/']) try { return createRequire(b)('playwright'); } catch {} return createRequire(import.meta.url)('playwright'); })();
const dir = path.dirname(fileURLToPath(import.meta.url)), av = process.argv.slice(2), opt = (k, d) => { const i = av.indexOf('--' + k); return i < 0 ? d : av[i + 1]; };
const root = path.resolve(dir, '../..'), page_ = '/' + path.relative(root, dir).split(path.sep).join('/') + '/index.html';
const M = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(root) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': M[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const out = path.join(dir, 'out'); fs.mkdirSync(out, { recursive: true });
const br = await chromium.launch();
const open = async () => { const p = await br.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.error('page error:', e.message)); await p.goto(`http://127.0.0.1:${srv.address().port}${page_}`); await p.waitForFunction(() => window.__ready, null, { timeout: 30000 }); return p; };
const grab = async (p, t, file) => fs.writeFileSync(file, Buffer.from(await p.evaluate(t => { t === 'cover' ? renderCover() : renderAt(t); return document.getElementById('c').toDataURL('image/jpeg', .95).split(',')[1]; }, t), 'base64'));
const run = async (jobs, n) => { let i = 0; await Promise.all(Array.from({ length: Math.min(n, jobs.length) }, async () => { const p = await open(); while (i < jobs.length) await grab(p, ...jobs[i++]); })); };
if (av.includes('--baca')) { // berapa lama tiap teks terbaca penuh; patokan: 15 huruf per detik sejak kata pertama, dan utuh minimal 0,8 dtk
  const p = await open(), { G, D, log } = await p.evaluate(() => ({ G: window.BACA, D: DURATION, log: Array.from({ length: Math.round(DURATION * 24) }, (_, f) => layoutAt(f / 24).filter(q => q.a >= .6 && q.x > -12 && q.x + q.w < 1092 && q.y > 0 && q.y < 1920).map(q => q.s)) }));   // FILM.baca: [['kata|kata', dari, sampai], ...]
  if (opt('teks')) { log[Math.round(24 * Number(opt('teks')))].forEach(s => console.log(JSON.stringify(s))); }
  for (const [s, a, b = D] of G) { const w = s.split('|'), F = []; for (let f = Math.ceil(a * 24 - 1e-6); f < b * 24; f++) F.push([f / 24, w.filter(q => log[f]?.includes(q)).length]);
    const one = F.filter(q => q[1] > 0), all = F.filter(q => q[1] === w.length), n = s.replaceAll('|', ' ').length, span = one.length / 24, full = all.length / 24, need = n / 15;
    console.log(`${full < .8 || span < need ? 'CEPAT ' : 'ok    '} ${(one[0]?.[0] ?? 0).toFixed(2).padStart(5)}  utuh ${full.toFixed(2)}  sejak kata pertama ${span.toFixed(2)} / perlu ${Math.max(.8, need).toFixed(2)}  ${s.replaceAll('|', ' ')}`); }
} else if (av.includes('--cover')) { await run([['cover', path.join(out, 'cover.jpg')]], 1); }
else if (opt('at')) {
  const ts = opt('at').split(',').map(Number), fs_ = ts.map(t => path.join(out, `at_${t.toFixed(3)}.jpg`)); await run(ts.map((t, i) => [t, fs_[i]]), 4);
  const cols = Number(opt('cols', 6)), rows = Math.ceil(ts.length / cols);
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...fs_.flatMap(f => ['-i', f]), '-filter_complex', fs_.map((_, i) => `[${i}]scale=${opt('w', 300)}:-1,drawtext=text='${ts[i].toFixed(2)}':x=6:y=6:fontsize=20:fontcolor=white:box=1:boxcolor=black@.6[s${i}]`).join(';') + ';' + fs_.map((_, i) => `[s${i}]`).join('') + `concat=n=${ts.length}:v=1:a=0,tile=${cols}x${rows}`, '-frames:v', '1', path.resolve(dir, opt('sheet', 'out/sheet.jpg'))]);
} else {
  const N = Math.round(24 * Number(fs.readFileSync(path.join(dir, 'film.js'), 'utf8').match(/DUR = ([\d.]+)/)[1])), [fa, fb] = opt('frames', `0-${N - 1}`).split('-').map(Number), fd = path.join(out, 'frames'); if (!opt('frames')) fs.rmSync(fd, { recursive: true, force: true }); fs.mkdirSync(fd, { recursive: true }); await run(Array.from({ length: fb - fa + 1 }, (_, i) => i + fa).map(f => [f / 24, path.join(fd, String(f).padStart(4, '0') + '.jpg')]), Number(opt('workers', 4)));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '24', '-i', path.join(fd, '%04d.jpg'), '-c:v', 'libx264', '-preset', 'medium', '-crf', '24', '-maxrate', '14M', '-bufsize', '28M', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.resolve(dir, opt('out', 'out/video.mp4'))]);
}
await br.close(); srv.close();
