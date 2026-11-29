// Render Three.js frames headlessly: node threejs/render.cjs [from] [to]
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const from = +(process.argv[2] ?? 0), to = +(process.argv[3] ?? 420);
  const out = path.join(__dirname, '..', 'out', 'threejs');
  fs.mkdirSync(out, {recursive: true});
  const b = await chromium.launch({args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  const p = await b.newPage({viewport: {width: 1080, height: 420}});
  p.on('pageerror', e => console.log('PE', e.message));
  p.on('console', m => m.type() === 'error' && console.log('C', m.text()));
  await p.goto('http://localhost:8123/threejs/index.html');
  await p.waitForFunction('window.ready === true', null, {timeout: 60000});
  for (let f = from; f < to; f++) {
    const url = await p.evaluate(f => window.renderFrame(f), f);
    fs.writeFileSync(path.join(out, `f_${String(f).padStart(4, '0')}.png`), Buffer.from(url.split(',')[1], 'base64'));
    if (f % 60 === 0) console.log('three frame', f);
  }
  await b.close();
})();
