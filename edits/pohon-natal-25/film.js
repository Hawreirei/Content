// "Pohon Natal 25 baris": 1+2+...+25 = 25 x 26 : 2 = 325
import * as E from './engine.js';
const {W,H,PH,PUSH,INK,GR,LG,BG,GY,cl,io,out,back,p,mix,use,at,line,disc,ring,box,txt,ground,man,walk,pill,caps,kin,dim}=E;
// Potongan sumber [mulai, selesai] dalam detik rekaman; jeda panjang dipendekkan tepat saat panel bergerak.
export const CUTS=[[1.95,12.15],[12.6,19.1],[19.65,31.85],[32.6,37.3]];
export const DUR=CUTS.reduce((m,[a,b])=>m+b-a,0);
const src=t=>{for(const[a,b]of CUTS){if(t<b-a)return a+t;t-=b-a}return CUTS.at(-1)[1]-.04};
export const srcFrame=t=>Math.min(1152,Math.max(1,Math.floor(src(t)*30+1e-4)+1));
// Panel: [buka, tutup]
export const PANEL=[[.1,8.65],[10.1,13.85],[16.58,28.75]];
const pk=t=>{let k=0;for(const[a,b]of PANEL)k=Math.max(k,io(p(t,a,.37))*(1-io(p(t,b,.37))));return k};
const w=(s)=>s.split(' ').map(z=>{const i=z.lastIndexOf('@');return{w:z.slice(0,i),t:+z.slice(i+1)}});
const C=(t0,t1,...l)=>({t0,t1,ln:l.map(w)});
export const CAPS=[
 C(.12,1.2,'Pohon@.19 Natal@.42 ini@.63 punya@.81'),C(1.2,3.22,'25@1.23 baris@1.65 lampu.@2.21'),
 C(3.22,5.16,'Baris@3.32 pertama@3.55 1@3.8 lampu,@4.17'),C(5.16,7.0,'baris@5.26 kedua@5.45 2@5.83 lampu,@6.0'),
 C(7.0,9,'terus@7.1 sampai@7.3','baris@7.5 ke-25.@7.95'),
 C(10.2,12.7,'Cukup@10.52 25@10.78 ×@11.1 26,@11.54'),C(12.7,14.3,'lalu@12.81 bagi@13.0 2.@13.42'),
 C(16.8,18.14,'Kenapa@17.04 begitu?@17.25'),C(18.14,19.44,'Gabungkan@18.24 dengan@18.5','pohon@18.72 kembar@19.19'),C(19.44,20.74,'yang@19.49 dibalik.@19.67'),
 C(20.74,23.02,'Setiap@20.88 baris@21.09','jadi@21.6 26@21.75 lampu@22.35'),C(23.02,25.36,'dan@23.1 ada@23.29 25@23.55 baris.@23.95'),
 C(25.36,27.08,'Jadi,@25.48 karena@25.65 itu@25.97','ada@26.21 2@26.37 pohon,@26.57'),C(27.08,29.2,'maka@27.13 hasilnya@27.6','dibagi@27.83 2.@28.19')];
export const PILLS=[{t:-1,s:'POHON NATAL'},{t:1.2,s:'25 BARIS LAMPU'},{t:3.3,s:'BARIS PERTAMA'},{t:5.26,s:'BARIS KEDUA'},{t:7.1,s:'SAMPAI BARIS KE-25'},{t:9.5,s:'CARA CEPAT'},{t:12.81,s:'LALU BAGI 2'},{t:16,s:'KENAPA BEGITU?'},{t:18.5,s:'POHON KEMBAR'},{t:19.67,s:'DIBALIK'},{t:20.88,s:'SETIAP BARIS 26 LAMPU'},{t:23.29,s:'ADA 25 BARIS'},{t:26.0,s:'ADA 2 POHON'},{t:27.83,s:'DIBAGI 2'}];
const R=(size,s)=>({size,words:w(s)});
export const KIN=[
 {t0:9.12,t1:10.08,y:300,gap:26,rows:[R(64,'TOTALNYA@9.15'),R(168,'BERAPA?@9.45')]},
 {t0:14.38,t1:16.56,y:244,gap:22,rows:[R(60,'HASILNYA@14.42'),R(212,'325@15.05'),R(84,'LAMPU@15.66')]},
 {t0:29.22,t1:99,y:236,gap:36,rows:[R(56,'KALAU@29.28 POHONNYA@29.42'),R(156,'40@29.98 BARIS,@30.2'),R(64,'LAMPUNYA@31.16 BERAPA?@31.42'),R(64,'TULIS@32.45 DI@32.62 KOMEN@32.74')]}];
// --- pohon lampu ---
const N=25,D=10.6,TOP=304;
const row=(x0,y,n,d,col,r=.46)=>{for(let j=0;j<n;j++)disc(x0+j*d,y,d*r,col)};
const tri=(cx,cy,o={})=>{const{d=D,col=INK,rot=0,n=N,s=1,a=1,on}=o;at(cx,cy,s,()=>{for(let i=1;i<=n;i++){const y=(i-(N+1)/2)*d;row(-(i-1)/2*d,y,i,d,on?on(i):col)}},rot,a)};
const CY=TOP+12*D+D/2;
const bracket=(x,y0,y1,dir,k)=>{const m=(y0+y1)/2,h=(y1-y0)/2*k;if(k>0)line([[x+dir*14,m-h],[x,m-h],[x,m+h],[x+dir*14,m+h]],5,GR)};
const star=(x,y,r,col,rot=0)=>at(x,y,1,c=>{c.fillStyle=col;c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath();c.fill()},rot);
function fir(x,s,t,a=1){at(x,GY,s,c=>{c.fillStyle=INK;c.fillRect(-15,-34,30,34);for(const[y,h,b]of[[-30,104,118],[-98,92,92],[-160,76,66]]){c.beginPath();c.moveTo(0,y-h);c.lineTo(b,y);c.lineTo(-b,y);c.closePath();c.lineJoin='round';c.lineWidth=14;c.strokeStyle=BG;c.stroke();c.lineWidth=6;c.strokeStyle=INK;c.stroke();c.fill()}
  [[-62,-46],[-20,-52],[24,-44],[66,-48],[-40,-108],[4,-116],[42,-106],[-18,-172],[20,-170]].forEach((q,i)=>disc(q[0],q[1],7.5,(Math.floor(t*4)+i)%3?'#fff':GR));star(0,-244,24,GR,Math.sin(t*3)*.12)},0,a)}
const point=(t,k=1)=>({aR:[mix(12,112,k)+Math.sin(t*5)*4,mix(4,8,k)],aL:[-14,-4]});
function s1(t){ // pohon -> 25 baris
  man(250,GY,250,{...point(t,out(p(t,.45,.3))),s:back(p(t,.05,.35))});
  const m=p(t,1.2,.3);fir(600,back(p(t,.2,.4))*(1-.12*m),t,1-m);
  if(m>0){const n=Math.floor(mix(1,25,io(p(t,1.25,.95))));tri(600,CY,{n,a:cl(m*2)});
    bracket(772,TOP,TOP+24*D+D,-1,out(p(t,1.35,.5)));txt(String(n),842,CY+22,96,INK);txt('baris',842,CY+64,38,GR)}}
function s2(t){ // baris 1, 2, ... 25
  const g=io(p(t,7.15,1.15)),z=io(p(t,3.02,.32));const d=mix(mix(D,96,z),D,g);
  const n=t<3.2?Math.max(1,Math.round(mix(25,1,z))):t<5.26?1:t<7.15?2:Math.min(25,Math.max(2,Math.floor((GY-TOP)/(d*.985))));
  man(250,GY,250,point(t));
  use2.save();use2.beginPath();use2.rect(0,0,W,GY-1);use2.clip();const y=i=>TOP+d*.5+(i-1)*d*mix(1,.98,z),born={1:3.62,2:5.6};
  for(let i=1;i<=n;i++)for(let j=0;j<i;j++){let s=1;if(t>3.4&&t<7.2)s=back(p(t,(born[i]||0)+j*.18,.28));const X=600+(j-(i-1)/2)*d;
    if(z>=1&&g<=0&&i<=2){const b=(born[i])+j*.18,q=p(t,b,.5);if(q>0&&q<1)ring(X,y(i),d*mix(.42,.62,out(q)),5*(1-q),GR)}
    disc(X,y(i),d*mix(.46,.38,z*(1-g))*s,INK)}
  use2.restore();if(z>=1&&g<.05)for(const[i,b]of[[1,3.8],[2,5.83]])at(812,y(i)+4,back(p(t,b,.25)),()=>{txt(String(i),0,26,80,INK)},0,1-g*20);
  if(g>=.05){const q=cl((g-.05)*6);at(842,CY,1,()=>{txt(String(n),0,22,96,INK);txt('baris',0,64,38,GR)},0,q);bracket(772,TOP,TOP+25*D,-1,q)}}
function s3(t){ // 25 x 26 : 2
  const T=[[415,10.78,'25',158,INK,'#fff'],[538,11.1,'×'],[660,11.54,'26',158,INK,'#fff'],[782,13.0,'÷'],[886,13.42,'2',112,BG,INK]];let hop=0;
  for(const[x,b,s,ww,f,g]of T){const q=p(t,b-.12,.26);if(q<=0)continue;const y=mix(-300,0,q*q),sq=ww?1-.16*Math.sin(Math.PI*p(t,b+.14,.2)):1;if(ww)hop+=Math.sin(Math.PI*p(t,b+.14,.24))*16;
    if(ww)at(x,GY+y,1,c=>{c.scale(2-sq,sq);box(-ww/2,-146,ww,146,22,f,INK,6);txt(s,0,-40,98,g,'center',800)});else at(x,GY-72,back(q),()=>txt(s,0,28,84,INK,'center',800))}
  man(232,GY-hop,250,{...point(t,out(p(t,10.5,.3)))})}
function s4(t){ // kenapa
  const go=io(p(t,18.2,.4));if(t<=18.6)tri(mix(600,430,go),CY);
  man(mix(250,170,go),GY,250,{aL:[-14,-4],aR:[mix(24,100,go),mix(142,10,go)],head:[Math.sin(t*3)*2,0]});
  at(mix(332,300,go),352,back(p(t,17.0,.3))*(1-p(t,18.15,.2)),()=>txt('?',0,30,104,GR,'center',800),Math.sin(t*4)*.12);
  if(t>18.6){const k=io(p(t,18.62,.5)),r=io(p(t,19.64,.45)),l=io(p(t,20.2,.3)),X=mix(430,531,l);
    tri(mix(mix(430,745,k),X+13*D,l),CY,{col:GR,rot:Math.PI*r,a:cl(k*3),s:1-.28*Math.sin(Math.PI*r)});
    tri(X,CY);
    const e=io(p(t,18.75,.45));man(mix(1180,mix(935,960,l),e),GY,250,{col:GR,flip:-1,...(e<1?walk(t):point(t))});man(170,GY,250,{aR:[100,10],aL:[-14,-4]})}}
function s5(t){ // 26 per baris, 25 baris
  const k=io(p(t,20.72,.36)),un=io(p(t,25.4,.4)),sh=k*(1-un),X=531,x0=600-12.5*D;
  const hl=p(t,21.35,.2)*(1-p(t,22.95,.15)),cur=1+Math.floor(24.9*io(p(t,21.5,1.35))),cnt=Math.floor(mix(0,25,io(p(t,23.3,.95))));
  const c2=p(t,23.15,.15)*(1-p(t,24.45,.2));
  for(let i=1;i<=N;i++){const x=mix(X-(i-1)/2*D,x0,sh),y=CY+(i-13)*D;let a=1;if(hl>0)a=i===cur?1:1-.78*hl;if(c2>0)a=i<=cnt?1:1-.78*c2;
    at(0,0,1,()=>{row(x,y,i,D,INK);row(x+i*D,y,N+1-i,D,GR)},0,a)}
  const A=1-cl(un*2.5);if(hl>0)at(0,0,1,()=>{const y=CY+(cur-13)*D;line([[x0+26*D+4,y],[x0+26*D+34,y]],5,INK)},0,hl);
  at(832,CY,back(p(t,21.75,.28)),()=>{txt('26',0,22,96,INK);txt('lampu',0,64,38,GR)},0,A);
  bracket(x0-22,TOP,TOP+25*D,1,out(p(t,23.25,.4))*A);at(374,CY,back(p(t,23.5,.28)),()=>{txt(String(Math.max(1,cnt)),0,22,96,INK);txt('baris',0,64,38,GR)},0,A);
  man(170,GY,250,{...point(t),aR:[mix(100,150,p(t,23.3,.2)*(1-p(t,24.6,.3))),10]});man(960,GY,250,{col:GR,flip:-1,aL:[-14,-4],aR:[mix(100,14,k*(1-io(p(t,25.6,.25)))),8]})}
function s6(t){ // dua pohon, buang satu
  const k=io(p(t,25.85,.45)),g=io(p(t,28.12,.5)),X=mix(531,400,k),r=1-io(p(t,25.95,.45));
  const pop=1+.07*Math.sin(Math.PI*p(t,26.37,.3)),Y=mix(531+13*D,720,k)+g*620;
  tri(Y,CY,{col:GR,rot:Math.PI*r,s:pop*(1-.28*Math.sin(Math.PI*r))});tri(X,CY,{s:pop});
  const q=back(p(t,26.4,.3))*(1-p(t,27.7,.15));if(q>0)at(560,CY,q,()=>txt('+',0,32,96,INK,'center',800));
  const cut=io(p(t,27.8,.25));if(cut>0)at(0,0,1,()=>line([[560,TOP-6],[560,mix(TOP-6,GY-10,cut)]],7,INK),0,1-p(t,28.3,.15));
  at(700,CY,back(p(t,28.4,.28)),()=>{txt('325',0,22,120,INK,'center',800);txt('lampu',0,68,42,GR)});
  man(170,GY,250,{...point(t)});const a=g>0?walk(t,1,2.6):point(t+1);man(960+g*620,GY,250,{col:GR,flip:g>0?1:-1,...a})}
let use2;export function draw(c,t,f){use(c);use2=c;const k=pk(t);let z=1;c.fillStyle='#111';c.fillRect(0,0,W,H);
  c.drawImage(f,0,PUSH*k,W,H);
  let dk=0;for(const q of KIN)dk=Math.max(dk,p(t,q.t0-.12,.1)*(1-p(t,q.t1-.02,.14)));dim(dk);
  c.save();c.globalAlpha=.78;c.font='34px Lilita';c.letterSpacing='5px';c.textAlign='left';c.fillStyle='#fff';c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=8;c.fillText('HAWREIREI',54,1640);c.restore();
  for(const q of KIN)if(t>=q.t0-.1&&t<q.t1+.15)kin(t,q);
  if(k>0){c.save();c.translate(0,-PH*(1-k));c.fillStyle=BG;c.fillRect(0,0,W,PH);c.beginPath();c.rect(0,0,W,PH);c.clip();ground(1,90,990);
    (t<3.02?s1:t<9.5?s2:t<15?s3:t<20.72?s4:t<25.85?s5:s6)(t);pill(t,PILLS);caps(t,CAPS);c.restore()}}
