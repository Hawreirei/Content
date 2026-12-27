// Piktogram panel engine: rekaman bicara + panel putih berisi piktogram hitam-putih.
export const W=1080,H=1920,PH=768,PUSH=288,INK='#000',GR='#B8B8B8',LG='#DCDCDC',BG='#FDFDFD',GY=572;
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const io=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
export const out=x=>1-Math.pow(1-cl(x),3);
export const back=x=>{x=cl(x);const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
export const p=(t,a,d=.35)=>cl((t-a)/d);
export const mix=(a,b,k)=>a+(b-a)*k;
let c;export const use=x=>{c=x};
export const at=(x,y,s,fn,r=0,a=1)=>{if(s<=.001||a<=.001)return;c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate(r);c.scale(s,s);fn(c);c.restore()};
export const line=(pts,w,col=INK)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()};
export const disc=(x,y,r,col=INK)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,Math.max(0,r),0,7);c.fill()};
export const ring=(x,y,r,w,col=INK)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,Math.max(0,r),0,7);c.stroke()};
export const box=(x,y,w,h,r,fill,stroke,lw=5)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}};
export const txt=(s,x,y,size,col=INK,al='center',wt=700)=>{c.font=`${wt} ${size}px Outfit`;c.textAlign=al;c.textBaseline='alphabetic';c.fillStyle=col;c.fillText(s,x,y)};
export const ground=(a=1,x0=150,x1=930)=>{const m=(x0+x1)/2,h=(x1-x0)/2*a;if(a>0)line([[m-h,GY+3],[m+h,GY+3]],5)};
// Tokoh. Sudut derajat: 0 = lurus ke bawah, positif = ke kanan layar. a = [bahu,siku] kiri/kanan, l = [pinggul,lutut].
export function man(x,y,h,o={}){
  const {aL=[-12,-4],aR=[12,4],lL=[-3,0],lR=[3,0],s=1,alpha=1,col=INK,lean=0,head=[0,0],flip=1,hold}=o;
  at(x,y,s*h/260,()=>{c.scale(flip,1);c.rotate(lean*Math.PI/180);
    const D=Math.PI/180,seg=(ox,oy,a1,l1,a2,l2)=>{const x1=ox+Math.sin(a1*D)*l1,y1=oy+Math.cos(a1*D)*l1;return[[ox,oy],[x1,y1],[x1+Math.sin((a1+a2)*D)*l2,y1+Math.cos((a1+a2)*D)*l2]]};
    const hip=-112,sh=-186;
    for(const[L,ox]of[[lL,-14],[lR,14]])line(seg(ox,hip,L[0],50,L[1],48),25,col);
    c.fillStyle=col;c.beginPath();c.roundRect(-38,sh-14,76,104,[34,34,14,14]);c.fill();
    disc(head[0],-232+head[1],28,col);
    for(const[A,ox]of[[aL,-31],[aR,31]]){const q=seg(ox,sh+8,A[0],42,A[1],42);line(q,29,BG);line(q,19,col)}
    c.fillStyle=col;c.beginPath();c.roundRect(-26,sh-12,52,40,20);c.fill();
    if(hold)hold(c)},0,alpha)}
export const walk=(t,k=1,f=1.9)=>{const s=Math.sin(t*Math.PI*f)*k;return{lL:[24*s,s<0?26*k:6*k*-1],lR:[-24*s,s>0?26*k:-6*k],aL:[-26*s,14*k],aR:[26*s,14*k]}};
export function pill(t,list){let i=-1;list.forEach((q,j)=>{if(t>=q.t)i=j});if(i<0)return;const q=list[i],k=back(p(t,q.t,.28));
  c.font='700 33px Outfit';c.letterSpacing='.5px';const w=c.measureText(q.s).width+58,pw=i?c.measureText(list[i-1].s).width+58:w;const ww=mix(pw,w,k);
  box(W/2-ww/2,214,ww,62,31,INK);c.save();c.beginPath();c.roundRect(W/2-ww/2,214,ww,62,31);c.clip();txt(q.s,W/2,257+(1-out(p(t,q.t,.22)))*34,33,'#fff');c.restore();c.letterSpacing='0px'}
// Caption: {ln:[[{w,t}...],[...]],t0,t1}
export function caps(t,list){const q=list.find(z=>t>=z.t0&&t<z.t1);if(!q)return;const S=62,n=q.ln.length,y0=n>1?655:690;c.save();c.globalAlpha*=out(p(t,q.t0,.1));
  q.ln.forEach((L,i)=>{c.font=`700 ${S}px Outfit`;const s=L.map(z=>z.w).join(' ');const w=c.measureText(s).width;const k=Math.min(1,900/w);let x=W/2-w*k/2;const y=y0+i*66;
    for(const z of L){const a=p(t,z.t,.07);const g=Math.round(184*(1-a));txt(z.w,x,y,S*k,`rgb(${g},${g},${g})`,'left');c.font=`700 ${S*k}px Outfit`;x+=c.measureText(z.w+' ').width}});c.restore()}
// Teks besar: rows=[{size,words:[{w,t}]}], y = garis dasar baris pertama
export function kin(t,q){const a=out(p(t,q.t0-.05,.12))*(1-p(t,q.t1,.12));if(a<=0)return;c.save();c.globalAlpha*=a;c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=22;c.shadowOffsetY=4;let y=q.y;
  q.rows.forEach((r,i)=>{if(i)y+=r.size*.80+(q.gap??22);c.font=`800 ${r.size}px Outfit`;const sp=c.measureText(' ').width*(r.size>90?1.1:1.45);const ws=r.words.map(z=>c.measureText(z.w).width);const tw=ws.reduce((m,v)=>m+v,0)+sp*(ws.length-1);const f=Math.min(1,960/tw);let x=W/2-tw*f/2;
    r.words.forEach((z,j)=>{const k=p(t,z.t,r.size>90?.2:.14);if(k>0){const s=r.size>90?mix(1.22,1,out(k)):mix(.6,1,back(k));at(x+ws[j]*f/2,y-r.size*.35*f,s,()=>{txt(z.w,0,r.size*.35*f,r.size*f,'#fff','center',800)},0,cl(k*2.5))}x+=(ws[j]+sp)*f})});c.restore()}
export function dim(k){if(k<=0)return;const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(12,10,10,${.62*k})`);g.addColorStop(.32,`rgba(12,10,10,${.42*k})`);g.addColorStop(.6,`rgba(12,10,10,${.22*k})`);g.addColorStop(1,`rgba(12,10,10,${.5*k})`);c.fillStyle=g;c.fillRect(0,0,W,H)}
