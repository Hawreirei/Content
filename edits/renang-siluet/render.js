// node render.js <folder kerja> foto 0 60 ...        -> kerja/foto/NNNN.jpg
// node render.js <folder kerja> video <bagian> <jumlah> -> kerja/bagianN.mkv
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), { spawn } = require("child_process");
const [W, mode, ...a] = process.argv.slice(2), jenis = { ".html": "text/html", ".js": "text/javascript", ".ttf": "font/ttf", ".jpg": "image/jpeg" };
const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split("?")[0]), akar = u.startsWith("/kerja/") ? path.resolve(W) : __dirname, f = path.join(akar, path.normalize(u.startsWith("/kerja/") ? u.slice(7) : u)); if (!f.startsWith(akar) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { "content-type": jenis[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(s); });
srv.listen(0, "127.0.0.1", async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), p = await b.newPage({ viewport: { width: 540, height: 960 } });
  p.on("pageerror", e => { console.error("ERR", e.message); process.exitCode = 1; }); await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await p.evaluate(() => siap());
  const ambil = async n => Buffer.from(await p.evaluate(async n => { await bingkai(n); return document.getElementById("hasil").toDataURL("image/jpeg", .97).slice(23); }, n), "base64");
  if (mode === "foto") { fs.mkdirSync(W + "/foto", { recursive: true }); for (const n of a) { const t = Date.now(); fs.writeFileSync(`${W}/foto/${n.padStart(4, "0")}.jpg`, await ambil(+n)); console.log(n, Date.now() - t, "ms"); } }
  else {
    const [i, k] = a.map(Number), N = await p.evaluate(() => FPS * DUR), ff = spawn("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-r", "30", "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-qp", "10", "-preset", "veryfast", "-threads", "1", `${W}/bagian${i}.mkv`], { stdio: ["pipe", "inherit", "inherit"] });
    for (let n = Math.floor(N * i / k); n < Math.floor(N * (i + 1) / k); n++) if (!ff.stdin.write(await ambil(n))) await new Promise(r => ff.stdin.once("drain", r));
    ff.stdin.end(); await new Promise(r => ff.on("close", r));
  }
  await b.close(); srv.close();
});
