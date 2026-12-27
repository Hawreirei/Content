import numpy as np,wave,subprocess,sys
sr=48000;CUTS=[(1.95,12.15),(12.6,19.1),(19.65,31.85),(32.6,37.3)];DUR=sum(b-a for a,b in CUTS);n=int(DUR*sr);T=np.arange(n)/sr;rng=np.random.default_rng(7)
def rd(f):
    w=wave.open(f);return np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768
def wr(f,x):
    w=wave.open(f,"wb");w.setnchannels(x.shape[1]);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes());w.close()
v=rd("kerja/suara.wav");voice=np.zeros(n+sr);o=0;fd=int(.02*sr)
LAT=.025 # jeda filter afftdn
for a,b in CUTS:
    a+=LAT;b+=LAT
    s=v[int((a-.01)*sr):int((b+.01)*sr)].copy();s[:fd]*=np.linspace(0,1,fd);s[-fd:]*=np.linspace(1,0,fd);i=max(0,int((o-.01)*sr));k=0 if o else int(.01*sr);voice[i:i+len(s)-k]+=s[k:];o+=b-a
voice=voice[:n]
def bp(x,lo,hi,soft=.25):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/sr)+1e-9;X*=1/(1+(lo/f)**6)*1/(1+(f/hi)**6);return np.fft.irfft(X,len(x))
def put(buf,t,s,g=1,pan=0):
    i=int(t*sr);j=min(len(buf),i+len(s))
    if j>i>=0: buf[i:j,0]+=s[:j-i]*g*(1-max(0,pan));buf[i:j,1]+=s[:j-i]*g*(1+min(0,pan))
fx=np.zeros((n,2));mu=np.zeros((n,2))
def swoosh(up=True,d=.46):
    m=int(d*sr);t=np.linspace(0,1,m);x=rng.standard_normal(m);a=bp(x,300,1800);b=bp(x,1500,7000);k=t if up else 1-t;env=np.sin(np.pi*t**.8)**2.2;y=(a*(1-k)*1.5+b*k)*env;return y/np.abs(y).max()
def pop(f=620,d=.09):
    t=np.arange(int(d*sr))/sr;return np.sin(2*np.pi*(f*t+f*.35*np.exp(-t*60)/-60))*np.exp(-t*48)
def thud():
    t=np.arange(int(.22*sr))/sr;return np.sin(2*np.pi*(70*t+60*(1-np.exp(-t*30))/30))*np.exp(-t*20)+.25*bp(rng.standard_normal(len(t)),400,2500)*np.exp(-t*70)
def sub():
    t=np.arange(int(1.35*sr))/sr;y=np.sin(2*np.pi*(43*t+45*(1-np.exp(-t*22))/22))*np.exp(-t*2.1)*np.minimum(1,t/.004);return np.tanh(y*1.6)*np.clip((1.35-t)/.2,0,1)
def bell(f,d=1.6):
    t=np.arange(int(d*sr))/sr;return (np.sin(2*np.pi*f*t)*np.exp(-t*3.2)+.35*np.sin(2*np.pi*f*2.0*t)*np.exp(-t*5)+.16*np.sin(2*np.pi*f*4.07*t)*np.exp(-t*11))*np.minimum(1,t/.003)
for t,u in((.1,1),(8.65,0),(10.1,1),(13.85,0),(16.58,1),(28.75,0)): put(fx,t-.04,swoosh(u),.17)
for t,f in((.55,520),(3.65,620),(5.62,620),(5.8,740),(17.0,560),(18.75,500),(21.75,660),(23.5,660),(26.4,620),(28.4,784),(32.45,660)): put(fx,t,pop(f),.13)
for t in(10.92,11.68,13.56): put(fx,t,thud(),.32)
for t in np.linspace(1.3,2.15,12): put(fx,t,pop(500+420*(t-1.3),.05),.05)
for i,t in enumerate(np.linspace(7.25,8.2,18)): put(fx,t,pop(480+26*i,.05),.06)
for i,t in enumerate(np.linspace(21.55,22.8,13)): put(fx,t,pop(620+12*i,.04),.035)
for i,t in enumerate(np.linspace(23.35,24.2,12)): put(fx,t,pop(560+24*i,.05),.045)
put(fx,20.42,thud(),.22);put(fx,27.98,thud(),.26);put(fx,28.1,swoosh(True,.5),.09)
for t in(15.05,29.98): put(fx,t,sub(),.5)
put(fx,9.45,thud(),.3)
for f in(1046.5,1318.5,1568): put(fx,15.08+(f-1046)/5200,bell(f),.05)
hz=lambda m:440*2**((m-69)/12);bar=2.4
ch=[(48,[60,64,67,71]),(47,[59,62,67,74]),(45,[57,60,64,71]),(41,[57,60,65,72])]
for b in range(int(DUR/bar)+1):
    ba,no=ch[b%4];t0=b*bar;m=int((bar+.7)*sr);t=np.arange(m)/sr;env=np.minimum(1,t/.5)*np.clip((bar+.7-t)/.7,0,1)
    for i,q in enumerate(no):
        y=sum(np.sin(2*np.pi*hz(q)*(1+dt)*t+i)for dt in(-.0018,.0018))*.5*env;put(mu,t0,y,.05,(-.4,.4,-.2,.2)[i])
    put(mu,t0,np.sin(2*np.pi*hz(ba)*t)*env,.075)
    for i,k in enumerate((0,2,1,3,2,1,3,2)): put(mu,t0+i*bar/8,bell(hz(no[k]+12),1.1),.040 if i%4 else .055,(-.3,.3)[i%2])
mu*=np.clip(T/.4,0,1)[:,None]*np.clip((DUR-T)/.7,0,1)[:,None]
e=np.sqrt(np.convolve(voice**2,np.ones(2400)/2400,"same"));duck=1-.45*np.clip(np.convolve(e,np.ones(7200)/7200,"same")/.05,0,1)
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
a=voice[e>.02];voice*=10**((-18-db(a))/20)
voice=np.tanh(voice*1.15)/1.15
mix=voice[:,None]+fx*.8+mu*duck[:,None]*.62
print("voice %.1f  music under voice %.1f dB"%(db(voice[e>.02]),db((mu*duck[:,None]*.62)[e>.02])))
wr("kerja/pre.wav",mix/max(1,np.abs(mix).max()/.98))
