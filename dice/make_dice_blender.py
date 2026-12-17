import bpy, math, sys, os
from mathutils import Vector, Euler
OUT=sys.argv[sys.argv.index('--')+1]
os.makedirs(OUT,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'
sc.cycles.device='CPU'; sc.cycles.samples=64; sc.cycles.use_denoising=True
sc.render.resolution_x=sc.render.resolution_y=320
sc.render.film_transparent=True
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
sc.view_settings.view_transform='Standard'

def mat(name,col,rough,sss=0.0,spec=0.5,coat=0.0):
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=col
    b.inputs['Roughness'].default_value=rough
    for k,v in (('Subsurface Weight',sss),('Coat Weight',coat),('Specular IOR Level',spec)):
        if k in b.inputs: b.inputs[k].default_value=v
    if sss and 'Subsurface Radius' in b.inputs: b.inputs['Subsurface Radius'].default_value=(.4,.3,.2)
    if sss and 'Subsurface Scale' in b.inputs: b.inputs['Subsurface Scale'].default_value=.15
    return m
ivory=mat('ivory',(0.96,0.92,0.80,1),0.28,sss=0.25,spec=0.6,coat=0.35)
red=mat('red',(0.55,0.02,0.04,1),0.3,coat=0.4)

# bevelled cube
bpy.ops.mesh.primitive_cube_add(size=2)
cube=bpy.context.object
bv=cube.modifiers.new('bev','BEVEL'); bv.width=0.16; bv.segments=6; bv.limit_method='NONE'
bpy.ops.object.modifier_apply(modifier='bev')
bpy.ops.object.shade_smooth()
cube.name='die'

FR={ # normal, u, w
 'mY':((0,-1,0),(1,0,0),(0,0,1)),'pY':((0,1,0),(-1,0,0),(0,0,1)),
 'pX':((1,0,0),(0,1,0),(0,0,1)),'mX':((-1,0,0),(0,-1,0),(0,0,1)),
 'pZ':((0,0,1),(1,0,0),(0,1,0)),'mZ':((0,0,-1),(1,0,0),(0,-1,0))}
VAL={1:'mY',6:'pY',2:'pX',5:'mX',3:'pZ',4:'mZ'}
PIPS={1:[(0,0)],2:[(-1,1),(1,-1)],3:[(-1,1),(0,0),(1,-1)],4:[(-1,1),(1,1),(-1,-1),(1,-1)],
      5:[(-1,1),(1,1),(0,0),(-1,-1),(1,-1)],6:[(-1,1),(1,1),(-1,0),(1,0),(-1,-1),(1,-1)]}
OFF=0.5; R=0.23; LIFT=0.10
cut=[]
for v,k in VAL.items():
    n,u,w=[Vector(x) for x in FR[k]]
    for a,b in PIPS[v]:
        c=n*(1+LIFT)+u*(a*OFF)+w*(b*OFF)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=R,location=c,segments=32,ring_count=16)
        cut.append(bpy.context.object)
bpy.ops.object.select_all(action='DESELECT')
for o in cut:o.select_set(True)
bpy.context.view_layer.objects.active=cut[0]
bpy.ops.object.join()
cutter=bpy.context.object; cutter.name='cutter'

pips=cube.copy(); pips.data=cube.data.copy(); bpy.context.collection.objects.link(pips)
pips.scale=(1.003,)*3; pips.name='pips'
m=pips.modifiers.new('b','BOOLEAN'); m.operation='INTERSECT'; m.object=cutter; m.solver='EXACT'
m=cube.modifiers.new('b','BOOLEAN'); m.operation='DIFFERENCE'; m.object=cutter; m.solver='EXACT'
cutter.hide_render=True; cutter.hide_viewport=True
cube.data.materials.append(ivory); pips.data.materials.append(red)
for o in (cube,pips):
    for p in o.data.polygons:p.use_smooth=True

# parent pips to cube so both rotate together
pips.parent=cube;cutter.parent=cube

# camera
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=3.5
co=bpy.data.objects.new('c',cam); bpy.context.collection.objects.link(co)
co.location=(0,-10,0); co.rotation_euler=(math.radians(90),0,0); sc.camera=co
# lights
def area(loc,energy,size,col=(1,1,1)):
    l=bpy.data.lights.new('l','AREA'); l.energy=energy; l.size=size; l.color=col
    o=bpy.data.objects.new('l',l); bpy.context.collection.objects.link(o); o.location=loc
    d=(Vector((0,0,0))-Vector(loc)); o.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); return o
area((-3,-5,6),420,4,(1,.96,.88)); area((5,-4,1),90,4,(.8,.88,1)); area((0,-6,-3),40,6)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True
bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(.75,.78,.9,1); bg.inputs[1].default_value=.25

ROT={1:(0,0,0),6:(0,0,180),2:(0,0,-90),5:(0,0,90),3:(90,0,0),4:(-90,0,0)}
TILT=40
def pose(base,xdeg):
    e=Euler([math.radians(a) for a in base],'XYZ').to_matrix().to_4x4()
    from mathutils import Matrix
    r=Matrix.Rotation(math.radians(xdeg),4,'X')@e
    cube.matrix_world=r;bpy.context.view_layer.update()
def render(name):
    sc.render.filepath=os.path.join(OUT,name+'.png'); bpy.ops.render.render(write_still=True)
for v,b in ROT.items():
    pose(b,TILT); render('r%d'%v)
N=24
for k in range(N):
    pose(ROT[1],TILT+360*k/N); render('roll%02d'%k)
print('DONE')


