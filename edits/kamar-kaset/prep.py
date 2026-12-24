"""Foto kamera terkunci -> masks/pXX.png (orang) + photos/kosong.png (kamar tanpa orang). Jalankan sekali sebelum build.py.
Masker = SAM per orang + model subjek, dikoreksi selisih terhadap kamar kosong. Kamar = median piksel yang tidak tertutup;
bagian yang tidak pernah terlihat (di balik badan) diisi warna dinding di sekitarnya dan petak lantai tetangga."""
import glob, os, sys
from concurrent.futures import ThreadPoolExecutor
import cv2, numpy as np
A0=os.path.dirname(os.path.abspath(__file__)); os.chdir(A0); sys.path.insert(0, "../../masking-style/engine")
from plate import fill_from
from masks import Sam, portrait, put, subject
P='';T=os.environ.get("PREP_OUT", "out")+"/"; M=os.environ.get("PREP_OUT", ".")+"/"
for d in (T, M+"masks", M+"photos"): os.makedirs(d, exist_ok=True)
fs=sorted(glob.glob("photos/p*.jpg"));I=np.stack([cv2.imread(f)[...,::-1] for f in fs])
L=[[(460,1000),(420,1330),(520,1480),(540,1700)],[(500,930),(450,1080),(560,1300),(560,1600)],[(570,920),(530,1150),(420,1250),(560,1600)],[(570,920),(530,1150),(420,1250),(560,1600)],[(600,940),(600,1200),(430,1250),(590,1600)],[(510,930),(500,1200),(320,1250),(530,1650)],[(560,1030),(740,1250),(470,1450),(650,1730)],[(420,1010),(400,1200),(420,1480),(500,1720)],[(550,940),(530,1200),(380,1150),(520,1650)],[(440,940),(370,900),(420,1200),(500,1550)],[(500,950),(430,880),(450,1250),(540,1600)],[(430,1030),(420,900),(480,1400),(470,1600)]]
R=[[(800,980),(740,820),(950,1250),(850,1560),(1130,1650),(1010,1900)],[(630,800),(620,710),(850,1200),(850,1500),(630,950)],[(690,790),(870,1100),(850,1500),(890,680),(1080,900)],[(690,790),(850,1100),(850,1500),(930,700),(1080,950)],[(680,780),(870,1100),(870,1500),(930,660),(1080,890)],[(610,780),(800,1100),(800,1500),(1030,850),(1040,990)],[(730,900),(720,780),(850,1200),(920,1480),(940,1080)],[(680,920),(640,790),(850,1250),(950,1600),(1240,950),(680,1550)],[(660,750),(820,1100),(850,1550),(1110,900),(1090,1080)],[(680,940),(680,850),(740,1300),(450,1650),(950,1650),(620,1250),(860,1250)],[(700,880),(690,780),(880,1150),(850,1600),(680,1250),(930,1180)],[(680,970),(640,820),(900,1120),(870,1560),(640,1320),(950,1230)]]
def orang(i):   # titik koordinat pada pratinjau 1333x2000: L = orang kiri, R = orang kanan
    s = Sam(I[i].copy()); n = lambda ps, k: [[x / 1333, y / 2000, k] for x, y in ps]
    return np.stack([s({"points": n(L[i], 1) + n(R[i][:3], 0)}), s({"points": n(R[i], 1) + n(L[i][:3], 0)})]), subject(I[i].copy())
if not os.path.exists(".cache/seg.npz"):
  os.makedirs(".cache", exist_ok=True)
  with ThreadPoolExecutor(2) as ex: O = list(ex.map(orang, range(12)))   # puncak memori ada di sini
  np.savez(".cache/seg.npz", SM=np.stack([o[0] for o in O]).astype(np.float16), IS=np.stack([o[1] for o in O]).astype(np.float16))
_z = np.load(".cache/seg.npz"); SM = _z["SM"].astype(np.float32); IS = _z["IS"].astype(np.float32)
K=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,)*2)
def big(m,a=1500):
    n,l,s,_=cv2.connectedComponentsWithStats(m.astype(np.uint8));return np.isin(l,[i for i in range(1,n) if s[i,4]>a])
U=[]
for i in range(12): U.append(np.maximum(SM[i].max(0),IS[i])>.4)
def plate(U,r):
    V=np.stack([cv2.dilate(u.astype(np.uint8),K(r))==0 for u in U]);n=V.sum(0)
    A=np.where(V[...,None],I,0).astype(np.float32);med=np.zeros(I.shape[1:],np.float32)
    H=I.shape[1]
    for y in range(0,H,200):   # median bertopeng per pita
        a=np.where(V[:,y:y+200,:,None],I[:,y:y+200],np.nan).astype(np.float32)
        with np.errstate(all='ignore'):
            import warnings; warnings.simplefilter('ignore'); med[y:y+200]=np.nanmedian(a,0)
    return np.nan_to_num(med),n
B,n=plate(U,14)
# selisih warna terhadap kamar kosong -> buang TV/dinding yang ikut, tambah tangan yang hilang
F=[]
for i in range(12):
    d=np.abs(cv2.GaussianBlur(I[i].astype(np.float32),(0,0),1.5)-cv2.GaussianBlur(B,(0,0),1.5)).max(2)
    known=n>=2; diff=(d>16)&known
    diffc=cv2.morphologyEx(cv2.morphologyEx(diff.astype(np.uint8),cv2.MORPH_OPEN,K(2)),cv2.MORPH_CLOSE,K(16))>0
    s=SM[i].max(0)>.45; low=np.arange(I.shape[1])[:,None]>1240; known=known&~low
    u=(s&(diffc|~known|(cv2.erode(s.astype(np.uint8),K(18))>0)))|((IS[i]>.5)&(diffc|~known))
    u=cv2.morphologyEx(u.astype(np.uint8),cv2.MORPH_OPEN,K(2));u=cv2.morphologyEx(u,cv2.MORPH_CLOSE,K(5));u=big(u,2500)
    inv=~u; holes=inv&~big(inv,1200); F.append(u|holes)
def dari_latar(B, n):
    """photos/latar.png = foto kamar kosong: luruskan ke foto, samakan terangnya, pakai di tempat yang tertutup orang."""
    H, W = n.shape; U = cv2.resize(cv2.imread("photos/latar.png")[..., ::-1], (W, H), interpolation=cv2.INTER_CUBIC)
    seen = cv2.erode((n >= 3).astype(np.uint8), K(12)); g = lambda x: cv2.createCLAHE(3, (8, 8)).apply(cv2.cvtColor(x.clip(0, 255).astype(np.uint8), 7))
    s = cv2.SIFT_create(8000, contrastThreshold=.02); ka, da = s.detectAndCompute(g(B), seen); ku, du = s.detectAndCompute(g(U), None)
    m = [p for p, q in cv2.BFMatcher().knnMatch(da, du, k=2) if p.distance < .75 * q.distance]
    M, ok = cv2.findHomography(np.float32([ku[j.trainIdx].pt for j in m]), np.float32([ka[j.queryIdx].pt for j in m]), cv2.RANSAC, 6)
    print("titik cocok", int(ok.sum()), "/", len(m)); U = cv2.warpPerspective(U, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    lum = lambda x: cv2.GaussianBlur(x.mean(2), (0, 0), 9)
    for _ in range(2):   # putaran 2: buang bagian yang digelapkan bayangan orang
        sf = seen.astype(np.float32); lo = lambda x: cv2.GaussianBlur(x * sf[..., None], (0, 0), 40) / (cv2.GaussianBlur(sf, (0, 0), 40)[..., None] + 1e-4)
        gain = np.clip((lo(B) + 6) / (lo(U) + 6), .6, 1.35); gain = cv2.GaussianBlur(fill_from(gain.astype(np.float32) / 2, sf) * 2, (0, 0), 30)
        sh = (lum(B) + 3 < .84 * (lum(U * gain) + 3)) & (n < 12); seen = seen & (cv2.dilate(sh.astype(np.uint8), K(16)) == 0)
    seen[952:1050, 425:725] = False   # sela antara dua kepala, tepat di pantulan lampu kilat: tambalannya kelihatan
    floor = np.zeros((H, W), np.uint8); cv2.fillPoly(floor, [np.int32([(425, 1840), (1130, 1840), (1420, 2353), (100, 2353)])], 1)
    seen = seen & ((floor == 0) | (n == 12)); sf = seen.astype(np.float32)
    c = np.clip((U[..., :1] - U[..., 1:].max(2, keepdims=True)) / np.maximum(U[..., :1], 20) / .5, 0, 1); gain = gain[..., 1:2] * (1 - c) + gain * c   # logam/abu-abu tidak ikut bergeser warna
    f = np.clip(cv2.distanceTransform(sf.astype(np.uint8), cv2.DIST_L2, 5) / 34, 0, 1); f = (f * f * (3 - 2 * f))[..., None]   # membaur habis di tepi: tidak ada garis tambalan
    return np.clip(U * gain, 0, 255) * (1 - f) + B * f

B,n=plate(F,16); B2,n2=plate(F,5); B=np.where((n==0)[...,None]&(n2>0)[...,None],B2,B); n=np.maximum(n,n2)
if os.path.exists("photos/latar.png"): bg = dari_latar(B, n)
else:   # tidak punya foto kosong: tambal sendiri
    H,W=n.shape; hp=lambda q:(np.array(q)*2).astype(np.int32)
    def poly(*q): m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[hp(q)],1); return m>0
    wall=poly((190,330),(582,330),(572,620),(556,940),(221,940),(181,610)); floor=poly((221,940),(556,940),(700,1176),(60,1176))
    rag=poly((232,512),(352,512),(352,660),(232,660))|poly((454,495),(490,495),(490,565),(454,565))|poly((498,548),(562,548),(562,640),(498,640))|poly((540,660),(585,660),(575,760),(540,760))|poly((290,800),(560,800),(556,940),(290,940))
    un=cv2.dilate(((n<2)|rag).astype(np.uint8),K(6))>0; yy=np.arange(H)[:,None]
    R,G,Bl=[B[...,c] for c in range(3)]; tex=np.abs(R-cv2.GaussianBlur(R,(0,0),6)); smoothw=(R>1.12*np.maximum(G,Bl))&(R>40)&(cv2.blur(tex,(15,15))<9)
    rng=np.random.default_rng(2)
    def rewall(B,reg,fillz,sig,soft):
        src=cv2.erode((reg&~un&~fillz&smoothw).astype(np.uint8),K(5)).astype(np.float32)
        w=cv2.GaussianBlur(fill_from(B/255,src)*255,(0,0),sig)
        f=cv2.GaussianBlur((fillz&reg).astype(np.float32),(0,0),soft)[...,None]*cv2.GaussianBlur(reg.astype(np.float32),(0,0),1.2)[...,None]
        return B*(1-f)+(w*[.86,.8,.8]+rng.normal(size=(H,W,1))*1.2)*f
    cam=poly((500,505),(560,505),(560,552),(500,552))
    low=wall&(yy>1010)&~cam                      # seluruh dinding belakang di bawah TV, kecuali kamera kecil
    B=rewall(B,wall,(low|(un&wall&(yy>945))),28,14)
    rw=poly((584,578),(626,578),(620,690),(606,762),(580,775),(566,790),(572,620)); B=rewall(B,poly((582,330),(784,120),(784,1100),(640,1000),(556,940),(572,620)),rw,18,8)
    # lantai: luruskan ke bidang, isi lubang dari petak tetangga
    q=np.float32(hp([(221,940),(556,940),(700,1176),(60,1176)])); N=1200; Hm=cv2.getPerspectiveTransform(q,np.float32([[0,0],[N,0],[N,N],[0,N]]))
    rf=cv2.warpPerspective(B.astype(np.float32),Hm,(N,N),flags=cv2.INTER_CUBIC); rh=cv2.warpPerspective((((n<3)|poly((425,930),(575,930),(590,1000),(560,1075),(420,1075)))&floor).astype(np.uint8),Hm,(N,N)); rh=cv2.dilate(rh,K(10))
    lum=cv2.GaussianBlur(rf,(0,0),50); L=rf.mean(2); Ls=cv2.GaussianBlur(L,(0,0),22); ref=np.array([np.percentile(Ls[max(0,y-30):y+30],72) for y in range(N)])[:,None]; dark=(Ls<.8*ref)&(np.arange(N)[:,None]<640)&(abs(np.arange(N)-N/2)<N/2-50); rh=np.maximum(rh,cv2.dilate(dark.astype(np.uint8),K(12))); ok=(1-rh).astype(np.float32); lowf=cv2.GaussianBlur(fill_from(np.clip(rf/255,0,1).astype(np.float32),cv2.erode(ok,K(9)))*255,(0,0),45)
    det=(rf+4)/(lowf+4); hole=rh.astype(bool).copy(); out=det.copy()
    for dx in (260,-260,340,-340,430,-430,520,-520,600,-600):
        sh=np.roll(det,dx,1); so=np.roll(rh,dx,1).astype(bool); xs=np.arange(N)-dx; so[:,(xs<0)|(xs>=N)]=True
        t=hole&~so; out[t]=sh[t]; hole&=~t
    for dy in (150,230,320,420,520,620):
        for dx in (0,200,-200,380,-380):
            sh=np.roll(det,(-dy,dx),(0,1)); so=np.roll(rh,(-dy,dx),(0,1)).astype(bool); xs=np.arange(N)-dx; so[:,(xs<40)|(xs>=N-40)]=True; so[N-dy:]=True; so[:40]=True
            t=hole&~so; out[t]=sh[t]; hole&=~t
    print('lantai sisa',hole.mean()); fl=(out*(lowf+4)-4).clip(0,255); k=cv2.GaussianBlur(rh.astype(np.float32),(0,0),6)[...,None]; rf=rf*(1-k)+fl*k
    back=cv2.warpPerspective(rf,np.linalg.inv(Hm),(W,H),flags=cv2.INTER_CUBIC); fm=cv2.GaussianBlur(cv2.warpPerspective(cv2.dilate(rh,K(8)),np.linalg.inv(Hm),(W,H)).astype(np.float32)*floor,(0,0),2)[...,None]
    B=B*(1-fm)+back*fm
    bg=B.clip(0,255) 
cv2.imwrite(M+'photos/kosong.png',bg.astype(np.uint8)[...,::-1])
if os.path.exists("photos/latar.png"):   # sisa latar di sela badan: mirip kamar kosong DAN merah dinding / terang, menyentuh tepi masker
    for i in range(12):
        x = cv2.GaussianBlur(I[i].astype(np.float32), (0, 0), 1.5); y = cv2.GaussianBlur(bg.astype(np.float32), (0, 0), 1.5)
        sat = (x[..., 0] - x[..., 1:].max(2)) / np.maximum(x[..., 0], 10); red = (sat > .5) & (x[..., 0] > 38) & (abs(x[..., 1] - x[..., 2]) < .16 * x[..., 0])
        c = F[i] & (SM[i].max(0) < .35) & (red | ((abs(x - y).max(2) < 34) & (y.mean(2) > 85))); c = cv2.morphologyEx(c.astype(np.uint8), cv2.MORPH_OPEN, K(2))
        k, l, st, _ = cv2.connectedComponentsWithStats(c); edge = np.unique(l[cv2.dilate((~F[i]).astype(np.uint8), K(4)) > 0])
        buang = np.isin(l, [j for j in range(1, k) if st[j, 4] > 90 and (j in edge or st[j, 4] > 4000)])
        F[i] = big(F[i] & ~(cv2.dilate(buang.astype(np.uint8), K(2)) > 0), 2500); print(i + 1, int(buang.sum()), end=" | ")
# potongan akhir: BiRefNet (F di atas hanya dipakai untuk menyusun kamar kosong dan kotak orang). Sisa di sela badan yang
# terlalu gelap untuk model dibuang tangan: poligon piksel foto; .2 = kaca lensa (latar baru tembus sedikit)
BUANG = {1: [[(694,1120),(700,1100),(714,1114),(734,1123),(757,1128),(766,1129),(768,1140),(774,1155),(781,1175),(788,1197),(791,1207),(770,1203),(742,1193),(720,1190),(704,1187),(698,1175),(694,1155),(692,1135)], [(775,1127),(790,1131),(793,1153),(780,1148),(774,1138),.2]],
         4: [[(507,1640),(513,1652),(524,1674),(538,1698),(542,1712),(528,1712),(518,1690),(510,1668),(506,1655)], [(815,1395),(825,1393),(835,1420),(843,1450),(852,1480),(851,1492),(846,1488),(838,1465),(826,1430)]],
         5: [[(603,1833),(622,1878),(625,1890),(552,1890),(556,1858),(568,1860),(570,1870),(580,1874),(589,1868),(594,1852),(597,1842)]],
         8: [[(866,1562),(878,1560),(881,1600),(876,1625),(868,1650),(861,1650),(860,1610)], [(738,1660),(747,1665),(745,1700),(744,1740),(738,1745),(728,1745),(728,1725),(731,1690)]],
         10: [[(1053,1660),(1112,1655),(1112,1742),(1083,1738),(1070,1712),(1058,1706)]],
         11: [[(692,1756),(697,1758),(702,1790),(710,1830),(714,1870),(718,1900),(706,1912),(692,1895),(676,1880),(673,1830),(678,1800),(688,1780)], [(484,1655),(501,1661),(503,1702),(480,1702)]],
         12: [[(640,1160),(656,1174),(652,1180),(640,1181)], [(656,1138),(661,1128),(669,1129),(674,1141),(660,1146),.2], [(658,1151),(674,1145),(682,1158),(661,1162),.2]]}
BINGKAI = {2: [(652,967),(656,976),(664,985),(675,991),(689,994),(702,990)]}   # bingkai kacamata yang ikut terbuang
ims=[]
for i in range(12):
    c = f".cache/potret-{i+1:02d}.png"
    if not os.path.exists(c):
        ys, xs = np.where(F[i]); put(c, (portrait(I[i], (xs.min() - 60, ys.min() - 60, xs.max() + 60, ys.max() + 60)) * 255 + .5).astype(np.uint8))
    m = cv2.imread(c, 0).astype(np.float32) / 255
    for q in BUANG.get(i + 1, []):
        k = q[-1] if np.ndim(q[-1]) == 0 else 0; z = np.zeros(m.shape, np.uint8); cv2.fillPoly(z, [np.int32([v for v in q if np.ndim(v)])], 255)
        m = np.minimum(m, 1 - (1 - k) * cv2.GaussianBlur(z.astype(np.float32) / 255, (0, 0), .9))
    if i + 1 in BINGKAI: z = np.zeros(m.shape, np.uint8); cv2.polylines(z, [np.int32(BINGKAI[i + 1])], False, 255, 2, cv2.LINE_AA); m = np.maximum(m, z / 255.).astype(np.float32)
    m = big(m > .02, 2500) * np.clip((m - .04) / .92, 0, 1)
    cv2.imwrite(M+f'masks/p{i+1:02d}.png',m*255)
    if i==6: cv2.imwrite(M+'masks/p07_a.png',(m*cv2.GaussianBlur((cv2.GaussianBlur(SM[i,0],(0,0),3)>=cv2.GaussianBlur(SM[i,1],(0,0),3)).astype(np.float32),(0,0),1.2)*255).astype(np.uint8))
    ims.append(cv2.resize((I[i]*m[...,None]+np.array([0,220,120])*(1-m[...,None])).astype(np.uint8),(400,600),interpolation=3))
cv2.imwrite(T+'cut.jpg',np.vstack([np.hstack(ims[:6]),np.hstack(ims[6:])])[...,::-1])
cv2.imwrite(T+'bg.jpg',cv2.resize(bg,None,fx=.55,fy=.55,interpolation=3)[...,::-1])
