// Printed artwork, shared by the covers, spreads and moving paper scenery.
const studio=(()=>{
const tau=2*Math.PI,serif='"Songti SC","STSong","Noto Serif CJK SC",serif'
const titles=['科学','语文','数学'],palette=['#153f3c','#ebdfbd','#102549'],leafInk=['#216153','#943c2b','#24508c']
const lessons=[['研究放大镜','怎样放得更大','用简易显微镜观察','观察洋葱表皮细胞','观察更多的生物细胞','观察水中微小的生物'],['江雪','望庐山瀑布'],['一块饼的分数','展开正方体']]
const poems=[['唐 · 柳宗元','千山鸟飞绝','万径人踪灭','孤舟蓑笠翁','独钓寒江雪'],['唐 · 李白','日照香炉生紫烟','遥看瀑布挂前川','飞流直下三千尺','疑是银河落九天']]
const meaning=[['群山上空，连飞鸟也看不到。','一条条小路上，看不到人的足迹。','一叶孤舟上坐着戴斗笠、披蓑衣的老翁。','他独自在飘雪的寒江上垂钓。'],['阳光照着香炉峰，水雾泛着紫色。','远望瀑布，像一条长河挂在山前。','用夸张的“三千尺”写瀑布的落差。','想象银河从高空奔流而下。']]
const rng=s=>()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
function txt(g,t,x,y,sz,c,max=690,align='center',bold=true){g.fillStyle=c;g.textAlign=align;g.font=(bold?'700 ':'')+sz+'px '+serif;g.fillText(t,x,y,max)}
function path(g,d,c,w=1,fill=false){let p=new Path2D(d);if(fill){g.fillStyle=c;g.fill(p)}else{g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}}
function dot(g,x,y,r,c,line=0){g.beginPath();g.arc(x,y,r,0,tau);if(line){g.lineWidth=line;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}}
function boxline(g,x,y,w,h,c,l=1){g.strokeStyle=c;g.lineWidth=l;g.strokeRect(x,y,w,h)}
function grad(g,h,colors){let q=g.createLinearGradient(0,0,0,h);colors.forEach((c,i)=>q.addColorStop(i/(colors.length-1),c));return q}
function grain(g,seed,n=4300){let r=rng(seed);for(let i=0;i<n;i++){g.fillStyle=i%2?'#47290c12':'#fff8e722';g.fillRect(r()*768,r()*1080,1+r()*3,.6+r()*1.4)}}
function branch(g,x,y,l,a,k){g.save();g.translate(x,y);g.rotate(a);path(g,'M0 0 Q-9 -28 0 -'+l,'#243f3ce0',Math.max(1,k*1.6));if(k>0){branch(g,0,-l*.73,l*.7,.3,k-1);branch(g,0,-l*.52,l*.67,-.64,k-1);branch(g,0,-l*.31,l*.53,.91,k-1)}else{for(let i=-5;i<6;i++){let u=i*.36;path(g,'M0 0 L'+(27*Math.sin(u))+' '+(-21*Math.cos(u)),'#213c38bb',1.7)}}g.restore()}
function hills(g,layer,fall=0){
let r=rng(254+layer),h=[275,347,440,535][layer]
let shade=fall?['#978496','#636982','#45526a','#1c3446']:['#9eaca6','#71908e','#3c6166','#17383a']
const ht=x=>h-60*Math.cos(x/78+layer*2.5)-34*Math.sin(x/37+layer*1.66)-10*Math.cos(x/11)+((x>320&&x<520)?20:0)
for(let i=0;i<5;i++){
g.save();g.globalAlpha=i?.16:.85;g.beginPath();g.moveTo(-20,570)
for(let x=-20;x<=810;x+=4)g.lineTo(x,ht(x)+(r()-.5)*(i?33:13)-i*2)
g.lineTo(810,595);g.closePath();let q=g.createLinearGradient(0,h-68,0,h+96);q.addColorStop(0,shade[layer]);q.addColorStop(1,shade[layer]+'00');g.fillStyle=q;g.fill();g.restore()}
for(let j=0;j<125;j++){let x=r()*800,t=ht(x);path(g,'M'+x+' '+t+' l-16 '+(8+r()*40),shade[layer]+'46',.4+r()*2)}
if(layer===3){branch(g,40,531,130,.3,4);branch(g,767,549,78,-.43,3)}
}
function paintScene(g,fall){
g.fillStyle=grad(g,600,fall?['#efe1cf','#f9f0d6','#abc6c6']:['#eae6d7','#f4f1e5','#c9dcda']);g.fillRect(0,0,768,620)
dot(g,fall?234:567,115,50,'#cf563a')
for(let i=0;i<4;i++)hills(g,i,fall)
let r=rng(130)
for(let i=0;i<84;i++){g.fillStyle=i%3?'#5071784d':'#fffae2a6';g.fillRect(r()*768,491+r()*128,6+r()*77,.7+r()*1.4)}
}
const paintings=[]
function landscape(g,fall=0,t=0){
g.save();g.beginPath();g.rect(0,0,768,620);g.clip()
if(!paintings[fall]){
let c=document.createElement('canvas');c.width=768;c.height=620;paintings[fall]=c
paintScene(c.getContext('2d'),fall)}
g.drawImage(paintings[fall],0,0)
let r=rng(75)
if(fall){
path(g,'M378 203 Q427 186 479 201 L466 263 L501 337 L474 482 L550 516 L301 525 L368 406 L349 295 Z','#293f55',1,true)
for(let j=0;j<56;j++){let x=395+r()*52,y=209+r()*35;path(g,'M'+x+' '+y+' Q'+(x+15)+' 337 '+(x-33+r()*52)+' 507',j%2?'#f9ffffb8':'#aec8d66e',1+r()*5)}
for(let j=0;j<110;j++){let y=232+(r()*272+t*178)%272;g.fillStyle='#fff';g.fillRect(390+r()*61,y,1.5,11)}
for(let i=0;i<95;i++)dot(g,417+(r()-.5)*216,515-r()*25,3+r()*12,'#ffffff6a')
}else{
g.save();g.translate(411+13*Math.sin(t*.46),537+2*Math.cos(t*2))
path(g,'M-83 -7 Q-16 13 81 -3 L57 14 L-51 13Z M-47 1 Q-36 -56 9 2Z M12 2 L28 -33 L47 3Z M5 -28 L30 -47 L53 -28 Z','#292927',0,true)
path(g,'M31 -18 Q92 -68 135 -9 L131 24','#323838',1.7);g.restore()
for(let j=0;j<138;j++){let u=(r()*830+t*12)%830-32,v=(r()*581+t*(9+r()*23))%581;dot(g,u+Math.sin(v*.03)*6,v,.9+r()*2.7,'#ffffffe5')}
}
g.restore()}
function cosmos(g,clock=0){
let r=rng(45);g.save();g.translate(387,558)
for(let j=0;j<350;j++){let x=r()*786-393,y=r()*973-483;dot(g,x,y,r()*1.9,'#d6ffff95')}
for(let j=0;j<3;j++){g.save();g.rotate(j*.61-.68);g.beginPath();g.ellipse(0,0,327,93+j*32,0,0,tau);g.strokeStyle=j===1?'#f8cb84':'#60dcdbaf';g.lineWidth=2;g.stroke();dot(g,327*Math.cos(j+1), (93+j*32)*Math.sin(j+1),j*3+7,'#ffd599');g.restore()}
for(let i=0;i<3;i++){g.save();g.rotate(.5236+i*tau/3+clock);g.beginPath();g.moveTo(0,0);g.lineTo(181,0);g.lineTo(90.5,157);g.lineTo(-90.5,157);g.closePath();g.fillStyle=['#339ba3','#e6bb72','#3270a2'][i];g.fill();g.strokeStyle='#fff3b5';g.lineWidth=3;g.stroke();for(let j=0;j<15;j++)path(g,'M'+(j*12)+' 0 l-90 157','#ffffff6c',1);g.restore()}
g.restore()}
function butterfly(g){
g.save();g.translate(390,567)
for(let j=1;j<4;j++)dot(g,0,0,208+j*19,'#c7ae7066',1.6)
for(let i=0;i<80;i++){g.rotate(tau/80);path(g,'M0 -260 L0 '+(i%5?-255:-245),'#f9dfa5',1.2)}
for(let side of [-1,1]){
g.save();g.scale(side,1)
let r=rng(68)
let wing='M9 3 Q92 -164 290 -190 Q347 -164 254 -8 L173 45 Q252 112 121 211 L78 244 L92 194 Q17 165 9 3'
path(g,wing,'#09282b',2,true);path(g,wing,'#f9df93',3)
for(let j=0;j<13;j++){let a=j<8?-1.12+j*.175:.42+(j-8)*.184,l=j<8?245+48*Math.cos(j*.55-1):155+14*j/4
let x=l*Math.cos(a),y=l*Math.sin(a)*.75
if(j<8){x=141+148*Math.sin(.57+j*.205);y=-165+26*j}
path(g,'M14 6 Q'+(.7*x)+' '+(y*.94)+' '+x+' '+y+' Q'+(x*.92+20)+' '+(y+26)+' 14 6',j<8?['#74bdb2','#77cfc1','#52a6a1'][j%3]:'#ddb961',1,true)
dot(g,x+2,y-2,4+r()*5,'#ffeaa4')}
for(let j=0;j<90;j++)dot(g,19+r()*119,23+r()*80,1+r()*2,'#fed27eab')
path(g,'M0 -34 Q4 -118 68 -152','#eec885',2.6);dot(g,68,-152,4,'#eec885');g.restore()}
g.fillStyle='#d8ad61';g.beginPath();g.ellipse(0,15,11,94,0,0,tau);g.fill();dot(g,0,-69,13,'#f4db90');g.restore()}
function cover(s){
let c=document.createElement('canvas');c.width=768;c.height=1080;let g=c.getContext('2d'),warm=s===1,a=warm?'#2b3c37':'#fff1c7',b=warm?'#964d31':'#e8c688'
g.fillStyle=grad(g,1080,[['#235b50','#123e39','#082f31'],['#f4ecd8','#efe5ca','#dcc6a1'],['#0f3447','#142954','#101931']][s]);g.fillRect(0,0,768,1080)
if(warm){g.save();g.translate(0,301);landscape(g);g.restore();g.fillStyle=grad(g,960,['#eee3ca','#f3ead500','#f3ead500','#efdfc094']);g.fillRect(0,301,768,626)
g.fillStyle='#b73e27';g.fillRect(574,169,48,66);txt(g,'山',598,197,22,'#fff1d7');txt(g,'水',598,224,22,'#fff1d7')}
else if(s===0)butterfly(g);else cosmos(g)
for(let i=0;i<2;i++)boxline(g,52+i*8,25+i*8,694-i*16,1028-i*16,b,i?1:3)
for(let x=0;x<768;x+=3){g.fillStyle='#ffffff09';g.fillRect(x,0,1,1080)}
let spine=g.createLinearGradient(0,0,72,0);['#0a1415cc','#fff4d042','#0003','#0a14157d','#ffffff31','#0000'].forEach((c,i)=>spine.addColorStop([0,.16,.37,.48,.57,1][i],c));g.fillStyle=spine;g.fillRect(0,0,72,1080)
txt(g,['N A T U R E','P O E T R Y','G E O M E T R Y'][s],399,105,30,b)
txt(g,titles[s][0]+' '+titles[s][1],398,262,144,a)
txt(g,['微 观 世 界','诗 中 山 水','形 与 数'][s],395,978,43,a)
grain(g,112+s,13200);return tex(c)}

function drawPie(g,n,active,r=172,mark=-1){
for(let i=0;i<n;i++){g.save();let a=tau*i/n-Math.PI/2+tau/n*.5,lit=active.has(i)
g.rotate(a);g.translate(lit?11:2,lit?-5:0)
for(let j=12;j>=0;j-=3){g.beginPath();g.moveTo(1,j);g.arc(1,j,r,-Math.PI/n+.011,Math.PI/n-.011);g.closePath()
g.fillStyle=j?(lit?'#9a492e':'#366786'):lit?'#f4a343':'#9bd5d5';g.fill();g.strokeStyle='#fff8da';g.lineWidth=j?0:2;if(!j)g.stroke()}
dot(g,r*.77,0,r*.026,lit?'#fff1b5':'#427494');g.restore()}
}
function cube(g,k,angle,sz,accent=-1){
let a=k*Math.PI/2,c=Math.cos(a),s=Math.sin(a),pitch=-.55,co=Math.cos(angle),si=Math.sin(angle),cp=Math.cos(pitch),sp=Math.sin(pitch)
let faces=[],names='甲乙丙丁戊己'
function project([x,y,z]){z+=k*.5;let X=x*co-z*si,Z=x*si+z*co;return [sz*X,sz*(y*cp-Z*sp),sz*(y*sp+Z*cp)]}
for(let j=0;j<6;j++){
function f(x,y){
if(!j)return [x,y,0]
if(j===1)return [.5+(x+.5)*c,y,-(x+.5)*s]
if(j===2)return [-.5+(x-.5)*c,y,(x-.5)*s]
if(j===3)return [x,.5+(y+.5)*c,-(y+.5)*s]
if(j===4)return [x,-.5+(y-.5)*c,(y-.5)*s]
return [.5+c+(x+.5)*Math.cos(2*a),y,-s-(x+.5)*Math.sin(2*a)]}
let p=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(q=>project(f(...q)))
faces.push({p,j,pt:project(f(0,0))})}
faces.sort((a,b)=>a.pt[2]-b.pt[2])
for(let {p,j,pt} of faces){
g.beginPath();p.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.fillStyle=accent===j?'#ffc145':['#146479','#42a69c','#679ec2','#235389','#7bcbb8','#dd7949'][j];g.fill()
g.lineWidth=Math.max(1,sz/45);g.strokeStyle='#fffae5';g.stroke()
let u=p[1][0]-p[0][0],v=p[1][1]-p[0][1],w=p[3][0]-p[0][0],z=p[3][1]-p[0][1]
if(Math.abs(u*z-w*v)>.17*sz*sz){g.save();g.transform(u/sz,v/sz,w/sz,z/sz,pt[0],pt[1]);txt(g,names[j],0,sz*.135,sz*.34,'#ffffff');g.restore()}}
}
function paintText(g,txt1,y,c){txt(g,txt1,387,y,38,c,644)}
function page(g,s,i){
let n=Math.ceil(i/2),right=i%2===0,blue=s===2||(!s&&n===1),tone=blue?'#24537a':leafInk[s]
g.save();g.textAlign='center'
if(blue){for(let j=0;j<1080;j+=32){g.fillStyle='#225b8211';g.fillRect(0,j,768,1);g.fillRect(j,0,1,1080)}}
txt(g,titles[s]+'   /   0'+(n+1),61,89,30,tone,320,'left');txt(g,['自然手记','山水诗笺','几何工坊'][s]+(blue&&!s?' · 光路':' '),706,89,25,tone,304,'right')
g.fillStyle=tone;g.fillRect(62,115,646,2)
let title=lessons[s][n]
if(!s&&!right)title=asks[n];else if(s===2&&!right)title=n?'哪两个面相对？':'分得多，每份就大吗？'
txt(g,title,384,220,57,tone,645)
let tip='',sub=''
if(s===1){
if(right){g.save();g.translate(32,259);g.scale(.92,.92);landscape(g,n);g.restore();tip='轻触画卷 · 让诗境跃出书页';sub=n?'找出诗里想象的银河':'看雪落，读一首五言绝句'}
else{txt(g,poems[n][0],384,292,34,'#895e46')
for(let j=0;j<4;j++)txt(g,poems[n][j+1]+(j%2?'。':'，'),401,435+j*102,53,'#243e39',645)
g.fillStyle='#a83f28';g.fillRect(592,792,60,60);txt(g,'诗',622,837,42,'#fff3dd')
tip='跟着画面，按顺序接出诗句';sub='点插图进入 · 拖动书角翻页'}
}else if(s===2){
g.save();g.translate(n&&!right?316:384,539)
if(n)cube(g,right?1:0,right?-.68:0,right?290:143)
else drawPie(g,right?8:4,new Set(right?[0,1,2,3]:[0,1]),205)
g.restore()
tip=right?'轻触插图 · '+(n?'动手折立方体':'给扇形涂色'):(n?'展开图有 6 个正方形':'涂色部分占整块饼的一半')
sub=n?'旋转后，相对的面会改变吗？':'同样大小的饼，平均分成几份？'
}else if(!right){
if(n===2){g.save();g.beginPath();g.arc(384,532,233,0,tau);g.clip();g.drawImage(spec,135,283,498,498);g.restore();dot(g,384,532,242,tone,6);tip='从低倍开始，逐步调焦';sub='绿草履虫 · Deuterostome / CC BY-SA 3.0'}
else if(!n){g.drawImage(spec,61,230,650,627);dot(g,467,486,116,'#dd9d45',5);dot(g,467,486,125,'#705c39',1);tip='先找主脉，再找分叉';sub='把镜片移到金环上，调整物距'}
else{
g.fillStyle='#112f47';g.fillRect(53,297,662,454)
for(let i=0;i<29;i++){g.fillStyle='#508fa32e';g.fillRect(55+23*i,297,1,452)}
path(g,'M95 536H681 M250 345V689 M530 345V689','#8edcd6',4)
for(let x of [250,530]){g.beginPath();g.ellipse(x,516,18,160,0,0,tau);g.strokeStyle='#bcffff';g.stroke()}
path(g,'M103 464 L250 464 L494 656 L530 684 L673 722 M103 464 L250 536 L494 656 L530 675 L673 641','#ffd182',4)
txt(g,'物镜',250,405,34,'#fff1c7');txt(g,'目镜',530,405,34,'#fff1c7')
tip='物镜先成倒立的实像';sub='再用目镜观察这个像 · 光路示意'}}
else{
if(n===1){g.fillStyle='#153550';g.fillRect(51,270,666,550);for(let x=84;x<704;x+=28){g.fillStyle='#90e4ed33';g.fillRect(x,272,1,546)}}
else {dot(g,384,538,264,n?'#f2e7ce':'#dde6cf');dot(g,384,538,273,'#9e865488',2)}
if(n===2&&underlayMode){dot(g,384,540,202,'#a08e67',1)}
else if(renderer){
configure(n);rig.rotation.set(n===1?.8:.34,-.18,0);rig.scale.setScalar(1);rig.position.set(0,0,0)
if(n===2){ocular.visible=false;scope.position.x=0;scope.scale.setScalar(1.16)}
renderer.setSize(640,640,false);renderer.render(world,eyeLab);g.drawImage(renderer.domElement,64,224)
if(n===2)scope.scale.setScalar(1)
}else{g.drawImage(spec,132,291,503,504)}
tip=n===2&&underlayMode?'观察镜身上的各个部件':'轻触插图 · 从书页中取出'
sub=['寻找三处叶脉标记','调整镜距 · 比较视野','旋转镜身 · 进入目镜'][n]}
paintText(g,tip,915,tone);txt(g,sub,384,979,27,'#6c6351',650);grain(g,239+i,1810);g.restore()}
return {cover,page,lessons,titles,poems,meaning,landscape,drawPie,cube,txt,leafInk,dot,grain}
})()
