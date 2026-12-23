# Forced alignment of the voice-over to the SRT cards: espeak-ng speaks every word, DTW over MFCC maps it onto the VO.
# Needs: apt espeak-ng, pip librosa soundfile.  Usage: python3 align_vo.py src/head.js vo.mp3 cards_vo.json
# Output per card: [sentence, card, text, [word starts], card end]; paste into the VO table in src/head.js.
import sys,json,re,subprocess,numpy as np,librosa,soundfile as sf
src=open(sys.argv[1]).read()
body=src[src.index('const SCRIPT'):src.index('];',src.index('const SCRIPT'))]
S=[t.replace("\\'","'") for a,t in re.findall(r"\[(\d), '((?:[^'\\]|\\.)*)'",body)]
SR=16000; parts=[]; cards=[]; t=0.0
def sil(d): return np.zeros(int(d*SR),dtype=np.float32)
parts.append(sil(0.15)); t=0.15
for si,s in enumerate(S):
    for ci,c in enumerate(s.split(' | ')):
        wt=[]
        for w in c.split():
            subprocess.run(['espeak-ng','-v','en-us','-s','185','-w','c.wav',w.replace('"','')],check=True)
            y,_=librosa.load('c.wav',sr=SR); y,_=librosa.effects.trim(y,top_db=35)
            wt.append(t); parts.append(y); t+=len(y)/SR
            if w[-1] in ',.?': parts.append(sil(0.06)); t+=0.06
        cards.append([si,ci,c,wt,t])
        g=0.12 if ci<len(s.split(' | '))-1 else 0.35
        parts.append(sil(g)); t+=g
syn=np.concatenate(parts)
vo,_=librosa.load(sys.argv[2],sr=SR)
H=160
def feat(y):
    m=librosa.feature.mfcc(y=y,sr=SR,n_mfcc=20,hop_length=H,n_fft=512)[1:]
    m=(m-m.mean(1,keepdims=True))/(m.std(1,keepdims=True)+1e-6)
    e=librosa.feature.rms(y=y,hop_length=H,frame_length=512)[0]; e=np.log(e+1e-4); e=(e-e.mean())/e.std()
    return np.vstack([m,2*e[None,:m.shape[1]]])
A=feat(syn); B=feat(vo)
D,wp=librosa.sequence.dtw(X=A,Y=B,metric='euclidean',global_constraints=True,band_rad=0.12)
wp=wp[::-1]
def m(ts):
    f=int(ts*SR/H); idx=np.where(wp[:,0]>=f)[0]; j=idx[0] if len(idx) else len(wp)-1
    return wp[j,1]*H/SR
out=[]
for si,ci,c,wt,b in cards: out.append([si,ci,c,[round(m(a),3) for a in wt],round(m(b),3)])
json.dump(out,open(sys.argv[3],'w'))
for o in out: print(o[0],o[1],o[2],o[3],o[4])
