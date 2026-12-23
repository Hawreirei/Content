// Check every on-screen caption word of a blok3d film in the real page (font, size, stroke) and optionally write the SRT.
//   node captions.mjs <filmDir> [--srt out.srt]
// The screen shows one word at a time; the SRT gets the whole-phrase cards.
// Reports a word wider than the frame allows (WIDE) or on screen shorter than its 6-frame bounce (FAST).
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
  const cap = document.getElementById('cap');
  const words = (window.__WORDS || []).map(w => { cap.style.transform = 'none'; cap.textContent = w.text; return { ...w, px: Math.round(cap.getBoundingClientRect().width) }; });
  return { words, cards: window.__CHUNKS || [] };
});
await browser.close(); server.close();
if (!res.words.length) { console.error('no window.__WORDS: set it in scene.js (window.__WORDS = WORDS)'); process.exit(1); }
let bad = 0;
for (const w of res.words) {
  if (w.px > 960) { bad++; console.log(`WIDE  ${w.t0.toFixed(2)}s  ${w.px}px > 960: ${JSON.stringify(w.text)} (shorter word, or split it)`); }
  if (w.t1 - w.t0 < 0.2) { bad++; console.log(`FAST  ${w.t0.toFixed(2)}s  on screen ${(w.t1 - w.t0).toFixed(2)} s < 6 frames: ${JSON.stringify(w.text)} (widen its sentence window)`); }
}
const wps = res.words.length / res.cards.reduce((a, c) => a + c.t1 - c.t0, 0);
console.log(`${res.words.length} words in ${res.cards.length} cards, ${wps.toFixed(2)} words/s, ${bad} to fix`);
if (srt) {
  const ts = x => { const ms = Math.round(x * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
  fs.writeFileSync(srt, res.cards.map((c, i) => `${i + 1}\n${ts(c.t0)} --> ${ts(c.t1)}\n${c.text}\n`).join('\n'));
  console.log('srt:', srt);
}
process.exit(bad ? 1 : 0);
