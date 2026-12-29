"""Original watercolor paddy, paths and mulberry shade. Run with Claude Drawing/lib on PYTHONPATH."""
from pathlib import Path
from watercolor import Watercolor, hexc
from sunlitgreen import SunlitGreen
import numpy as np
from PIL import Image
p=Path(__file__).resolve().parent
w,h=1024,768
a=Watercolor(w,h,316)
a.paper()
a.glaze(np.ones((h,w)),hexc('#adc859'),.84)
a.glaze(a.shape([(0,0),(560,0),(382,460),(480,h),(0,h)],12),hexc('#52a6a0'),.82,bloom=8)
a.glaze(a.shape([(488,330),(815,293),(935,483),(826,625),(384,687)],21),hexc('#b97836'),.83,bloom=9)
for pts,width in [([(0,133),(502,76),(1024,196)],38),([(382,0),(496,174),(404,328),(469,485),(329,770)],56),([(396,365),(693,249),(970,336)],35)]:
    mask=a.band(pts,width)
    a.lift(mask,.81)
    a.glaze(mask,hexc('#dbb567'),.74)
a.composite().save(p/'earth.webp',quality=89)
b=SunlitGreen(768,512,917,keep_stages=False)
shadow=b.leaf_shadow((0,0,768,512),cover=.41,leaf=27,scale=5,squash=.7,flecks=.6,seed=4)
im=Image.new('RGBA',(768,512),(21,56,50))
im.putalpha(Image.fromarray(np.uint8(np.clip(shadow,0,1)*255)))
im.save(p/'shade.webp',quality=85)
