import os,asyncio,sys,base64,subprocess,time,threading,http.server,functools
from playwright.async_api import async_playwright
def serve():
    H=functools.partial(http.server.SimpleHTTPRequestHandler,directory=os.path.dirname(os.path.abspath(__file__)))
    class Q(http.server.ThreadingHTTPServer): pass
    H.func.log_message=lambda *a:None
    s=Q(('127.0.0.1',8765),H); threading.Thread(target=s.serve_forever,daemon=True).start()
async def page(p,url,w,h):
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':w,'height':h})
    pg.on('console',lambda m:print('console',m.text) if m.type=='error' else None); pg.on('pageerror',lambda e:print(e))
    await pg.goto('http://127.0.0.1:8765/'+url); await pg.wait_for_function('window.done',timeout=120000); return b,pg
async def main():
    serve()
    async with async_playwright() as p:
        b,pg=await page(p,'sheet.html',1672,941); await pg.screenshot(path='sheet.png'); await b.close()
if __name__=='__main__': asyncio.run(main())
