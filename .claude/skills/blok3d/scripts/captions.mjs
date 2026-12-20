// Check every caption card of a blok3d film in the real page (font, width, stroke) and optionally write the SRT.
//   node captions.mjs <filmDir> [--srt out.srt]
// Reports a card that the browser wraps by itself (a line break the writer did not choose) or that runs past 2 lines.
// Exit code 1 when a card fails, so it can gate a render.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import os from 'node:os';
const { chromium } = (() => { for (const b of [import.meta.url, '/opt/node22/lib/node_modules/', path.join(os.homedir(), '.toon3d/node_modules/')]) { try { return createRequire(b)('playwright'); } catch {} } throw new Error('playwright not found'); })();
const dir = path.resolve(process.argv[2] || '.'), si = process.argv.indexOf('--srt'), srt = si > 0 ? process.argv[si + 1] : null;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json' };
const server = http.createServer((req, res) => { const p = path.join(dir, decodeURIComponent(req.url.split('?')[0])); if (!p.startsWith(dir) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('pageerror', e => console.error('page error:', e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
const res = await page.evaluate(() => {
  const cap = document.getElementById('cap'), lh = parseFloat(getComputedStyle(cap).lineHeight);
  return (window.__CHUNKS || []).map(c => { cap.style.transform = 'none'; cap.innerHTML = c.text.replace(/(\d(?:[\d./]|,\d)*)/g, '<b>$1</b>');
    return { ...c, want: c.text.split('\n').length, got: Math.round(cap.getBoundingClientRect().height / lh) }; });
});
await browser.close(); server.close();
if (!res.length) { console.error('no window.__CHUNKS: set it in scene.js'); process.exit(1); }
let bad = 0;
for (const c of res) {
  if (c.got !== c.want) { bad++; console.log(`WRAP  ${c.t0.toFixed(2)}s  breaks into ${c.got} lines, written as ${c.want}: ${JSON.stringify(c.text)}`); }
  else if (c.got > 2) { bad++; console.log(`LONG  ${c.t0.toFixed(2)}s  ${c.got} lines: ${JSON.stringify(c.text)}`); }
  if (c.t1 - c.t0 < 0.45) console.log(`FAST  ${c.t0.toFixed(2)}s  on screen ${(c.t1 - c.t0).toFixed(2)} s: ${JSON.stringify(c.text)}`);
}
console.log(`${res.length} cards, ${bad} to fix`);
if (srt) {
  const ts = x => { const ms = Math.round(x * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
  fs.writeFileSync(srt, res.map((c, i) => `${i + 1}\n${ts(c.t0)} --> ${ts(c.t1)}\n${c.text}\n`).join('\n'));
  console.log('srt:', srt);
}
process.exit(bad ? 1 : 0);
