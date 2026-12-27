"""Clay puppet. Export evaluated meshes and 48 stepped poses for the book.

Use Blender with the trusted AI-Skills-Lab tools/clay_cpu.py adapter.
Frames 1–6 hold, 7–23 flutter up, 24–42 glide down, 43–48 settle.
"""
import bpy
from math import sin, cos, pi
from pathlib import Path
import json
from claylib import (cli, reset, setup_render, world, clay, glossy_black, empty,
                     sphere, area_light, camera, Boil, key, constant_interp, run)

opts = cli('butterfly')
out = Path(opts['out'])
out.mkdir(parents=True,exist_ok=False)
reset()
scene = setup_render(res=opts['res'],samples=opts['samples'],frames=48)
world((.77,.84,1),.31)
scene.view_settings.exposure = -.85
scene.cycles.max_bounces = 3
dyes = {'cocoa':0x452943,'honey':0xffaf36,'blush':0xfc6445,'jade':0x239594,
        'pool':0x68dace,'cream':0xffecb7,'eye':0x201832,'leaf':0x6ea85d}
swatches={}
for name,h in dyes.items():
    rgb=[((h>>i&255)/255)**2.2 for i in (16,8,0)]
    swatches[name]=glossy_black() if name=='eye' else clay(name,rgb,scale=.18,sss=.045)
body=empty('Moth')
wings=[empty('Left',parent=body),empty('Right',parent=body)]
parts=[body,*wings]
meshes=[]


def bead(owner, name, xyz, radii, tilt=0, detail=12):
    r=max(radii)*.001
    ob=sphere(name,r=r,loc=tuple(x*.001 for x in xyz),
              scale=tuple(x*.001/r for x in radii),mat=swatches[name],
              lumpy=r*.072 if name!='eye' else 0,segs=detail,rings=detail//2)
    ob.rotation_euler.y=tilt
    ob.parent=owner
    if owner in parts:
        meshes.append((ob,parts.index(owner),dyes[name]))


# Millimetre-scale, rounded, separately articulated clay cutouts.
for s,hinge in zip([-1,1],wings):
    for z,tilt,a,b,pigment in [(11,.88,16,26,'jade'),(-10,-.83,12,19,'blush')]:
        x=22 if z>0 else 17
        bead(hinge,'cocoa',(s*x,2,z),(a,5,b),s*tilt,18)
        bead(hinge,pigment,(s*x,-.35,z),(a-2.1,3.8,b-2.8),s*tilt,18)
        bead(hinge,'pool' if z>0 else 'honey',(s*x,-3,z),(a*.51,2.1,b*.62),s*tilt,14)
    for x,z in [(35,17),(31,23),(25,26),(25,-16),(20,-19)]:
        bead(hinge,'cream',(s*x,-3.75,z),(1.95,1.16,1.95))
    bead(hinge,'cocoa',(s*20,-5.1,12),(4,1.68,4.6),.63*s)
    bead(hinge,'honey',(s*20,-6.16,12),(2.47,1.03,2.67))
bead(body,'cocoa',(0,-4,-3),(7,6,21),detail=18)
for z in (-15,-9,-3):
    bead(body,'honey',(0,-5,z),(6.42,5.91,3.15))
bead(body,'honey',(0,-8,12),(12,9,10),detail=20)
for s in [-1,1]:
    bead(body,'eye',(s*4.6,-16.1,13),(1.94,1.39,2.4))
    bead(body,'cream',(s*4.6-.44,-17.31,13.85),(.63,.47,.64),detail=8)
    bead(body,'blush',(s*7.6,-14.21,9.8),(2.08,1.11,1.25))
    bead(body,'cocoa',(s*5.5,-8,23.6),(.76,1,7.95),s*.45)
    bead(body,'blush',(s*9.4,-8,30),(2.97,2.73,2.85))
    bead(body,'cocoa',(s*.79,-16.9,9),(.99,.46,.39),-s*.47)
bpy.context.view_layer.update()
# Bake modifiers, keeping the hinges and three mesh groups independent.
deps=bpy.context.evaluated_depsgraph_get()
data={'groups':[[],[],[]],'poses':[]}
for obj,index,col in meshes:
    actual=obj.evaluated_get(deps)
    mesh=actual.to_mesh()
    mesh.calc_loop_triangles()
    pos=[]
    for v in mesh.vertices:
        co=actual.matrix_local @ v.co
        pos.extend(round(n*10000) for n in (co.x,co.z,-co.y))
    data['groups'][index].append([col,pos,[k for t in mesh.loop_triangles for k in t.vertices]])
    actual.to_mesh_clear()

# The sculpt's proof stage is omitted from the exported meshes.
bead(None,'jade',(0,125,15),(440,30,310),detail=32)
for i in range(17):
    a=i*pi*2/17
    bead(None,'leaf', (90*sin(a),57,56*cos(a)+23),(18,11,44),a,16)
for j,(x,z) in enumerate([(-59,7),(56,51),(-37,67),(43,-10)]):
    for i in range(7):
        a=2*pi*i/7
        bead(None,'cream' if j%2 else 'honey',(x+11*sin(a),24,z+11*cos(a)),(6,5,9),a,14)
    bead(None,'blush',(x,20,z),(8,6,8))
area_light('Window',(-.23,-.21,.35),(0,0,.03),4,.24,(1,.87,.67))
area_light('Sky',(.19,-.18,.14),(0,0,.03),.89,.18,(.67,.83,1))
area_light('Halo',(.13,.08,.205),(0,0,.03),2,.14,(1,.83,.52))
camera((0,-.455,.079),(0,0,.039),lens=102,fstop=6.3)
hand=Boil(489)
for f in range(1,49):
    phase=max(0,min(1,(f-6)/36))
    a=phase*pi*2
    lift=sin(phase*pi)**2
    spread=.12+(.46-.46*cos(6*a))*(.17+.83*lift)
    wobble=hand.v()
    x=-.021*sin(a)+wobble.x
    z=.031+.021*lift+wobble.z
    roll=.19*cos(a)+.09*sin(2*a)+hand.e().y
    key(body,f,(x,0,z),rot=(0,roll,0))
    for s,w in zip([-1,1],wings):
        key(w,f,rot=(0,0,s*spread))
    data['poses'].append([round(n,5) for n in [x,z-.031,-roll,spread]])
constant_interp()
with (out/'butterfly.json').open('x') as stream:
    json.dump(data,stream,separators=(',',':'))
run(scene,opts)
