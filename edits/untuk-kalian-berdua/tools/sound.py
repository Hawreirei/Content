# Suara orisinal, seluruhnya disintesis: gumaman tokoh (formant per vokal), musik 100 bpm, efek. -> kerja/mix.wav
import numpy as np,json,os
from scipy.signal import butter,sosfilt,lfilter,fftconvolve
from scipy.io import wavfile
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); SR=48000; END=32.4; N=int(END*SR)
L=json.loads(open(f'{R}/lines.js').read()[len('window.LINES='):-1]); rng=np.random.default_rng(5)
bp=lambda s,a,b,o=2: sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),s)
lp=lambda s,f,o=2: sosfilt(butter(o,f,'low',fs=SR,output='sos'),s); hp=lambda s,f,o=2: sosfilt(butter(o,f,'high',fs=SR,output='sos'),s)
def add(b,s,t,g=1,pan=0):
    i=int(t*SR)
    if i>=N: return
    s=s[:N-i]; b[i:i+len(s),0]+=s*g*np.sqrt((1-pan)/2)*1.414; b[i:i+len(s),1]+=s*g*np.sqrt((1+pan)/2)*1.414
def reso(s,f,bw):
    r=np.exp(-np.pi*bw/SR); return lfilter([1-r],[1,-2*r*np.cos(2*np.pi*f/SR),r*r],s)*np.sqrt(f/300)
F={'a':(820,1300,2600),'i':(310,2300,3000),'u':(340,800,2300),'e':(520,1750,2550),'o':(520,950,2450)}
def voice(line,who):
    dia=who!='mas'; f0=295 if dia else 138; k=1.17 if dia else .93; n=int((line['end']-line['t']+.25)*SR); o=np.zeros(n); q=line['words'][-1]['w'][-1]
    sy=[s for w in line['words'] for s in w['s']]
    for j,(t,d,y) in enumerate(sy):
        v=[c for c in y if c in 'aiueo'][0]; con=y[:y.index(v)]; p=j/max(1,len(sy)-1)
        m=int(d*1.12*SR); tt=np.arange(m)/SR; rise={'?':.28*max(0,p-.5)*2,'!':.16-.2*p}.get(q,-.14*p)
        f=f0*(1+rise+.07*((j*3)%4-1.5)/1.5)*(1+.06*np.sin(np.pi*tt/tt[-1]))*(1+.008*np.sin(2*np.pi*5.6*tt))
        ph=np.cumsum(f)/SR; src=(2*(ph%1)-1); src=lp(src,3200,1)+rng.normal(0,.03,m)
        s=sum(g*reso(src,fr*k,bw) for fr,bw,g in zip(F[v],(90,120,190),(1,.55,.28)))
        env=np.clip(tt/.02,0,1)*np.clip((tt[-1]-tt)/.045,0,1); s*=env; s/=np.abs(s).max()+1e-9
        if con:
            c=con[0]; cn=int(.045*SR); z=rng.normal(0,1,cn)*np.hanning(cn)
            if c in 's': z=hp(z,4500)*.5
            elif c in 'ktp': z=bp(z,1200,4200)*.55; s[:int(.018*SR)]*=.1
            elif c in 'bdgj': z=lp(z,500)*.4
            elif c in 'h': z=bp(z,800,2600)*.3
            else: z=z*0; s[:int(.03*SR)]=lp(s,650)[:int(.03*SR)]
            s[:cn]+=z
        i=int((t-line['t'])*SR); e=min(n,i+m); o[i:e]+=s[:e-i]
    return o
vo=np.zeros((N,2)); rec=np.zeros((N,2))
for l in L:
    if l['who']=='rek':
        s=voice(l,'rek'); idx=np.arange(len(s)); w=idx+SR*.0011*np.sin(2*np.pi*.9*idx/SR)*3; s=np.interp(w,idx,s); s=np.tanh(bp(s,420,2900)*2.2)*.75; add(rec,s,l['t'],.62)
    else: add(vo,voice(l,l['who']),l['t'],.5,-.12 if l['who']=='dia' else .12)
# musik: Fmaj7 | Em7 | Dm7 | G7, listrik lembut + bas + drum
B=.6; hz=lambda m:440*2**((m-69)/12)
def ep(m,d,v=1): t=np.arange(int(d*SR))/SR; f=hz(m); return v*np.sin(2*np.pi*f*t+1.3*np.exp(-t*5)*np.sin(2*np.pi*f*t)+.25*np.exp(-t*22)*np.sin(2*np.pi*f*14*t))*np.exp(-t*1.7)*np.clip(t/.004,0,1)*np.clip((d-t)/.05,0,1)
def bass(m,d): t=np.arange(int(d*SR))/SR; f=hz(m); return np.tanh(1.5*(np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t)))*np.exp(-t*2.2)*np.clip((d-t)/.03,0,1)*np.clip(t/.005,0,1)
def kick(): t=np.arange(int(.28*SR))/SR; return np.sin(2*np.pi*(46*t+9*(1-np.exp(-t*34))/1))*np.exp(-t*13)
def snare(): t=np.arange(int(.2*SR))/SR; return bp(rng.normal(0,1,len(t)),900,6500)*np.exp(-t*22)*.8+np.sin(2*np.pi*185*t)*np.exp(-t*30)*.5
def hat(d=.05): t=np.arange(int(d*SR))/SR; return hp(rng.normal(0,1,len(t)),7500)*np.exp(-t*70)
CH=[(41,(57,60,64,67)),(40,(55,59,62,67)),(38,(53,57,60,65)),(43,(53,57,59,65))]; MEL=[72,None,76,74,72,None,69,None,71,None,74,71,67,None,None,None,69,None,72,74,77,None,76,None,74,None,71,None,74,76,77,79]
def band(t0,t1,full=True,b0=0):
    b=np.zeros((N,2)); n=int(round((t1-t0)/B))
    for i in range(n):
        t=t0+i*B; j=i+b0; r,c=CH[(j//4)%4]
        if j%4 in (0,2) or (j%4==3 and full):
            for q,m in enumerate(c): add(b,ep(m,min(1.5,t1-t),.15),t+q*.008+(.3 if j%4==2 else 0),1,(q-1.5)*.25)
        if full:
            add(b,bass(r,.5),t,.34); 
            if j%4==3: add(b,bass(r+7,.28),t+.3,.28)
            if j%2==0: add(b,kick(),t,.62)
            else: add(b,snare(),t,.26)
            if j%4==2: add(b,kick(),t+.45,.4)
            for h in (0,.15*1.15,.3,.45*1.04): add(b,hat(),t+h,.10 if h==.3 else .055,.3)
        for h in (0,1):
            m=MEL[(j*2+h)%32]
            if m and full: add(b,ep(m,.55,.13),t+h*.3,1,-.3)
    i0,i1=int(t0*SR),int(t1*SR); b[i1:]=0; return b
mus=band(0,11.4); mus2=band(22.8,31.2)
# pita berhenti tepat saat musik putus
def tapestop(b,t,d=.5):
    i=int((t-d)*SR); n=int(d*SR); u=np.arange(n)/n; pos=i+n*(u-.5*u*u); seg=np.stack([np.interp(pos,np.arange(N),b[:,c]) for c in (0,1)],1); b[i:i+n]=seg*(1-u**3)[:,None]; b[i+n:]=0
tapestop(mus,11.4,.45); tapestop(mus2,31.1,.9); mus+=mus2
old=band(13.8,21.6,False); o=old.mean(1); ix=np.arange(N); o=np.interp(np.clip(ix*.9439+int(13.8*SR)*(1-.9439)+90*np.sin(2*np.pi*.55*ix/SR),0,N-1),ix,o); o=np.tanh(bp(o,350,2400)*3)*.3; o[int(21.6*SR):]=0; mus+=np.stack([o,o],1)
# efek
fx=np.zeros((N,2))
def whoosh(d=.35,a=500,b=5000): n=int(d*SR); z=rng.normal(0,1,n); u=np.linspace(0,1,n); return (bp(z,a,b)*np.sin(np.pi*u)**2*(.3+u))
def click(f=2600,d=.03): t=np.arange(int(d*SR))/SR; return np.sin(2*np.pi*f*t)*np.exp(-t*190)+hp(rng.normal(0,1,len(t)),3000)*np.exp(-t*260)*.5
def sub(d=1.3): t=np.arange(int(d*SR))/SR; return np.sin(2*np.pi*(38*t+14*(1-np.exp(-t*6))/1))*np.exp(-t*2.6)
def bell(m,d=1.6): t=np.arange(int(d*SR))/SR; f=hz(m); return sum(g*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,g,k in ((1,1,3),(2.76,.4,5),(5.4,.2,9)))*np.clip(t/.002,0,1)
for t in (1.8,4.2,7.2,9.6): add(fx,whoosh(.22),t-.14,.22)
add(fx,bell(88),1.95,.10); add(fx,bell(95),2.05,.07); add(fx,click(900,.05),7.25,.35)
add(fx,click(420,.09),12.3,.9); add(fx,lp(rng.normal(0,1,int(.16*SR)),900)*np.exp(-np.arange(int(.16*SR))/SR*28),12.3,1.2)
cr=np.zeros(N); i0,i1=int(12.3*SR),int(22.75*SR); hit=rng.integers(i0,i1,420); cr[hit]=rng.normal(0,1,420)*rng.random(420)**2*3; rev=int(SR*1.8)
for h in range(i0+9000,i1,rev): cr[h]=3.2
cr=bp(cr,900,7000)*1.5; cr[i0:i1]+=bp(rng.normal(0,1,i1-i0),300,5000)*.012; cr[i1:]=0; fx+=np.stack([cr,np.roll(cr,37)],1)*.55
add(fx,sub(),16.8,.75); add(fx,bell(51,2.2),16.8,.16); add(fx,bell(57.5,2.2),16.8,.12); add(fx,sub(1.0),21.6,.6)
d=int(1.15*SR); add(fx,bp(rng.normal(0,1,d),300,3500)*np.linspace(0,1,d)**3,21.65,.42)
add(fx,click(1500,.04),22.8,.9); add(fx,bell(84),22.8,.14)
for k in (25.4,26.0,26.55): add(fx,bell(93,.25),k,.13)
add(fx,click(3200,.03),27.0,1.0); add(fx,click(1800,.05),27.07,.8); add(fx,whoosh(.5,1500,9000),27.0,.18)
add(fx,whoosh(2.6,120,1400),28.3,.55); add(fx,sub(1.4),30.9,.5)
# ruang, redam musik di bawah dialog, kencangkan
ir=rng.normal(0,1,(int(.7*SR),2))*np.exp(-np.arange(int(.7*SR))/SR*9)[:,None]; ir/=np.sqrt((ir**2).sum(0)); wet=np.stack([fftconvolve(hp((vo+rec*.5+fx*.5).mean(1),250),ir[:,c])[:N] for c in (0,1)],1)
e=lp(np.abs((vo+rec).mean(1)),7,1); duck=1-.55*np.clip(e/.05,0,1)
m=mus*duck[:,None]*.72+vo*1.05+rec*1.15+fx+wet*.13
m=np.stack([hp(m[:,c],28) for c in (0,1)],1); m[-int(.02*SR):]*=np.linspace(1,0,int(.02*SR))[:,None]; m/=np.abs(m).max()
wavfile.write(f'{R}/kerja/mix.wav',SR,(np.tanh(m*1.6)/np.tanh(1.6)*.95*32767).astype(np.int16)); 
for n,a in (('vo',vo),('rec',rec),('mus',mus),('fx',fx)): print(n,'rms dB',round(20*np.log10(np.sqrt((a[np.abs(a).sum(1)>1e-4]**2).mean())),1))
