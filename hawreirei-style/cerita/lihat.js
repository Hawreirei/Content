// node lihat.js <dir> <out.png> t1 t2 ... : contact sheet
const {chromium}=require('playwright');const fs=require('fs'),http=require('http'),path=require('path');
const dir=process.argv[2];const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.woff2':'font/woff2','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(dir,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(0);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,400)));
await p.goto('http://localhost:'+srv.address().port+'/index.html');await p.waitForFunction('window.READY===true',null,{timeout:15000});
if(process.argv[3]==='waktu'){console.log(JSON.stringify(await p.evaluate(()=>({DUR,T:TIMES,CAPS})),null,0));await b.close();srv.close();return}
const ts=process.argv.slice(4).map(Number),cols=Math.min(ts.length,5),w=360,h=640;
const url=await p.evaluate(async([ts,cols,w,h])=>{const c=document.createElement('canvas');c.width=cols*w;c.height=Math.ceil(ts.length/cols)*h;const g=c.getContext('2d');ts.forEach((t,i)=>{render(t);g.drawImage(document.getElementById('c'),(i%cols)*w,Math.floor(i/cols)*h,w,h);g.fillStyle='#000';g.fillRect((i%cols)*w,Math.floor(i/cols)*h,64,22);g.fillStyle='#fff';g.font='16px sans-serif';g.fillText(t.toFixed(2),(i%cols)*w+4,Math.floor(i/cols)*h+17)});return c.toDataURL('image/png')},[ts,cols,w,h]);
fs.writeFileSync(process.argv[3],Buffer.from(url.split(',')[1],'base64'));await b.close();srv.close()})();
