// Air, langit, cahaya: satu shader untuk dua sudut kamera, plus sapuan ombak dari video asli ke dunia siluet.
const FS = `#version 300 es
precision highp float; out vec4 o;
uniform float T, adegan, gulir, ombak, balik, zb, tembok; uniform vec2 lat; uniform vec3 cam; uniform vec4 renang, badan, renang2, kotak; uniform sampler2D latar, tokoh, pantul, efek, asli;
#define TAU 6.2831853
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float ka(vec2 u,float t){vec2 p=mod(u*TAU,TAU)-250.,i=p;float c=1.;for(int n=0;n<4;n++){float q=t*(1.-3.5/float(n+1));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)/.005),p.y/(cos(i.y+q)/.005)));}c/=4.;c=1.17-pow(c,1.4);return clamp(pow(abs(c),8.),0.,1.);}
vec3 rampa(float t){vec3 a=vec3(.035,.045,.19),b=vec3(.135,.105,.38),c=vec3(.45,.20,.50),d=vec3(.95,.45,.42),e=vec3(1.,.77,.50);
 return t<.38?mix(a,b,smoothstep(0.,.38,t)):t<.66?mix(b,c,smoothstep(.38,.66,t)):t<.87?mix(c,d,smoothstep(.66,.87,t)):mix(d,e,smoothstep(.87,1.02,t));}
vec3 langit(vec2 q,float gx){ // q.y 0 atas .. 1 cakrawala
 vec3 c=rampa(q.y); float w=fb(vec2(q.x*2.1+gx+T*.012,q.y*7.5)),v=smoothstep(.50,.74,w)*smoothstep(.16,.5,q.y)*(1.-smoothstep(.92,1.,q.y));
 float bawah=fb(vec2(q.x*2.1+gx+T*.012,q.y*7.5+.35)); c=mix(c,mix(rampa(min(1.,q.y+.24))*1.05,rampa(q.y*.8),smoothstep(-.12,.14,bawah-w)),v*.62);
 vec2 g=vec2(q.x*46.+gx*22.,q.y*62.),id=floor(g);float r=h1(id);if(r>.955){vec2 f=fract(g)-.5-(vec2(h1(id+3.),h1(id+7.))-.5)*.6;float k=exp(-dot(f,f)*170.)*(.55+.45*sin(T*(1.5+r*4.)+r*90.));c+=vec3(.95,.93,1.)*k*(1.-smoothstep(.1,.55,q.y));}
 return c;}
vec4 tx(sampler2D s,vec2 u){return (u.x<0.||u.x>1.||u.y<0.||u.y>1.)?vec4(0.):texture(s,u);}
vec3 di(vec3 c,vec4 t){return c*(1.-t.a)+t.rgb;}

// ---- A: kamera depan, sama persis dengan rekaman. p dalam piksel rekaman (576 x 1024) ----
vec3 duniaA(vec2 p){ vec3 c=langit(vec2(p.x/576.,p.y/655.),0.); float goy=smoothstep(385.,430.,p.x)*smoothstep(560.,500.,p.y)*(sin(T*1.6+p.y*.045)+.5*sin(T*2.7+p.x*.06))*.9;
 return di(c,tx(latar,vec2(p.x+goy,p.y+goy*.3)/vec2(576.,1024.)));}
vec3 airA(vec2 p){ float d=clamp((p.y-652.)/372.,0.,1.),z=1./(d*5.2+.22); vec2 w=vec2((p.x-288.)*z*.0105,z*2.6); float f=smoothstep(0.,.10,d);
 vec2 e=vec2(.05,0.); vec2 k=w*vec2(1.5,2.6)+vec2(T*.25,T*.8); vec2 n=vec2(fb(k+e)-fb(k-e),fb(k+e.yx)-fb(k-e.yx))*5.;
 vec2 rc=(p-vec2(badan.x,badan.y))*vec2(1.,3.6); float rl=length(rc),rg=sin(rl*.21-T*7.)*exp(-rl*.017)*badan.z; n+=normalize(rc+.01)*rg*.6;
 vec2 rd=(p-renang.xy)*vec2(1.,4.5); float ru=length(rd); n+=normalize(rd+.01)*sin(ru*.32-T*10.)*exp(-ru*.03)*renang.z*.8;
 float nyala=exp(-pow((d-.30)/.38,2.)); vec3 c=mix(vec3(.010,.17,.30),vec3(.05,.70,.76),nyala*.85+.12*smoothstep(1.,.2,d));
 for(int i=0;i<3;i++){float lx=72.+float(i)*216.;vec2 q=(p-vec2(lx,664.))*vec2(1.,2.2)+n*3.;c+=vec3(.35,.95,.85)*exp(-length(q)*.030)*.75;}
 float s=ka(w*vec2(.30,.42)+n*.012+vec2(0.,T*.02),T*.55+20.); c+=vec3(.55,1.,.92)*s*(.75*nyala+.18)*f;
 float fr=mix(.72,.10,smoothstep(0.,.42,d)); vec2 m=vec2(p.x+n.x*(3.+9.*d),652.-(p.y-652.)*1.05+n.y*(4.+20.*d)); c=mix(c,duniaA(m)*1.05,fr);
 vec2 u=p+vec2(n.x*(1.5+7.*d),n.y*(1.+4.*d)); vec4 a=tx(pantul,u/vec2(576.,1024.)); c=c*(1.-a.a*.80)+a.rgb*.80;
 float g=pow(max(0.,ns(vec2(w.x*9.,w.y*13.)+vec2(T*1.4,-T*2.))),16.)*f*(1.-smoothstep(.15,.7,d)); c+=vec3(1.,.82,.6)*g*2.2;
 c+=vec3(.70,1.,.97)*smoothstep(.10,.30,rg)*.42;
 vec2 b1=(p-renang.xy+vec2(66.,0.))/vec2(112.,2.6),b2=(p-badan.xy-vec2(0.,1.))/vec2(58.,3.4); float bn=ns(vec2(p.x*.16-T*1.5,p.y*.5+T*2.)); float fo=max(smoothstep(1.,.2,length(b1))*step(652.,p.y)*smoothstep(.30,.65,bn),smoothstep(1.,.5,length(b2))*smoothstep(.18,.55,bn)*step(.01,badan.z)); if(renang.z<.01) fo=0.; c=mix(c,vec3(.88,1.,.98),fo*.85); return c;}
vec3 A(vec2 p0){ vec2 p=p0; p.y+=(badan.z>.01&&p0.y>700.&&p0.y<722.)?sin(p0.x*.24+T*4.)*.9*smoothstep(700.,714.,p0.y):0.; vec3 c=p.y<652.?duniaA(p):airA(p); vec2 q=clamp((p-kotak.xy)/kotak.zw,.012,.988),q0=(p-kotak.xy)/kotak.zw; vec4 a=tx(tokoh,q0); float tp=4.2/cam.z*1.9;
 float r=a.a*(1.-tx(tokoh,q+vec2(.8,-.55)*tp/kotak.zw).a),l=a.a*(1.-tx(tokoh,q+vec2(-.65,.3)*tp/kotak.zw).a);
 vec3 t=a.rgb+a.a*vec3(.03,.42,.46)*exp(-max(0.,badan.y-p.y)*.026)*exp(-max(0.,p.y-badan.y)*.16)*.55; c=c*(1.-a.a)+t; c+=vec3(1.,.55,.36)*r*.85+vec3(.16,.72,.78)*l*.55*smoothstep(520.,680.,p.y); return c;}

// ---- B: setengah di bawah air, kamera ikut berenang. p dalam piksel layar ----
const float Y0=1010.; const float DS=392.;
float muka(float x){float w=x+gulir;return Y0+9.*sin(w*.0052+T*1.7)+5.*sin(w*.0123-T*2.3)+2.6*sin(w*.031+T*3.9)-15.*exp(-pow((x-renang.x-150.)/80.,2.))+9.*exp(-pow((x-renang.x+120.)/150.,2.))-9.*renang2.z*exp(-pow((x-renang2.x-120.)/70.,2.));}
vec4 tk(vec2 p){return tx(tokoh,((p-vec2(540.,Y0))*zb+vec2(540.,Y0))/vec2(1080.,1920.));}
vec3 B(vec2 p){ float W=muka(p.x),wx; vec3 c; float d=p.y-W;
 vec2 rq=d>0.?vec2(sin(p.y*.045+T*3.2)*2.4+sin(p.y*.11-T*4.)*.9,0.):vec2(0.); vec4 a=tk(p+rq);
 float D=tembok-gulir-540.,sw=D>1.?(p.x-540.)/D:0.; bool tb0=sw>.55&&p.y>Y0-30.*sw;
 if(d<0.){ c=langit(vec2(p.x/1080.,p.y/1015.),gulir*.00012); vec2 b=vec2(p.x+gulir*lat.y+lat.x,p.y-(Y0-1000.)); c=di(c,tx(latar,b/vec2(2600.,1000.)));
  if(tb0){ float h=(Y0-p.y)/(30.*sw); c=mix(vec3(.20,.17,.42),vec3(.62,.46,.62),smoothstep(.55,1.,h))*mix(1.,.45,smoothstep(.55,2.2,sw)); c+=vec3(1.,.72,.5)*smoothstep(.90,1.,h)*.5; }
  float r=a.a*(1.-tk(p+vec2(3.,-6.)).a); c=di(c,a)+vec3(1.,.60,.40)*r*.9+a.a*vec3(.05,.40,.42)*exp(d*.022)*.6;
  c+=vec3(1.,.72,.5)*exp(d*.05)*.10; }
 else { float s=max(.55,(p.y-Y0)/DS), dl=clamp(d/900.,0.,1.); bool tb=tb0&&sw>s; wx=(p.x-540.)/s+540.+gulir; float dinding=step(p.y,Y0+DS*.55);
  c=mix(vec3(.10,.80,.82),vec3(.015,.27,.46),smoothstep(0.,.62,dl)); vec2 g; float pj;
  if(tb){ c=mix(vec3(.05,.60,.68),vec3(.01,.20,.40),smoothstep(0.,.8,dl))*mix(1.05,.55,smoothstep(.6,2.,sw)); g=vec2(4.2/sw,(p.y-Y0)/sw/64.*.62); vec2 q=abs(fract(g)-.5); c*=1.-.26*max(smoothstep(.45,.49,q.x),smoothstep(.45,.49,q.y)); float pl=abs(4.2/sw-4.2); c=mix(c,vec3(.02,.15,.36),smoothstep(.30,.22,pl)*.55*step((p.y-Y0)/sw,230.)); c+=vec3(.5,1.,.92)*ka(vec2(1.2/sw,(p.y-Y0)/sw*.0030),T*.6+3.)*.45; }
  else if(dinding>.5){ g=vec2(wx/118.,(p.y-Y0)/64.); vec2 q=abs(fract(g)-.5); c*=1.-.16*max(smoothstep(.47,.495,q.x),smoothstep(.45,.49,q.y));
   c+=vec3(.5,1.,.92)*ka(vec2(wx*.0021,p.y*.0030),T*.6+9.)*.38; }
  else { float iz=1./s; g=vec2(wx/118.,iz*4.2); vec2 q=abs(fract(g)-.5),fw=fwidth(g); vec2 ln=smoothstep(.5-fw*1.4-.018,.5-fw*.4-.010,q); c=mix(c,vec3(.03,.40,.56),.35); c*=1.-.24*max(ln.x,ln.y)*smoothstep(3.4,1.2,s);
   float lj=smoothstep(.045,.03,abs(iz-1.)); c=mix(c,vec3(.02,.15,.36),lj*.75); // garis lintasan
   vec2 sh=vec2((wx-gulir-renang.x+90.)/330.,(iz-1.)/.10); c*=1.-.42*exp(-dot(sh,sh)); vec2 s2=vec2((wx-badan.x)/70.,(iz-1./.70)/.10); c*=1.-.40*exp(-dot(s2,s2));
   float k=ka(vec2(wx*.00165,iz*1.15),T*.62+31.); c+=vec3(.62,1.,.93)*k*.80*smoothstep(2.6,.6,s); }
  for(int i=-1;i<3;i++){float L=floor((gulir)/760.)*760.+float(i)*760.+200.; vec2 q=vec2((p.x-540.)/.55+540.+gulir-L,(p.y-Y0-120.)/.55); float r=length(q*.55); if(!tb)c+=vec3(.75,1.,.92)*(exp(-r*.018)*.42+smoothstep(21.,17.,r)*.75);} // lampu kolam
  float sn=(p.x+gulir*.8)+(p.y-Y0)*.42, ry=ns(vec2(sn*.011,T*.35))*ns(vec2(sn*.027+7.,T*.55)); c+=vec3(.55,.98,.90)*smoothstep(.16,.62,ry)*exp(-d*.0030)*.62; // berkas cahaya
  c=mix(c,vec3(.03,.10,.28),.55*smoothstep(520.,960.,d));
  float r=a.a*(1.-tk(p+rq+vec2(-1.,-7.)).a), b=a.a*(1.-tk(p+rq+vec2(0.,6.)).a);
  vec3 t=mix(a.rgb,vec3(.03,.33,.48)*a.a,.16+.10*dl); float bl=ka(vec2((p.x+gulir)*.0030,p.y*.0036),T*.6+4.); t+=a.a*vec3(.30,.85,.85)*bl*.20*exp(-d*.006);
  c=c*(1.-a.a)+t+vec3(.55,1.,.95)*r*.80+vec3(.05,.45,.55)*b*.30;
  float bw=exp(-d*.050); c+=vec3(.55,1.,.95)*bw*(.20+.55*ka(vec2((p.x+gulir)*.0034,.3+d*.004),T*.8+2.)); }
 float ek=renang.x-p.x, bus=smoothstep(130.,330.,ek)*exp(-max(0.,ek-330.)*.0022)*renang.z; float ek2=renang2.x-p.x; bus=max(bus,smoothstep(110.,280.,ek2)*exp(-max(0.,ek2-280.)*.0025)*renang2.z); if(tb0) bus=0.; float nb=fb(vec2((p.x+gulir)*.020,p.y*.030-T*.6)); float tb=30.*bus;
 float busa=smoothstep(.0,.35,nb-.30-abs(d-3.)/max(tb,1.)*.5)*bus; c=mix(c,vec3(.90,1.,.99),busa*.85);
 c=mix(c,vec3(.92,1.,.98),smoothstep(3.6,1.2,abs(d)*max(zb,.8))*.9*(sw>1.02?0.:1.)); return c;}

// ---- C: kamera dari atas, dua lintasan. renang = (x, y, arah -1 naik .. 1 turun, panjang badan) ----
float jejak(vec2 p,vec4 r,out float v){ float b=-(p.y-r.y)*r.z,l=abs(p.x-r.x),k=abs(r.z); v=exp(-pow((l-24.-b*.30)/9.,2.))*smoothstep(0.,60.,b)*exp(-b*.0042)*k;
 float w=16.+b*.075; return smoothstep(r.w*.55,r.w*.75,b)*exp(-max(0.,b-r.w*.75)*.0055)*smoothstep(1.,.35,l/w)*k; }
vec3 C(vec2 p){ vec2 a0=vec2(110.,575.),b0=vec2(970.,1590.); vec2 dd=max(a0-p,p-b0); float luar=max(dd.x,dd.y); vec3 c; float v1,v2,f1=jejak(p,renang,v1),f2=jejak(p,renang2,v2);
 if(luar>0.){ vec2 g=p/86.,q=abs(fract(g)-.5); float r=h1(floor(g)); c=mix(vec3(.070,.068,.225),vec3(.115,.098,.30),r); c+=(fb(p*.03)-.5)*.05; c*=1.-.45*max(smoothstep(.465,.49,q.x),smoothstep(.465,.49,q.y));
  if(luar<30.){ c=mix(vec3(.50,.37,.56),vec3(.33,.26,.50),luar/30.); vec2 e=abs(fract(p/61.)-.5); if((dd.x>dd.y?e.y:e.x)>.47) c*=.72; c+=vec3(1.,.75,.55)*smoothstep(26.,30.,luar)*.25; }
  c+=vec3(.05,.50,.52)*exp(-luar*.020)*.85; for(int i=0;i<4;i++){ vec2 L=i==0?vec2(48.,860.):i==1?vec2(1032.,700.):i==2?vec2(48.,1320.):vec2(1032.,1240.); c+=vec3(1.,.55,.26)*(exp(-length(p-L)*.016)*.75+smoothstep(9.,6.,length(p-L))); } }
 else { vec2 e=vec2(.06,0.),k=p*.0085+vec2(T*.20,-T*.28); vec2 n=vec2(fb(k+e)-fb(k-e),fb(k+e.yx)-fb(k-e.yx))*4.; n+=vec2(sign(p.x-renang.x),0.)*v1*1.2+vec2(sign(p.x-renang2.x),0.)*v2*1.2; vec2 f=p+n*9.;
  float tepi=min(min(f.x-a0.x,b0.x-f.x),min(f.y-a0.y,b0.y-f.y)); c=mix(vec3(.06,.66,.72),vec3(.02,.42,.58),smoothstep(0.,360.,tepi)); vec2 q=abs(fract(f/53.75)-.5); c*=1.-.13*max(smoothstep(.45,.49,q.x),smoothstep(.45,.49,q.y));
  for(int i=0;i<2;i++){ float lx=i==0?325.:755.; float g=max(smoothstep(12.,9.,abs(f.x-lx))*step(a0.y+90.,f.y)*step(f.y,b0.y-90.),smoothstep(44.,41.,abs(f.x-lx))*max(smoothstep(12.,9.,abs(f.y-a0.y-90.)),smoothstep(12.,9.,abs(f.y-b0.y+90.)))); c=mix(c,vec3(.02,.13,.36),g*.72); }
  for(int i=0;i<4;i++){ vec2 L=vec2(i<2?a0.x:b0.x,i%2==0?830.:1330.); c+=vec3(.6,1.,.9)*exp(-length((p-L)*vec2(.8,1.))*.011)*.48; }
  float sh=0.; for(int i=0;i<4;i++){ vec2 o=vec2(i<2?-5.:5.,i%2==0?-5.:5.); sh+=tx(tokoh,(f-vec2(20.,34.)+o-cam.xy)*cam.z/vec2(1080.,1920.)).a*.25; } c*=1.-.52*sh;
  c+=vec3(.6,1.,.92)*ka(f*vec2(.0016,.0016)+n*.01,T*.6+12.)*.62; c+=vec3(.42,.22,.46)*smoothstep(.45,.8,fb(p*.006+vec2(T*.1,0.)))*.16; c+=vec3(1.,.9,.8)*pow(ns(p*.05+n*2.+T),18.)*1.6;
  c+=vec3(.75,1.,.97)*(v1+v2)*.22; float nb=fb(vec2(p.x*.05,p.y*.05)+vec2(0.,T*1.5)); float bs=max(f1,f2); c=mix(c,vec3(.92,1.,.99),smoothstep(.0,.30,bs-(1.-nb)*.62)*.9);
  vec2 t=vec2(p.x-540.-n.x*3.,mod(p.y,27.)-13.5); float id=mod(floor(p.y/27.),4.); float r=length(t*vec2(1.,.92)); c*=1.-.35*smoothstep(17.,8.,length(t-vec2(5.,7.))); vec3 pw=id<1.?vec3(1.,.84,.25):id<2.?vec3(1.,.97,.90):id<3.?vec3(1.,.56,.38):vec3(1.,.97,.90); c=mix(c,pw*(.72+.4*smoothstep(8.,-4.,length(t+vec2(3.,3.)))),smoothstep(11.5,10.,r)); }
 vec2 u=(p-cam.xy)*cam.z/vec2(1080.,1920.); vec4 a=tx(tokoh,u); float r=a.a*(1.-tx(tokoh,u+vec2(-3.,-4.)/vec2(1080.,1920.)).a); c=di(c,a)+vec3(.55,1.,.95)*r*.6+a.a*vec3(.02,.12,.16)*ka(p*.0026,T*.7);
 return di(c,tx(latar,p/vec2(1080.,1920.))); }

void main(){ vec2 p=vec2(gl_FragCoord.x,1920.-gl_FragCoord.y); vec3 c; float X=p.x;
 float f=ombak+38.*sin(X*.0076+T*9.)+17.*sin(X*.0171-T*12.), tebal=250.+40.*sin(X*.011-T*7.), g=f+tebal; bool om=ombak>-600.&&ombak<2100.; vec2 pb=(p-vec2(540.,Y0))/zb+vec2(540.,Y0);
 if(om&&((p.y<f)!=(balik>.5))){ c=texture(asli,p/vec2(1080.,1920.)).rgb; }
 else { c=adegan<.5?A(cam.xy+p/cam.z):adegan<1.5?B(pb):C(cam.xy+p/cam.z); vec4 e=texture(efek,p/vec2(1080.,1920.)); c=di(c,e); }
 if(om&&p.y>=f){ float u=(p.y-f)/tebal, m=1.-smoothstep(.55,1.,u+.22*(fb(vec2(X*.012,p.y*.012-T*2.))-.5)); vec3 w=mix(vec3(.20,.88,.92),vec3(.03,.42,.66),clamp(u*1.1,0.,1.)); w+=vec3(1.,1.,.95)*ka(vec2(X*.0020,p.y*.0020-T*.25),T*1.2+3.)*.6;
  float bs=max(smoothstep(24.,0.,abs(p.y-f-14.)),smoothstep(9.,0.,abs(p.y-f-56.-10.*sin(X*.03)))*.7); w=mix(w,vec3(.96,1.,1.),bs); c=mix(c,w,m); }
 vec2 v=(p-vec2(540.,960.))/vec2(760.,1250.); c*=1.-.26*smoothstep(.45,1.5,dot(v,v)); c+=(h1(p+fract(T)*97.)-.5)*.014; c=clamp(c,0.,1.); c=mix(c,c*c*(3.-2.*c),.14); o=vec4(clamp(c,0.,1.),1.);}`;

function mesin(k) {
  const g = k.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false, alpha: false }), sh = (t, s) => { const q = g.createShader(t); g.shaderSource(q, s); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(q)); return q; };
  const P = g.createProgram(); g.attachShader(P, sh(g.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}")); g.attachShader(P, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(P)); g.useProgram(P);
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); const U = n => g.getUniformLocation(P, n), tek = {};
  ["latar", "tokoh", "pantul", "efek", "asli"].forEach((n, i) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); g.uniform1i(U(n), i); tek[n] = i; });
  return { isi(n, src) { g.activeTexture(g.TEXTURE0 + tek[n]); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); },
    gambar(u) { g.viewport(0, 0, k.width, k.height); u = { gulir: 0, ombak: -9999, balik: 0, zb: 1, tembok: -1e5, lat: [60, .26], renang: [0, 0, 0, 0], renang2: [-9999, 0, 0, 0], badan: [0, 0, 0, 0], kotak: [0, 0, 576, 1024], ...u };
      for (const n of ["T", "adegan", "gulir", "ombak", "balik", "zb", "tembok"]) g.uniform1f(U(n), u[n]); g.uniform2f(U("lat"), ...u.lat); g.uniform3f(U("cam"), ...u.cam); for (const n of ["renang", "renang2", "badan", "kotak"]) g.uniform4f(U(n), ...u[n]); g.drawArrays(g.TRIANGLES, 0, 3); g.finish(); } };
}
