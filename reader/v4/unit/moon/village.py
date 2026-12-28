"""Moonlit Shandong and Langrun Garden, painted scenery for the pop-up book.

Built with AI-Skills-Lab fcdcbb9 / Claude Drawing (JiangnanGarden),
NumPy 2.3.5 and Pillow 13.0.0. This script does not run in the reader.
Run from this directory with a separate skills checkout:

    export PYTHONPATH=/path/to/AI-Skills-Lab/.agents/skills/claude-drawing/lib
    python3 village.py home willow reed garden lotus

The ink plates contain neither sky nor water. Those are lit and animated in WebGL.
"""
from math import sin, cos, pi
from pathlib import Path
import sys
import numpy as np
from PIL import Image, ImageFilter
from core import spline
from jiangnan import JiangnanGarden, hexc, ramp, ramp_at

OUT = Path(__file__).parent
DARK = ['#0b1c29','#0e2b35','#1e4651','#366368','#628b81','#a8c499']
JADE = ['#0b202b','#103643','#1c5054','#378076','#77a786','#c8dca8']
MIST = ['#1e394c','#275064','#32606f','#4a7582','#77a3a6','#a2b9bc']
TILE = ['#101c2d','#162539','#21374e','#3a5164','#6e8b99','#acbfbc']
PLUM = ['#71354a','#aa525d','#db7283','#fec5b7','#ffe0d2','#fff6e2']

def paper(name, draw, size, seed):
    # Derive the coverage of the fine brush strokes by painting against two
    # neutral grounds. Preserve individual translucent willow leaves between them.
    def pass_(base):
        g=JiangnanGarden(*size,seed,False)
        g.C[:]=base
        g.haze_col=hexc('#48768a')
        draw(g)
        return g
    g=pass_(0)
    white=pass_(1)
    a=np.clip(1-(white.C-g.C).mean(axis=2),0,1)
    c=np.clip(g.C/np.maximum(.005,a[:,:,None]),0,1)
    c=c*(.98+.028*g.TX[:,:,None]+.06*(g.N1[:,:,None]-.5))+.004
    if name in ['home','garden']:
        # A little oil-lamp light on the plaster, masked to the lit windows.
        fleck=(np.clip((c[:,:,0]-c[:,:,2]-.25)*2.4,0,1)*a)
        glow=Image.fromarray(np.uint8(fleck*255))
        light=sum(np.asarray(glow.filter(ImageFilter.GaussianBlur(r)),np.float32)*amount
                  for r,amount in [(4,.77),(17,.83)]) / 255
        c+=light[:,:,None]*np.array([.97,.48,.17])
    img=Image.fromarray(np.uint8(np.clip(np.dstack((c,a))*255,0,255)))
    if name not in ['home','garden']:
        x,y,r,b=img.getbbox()
        img=img.crop((max(x-2,0),max(y-2,0),min(r+2,g.W),min(b+1,g.H)))
    img.save(OUT/(name+'.webp'),quality=94,method=5)
    print(name,img.size,flush=True)

def bough(g,path,width,tip):
    """A gnarled outline, scored bark and a thin edge facing the moon."""
    g.branch(path,width,tip,colour='#132935',lit='#3c544d',light=.6,wob=.31)
    r=g.rng
    p=spline(path,20)
    d=np.gradient(p,axis=0)
    d/=np.linalg.norm(d,axis=1)[:,None]
    n=len(path)*120
    f=r.beta(1.2,1.72,n)
    idx=np.minimum((f*len(d)).astype(int),len(d)-1)
    angle=np.arctan2(d[idx,1],d[idx,0])
    span=width*(1-f)+f*tip
    length=r.uniform(.16,.79,n)*span
    off=r.uniform(-.51,.49,n)
    xs=p[idx,0]-off*span*np.sin(angle)
    ys=p[idx,1]+off*span*np.cos(angle)
    ink=ramp_at(ramp(['#0d1624','#1a2931','#354340','#506766','#748b75','#a7b78b']),
                np.clip(.11+np.maximum(0,off)*.78+r.normal(0,.135,n),0,1))
    g.dabs(xs,ys,length,r.uniform(.018,.091,n)*span,ink,angle+r.normal(0,.17,n),alpha=.88)
    for i in range(13):
        side=r.uniform(-.44,.44)
        a=r.integers(0,len(p)-12)
        sub=p[a:a+12]
        norms=np.stack([-d[:,1],d[:,0]],axis=1)[a:a+12]
        points=sub+norms*(side*np.linspace(width,tip,len(p))[a:a+12])[:,None]
        g.stroke(points,width*r.uniform(.013,.041),.3,
                 '#7f977d' if side>.32 else '#0b1a27',.86,wob=.63)

def willow(g):
    # A main fork between bands of moonlit leaves, with an open hollow
    # underneath the right bough where the cicada lands.
    for _ in range(2):
        g.willow(None,[([(360,369),(267,263),(139,273),(91,362)],9,2),
                       ([(415,339),(592,255),(718,324)],8,1)],
                 strands=110,length=(170,355),tips=708,ramp_=DARK,leaf=(9,17),
                 gap=7,spread=12,stem=1.5,show_boughs=False,light=-.25)
    bough(g,[(405,978),(387,901),(426,774),(416,666),(351,521),(382,386),(330,288)],120,14)
    bough(g,[(419,827),(474,630),(473,517),(550,401),(701,333),(811,216)],72,6)
    bough(g,[(362,565),(276,451),(167,413),(121,348)],53,4)
    bough(g,[(406,734),(342,607),(332,516),(382,421),(325,316),(214,231)],41,3)
    bough(g,[(456,602),(520,468),(681,426),(804,326),(905,360)],30,4)
    bough(g,[(467,546),(423,354),(571,217),(586,148)],28,1)
    bough(g,[(403,920),(369,972),(236,994)],64,4)
    bough(g,[(412,910),(485,974),(560,991)],73,4)
    for x,y,w,h in [(386,901,36,104),(406,826,46,38),(363,560,39,73)]:
        g.stroke([(x,y+h*.4),(x+6,y+6),(x-3,y-h*.5)],w*.48,2,'#0b2028',wob=.22)
        g.stroke([(x+w*.2,y+h*.45),(x+w*.4,y+h*.18),(x+4,y-h*.5)],w*.1,1,'#719288',wob=.3)
    masses=[(207,280,217,181),(312,200,259,191),(455,183,301,212),
            (552,218,276,202),(692,191,265,171),(801,227,226,198),
            (927,315,218,157),(717,355,226,159),(162,359,180,158)]
    K=np.vstack([g.crown(x,y,w,h,n=7,size=(.23,.49)) for x,y,w,h in masses])
    arch=[([(348,372),(247,218),(144,224),(90,311)],14,1),
          ([(370,347),(387,133),(245,192)],6,1),
          ([(421,320),(475,140),(583,143)],8,1),
          ([(515,355),(625,169),(817,200),(896,246)],10,1),
          ([(618,409),(759,300),(924,291),(984,371)],7,1),
          ([(599,418),(702,369),(872,375)],7,1),
          ([(259,419),(171,329),(92,373)],5,1)]
    for line,w,b in arch:g.branch(line,w,b,colour='#182631',lit='#596e68')
    g.willow(None,arch,strands=370,length=(152,444),leaf=(9,16),gap=6.6,
             ramp_=JADE,tips=812,aspect=.263,stem=1.1,bundle=(3,7),sway=.57,
             crown=K,crown_anchor=.28,spread=11,show_boughs=False,light=.01)
    for x in [273,332,462,485]:
        g.reeds(x-40,x+63,994,n=21,height=(26,85),ramp_=JADE,lean=.67,width=.062)
    g.stroke([(193,995),(410,981),(610,995)],3,2,'#233b36',wob=.27)

def plume(g,x,y,lean,size):
    r=g.rng
    stalk=[(x,y),(x+lean*.13,y-size*.43),(x+lean*.5,y-size*.81),(x+lean,y-size)]
    g.stroke(stalk,size*.016,size*.004,'#3d6c67',wob=.05)
    g.stroke([(a+size*.003,b) for a,b in stalk],size*.002,.45,'#c9d7a1')
    for j in range(6):
        s=1 if j%2==0 else -1
        v=.16+j*.105
        sx=x+lean*v*v*.78
        sy=y-size*v
        line=[(sx,sy),(sx+s*.09*size,sy-.12*size),
              (sx+s*.172*size,sy-.155*size),(sx+s*.252*size,sy-.106*size)]
        g.stroke([line[0],((line[0][0]+line[1][0])*.5,sy-.073*size),line[1]],size*.011,size*.029,'#267369' if j%2==0 else '#1a4c52')
        g.stroke(line[1:],size*.029,.25,'#267369' if j%2==0 else '#1a4c52')
        g.stroke(line,size*.005,.5,'#8eb68b',alpha=.9)
    x+=lean
    y-=size
    t=r.random(155)
    a=np.arctan2(-size*.19,lean*.41)
    w=np.sin(t*pi)**.7
    jitter=r.normal(0,1,len(t))*size*.016*w
    px=x+t*lean*.52-jitter*sin(a)
    py=y-t*size*.17+t*t*size*.036+jitter*cos(a)
    length=size*r.uniform(.024,.069,len(t))
    tint=ramp_at(ramp(['#544b3b','#997957','#c6ae80','#e5d6ad','#fff6da']),
                 .54-.017*jitter+r.normal(0,.22,len(t)))
    g.dabs(px,py,length,length*.18,tint,angle=a+r.normal(0,.28,len(t)),shape='blade')
    for k in range(7):
        dx,dy=r.normal(0,.025,2)*size
        g.stroke([(x,y),(px[k]+dx,py[k]+dy)],.65,.16,'#ece5bd',alpha=.85)

def reed(g):
    for x,h,angle in [(116,350,105),(236,449,-95),(333,396,153),(490,342,85)]:
        plume(g,x,622,angle,h)
    g.reeds(130,524,632,n=136,height=(90,292),ramp_=DARK,width=.048,lean=.42,bend=.25)
    for x,h,angle in [(178,395,10),(273,499,138),(428,378,50)]:
        plume(g,x,622,angle,h)
    g.reeds(141,488,629,n=62,height=(72,203),ramp_=JADE,width=.067,lean=.37,bend=.48)

def patch(g,points,color,alpha=1):
    g._paint([([np.array(points,np.float32)],hexc(color),alpha)])

def box(g,x,y,w,h,color,alpha=1):
    patch(g,[(x,y),(x+w,y),(x+w,y+h),(x,y+h)],color,alpha)

def window(g,x,y,w,h,lights=True):
    box(g,x-2,y-2,w+4,h+4,'#292533')
    box(g,x,y,w,h,'#ffa445' if lights else '#193140')
    box(g,x,y,w,h*.74,'#ffe092' if lights else '#4b5c65')
    for k in range(1,4):box(g,x+w*k/4,y,1,h,'#432b2a',.78)
    for k in range(1,3):box(g,x,y+h*k/3,w,1,'#5c3a30',.74)
    box(g,x-4,y+h+1,w+8,2,'#816554')

def cottage(g,x,y,w,h,direction,lamps):
    def rel(a,b):return (x+a*direction*w,y-h*b)
    def wall(a,b,m,n,col):box(g,*rel(a,b),direction*m*w,n*h,col)
    wall(0,.64,.78,.64,'#688083')
    wall(0,.64,.78,.138,'#304756')
    wall(0,.09,.78,.09,'#364353')
    patch(g,[rel(.78,0),rel(.78,.64),rel(.9,1),rel(1,.64),rel(1,0)],'#344957')
    wall(.869,.55,.061,.14,'#112738')
    wall(.32,.49,.12,.49,'#142936')
    wall(.44,.49,.01,.49,'#1b3642')
    wall(.31,.51,.15,.03,'#855646')
    for t in (.303,.454):wall(t,.48,.012,.48,'#8f5039')
    wall(.33,.47,.013,.45,'#d79452' if 2 in lamps else '#234554')
    for k,start in enumerate([.074,.533]):
        window(g,*rel(start if direction>0 else start+.16,.411),w*.164,h*.232,k in lamps)
    wall(.663,1.101,.061,.253,'#263746')
    wall(.656,1.12,.076,.05,'#566872')
    q=[rel(.033,1),rel(.9,1),rel(.792,.606),rel(-.055,.606)]
    patch(g,q,'#253748')
    for j in range(12):
        offset=j*.391/12
        g.stroke([rel(.032-offset*.206,1-offset),rel(.898-.285*offset,1-offset)],
                 1,.5,'#5e7379',.6)
    for j in range(35):
        a=.033+j*.862/35
        g.stroke([rel(a,1),rel(a-.09,.63)],1.6,2.05,'#778e8c' if j%3 else '#536973',.64)
    g.stroke([rel(-.006,1),rel(.945,1)],3.4,3.5,'#a1ab9e')
    g.stroke([q[2],q[3]],4.5,4.5,'#182538')
    g.stroke([rel(.901,1),rel(1.026,.621)],4.7,4.5,'#1b3141')
    g.stroke([rel(.901,1.012),rel(1.026,.633)],1.3,1,'#9caaa8')
    for i in range(23):
        a=g.rng.choice([.008,.451,.646])+g.rng.random()*.082
        wall(a,g.rng.uniform(.022,.441),g.rng.uniform(.01,.039),.018,'#5c706e')

def bank(g,park=False):
    for i in range(2):
        r=g.rng
        for j in range(22):
            x=j*99+r.uniform(-46,46)
            h=r.uniform(106,195)+(54 if park else 0)
            if abs(x-1044)<222:h*=.12
            k=g.crown(x,452-h*.48,145 if i else 186,h,7,size=(.21,.42))
            if h<40:k[:,3]*=.21
            g.foliage(k,MIST if i==0 else DARK,leaf=(2.8,5.5),far=.56 if i==0 else .2,
                      density=.85,light=.12 if park else .01)
    box(g,0,423,2048,28,'#233947')
    for i in range(185):
        x,y=g.rng.uniform([0,419],[2048,443])
        box(g,x,y,g.rng.uniform(4,51),g.rng.uniform(1,2.6),'#528078' if i%2 else '#0e2836')

def tree(g,x,y,w,h):
    for sign in [-1,1]:
        path=[(x,y),(x+w*.05*sign,y-.38*h),(x+w*sign*.37,y-.626*h)]
        g.branch(path,h*.075,2,colour='#102738',lit='#406769')
    k=g.crown(x,y-h*.69,w,h*.62,n=15,flat=1.04)
    g.foliage(k,DARK,leaf=(3.6,7.2),droop=.7,light=.055)

def lip(g):
    # A broken bank pierced by little landing places.
    for i in range(42):
        x=i*48
        h=g.rng.uniform(25,86)
        if abs(x-1044)<210:h*=.185
        if i%3==0 and h>54:
            g.foliage(g.crown(x,435-h*.43,h*1.75,h*.78,6),JADE,leaf=(3,6),light=.03)
        g.reeds(x-2,x+53,448,n=33,height=(h*.39,h),width=.081,
                ramp_=JADE if i%3 else DARK,lean=.44)
    g.stroke([(0,448),(246,441),(503,445),(853,449),(1290,446),(1570,441),(1856,446),(2048,448)],
             9,12,'#0e2633',wob=.38)
    for i in range(330):
        x,y=g.rng.uniform([0,436],[2048,450])
        g.stroke([(x,y),(x+g.rng.uniform(2,26),y+.35)],1.52,.31,'#9bbaaa' if i%3 else '#5c887b',.61)

def home(g):
    bank(g)
    for x,w,h in [(83,218,318),(271,171,244),(567,229,291),(750,159,206),
                  (1426,228,234),(1776,217,324),(1966,149,271)]:
        tree(g,x,430,w,h)
    for args in [(491,382,133,84,1,[0]),(1815,374,114,68,1,[]),(1326,392,139,79,1,[0]),
                 (312,424,242,133,-1,[0,1]),(393,409,142,89,-1,[0]),
                 (682,424,209,124,-1,[0,2]),(838,423,149,81,-1,[1]),
                 (1268,423,212,123,1,[0,1,2]),(1740,429,245,138,-1,[1,2]),
                 (1854,414,115,91,-1,[])]:
        cottage(g,*args)
    for x,w,h in [(0,153,230),(422,88,171),(654,75,120),(1470,126,190),(1938,195,309)]:
        tree(g,x,439,w,h)
    for p in [145,310,630,1315,1539,1680,1792]:
        box(g,p-55,401,116,28,'#39484b')
        box(g,p-59,398,122,4,'#8e988d')
        for k in range(19):
            box(g,p+g.rng.uniform(-51,44),g.rng.uniform(402,428),g.rng.uniform(3,12),2,'#253b45')
    lip(g)

def bamboo(g,x0,x1,y,h,stalks):
    r=g.rng
    for _ in range(stalks):
        x=r.uniform(x0,x1)
        height=h*r.uniform(.53,1.)
        lean=r.uniform(-.19,.19)*height
        foot=r.uniform(3,6)
        def point(t):return x+lean*(t*.32+t*t*.68), y-height*t
        line=[point(t) for t in np.linspace(0,1,8)]
        g.stroke(line,foot,1,'#13363c')
        g.stroke([(a+foot*.26,b) for a,b in line],foot*.21,.6,'#a3ba8f',.74)
        lv=r.uniform(-.1,.12)
        for j in range(1,10):
            a,b=point(j/10)
            g.stroke([(a-foot*.68,b-1),(a+foot*.74,b)],2,2,'#86aca0')
            if j<3 or r.random()<.35:continue
            d=(-1 if j%2 else 1)*r.uniform(32,85)
            c=b-r.uniform(22,65)
            g.stroke([(a,b),(a+.51*d,c+4),(a+d,c)],2,.6,'#214b4a',wob=.11)
            t=r.uniform(.44,1,16)
            phi=r.normal(.51,.64,16)
            if d<0:phi=pi-phi
            length=r.uniform(17,42,16)
            px=a+d*t+np.cos(phi)*length*.41
            py=c+(1-t)**2*(b-c)+np.sin(phi)*length*.47+r.normal(0,3,16)
            ink=ramp_at(ramp(JADE),.18+lv+.42*j/10+r.normal(0,.155,16))
            g.dabs(px,py,length,length*.146,ink,phi,shape='blade')

def pavilion(g,x,y,scale,enclosed):
    def X(u):return x+u*scale
    def Y(v):return y+v*scale
    g.stonework(X(-230),Y(-33),X(230),y,course=(8,12),ramp_=TILE)
    box(g,X(-230),Y(-33),460*scale,4*scale,'#a6c0be')
    if enclosed:
        box(g,X(-190),Y(-159),380*scale,125*scale,'#302e35')
        for j in range(9):
            a=-180+j*40
            door=3<=j<6
            g.lattice(X(a),Y(-130),X(a+40),Y(-36 if door else -58),
                      'grid' if door else 'lantern',cell=8*scale,bar=1.8*scale,frame=3*scale,
                      colour='#393431',back='#ffc975' if door else '#d58143',
                      kind='door' if door else 'window')
            if not door:box(g,X(a+3),Y(-54),35*scale,14*scale,'#6c5244')
    else:
        for i in range(29):box(g,X(-182+i*13),Y(-67),4*scale,34*scale,'#533632')
        box(g,X(-186),Y(-67),372*scale,7*scale,'#9b6451')
        box(g,X(-186),Y(-67),372*scale,2*scale,'#e8bf8b')
    g.fretwork(X(-182),X(182),Y(-147),h=13*scale,cell=7)
    g.beam(X(-193),X(193),Y(-163),Y(-146),colour='#622d2c')
    for i in [-187,-60,60,187]:
        g.column(X(i),Y(-163),Y(-33),10*scale,colour='#883f35')
    g.roof(x,Y(-249 if enclosed else -282),Y(-169),scale*(285 if enclosed else 146),
           scale*496,upturn=45*scale,flare=18*scale,rows=48,courses=13,
           ridge_h=13*scale,soffit=9*scale,shadow=26*scale,ramp_=TILE)
    for d in [-1,1]:
        a=X(d*161)
        g.lantern(a,Y(-161),h=35*scale,cord=12,colour='#ff7f38')
        box(g,a-4*scale,Y(-139),8*scale,17*scale,'#ffdf7f',.63)
    for i in range(5):
        box(g,X(-54-i*3),Y(-33+i*6),scale*(108+i*6),6*scale,'#344d57')
        box(g,X(-54-i*3),Y(-33+i*6),scale*(108+i*6),2*scale,'#94b4b0')

def garden(g):
    bank(g,True)
    for x,w,h in [(110,204,370),(433,231,307),(645,215,345),
                  (1351,175,273),(1674,207,339),(1951,293,332)]:tree(g,x,430,w,h)
    bamboo(g,162,294,421,357,16)
    bamboo(g,1387,1566,421,377,15)
    g.wall(120,333,648,422,colour='#6b8086',damp=.69)
    for x in [226,459,566]:
        g.round_window(x,371,26,ring=4,pattern='ice',cell=8,back='#ffc675')
    g.coping(118,652,333,h=17)
    pavilion(g,340,436,.79,False)
    pavilion(g,1606,435,1.03,True)
    for x0,x1,h,n in [(0,106,334,11),(632,718,298,9),(1285,1316,222,6),(1885,2048,394,16)]:
        bamboo(g,x0,x1,437,h,n)
    for x in [81,610,682,732,1290,1344,1852,1950]:
        g.foliage(g.crown(x,392,119,85,10),DARK,leaf=(3.5,5),light=.04)
    lip(g)

def stalk(g,x,y,dx,width=6):
    path=[(x+dx,426),(x+dx*.32,y+(426-y)*.73),(x-3,y+(426-y)*.44),(x,y)]
    g.stroke(path,width,width*.8,'#1a4249',wob=.02)
    g.stroke([(a-width*.31,b) for a,b in path],width*.28,width*.19,'#84ac80')

def pad(g,x,y,rx,ry,angle,shade,cut):
    def curve(t,k=1):
        a=1+.034*sin(6*t+cut)+.056*cos(3*t-angle)+.014*cos(14*t)
        u,v=k*rx*a*cos(t),k*ry*a*sin(t)
        return x+u*cos(angle)-v*sin(angle), y+u*sin(angle)+v*cos(angle)+k*k*ry*.13*sin(t*4)
    ts=np.linspace(cut+.128,cut+pi*2-.128,144)
    edge=[curve(t) for t in ts]
    patch(g,edge+[(x,y)],'#0d2330')
    watercolor=ramp(['#0a1c2a','#103f47','#12565b','#267665','#67a47b','#b6d28e','#e0eab6'])
    for i,t in enumerate(ts[:-1]):
        v=shade+.057*sin(6*t)+.041*sin(14*t)+.15*cos(t+2)+.018*sin(30*t)
        c=ramp_at(watercolor,v)
        patch(g,[curve(t,.986),curve(ts[i+1],.986),(x,y)],c,.91)
    for k,t in enumerate(np.linspace(ts[0],ts[-1],16)):
        p=[curve(t+.031*sin(k)*j,j) for j in [0,.3,.62,.97]]
        g.stroke(p,rx*.019,.6,'#b8d593',.66,wob=.09)
        if k in (0,15):continue
        for i in range(3):
            origin=.38+i*.185
            for s in [-1,1]:
                g.stroke([curve(t,origin),curve(t+s*.14,origin+.13)],.86,.32,'#b2c481',.6)
    for i in range(0,len(edge)-6,6):
        t=ts[i]
        g.stroke(edge[i:i+7],rx*(.016-.01*sin(t)),1,'#cadfa5' if sin(t)<.2 else '#598067',.92)
    # Beads of condensation in the folds.
    for i in range(4):
        px,py=curve(cut+.94+i*.23,g.rng.uniform(.25,.63))
        d=rx*g.rng.uniform(.011,.039)
        g.dabs([px],[py],d*2,d*1.44,hexc('#123745'),shape='round')
        g.dabs([px-.4],[py-.9],d*1.72,d*1.24,hexc('#7da895'),shape='round')
        g.dabs([px-.24*d],[py-.51*d],d*.9,d*.49,hexc('#e7f5db'),shape='round')

def bloom(g,x,y,size,bud=False):
    def petal(tx,ty,width,tint):
        a=np.arctan2(ty,tx)
        def at(t,k):
            w=width*(sin(pi*t)**.74)*(.71-.14*t)
            return x+size*(tx*t-k*w*sin(a)),y+size*(ty*t+k*w*cos(a)+t*(1-t)*.35)
        outline=[at(t,-1) for t in np.linspace(0,1,23)]+[at(t,1) for t in np.linspace(1,0,23)]
        patch(g,outline,'#934959')
        for i,t in enumerate(np.linspace(0,.93,16)):
            c=ramp_at(ramp(PLUM),tint+.36*sin(t*pi)-.116*t)
            patch(g,[at(t,-.98),at(t+.07,-.98),at(t+.07,.98),at(t,.98)],c,.98)
        for k in [-.9,-.3,.18,.53]:
            g.stroke([at(j,k) for j in np.linspace(.07,.95,8)],.94,.3,'#fff1cf',.88 if k<-.8 else .43)
        g.stroke(outline[23:],size*.014,.5,'#ffefcb',.99)
    if bud:
        for t in [-.19,.3,.054]:
            petal(t,-1.34+abs(t)*1.16,.47,.36+t*.23)
        for s in [-1,1]:
            g.stroke([(x,y),(x+s*.23*size,y-.28*size),(x+s*.29*size,y-.56*size)],
                     size*.19,.6,'#87a47b')
    else:
        for i in [0,-1,1,-2,2,-3,3]:
            petal(i*.298,-.92+abs(i)*.231,.427,.56-.027*abs(i))
        for t in [-.52,-.18,.34,.64]:petal(t,-.69+.5*abs(t),.339,.57)
        g.lotus(x,y-.071*size,size*.57,kind=PLUM)
        for i in range(27):
            px,py=x+g.rng.normal()*.121*size,y-g.rng.uniform(.115,.235)*size
            g.stroke([(x,y),(px,py)],1.48,.65,'#fed474')
            g.dabs([px],[py],size*.036,size*.021,hexc('#ffdf85'),shape='round')
        for i in [-1,1,-2,2]:
            petal(i*.418,-.29+.105*abs(i),.295,.51-.042*abs(i))

def lotus(g):
    stalk(g,598,210,-94,6)
    pad(g,598,210,122,57,-.32,.41,2.09)
    stalk(g,187,301,71)
    pad(g,187,301,158,64,.21,.49,1.22)
    stalk(g,371,154,-39,8)
    bloom(g,371,154,127)
    stalk(g,229,206,56,5)
    bloom(g,229,206,66,True)
    stalk(g,484,345,-29,7)
    pad(g,484,345,194,69,-.141,.54,.35)
    pad(g,658,418,137,44,.09,.34,2.2)
    pad(g,268,426,170,57,-.045,.37,1.37)
    pad(g,490,469,126,44,.03,.41,.44)

PLATES={
    'home':(home,(2048,450),203), 'willow':(willow,(1100,998),261),
    'reed':(reed,(690,621),204), 'garden':(garden,(2048,450),273),
    'lotus':(lotus,(848,520),36),
}
if __name__=='__main__':
    for name in sys.argv[1:] or PLATES:
        paper(name,*PLATES[name])
