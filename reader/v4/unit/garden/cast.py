"""Gouache characters drawn in parts. Coordinates grow up from the pins at run time."""
from io import BytesIO
from math import cos, sin
from pathlib import Path
import json
import cairosvg
import numpy as np
from PIL import Image
from storybook import Storybook
out=Path(__file__).parent
ink='#502e2a'
def p(col,d,stroke=None,w=2):
    line=stroke or 'none'
    return f'<path d="{d}" fill="{col}" stroke="{line}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>'
def l(col,d,w=2):return p('none',d,col,w)
def oval(c,x,y,a,b,angle=0):
    return f'<ellipse fill="{c}" cx="{x}" cy="{y}" rx="{a}" ry="{b}" transform="rotate({angle} {x} {y})"/>'
def g(d,tr):return f'<g transform="{tr}">{d}</g>'
def mirror(d):return g(d,'scale(-1 1)')
def trim(col,lines):return ''.join(l(col,d,w) for d,w in lines)
parts={}
def piece(key,box,art):parts[key]=(box,art)
def little():
    hair='#35252b'
    # The child's head pivots at the nape. Keep the pigtails separate.
    def eye(x,y):
        a=oval('#fff4d8',0,0,14,16)+oval('#572826',3,-1,11,15)+oval('#241a24',4,-3,9,12)
        a+=l('#ad5935','M-4 8Q2 15 9 8',3)+oval('#fff8e6',-2,-7,3,3)
        a+=l(hair,'M-17 -11Q-11 -19 0 -17Q13 -17 15 -3M-10 -14L-20 -18',4)
        a+=l('#62302d','M-15 -30Q-6 -36 6 -32',4)
        return g(a,f'translate({x} {y})')
    hairdo=p(hair,'M-74 -55Q-103 -104 -64 -141C-35 -176 59 -168 75 -117Q96 -60 57 -32Q-12 -7 -74 -55Z',ink)
    face=p('#ffc381','M-60 -73Q-69 -105 -27 -126Q61 -151 67 -83C67 -56 83 -39 45 -20Q15 -3 -22 -20Q-61 -30 -60 -73Z','#743e33',2.5)
    face+=p('#ef8a55','M-60 -72Q-48 -31 -10 -24Q22 -14 58 -30Q22 5 -39 -27Z')
    face+=p('#ffda95','M-41 -83Q-24 -112 35 -110L54 -94L49 -81Q1 -90 -41 -56Z')
    face+=oval('#f58559',-36,-48,20,12,14)+oval('#fc9264',59,-52,11,10)
    face+=oval('#ffc788',-58,-60,13,17,-15)+l('#cc6946','M-62 -54Q-65 -68 -55 -60',3)
    face+=eye(-10,-70)+eye(46,-74)
    face+=l('#c86340','M24 -55L30 -52L25 -51',2.3)
    face+=p('#7d2828','M2 -41Q17 -35 36 -45Q28 -19 10 -31Z',ink,1.7)+oval('#fc8877',20,-33,8,3,-8)
    for x,y in [(-39,-51),(-29,-47),(-21,-49),(54,-52),(62,-54)]:face+=oval('#bf6445',x,y,1.5,1.6)
    fringe=p(hair,'M-71 -75Q-56 -162 -4 -153Q64 -154 75 -81Q57 -93 46 -122L47 -106Q38 -108 33 -121L30 -105L12 -102L3 -119L5 -102L-12 -99L-12 -112Q-25 -90 -42 -87L-48 -51L-55 -73L-65 -71Z')
    fringe+=trim('#613535',[('M-63 -110Q-38 -150 -6 -145',9),('M-45 -119Q-29 -137 -19 -136',5),('M-18 -120L-12 -133',6),('M-6 -130L-3 -119',7),('M5 -136L12 -117',9),('M23 -134L29 -122',6)])
    fringe+=trim('#ef9953',[('M-73 -115Q-51 -165 -2 -159',6),('M-58 -126L-38 -140',2.5),('M-43 -143L-36 -148',3)])
    fringe+=l(ink,'M-68 -135Q-47 -180 6 -158Q-23 -181 -34 -162M-22 -151Q7 -170 21 -175Q18 -163 4 -160M-60 -136Q-101 -114 -87 -83',2.3)
    fringe+=p('#e94128','M-46 -108Q-67 -134 -76 -117Q-77 -102 -50 -105Q-57 -86 -44 -90Q-37 -94 -46 -108Z','#a42928')+oval('#ffd152',-48,-106,5,5)
    piece('child',(-103,-179,200,186),hairdo+face+fringe)
    braid=oval(hair,-4,14,19,21)+oval(hair,1,38,17,18)+oval(hair,-4,56,13,15)
    braid+=p(hair,'M-7 52L-24 89Q-4 87 7 67L6 50Z')+l('#6a4137','M-16 8L-5 20M-7 31L4 39M-11 49L1 58',5)
    braid+=p('#ed4627','M-5 62L-28 60L-26 77L-4 69L17 85L23 67Z','#ae3529')
    piece('braid',(-32,-10,61,105),braid)
    # Indigo shorts and red flowered jacket with frog closures.
    body=p('#e9452b','M-10 -97L-29 -92Q-40 -55 -54 -5Q-24 12 5 6L48 0Q30 -32 28 -86L13 -98Z','#893128',3)
    body+=p('#b53227','M-29 -88L-53 -6Q-30 4 -21 3L-24 -8L-12 -10L-30 -12L-9 -47L-24 -36L-19 -62Z')
    body+=l('#ff9451','M-17 -88Q-9 -50 -41 -6M21 -80L30 -26M-42 -6Q8 2 42 -10',4)
    body+=p('#ffe9b6','M-19 -95L11 -84L31 -90L17 -103L-13 -110Z','#be482e')
    body+=l('#ffde91','M11 -84L22 -7M5 -69L22 -70M8 -51L25 -52',2.4)
    for x,y in [(-18,-65),(-25,-35),(3,-23),(24,-34)]:
        body+=l('#ffbe71',f'M{x-4} {y}h8m-4 -4v8',2.2)
    piece('blouse',(-60,-112,113,129),body)
    leg=p('#ffb16c','M-12 14L-8 70L9 73L14 20Z','#a25537')
    leg+=p('#234458','M-16 -8L-22 42L19 43L20 3L12 -9Z','#302c3a')
    leg+=p('#579594','M-24 33L23 34L20 46L-23 45Z')
    leg+=p('#302735','M-9 67Q-19 86 -9 87L21 86Q34 78 10 69Q-1 79 -9 67Z',ink)
    leg+=l('#fff5c6','M-10 86L24 84',4)
    piece('step',(-28,-14,63,110),leg)
    arm=p('#ffc07f','M-11 1L12 3Q15 24 11 53Q27 73 14 70Q9 92 -8 78Q-15 69 -6 51Z','#a75333')
    arm+=p('#f25429','M-21 29L-13 -6Q6 -26 16 -4L20 36Z','#a43621',3)
    arm+=p('#ffdaa0','M-21 24L21 30L20 38L-21 31Z')+l('#ff985b','M-13 1L-16 18M-5 -6L-8 13',4)
    piece('reach',(-26,-19,55,108),arm)

def elder():
    beard='#fff3d2'
    head=oval('#918170',-7,-82,73,72)
    head+=p('#e89557','M-44 -132Q38 -154 52 -103Q82 -34 0 -16Q-54 -23 -54 -89Z','#743735',3)
    head+=p('#ffbb73','M-42 -113Q-8 -139 42 -121L59 -92L41 -69L-31 -67Z')
    head+=oval('#e08046',51,-73,13,10)+oval('#de7145',-19,-67,19,10)
    head+=oval('#fbb978',-53,-84,16,22)+l('#b95536','M-60 -82Q-58 -97 -47 -82',4)
    head+=p(beard,'M-75 -112Q-70 -160 -20 -144L-33 -116L-47 -86L-51 -108L-69 -92Z')
    head+=p(beard,'M-52 -73Q-31 -50 -12 -54Q39 -24 56 -63Q60 -27 28 -2L15 -6L-1 -1L-38 -26Z','#ac7951')
    head+=p('#c5b298','M-52 -73Q-32 -42 0 -33L-25 -39L-3 -22L-25 -25L-8 -10L-39 -26Z')
    head+=p('#76372d','M-4 -48Q13 -39 37 -53Q20 -19 -4 -48Z',ink)
    head+=p(beard,'M23 -72Q3 -63 -2 -58Q-12 -53 -24 -58Q-12 -35 24 -58Q42 -44 62 -63Q49 -56 38 -74Z','#b17c4e',1.8)
    head+=oval('#ed8048',26,-71,13,10)+oval('#ffc078',23,-75,7,4)
    head+=l(ink,'M-22 -80Q-11 -99 3 -82M34 -87Q44 -101 53 -87',5.3)
    head+=l('#b96235','M-25 -79L-30 -77M-24 -75L-33 -72M50 -80L57 -79M7 -106L19 -107',2)
    head+=l(beard,'M-28 -96Q-14 -111 1 -103M31 -108Q40 -116 52 -108',7)
    hat=p('#bd7228','M-124 -133Q-101 -162 -14 -164Q121 -166 119 -133Q118 -103 -25 -118Q-103 -124 -124 -133Z','#773f29',3)
    hat+=p('#f2be58','M-79 -147Q-81 -197 -38 -209Q35 -218 60 -149Q-13 -129 -79 -147Z','#a35522',3)
    hat+=l('#af5a2d','M-56 -158L-46 -191M-34 -186L-35 -171M-13 -188L-10 -167M8 -181L15 -167M29 -182L36 -168',3)
    hat+=l('#784531','M-78 -154Q-11 -141 59 -159',12)
    hat+=p('#ffd979','M-125 -132Q-84 -150 -41 -141Q73 -155 120 -137Q106 -120 15 -121Q-79 -121 -125 -132Z','#bc722d',2)
    hat+=l('#fff1b1','M-122 -132L-34 -126M-76 -167Q-66 -206 -30 -207',6)
    for x in range(-86,90,12):hat+=l('#cd8130',f'M{x} -138l5 10',2)
    piece('elder',(-136,-222,272,237),head+g(hat,'rotate(-5 0 -142)'))
    coat=p('#306a73','M-35 -133Q-70 -116 -62 -29L-65 12Q12 29 70 8L50 -105Q43 -151 -35 -133Z','#253b41',3)
    coat+=p('#20495a','M-40 -123L-33 -77L-31 -87L-23 -31L14 -39L-36 -20L-9 -21L-39 3L1 14L-64 10L-57 -98Z')
    coat+=p('#5d9491','M-31 -123L16 -135L41 -116L3 -106L12 -68Z')
    coat+=l('#f3da9d','M-33 -132L22 -116L42 -129M22 -116L39 12M11 -99L36 -102M15 -76L41 -79M18 -49L43 -53',3)
    coat+=l('#112e3d','M-59 -21Q12 -12 63 -27',10)
    piece('coat',(-75,-156,155,191),coat)
    leg=p('#22384b','M-19 -17L-26 89L19 92L23 12L17 -19Z','#223849',3)
    leg+=l('#315061','M14 3L6 69M-5 38L-14 78',6)
    leg+=p('#293040','M-20 88L-21 112L42 111Q50 97 15 89Z',ink)+l('#ebe5b0','M-20 111L40 110',5)
    leg+=p('#62908d','M-28 76L22 75L20 95L-23 95Z')
    piece('trouser',(-36,-26,84,150),leg)
    arm=p('#e59155','M-11 21L-9 100Q-19 134 6 120L11 106L20 117Q32 119 18 102L11 85L22 31Z','#904029')
    arm+=p('#346e78','M-23 58Q-27 -27 1 -22Q28 -23 24 59Z','#274455',3)
    arm+=l('#569698','M-9 -9L-18 32M-1 -8L-7 24',5)
    arm+=p('#b7cdc1','M-29 44L26 43L28 64L-29 65Z')+l('#779695','M-25 51L22 48',4)
    piece('guide',(-34,-28,71,159),arm)

def bake(preview=False):
    sheet=Image.new('RGBA',(2048,2048))
    pins={}
    x=y=h=0
    for key,((left,top,w,b),art) in sorted(parts.items(),key=lambda kv:-kv[1][0][3]):
        svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{left} {top} {w} {b}" width="{2*w}" height="{2*b}">{art}</svg>'
        im=Image.open(BytesIO(cairosvg.svg2png(bytestring=svg.encode()))).convert('RGBA')
        if x+im.width+6>2048:x=0;y+=h+8;h=0
        h=max(h,im.height)
        pins[key]=[x,y,left,top,w,b]
        sheet.paste(im,(x,y));x+=im.width+8
    sheet=sheet.crop((0,0,sheet.width,y+h))
    assert sheet.height<=2048,sheet.size
    if preview:
        sheet.save('/workspace/garden/cast.png')
    else:
        a=np.array(sheet)
        a[:,:,:3]=np.clip(a[:,:,:3]+np.random.default_rng(9).normal(0,3,(*a.shape[:2],1)),0,255)
        Image.fromarray(a).save(out/'pieces.webp',quality=96,method=5)
        (out/'pieces.json').write_text(json.dumps(pins,indent=1)+'\n')

def props():
    r=np.random.default_rng(308)
    wing=p('#ffbd31','M0 0C-29 -9 -54 -58 -26 -55Q4 -50 3 -6Q11 -40 29 -35Q47 -7 0 0Z','#692c24',4)
    wing+=l('#e25b20','M-1 -5Q-14 -43 -30 -42M4 -4L23 -27M-9 -21L-23 -18',4)
    wing+=oval('#fff9b1',-18,-35,6,8,-35)+oval('#fff8aa',23,-20,5,5)
    piece('wing',(-48,-66,96,74),wing)
    piece('dragon',( -70,-24,137,49),l('#c53b25','M-63 -5Q-26 4 30 -1',7)+
          l('#f28b24','M-55 -7L24 -4',2)+oval('#a93828',28,-3,15,8)+oval('#d3431c',44,-6,10,10)+oval(ink,48,-9,5,5)+oval('#fff3bc',49,-11,2,2))
    wing=p('#d7f8ef','M-2 1C-42 -76 -85 -33 -2 1Q13 -73 33 -52Q42 -40 2 3Z','#607f68',2)
    wing+=l('#959e72','M-2 1L-36 -27M1 2L24 -47',1.6)
    piece('glass',(-64,-62,108,74),wing)
    dip=l('#87421e','M-7 0L66 -13',14)+l('#e69134','M-6 -3L63 -15',7)
    dip+=p('#d87723','M35 -12Q69 45 110 -19Z','#873a1c',3)+oval('#fff3ac',72,-16,38,12,-5)+oval('#62cbc9',72,-15,32,9,-5)
    dip+=l('#ffea98','M46 -4Q61 13 85 3',4)
    piece('dip',(-18,-38,139,67),dip)
    tub=p('#88512c','M-78 -109L-63 -8Q0 7 63 -8L77 -109Z','#593122',4)
    for i in range(-4,4):
        tub+=p(['#9e592a','#cd8244','#b06a35'][i%3],f'M{i*19} -100l17 0L{i*16+14} -9L{i*16} -8Z')
    tub+=l('#484842','M-73 -80Q-1 -53 74 -80M-66 -32Q-12 -6 66 -32',9)
    tub+=oval('#ffc471',0,-106,80,25)+oval('#347372',0,-105,72,20)+oval('#77d6d1',2,-101,66,15)
    tub+=l('#fffac1','M-41 -101Q-9 -94 9 -101M11 -91L42 -97',4)
    piece('tub',(-84,-143,171,152),tub)
    # Millet has hanging grains and long awns. Foxtail is a single brush.
    for millet in [True,False]:
        ear=''
        for k in range(-1,2):
            stem=l('#668234','M0 0Q-12 -123 0 -221',5)
            for y,s in [(-51,-1),(-23,1),(-95,1)]:
                stem+=g(p('#789938' if s<0 else '#a5af2f','M0 0Q39 -88 65 -37Q35 -49 0 17Z')+l('#d5d84b','M0 4L51 -46'),f'translate(-6 {y}) scale({s} 1)')
            if millet:
                for j in range(14):
                    x=4*cos(j*1.3)+8; y=-230+6*j
                    stem+=l('#8e5422',f'M{x} {y}l-6 23',2)
                    for i in range(-2,3):
                        X=x+5*i
                        stem+=l('#ad6e23',f'M{X} {y}l{i*6} 27',1.6)
                        stem+=oval(['#c88221','#ffc12c','#ffeb77'][(i+10)%3],X,y+i*2,4,6,-16*i)
            else:
                stem+=oval('#669247',0,-186,11,44)
                for _ in range(125):
                    x=r.uniform(-19,19);y=r.uniform(-215,-146)
                    stem+=l(r.choice(['#527333','#c0c844','#dde95d','#749636']),f'M0 {y}l{x} -22',2)
            ear+=g(stem,f'translate({k*20} -4) rotate({k*11}) scale({.92-.06*abs(k)})')
        piece('millet' if millet else 'tail',(-110,-246,220,268),ear)
    for j,col in enumerate(['#ff6c39','#ffb513','#fff1dc']):
        petals=''
        for i in range(12):
            petals+=g(oval(col,0,-28,12,28)+oval(['#ed3925','#ef6517','#ffac54'][j],0,-19,8,19)+l('#ffe99c','M-6 -35L-5 -44',3),f'rotate({i*30})')
        petals+=oval('#783720',0,0,20,20)
        for i in range(26):
            petals+=oval('#ffcc2f',i**.5*3.6*sin(i*2.4),i**.5*3.6*cos(i*2.4),2,2)
        piece('petals'+str(j),(-62,-62,124,124),petals)
    stems=''
    for i in range(13):
        x=r.uniform(-155,155)
        s=l('#366544','M0 0L0 -111',6)
        for j in range(5):
            c=r.choice(['#397945','#86ae33','#71a334','#286449','#476920'])
            s+=g(p(c,'M0 0Q23 -53 55 -37Q54 -6 0 0')+l('#c5d555','M1 -2L40 -33'),f'translate(0 {-j*17}) scale({(-1)**j} .88)')
        stems+=g(s,f'translate({x} 0) rotate({x*.08}) scale({r.uniform(.48,1.2)})')
    piece('foliage',(-226,-179,452,199),stems)
    piece('stem',(-53,-206,103,213),l('#36704d','M0 0Q-15 -122 1 -199',7)+p('#71a133','M-7 -98Q-55 -98 -51 -155Q-1 -148 -7 -98M-5 -136Q-2 -193 43 -171Q34 -137 -5 -136')+l('#d9cd48','M-7 -103L-40 -141M-4 -139L30 -166',2.5))
    # Storybook's pressure-sensitive ink paths, applied as a second depth layer.
    book=Storybook(960,540,39)
    book.paper()
    for j in range(15):
        x=60+j*126
        book.ink([(x+28,1064),(x,1036),(x+12,1001)],6,'#477341',follow=30)
        book.flower(x,1031,r.uniform(89,195),colour=r.choice(['#ef6a39','#f599a1','#fff5d0']),lean=r.uniform(-.24,.24))
    cv=np.zeros_like(book.base)
    aa=np.zeros_like(cv)
    for layer in sorted(book.layers,key=lambda a:a.z):
        book._draw_layer(cv,layer,1,full=True)
        layer.rgb=np.ones_like(layer.rgb)
        book._draw_layer(aa,layer,1,full=True)
    colour=np.clip(cv/np.maximum(aa,.001),0,1)
    patch=Image.fromarray(np.uint8(np.dstack((colour,aa[:,:,0]))[385:535]*255))
    patch.save(out/'border.webp',quality=94)

if __name__=='__main__':
    little()
    elder()
    props()
    bake()
