import os,asyncio,sys,base64,subprocess,shoot
os.chdir(os.path.dirname(os.path.abspath(__file__)))
async def main():
    shoot.serve()
    async with shoot.async_playwright() as p:
        b,pg=await shoot.page(p,'scene.html',720,1280)
        async def jpg(t): 
            d=await pg.evaluate(f"(frame({t}),document.getElementById('out').toDataURL('image/jpeg',.93))"); return base64.b64decode(d.split(',')[1])
        if len(sys.argv)>1:
            for i,t in enumerate(sys.argv[1:]): open(f's{i}.jpg','wb').write(await jpg(float(t)))
        else:
            ff=subprocess.Popen('ffmpeg -v error -y -f image2pipe -framerate 24 -i - -c:v libx264 -crf 19 -pix_fmt yuv420p -movflags +faststart tes-pizza.mp4'.split(),stdin=subprocess.PIPE)
            for f in range(288): ff.stdin.write(await jpg(f/24))
            ff.stdin.close(); ff.wait()
        await b.close()
asyncio.run(main())
