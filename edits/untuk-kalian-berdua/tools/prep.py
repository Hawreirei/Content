# photos/{A,B,C}.png -> kerja/plates.js : latar bersih + tokoh (alpha), 2x, base64. Label ditulis langsung di gambar.
import cv2,numpy as np,onnxruntime as ort,os,base64,sys,io
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); K=f'{R}/kerja'
f=TTFont(f'{R}/assets/fonts/Kalam-700.woff'); f.flavor=None; f.save(f'{K}/kalam.ttf')
font=lambda s: ImageFont.truetype(f'{K}/kalam.ttf',s)
S=ort.InferenceSession(os.path.expanduser('~/.cache/masking-style/isnet-general-use.onnx'))
ADD={'A':[[(570,590),(690,590),(690,800),(600,925),(560,800)]],
     'B':[[(570,941),(575,885),(620,800),(950,800),(1030,800),(1130,770),(1340,755),(1345,800),(1640,835),(1672,840),(1672,941)]],
     'C':[[(690,715),(812,715),(812,941),(690,941)],[(478,490),(505,490),(510,600),(480,600)]]}
CUT={'A':[[(0,300),(200,300),(200,460),(285,560),(330,660),(450,690),(425,870),(425,941),(0,941)],[(1525,400),(1672,400),(1672,941),(1525,941)]],'B':[],'C':[]}
def up(im): 
    b=cv2.resize(im,None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4); g=cv2.GaussianBlur(b,(0,0),1.6); return cv2.addWeighted(b,1.55,g,-.55,0)
def paste(im,tile,quad):
    h,w=tile.shape[:2]; M=cv2.getPerspectiveTransform(np.float32([(0,0),(w,0),(w,h),(0,h)]),np.float32(quad)*2)
    t=cv2.warpPerspective(tile,M,(im.shape[1],im.shape[0]),flags=cv2.INTER_AREA); a=t[...,3:]/255.
    im[...]=(im*(1-a)+t[...,:3]*a).astype(np.uint8)
def paper(lines,w,h,size,bg,ink,lh):
    t=Image.new('RGBA',(w,h),bg); d=ImageDraw.Draw(t)
    for i,l in enumerate(lines): d.text((w/2,h/2+(i-(len(lines)-1)/2)*lh),l,font=font(size),fill=ink,anchor='mm')
    return cv2.cvtColor(np.array(t),cv2.COLOR_RGBA2BGRA)
out=[]
def put(name,im,q=90):
    ok,b=cv2.imencode('.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q]); out.append(f'{name}:"data:image/webp;base64,{base64.b64encode(b).decode()}"'); print(name,len(b)//1024,'KB')
for k in 'ABC':
    im=cv2.imread(f'{R}/photos/{k}.png'); h,w=im.shape[:2]
    x=cv2.resize(cv2.cvtColor(im,cv2.COLOR_BGR2RGB),(1024,1024)).astype(np.float32)/255-.5
    m=S.run(None,{S.get_inputs()[0].name:x.transpose(2,0,1)[None]})[0][0,0]; m=(m-m.min())/(m.max()-m.min())
    m=cv2.resize(m,(w,h),interpolation=cv2.INTER_CUBIC)
    for p in ADD[k]: z=np.zeros((h,w),np.float32); cv2.fillPoly(z,[np.int32(p)],1); m=np.maximum(m,cv2.GaussianBlur(z,(0,0),1))
    for p in CUT[k]: z=np.zeros((h,w),np.float32); cv2.fillPoly(z,[np.int32(p)],1); m=m*(1-z)
    m=np.clip((m-.25)/.6,0,1)
    # latar: isi area tokoh dari tepinya (push-pull)
    hole=cv2.dilate((m>.02).astype(np.uint8),np.ones((15,15)))>0
    acc=(im*(~hole)[...,None]).astype(np.float32); wt=(~hole).astype(np.float32); fill=np.zeros_like(acc); got=np.zeros((h,w),np.float32)
    for s in (6,14,30,70,160):
        a=cv2.GaussianBlur(acc,(0,0),s); b=cv2.GaussianBlur(wt,(0,0),s); n=np.clip(b*8,0,1)*(1-got); fill+=a/np.maximum(b,1e-4)[...,None]*n[...,None]; got+=n
    fill/=np.maximum(got,1e-3)[...,None]
    e=cv2.GaussianBlur(hole.astype(np.float32),(0,0),2)[...,None]; bg=np.where(hole[...,None],fill,im*(1-e)+fill*e).clip(0,255).astype(np.uint8)
    bg=up(bg); fg=up(im)
    if k=='A': paste(bg,paper(['UNTUK','KALIAN','BERDUA'],400,420,112,(246,236,205,255),(40,28,30,255),122),[(101,330),(179,337),(179,438),(101,443)])
    if k=='B': paste(fg,paper(['hari ini'],400,120,112,(0,0,0,0),(255,240,222,255),0),[(787,634),(890,630),(893,660),(790,664)])
    a=cv2.resize(m,(w*2,h*2),interpolation=cv2.INTER_CUBIC).clip(0,1)
    put(k+'bg',bg,86); put(k+'fg',np.dstack([fg,(a*255).astype(np.uint8)]),90)
open(f'{K}/plates.js','w').write('window.PLATES={'+',\n'.join(out)+'};')
