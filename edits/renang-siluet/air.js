// Air, langit, cahaya: satu shader untuk dua sudut kamera, plus sapuan ombak dari video asli ke dunia siluet.
const FS = `#version 300 es
precision highp float; out vec4 o;
uniform float T, adegan, gulir, ombak; uniform vec3 cam; uniform vec4 renang, badan; uniform sampler2D latar, tokoh, pantul, efek, asli;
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
 vec2 b1=(p-renang.xy+vec2(66.,0.))/vec2(112.,2.6),b2=(p-badan.xy-vec2(0.,1.))/vec2(58.,3.4); float bn=ns(vec2(p.x*.16-T*1.5,p.y*.5+T*2.)); float fo=max(smoothstep(1.,.2,length(b1))*step(652.,p.y)*smoothstep(.30,.65,bn),smoothstep(1.,.5,length(b2))*smoothstep(.18,.55,bn)); c=mix(c,vec3(.88,1.,.98),fo*.85); return c;}
vec3 A(vec2 p0){ vec2 p=p0; p.y+=(p0.y>700.&&p0.y<722.)?sin(p0.x*.24+T*4.)*.9*smoothstep(700.,714.,p0.y):0.; vec3 c=p.y<652.?duniaA(p):airA(p); vec2 q=p/vec2(576.,1024.); vec4 a=tx(tokoh,q);
 float r=a.a*(1.-tx(tokoh,q+vec2(3.2,-2.2)/vec2(576.,1024.)).a),l=a.a*(1.-tx(tokoh,q+vec2(-2.6,1.2)/vec2(576.,1024.)).a);
 vec3 t=a.rgb+a.a*vec3(.03,.42,.46)*exp(-max(0.,badan.y-p.y)*.026)*.55; c=c*(1.-a.a)+t; c+=vec3(1.,.55,.36)*r*.85+vec3(.16,.72,.78)*l*.55*smoothstep(520.,680.,p.y); return c;}

// ---- B: setengah di bawah air, kamera ikut berenang. p dalam piksel layar ----
const float Y0=1010.; const float DS=392.;
float muka(float x){float w=x+gulir;return Y0+9.*sin(w*.0052+T*1.7)+5.*sin(w*.0123-T*2.3)+2.6*sin(w*.031+T*3.9)-15.*exp(-pow((x-renang.x-150.)/80.,2.))+9.*exp(-pow((x-renang.x+120.)/150.,2.));}
vec3 B(vec2 p){ float W=muka(p.x),wx; vec3 c; float d=p.y-W;
 vec2 rq=d>0.?vec2(sin(p.y*.045+T*3.2)*2.4+sin(p.y*.11-T*4.)*.9,0.):vec2(0.); vec4 a=tx(tokoh,(p+rq)/vec2(1080.,1920.));
 if(d<0.){ c=langit(vec2(p.x/1080.,p.y/1015.),gulir*.00012); vec2 b=vec2(p.x+gulir*.26+60.,p.y-(Y0-1000.)); c=di(c,tx(latar,b/vec2(2600.,1000.)));
  float r=a.a*(1.-tx(tokoh,(p+vec2(3.,-6.))/vec2(1080.,1920.)).a); c=di(c,a)+vec3(1.,.60,.40)*r*.9+a.a*vec3(.05,.40,.42)*exp(d*.022)*.6;
  c+=vec3(1.,.72,.5)*exp(d*.05)*.10; }
 else { float s=max(.55,(p.y-Y0)/DS), dl=clamp(d/900.,0.,1.); wx=(p.x-540.)/s+540.+gulir; float dinding=step(p.y,Y0+DS*.55);
  c=mix(vec3(.10,.80,.82),vec3(.015,.27,.46),smoothstep(0.,.62,dl)); vec2 g; float pj;
  if(dinding>.5){ g=vec2(wx/118.,(p.y-Y0)/64.); vec2 q=abs(fract(g)-.5); c*=1.-.16*max(smoothstep(.47,.495,q.x),smoothstep(.45,.49,q.y));
   c+=vec3(.5,1.,.92)*ka(vec2(wx*.0021,p.y*.0030),T*.6+9.)*.38; }
  else { float iz=1./s; g=vec2(wx/118.,iz*4.2); vec2 q=abs(fract(g)-.5),fw=fwidth(g); vec2 ln=smoothstep(.5-fw*1.4-.018,.5-fw*.4-.010,q); c=mix(c,vec3(.03,.40,.56),.35); c*=1.-.24*max(ln.x,ln.y)*smoothstep(3.4,1.2,s);
   float lj=smoothstep(.045,.03,abs(iz-1.)); c=mix(c,vec3(.02,.15,.36),lj*.75); // garis lintasan
   vec2 sh=vec2((wx-gulir-renang.x+90.)/330.,(iz-1.)/.10); c*=1.-.42*exp(-dot(sh,sh)); vec2 s2=vec2((wx-badan.x)/70.,(iz-1./.70)/.10); c*=1.-.40*exp(-dot(s2,s2));
   float k=ka(vec2(wx*.00165,iz*1.15),T*.62+31.); c+=vec3(.62,1.,.93)*k*.80*smoothstep(2.6,.6,s); }
  for(int i=-1;i<3;i++){float L=floor((gulir)/760.)*760.+float(i)*760.+200.; vec2 q=vec2((p.x-540.)/.55+540.+gulir-L,(p.y-Y0-120.)/.55); float r=length(q*.55); c+=vec3(.75,1.,.92)*(exp(-r*.018)*.42+smoothstep(21.,17.,r)*.75);} // lampu kolam
  float sn=(p.x+gulir*.8)+(p.y-Y0)*.42, ry=ns(vec2(sn*.011,T*.35))*ns(vec2(sn*.027+7.,T*.55)); c+=vec3(.55,.98,.90)*smoothstep(.16,.62,ry)*exp(-d*.0030)*.62; // berkas cahaya
  c=mix(c,vec3(.03,.10,.28),.55*smoothstep(520.,960.,d));
  float r=a.a*(1.-tx(tokoh,(p+rq+vec2(-1.,-7.))/vec2(1080.,1920.)).a), b=a.a*(1.-tx(tokoh,(p+rq+vec2(0.,6.))/vec2(1080.,1920.)).a);
  vec3 t=mix(a.rgb,vec3(.03,.33,.48)*a.a,.16+.10*dl); float bl=ka(vec2((p.x+gulir)*.0030,p.y*.0036),T*.6+4.); t+=a.a*vec3(.30,.85,.85)*bl*.20*exp(-d*.006);
  c=c*(1.-a.a)+t+vec3(.55,1.,.95)*r*.80+vec3(.05,.45,.55)*b*.30;
  float bw=exp(-d*.050); c+=vec3(.55,1.,.95)*bw*(.20+.55*ka(vec2((p.x+gulir)*.0034,.3+d*.004),T*.8+2.)); }
 float ek=renang.x-p.x, bus=smoothstep(130.,330.,ek)*exp(-max(0.,ek-330.)*.0022); float nb=fb(vec2((p.x+gulir)*.020,p.y*.030-T*.6)); float tb=30.*bus;
 float busa=smoothstep(.0,.35,nb-.30-abs(d-3.)/max(tb,1.)*.5)*bus; c=mix(c,vec3(.90,1.,.99),busa*.85);
 c=mix(c,vec3(.92,1.,.98),smoothstep(3.6,1.2,abs(d))*.9); return c;}

void main(){ vec2 p=vec2(gl_FragCoord.x,1920.-gl_FragCoord.y); vec3 c; float X=p.x;
 float f=ombak+38.*sin(X*.0076+T*9.)+17.*sin(X*.0171-T*12.), tebal=250.+40.*sin(X*.011-T*7.), g=f+tebal; bool om=ombak>-600.&&ombak<2100.;
 if(om&&p.y<f){ c=texture(asli,p/vec2(1080.,1920.)).rgb; }
 else { c=adegan<.5?A(cam.xy+p/cam.z):B(p); vec4 e=texture(efek,p/vec2(1080.,1920.)); c=di(c,e); }
 if(om&&p.y>=f){ float u=(p.y-f)/tebal, m=1.-smoothstep(.55,1.,u+.22*(fb(vec2(X*.012,p.y*.012-T*2.))-.5)); vec3 w=mix(vec3(.20,.88,.92),vec3(.03,.42,.66),clamp(u*1.1,0.,1.)); w+=vec3(1.,1.,.95)*ka(vec2(X*.0020,p.y*.0020-T*.25),T*1.2+3.)*.6;
  float bs=max(smoothstep(24.,0.,abs(p.y-f-14.)),smoothstep(9.,0.,abs(p.y-f-56.-10.*sin(X*.03)))*.7); w=mix(w,vec3(.96,1.,1.),bs); c=mix(c,w,m); }
 vec2 v=(p-vec2(540.,960.))/vec2(760.,1250.); c*=1.-.26*smoothstep(.45,1.5,dot(v,v)); c+=(h1(p+fract(T)*97.)-.5)*.014; c=clamp(c,0.,1.); c=mix(c,c*c*(3.-2.*c),.14); o=vec4(clamp(c,0.,1.),1.);}`;

function mesin(k) {
  const g = k.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false, alpha: false }), sh = (t, s) => { const q = g.createShader(t); g.shaderSource(q, s); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(q)); return q; };
  const P = g.createProgram(); g.attachShader(P, sh(g.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}")); g.attachShader(P, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(P)); g.useProgram(P);
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); const U = n => g.getUniformLocation(P, n), tek = {};
  ["latar", "tokoh", "pantul", "efek", "asli"].forEach((n, i) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); g.uniform1i(U(n), i); tek[n] = i; });
  return { isi(n, src) { g.activeTexture(g.TEXTURE0 + tek[n]); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); },
    gambar(u) { g.viewport(0, 0, k.width, k.height); for (const n of ["T", "adegan", "gulir", "ombak"]) g.uniform1f(U(n), u[n]); g.uniform3f(U("cam"), ...u.cam); g.uniform4f(U("renang"), ...u.renang); g.uniform4f(U("badan"), ...u.badan); g.drawArrays(g.TRIANGLES, 0, 3); g.finish(); } };
}
