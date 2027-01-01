// Procedural PBR maps, baked on the GPU the first time a material asks for them. Every map tiles.
//   A: rgb = albedo multiplier (.5 = unchanged) · a = cavity (1 open … 0 crack)
//   B: rg = tangent normal · b = roughness · a = height
// Each entry only has to write `h` (height 0..1), `al` (albedo multiplier, 1 = unchanged), `ro` (roughness), `cv` (cavity).
export const TILE = `
float ph(vec2 i, vec2 per){ i=mod(i,per); vec3 p=fract(vec3(i.xyx)*.1031+.17); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
float pn(vec2 p, vec2 per){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(ph(i,per),ph(i+vec2(1,0),per),f.x),mix(ph(i+vec2(0,1),per),ph(i+vec2(1,1),per),f.x),f.y); }
float pf(vec2 p, vec2 per){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*pn(p+float(i)*3.,per); p*=2.; per*=2.; a*=.5; } return s/.97; }
float ss(float a,float b,float x){ float t=clamp((x-a)/(b-a),0.,1.); return t*t*(3.-2.*t); }
// scattered soft discs, tileable: returns (distance to rim, id)
vec2 cells(vec2 p, vec2 per, float r0, float r1){ vec2 i=floor(p),f=fract(p); vec2 b=vec2(9.,0.); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 o=vec2(x,y),q=i+o; float k=ph(q+7.,per); vec2 c=o+vec2(ph(q,per),ph(q+31.,per))-f; float d=length(c)-mix(r0,r1,k); if(d<b.x) b=vec2(d,k); } return b; }
`;
// wood grain shared by planks and boards: q.x along the grain
const GRAIN = `
vec4 grain(vec2 u, float rings, float crk){ vec2 q=u; float kd=0.;
  for(int i=0;i<3;i++){ vec2 c=vec2(ph(vec2(i,3),vec2(99)),ph(vec2(i,9),vec2(99))); vec2 d=fract(q-c+.5)-.5; float k=exp(-dot(d*vec2(7.,17.),d*vec2(7.,17.))); q.y+=.030*d.y/abs(d.y+1e-4)*k; kd=max(kd,k); }
  float w=pf(q*vec2(2.,4.),vec2(2.,4.)); float r=.5+.5*sin(6.2832*(q.y*rings+2.4*w)); float fine=pf(vec2(q.x*6.,q.y*110.),vec2(6.,110.)); float mid=pf(vec2(q.x*3.,q.y*34.)+4.,vec2(3.,34.));
  float c1=pn(vec2(q.x*4.,q.y*26.+3.*w),vec2(4.,26.)); float m=ss(.60,.78,pn(q*vec2(3.,9.)+5.,vec2(3.,9.)))*crk; float cr=(1.-ss(.0,.055,abs(c1-.5)))*m;
  return vec4(r*.35+fine*.35+mid*.45, cr, kd, w); }`;
export const MAPDEF = {
  // weathered deck plank: silvery ridges, brown grooves, moss and rain stains
  wood: { fn: GRAIN, k: 3.2, src: `vec4 g=grain(uv,16.,1.); h=clamp(g.x-.75*g.y,0.,1.); cv=1.-.85*g.y; cv*=.62+.38*ss(.25,.60,g.x);
    float st=pf(uv*vec2(2.,4.)+9.,vec2(2.,4.)), sp=pf(uv*vec2(7.,18.)+2.,vec2(7.,18.)); al=vec3(.80+.42*g.x); al=mix(al,al*vec3(.80,.72,.62),ss(.42,.30,g.x)*.8); al=mix(al,al*vec3(.62,.60,.56),ss(.54,.68,st)*.8); al=mix(al,al*vec3(.86,.96,.80),ss(.56,.70,sp)*.5); al=mix(al,al*1.16,ss(.44,.30,st)*.6); al*=1.-.55*g.z*.8; ro=.78-.12*g.x;` },
  // kitchen board: pale, tight straight lines, a few checks
  board: { k: 1.2, src: `float w=.5*pf(uv*vec2(1.,3.),vec2(1.,3.)); vec2 q=uv+vec2(0.,.020*sin(6.2832*uv.x)+.03*w); float band=pf(q*vec2(1.,14.),vec2(1.,14.)), st=pf(q*vec2(2.,60.),vec2(2.,60.)), ln1=pn(q*vec2(3.,90.),vec2(3.,90.)), ln2=pn(q*vec2(4.,44.)+7.,vec2(4.,44.));
    float s1=ss(.70,.80,ln1)*ss(.45,.60,pn(uv*vec2(4.,10.)+3.,vec2(4.,10.))), s2=ss(.76,.84,ln2)*.8; float m=ss(.76,.84,pn(uv*vec2(2.,9.)+5.,vec2(2.,9.))), cr=(1.-ss(.0,.05,abs(pn(vec2(uv.x*2.,q.y*34.),vec2(2.,34.))-.5)))*m*.55;
    h=clamp(.62+.2*st-.35*s1-.3*s2-.8*cr,0.,1.); cv=1.-.88*cr; al=vec3(.90+.20*band); al=mix(al,al*vec3(.93,.84,.72),ss(.50,.66,band)*.6); al*=.95+.10*st; al=mix(al,al*vec3(.78,.64,.50),s1*.75); al=mix(al,al*vec3(.80,.68,.54),s2*.7); al=mix(al,vec3(.36,.25,.18),cr*.9); ro=.62-.1*st;` },
  // deck: painterly plank. long strokes, sun-bleached patches, cracks that follow the grain
  dek: { k: 2.0, src: `float w=pf(uv*vec2(1.,3.),vec2(1.,3.)); vec2 q=uv+vec2(0.,.016*sin(6.2832*uv.x)+.03*w); float st=pf(q*vec2(2.,40.),vec2(2.,40.)), pt=pf(uv*vec2(3.,7.)+2.,vec2(3.,7.)), l1=pn(q*vec2(3.,56.),vec2(3.,56.)); float s1=ss(.68,.80,l1)*ss(.42,.60,pn(uv*vec2(5.,12.)+3.,vec2(5.,12.))); float m=ss(.68,.78,pn(uv*vec2(3.,8.)+5.,vec2(3.,8.))), cr=(1.-ss(.0,.035,abs(pn(vec2(uv.x*4.,q.y*18.),vec2(4.,18.))-.5)))*m;
    h=clamp(.62+.3*st-.4*s1-.9*cr,0.,1.); cv=1.-.9*cr; al=vec3(.88+.26*pt); al*=.90+.20*st; al=mix(al,al*vec3(.70,.60,.50),s1*.8); al=mix(al,al*1.16,ss(.55,.66,pt)*.6); al=mix(al,al*vec3(.76,.72,.68),ss(.46,.34,pt)*.7); al=mix(al,vec3(.34,.27,.21),cr*.6); ro=.78;` },
  // herringbone splint: bands of slats leaning left and right in turn
  hering: { k: 3., src: `vec2 n=vec2(8.,8.); vec2 q=uv*n; float bi=floor(q.x), sd=mod(bi,2.)*2.-1.; vec2 f=vec2(fract(q.x),fract(q.y+sd*fract(q.x)*1.)); float sl=floor(q.y+sd*fract(q.x)); float e=min(f.y,1.-f.y), ex=min(f.x,1.-f.x); float d=ss(.02,.14,e)*ss(.0,.05,ex); float arch=.55+.45*sin(3.1416*f.x); h=d*arch; cv=.30+.70*ss(.0,.45,h); float s=pf(uv*vec2(48.,48.)+vec2(0.,sd*uv.x*48.),vec2(48.,48.)); al=vec3(.76+.32*h)*(.90+.20*s)*(.90+.20*ph(vec2(bi,mod(sl,n.y)),n)); ro=.6;` },
  bark: { fn: GRAIN, k: 5., src: `vec4 g=grain(uv,9.,1.6); float b=pf(uv*vec2(6.,24.),vec2(6.,24.)); h=clamp(g.x*.6+b*.5-.8*g.y,0.,1.); cv=(1.-.9*g.y)*(.45+.55*ss(.28,.55,b)); al=vec3(.62+.75*b); al=mix(al,al*vec3(.72,.62,.55),ss(.5,.35,g.x)); ro=.88;` },
  // unglazed earthenware: throwing lines, pits, burnished patches
  clay: { k: 1.5, src: `float a=pf(uv*vec2(3.,26.),vec2(3.,26.)), b=pf(uv*6.,vec2(6.)), c=pf(uv*28.,vec2(28.)); vec2 p=cells(uv*26.,vec2(26.),.02,.13); float pit=ss(.02,-.05,p.x)*step(.62,p.y); h=clamp(.35*a+.35*b+.3*c-.6*pit,0.,1.); cv=1.-.6*pit;
    al=vec3(.88+.24*b); al*=.90+.2*a; al=mix(al,al*vec3(.80,.72,.66),ss(.55,.70,b)*.7); al=mix(al,al*vec3(1.08,1.03,.94),ss(.42,.30,b)*.8); al*=1.-.35*pit; ro=.58+.25*b;` },
  // rough concrete / hearth stone: pits, chips, aggregate, soot freckles
  stone: { k: 3., src: `float b=pf(uv*5.,vec2(5.)), c=pf(uv*22.,vec2(22.)), e=pf(uv*70.,vec2(70.)); vec2 p=cells(uv*16.,vec2(16.),.03,.20), g=cells(uv*30.,vec2(30.),.05,.2); float pit=ss(.03,-.06,p.x)*step(.45,p.y); float cr=1.-ss(0.,.018,abs(pf(uv*3.+11.,vec2(3.))-.5)); cr*=ss(.5,.6,pf(uv*4.+3.,vec2(4.)));
    h=clamp(.4*b+.4*c+.2*e-.7*pit-.5*cr,0.,1.); cv=1.-.75*pit-.6*cr; al=vec3(.78+.44*b); al*=.86+.28*c; al=mix(al,al*1.25,ss(.0,-.06,g.x)*step(.7,g.y)*.8); al=mix(al,al*vec3(.70,.66,.64),ss(.56,.70,b)*.6); al*=1.-.5*pit-.4*cr; ro=.86;` },
  // blackened iron with rust blooms and scratches
  iron: { k: 1.4, src: `float b=pf(uv*6.,vec2(6.)), c=pf(uv*34.,vec2(34.)); float s=1.-ss(0.,.03,abs(pn(vec2(uv.x*3.+uv.y*3.,uv.y*60.-uv.x*20.),vec2(3.,60.))-.5)); h=.5*b+.5*c; cv=.8+.2*c; al=vec3(.78+.40*b); float r=ss(.56,.72,pf(uv*7.+5.,vec2(7.))); al=mix(al,vec3(2.1,1.25,.78)*(.6+.6*c),r*.62); al+=.35*s*ss(.5,.7,b); ro=mix(.44+.2*c,.85,r);` },
  soil: { k: 6., src: `vec2 a=cells(uv*7.,vec2(7.),.10,.55), b=cells(uv*18.,vec2(18.),.08,.5), c=cells(uv*46.,vec2(46.),.05,.4); float A=ss(.12,-.40,a.x),B=ss(.1,-.32,b.x),C=ss(.1,-.25,c.x); float f=pf(uv*30.,vec2(30.)); h=clamp(.50*A+.32*B+.16*C+.16*f,0.,1.); cv=.35+.65*ss(.10,.62,h); al=vec3(.55+.85*h); al*=.86+.3*f; al=mix(al,al*1.35,step(.93,c.y)*C*.6); ro=.95;` },
  bamboo: { k: .9, src: `float a=pf(uv*vec2(40.,3.),vec2(40.,3.)), b=pf(uv*vec2(5.,6.),vec2(5.,6.)); h=.6*a+.4*b; cv=.88+.12*a; al=vec3(.86+.28*b); al*=.90+.2*a; al=mix(al,al*vec3(.72,.58,.42),ss(.58,.72,b)*.8); al=mix(al,al*vec3(.92,1.02,.78),ss(.42,.28,b)*.6); ro=.42+.2*b;` },
  // woven strips: over/under with real height
  weave: { k: 4., src: `vec2 n=vec2(12.,12.),q=uv*n,i=floor(q),f=fract(q); float o=mod(i.x+i.y,2.); vec2 e=min(f,1.-f); float across=o>.5?e.y:e.x, along=o>.5?f.x:f.y; float d=ss(.02,.16,across); float arch=.45+.55*sin(3.1416*along); h=d*arch; cv=.25+.75*ss(.0,.5,h); float s=pf(o>.5?vec2(uv.x*20.,uv.y*120.):vec2(uv.x*120.,uv.y*20.),o>.5?vec2(20.,120.):vec2(120.,20.)); al=vec3(.72+.36*h)*(.84+.32*s)*(.88+.24*ph(i,n)); ro=.6;` },
  // brushed steel
  steel: { k: .35, src: `float a=pf(uv*vec2(3.,160.),vec2(3.,160.)), b=pf(uv*4.,vec2(4.)); h=a; cv=1.; al=vec3(.95+.10*a); al*=.94+.12*b; ro=.24+.14*a+.10*b;` },
  // crustacean shell: freckles and faint growth lines
  shell: { k: .8, src: `float a=pf(uv*5.,vec2(5.)), b=pf(uv*20.,vec2(20.)); vec2 c=cells(uv*24.,vec2(24.),.02,.22); float d=ss(.04,-.08,c.x)*step(.55,c.y); h=.5*a+.4*b+.2*d; cv=1.; al=vec3(.84+.32*a); al*=.90+.2*b; al=mix(al,al*vec3(.66,.66,.70),d*.8); ro=.26+.18*b;` },
  // leaf: x across (0..1), y stem → tip. Branching veins, puffed cells between them.
  leaf: { k: 2.6, clamp: true, src: `float x=uv.x*2.-1., ax=abs(x), y=uv.y; float sd=sign(x); float wr=.02*(pn(uv*9.,vec2(9.))-.5)*2.; float mid=ss(.055*(1.15-y),.02*(1.15-y),ax);
    float t=(y-.42*ax-.10*ax*ax+wr)*5.6+(sd>0.?.0:.45); float fr=fract(t)-.5; float w=mix(.13,.035,ax); float v1=ss(w,w*.45,abs(fr))*ss(1.02,.86,ax)*step(0.,t); float cellx=ax*5.+t*.35; float v2=ss(.10,.03,abs(fract(cellx+.6*fr)-.5))*ss(.10,.30,abs(fr)+.12)*.55; float v3=ss(.55,.62,pf(uv*22.,vec2(22.)))*.25;
    float puff=(1.-pow(abs(fr)*2.,2.))*.0+pow(1.-abs(abs(fr)-.27)/.27,2.)*.0+ss(0.,.35,.5-abs(abs(fr)-.0))*.0; float cell=ss(.03,.34,abs(fr)); h=clamp(.30+.55*cell-.34*v2-.12*v3+.05,0.,1.); h=mix(h,.12,v1); h=mix(h,.9,mid*.0); cv=.72+.28*cell; float m=pf(uv*vec2(4.,5.),vec2(4.,5.));
    al=vec3(.86+.30*m); al*=.94+.09*cell; vec3 pale=vec3(1.75,1.72,1.55); al=mix(al,pale*.9,v1*.72*(1.-.5*ax)); al=mix(al,al*1.16,v2*.8); al=mix(al,pale*1.12,mid); ro=.46+.2*m;` },
  skin: { k: .5, src: `float a=pf(uv*7.,vec2(7.)), b=pf(uv*40.,vec2(40.)); h=.5*a+.5*b; cv=1.; al=vec3(.95+.10*a); al=mix(al,al*vec3(1.03,.90,.84),ss(.5,.7,a)*.6); ro=.55+.1*b;` },
};
export const bakeSrc = d => `precision highp float; layout(location=0) out vec4 oA; layout(location=1) out vec4 oB; in vec2 vUv; uniform float uPx;
${TILE}${d.fn || ''}
void mat(in vec2 uv, out float h, out vec3 al, out float ro, out float cv){ h=.5; al=vec3(1.); ro=.6; cv=1.; ${d.src} }
void main(){ float h,r,c,q0,q1; vec3 a,b; mat(vUv,h,a,r,c); float hx,hy; mat(vUv+vec2(uPx,0.),hx,b,q0,q1); mat(vUv+vec2(0.,uPx),hy,b,q0,q1);
  vec2 g=vec2(hx-h,hy-h)*${(d.k || 2).toFixed(2)}*6.; vec3 n=normalize(vec3(-g,1.)); oA=vec4(clamp(a*.5,0.,1.),clamp(c,0.,1.)); oB=vec4(n.xy*.5+.5,clamp(r,0.,1.),h); }`;
// noise sheet: r value noise · g the same shifted (two slices make cheap 3-D noise) · b fbm · a fbm shifted. 64 cells per tile.
export const NOISESHEET = `precision highp float; layout(location=0) out vec4 o; in vec2 vUv; ${TILE}
float f3(vec2 p){ return .55*pn(p,vec2(64.))+.3*pn(p*2.+3.,vec2(128.))+.15*pn(p*4.+7.,vec2(256.)); }
void main(){ vec2 p=vUv*64., q=p+vec2(37.,17.); o=vec4(pn(p,vec2(64.)),pn(q,vec2(64.)),f3(p),f3(q)); }`;
// canopy light: 1 = open sky, 0 = leaf. Projected along the sun it dapples the set and cuts the light shafts.
export const GOBO = `precision highp float; layout(location=0) out vec4 o; in vec2 vUv; ${TILE}
void main(){ float s=0.; for(int k=0;k<3;k++){ float n=5.+float(k)*3.; vec2 p=vUv*n, i=floor(p), f=fract(p); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 e=vec2(x,y),q=i+e+float(k)*17.; float h=ph(q,vec2(n)+0.); float den=pn((i+e)*4./n+float(k),vec2(4.)); if(h>den*1.35-.12) continue; float a=6.283*ph(q+5.,vec2(n)); vec2 c=e+.2+.6*vec2(ph(q+2.,vec2(n)),ph(q+3.,vec2(n)))-f; c=mat2(cos(a),-sin(a),sin(a),cos(a))*c; float w=.30*(1.-pow(abs(c.x)/.72,2.)); s=max(s,ss(-.02,.05,w-abs(c.y))); } } o=vec4(1.-s); }`;
