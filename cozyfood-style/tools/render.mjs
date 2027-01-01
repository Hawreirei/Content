// Render a cozyfood film (a folder with film.js) with headless Chromium (Playwright) + ffmpeg. Silent video; tools/mix.py adds sound.
//   node render.mjs <film dir> --at 0,3.4,6 [--sheet name] [--w 480] [--cols 6]     stills → out/at_<t>.jpg + out/<name>.jpg
//   node render.mjs <film dir> [--fps 30] [--from 0] [--to DUR] [--clean]           frames → out/frames/, then out/video.mp4
//   common: --ss 1.5 (render scale) · --jobs 3 · --film <name of another .js in the folder>
// 'cozyfood' in a film's imports is ../lib of this file. Every run also writes out/lembar.json: shot times + sounds, read by mix.py and cek.py.
// Finished frames are kept, so an interrupted render resumes; --clean starts over.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url'; import os from 'node:os';
const { chromium } = (() => { for (const b of [import.meta.url, '/opt/node22/lib/node_modules/', path.join(os.homedir(), '.cozyfood/node_modules/')]) try { return createRequire(b)('playwright'); } catch {} throw new Error('playwright not found'); })();
const LIB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../lib'), argv = process.argv.slice(2), dir = path.resolve(argv[0] || '.'), opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg' };
if (!fs.existsSync(path.join(dir, opt('film', 'film') + '.js'))) { console.error(`tidak ada ${opt('film', 'film')}.js di ${dir}`); process.exit(1); }
const server = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), [root, rel] = u.startsWith('/cozyfood/') ? [LIB, u.slice(9)] : u === '/index.html' ? [LIB, u] : [dir, u], p = path.join(root, rel); if (!p.startsWith(root + path.sep) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/index.html?ss=${opt('ss', '1.5')}&film=${opt('film', 'film')}`;
const out = path.join(dir, 'out'), fdir = path.join(out, 'frames'); fs.mkdirSync(fdir, { recursive: true });
const jobs = Number(opt('jobs', 3)), fps = Number(opt('fps', 30));
let work, DUR; const t00 = Date.now(), CHROME = process.env.CHROMIUM || (f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim() : '')(path.join(os.homedir(), '.cozyfood/chromium'));
async function open() {
  const b = await chromium.launch({ ...(CHROME ? { executablePath: CHROME } : {}), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  let bad; const dead = new Promise((_, no) => bad = no); dead.catch(() => {}); p.on('pageerror', e => { console.error('page error:', e.stack || e.message); bad(e); }); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning' && /shader|program|THREE/i.test(m.text())) console.error('console:', m.text().slice(0, 1500)); });
  await p.goto(url); await Promise.race([dead, p.waitForFunction(() => window.__ready === true, null, { timeout: 60000 })]); DUR = await p.evaluate(() => window.DURATION); return [b, p];
}
const grab = (p, t) => p.evaluate(t => { window.renderAt(t); return document.getElementById('gl').toDataURL('image/jpeg', .97); }, t);
process.on('unhandledRejection', e => { console.error(String(e).slice(0, 600)); process.exit(1); });
const first = await open().catch(e => { console.error('page failed to start'); process.exit(1); });
const lembar = await first[1].evaluate(() => window.LEMBAR || null); if (lembar && !opt('film')) fs.writeFileSync(path.join(out, 'lembar.json'), JSON.stringify(lembar, null, 1));
if (argv.includes('--lembar')) { await first[0].close(); server.close(); console.log(path.join(out, 'lembar.json')); process.exit(0); }
// fingerprint of the code that made the kept frames: a resumed render that mixes old and new code is announced, not hidden
const js = d => fs.readdirSync(d).filter(f => f.endsWith('.js')).sort().map(f => fs.readFileSync(path.join(d, f))), sidik = createHash('sha1').update(Buffer.concat([...js(LIB), ...js(dir)])).digest('hex').slice(0, 12), sf = path.join(out, 'sidik.txt');
if (!opt('at') && !argv.includes('--clean') && fs.existsSync(sf) && fs.readdirSync(fdir).length && fs.readFileSync(sf, 'utf8') !== sidik) console.warn('PERHATIAN: kode berubah sejak frame lama dibuat. Hapus frame adegan yang berubah dari out/frames, atau ulangi dengan --clean.');
if (!opt('at')) fs.writeFileSync(sf, sidik);
if (opt('at')) work = opt('at').split(',').map(Number).map(t => [t, path.join(out, `at_${t.toFixed(2)}.jpg`)]);
else { const a = Math.round(Number(opt('from', 0)) * fps), z = Math.round(Number(opt('to', DUR)) * fps); if (argv.includes('--clean')) { fs.rmSync(fdir, { recursive: true, force: true }); fs.mkdirSync(fdir); }
  work = []; for (let i = a; i < z; i++) { const f = path.join(fdir, String(i).padStart(5, '0') + '.jpg'); if (!fs.existsSync(f)) work.push([i / fps, f]); } }
const all = work.slice(), total = work.length; let done = 0; const N = Math.min(jobs, Math.max(1, total)), pages = [first, ...await Promise.all([...Array(N - 1)].map(open))], step = Math.ceil(total / N);
await Promise.all(pages.map(async ([b, p], j) => { for (const [t, f] of all.slice(j * step, (j + 1) * step)) { const s = await grab(p, t); fs.writeFileSync(f + '.tmp', Buffer.from(s.split(',')[1], 'base64')); fs.renameSync(f + '.tmp', f); if (++done % 30 === 0) console.log(`${done}/${total}  ${((Date.now() - t00) / 1000 / done).toFixed(2)} s/frame`); } await b.close(); }));
server.close();
if (opt('at')) { const n = all.length, c = Math.min(Number(opt('cols', 6)), n); execFileSync('ffmpeg', ['-v', 'error', '-y', ...all.flatMap(w => ['-i', w[1]]), '-filter_complex', all.map((_, i) => `[${i}]scale=${opt('w', 480)}:-1[s${i}]`).join(';') + ';' + all.map((_, i) => `[s${i}]`).join('') + (n > 1 ? `xstack=inputs=${n}:fill=black:layout=${all.map((_, i) => `${Array(i % c).fill('w0').join('+') || 0}_${Array(Math.floor(i / c)).fill('h0').join('+') || 0}`).join('|')}` : 'null'), '-frames:v', '1', '-q:v', '3', path.join(out, opt('sheet', 'sheet') + '.jpg')]); }
else if (!argv.includes('--no-encode')) execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', path.join(fdir, '%05d.jpg'), '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', path.join(out, 'video.mp4')]);
console.log('done', total, ((Date.now() - t00) / 1000).toFixed(1) + ' s');
