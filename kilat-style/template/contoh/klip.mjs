// Render klip contoh: node klip.mjs <proyek> [--still]   -> <proyek>/klip/*.mp4 dan masks/pohon.png
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { spawn } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = (() => { for (const b of [import.meta.url, '/opt/node22/lib/node_modules/', path.join(os.homedir(), '.toon3d/node_modules/')]) try { return createRequire(b)('playwright'); } catch {} throw new Error('playwright belum ada: jalankan toon3d-style/tools/setup.sh'); })();
const dir = path.resolve(process.argv[2]), still = process.argv.includes('--still'), FPS = 24, DUR = { senja: 4.8, jalan: 1.6, malam: 2.6, kafe: 2.2, merah: 4.6, danau: 3.8 };
fs.mkdirSync(path.join(dir, 'klip'), { recursive: true }); fs.mkdirSync(path.join(dir, 'masks'), { recursive: true });
const url = pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), 'klip.html')).href;
const satu = async n => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto(url); const f = t => p.evaluate(([n, t]) => gambar(n, t), [n, t]).then(s => Buffer.from(s, 'base64'));
  if (n === 'kafe') fs.writeFileSync(path.join(dir, 'masks/pohon.png'), Buffer.from(await p.evaluate(() => gambar('kafe', 0, true)), 'base64'));
  if (still) fs.writeFileSync(path.join(dir, 'klip', n + '.jpg'), await f(1));
  else { const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-crf', '12', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', path.join(dir, 'klip', n + '.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] }); for (let i = 0; i < DUR[n] * FPS; i++) if (!ff.stdin.write(await f(i / FPS))) await new Promise(r => ff.stdin.once('drain', r)); ff.stdin.end(); await new Promise(r => ff.on('close', r)); }
  await b.close();
};
const antre = Object.keys(DUR).sort((a, c) => DUR[c] - DUR[a]); await Promise.all(Array.from({ length: Math.min(4, os.cpus().length) }, async () => { while (antre.length) await satu(antre.shift()); }));
