import bpy,sys,math,random
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:];name,W,H,smp=a[0],int(a[1]),int(a[2]),int(a[3]);random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
def mat(n,c,rough=.35,metal=0,coat=0,emit=0,trans=0,sss=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    def s(k,v):
        if k in b.inputs:b.inputs[k].default_value=v
    s('Base Color',(*c,1));s('Roughness',rough);s('Metallic',metal);s('Coat Weight',coat);s('Coat Roughness',.05);s('Transmission Weight',trans);s('Subsurface Weight',sss)
    if emit:s('Emission Color',(*c,1));s('Emission Strength',emit)
    return m
def hx(h):
    v=[int(h[i:i+2],16)/255 for i in(0,2,4)];return tuple(x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in v)
GOLD=mat('gold',hx('ffc14a'),.34,1);DARK=mat('dark',hx('14101f'),.3,0,.6);STEEL=mat('steel',hx('c9ced8'),.18,1);BLACK=mat('blk',hx('0b0b10'),.28,0,.8);FOAM=mat('foam',hx('15151b'),.95);WHITE=mat('white',hx('f5f2ea'),.2,0,1,sss=.05);PIP=mat('pip',hx('101018'),.25);LEATHER=mat('lea',hx('2a1c18'),.5)
PC=[hx(x) for x in('e63946','2b7de9','2fbf71','f4b400','9b5de5','ff7a1a')]
def add(o,m,smooth=True,bev=0,seg=4):
    o.data.materials.append(m)
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;b.limit_method='ANGLE'
    if smooth:
        for p in o.data.polygons:p.use_smooth=True
    return o
def box(x,y,z,sx,sy,sz,m,bev=.03,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=rot);o=bpy.context.object;o.scale=(sx,sy,sz);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return add(o,m,True,bev)
def cyl(x,y,z,r,d,m,bev=.02,rot=(0,0,0),v=64):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,vertices=v,location=(x,y,z),rotation=rot);return add(bpy.context.object,m,True,bev)
def sph(x,y,z,r,m,sc3=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=64,ring_count=32,location=(x,y,z));o=bpy.context.object;o.scale=sc3;return add(o,m)
def tor(x,y,z,R,r,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=96,minor_segments=24,location=(x,y,z),rotation=rot);return add(bpy.context.object,m)
def group(objs,loc=(0,0,0),rot=(0,0,0),s=1):
    e=bpy.data.objects.new('g',None);sc.collection.objects.link(e)
    for o in objs:o.parent=e
    e.location=loc;e.rotation_euler=rot;e.scale=(s,)*3;return e
def die(loc,rot,s=1):
    o=[];b=box(0,0,0,1,1,1,WHITE,.16);b.modifiers[0].segments=8;o.append(b)
    P={1:[(0,0)],2:[(-.24,-.24),(.24,.24)],3:[(-.25,-.25),(0,0),(.25,.25)],4:[(-.24,-.24),(.24,.24),(-.24,.24),(.24,-.24)],5:[(-.25,-.25),(.25,.25),(-.25,.25),(.25,-.25),(0,0)],6:[(-.24,-.27),(-.24,0),(-.24,.27),(.24,-.27),(.24,0),(.24,.27)]}
    for v,f in((6,lambda u,w:(u,w,.5)),(1,lambda u,w:(u,w,-.5)),(2,lambda u,w:(u,-.5,w)),(5,lambda u,w:(u,.5,w)),(3,lambda u,w:(.5,u,w)),(4,lambda u,w:(-.5,u,w))):
        for u,w in P[v]:
            p=f(u,w);n=[1,1,1];ax=[i for i in range(3) if abs(p[i])==.5][0];n[ax]=.18;o.append(sph(*p,.095,PIP,n))
    return group(o,loc,rot,s)
def coin(loc,rot=(0,0,0),s=1):
    return group([cyl(0,0,0,.5,.1,GOLD,.02),tor(0,0,.05,.42,.025,GOLD),cyl(0,0,.055,.2,.02,GOLD,.01,v=4)],loc,rot,s)
def stack(x,y,n,z=0,s=1):
    for i in range(n):coin((x+random.uniform(-.03,.03),y+random.uniform(-.03,.03),z+(.05+i*.105)*s),(0,0,random.random()*6),s)
def house(x,y,z,c,s=1,hotel=False,rz=0):
    m=mat('h',c,.25,0,.8);o=[];w,d,h=(.9,.55,.55) if hotel else(.55,.55,.42);o.append(box(0,0,h/2,w,d,h,m,.03))
    me=bpy.data.meshes.new('r');W2,D2=w/2+.05,d/2+.05;me.from_pydata([(-W2,-D2,h),(W2,-D2,h),(W2,D2,h),(-W2,D2,h),(-W2,0,h+.32),(W2,0,h+.32)],[],[(0,1,5,4),(2,3,4,5),(1,2,5),(3,0,4),(0,3,2,1)]);r=bpy.data.objects.new('r',me);sc.collection.objects.link(r);add(r,m,False,.025);o.append(r)
    return group(o,(x,y,z),(0,0,rz),s)
def pawn(x,y,z,c,s=1,look=0):
    m=mat('p',c,.18,0,1,sss=.05);E=mat('e',(1,1,1),.1,0,1);K=mat('k',(.004,.004,.006),.08,0,1)
    o=[cyl(0,0,.08,.42,.16,m,.06),cyl(0,0,.2,.33,.12,m,.05)]
    bpy.ops.mesh.primitive_cone_add(radius1=.3,radius2=.13,depth=.7,vertices=64,location=(0,0,.55));o.append(add(bpy.context.object,m));o.append(tor(0,0,.86,.16,.05,m));o.append(sph(0,0,1.2,.42,m))
    for sx in(-1,1):o.append(sph(sx*.17,-.33,1.27,.145,E));o.append(sph(sx*.17+.02,-.452,1.27,.07,K))
    return group(o,(x,y,z),(0,0,look),s)
def band(R,r,z,m,sq=1.12):
    c=bpy.data.curves.new('b','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=8;sp=c.splines.new('POLY');sp.points.add(48)
    for k in range(49):
        t=math.pi*k/48;sp.points[k].co=(R*math.cos(t),0,z+R*sq*math.sin(t),1)
    q=bpy.data.objects.new('b',c);sc.collection.objects.link(q);c.materials.append(m);return q
def headset(e,m):
    o=[band(.5,.045,1.22,m)]
    for sx in(-1,1):o+=[cyl(sx*.47,0,1.2,.2,.16,BLACK,.05,(0,math.pi/2,0)),tor(sx*.57,0,1.2,.13,.02,m,(0,math.pi/2,0))]
    c=bpy.data.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=.022;sp=c.splines.new('BEZIER');sp.bezier_points.add(1)
    for bp,co,l,r in zip(sp.bezier_points,[(-.5,-.05,1.12),(-.12,-.56,1.0)],[(-.5,.1,1.2),(-.3,-.56,.95)],[(-.5,-.35,1.02),(0,-.56,1.03)]):bp.co=co;bp.handle_left=l;bp.handle_right=r
    q=bpy.data.objects.new('q',c);sc.collection.objects.link(q);c.materials.append(BLACK);o+=[q,sph(-.1,-.56,1.0,.06,FOAM)]
    for x in o:x.parent=e
def mic(loc,s=1,rot=(0,0,0)):
    o=[cyl(0,0,.06,.75,.12,BLACK,.05),cyl(0,0,.7,.055,1.2,STEEL,.01)]
    b=[cyl(0,0,1.95,.4,.9,BLACK,.06),tor(0,0,2.4,.405,.035,GOLD),tor(0,0,1.52,.4,.03,GOLD),cyl(0,0,2.62,.375,.42,FOAM,.02),sph(0,0,2.83,.375,FOAM,(1,1,.85))]
    # woven metal grille
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.4,segments=40,ring_count=22,location=(0,0,2.83));g=bpy.context.object;g.scale=(1,1,.85);w=g.modifiers.new('w','WIREFRAME');w.thickness=.02;add(g,STEEL);b.append(g)
    bpy.ops.mesh.primitive_cylinder_add(radius=.4,depth=.42,vertices=40,location=(0,0,2.62));g=bpy.context.object
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.subdivide(number_cuts=5);bpy.ops.object.mode_set(mode='OBJECT');w=g.modifiers.new('w','WIREFRAME');w.thickness=.018;add(g,STEEL);b.append(g)
    o+=b;o.append(tor(0,0,1.95,.62,.045,STEEL,(math.pi/2,0,0)));L=mat('led',hx('35ff8f'),.3,emit=14);o.append(cyl(0,-.405,1.75,.05,.03,L,.008,(math.pi/2,0,0)));return group(o,loc,rot,s)
def rings(loc,s,c):
    m=mat('ring',c,.3,emit=5)
    for i,r in enumerate((.9,1.3,1.7)):
        cu=bpy.data.curves.new('a','CURVE');cu.dimensions='3D';cu.bevel_depth=.035-.007*i;
        for sg in(0,math.pi):
            sp=cu.splines.new('POLY');n=40;sp.points.add(n)
            for k in range(n+1):
                t=-.75+1.5*k/n+sg;sp.points[k].co=(r*math.cos(t),0,r*math.sin(t),1)
        q=bpy.data.objects.new('a',cu);sc.collection.objects.link(q);cu.materials.append(m);q.location=loc;q.scale=(s,)*3
def text(t,x,y,z,sz,m,rz=0,ext=.004):
    c=bpy.data.curves.new('t','FONT');c.body=t;c.size=sz;c.extrude=ext;c.align_x='CENTER';c.align_y='CENTER';c.font=bpy.data.fonts.load('C:/Windows/Fonts/seguisb.ttf',check_existing=True);o=bpy.data.objects.new('t',c);sc.collection.objects.link(o);c.materials.append(m);o.location=(x,y,z);o.rotation_euler=(0,0,rz);return o
def board(names,cols,base,tile,ink,S=9):
    B=mat('b',hx(base),.3,0,.7);Tm=mat('t',hx(tile),.32,0,.5);I=mat('i',hx(ink),.5);box(0,0,-.12,S+.5,S+.5,.24,mat('edge',hx('6b4423'),.35,0,.6),.06);box(0,0,.01,S+.1,S+.1,.06,B,.02)
    n=7;cw=1.45;tw=(S-2*cw)/n;k=0;gm=[mat('g%d'%i,hx(c),.25,0,.6) for i,c in enumerate(cols)]
    for side in range(4):
        rz=side*math.pi/2;c,s=math.cos(rz),math.sin(rz);R=lambda x,y:(x*c-y*s,x*s+y*c)
        x,y=R(S/2-cw/2,-S/2+cw/2);box(x,y,.06,cw-.07,cw-.07,.07,Tm,.03)
        text(['START','CUSTOMS','REST','TRAVEL'][side],x,y,.1,.22,I,rz+math.pi/4)
        for i in range(n):
            px=S/2-cw-tw*(i+.5);x,y=R(px,-S/2+cw/2);box(x,y,.06,tw-.06,cw-.07,.07,Tm,.03,(0,0,rz))
            x,y=R(px,-S/2+cw-.2);box(x,y,.1,tw-.1,.26,.03,gm[(side*2+i//4)%len(gm)],.01,(0,0,rz))
            nm,pr=names[k%len(names)];k+=1;x,y=R(px,-S/2+cw*.55);text(nm,x,y,.1,min(.17,1.25/len(nm)),I,rz);x,y=R(px,-S/2+cw*.27);text('$'+str(pr),x,y,.1,.18,I,rz)
def cam(loc,tgt,lens,f=None,focus=None):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();c.lens=lens;c.sensor_fit='AUTO'
    if f:c.dof.use_dof=True;c.dof.aperture_fstop=f;c.dof.focus_distance=(Vector(focus or tgt)-Vector(loc)).length
    sc.camera=o
def area(loc,tgt,e,size,col=(1,1,1)):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=size;l.color=col;o=bpy.data.objects.new('l',l);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
def world(c,s=1):
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(*c,1);b.inputs[1].default_value=s
def table(c,rough=.25):
    m=mat('table',c,rough,0,.4);nt=m.node_tree;b=nt.nodes['Principled BSDF'];n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=3;mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.25,4,1);tc=nt.nodes.new('ShaderNodeTexCoord');r=nt.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(*[x*.45 for x in c],1);r.color_ramp.elements[1].color=(*[min(1,x*1.4) for x in c],1)
    nt.links.new(tc.outputs['Object'],mp.inputs[0]);nt.links.new(mp.outputs[0],n.inputs['Vector']);nt.links.new(n.outputs[0],r.inputs[0]);nt.links.new(r.outputs[0],b.inputs['Base Color'])
    bpy.ops.mesh.primitive_plane_add(size=120,location=(0,0,-.24));add(bpy.context.object,m,False)
def bokeh(cols,y=16,n=70):
    ms=[mat('bk',hx(c),.5,emit=9) for c in cols]
    for i in range(n):sph(random.uniform(-22,22),y+random.uniform(0,10),random.uniform(.5,17),random.uniform(.07,.2),random.choice(ms))
OUTP=a[4]
exec(open(__file__.replace('scene.py','shots.py'),encoding='utf8').read())
p=bpy.context.preferences.addons['cycles'].preferences
for t in('OPTIX','CUDA'):
    try:
        p.compute_device_type=t;p.get_devices();[setattr(d,'use',d.type==t) for d in p.devices];break
    except Exception as e:print(e)
sc.render.engine='CYCLES';sc.cycles.device='GPU';sc.cycles.samples=smp;sc.cycles.use_denoising=True;sc.cycles.max_bounces=8
sc.view_settings.view_transform='Khronos PBR Neutral'
sc.render.resolution_x=W;sc.render.resolution_y=H;sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA' if name=='iconfg' else 'RGB';sc.render.filepath=OUTP;bpy.ops.render.render(write_still=True)
