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
world((.51,.61,.75),.65)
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

skin='ffd1ad';red='dc3538';ruby='8e2122';cream='fff1c7';hair='442329';black='211522'
navy='253354';amber='ffa128';gold='ffcf58';blue='1a7581'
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
    bead('3c354a',i*8,5,4,8,4.8,10.2)
    bead('e13f2a',i*8,6.4,11,6,3.3,3.17)
    for j in range(4):bead(cream,i*(5+j*2),5.2,14-.21*abs(j-1.5),.67,.39,.44)
    bead('965030',i*8,2,3,8.45,2.04,11.33)
    bead(cream,i*8,10,1,8,2.26,8.67)
    part('arm'+tag,'coat',(i*15,40,.5))
    bead(amber,i*17,33,1,7.29,11.75,7.52,i*.15)
    bead('c95e19',i*18.3,25.2,1,7,2.6,7)
    bead(cream,i*18.5,24.2,1.2,7.45,2.3,7.21)
    bead(skin,i*18.9,18.7,1.3,5.85,6.97,5.07)
    for k in range(6):
        a=2*pi*k/6
        bead('e9432c',i*18.6+5.39*cos(a),26.35,1.2+5.21*sin(a),2.69,1.56,2.64,low=True)
    bead(skin,i*15.4,20.4,4,3.48,3.83,2.81)
    for j in range(3):bead(skin,i*(15.8+3.08*j),15.3,2.4,1.93,3.44,2.75)
# A plush rabbit bonnet with separately hinged ears. The fringe lifts above
# the brow line so that a glance still reads at a phone's viewing distance.
part('face','coat',(0,46,1))
bead(hair,0,67,-2.4,25,22.5,20.7)
bead(skin,0,65,2,25.05,20.4,21.05)
for i in [-1,1]:
    bead('ffb289',i*23.7,62.7,1,4.2,5.7,4.3)
    bead('ed8468',i*24.5,63,4.6,2.02,3.31,1.24)
    bead(hair,i*21,72,10.9,3.05,8.3,4.9,-i*.21)
    bead('5c3026',i*20.5,71.5,14,1.65,6.13,2.12,-i*.19)
    for j in range(3):
        x=12.9+1.45*j
        z=2+21.05*sqrt(1-(x/25.05)**2-(5/20.4)**2)
        bead('ffb599',i*x,60.05+.71*(j%2),z,.38,.61,.39,-.23)
bead('ff9878',0,61.4,22.5,1.55,1.16,1.32)
bead('ffdfbb',-.35,61.87,23.73,.56,.29,.21)
for x,y,r in [(-17,76,-.42),(-12,77,-.68),(-6,78,-.71),(.1,77,-.72),(7,77.9,.6),(14,77.4,.64),(18,75.6,.45)]:
    z=2+20.6*sqrt(1-(x/25.7)**2-((y-65)/21.05)**2)
    bead(hair,x,y,z,3.8,6.3,2.95,r)
    bead('75452d',x-.92,y+.23,z+2.87,.42,2.1,.34,r)
# Scarlet padded hood, fleece hem, blanket stitching and an applique plum blossom.
bead('de3b37',0,83,-1,28.3,16.8,24.8)
for i in [-1,1]:
    bead('ad242e',i*24.5,72,-2.3,5.8,10,8.95)
    bead(cream,i*25.4,69.8,-.1,5.56,8.42,8.25)
    bead('ec4c42',i*26.7,68.7,-.35,4.92,6.39,7.52)
    bead('ffda70',i*27.9,69,5.45,1.7,2.07,1.07)
bead('ffedce',0,79.9,0,28.93,4.65,25.02)
for j in range(30):
    a=2*pi*j/30
    bead('fff5dd' if j%2 else 'ffefcf',26.54*cos(a),79.8+rnd.uniform(-.36,.36),22.68*sin(a),3.21,4.07,3.12,.28,low=True)
    bead(gold,26.3*cos(a),85.38,23.38*sin(a)-.73,1.39,.53,.94,-.52,low=True)
for i in [-1,1]:
    for j in range(3):
        bead('ffcc76',i*(3.4+5.35*j),89.4+(j%2)*2.32,21.85-(.87+1.73*j)*j,.84,1.09,.91)
for j in range(5):
    a=2*pi*j/5+.14
    bead('f33f40',16+3.08*sin(a),80+3.08*cos(a),21.55-1.4*sin(a),2.38,3.04,1.94,-a)
    bead('ffcf63',16+1.95*sin(a),80+1.95*cos(a),23.03-1.16*sin(a),.6,1.17,.62,-a)
bead('ffe784',16,80,23.4,1.69,1.84,1.68)
for i,tag in [(-1,'L'),(1,'R')]:
    part('ear'+tag,'face',(13*i,92,-2))
    bead('c73033',i*16.1,99.1,-2,7.74,9.08,6.58,-i*.27)
    bead('fff3d5',i*17.9,103.45,-1,6.86,12.37,5.97,-i*.38)
    bead('ff998f',i*17.8,104.35,3.41,3.74,8.92,2.07,-i*.38)
    bead('ffc2a4',i*17.99,105.17,5.27,1.05,5.47,.42,-i*.38)
part('brows','face',(0,69,21))
for i in [-1,1]:
    bead('522527',i*10.21,71.26,20.05,3.41,.89,1.41,i*.04)
# Glossy eyes with a dark limbal edge, warm iris and two window reflections.
part('eyes','face',(0,64.3,20.91))
for i in [-1,1]:
    x=i*10.35
    bead('3a1a1c',x,64.3,20.93,3.62,4.53,2.37)
    bead('ab5524',x,63.55,21.38,3.1,3.58,2.27)
    bead(black,x,64.96,21.67,2.97,3.51,2.37)
    bead('fffdf2',x-1.08,66.24,23.88,1.22,1.23,.68)
    bead('fff6dd',x+1.09,63.25,23.73,.51,.54,.35)
    bead('ffa759',x-.29,61.72,23.28,1.03,.34,.23,.11)
part('happy','face',(0,64,21))
for i in [-1,1]:
    for j in range(8):
        a=(j-3.5)/3.5
        ob=bead('482127',i*(10.41+3.22*a),64.95-1.55*a*a,21.68-1.51*a,.97,.89,1.05,low=True)
        ob.hide_render=True
# A rounded open laugh. Bend all three lip components over the cheeks.
part('smile','face',(0,56.65,21.62))
bead('772033',0,56.94,21.62,4.93,2.91,1.54)
bead('ff7977',0,55.91,22.84,3.41,1.39,.64)
bead('fff6e6',0,58.42,22.82,2.32,.46,.45)
part('surprise','face',(0,57.1,21.5))
ob=bead('81293b',0,57.1,21.74,1.98,2.11,1.13)
ob.hide_render=True
# Bake replacement face and movement channels on twos. The interactive reader
# supplies the ground, grip positions, camera and the time held at each contact.
actor=empty('pose')
jitter=Boil(18)
poses=[]
for f in range(1261):
    t=f/12
    glance=.068*sin(2*t)
    blink=.098 if (f%41<2 or f%79==45) else 1
    surprise=ease(seg(f,80*12,81*12))*(1-ease(seg(f,90*12,92*12)))
    wave=(17<t<21 or 99<t<102)
    lift=(.52*sin(t*9.7) if wave else 0)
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
camera((.042,-.272,.081),(0,0,.056),68,4.5)
sc.render.filepath=str(Path.cwd()/'proof.png')
bpy.ops.render.render(write_still=True)
