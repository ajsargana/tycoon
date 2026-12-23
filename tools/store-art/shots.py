import os
CAP=os.path.join(os.path.dirname(__file__),'..','t','cap')
WT=[('NEPAL',60),('CAMBODIA',60),('VIETNAM',100),('EGYPT',100),('MOROCCO',120),('THAILAND',140),('MEXICO',140),('BRAZIL',160),('TURKEY',180),('INDIA',180),('S. AFRICA',200),('SPAIN',220),('ITALY',220),('CANADA',240),('GERMANY',260),('FRANCE',260),('S. KOREA',280),('JAPAN',300),('UK',300),('USA',320),('SWISS',350),('UAE',400)]
CO=['9e6c51','67c5ec','df6aa8','f49a45','ea5564','eed154','48c47a','5582f0']
wide=W>H
def lights(k=(1,.86,.7),r=(.45,.4,1),b=(1,.35,.65),e=1):
    area((-7,-7,9),(0,0,0),1100*e,4,k);area((8,5,6),(0,0,1),1500*e,3,r);area((0,-10,5),(0,0,1),260*e,6);area((-7,6,5),(0,0,1),900*e,3,b)
def back(lo,hi,z0=-2,z1=17,st=1):
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,30,8),rotation=(math.pi/2,0,0));o=bpy.context.object;o.scale=(110,70,1);m=bpy.data.materials.new('bg');m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();g=nt.nodes.new('ShaderNodeNewGeometry');sx=nt.nodes.new('ShaderNodeSeparateXYZ');mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=z0;mr.inputs[2].default_value=z1;r=nt.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(*hx(lo),1);r.color_ramp.elements[1].color=(*hx(hi),1);e=nt.nodes.new('ShaderNodeEmission');e.inputs[1].default_value=st;out=nt.nodes.new('ShaderNodeOutputMaterial')
    L=nt.links.new;L(g.outputs['Position'],sx.inputs[0]);L(sx.outputs[2],mr.inputs[0]);L(mr.outputs[0],r.inputs[0]);L(r.outputs[0],e.inputs[0]);L(e.outputs[0],out.inputs[0]);o.data.materials.append(m)
def bok(cols,n=34,e=2.5,zmax=17):
    ms=[mat('bk',hx(c),.5,emit=e) for c in cols]
    for i in range(n):sph(random.uniform(-15,15),random.uniform(14,26),random.uniform(0,zmax),random.uniform(.12,.4),random.choice(ms))
def phone(img,x=0,y=.6,z=.1,s=1.24,ry=0,tilt=-.05):
    w,h=3.0,3.0*740/360;f=mat('frame',hx('2a2b33'),.22,1);o=[]
    b=box(0,0,h/2+.09,w+.2,.2,h+.2,f,.0);bv=b.modifiers.new('r','BEVEL');bv.width=.09;bv.segments=6;o.append(b)
    # rounded glass front
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,-.106,h/2+.09),rotation=(math.pi/2,0,0));p=bpy.context.object;p.scale=(w,h,1)
    m=bpy.data.materials.new('scr');m.use_nodes=True;nt=m.node_tree;pb=nt.nodes['Principled BSDF'];t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(next(f for f in(os.path.join(CAP,'..','des',img+'.png'),os.path.join(CAP,img+'.png')) if os.path.exists(f)));t.interpolation='Cubic';pb.inputs['Base Color'].default_value=(0,0,0,1);pb.inputs['Roughness'].default_value=.25;pb.inputs['Specular IOR Level'].default_value=.12;nt.links.new(t.outputs[0],pb.inputs['Emission Color']);pb.inputs['Emission Strength'].default_value=1.45 if img in('thrones','lobby') else 1.05;p.data.materials.append(m);o.append(p)
    o+= [box(w/2+.11,0,h*.7,.03,.08,.6,f,.01)]
    return group(o,(x,y,z),(tilt,0,ry),s)
def fcam(lens=50):   # shared product shot: phone centre, headline room above
    if W/H>.6:cam((0,-17.6,4.3),(0,0,4.6),50,3.2,(0,-.4,3))
    else:cam((0,-18.4,4.4),(0,0,4.85),48.5,3.2,(0,-.4,3))
def cone(x,y,z,r1,r2,d,m,v=48,bev=0):
    bpy.ops.mesh.primitive_cone_add(radius1=r1,radius2=r2,depth=d,vertices=v,location=(x,y,z));return add(bpy.context.object,m,v>12,bev)

SL=os.path.join(bpy.utils.resource_path('LOCAL'),'datafiles','studiolights','world')
def env(f,s=1,rz=0):
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;b=nt.nodes['Background'];b.inputs[1].default_value=s;t=nt.nodes.new('ShaderNodeTexEnvironment');t.image=bpy.data.images.load(os.path.join(SL,f+'.exr'));mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,0,rz);tc=nt.nodes.new('ShaderNodeTexCoord');L=nt.links.new;L(tc.outputs['Generated'],mp.inputs[0]);L(mp.outputs[0],t.inputs[0]);L(t.outputs[0],b.inputs[0])
def sun(rot,e,col=(1,1,1),ang=.02):
    l=bpy.data.lights.new('s','SUN');l.energy=e;l.color=col;l.angle=ang;o=bpy.data.objects.new('s',l);sc.collection.objects.link(o);o.rotation_euler=rot
def mesh(V,Fc,m,smooth=False):
    me=bpy.data.meshes.new('m');me.from_pydata(V,[],Fc);o=bpy.data.objects.new('m',me);sc.collection.objects.link(o);me.materials.append(m)
    if smooth:
        for p in me.polygons:p.use_smooth=True
    return o
def cyc(col,y=5,rough=.55,z=0):
    P=[(-40,z),(y,z)]+[(y+6*math.sin(t*math.pi/40),z+6-6*math.cos(t*math.pi/40)) for t in range(1,21)]+[(y+6,60)]
    V=[(x,a,b) for a,b in P for x in(-60,60)];mesh(V,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(P)-1)],mat('cyc',col,rough),True)
def nmat(c1,c2,scale=3,rough=.6,lo=.4,hi=.6,stretch=(1,1,1),bump=0,metal=0):
    m=mat('n',hx(c1),rough,metal);nt=m.node_tree;pb=nt.nodes['Principled BSDF'];n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=9;mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=stretch;tc=nt.nodes.new('ShaderNodeTexCoord');r=nt.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].color=(*hx(c1),1);e[1].color=(*hx(c2),1);e[0].position=lo;e[1].position=hi;L=nt.links.new;L(tc.outputs['Object'],mp.inputs[0]);L(mp.outputs[0],n.inputs['Vector']);L(n.outputs[0],r.inputs[0]);L(r.outputs[0],pb.inputs['Base Color'])
    if bump:
        b=nt.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump;L(n.outputs[0],b.inputs['Height']);L(b.outputs[0],pb.inputs['Normal'])
    return m
def plane(z,m,size=160,y=20):
    bpy.ops.mesh.primitive_plane_add(size=size,location=(0,y,z));return add(bpy.context.object,m,False)
def beam(p,q,r=.035,m=None):
    p,q=Vector(p),Vector(q);d=q-p;bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d.length,vertices=12,location=(p+q)/2);o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();return add(o,m)
def cloud(x,y,z,s,m,n=16):
    for i in range(n):
        a=random.uniform(-1,1);sph(x+a*1.5*s,y+random.uniform(-.4,.4)*s,z+random.uniform(-.1,.4)*s*(1-abs(a)),random.uniform(.35,.65)*s*(1.15-abs(a)*.6),m)
def bubble(x,y,z,s,m,flip=1,rot=0,bars=None):
    o=[box(0,0,0,1.7,.3,1.05,m,.14)];v=[(-.25*flip,-.12,-.45),(.15*flip,-.12,-.45),(-.55*flip,-.12,-.95),(-.25*flip,.12,-.45),(.15*flip,.12,-.45),(-.55*flip,.12,-.95)];o.append(mesh(v,[(0,1,2),(3,5,4),(0,3,4,1),(1,4,5,2),(2,5,3,0)],m))
    for i,h in enumerate((.25,.5,.75,.42,.6,.3)):o.append(box(-.55+i*.22,-.17,0,.11,.08,h,bars or WHITE,.04))
    return group(o,(x,y,z),(0,0,rot),s)
def jet(loc,rot,s,c=1):
    J=mat('jet',(.9,.92,.95),.15,.2,1);R=mat('jr',PC[c],.2,0,1);o=[sph(0,0,0,.3,J,(4.2,1,1)),box(-.05,0,-.05,.5,3.0,.05,J,.02),box(-1.05,0,.1,.28,1.0,.04,J,.015),box(-1.08,0,.4,.32,.05,.6,R,.02)]
    for sy in(-1,1):o.append(cyl(.1,sy*.75,-.2,.12,.42,R,.03,(0,math.pi/2,0)))
    group(o,loc,rot,s)
def disc(x,y,z,r,c,e):cyl(x,y,z,r,.05,mat('disc',hx(c),.5,emit=e),0,(math.pi/2,0,0),128)
def look(loc,tgt,lens=48.5,f=4,focus=None):cam(loc,tgt,lens,f,focus or (tgt[0],-.4,3))
def tilt(e,roll):e.rotation_euler=(e.rotation_euler[0],roll,e.rotation_euler[2]);return e
if name=='voice' or name=='feature':   # pink studio, podiums
    env('studio',.55);cyc(hx('ff2f86'),6);area((-8,-8,12),(0,0,2),1500,5,(1,.95,.9));area((9,-4,9),(0,0,2),900,4,(1,.75,.4));Y=mat('y',hx('ffd21f'),.35,0,.5);Wm=mat('w',hx('fff4f8'),.35,0,.5);V=mat('v',hx('6a2cf5'),.35,0,.5);G=mat('g',hx('10c766'),.3,0,.6)
    if wide:
        cyl(3.2,1,.25,3.0,.5,Wm,.12);mic((3.2,1,.5),1.5);stack(-.7,-2.9,5,0,.9);stack(6.6,-2.9,7,0,.9);house(-1.7,-1.6,0,hx('2fae55'),1.1,False,.4);coin((.2,-3.7,.5),(1.35,0,.5),.9)
        for i,(x,y,h,m) in enumerate([(.55,-.6,1.1,Y),(5.9,-.6,1.5,V),(1.8,-2.6,.5,V),(4.6,-2.6,.6,Y)]):cyl(x,y,h/2,.95,h,m,.1);headset(pawn(x,y,h,PC[[1,3,2,5][i]],1.3,[.35,-.35,.2,-.2][i]),[GOLD,STEEL][i%2])
        bubble(.3,.2,4.9,.95,G,-1,.1);bubble(5.7,.3,5.35,.85,V,1,-.1);die((3.2,-3.4,.45),(0,0,.5),.7);look((1.2,-18.2,4.4),(.35,0,2.75),41,5,(3,-1.5,2))
    else:
        cyl(0,.6,.2,2.9,.4,Wm,.1);tilt(phone('call',.35,.8,.4,1.12,-.22),.05);mic((-2.35,-1.6,0),1.12,(0,0,.3))
        for i,(x,y,h,m) in enumerate([(2.55,-1.2,1.5,Y),(1.2,-2.5,.7,V),(-.55,-3.1,.35,Y)]):cyl(x,y,h/2,.78,h,m,.08);headset(pawn(x,y,h,PC[[1,3,2][i]],.98,[-.35,-.2,.1][i]),[GOLD,STEEL][i%2])
        bubble(-2.35,-.6,5.6,.85,G,-1,.2);bubble(2.75,-.6,4.6,.72,V,1,-.2);look((0,-18.4,4.6),(0,0,4.75))
if name=='ring':   # flat lay from above on a sunny yellow desk
    env('courtyard',.5);plane(-.02,mat('desk',hx('ffbe0b'),.6));sun((.55,-.62,0),4.2,(1,.93,.82),.03)
    phone('ring',.1,-4.9,.16,1.12,-.13,-math.pi/2);Gn=mat('rg',hx('10c766'),.4,emit=1.2)
    for i in range(3):
        for sg in(-1,1):
            cu=bpy.data.curves.new('a','CURVE');cu.dimensions='3D';cu.bevel_depth=.085;sp=cu.splines.new('POLY');sp.points.add(24)
            for k in range(25):
                t=-.42+.84*k/24;r=2.35+.42*i;sp.points[k].co=(.45+sg*r*math.cos(t),1.35+r*math.sin(t),.1,1)
            q=bpy.data.objects.new('a',cu);sc.collection.objects.link(q);cu.materials.append(Gn)
    Rd=mat('hp',hx('f72585'),.3,0,.7);Cr=mat('cr',hx('fff7e6'),.4,0,.4)
    e=[];c=bpy.data.curves.new('b','CURVE');c.dimensions='3D';c.bevel_depth=.13;sp=c.splines.new('POLY');sp.points.add(30)
    for k in range(31):
        t=math.pi*k/30;sp.points[k].co=(1.35*math.cos(t),1.5*math.sin(t),.25,1)
    q=bpy.data.objects.new('b',c);sc.collection.objects.link(q);c.materials.append(Rd);e.append(q)
    for sx in(-1,1):e+=[cyl(sx*1.35,-.25,.3,.62,.42,Rd,.1,(0,math.pi/2+sx*.5,0)),cyl(sx*1.12,-.25,.38,.56,.3,FOAM,.12,(0,math.pi/2+sx*.5,0))]
    group(e,(-2.35,-5.3,0),(0,0,.5),1.0)
    cyl(3.0,-5.6,.5,.85,1.0,Cr,.06);cyl(3.0,-5.6,1.0,.74,.03,mat('cof',hx('4a2412'),.12),0);tor(3.95,-5.6,.5,.33,.1,Cr,(math.pi/2,0,0))
    die((2.75,-3.2,.4),(0,0,.4),.75);die((3.1,-2.0,.4),(math.pi/2,0,1.0),.75)
    for x,y,i in((-2.9,-2.2,1),(-2.75,-.4,0)):headset(pawn(x,y,0,PC[i],.75,.5),GOLD)
    for x,y in((-3.2,1.2),(-2.7,2.3),(2.9,.2),(3.3,3.1),(-3.3,3.4)):coin((x,y,.05),(0,0,random.random()*6),.95)
    for x,y,h in((3.0,-7.2,1),(-.3,-6.1,0)):house(x,y,0,hx('d62839') if h else hx('2fae55'),.9,h,.4)
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);sc.collection.objects.link(o);o.location=(0,-.05,20);o.rotation_euler=(0,0,0);c.lens=50;sc.camera=o
if name=='lobby':   # cosy living room at night
    env('interior',.25);Wl=mat('wall',hx('11665f'),.8);box(0,7,8,40,.3,24,Wl,0);plane(-1.6,nmat('6b3a1e','9a5a30',2,.4,stretch=(.3,5,1)))
    Sf=nmat('d9531e','e8692c',60,.95,bump=.25);Cu=nmat('ffc94a','ffd873',60,.95,bump=.25);Wd=nmat('5a2f18','7a4526',2.5,.3,stretch=(.3,5,1))
    box(0,4.2,1.7,9.6,1.2,4.0,Sf,.45);[box(x,2.6,.2,3.1,2.4,1.5,Sf,.35) for x in(-3.15,0,3.15)];[box(sx*4.9,2.8,1.0,1.1,3.0,2.8,Sf,.45) for sx in(-1,1)]
    box(-3.4,3.2,1.75,1.7,.6,1.7,Cu,.28,(-.2,0,.2));box(3.3,3.2,1.75,1.7,.6,1.7,Cu,.28,(-.2,.1,-.2))
    cyl(0,-1.4,-.12,4.3,.24,Wd,.06,v=128);[cyl(sx*2.2,-1.4,-.9,.12,1.4,Wd,.02) for sx in(-1,1)]
    phone('lobby',0,-.4,0,1.06)
    for i,(x,y,z,s,l) in enumerate([(-2.85,1.7,.95,1.25,.35),(2.85,1.7,.95,1.25,-.35),(-2.45,-2.1,0,1.0,.3),(2.4,-2.1,0,1.0,-.3)]):pawn(x,y,z,PC[[4,2,0,1][i]],s,l)
    Bw=mat('bowl',hx('e63946'),.25,0,.8);cone(-.95,-3.5,.27,.38,.68,.55,Bw,64);Pc=nmat('fff3cf','ffd97a',4,.8);[sph(-.95+random.uniform(-.45,.45),-3.5+random.uniform(-.45,.45),.58+random.uniform(0,.2),random.uniform(.09,.14),Pc) for i in range(60)]
    die((.75,-3.7,.3),(0,0,.4),.55);die((1.55,-3.4,.3),(0,math.pi/2,.9),.55)
    Sh=mat('shade',hx('ffd9a0'),.8,emit=2.4)
    for x in(-4.1,4.1):cyl(x,5.4,4,.05,11,BLACK,0);cone(x,5.4,8.0,.95,.62,1.3,Sh,64)
    ws=mat('ws',hx('ffc36b'),.4,emit=22)
    for i in range(23):
        x=-6+i*.55;sph(x,6.5,13.0-.45*math.cos((x%4-2)*.7),.09,ws)
    area((-4,-6,10),(0,0,1),650,4,(1,.78,.52));area((6,-6,7),(0,0,2),380,4,(1,.6,.35));area((0,2,12),(0,4,2),420,3,(1,.75,.45));look((0,-18.6,5.2),(0,0,4.55),48.5,3.2)
if name=='auction':   # above the clouds on a globe
    env('city',.75,1.2);back('d8f3ff','2b8fe8',-2,16,1.0);sun((.75,-.35,0),3.2,(1,.96,.88),.03);C=mat('cl',(1,1,1),.95,sss=.2)
    L0=nmat('1377d4','3fae49',.42,.35,.495,.515);sph(0,.4,-4.1,5.0,L0)
    GZ=lambda x,y:-4.1+math.sqrt(max(0,25-x*x-(y-.4)**2))
    phone('world',0,.4,.72,.98)
    Er=mat('eif',hx('7d5a3c'),.4,.6);ex,ey=-2.35,-.7;ez=GZ(ex,ey)-.1   # iron tower
    pr=lambda t:.72*(1-t)**2.2+.05
    for k in range(9):
        a,b=k/9,(k+1)/9;A=[(ex+sx*pr(a),ey+sy*pr(a),ez+a*3.3) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))];B=[(ex+sx*pr(b),ey+sy*pr(b),ez+b*3.3) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))]
        for i in range(4):beam(A[i],B[i],.045,Er);beam(A[i],B[(i+1)%4],.022,Er);beam(B[i],A[(i+1)%4],.022,Er);beam(B[i],B[(i+1)%4],.03,Er)
    Sd=nmat('d9a75a','f0c987',8,.9,bump=.2)
    for x,y,s in((2.2,-1.2,1.25),(3.05,-.5,.9)):
        o=cone(x,y,GZ(x,y)+s*.45,s*.95,0,s*1.2,Sd,4);o.rotation_euler=(0,0,.6)
    gl=nmat('5aa9e6','bfe3ff',3,.08,metal=.6)
    for x,y,h,w in((-1.1,-2.2,1.5,.36),(-.6,-2.6,1.05,.36),(-1.55,-2.6,.9,.34)):box(x,y,GZ(x,y)+h/2-.1,w,w,h,gl,.03)
    house(.75,-2.75,GZ(.75,-2.75)-.06,hx('d62839'),1.0,True,.25);house(1.75,-2.5,GZ(1.75,-2.5)-.06,hx('2fae55'),.9,False,-.2);pawn(.05,-3.3,GZ(.05,-3.3)-.08,PC[3],.72,.1)
    jet((-2.75,-.8,6.4),(.55,-.25,.4),.8,0)
    for a in((-3.7,5,7.4,1.3),(3.7,4,6.4,1.4),(-3.7,3,3.2,1.2),(-3.7,-2.2,.7,1.1),(0,-5,-.9,1.2),(-2.6,-4.6,-1.0,1.3),(2.7,-4.6,-1.1,1.4)):cloud(*a,C)
    look((0,-18.4,5.0),(0,0,4.6),48.5,5)
if name=='thrones':   # moonlit snow castle
    world(hx('16305e'),.5);back('5f8fd0','050b22',-1,15,.7);sun((.7,.5,0),1.3,(.6,.75,1),.05);St=nmat('5b6478','8b96ab',7,.85,bump=.35);Sn=nmat('dfeaff','ffffff',5,.7,bump=.12);Rf=mat('roof',hx('24407a'),.5,0,.3);Gl=mat('win',hx('ff8a1a'),.4,emit=3);Bn=mat('ban',hx('b3132b'),.7)
    disc(7.6,26,17.6,1.7,'eaf2ff',1.0)
    Mt=nmat('33456e','dbe7ff',1.6,.9,.42,.5,(1,1,.5))
    for x,y,r,h in((-9,22,8,11),(-1,25,9,9),(8,23,8,12),(15,24,8,9)):
        o=cone(x,y,h/2-1,r,.05,h,Mt,7);o.rotation_euler=(0,0,x)
    plane(-.2,Sn)
    def tower(x,y,h,r):
        cyl(x,y,h/2-.1,r,h,St,.02);cyl(x,y,h,r*1.2,.24,St,.02);cone(x,y,h+.1+r*1.3,r*1.25,.01,r*2.6,Rf);cone(x,y,h+.16+r*2.05,r*.62,.01,r*1.3,Sn);tor(x,y,h+.13,r*1.2,.06,Sn)
        for z in(h*.4,h*.72):box(x,y-r,z,.15,.07,.36,Gl,.02)
    for a in((-2.75,.5,5.6,.62),(2.75,.5,6.2,.62),(-3.7,1.8,4.0,.6),(3.8,1.8,4.4,.6)):tower(*a)
    for sx in(-1,1):
        box(sx*2.55,-.35,.9,.9,.6,2.1,St,.02);[box(sx*2.55+d,-.35,2.05,.22,.6,.26,Sn,.03) for d in(-.33,0,.33)];box(sx*2.75,-.16,3.3,.5,.04,1.7,Bn,.01)
        cyl(sx*2.0,-1.7,.55,.07,1.6,Er2,.01) if False else cyl(sx*2.05,-1.8,.5,.06,1.4,BLACK,.01);cone(sx*2.05,-1.8,1.25,.12,.2,.2,BLACK);cone(sx*2.05,-1.8,1.55,.16,0,.5,Gl);l=bpy.data.lights.new('t','POINT');l.energy=190;l.color=(1,.5,.15);l.shadow_soft_size=.15;o=bpy.data.objects.new('t',l);sc.collection.objects.link(o);o.location=(sx*2.0,-2.1,1.7)
    phone('thrones',0,.3,-.05,1.1)
    for i,(x,l) in enumerate(((-1.05,.2),(.95,-.2))):
        p=pawn(x,-2.7,-.2,PC[[0,1][i]],.95,l);cr=[cyl(0,0,1.62,.27,.12,GOLD,.01)]+[cone(.25*math.cos(k*math.pi/3),.25*math.sin(k*math.pi/3),1.75,.07,0,.2,GOLD,8) for k in range(6)]
        for c in cr:c.parent=p
    stack(-2.7,-2.9,4,-.2,.8);stack(2.6,-3.0,6,-.2,.8)
    fl=mat('fl',(1,1,1),.6,emit=1.2)
    for i in range(330):sph(random.uniform(-6,6),random.uniform(-9,12),random.uniform(0,13),random.uniform(.015,.05),fl)
    area((-3,-12,8),(0,0,2),260,5,(.75,.85,1));look((0,-18.4,4.1),(0,0,4.75),48.5,3.5)
if name=='petrol':   # platform at sea, sunset
    env('sunset',.6,1.5);back('ffb84a','c42a4b',-1,13,1.0);disc(-5.6,28,8.6,2.3,'fff0b0',3);Sea=nmat('06323f','0a4a55',1.1,.09,bump=.9,stretch=(1,2.4,1));plane(-2.2,Sea);sun((1.25,0,-.25),2.6,(1,.6,.3),.04);area((3,-13,8),(0,0,2),900,5,(1,.8,.6))
    Rd=mat('rd',hx('d62828'),.35,.2,.4);Yl=mat('yl',hx('f5b014'),.35,.2,.4);Ir=mat('ir',hx('30343c'),.4,.8);Dk=nmat('5b616b','7b828c',6,.5,metal=.5)
    box(0,-.6,-.35,7.4,5.4,.4,Dk,.04);box(0,-3.32,-.35,7.4,.06,.42,Yl,.01);[cyl(x,y,-1.6,.32,2.6,Yl,.02) for x in(-2.9,2.9) for y in(-2.6,1.4)]
    for i in range(15):beam((-3.5+i*.5,-3.2,-.15),(-3.5+i*.5,-3.2,.4),.022,Yl)
    beam((-3.6,-3.2,.4),(3.6,-3.2,.4),.03,Yl);beam((-3.6,-3.2,.13),(3.6,-3.2,.13),.02,Yl)
    def rig(x,y,h,b,m,z0=-.15):
        n=7;lv=lambda k:[(x+sx*b*(1-k/n*.75),y+sy*b*(1-k/n*.75),h*k/n+z0) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))]
        for k in range(n):
            A,B=lv(k),lv(k+1)
            for i in range(4):beam(A[i],B[i],.055,m);beam(A[i],B[(i+1)%4],.03,m);beam(B[i],B[(i+1)%4],.03,m)
        box(x,y,h+z0,.5,.5,.22,Yl,.03)
    rig(2.75,.9,6.2,.75,Rd);cyl(-2.9,.9,1.2,.75,2.7,Dk,.1);[tor(-2.9,.9,z,.76,.04,Yl) for z in(.6,1.8)];beam((-3.1,1.2,2.5),(-3.6,1.2,5.2),.07,Ir);cone(-3.62,1.2,5.55,.2,.02,.8,mat('fire',hx('ff5a00'),.5,emit=1.4))
    for x,y,h in((-10,30,6),(9,34,5)):rig(x,y,h,1.0,Ir,-2)
    phone('petrol',0,.3,-.1,1.08)
    def barrel(x,y,m,z=-.15,r=.36):
        cyl(x,y,z+.5,r,1.0,m,.04);[tor(x,y,z+zz,r,.03,m) for zz in(.05,.36,.66,.96)];cyl(x+.15,y-.1,z+1.01,.06,.05,STEEL,.01)
    for x,y,m in((-2.5,-1.7,Rd),(-1.7,-2.1,Yl),(2.4,-1.6,Ir),(1.6,-2.2,Rd)):barrel(x,y,m)
    barrel(-2.1,-1.9,Ir,.85);p=pawn(.45,-2.6,-.15,PC[3],.85,-.15);h=sph(0,0,1.33,.45,Rd,(1,1,.75));h.parent=p;b=cyl(0,-.08,1.36,.55,.05,Rd,.02);b.parent=p;stack(-.5,-2.6,5,-.15,.8);look((0,-18.4,4.7),(0,0,4.45),48.5,4.5)
if name=='farm':   # green rows, seen from above
    env('forest',.8);sun((.5,.55,0),4.0,(1,.95,.82),.02);plane(-.2,nmat('4f9b2b','79bf3c',.9,.95),600,280);So=nmat('5a3820','7a4e2e',3,.95,bump=.4);Lf=mat('lf',hx('2f8f2a'),.8);Lg=mat('lg',hx('8ed14a'),.8);Rd=mat('rd',hx('e0281f'),.25,0,.8);Or=mat('or',hx('ff8a1a'),.45);Tk=mat('tk',hx('6a452c'),.8);Rb=mat('barn',hx('c22a20'),.5);Wt=mat('wt',hx('fbf7ee'),.5);Hy=nmat('d9a93a','f0c95a',14,.95,bump=.5);Rg=mat('rg',hx('59606c'),.5)
    for r in range(-9,10):
        if r%2:continue
        x=r*.62;[box(x,yy,-.17,.62,30,.16,So,.07) for yy in(8,)]
        for k in range(26):
            y=-5+k*.95
            if abs(x)<2.2 and -1.6<y<2.6:continue
            q=(r//2)%3
            if q==0:sph(x,y,.06,.27,Lg,(1,1,.75));[sph(x+math.cos(t)*.2,y+math.sin(t)*.2,.04,.18,Lf,(1,1,.6)) for t in(0,2.1,4.2)]
            elif q==1:sph(x,y,.04,.29,Or,(1,1,.72));cyl(x,y,.26,.035,.14,Lf,0)
            else:
                sph(x,y,.22,.27,Lf,(1,1,1.2));[sph(x+math.cos(t)*.24,y+math.sin(t)*.24,.2+.12*math.sin(3*t),.075,Rd) for t in(3.6,4.4,5.2,5.9,1)]
    e=phone('farm',0,.4,0,1.02);e.rotation_euler=(-.34,0,.1)
    x,y=-3.2,5.2;box(x,y,1.3,2.9,2.9,3.0,Rb,.02);h=2.8;mesh([(x-1.6,y-1.6,h),(x+1.6,y-1.6,h),(x,y-1.6,h+1.6),(x-1.6,y+1.6,h),(x+1.6,y+1.6,h),(x,y+1.6,h+1.6)],[(0,2,5,3),(1,4,5,2),(3,5,4)],Rg);mesh([(x-1.45,y-1.47,h),(x+1.45,y-1.47,h),(x,y-1.47,h+1.45)],[(0,1,2)],Rb);box(x,y-1.5,.7,1.4,.08,1.8,Wt,.01);box(x,y-1.54,.7,1.2,.08,1.6,Rb,.01);[box(x,y-1.58,.7,1.9,.05,.1,Wt,.01,(0,a,0)) for a in(.92,-.92)]
    for tx,ty,th in((3.6,5,2.0),(4.6,8,2.2),(0,11,2.2),(-5.4,10,2.0)):
        cyl(tx,ty,th/2-.2,.16,th,Tk,.02);[sph(tx+random.uniform(-.75,.75),ty+random.uniform(-.7,.7),th+random.uniform(-.1,1.2),random.uniform(.4,.62),Lf) for i in range(18)];[sph(tx+random.uniform(-.9,.9),ty-1.05,th+random.uniform(0,1.1),.12,Rd) for i in range(8)]
    # little tractor
    Tr=mat('tr',hx('2b7de9'),.25,.1,.9);t=[box(0,-.45,.75,.62,1.2,.5,Tr,.08),box(0,.4,.85,.8,.7,.7,Tr,.08),box(0,.4,1.75,.85,.8,.08,Tr,.03),cyl(-.2,-.75,1.25,.04,.55,BLACK,0)]
    for sx in(-1,1):t+=[cyl(sx*.55,.45,.5,.52,.28,FOAM,.07,(0,math.pi/2,0)),cyl(sx*.62,.45,.5,.26,.22,Yt:=mat('yt',hx('ffd21f'),.3),.02,(0,math.pi/2,0)),cyl(sx*.45,-.85,.32,.32,.2,FOAM,.05,(0,math.pi/2,0)),cyl(sx*.5,-.85,.32,.16,.17,Yt,.02,(0,math.pi/2,0))]+[beam((sx*.36,yy,1.1),(sx*.36,yy,1.74),.03,BLACK) for yy in(.1,.7)]
    group(t,(2.55,-2.1,-.1),(0,0,-.45),1.15);pawn(-2.4,-2.4,-.1,PC[0],1.0,.35)
    for a,b,rz in((-1.15,-3.4,.3),(1.2,-3.9,-.2)):cyl(a,b,.3,.46,.8,Hy,.06,(0,math.pi/2,rz))
    look((0,-16.2,11.5),(0,.1,3.95),48.5,7,(0,0,3.5))
if name=='space':   # drifting phone over a giant ringed planet
    env('studio',.3);back('4a14a0','0a0430',-6,16,.9);st=mat('st',(1,1,1),.5,emit=14)
    for i in range(420):sph(random.uniform(-16,16),27,random.uniform(-6,20),random.uniform(.012,.05),st)
    area((-10,-8,12),(0,0,3),2600,3,(1,.92,.85));area((9,2,5),(0,0,4),1500,4,(.2,.75,1));area((0,-12,-3),(0,0,3),420,5,(1,.2,.8))
    P=nmat('d6457a','ffc27a',1.0,.6,.35,.65,(.12,.12,1.7));sph(0,9,-6.2,8.6,P);rm=nmat('ffd9a0','8a4ad0',3,.5)
    for R,w in((10.6,.38),(11.6,.45),(12.7,.3)):
        o=tor(0,9,-3.2,R,w,rm,(.16,-.24,0));o.scale=(1,1,.05)
    sph(3.5,8,10.2,.85,nmat('1c56b8','6fe0c0',1.6,.5,.45,.55));sph(-3.9,7,3.4,.5,nmat('8a86a0','cfcbe0',4,.9,bump=.5))
    e=tilt(phone('space',.15,0,1.2,1.0,.28),-.17)
    Gs=mat('glass',(1,1,1),.0,trans=1);Gs.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value=1.12
    for x,y,z,c,r,s,l in((-2.45,-1.6,1.7,4,.3,1.15,.4),(2.6,-1.4,5.2,2,-.45,.95,-.5)):
        p=pawn(0,0,0,PC[c],s,l);p.location=(x,y,z);p.rotation_euler=(0,r,l);g=sph(0,0,1.2,.62,Gs);g.parent=p;t=tor(0,0,.72,.38,.07,WHITE);t.parent=p;b=box(0,.42,.62,.5,.28,.6,WHITE,.08);b.parent=p
    Rw=mat('rw',hx('f4f4f6'),.2,.1,1);Rr=mat('rr',hx('ff2f6d'),.2,0,1);Fl=mat('fl',hx('ff8a1a'),.5,emit=3);o=[cyl(0,0,1.1,.42,1.5,Rw,.05),cone(0,0,2.25,.42,.03,.8,Rr),cone(0,0,.25,.3,.42,.25,STEEL),tor(0,-.38,1.4,.17,.04,STEEL,(math.pi/2,0,0)),sph(0,-.36,1.4,.16,mat('wn',hx('35d0ff'),.05,emit=1.5),(1,.4,1)),cone(0,0,-.45,.02,.26,1.2,Fl)]+[box(math.cos(t)*.52,math.sin(t)*.52,.5,.4,.06,.7,Rr,.02,(0,.35,t)) for t in(.5,2.594,4.688)]
    group(o,(2.1,-2.2,.9),(0,.6,.2),.95);die((-2.9,-1.2,5.6),(.5,.6,.3),.75);die((-1.3,-3.1,.45),(1,.3,.8),.55)
    for i in range(13):coin((random.choice((-1,1))*random.uniform(2.3,3.5),random.uniform(-3,-1),random.uniform(-.4,7.5)),(random.uniform(.8,2),random.random()*3,0),.5)
    look((0,-18.4,4.4),(0,0,4.75),48.5,5)
if name in('icon','iconfg'):   # headset mascot, close up
    env('studio',.45);back('ff9d00','ff0f78',-2.2,4.6,1.0) if name=='icon' else setattr(sc.render,'film_transparent',True);area((-4,-8,7),(0,0,1.2),520,4,(1,.97,.92));area((5,-2,3),(0,0,1.2),420,2.5,(1,.75,.35));area((-4,3,3),(0,0,1.2),420,2.5,(.45,.6,1))
    B=hx('5a1ff0');p=pawn(0,0,0,B,1,.16);Y=mat('hb',hx('ffc414'),.28,.0,1);D=mat('hc',hx('15101f'),.3,0,.9);M=mat('mo',hx('5c0a2e'),.4);T=mat('tg',hx('ff4f7d'),.35);Te=mat('te',(1,1,1),.15,0,1)
    def patch(u0,u1,v0,v1,r,m):
        V=[];N=24
        for a in range(N+1):
            for b in range(N+1):
                u=u0+(u1-u0)*a/N;v=v0+(v1-v0)*b/N;x=.215*u;z=1.115+.035*u*u-v*.2*math.sqrt(max(0,1-u*u));V.append((x,-math.sqrt(max(0,r*r-x*x-(z-1.2)**2)),z))
        o=mesh(V,[(a*(N+1)+b,a*(N+1)+b+1,(a+1)*(N+1)+b+1,(a+1)*(N+1)+b) for a in range(N) for b in range(N)],m,True);o.parent=p
    patch(-1,1,0,1,.4235,M);patch(-.62,.62,.62,1,.4265,T);patch(-.93,.93,0,.3,.4285,Te)
    o=[band(.5,.07,1.22,Y,1.08)]
    for sx in(-1,1):o+=[cyl(sx*.47,0,1.2,.235,.17,D,.06,(0,math.pi/2,0)),cyl(sx*.575,0,1.2,.17,.06,Y,.025,(0,math.pi/2,0))]
    c=bpy.data.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=.028;sp=c.splines.new('BEZIER');sp.bezier_points.add(1)
    for bp,co,l,rr in zip(sp.bezier_points,[(-.52,-.08,1.08),(-.3,-.5,.93)],[(-.52,.05,1.15),(-.42,-.46,.93)],[(-.52,-.3,.96),(-.2,-.53,.93)]):bp.co=co;bp.handle_left=l;bp.handle_right=rr
    q=bpy.data.objects.new('q',c);sc.collection.objects.link(q);c.materials.append(D);o+=[q,sph(-.27,-.51,.93,.075,D)]
    for z in(.18,-.18):pass
    for x in o:x.parent=p
    die((.56,-.62,.6) if name=='icon' else (.5,-.62,.72),(.3,.25,.55),.36);cam((0,-9,1.3),(.02,0,1.19 if name=='icon' else 1.2),184 if name=='icon' else 118)
