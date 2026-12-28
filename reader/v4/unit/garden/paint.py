"""Paint the independent planes for the garden. See README for Skills Lab setup."""
from pathlib import Path
import numpy as np
from PIL import Image
from storybook import Storybook
from sunlitgreen import SunlitGreen
from core import spline

OUT = Path(__file__).parent
rng = np.random.default_rng(17)
def save(pic, name, alpha=None, quality=92):
    if alpha is not None:
        pic.putalpha(Image.fromarray(np.uint8(np.clip(alpha,0,1)*255)))
    pic.save(OUT/(name+'.webp'),quality=quality,method=5)

def landscape(full=False):
    w,h=1728,888
    y,x=np.indices((h,w),np.float32)
    garden=SunlitGreen(w,h,21,False)
    garden.finish(paper=1.7,grain=1.8,bloom=.25,lift=.018)
    garden.sky('#73c8dc','#afe4ea','#fff8c9',0,650)
    garden.cloud(1015,283,439,145)
    garden.cloud(747,205,128,53)
    garden.cloud(1444,381,530,232)
    # Long green horizon and a glimpse of the house through a gap in the trees.
    for row in range(2):
        garden.canopy([(i,500+row*116+rng.uniform(-45,42),132,rng.uniform(76,135))
                       for i in range(0,w+68,130)],far=.52-row*.19,leaf=12,holes=.04)
    paint=garden.face
    def rect(l,t,r,b,colour):
        return paint([(l,t),(r,t),(r,b),(l,b)],colour)
    rect(1240,376,1300,487,'#b76f49')
    rect(1231,371,1309,382,'#844431')
    rect(1060,511,1600,768,'#ffe4a7')
    rect(1060,522,1600,568,'#c39676')
    for q in [1110,1320]:
        rect(q,580,q+149,730,'#ae5738')
        for i in range(5):
            for j in range(5):
                rect(q+i*28+6,586+j*29,q+i*28+30,609+j*29,'#466462' if j<3 else '#3a4a4b')
    paint([(1010,531),(1152,399),(1540,398),(1655,532)],'#485e65')
    for i in range(26):
        a=1149+i*15
        b=1025+i*24
        paint([(a,399),(a+7,399),(b+10,527),(b,533)],'#6a8384')
    rect(1128,391,1557,404,'#384853')
    rect(1007,529,1651,545,'#753e31')
    for j in range(3):
        garden.limb([[(293,898),(277,655),(291,494),(333,363),(280,157)],
                     [(295,467),(463,328),(503,237),(697,185)],
                     [(297,599),(182,453),(110,288)]][j],[120,58,38][j],11,bark=.6,colour='#634334',lit='#c88d4b')
    garden.canopy([(236,339,187,136), (360,230,170,131),(478,155,147,90),
                   (591,189,124,82),(737,160,77,50),(529,292,112,67),(173,466,87,91),
                   (1450,365,198,131),(1576,504,127,93),(1364,306,130,80),(1251,349,70,49)],
                   leaf=23,sub=3.1,holes=.18,airy=.37,glint=.36,fill=0,twigs=16)
    # Sun bleached mud wall, reed gate, shadows and little patches of old brick.
    mask=paint([(-10,654),(240,618),(527,637),(987,604),(1393,649),(1760,639),(1740,910),(-10,910)],'#ffe4ab')
    for i in range(100):
        X,Y=rng.integers(1,1720),rng.integers(664,878)
        paint([(X,Y),(X+38,Y-2),(X+37,Y+12),(X,Y+13)],rng.choice(['#eac386','#eab17a','#ffedbc']))
    for off,col in [(0,'#aa7357'),(-9,'#f6c98d')]:
        top=[(x1,y1+off) for x1,y1 in [(-8,654),(240,618),(527,637),(987,604),(1393,649),(1760,639)]]
        paint(top+[(x1,y1+14) for x1,y1 in top[::-1]],col)
    for j in range(10):
        l=739+j*22
        rect(l,569+abs(4-j)*7,l+20,881,'#b26438' if j%2 else '#d58d4a')
        rect(l,584+abs(4-j)*7,l+2,881,'#ffda7c')
    for j in [655,771]:rect(726,j,967,j+14,'#834127')
    for j in [713,963]:
        rect(j,551,j+23,876,'#723d2c')
        rect(j,549,j+9,876,'#a85732')
        rect(j-5,542,j+28,559,'#653b2b')
    garden.dapple(mask,cover=.38,leaf=24,scale=6,strength=.79,squash=.86)
    garden.canopy([(i,rng.uniform(850,925),125,rng.uniform(85,166)) for i in range(30,w,125)],
                   leaf=20,tones='moss',glint=.13,holes=0,airy=.2)
    garden.grass(0,w,900,98,n=710)
    # Leave an irregular painted edge like a page in an album.
    edge=((x-863)/849)**2+((y-836)/799)**2
    jitter=.009*np.cos(x*.04)+.012*np.sin(.03*y)+.002*np.sin(x*.35+y*.15)+rng.normal(0,.003,x.shape)
    alpha=(1-edge+jitter)*110
    if full:
        save(garden.composite(),"courtyard")
        return
    save(garden.composite(),'summer',alpha)
    # A separate ragged mask, ahead of the colour wash as the child walks.
    book=Storybook(w,972,63)
    book.paper('#fff5d9',grain=2.2,mottle=1.6,fibres=750)
    save(book.frame(0).resize((864,486)),'paper',quality=96)
    book.wash([(-48,-50),(1970,-50),(1970,1100),(-48,1100)],'#d4e6a6',follow=178)
    layer=book.layers[-1]
    field=layer.rev[-layer.y0:h-layer.y0,-layer.x0:w-layer.x0]
    gy,gx=np.gradient(garden.C.mean(2))
    pencil=np.clip(np.hypot(gx,gy)*6,0,1)
    save(Image.fromarray(np.uint8(np.stack([field,pencil,book.tooth[:h]],axis=2)*255)).resize((864,444)),'wash')
    # Ground is a separate horizontal plane with a foreshortened sunlit lane.
    book=Storybook(1152,648,12)
    book.paper('#b6cd67',grain=2)
    path=[(886,-15),(1040,-20),(991,186),(1420,480),(1630,750),(1090,1160),
          (427,1130),(1230,708),(1070,454),(870,278)]
    book.wash(spline(np.array(path,np.float32),9),'#fbd494',follow=80,edge=.31,dashes=260)
    walk=book.base.copy()
    for L in book.layers:book._draw_layer(walk,L,1,full=True)
    g=SunlitGreen(1152,648,81,False)
    g.finish(paper=2,grain=1.7)
    g.C[:]=walk
    g.dapple(np.ones((648,1152),np.float32),cover=.34,scale=8,leaf=32,squash=.82,strength=.83)
    for j in range(330):
        X,Y=rng.integers(20,1130),rng.integers(0,648)
        g.face([(X,Y+2),(X+16,Y),(X+20,Y+4),(X+4,Y+6)],rng.choice(['#fff1ac','#8c953e','#fffad0']),alpha=.52)
    save(g.composite(),'path')
if __name__=='__main__':landscape()
