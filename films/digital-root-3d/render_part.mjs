// Render a toon3d film: frames via headless Chromium (Playwright), encode with ffmpeg.
//   node render.mjs <filmDir> --at 0,3.4,6,9.5            stills → <filmDir>/out/at_<t>.png + sheet.jpg
//   node render.mjs <filmDir> [--fps 24] [--from 0] [--to DUR] [--out out/video.mp4]
// Needs: playwright (Chromium), ffmpeg. Silent video; mux audio with hawreirei-style/STYLE.md §8 (mux.sh).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import os from 'node:os';
// Playwright: next to the film, NODE_PATH, the cloud container's global install, or tools/setup.sh's ~/.toon3d.
const { chromium } = (() => {
  for (const base of [import.meta.url, '/opt/node22/lib/node_modules/', path.join(os.homedir(), '.toon3d/node_modules/')]) {
    try { return createRequire(base)('playwright'); } catch {}
  }
  throw new Error('playwright not found: run sh toon3d-style/tools/setup.sh');
})();

// A browser setup.sh found when Playwright's own download was blocked.
function chromePath() {
  if (process.env.CHROMIUM) return process.env.CHROMIUM;
  const f = path.join(os.homedir(), '.toon3d/chromium');
  return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim() || undefined : undefined;
}

const argv = process.argv.slice(2);
const dir = path.resolve(argv[0] || '.');
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary' };

const server = http.createServer((req, res) => {
  const p = path.join(dir, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(dir) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/index.html`;

const browser = await chromium.launch({ executablePath: chromePath(), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
page.on('pageerror', e => console.error('page error:', e.message));
page.on('console', m => { if (m.type() === 'error') console.error('console:', m.text()); });
await page.goto(url);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
const DUR = await page.evaluate(() => window.DURATION);
const out = path.join(dir, 'out'); fs.mkdirSync(out, { recursive: true });
const stage = page.locator('#stage');
async function shot(t, file) {
  await page.evaluate(t => window.renderAt(t), t);
  await stage.screenshot({ path: file, type: 'png' });
}

if (opt('at')) {
  const ts = opt('at').split(',').map(Number), files = [];
  for (const t of ts) { const f = path.join(out, `at_${t.toFixed(2)}.png`); await shot(t, f); files.push(f); console.log('still', t); }
  const inputs = files.flatMap(f => ['-i', f]);
  const fc = files.map((_, i) => `[${i}]scale=360:-1[s${i}]`).join(';') + ';' + files.map((_, i) => `[s${i}]`).join('') + `hstack=inputs=${files.length}`;
  if (files.length > 1) execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', fc, '-frames:v', '1', path.join(out, 'sheet.jpg')]);
} else {
  const fps = Number(opt('fps', 24)), t0 = Number(opt('from', 0)), t1 = Number(opt('to', DUR));
  const fdir = path.join(out, 'frames'); fs.mkdirSync(fdir, { recursive: true }); const i0 = Math.round(t0 * fps);
  const n = Math.round((t1 - t0) * fps), start = Date.now();
  for (let i = 0; i < n; i++) {
    { const f = path.join(fdir, String(i0 + i).padStart(5, '0') + '.png'); if (!fs.existsSync(f)) await shot((i0 + i) / fps, f); }
    if (i % 24 === 0) console.log(`frame ${i}/${n}  ${((Date.now() - start) / 1000 / (i + 1)).toFixed(2)} s/frame`);
  }
  if (opt('noenc')) { await browser.close(); server.close(); process.exit(0); }
  const file = path.resolve(dir, opt('out', 'out/video.mp4'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', path.join(fdir, '%05d.png'),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file]);
  console.log('Render complete', file);
}
await browser.close(); server.close();
