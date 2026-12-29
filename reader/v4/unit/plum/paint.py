"""Procedurally paint three independent ink ridges with Claude Drawing/lib."""
from inkpaint import Painting
from pathlib import Path
from PIL import Image
import numpy as np
here=Path(__file__).parent
for n in range(3):
    art=Painting(1280,672,seed=191+n)
    art.paper()
    if n==0:
        art.composite().save(here/'paper.webp',quality=89)
    peaks=[[(190,320,210),(820,316,230),(1054,260,146)],
           [(20,352,240),(303,132,120),(972,224,190)],
           [(94,140,114),(1130,345,169),(784,84,76)]][n]
    ridge=art.ridge(410+58*n,peaks,rough=23)
    art.wash(ridge,dens=.24+.16*n,decay=150,tex=51)
    art.cun(ridge,0,1279,n=490,spread=75,ink=.1+.11*n)
    art.moss(ridge,0,1279,n=246)
    art.mist(510,110,.78)
    image=art.composite().convert('RGBA')
    image.putalpha(Image.fromarray(np.uint8(255*np.clip((art.YY-ridge)/6,0,1)*np.clip((672-art.YY)/134,0,1))))
    image.save(here/f'peak{n}.webp',quality=90)
