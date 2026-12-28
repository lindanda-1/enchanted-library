"""Close-up plates, drawn at twice the booklet resolution. Run beside paint.py."""
from math import sin, cos, pi
from cast import p, l, oval, g, Image, BytesIO, np, cairosvg, out, Storybook
from paint import landscape

rng=np.random.default_rng(27)
rand=rng.uniform
sheet=Image.new('RGBA',(2048,2048))
def tile(i,d):
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-128 -128 256 256" width="768" height="768">{d}</svg>'
    pic=Image.open(BytesIO(cairosvg.svg2png(bytestring=svg.encode()))).convert('RGBA')
    sheet.paste(pic.resize((512,512),Image.Resampling.LANCZOS),(512*(i%4),512*(i//4)))
def rot(part,a):return g(part,f'rotate({a})')

def flowers():
    for species,tones in enumerate([['#bf5415','#ef8c14','#ffb721','#ffd12d','#ffec8d'],
         ['#962f24','#ce3323','#ee5129','#fe7847','#ffab61'],
         ['#d46e0f','#eda10b','#ffc31b','#ffdc42','#fff295']]):
        petals=''
        for count,k in ([(23,1),(17,.84)] if species==0 else [(18,1),(16,.85),(14,.69)] if species==1 else [(5,1)]):
            for j in range(count):
                a=j*360/count+rand(-5,5)
                d='M0 -13 Q-33 -58 -9 -96 L-4 -92 L4 -108 Q39 -66 0 -13Z' if species==0 else 'M0 -11 Q-34 -60 -18 -95L-7 -93L0 -99L7 -95L18 -99 Q37 -51 0 -11Z'
                if species==2:d='M0 0 Q-59 -13 -52 -59L-43 -63L-45 -75L-22 -86L-9 -88L4 -117L14 -100L38 -91L45 -61L54 -54Q48 -21 0 0Z'
                petal=p(tones[int(rng.integers(2,4))],d,tones[1],1.6)
                petal+=p(tones[1],'M0 -8Q-21 -44 -7 -68 L-4 -51 L-2 -76L4 -42 L12 -57 Q9 -23 0 -8')
                petal+=l(tones[4],'M-11 -63Q-14 -77 -7 -89M6 -66L6 -81',2)
                if species==2:petal+=l(tones[4],'M-4 -14L-30 -66M11 -25L30 -72M-2 -23L-4 -96',2)
                petals+=rot(g(petal,f'scale({rand(.84,1.05)*k} {rand(.91,1.06)*k})'),a)
        tile(2*species,petals)
        disc=oval('#8b421b' if species==0 else '#c47314',0,0,100,100)
        for i in range(490 if species==0 else 136):
            a=i*2.39996;r=96*(i/(490 if species==0 else 136))**.5
            x,y=r*sin(a),r*cos(a)
            col=('#fbc532' if r>87 else '#61381d' if r<45 else '#98491b') if species==0 else '#fca416'
            disc+=oval(col,x,y,5.7,7,a*57)+oval('#fdd055' if r>45 or species else '#c69245',x-1,y-3,2.3,2.2)
        tile(2*species+1,disc)

def foliage():
    for k in range(3):
        path=['M-105 49Q-112 -11 -58 -58Q-10 -109 114 -66L97 -57L93 -34L80 -33Q44 71 -43 78Q-91 73 -105 49Z',
              'M0 96L-27 108L-51 94L-64 73L-87 74L-85 43L-114 -6L-82 -12L-85 -51L-46 -42L-29 -79L-8 -86L3 -120L28 -74L42 -76L49 -45L83 -57L81 -12L116 -7L93 30L80 41L88 67L62 68L45 101L17 109Z',
              'M-120 111Q-95 -122 120 -92 Q-14 -76 -120 111Z'][k]
        leaf=p(['#5d9435','#53903c','#83ac32'][k],path,'#37683b',2.5)
        if not k:
            leaf+=p('#89b538','M-101 48Q-113 -10 -54 -58Q-6 -101 109 -66Q16 -48 -101 48')
            leaf+=l('#d0da64','M-113 60 Q-12 -31 110 -67',4)
            for i in range(6):
                x=-83+i*28;y=25-i*18+i*i*.68
                leaf+=l('#bad35c',f'M{x} {y}q3 -24 23 {-47+i*3}M{x} {y}q26 4 41 {33-i*4}',1.7)
        elif k==1:
            leaf+=p('#70a636','M0 64L-79 -46L-48 -39L2 -108L46 -38L78 -53Z')
            for a in range(-72,73,36):
                vein=l('#c6d967','M0 0 Q-1 -80 2 -163',3)
                for j in range(4):
                    vein+=l('#a4bf54',f'M0 {-j*24-32}l19 -23M0 {-j*24-32}l-16 -26',1.5)
                leaf+=g(vein,f'translate(0 61) rotate({a}) scale(1 {1-abs(a)*.0063})')
        else:
            leaf+=p('#56903a','M-119 104Q-61 -106 117 -92 Q-16 -74 -119 104')
            for i in range(5):leaf+=l('#d6de59',f'M-117 99Q{-84+i*7} {-115+i*8} 111 -92',1.4)
        tile(6+k,leaf)
    fruit=p('#367349','M-11 -103Q23 -112 26 -72L18 75Q13 113 -16 108Q-37 104 -30 69L-26 -73Q-25 -102 -11 -103Z','#345a34',2)
    for x,c in [(-16,'#96ba49'),(-7,'#79aa37'),(2,'#598e39'),(13,'#265d35')]:
        fruit+=l(c,f'M{x} -93q6 49 -6 186',7)
    for _ in range(120):
        y=rand(-94,97);x=rand(-20,20)-y*.036
        fruit+=oval('#295939',x,y,1.45,2.25)+oval('#c9dc7d',x-1,y-1,1,1.2)
    fruit+=l('#61962f','M-6 -99Q-2 -113 17 -119',6)+p('#eeaf2e','M-13 104L-22 118L-10 115L-4 123L-1 104')
    tile(9,fruit)
    tile(10,l('#729431','M-106 105C-3 13 -138 -72 -17 -90S128 46 49 55S-36 -54 31 -54S74 15 42 15S14 -20 26 -20',5)+l('#cbe36c','M-107 102C-6 13 -139 -75 -17 -92S130 49 49 57S-38 -55 31 -56',2))

def grains():
    culm=l('#bb8c25','M-82 118Q-93 -35 -45 -89Q20 -151 60 73',7)
    for j in range(26):
        a=j/25
        x=-42+114*a**.73;y=-88-55*sin(a*pi)+171*a
        for n in range(-4,5):
            xx=x+n*(5.1-a**4*3)+rand(-2,2);yy=y+n*1.3+rand(-3,3)
            culm+=l('#d58a24',f'M{xx} {yy}l{12+n*4} {rand(15,32)}',1.1)
            culm+=oval('#a3691c',xx,yy,4.8,6,-26)
            culm+=oval(rng.choice(['#ffcc45','#f4ad34','#ffc02c','#ffdc68']),xx-1,yy-1,4,5,-26)
            culm+=oval('#fff0a1',xx-2,yy-3,1.8,2.1)
    tile(11,culm)
    brush=l('#628c33','M0 125Q-6 35 0 -101',5)
    for j in range(560):
        y=rand(-90,85);x=sin(j)*14*(1-(y/104)**4);s=rand(-1,1)
        brush+=l(rng.choice(['#537728','#91ae36','#9bbd2a','#dada59']),f'M{x*.4} {y}q{x+s*20} -5 {x+s*23} {rand(-31,-17)}',rand(1,2))
        brush+=oval(rng.choice(['#629531','#a5bd3b','#799e2d','#d7d74b']),x,y,2,3,-15)
    tile(12,brush)
    # A first-person sleeve, fingers curled around a wooden handle.
    arm=p('#f7a363','M85 73L-14 17Q-60 24 -67 -5L-78 -25Q-80 -39 -65 -39L-62 -52Q-55 -63 -45 -54Q-31 -65 -21 -51L-6 -38Q20 -24 21 0L113 28Z','#913d24',3)
    arm+=p('#ffd08b','M-68 -27Q-65 -39 -52 -26L-36 -8L-14 6Q-45 13 -53 0ZM23 6L86 33L69 41Z')
    arm+=p('#d73722','M35 3L2 54L99 121L125 26Z','#96331c',3)+p('#ffe3a3','M33 -1L-1 51L15 63L54 3Z')
    arm+=l('#f9612c','M63 17L102 35M46 54L105 89',6)
    tile(13,arm)
    scoop=p('#ac5020','M-66 -3L88 69L94 54L-47 -31Z','#773c1b',3)+l('#ffbe63','M-37 -15L88 57',4)
    scoop+=p('#d97727','M-119 -41Q-93 47 -4 -11L12 -38L-18 -49Z','#8b4c20',3)
    scoop+=oval('#ffe0a0',-54,-42,67,28,3)+oval('#885225',-54,-42,60,23,3)+oval('#73caca',-54,-39,57,19,3)
    scoop+=l('#fff8c5','M-98 -40Q-71 -51 -33 -51M-20 -39L-31 -33',3)
    tile(14,scoop)
    tile(15,p('#ffbe79','M-52 -39Q-38 -71 -18 -45L8 -17Q12 -6 4 1Q-10 8 -19 -9L-32 -19Z','#aa552b',2))

def bake():
    paper=Storybook(512,512,431)
    paper.paper('#ffedc7',grain=2.7,mottle=2,fibres=200)
    grain=np.asarray(paper.frame(0),dtype=np.float32)[:,:,1]
    a=np.array(sheet)
    a[:,:,:3]=np.clip(a[:,:,:3]+np.tile(grain-grain.mean(),(4,4))[:,:,None]*.75,0,255)
    Image.fromarray(a).save(out/'flora.webp',quality=94,method=5)
if __name__=='__main__':
    landscape(full=True)
    flowers()
    foliage()
    grains()
    bake()
