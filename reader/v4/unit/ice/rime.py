"""Icy fern etchings and rock-crystal annotation emblem. Claude Drawing, core."""
from pathlib import Path
import numpy as np
from math import sin, cos, pi
from random import Random
from PIL import Image, ImageDraw
from core import curve, noise2d
base=Path(__file__).parent
rnd=Random(256)
size=768
paper=Image.new('L',(size,size))
pen=ImageDraw.Draw(paper)
def needle(x,y,r,a,c):
    X,Y=x+cos(a)*r,y+sin(a)*r
    pen.line([tuple(p) for p in curve((x,y),(X,Y),.006,n=10,wig=.14,seed=rnd.randrange(100000))],c,2)
    if r>7:
        for j in range(1,7):
            f=j/8
            for side in [-1,1]:
                b=a+side*pi/3
                d=r*(1-f)*rnd.uniform(.28,.54)
                px=x+(X-x)*f
                py=y+(Y-y)*f
                pen.line((px,py,px+cos(b)*d,py+sin(b)*d),int(c*.92),1+int(r>36))
for j in range(160):
    x,y=rnd.uniform(0,size),rnd.uniform(0,size)
    a=rnd.uniform(0,2*pi)
    for i in range(6):needle(x,y,rnd.uniform(16,72),a+i*pi/3,rnd.randint(90,245))
def noise(n,s):
    a=noise2d(size,size,n,seed=s)
    return (a-a.min())/(a.max()-a.min())
mask=np.array(paper)/255.
f=noise(127,16)*.45+noise(25,11)*.33+.22*mask
grain=np.random.default_rng(12).random((size,size))
Image.fromarray(np.stack([f*255,mask*255,(noise(12,19)*.6+grain*.4)*255],2).astype('uint8')).save(base/'rime.webp',quality=82)
paper=Image.new('L',(384,384))
pen=ImageDraw.Draw(paper)
for k in range(6):
    a=k*pi/3
    def pos(x,y):return 192+x*cos(a)-y*sin(a),192+x*sin(a)+y*cos(a)
    pen.line([pos(8,0),pos(162,0)],255,9)
    for j in [-1,1]:
        for x,s in [(38,29),(75,51),(112,38)]:
            pen.line([pos(x,0),pos(x+.65*s,j*s)],255,8)
    pen.polygon([pos(144,0),pos(165,14),pos(184,0),pos(165,-14)],255)
    pen.line([pos(0,0),pos(42,24),pos(42,-24),pos(0,0)],255,7)
im=Image.new('RGBA',(384,384),(238,255,255,255))
im.putalpha(paper)
im.save(base/'crystal.webp',lossless=True)
