"""冬冬 • physical sculpt and baked 12 fps performances for the WebGL puppet.
Use AI-Skills-Lab/tools/clay_cpu.py from Blender 4.3+. Coordinates in mm,
+Y up, +Z facing the audience. The mobile reader batches one mesh per pivot.
"""
from math import pi, sin, cos, exp, sqrt
from pathlib import Path
import base64, json, struct, sys, random
import bpy
from mathutils import Vector
from claylib import (reset, setup_render, clay, sphere, glossy_black, area_light, world,
                     camera, Boil, constant_interp, key, empty, seg, ease)

reset()
sc=setup_render(res=(600,640),samples=9,frames=1261)
world((.38,.52,.77),.45)
sc.view_settings.exposure=-.85
palette={}; parts={}; molds={}; rnd=random.Random(35)
def to_xyz(a):
    x,y,z=a
    return (x*.001,-z*.001,y*.001)
def colour(k):
    if k not in palette:
        rgb=tuple((n/255)**2.15 for n in bytes.fromhex(k))
        palette[k]=glossy_black() if k=='211522' else clay(k,rgb,scale=.14)
    return palette[k]
def part(name, parent, origin):
    global node, offset
    node=name
    offset=origin
    parts[name]=[parent,origin,[]]
def bead(k,x,y,z,w,h,d,angle=0,tilt=0,low=False):
    # Semi-axes. Reuse the displaced molds but keep each hand-placed transform.
    shape=0 if low or max(w,h,d)<2.6 else (1 if max(w,h,d)<10 else 2)
    u=shape*3+rnd.randrange(3)
    if u not in molds:
        segs,rings=[(8,6),(14,9),(28,19)][shape]
        ob=sphere('mold',.01,segs=segs,rings=rings,lumpy=.00039,seed=u+2)
        me=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        bpy.data.objects.remove(ob,do_unlink=True)
        me.calc_loop_triangles()
        vs=[v.co for v in me.vertices]
        pos=[round(n*10000) for p in vs for n in (p.x,p.z,-p.y)]
        idx=[i for tri in me.loop_triangles for i in tri.vertices]
        molds[u]=(me,pos,idx)
    m=molds[u][0]
    ob=bpy.data.objects.new(node,m)
    bpy.context.collection.objects.link(ob)
    if not m.materials:m.materials.append(colour(k))
    ob.material_slots[0].link='OBJECT';ob.material_slots[0].material=colour(k)
    ob.location=to_xyz((x,y,z));ob.scale=(w/10,d/10,h/10)
    ob.rotation_euler=(tilt,-angle,0)
    parts[node][2].append([u,k,*[round(a-b,2) for a,b in zip([x,y,z],offset)],w,h,d,round(angle,3),round(tilt,3)])
    return ob

def stitch(k,p,q,r):
    x,y,z=p;dx,dy,dz=[j-i for i,j in zip(p,q)]
    import math
    bead(k,x+dx/2,y+dy/2,z+dz/2,r,sqrt(dx*dx+dy*dy+dz*dz)/2+.27*r,r,
         -math.atan2(dx,dy),math.atan2(dz,math.hypot(dx,dy)),True)

skin='ffbc87';red='bd3527';ruby='8e2122';cream='fff1c7';hair='381d23';black='211522'
navy='253354';amber='ed9127';gold='ffcf58';blue='1a7581'
part('coat','root',(0,19,0))
bead(amber,0,32,0,18,19,13)
bead('c7631b',0,22,0,18.6,4.4,13.6)
bead(gold,0,23.2,0,18.7,3.7,13.7)
bead('faab35',-5,33,2,12.7,16,11.5,-.18)
for j in range(3):
    y=26.7+6.05*j;z=13.9-abs(j-1)*.65
    bead('96381e',-.1,y,z,5,.87,1)
    for i in [-1,1]:bead('432539',3*i,y,z+.46,1.35,1.25,1.1)
    bead(cream,.1,y,z+.57,2.3,.62,.79,.16)
for i in [-1,1]:
    for j in range(4):bead(cream,10.7*i,27+j*3.5,11.2,.32,1,.38)
bead(ruby,0,44,0,19,6,14.9)
bead('e83b2c',0,46.5,2,19.9,5.4,14.7,-.06)
bead(red,-12,44,10,6,6,5)
bead('e43929',-15,35,13,4.9,11.9,2.9,-.28)
for j in range(5):bead(ruby,-20+j*1.52,23.8,13,.68,3.5,1,-.22)
for i,tag in [(-1,'L'),(1,'R')]:
    part('boot'+tag,'root',(i*8,21,0))
    bead(navy,i*8,14,0,7.1,10.3,7)
    bead('212037',i*8,6.7,1,7.9,6.1,9.5)
    bead('3c2e3c',i*8,5,4,8,4.8,10.2)
    bead('965030',i*8,2,3,8.45,2.04,11.33)
    bead(cream,i*8,10,1,8,2.26,8.67)
    part('arm'+tag,'coat',(i*15,40,.5))
    bead(amber,i*17,33,1,7.29,11.75,7.52,i*.15)
    bead('c95e19',i*18.3,25.2,1,7,2.6,7)
    bead(cream,i*18.5,24.2,1.2,7.45,2.3,7.21)
    bead(skin,i*18.9,18.7,1.3,5.65,6.62,5.07)
    bead(skin,i*15.4,20.4,4,3.48,3.83,2.81)
    for j in range(3):bead(skin,i*(15.8+3.08*j),15.3,2.4,1.93,3.44,2.75)
part('face','coat',(0,46,1))
bead(hair,0,68,-2,24,22.7,20)
bead(skin,0,64,2,23.78,19.43,20.1)
for i in [-1,1]:
    bead('fc9b70',i*23,62,1,4.5,6,4)
    bead('ca5c44',i*24,63,3.7,2,3.2,1.1)
    bead('f57c60',i*14.2,59.6,17.3,4.6,2.54,1.35,-i*.09)
    for j in range(3):bead('cd6148',i*(12+j*1.4),59.7+(j%2),18.6,.32,.4,.3)
    bead(hair,i*20.9,71,9,3.08,8.7,5.16,-i*.21)
    bead(hair,i*9.6,73,19.42,3.57,1.06,1.34,i*.12)
bead('f99563',0,62.2,22,2.12,1.78,1.62)
for j in range(6):bead('48222a',-16+j*5.6,78+sin(j*1.8),16-abs(j-2.5),4.97,4.69,3.37,-.5)
# Tiger-eared cap, cable ridge, fleece and gold stitching.
bead(red,0,82,0,26.9,17.5,23)
for i in [-1,1]:
    bead(ruby,i*20,93.5,0,8.5,9.1,6.3)
    bead(gold,i*20,94.1,3,7.25,7.45,4.53)
    bead('c94927',i*20,94.1,6.24,4.82,5,1.95)
    bead(ruby,i*24,73,-.7,5,9,9)
    bead('f35327',i*24.7,72,.2,4.57,8.7,8.47)
bead(cream,0,78.3,0,27.76,5.7,23.97)
for j in range(28):
    a=2*pi*j/28
    bead(cream,25*cos(a),78.3+rnd.uniform(-.42,.42),21.39*sin(a),3,3.55,2.9,low=True)
    bead('fec341',24.6*cos(a),84,21.5*sin(a),1.16,1.71,1.2,.18)
for i in [-1,1]:
    bead(cream,i*9,88.7,17.7,5.22,5.2,3.22)
    bead(hair,i*8.9,89,20,2.93,3.07,1.8)
    bead(cream,i*8.9-.88,90,21.58,.76,.82,.57)
    bead('41212a',i*10,93.25,16.4,5.2,1.14,2,i*.38)
bead('f79427',0,85.91,21.74,5.8,3.67,2.7)
bead(hair,0,86.87,24,2.46,1.54,1.3)
for j in range(3):bead(gold,0,92+j*2,18-2*j,3.32-j*.4,.62,1)
part('eyes','face',(0,66,20))
for i in [-1,1]:
    bead(black,i*9.1,65.93,20.32,3.02,3.88,2.46)
    bead('fffef4',i*9.1-1,67.4,22.43,.91,.92,.55)
    bead(cream,i*9.1+.92,64.85,22.65,.37,.38,.23)
part('smile','face',(0,56.3,20.4))
bead('651f21',0,56.6,20.48,4.02,2.67,1.24)
bead('f87061',0,55.8,21.44,2.57,1.16,.55)
# Bake replacement face and movement channels on twos. The interactive reader
# supplies the ground, grip positions, camera and the time held at each contact.
actor=empty('pose')
jitter=Boil(18)
poses=[]
for f in range(1261):
    t=f/12
    glance=(sin(t*3.1)*.56 if 13<t<17 else .09*sin(2*t))
    blink=.098 if (f%37<2 or f%73==45) else 1
    surprise=ease(seg(f,80*12,81*12))*(1-ease(seg(f,90*12,92*12)))
    wave=(18<t<21 or 99<t<102)
    lift=(.41*sin(t*12) if wave else 0)
    v=jitter.v();r=jitter.e()
    key(actor,f+1,loc=v,rot=(r.x,glance,lift),scale=(1-.52*surprise,blink,1+.49*surprise))
    poses.extend([round(v.x*100000),round(v.z*100000),round((r.x+glance)*120),
                  round(lift*120),round(blink*100),round(surprise*100)])
constant_interp()
output=Path(sys.argv[-1])
data=dict(parts=parts,molds={u:[p,i] for u,(_,p,i) in molds.items()},
          poses=base64.b64encode(struct.pack('b'*len(poses),*poses)).decode())
output.write_text(json.dumps(data,separators=(',',':')))
area_light('sun',(-.16,-.18,.25),(0,0,.06),1.8,.21,(1,.82,.64))
area_light('rim',(.08,.09,.15),(0,0,.05),2.35,.15,(.54,.82,1))
camera((.042,-.233,.084),(0,0,.053),68,4.5)
sc.render.filepath=str(Path.cwd()/'proof.png')
bpy.ops.render.render(write_still=True)
