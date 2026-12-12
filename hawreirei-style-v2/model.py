import os, bpy, bmesh, math, random, numpy as np, cv2
HERE=os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
from mathutils import Vector
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=lambda h:[((int(h[i:i+2],16)/255)**2.2) for i in (0,2,4)]+[1]
mats={}
def mat(h):
    if h not in mats:
        m=bpy.data.materials.new('c'+h); m.use_nodes=True
        b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=S(h); b.inputs['Roughness'].default_value=.7
        mats[h]=m
    return mats[h]
def empty(n,loc,parent=None):
    o=bpy.data.objects.new(n,None); bpy.context.scene.collection.objects.link(o); o.location=loc
    if parent: link(o,parent)
    return o
def link(o,p):
    bpy.context.view_layer.update(); o.parent=p; o.matrix_parent_inverse=p.matrix_world.inverted()
def obj(n,verts,faces,m,parent=None,smooth=True):
    me=bpy.data.meshes.new(n); me.from_pydata([tuple(v) for v in verts],[],faces); me.update()
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    if smooth:
        for p in me.polygons: p.use_smooth=True
    o=bpy.data.objects.new(n,me); bpy.context.scene.collection.objects.link(o)
    if m: me.materials.append(mat(m) if isinstance(m,str) else m)
    if parent: link(o,parent)
    return o
def P(px,py,y=0): return Vector(((px-249)/100,y,(885-py)/100))
def ball(n,c,r,m,parent,u=32,v=20,rot=None):
    vs=[];fs=[]
    for j in range(v+1):
        t=math.pi*j/v
        for i in range(u):
            p=2*math.pi*i/u
            q=Vector((r[0]*math.sin(t)*math.cos(p),r[1]*math.sin(t)*math.sin(p),r[2]*math.cos(t)))
            if rot: q=rot@q
            vs.append(Vector(c)+q)
    for j in range(v):
        for i in range(u):
            a=j*u+i;b=j*u+(i+1)%u; fs.append((a,a+u,b+u,b))
    return obj(n,vs,fs,m,parent)
def loft(n,rings,m,parent,seg=56,uv=False,cap=True):
    # rings: (z, cx, cy, rx, ry, power)
    vs=[];fs=[]
    for z,cx,cy,rx,ry,pw in rings:
        for i in range(seg):
            a=2*math.pi*i/seg; c,s=math.cos(a),math.sin(a)
            vs.append((cx+rx*math.copysign(abs(c)**(2/pw),c), cy+ry*math.copysign(abs(s)**(2/pw),s), z))
    R=len(rings)
    for j in range(R-1):
        for i in range(seg):
            a=j*seg+i;b=j*seg+(i+1)%seg; fs.append((a,b,b+seg,a+seg))
    if cap: fs.append(tuple(range(seg))[::-1]); fs.append(tuple(range((R-1)*seg,R*seg)))
    o=obj(n,vs,fs,m,parent)
    if uv:
        l=o.data.uv_layers.new(); z0=min(r[0] for r in rings); z1=max(r[0] for r in rings)
        for p in o.data.polygons:
            us=[]
            for li in p.loop_indices:
                vi=o.data.loops[li].vertex_index; us.append((vi%seg)/seg)
            for li,u in zip(p.loop_indices,us):
                vi=o.data.loops[li].vertex_index
                if max(us)-min(us)>.5 and u<.5: u+=1
                l.data[li].uv=(u,(vs[vi][2]-z0)/(z1-z0))
    return o
def tube(n,pts,rad,m,parent,seg=10):
    pts=[Vector(p) for p in pts]; vs=[];fs=[]
    rads=rad if isinstance(rad,list) else [rad]*len(pts)
    for k,p in enumerate(pts):
        d=(pts[min(k+1,len(pts)-1)]-pts[max(k-1,0)]).normalized()
        a=d.orthogonal().normalized() if k==0 else (a-d*a.dot(d)).normalized()
        b=d.cross(a)
        for i in range(seg):
            t=2*math.pi*i/seg; vs.append(p+(a*math.cos(t)+b*math.sin(t))*rads[k])
    for k in range(len(pts)-1):
        for i in range(seg):
            x=k*seg+i;y=k*seg+(i+1)%seg; fs.append((x,y,y+seg,x+seg))
    fs.append(tuple(range(seg))[::-1]); fs.append(tuple(range((len(pts)-1)*seg,len(pts)*seg)))
    return obj(n,vs,fs,m,parent)
def bez(p0,p1,p2,n=16): return [Vector(p0)*(1-t)**2+Vector(p1)*2*t*(1-t)+Vector(p2)*t*t for t in [i/(n-1) for i in range(n)]]

root=empty('hero',(0,0,0)); body=empty('body',(0,0,0),root)
head=empty('head',(0,0,5.45),body)
# ---------- head ----------
HC=Vector((0,0,6.72)); HR=(1.27,1.17,1.17)
def surf(x,z,off=0):
    q=max(.02,1-(x/HR[0])**2-((z-HC.z)/HR[2])**2); return Vector((x,-HR[1]*math.sqrt(q)-off,z))
def nrm(p): 
    d=p-HC; return Vector((d.x/HR[0]**2,d.y/HR[1]**2,d.z/HR[2]**2)).normalized()
h=ball('skull',HC,HR,None,head,96,64)
col=h.data.color_attributes.new('Col','FLOAT_COLOR','POINT')
base=np.array(S('f7b98a')); pink=np.array(S('f08a78'))
for i,v in enumerate(h.data.vertices):
    w=0
    for sx in (-.82,.82):
        d=math.hypot((v.co.x-sx)/.34,(v.co.z-6.33)/.23)
        if v.co.y<0: w=max(w,.55*math.exp(-d*d*1.4))
    col.data[i].color=list(base*(1-w)+pink*w)
hm=bpy.data.materials.new('skinvc'); hm.use_nodes=True
a=hm.node_tree.nodes.new('ShaderNodeVertexColor'); a.layer_name='Col'
hm.node_tree.links.new(a.outputs['Color'],hm.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
h.data.materials.append(hm)
# ears
for s in (-1,1):
    ball('ear%d'%s,(s*1.36,.12,6.42),(.31,.2,.42),'f7b98a',head)
    tube('earin%d'%s,bez((s*1.38,-.09,6.64),(s*1.62,-.1,6.52),(s*1.4,-.09,6.22)),.032,'e29468',head)
# eyes
def disc(n,x,z,rx,rz,off,m,th=.03,par=head):
    c=surf(x,z,0); N=nrm(c); q=Vector((0,-1,0)).rotation_difference(Vector((N.x*.55,N.y,N.z*.4)).normalized())
    return ball(n,surf(x,z,off),(rx,th,rz),m,par,32,16,q)
for s,nm in ((-1,'R'),(1,'L')):
    x=s*.57; z=6.77
    e=empty('eye'+nm,surf(x,z),head)
    disc('rim'+nm,x,z,.315,.345,.0,'3a2018',.05,e)
    disc('white'+nm,x,z-.015,.285,.31,.035,'ffffff',.05,e)
    disc('iris'+nm,x-s*.035,z-.02,.205,.235,.075,'6b3a1e',.035,e)
    disc('pupil'+nm,x-s*.035,z-.02,.125,.15,.11,'140a06',.025,e)
    disc('hl'+nm,x-s*.035+.075,z+.08,.06,.065,.14,'ffffff',.015,e)
    disc('hl2'+nm,x-s*.035-.06,z-.11,.03,.03,.14,'ffffff',.012,e)
    lid=empty('lid'+nm,surf(x,z),head)
    tube('closed'+nm,[surf(x+dx,z-.05-.1*(1-(dx/.28)**2),.1) for dx in np.linspace(-.28,.28,14)],.035,'2a1710',lid)
    # brows
    xs=np.linspace(.22,.92,14)
    tube('brow'+nm,[surf(s*u,7.24+.14*math.sin(math.pi*(u-.22)/.82),.05) for u in xs],[.04+.045*math.sin(math.pi*(i+1.5)/16) for i in range(14)],'181212',head)
ball('nose',surf(0,6.42,.02),(.16,.15,.135),'f4ae7e',head)
tube('mouth',[surf(x,6.11-.12*(1-(x/.38)**2),.03) for x in np.linspace(-.38,.38,20)],[.018+.014*math.sin(math.pi*i/19) for i in range(20)],'8a3b28',head)
# glasses
def rrect(cx,cz,w,hh,y,p=3.4,n=48):
    out=[]
    for i in range(n+1):
        a=2*math.pi*i/n;c,s=math.cos(a),math.sin(a)
        x=cx+w*math.copysign(abs(c)**(2/p),c); z=cz+hh*math.copysign(abs(s)**(2/p),s)
        out.append((x,y+.22*(abs(x)/1.1)**2,z))
    return out
for s in (-1,1):
    tube('frame%d'%s,rrect(s*.585,6.75,.47,.365,-1.38),.028,'333338',head)
    tube('temple%d'%s,[(s*1.04,-1.19,6.85),(s*1.3,-.75,6.83),(s*1.42,-.1,6.76),(s*1.4,.2,6.55)],.033,'333338',head)
tube('bridge',bez((-.12,-1.38,6.86),(0,-1.46,6.99),(.12,-1.38,6.86)),.032,'333338',head)
# ---------- hair ----------
AC=Vector((0,.1,7.02)); AR=(1.36,1.31,1.27)
def hairline(d):   # d = unit direction from AC ; returns lowest allowed z
    az=math.atan2(d.x,-d.y); t=abs(az)
    K=[(0,7.66),(.35,7.62),(.65,7.74),(.9,7.45),(1.05,6.72),(1.22,6.72),(1.32,7.18),(1.62,7.22),(1.85,6.55),(2.3,5.95),(math.pi,5.8)]
    return float(np.interp(t,[k[0] for k in K],[k[1] for k in K]))
def hp(d,k=1.0):
    p=Vector((AC.x+AR[0]*d.x*k,AC.y+AR[1]*d.y*k,AC.z+AR[2]*d.z*k))
    if d.y<.3 and d.z>.45:  # front quiff, swept to the character's left
        w=(d.z-.45)/.55*min(1,(.3-d.y)/.8); p.z+=.32*w*(1+.35*d.x); p.y-=.06*w
    if p.z<6.6:            # taper the nape into the neck
        f=(6.6-p.z)/1.0; p.x*=1-.16*f; p.y=AC.y+(p.y-AC.y)*(1-.14*f)
    return p
U,V=160,110; vs=[];fs=[];ok=[]
for j in range(V+1):
    t=math.pi*j/V
    for i in range(U):
        p=2*math.pi*i/U; d=Vector((math.sin(t)*math.cos(p),math.sin(t)*math.sin(p),math.cos(t)))
        q=hp(d); lo=hairline(d)
        if q.z<lo:  # slide up onto the hairline
            a,b=0.0,1.0
            for _ in range(24):
                m=(a+b)/2; dd=d.lerp(Vector((d.x,d.y,1.0)),m).normalized()
                if hp(dd).z<lo: a=m
                else: b=m
            d2=d.lerp(Vector((d.x,d.y,1.0)),b).normalized(); ok.append(False); vs.append(hp(d2,.985))
        else: ok.append(True); vs.append(q)
for j in range(V):
    for i in range(U):
        a=j*U+i;b=j*U+(i+1)%U; f=(a,a+U,b+U,b)
        if any(ok[k] for k in f): fs.append(f)
obj('haircap',vs,fs,'17151a',head)
# locks: flattened tapered strands following a sweep flow
def lock(d,flow,length,width,m,lift):
    pts=[]; cur=d.copy()
    for k in range(8):
        t=k/7; q=hp(cur,1.0+lift*math.sin(math.pi*min(t*.9+.05,1)))
        if q.z<hairline(cur)-.02 and k>1: break
        pts.append(q)
        tang=flow-cur*flow.dot(cur); cur=(cur+tang.normalized()*length/7).normalized()
    if len(pts)<4: return
    n=len(pts)
    tube('lock',pts,[width*max(.12,math.sin(math.pi*(k*.85+.8)/n)) for k in range(n)],m,head,6)
N=620; ga=math.pi*(3-5**.5)
for i in range(N):
    z=1-2*(i+.5)/N; r=math.sqrt(1-z*z); d=Vector((r*math.cos(ga*i),r*math.sin(ga*i),z))
    if hp(d).z<hairline(d)+.04: continue
    if d.y<.25 and d.z>.55: flow=Vector((1,.55,.5 if d.y<-.35 else .05))   # quiff sweep
    elif d.z>.55: flow=Vector((.25,1,-.2))
    elif d.y>.3: flow=Vector((-d.x*.5,.1,-1))
    else: flow=Vector((0,1,-.45))
    flow+=Vector((random.uniform(-.07,.07),random.uniform(-.07,.07),random.uniform(-.05,.05)))
    lock(d,flow,random.uniform(.5,.75),random.uniform(.075,.105),random.choice(['19171d','1b191f','232128']),random.uniform(.012,.028))
for i in range(16):  # front quiff ridges
    x=-.62+i*.075; d=Vector((x,-.72,.62+random.uniform(-.03,.05))).normalized()
    lock(d,Vector((.75,.35,1)),.75,.105,random.choice(['17151a','222028']),.07)
for i in range(70):  # soften the hairline
    az=-.95+1.9*i/69+random.uniform(-.02,.02); z=hairline(Vector((math.sin(az),-math.cos(az),0)))+.05
    k=(z-AC.z)/AR[2]; r=math.sqrt(max(0,1-k*k)); d=Vector((math.sin(az)*r,-math.cos(az)*r,k)).normalized()
    lock(d,Vector((.7,.1,1)),.45,.07,'1b191f',.03)
# ---------- neck & collar ----------
loft('neck',[(5.0,0,.02,.5,.46,2),(5.8,0,.02,.5,.46,2)],'eda878',body)
def collar(n,z0,z1,r0,r1,m,gap):
    vs=[];fs=[];K=60
    for i in range(K+1):
        a=-math.pi/2+gap+(2*math.pi-2*gap)*i/K
        for z,r in ((z0,r0),(z1,r1)): vs.append((r*math.cos(a),r*.9*math.sin(a)+.02,z))
    for i in range(K): b=i*2; fs.append((b,b+2,b+3,b+1))
    obj(n,vs,fs,m,body)
collar('shirtcollar',5.2,5.5,.6,.545,'fbfbf8',.02)
collar('collar',5.06,5.45,.67,.585,'2b2a31',.09)
# ---------- jacket ----------
J=[(2.86,0,0,1.19,.72,2.6),(3.3,0,0,1.14,.71,2.6),(4.0,0,0,1.06,.70,2.5),(4.6,0,0,1.07,.70,2.5),(4.93,0,0,.98,.66,2.4),(5.1,0,.01,.74,.58,2.2),(5.2,0,.02,.58,.52,2)]
loft('jacket',J,'302f36',body)
def jy(x,z,back=False,off=.012):
    Z=[r[0] for r in J]; rx=np.interp(z,Z,[r[3] for r in J]); ry=np.interp(z,Z,[r[4] for r in J]); p=np.interp(z,Z,[r[5] for r in J])
    y=ry*max(0,1-min(abs(x/rx),1)**p)**(1/p)+off
    return Vector((x,y if back else -y,z))
def on(px_py,off=.015,back=False):
    out=[]
    for a,b in zip(px_py,px_py[1:]):
        for t in np.linspace(0,1,10):
            px=a[0]+(b[0]-a[0])*t; py=a[1]+(b[1]-a[1])*t; q=P(px,py); out.append(jy(q.x,q.z,back,off))
    return out
GOLD='e8b84a'
tube('pipe_flap',on([(236,372),(200,381),(213,430),(226,520),(233,598)]),.022,GOLD,body,8)
tube('flapedge',on([(276,372),(260,396),(262,598)],.008),.014,'0b0b0d',body,6)
for back in (False,True):
    for s in (-1,1):
        f=lambda dx,py:(249+s*dx,py)
        tube('raglan',on([f(78,377),f(98,400),f(101,440),f(98,478)],.02,back),.017,GOLD,body,8)
for px,py in ((203,381),(254,379)):
    q=P(px,py); ball('btn',jy(q.x,q.z,False,.04),(.07,.05,.07),GOLD,body,20,12)
# brooch
def flower(px,py):
    q=P(px,py); c=jy(q.x,q.z,False,.07)
    for k in range(8):
        a=k*math.pi/4; ball('petal',c+Vector((.092*math.cos(a),.01,.092*math.sin(a))),(.05,.035,.05),'f2c558',body,12,8)
    ball('fcore',c+Vector((0,-.035,0)),(.055,.04,.055),'ffe08a',body,14,10)
    return c
a=flower(292,428); b=flower(336,428)
for drop in (.34,.62,.9):
    for k,p in enumerate(bez(a+Vector((0,0,-.08)),(a+b)/2+Vector((0,0,-drop*2)),b+Vector((0,0,-.08)),26)):
        ball('bead',jy(p.x,p.z,False,.065),(.032,.03,.032),GOLD,body,8,6)
for p in (a,b): tube('tassel',[p+Vector((0,-.01,-.1)),jy(p.x,p.z-.62,False,.06)],.018,GOLD,body,6)
# ---------- arms & hands ----------
for s,nm in ((-1,'R'),(1,'L')):
    sh=Vector((s*.86,0,4.82)); arm=empty('arm'+nm,sh,body)
    el=Vector((s*1.31,0,4.12)); wr=Vector((s*1.68,-.02,3.42))
    tube('sleeve'+nm,[sh+Vector((-s*.1,0,.04)),sh+Vector((s*.12,0,-.16)),el,wr],[.27,.31,.285,.255],'302f36',arm,28)
    d=(wr-el).normalized()
    ball('shcap'+nm,sh+Vector((-s*.06,0,-.02)),(.28,.3,.27),'302f36',arm)
    for k in (0,1): ball('cuffbtn',wr-d*(.13+.15*k)+Vector((s*.13,-.23,.05)),(.05,.045,.05),GOLD,arm,14,10)
    hand=empty('hand'+nm,wr,arm)
    q=Vector((0,0,-1)).rotation_difference(d)
    ball('wrist',wr+d*.08,(.14,.12,.18),'f7b98a',hand,24,14,q)
    ball('palm',wr+d*.3,(.215,.15,.27),'f7b98a',hand,28,18,q)
    for k,(off,ln) in enumerate(((-.135,.24),(-.045,.28),(.047,.27),(.133,.21))):
        base_=wr+d*.45+q@Vector((s*off,0,0))
        tube('finger',[base_,base_+d*ln*.55,base_+d*ln+Vector((0,-.02,0))],[.06,.056,.047],'f7b98a',hand,10)
        ball('tip',base_+d*ln+Vector((0,-.02,0)),(.047,.047,.047),'f7b98a',hand,10,8)
    t0=wr+d*.2+q@Vector((-s*.15,-.05,0)); t1=t0+d*.2+Vector((-s*.1,-.05,0)); t2=t1+d*.14
    tube('thumb',[t0,t1,t2],[.085,.072,.055],'f7b98a',hand,10); ball('ttip',t2,(.055,.055,.055),'f7b98a',hand,10,8)
# ---------- songket (generated texture) ----------
W,H=2048,512
im=np.full((H,W,3),(36,33,34),np.uint8); L=(172,170,168); M=(108,105,104)
def dia(x,y,r,c,t=-1):
    p=np.array([(x,y-r),(x+r,y),(x,y+r),(x-r,y)],np.int32)
    cv2.fillPoly(im,[p],c,cv2.LINE_AA) if t<0 else cv2.polylines(im,[p],True,c,t,cv2.LINE_AA)
for row,y in enumerate(range(28,300,52)):
    for k in range(33):
        x=int((k+.5*(row%2))*W/32)
        dia(x,y,17,L,3); dia(x,y,6,L)
        for dx,dy in ((0,-25),(0,25),(-25,0),(25,0)): dia(x+dx,y+dy,4,M)
for y,t in ((318,7),(334,2),(462,2),(478,7)): cv2.line(im,(0,y),(W,y),L,t)
for k in range(21):
    x=int(k*W/20); dia(x,398,58,L,6); dia(x,398,36,M,4); dia(x,398,15,L)
    dia(x+W//40,362,15,L,3); dia(x+W//40,434,15,L,3); dia(x+W//40,398,9,M)
for k in range(80):
    x=int(k*W/80); cv2.fillPoly(im,[np.array([(x,510),(x+13,486),(x+26,510)],np.int32)],L,cv2.LINE_AA)
cv2.imwrite('songket.png',im)
sm=bpy.data.materials.new('songket'); sm.use_nodes=True
t=sm.node_tree.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.join(HERE,'songket.png'))
sm.node_tree.links.new(t.outputs['Color'],sm.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
loft('songket',[(1.62,0,0,1.21,.76,2.8),(2.3,0,0,1.19,.74,2.8),(3.02,0,0,1.14,.69,2.6)],sm,body,96,uv=True)
# ---------- legs & shoes ----------
for s in (-1,1):
    loft('leg',[(.55,s*.58,.02,.39,.4,2.4),(1.0,s*.57,0,.37,.39,2.4),(1.9,s*.54,0,.39,.42,2.4)],'2a292f',root)
    ball('sock',(s*.6,0,.55),(.3,.32,.14),'f3d9c4',root)
    def shoe(n,z0,z1,g,m,pw=2.3):
        loft(n,[(z0,s*.66,-.2,.52+g,.72+g,pw),(z1,s*.66,-.2,.52+g,.72+g,pw)],m,root)
    shoe('sole',0,.1,.01,'151417'); shoe('stripe',.1,.19,.025,'f0c660'); shoe('welt',.19,.26,0,'151417')
    loft('upper',[(.26,s*.66,-.2,.51,.71,2.3),(.4,s*.66,-.19,.49,.68,2.2),(.53,s*.65,-.1,.42,.54,2.2),(.62,s*.62,.02,.33,.36,2)],'1a191d',root)
    tube('strap',[(s*.66+dx,-.45,.5+.09*(1-(dx/.36)**2)) for dx in np.linspace(-.36,.36,12)],.045,'2b2a30',root,8)
bpy.ops.export_scene.gltf(filepath=os.path.join(HERE,'hero.glb'),export_format='GLB',export_yup=True,export_apply=True)
