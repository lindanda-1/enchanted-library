"""Moons abroad. Run with AI-Skills-Lab/.agents/skills/claude-drawing/lib on PYTHONPATH.

The moon, sky, water and moving clouds are rendered by the live lesson. Each
plate has its own silhouette and a dry lower edge to place on the waterline.
"""
from math import sin, pi
from pathlib import Path
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from core import fbm1d, spline
from inkpaint import Painting

HERE = Path(__file__).parent
W,H = 2048,650


def color(v):
    return np.array(list(bytes.fromhex(v)), np.float32)


def blend(a,b,v):
    return a + (b-a)*np.clip(v,0,1)[...,None]


def ramp(values,*palette):
    v = np.clip(values,0,1)*(len(palette)-1)
    result = np.empty(v.shape+(3,), np.float32)
    colors = np.array([color(c) for c in palette])
    for k in range(3):
        result[:,:,k] = np.interp(v,np.arange(len(colors)),colors[:,k])
    return result


def asimage(a):
    return Image.fromarray(np.uint8(np.clip(a,0,255)))


class Plate:
    def __init__(self,seed):
        self.p=Painting(W,H,seed)
        self.p.paper(1250)
        self.r=self.p.rng
        self.x,self.y=self.p.XX,self.p.YY
        self.base=np.zeros((H,W,3),np.float32)
        self.alpha=np.zeros((H,W),np.float32)
        self.cloud=self.p.noise2d(100,6,seed+3)-.5
        self.noise=self.p.noise2d(13,4,seed+5)-.5
        self.speck=self.p.noise2d(3,2,seed+6)-.5
        self.fibres=self.p.paper_rgb[:,:,0]/self.p.paper_rgb[:,:,0].mean()-1

    def ink(self,ridge,shade,fade=260,cun=0):
        p=self.p
        p.D.fill(0)
        p.wash(ridge,dens=shade,decay=fade,tex=71,edge=.64)
        p.ridge_line(ridge,1,W-2,1.6,.22)
        if cun:
            p.cun(ridge,1,W-2,n=cun,spread=126,shadow_x=1140,max_y=600,ink=.48)
        p.mist(533,80,.55)
        return p.D

    def mass(self,ridge,paint):
        opacity=np.clip(self.y-ridge+.5,0,1)
        self.alpha=np.maximum(self.alpha,opacity)
        self.base=blend(self.base,paint,opacity)

    def shade(self,knots,rough):
        xx,yy=zip(*knots)
        return (np.interp(self.p.xs,xx,yy) + rough*self.p.ridge(0,rough=1,rough_scale=92)
                + rough*.34*fbm1d(W,11,4,self.p._seed())).astype(np.float32)

    def mountains(self,knots,rock=False):
        ridge=self.shade(knots,31 if rock else 24)
        x,y=self.x,self.y
        d=y-ridge
        # Slabs of rock radiate from the spurs. Distort the directional
        # strokes at several scales, then wash them back into the paper.
        u=x+.171*y+17*self.cloud+3*self.noise
        band=fbm1d(W*2,85,7,self.p._seed())
        face=fbm1d(W*2,14,5,self.p._seed())
        bx=np.full_like(x,-300.)
        center=np.zeros_like(x)
        for k,(px,py) in enumerate(knots[1:-1],1):
            if py>min(knots[k-1][1],knots[k+1][1]): continue
            dis=y-py
            side=(1 if px<1140 else -1)
            radius=42+dis*(.32 if rock else .88)
            rel=x-px+.21*dis*side-.26*dis*sin(px*.05)
            strength=(radius-np.abs(rel+26*self.cloud+12*self.noise+6*self.speck))-.13*py
            stronger=strength>bx
            center[stronger]=(rel*side)[stronger]
            ids=stronger & (dis>0)
            slope=(1.07 if not rock else .34)
            branch=np.maximum(0,dis)*slope*rel/(radius+110).clip(10)
            u[ids]=(x+.18*y+35*self.cloud+8*self.noise+4*self.speck-branch)[ids]
            bx[ids]=strength[ids]
        u=np.int32(u+700).clip(0,len(band)-1)
        light=center + 110*self.cloud + 30*self.noise + 16*self.speck
        ledge=band[u]*.63+face[u]*.45+self.cloud*.48+self.noise*.29+self.speck*.17
        ink=self.ink(ridge,.45 if rock else .26,245,240)
        if rock:
            value=.34+np.clip(light/26,-.12,.19)+ledge*.74-ink*.4
            value+=.2*np.exp(-np.maximum(0,d)/38)
            body=ramp(value,'091831','183354','2d577a','5387a0','97bccc','f7e9c7')
            line=.34*np.exp(-np.maximum(0,d)/(1.7+self.noise*2))
            body=blend(body,color('c8eded'),line)
        else:
            value=.29+np.clip(light/23,-.21,.32)+ledge*.68-ink*.32
            rockwash=ramp(value,'14264b','284776','456490','709cb7','afd5dd')
            snowpaint=ramp(value+.08,'3d5791','678cbc','8eb5dc','d7e9ed','ffeed6')
            snowmass=(249-y+.38*(y-ridge)+162*ledge+80*self.cloud+49*self.noise+25*self.speck)
            snow=np.clip((snowmass-14)/28,0,1)
            body=blend(rockwash,snowpaint,snow)
            body=blend(body,color('eaf9ff'),.7*np.exp(-np.maximum(0,d)/3))
        self.mass(ridge,body)

    def fog(self,y0,radius,strength,tint):
        crest=self.p.noise2d(245,4,self.p._seed())-.5
        v=self.p.noise2d(98,5,self.p._seed())
        row=(self.y+88*crest+34*self.cloud+9*self.noise-y0)
        p=np.exp(-(row/radius)**2)
        self.base=blend(self.base,color(tint),strength*p*(v+.54))

    def hills(self,knots,far,near,rough=19,edge=260,weight=.95):
        ridge=self.shade(knots,rough)
        opacity=self.ink(ridge,weight,edge,52)
        self.mass(ridge,blend(color(far),color(near),opacity+.12*self.cloud+.14*self.noise))
        return ridge

    def save(self,name,scene=None):
        out=asimage(self.base) if scene is None else scene
        t=np.array(out.convert('RGB'),np.float32)
        t+=(self.fibres*195+9*self.speck+self.r.normal(0,1.7,(H,W)))[...,None]
        ink=asimage(t)
        ink.putalpha(asimage(255*self.alpha))
        ink.save(HERE/(name+'.webp'),quality=91,method=5)


def spruce(draw,r,x,y,h,col):
    draw.line((x,y,x,y-h),fill=col,width=max(1,int(h*.035)))
    for j in range(16):
        t=j/16
        a=y-h+t*h*.85
        w=h*(.018+t*.153)*r.uniform(.7,1.16)
        draw.polygon([(x,a),(x-w,a+h*.152),(x,a+h*.11),(x+w,a+h*.14)],fill=col)


def village(land,coast=False):
    # Tiny incandescent windows, eaves, dormers and belfry on a dark quay.
    r=land.r
    im=asimage(land.base)
    d=ImageDraw.Draw(im)
    lamps=Image.new('L',(W,H));glow=ImageDraw.Draw(lamps)
    def light(x,y,w=3,h=3):
        d.rectangle((x,y,x+w,y+h),r.choice(['#f2b571','#ffe6aa','#ffd596','#ffcb68']))
        glow.rectangle((x,y,x+w,y+h),255)
    for i in range(620):
        x=r.uniform(1,W)
        y=612-65*abs(x-1150)/1150+22*sin(x/70)+r.normal(0,13)
        if land.alpha[min(int(y),649),int(x)]>.8:
            light(x,y,r.uniform(.4,1.3),r.uniform(.4,1.2))
    for band in range(3):
        count=74 if coast else 51
        for n in range(count):
            x=r.uniform(-20,2060)
            y=565+band*33+18*sin(x*.023+band)+r.uniform(-10,10)
            if abs(x-1150)<205:y+=26
            w=r.uniform(16,41)
            h=r.uniform(.64,1.04)*w*(1.42 if coast else .83)
            if land.alpha[int(max(0,min(H-1,y-h))),int(max(0,min(W-1,x)))]<.7:continue
            wall=r.choice(['#416184','#2e5575','#46617c','#476385','#445579','#866d67'])
            d.polygon([(x-w*.6,y-h),(x,y-h-4),(x+w*.44,y-h),(x+w*.44,y),(x-w*.6,y)],wall)
            d.polygon([(x-w*.21,y-h),(x-w*.21,y),(x+w*.43,y),(x+w*.43,y-h)],'#1a3557')
            if not coast:
                d.polygon([(x-w*.72,y-h),(x-w*.41,y-h-w*.37),(x+w*.24,y-h-w*.37),(x+w*.54,y-h)],'#102744')
                d.line([(x-w*.49,y-h-w*.35),(x+w*.23,y-h-w*.37)],'#7996ad')
            for row in range(max(1,int(h/9))):
                for col in range(3):
                    if r.random()>.55:light(x-w*.42+col*w*.3,y-h+3+row*9,w*.08,3)
    if not coast:
        for x,y,h in [(596,602,115),(1510,604,62)]:
            d.rectangle((x-h*.44,y-h*.26,x+h*.37,y),'#786e71')
            d.polygon([(x-h*.5,y-h*.26),(x-h*.3,y-h*.49),(x+h*.21,y-h*.47),(x+h*.45,y-h*.26)],'#12284b')
            d.rectangle((x-h*.108,y-h*.65,x+h*.108,y),'#b59b7e')
            d.rectangle((x+h*.032,y-h*.65,x+h*.115,y),'#534558')
            d.polygon([(x-h*.15,y-h*.65),(x,y-h),(x+h*.15,y-h*.65)],'#182340')
            d.line((x,y-h,x+h*.15,y-h*.65),'#bad3df',2)
            d.ellipse((x-5,y-h*.6,x+4,y-h*.6+9),'#ffce7f')
            for dx in [-34,-26,-16,18,26]:light(x+dx,y-h*.20,3,10)
        for i in range(100):
            x=r.uniform(0,W)
            spruce(d,r,x,650,r.uniform(18,69),'#0a243c')
    d.line((0,H-4,W,H-5),'#111d33',width=9)
    d.line((0,H-8,W,H-9),'#837576',width=1)
    for x in range(5,W,33):
        if r.random()<.2:continue
        d.line((x,H-8,x,H-17),'#081f3b',width=1)
        light(x-1,H-18,2,2)
    bloom=np.array(lamps.filter(ImageFilter.GaussianBlur(6)),np.float32)
    dim=np.array(lamps.filter(ImageFilter.GaussianBlur(24)),np.float32)
    return asimage(np.array(im,np.float32)+(bloom+dim*.77)[...,None]*np.array([1.75,.84,.19]))


def lake():
    m=Plate(337)
    m.hills([(0,349),(193,205),(553,371),(901,297),(1193,490),(1617,265),(1866,341),(2048,285)],'adbdc2','4e6991',42)
    m.mountains([(0,330),(150,270),(243,315),(349,203),(428,232),(570,66),(630,124),(663,110),(767,210),(803,182),(907,322),(961,353),(1020,417),(1127,505),(1225,436),(1402,269),(1460,298),(1606,147),(1684,198),(1716,164),(1884,357),(2048,319)])
    m.fog(407,92,.51,'c2cddb')
    m.hills([(0,314),(253,387),(522,422),(840,506),(1116,548),(1296,484),(1634,379),(2048,309)],'657ba2','123054',19,168)
    m.hills([(0,447),(306,473),(647,513),(1164,604),(1464,524),(1895,436),(2048,396)],'254969','091a30',12)
    m.save('lake',village(m))


def peaks():
    m=Plate(801)
    m.hills([(0,380),(153,308),(289,176),(409,330),(567,234),(934,388),(1100,456),(1303,235),(1457,333),(1697,132),(2048,312)],'adbec7','456384',48)
    m.fog(310,73,.61,'bacdde')
    m.mountains([(0,447),(138,257),(175,197),(229,227),(311,457),(342,411),(467,374),(559,118),(590,85),(614,88),(652,41),(688,63),(751,195),(785,166),(829,293),(849,346),(1020,472),(1110,513),(1225,480),(1319,305),(1376,378),(1457,141),(1516,122),(1572,317),(1610,263),(1638,316),(1742,415),(1992,282),(2048,381)],True)
    m.fog(421,96,.72,'b5d5e1')
    ridge=m.hills([(0,254),(147,349),(246,379),(344,342),(477,496),(678,548),(726,461),(801,471),(873,570),(1135,623),(1500,544),(1735,396),(1801,418),(1923,241),(2048,201)],'466581','0c263b',31,220,1.35)
    m.fog(579,74,.91,'96bbd6')
    im=asimage(m.base);d=ImageDraw.Draw(im)
    mask=asimage(m.alpha*255);md=ImageDraw.Draw(mask)
    for i in range(220):
        x=int(m.r.uniform(0,W))
        if 750<x<1600:continue
        y=ridge[x]+7;h=m.r.uniform(10,43)
        seed=m.p._seed()
        spruce(d,np.random.default_rng(seed),x,y,h,'#112d46')
        spruce(md,np.random.default_rng(seed),x,y,h,255)
    m.alpha=np.array(mask,np.float32)/255
    m.save('peaks',im)


def dunes():
    m=Plate(1626)
    p=m.p
    # The downwind face is cool and concave. A rolling crest splits into
    # blown-sand highlights and a clear violet leeward slope.
    def sand(knots,spurs,light,dark,depth,lift):
        nodes=spline(knots,30)
        ridge=np.interp(p.xs,nodes[:,0],nodes[:,1]).astype(np.float32)
        ridge+=fbm1d(W,18,4,p._seed())*2
        d=m.y-ridge
        value=np.zeros_like(d)
        side=np.zeros_like(d)
        for x0,span,lean,sign in spurs:
            bend=lean*(d/155 + .19*np.sin(d/60))-.0014*d*d*sign
            dx=m.x-x0-bend
            value+=.32*np.exp(-((dx-22*sign)/(span*.58))**2)
            side+=np.clip((dx*sign+3*m.noise+9*m.cloud+2)/4,0,1)*np.clip(1-np.abs(dx)/span,0,1)**.61
        a=.57+.11*np.cos(m.x/93)+value-np.maximum(d,0)/depth+.09*m.cloud+.04*m.noise
        wash=ramp(a,*light)
        shadow=ramp(a,*dark)
        z=blend(wash,shadow,side*1.53)
        z=blend(z,color('fcdaa9'),np.exp(-np.maximum(0,d)/2.65)*lift)
        ripple=np.sin(.28*d+.003*m.x+.4*np.sin(.061*m.x)+m.cloud*5)
        z+=(ripple*4.5*np.clip(d/30,0,1)+m.speck*4)[...,None]
        m.mass(ridge,z)
    sand([(-170,310),(120,211),(291,230),(484,177),(831,278),(1240,336),(1642,162),(1888,220),(2210,202)],
         [(484,495,14,1),(1642,482,-86,-1)],['595172','a47c80','f6bd89'],['393b6a','62588c','be8790'],360,.42)
    sand([(-140,355),(30,304),(330,237),(593,300),(909,256),(1218,374),(1435,354),(1828,290),(2211,370)],
         [(330,449,93,1),(909,273,66,1),(1828,725,-194,-1)],['4b4563','c3826f','f8c082'],['1c2a5b','51436c','895674'],360,.54)
    sand([(-138,420),(28,270),(385,319),(711,448),(989,470),(1350,392),(1583,313),(1849,363),(2221,390)],
         [(34,692,-16,1),(1583,380,-124,-1)],['563a55','be765f','f4bc7f'],['1b244a','382f5c','804864'],320,.57)
    sand([(-50,385),(260,408),(590,345),(821,431),(1282,517),(1496,540),(1801,425),(2158,351)],
         [(590,722,144,1),(1801,393,-88,-1)],['432c48','b56b59','f4b76c'],['171e3c','272652','764766'],266,.74)
    sand([(-100,653),(200,538),(633,572),(950,513),(1163,456),(1412,497),(1805,514),(2113,565)],
         [(200,381,102,1),(1163,742,-114,-1)],['3c2848','935460','fdba73'],['121931','282653','734356'],260,.64)
    sand([(-70,489),(55,471),(489,582),(795,697),(1273,681),(1608,590),(2026,464),(2219,510)],
         [(51,441,63,1),(2026,772,-245,-1)],['211c3c','69405f','da9269'],['0c1536','171e44','673d56'],240,.44)
    m.save('dunes')


def port():
    m=Plate(119)
    m.hills([(0,428),(241,190),(450,272),(757,378),(1132,540),(1561,363),(1797,230),(2048,303)],
            '789cb2','24517a',30)
    m.fog(410,61,.61,'718bb9')
    m.hills([(0,400),(102,341),(361,369),(532,422),(691,358),(793,430),(1090,597),(1264,519),(1366,418),
             (1434,384),(1600,395),(1711,310),(2010,452),(2048,471)],'38617c','163156',30)
    m.hills([(0,393),(295,472),(462,422),(618,473),(1050,591),(1330,565),(1412,506),(1620,456),(1788,495),
             (1892,435),(2048,340)],'294160','102445',13,98)
    im=village(m,True)
    d=ImageDraw.Draw(im)
    for x,h in [(301,148),(1620,116),(1810,90)]:
        d.line((x,645,x+9,645-h),fill='#0d2940',width=6)
        d.line((x+12,644,x+10,646-h),fill='#738193',width=2)
        d.line((x-16,643,x+10,646-h,x+31,643),'#202738',2)
        d.line((x-3,654-h,x+32,654-h),'#161d30',4)
        d.line((x-50,642,x+8,649-h,x+86,642),'#192437',1)
        d.rectangle((x+8,644-h,x+12,648-h),fill='#ffc353')
        d.polygon([(x-17,623),(x+25,623),(x+35,634),(x-17,635)],'#486d84')
        d.polygon([(x-43,634),(x+34,635),(x+79,628),(x+60,649),(x-38,649)],'#0b253e')
        for k in range(4):d.rectangle((x-13+k*9,626,x-7+k*9,631),'#f3bc6b')
    m.save('port',im)


class Vessel:
    """Hand-painted vessel, antialiased at export. Coordinates in half pixels."""
    def __init__(self,h):
        self.im=Image.new('RGBA',(1800,2*h))
        self.d=ImageDraw.Draw(self.im)
        self.rng=np.random.default_rng(1984)

    def p(self,c,*xy):
        self.d.polygon([int(x*2) for x in xy],fill='#'+c)

    def l(self,c,w,*xy):
        self.d.line([int(x*2) for x in xy],fill='#'+c,width=round(w*2),joint='curve')

    def dot(self,c,x,y,r,ry=None):
        ry=ry or r
        self.d.ellipse(((x-r)*2,(y-ry)*2,(x+r)*2,(y+ry)*2),fill='#'+c)

    def lamp(self,x,y,size=1):
        for r,c in [(30,'ff803a14'),(20,'ff8e3038'),(11,'ffbc4380')]:
            d=Image.new('RGBA',self.im.size)
            b=r*size
            ImageDraw.Draw(d).ellipse(((x-b)*2,(y-b)*2,(x+b)*2,(y+b)*2),fill='#'+c)
            self.im.alpha_composite(d.filter(ImageFilter.GaussianBlur(b)))
        self.dot('ffb033',x,y,6*size,8*size)
        self.dot('fff6c9',x,y,4*size,6*size)

    def save(self,name):
        b=self.im.getbbox()
        im=self.im.crop((max(0,b[0]-5),max(0,b[1]-5),min(self.im.width,b[2]+5),b[3]))
        im=im.resize((im.width//2,im.height//2),Image.Resampling.LANCZOS)
        a=np.asarray(im).astype(np.float32)
        a[:,:,:3]+=self.rng.normal(0,5,a.shape[:2])[...,None]
        asimage(a).save(HERE/(name+'.webp'),quality=93,method=6)


def boat():
    # A two-masted barque du Léman. Both lateen sails fill towards the viewer.
    b=Vessel(800)
    p,l,d=b.p,b.l,b.dot
    ink='0e1d32'
    for x,h,k in [(335,286,560),(596,187,832)]:
        l('a5947a',1.5,x-25,h+8,k,667)
        l(ink,3,x-25,h+6,x-205,674)
        l('ded4b9',1,x-27,h+6,x-207,674)
        l('292438',11,x-26,h,x,686)
        l('ceaa72',3,x-21,h,x+4,673)
        l('806553',2,x-25,h,x-85,691)
        d('dbb57b',x-26,h,6)
        p('bb4530',x-26,h+2,x-65,h+3,x-79,h+16,x-29,h+22)
        p('e98450',x-28,h+1,x-64,h+4,x-59,h+7,x-26,h+4)

    def sail(x0,y0,x1,y1,x2,y2,bow):
        l('261f32',8,x0-10,y0-20,x1+28,y1+45)
        l('c7ae87',2,x0-13,y0-20,x1+26,y1+45)
        # Rosy light along the foot, silver-blue at the head.
        def val(u,t):
            a=x0+(x2-x0)*u
            v=y0+(y2-y0)*u
            x=a+(x1-a)*t-bow*(1-t)*sin(u*pi)
            y=v+(y1-v)*t+24*(1-u)*sin(t*pi)
            return x,y
        for k in range(310):
            u,t=k/310,(k+1.5)/310
            rgb=blend(color('b7c9d6'),color('ffdea2'),np.array(u**2))
            rgb+=18*sin(pi*u*1.5)+8*sin(10*pi*u)-20*(u*10%1)**2
            c=bytes(np.uint8(np.clip(rgb,0,255))).hex()
            p(c,*val(u,0),*val(t,0),*val(t,1),*val(u,1))
        for k in range(10):
            u=k/10
            pts=[v for i in range(21) for v in val(u,i/20)]
            l('918373',1,*pts)
            for i in range(1,6):
                xx,yy=val(u,i/6)
                l('a89a7e',1,xx,yy,xx-3,yy+5)
        l('fff0ca',3,*[v for k in range(21) for v in val(k/20,0)])
        l('ffcb85',5,x2,y2,x1,y1)
        l('ccab82',2,x2,y2,x2+35,690)
        l('453939',2,x1,y1,x1+12,684)

    sail(77,174,505,610,126,638,36)
    sail(357,47,785,594,467,629,58)
    # Bird-wing stem, deckhouse and timber rub rails.
    p('131e33',24,662,182,682,573,682,813,658,868,627,836,705,736,750,187,750,108,737)
    p('825845',219,686,242,648,395,648,431,684)
    p('2c2134',242,646,402,646,374,675,218,676)
    l('d1b490',4,241,644,405,644)
    for x in range(239,391,26):
        d('ffbf62',x,676,9,6)
    for x in range(100,790,31):
        h=676-(x-395)**2/8300
        l(ink,3,x,h+12,x-4,h-17)
    for w,offset,c in [(3,-17,'ffdb96'),(12,8,'a4623b'),(3,5,'faba78'),(10,23,'32516a'),(3,42,'90846d')]:
        l(c,w,*[v for x in range(76,824,10) for v in [x,676-(x-395)**2/8300+offset]])
    for x in range(156,745,30):
        d('232033',x,713,6,4)
    for x,y in [(130,651),(401,675),(767,653)]:
        b.lamp(x,y)
    b.save('boat')


def ship():
    b=Vessel(492)
    p,l,d=b.p,b.l,b.dot
    navy='111830'
    # Stern mast, gantry, aerials, fishing lights and taut lines.
    for x,y in [(212,123),(509,58),(735,161)]:
        l(navy,2,x,y,96,370)
        l('b4a082',1,x,y+30,829,338)
        l('091826',11,x,y+8,x+17,372)
        l('b9885a',3,x+5,y+8,x+21,372)
        l('243342',6,x-44,y+42,x+45,y+41)
        l('b7c4bc',2,x-47,y+38,x+47,y+38)
        l('efe2bc',2,x,y+9,x+2,y-21)
        p('bf4629',x+1,y-15,x-46,y-16,x-83,y-3,x-42,y-4,x-34,y+5,x,y+3)
        p('f6803f',x-36,y-14,x-62,y-6,x-31,y-8,x-4,y)
        for k in (x-38,x+36):
            l('1f1e2b',2,k,y+40,k,y+55)
            b.lamp(k,y+60,.74)
    for x in [355,385,427]:
        l('b5b7aa',1.5,x,248,x-11,110+x%47)
    l('97988a',3,310,186,446,186)
    # Fishing nets and stacked baskets.
    for x in [76,137,192,610,675]:
        d('183443',x+29,349,43,28)
        for j in range(6):
            l('49717d',2,x-2+j*8,363,x+6+j*8,332,x+19+j*8,329,x+38+j*8,355)
        l('e59a51',2,x,357,x+48,358)
    p('1f5065',246,375,252,280,561,277,573,356)
    p('edc78e',269,296,267,217,499,214,535,289)
    p('9b684b',462,285,453,214,502,214,546,288)
    for x in range(282,438,36):
        p('1c2d38',x,229,x+30,229,x+31,276,x+1,276)
        p('f4a659',x+4,235,x+27,235,x+27,260,x+4,269)
        l('ffe6b8',4,x+5,236,x+25,236)
        l('bb784d',2,x+15,235,x+16,271)
    p('25465c',463,229,499,230,520,273,470,273)
    p('edaa5a',470,232,495,232,512,262,477,263)
    for x,y,w in [(234,288,348),(249,213,280)]:
        l(navy,13,x,y,x+w,y-1)
        l('f5d7a1',3,x,y-6,x+w,y-7)
    for x in range(263,539,46):
        p('112338',x,306,x+35,306,x+35,346,x,346)
        p('ffc171',x+4,309,x+30,309,x+30,333,x+4,333)
        l('f8edb7',5,x+4,310,x+29,310)
    for x in (270,445,516):
        b.lamp(x,288,1.2)
    # Flared bow, salt-faded boards, rope fenders and dark red keel.
    p('17223c',27,347,384,362,769,330,877,289,830,385,749,450,101,450)
    p('903d31',91,429,774,428,750,450,101,450)
    p('1e536b',45,359,444,366,782,339,859,313,808,392,723,412,90,413)
    for k in range(350):
        x=b.rng.integers(106,743)
        y=b.rng.integers(373,416)
        l(b.rng.choice(['2d687a','224158','387489']),1.5,x,y,x+b.rng.integers(3,33),y-1)
    for x in range(54,830,35):
        y=364-.00025*(x-336)**2
        l(navy,4,x,y,x-6,y-24)
    for c,w,y in [('eeb271',3,-23),('713d2a',14,2),('f8c07e',4,-5),('82aeaf',3,17)]:
        l(c,w,*[v for x in range(42,855,9) for v in [x,364-.00025*(x-336)**2+y]])
    for x in range(143,811,102):
        y=375-.00025*(x-336)**2
        l('e7b575',3,x-10,y-19,x,y+6)
        d('0d1827',x,y+14,18,21)
        d('385165',x,y+14,8,10)
        l('877b69',2,x-16,y+11,x-10,y-2,x+2,y-5)
    for x,y in [(88,318),(800,292)]:
        b.lamp(x,y)
    b.save('ship')


if __name__=='__main__':
    scenes=dict(lake=lake,peaks=peaks,dunes=dunes,port=port,ship=ship,boat=boat)
    for name in sys.argv[1:] or scenes:
        scenes[name]()
