const onion=(()=>{
const pic=new Image(),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,6000),board=new T.Group(),base=new T.Group(),cell=new T.Group(),caster=new T.Raycaster()
const ui4=$('four'),pins=$('pinLayer'),dock=$('guide4'),photo=document.createElement('canvas')
photo.width=998;photo.height=698
const cx=photo.getContext('2d'),map=new T.CanvasTexture(photo)
map.colorSpace=T.SRGBColorSpace
let lifting=0,zoom4=0,spread4=0,spin4=.56,tilt=-.72,mode='photo',selected=-1,visited=new Set(),hits=[],quiz=0,animated=false,outline=false,drag4=null
let pageArt,emptyArt,empty=false,ready=false
const parts4=[
['细胞壁','包在细胞外面，支撑并保护细胞。相邻细胞的边界在照片中呈浅色。'],
['细胞质','图中用浅黄色表示。大液泡把细胞质挤成靠近细胞壁的一薄层。'],
['中央液泡','液泡里有细胞液。红洋葱的花青素主要储存在这里，使表皮呈紫红色。'],
['细胞核','含有遗传物质，调控细胞的生命活动。在这张实拍照片中很难辨认它。']]
const quiz4=[['哪一处储存着让洋葱显色的花青素？',2],['哪一处支撑细胞，让边界保持形状？',0],['哪一处含有遗传物质，调控细胞活动？',3]]
const edge=[[414,278],[431,264],[477,229],[501,241],[568,268],[598,313],[625,369],[604,389],[575,414],[538,402],[474,363],[426,343]]
function trace(c){c.beginPath();edge.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}
function redraw(){
if(!pic.naturalWidth)return
cx.drawImage(pic,0,0);cx.save()
if(outline){cx.fillStyle='rgba(35,8,30,.43)';trace(cx);cx.rect(0,0,998,698);cx.fill('evenodd');cx.lineWidth=6;cx.strokeStyle='#fff1a7';trace(cx);cx.stroke()}
else{
cx.beginPath();cx.arc(516,322,15,0,7);cx.fillStyle='#ffd672';cx.fill();cx.strokeStyle='#624029';cx.lineWidth=4;cx.stroke()
if(hits.length){cx.lineWidth=3;cx.setLineDash([5,7]);cx.strokeStyle='#67363f';trace(cx);cx.stroke();cx.setLineDash([])}
}
for(let [a,b] of hits){cx.fillStyle='#10584b';cx.beginPath();cx.arc(a,b,11,0,7);cx.fill();cx.strokeStyle='white';cx.lineWidth=3;cx.stroke()}
cx.restore();map.needsUpdate=true
}
let near=0,angle=-.48,lean=.18
const bulb=new T.Group(),sepia=0x4a2634
scene.add(bulb)
function stroke(g,pts,r=.55,color=sepia){
let curve=new T.CatmullRomCurve3(pts)
return part(g,new T.TubeGeometry(curve,Math.min(100,pts.length*4),r,5,false),new T.MeshBasicMaterial({color}),0,0,0)}
const profile4=[[0,-100],[24,-98],[64,-86],[95,-58],[105,-17],[96,19],[69,49],[35,73],[16,93],[11,113],[0,114]]
let arc=new T.SplineCurve(profile4.map(p=>new T.Vector2(...p))).getPoints(82)
const skin=part(bulb,new T.LatheGeometry(arc,64,Math.PI/2,Math.PI),new T.MeshToonMaterial({color:0xb65a78,side:T.DoubleSide}),0,0,0)
function penLine(points,r,c,kind){let o=stroke(bulb,points,r,c);o.userData.kind=kind}
for(let j=0;j<=42;j++){
let a=Math.PI/2+j*Math.PI/42
let path=arc.slice(3,-4).map(({x,y},k)=>{
let b=a+.022*Math.sin(k*.1+j)
return new T.Vector3((x+.55)*Math.sin(b),y,(x+.55)*Math.cos(b))})
penLine(path,j%6===0?.84:.31,j%3?0x733650:0xf8b8ab,'skin')}
for(let j=0;j<10;j++){
let r=1-.094*j
let points=[...arc,...arc.slice(1,-1).reverse().map(p=>new T.Vector2(-p.x,p.y))].map(({x,y},k)=>new T.Vector2(x*r+Math.sin(k*.23+j)*.95,(y+83)*(1-j*.071)-83))
let face=part(bulb,new T.ShapeGeometry(new T.Shape(points)),new T.MeshBasicMaterial({color:[0x9b4261,0xfce2ce,0xffefca,0xffd5ce][j===0?0:1+j%3]}),0,0,j*.72)
face.userData.kind='slice'
let path=points.map((p,k)=>new T.Vector3(p.x,p.y,j*.72+.18));path.push(path[0])
penLine(path,j?1:1.5,j?0x913658:sepia,'slice')
if(j<9)penLine(path.map((p,k)=>new T.Vector3(p.x*.976+.8*Math.sin(k*.31),p.y-1,p.z)),.28,0xb46e76,'slice')
for(let k=13;k<58;k+=2){let p=path[k];penLine([p,new T.Vector3(p.x-3.8,p.y+3.2,p.z)],.22,0x913658,'slice')}
}
for(let j=-6;j<=6;j++){
let x=j*2.5
penLine([[x,-96,0],[x*1.46,-104,1],[x*1.75+3,-112,3],[x*2+Math.sin(j)*6,-116-10*Math.cos(j*3),2]].map(p=>new T.Vector3(...p)),.67,0x653c2b,'root')}
for(let j=-3;j<=3;j++)penLine([new T.Vector3(j*3,109,0),new T.Vector3(j*4+4,116,0),new T.Vector3(j*5+3,122+Math.sin(j)*5,0)],.91,0x935636,'stem')
let drawing
function sketch(){
if(!renderer||drawing)return
let sc=new T.Scene(),camera=new T.OrthographicCamera(-145,145,145,-145,.1,1000);camera.position.z=450
let sample=bulb.clone();sample.rotation.set(.16,-.55,-.14)
sc.add(sample,new T.HemisphereLight(0xfffde8,0xd4987d,1.7))
let lamp=new T.DirectionalLight(0xfff0dc,2);lamp.position.set(-3,5,4);sc.add(lamp)
renderer.setSize(750,750,false);renderer.render(sc,camera)
drawing=document.createElement('canvas');drawing.width=drawing.height=750;drawing.getContext('2d').drawImage(modelCanvas,0,0)}
function describe(kind=''){
mode='bulb'
let msg={root:['根','这些细根从短缩茎的下部长出，吸收水和无机盐。'],skin:['外皮','外层干燥的鳞片叶包裹着内部，起保护作用。'],stem:['颈部','这里是叶基部收拢的地方。'],slice:['鳞片叶','层层包裹的肉质鳞片叶储存养分。再点一下切面，观察它的表皮。']}[kind]||['转一转这半颗洋葱','拖动旋转，点外皮、根须或切面，看看它们的作用。']
instructions(...msg,[['转回正面',()=>{let a=angle,b=lean;move(460,t=>{angle=a+t*Math.atan2(Math.sin(-.36-a),Math.cos(-.36-a));lean=mix(b,.14,t)})}],['靠近观察表皮',approach,'primary']])
$('phase4').textContent='04　洋葱剖面';$('tag4').textContent='手绘模型  ·  拖动旋转'
}
let inspected=false
function approach(){
let a=angle,b=lean
sound(.26);move(1240,t=>{near=t;angle=a+Math.atan2(Math.sin(-a),Math.cos(-a))*smooth(clamp(t*1.6));lean=b*(1-t)},()=>{mode='photo';askPhoto()})}
function positionBulb(t,x,y,w,h,width,available,ax,ay,landing){
let s=mix((ax-w/2)*.0047,Math.min(width/258,available/284,2.5),t)
let jump=Math.sin(Math.PI*t)
let rest=mix(ay,y+12,t)
bulb.visible=near<.79
bulb.position.set(x-w/2,h/2-rest+jump*available*.26,0)
bulb.scale.setScalar(s*(1+2.45*near*near))
bulb.rotation.set(lean+.44*(1-t),angle-jump*.92,-jump*.16)
if(near<.8){
let opacity=clamp(t*9)*(1-smooth(clamp((near-.48)/.31)))
bulb.children.forEach(o=>{o.material.transparent=opacity<1;o.material.opacity=opacity})
flat.position.set(x-w/2,h/2-mix(ay,landing,t),-600);flat.scale.set(315*s,93*s,1);shadow.material.opacity=t*(1-jump*.85)*.74
}
}

function page(p,i){
const right=i===6
p.fillStyle='#165b54';p.font='bold 28px sans-serif';p.fillText('微 观 世 界     /     04',64,96);p.fillRect(65,123,638,4)
p.font='bold 49px sans-serif';p.fillText(right?'观察洋葱表皮细胞':'紫红色藏在哪里？',64,220)
p.save()
p.lineCap='round'
for(let i=0;i<24;i++){p.strokeStyle='#85674716';p.lineWidth=1;p.beginPath();p.moveTo(55,260+i*24);p.lineTo(719,261+i*24);p.stroke()}
p.strokeStyle='#61483b';p.lineWidth=3
if(right){
sketch()
if(!empty&&drawing)p.drawImage(drawing,102,232,573,573)
if(!empty){p.font='28px KaiTi,serif';p.fillStyle='#80344e';p.fillText('鳞片叶',555,326);p.fillText('根须',106,762)
for(let [a,b,c,d] of [[574,337,476,430],[170,748,352,724]]){p.beginPath();p.moveTo(a,b);p.quadraticCurveTo(a-18,d,c,d);p.stroke();p.beginPath();p.arc(c,d,5,0,7);p.fill()}}
}else if(pic.naturalWidth){
p.translate(384,532);p.rotate(-.045);p.fillStyle='#fffdf3';p.fillRect(-329,-242,658,484);p.drawImage(pic,-314,-219,628,439);p.strokeRect(-316,-222,632,445)
p.fillStyle='#e2c283a6';p.fillRect(-87,-260,174,50);p.fillRect(-87,206,174,50)}
p.restore()
p.fillStyle='#184839';p.font='bold 33px serif';p.fillText(right?'轻触洋葱，观察它的切面':'表皮上的浅色线围出了什么？',65,878)
p.font='24px serif';p.fillText(right?'拖动旋转  ·  点击部位  ·  放大观察':'实拍 100×   /   Adrian J. Hunter · CC BY-SA 3.0',65,945)
}
pic.onload=()=>{
redraw()
requestAnimationFrame(()=>{
if(gl){gl.deleteTexture(textures[5]);gl.deleteTexture(textures[6])}textures[5]=texturePage(5);textures[6]=texturePage(6);dirty=true;ready=true
if(location.hash==='#lesson4'&&!opened&&!opening){opened=true;spread=3;zoom=1;off=0;ui();render()}
})
}
pic.src='data:image/jpeg;base64,@@base64:images/onion-cells.jpg@@'
scene.add(board,base,new T.HemisphereLight(0xfff7e6,0xd9afb3,1.76));base.add(cell)
let key=new T.DirectionalLight(0xfff7e1,2.15);key.position.set(-4,5,7);scene.add(key)
const photoFace=part(board,new T.PlaneGeometry(998,698),new T.MeshBasicMaterial({map}),0,0,1)
block(board,0,0,-10,1030,730,20,0x163c38)
block(board,0,0,-15,1040,740,9,brass)
for(let x of [-506,506])for(let y of [-356,356])part(board,new T.SphereGeometry(5,12,12),brass,x,y,1)
const layers=[],markers=[],dots=[],flat=new T.Group()
scene.add(flat)
const shadow=part(flat,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:contactTex[2],transparent:true,opacity:.65,depthWrite:false}),0,0,0)
const coords=edge.map(([x,y])=>new T.Vector2(x-516,322-y))
function contour(k,offset=0){
let points=coords.map(p=>new T.Vector2(p.x*k+offset,p.y*k-offset*.52))
let curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(p.x,p.y,0)),true,'catmullrom',.27)
return curve.getPoints(88).map(p=>new T.Vector2(p.x,p.y))}
function shape(k,inner,depth,col,z,idx,bv=2,off=0){
let path=new T.Shape(contour(k,off))
if(inner)path.holes.push(new T.Path(contour(inner).reverse()))
let geo=new T.ExtrudeGeometry(path,{depth,bevelEnabled:true,bevelSize:bv,bevelThickness:bv,bevelSegments:5,steps:1})
let obj=part(cell,geo,new T.MeshStandardMaterial({color:col,roughness:.37,metalness:.035}),0,0,z)
obj.userData={idx,z,x:obj.position.x}
for(let side of [k,inner].filter(Boolean)){
let pts=contour(side,off).map((p,i)=>new T.Vector3(p.x+.52*Math.sin(i*.85),p.y+.49*Math.sin(i*.73),depth+bv+.15))
stroke(obj,pts,.83,0x522f33)
stroke(obj,pts.map((p,i)=>new T.Vector3(p.x*.987,p.y*.985,p.z+.06)),.23,0x633f38)
if(side===k){
stroke(obj,pts.map(p=>new T.Vector3(p.x,p.y,-bv)),.7,0x553332)
for(let i=0;i<88;i+=2){let a=pts[i],b=pts[i+1];stroke(obj,[new T.Vector3(a.x*1.02,a.y*1.02,1),new T.Vector3(b.x*1.02,b.y*1.02,depth*.58)],.24,0x87523c)}
}}
layers.push(obj);return obj}
shape(1,.91,49,0xdaa265,-35,0,1.9)
shape(1.006,.906,3,0xffe1a5,13,0,1.5)
shape(.896,.871,43,0x65a78c,-30,1,.75)
shape(.866,0,33,0xffc791,-30,1,2)
shape(.647,0,40,0xc43b68,-28,2,5.3,9)
shape(.618,0,4,0xe96a8e,12,2,3,9)
function bead(x,y,z,r,color,idx){
const o=part(cell,new T.SphereGeometry(r,30,18),new T.MeshStandardMaterial({color,roughness:.28}),x,y,z)
o.userData={idx,z,x:o.position.x};layers.push(o);return o}
bead(-66,11,11,17,0x466588,3).scale.set(1.05,.91,1)
bead(-67,12,26,5,0x25374d,3)
for(let j=0;j<52;j++){
let a=contour(.74+.066*Math.sin(14*j))[j*17%88]
if(Math.hypot(a.x+66,a.y-11)>23)bead(a.x,a.y,5,.8+(j%4)*.35,j%2?0xcd7748:0xffefb5,1)
}
for(let j=0;j<40;j++){
let a=contour(.28+.19*Math.sin(j*3))[j*13%88]
bead(a.x+9,a.y-5,19,.46+(j%3)*.24,j%3?0xcf4a7e:0xffafa7,2)
}
for(let [j,v] of [[-10,-57,18],[-51,46,7],[24,-21,21],[-66,11,31]].entries()){
let dot=document.createElement('button');dot.textContent=j+1;dot.className='pin';dot.setAttribute('aria-label','结构 '+(j+1));dot.onclick=()=>choose(j);pins.append(dot);dots.push(dot);markers.push(new T.Vector3(...v))}
const distances=[0,52,126,62]
const leaders=markers.map(()=>{let el=document.createElement('div');el.className='arm4';pins.prepend(el);return el})
function labelPositions(){
let cache=[],r=innerWidth<=580||innerHeight<=535?13:16
markers.forEach((v,i)=>{
let p=v.clone();p.z+=distances[i]*spread4;if(i===2)p.x+=25*spread4
cell.localToWorld(p)
let x=innerWidth/2+p.x,y=innerHeight/2-p.y
let angle=Math.atan2(base.position.y-p.y,p.x-base.position.x)
if(i===1&&Math.abs(spin4-.56)<.18)angle=-2.24
if(i===3&&Math.abs(spin4-.56)<.18)angle=2.6
let len=r*2.4,dx=0,dy=0
for(let test=0;test<40;test++){
let a=angle+Math.ceil(test/2)*.26*(test%2?-1:1)
dx=len*Math.cos(a);dy=len*Math.sin(a)
if(x+dx<r+4||x+dx>innerWidth-r-4||y+dy<r+50||y+dy>innerHeight-r-10)continue
if(cache.every(([a,b])=>Math.hypot(a-x-dx,b-y-dy)>r*2+7))break
}
cache.push([x+dx,y+dy])
Object.assign(leaders[i].style,{left:x+'px',top:y+'px',transform:'rotate('+Math.atan2(dy,dx)+'rad)',width:len+'px'})
Object.assign(dots[i].style,{left:(x+dx)+'px',top:(y+dy)+'px'})
dots[i].className='pin'+(selected===i?' chosen':visited.has(i)&&mode!=='quiz'?' seen':'')
})
}
function draw(){
if(panel.hidden||labId!==3)return
let w=innerWidth,h=innerHeight,t=lifting,q=zoom4,wide=w>=620&&h<=535
let d=Math.min(1.7,devicePixelRatio)
if(modelCanvas.width!==Math.floor(w*d)||modelCanvas.height!==Math.floor(h*d))renderer.setSize(w*d,h*d,false)
Object.assign(cam,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});cam.position.z=3000;cam.updateProjectionMatrix();cam.updateMatrixWorld()
let [ax,ay]=hotspot(),bottom=wide?h-10:dock.getBoundingClientRect().top-13,upper=wide?52:78
let available= Math.max(120,bottom-upper-32),width=wide?w*.61:w*.92
let midX=wide?w*.323:w/2,midY=(bottom+upper-25)*.5
let f=Math.min(width/1040,available/760,.94)
let target=Math.min(width/(287+18*spread4),available/(300+spread4*75),3.25)
let u=mix((ax-w/2)*1.57/998,f,t)
let x=mix(ax,midX,t),y=mix(ay,midY,t)-Math.sin(t*Math.PI)*Math.min(82,available*.23)
let scale=mix(1,w<h?1.9:1.32,t)
let landing=midY+12+106*Math.min(width/258,available/284,2.5)
let shift=landing-h/2-(ay-h/2)*scale
C.style.transform='translate('+((midX-w/2-(ax-w/2)*scale)*t)+'px,'+mix(shift,h*.12,near)*t+'px) scale('+scale+')'
$('tag4').hidden=mode==='bulb'
room.style.scale=1+.085*t
C.style.filter=room.style.filter=t?'blur('+(t*near*(2.7+q*2.4))+'px) brightness('+(1-.13*t*near-.07*q)+')':''
board.visible=q<1&&near>.48;board.position.set(x-w/2,h/2-y-56*q,510)
board.rotation.set(.76*(1-near)-.38*q,.14*Math.sin(Math.PI*t),-.06*Math.sin(Math.PI*t))
board.scale.setScalar(u*(1-.22*q)*(.25+.75*near))
board.children.forEach(o=>{o.material.transparent=true;o.material.opacity=smooth(clamp((near-.48)/.35))*(1-smooth(clamp((q-.12)/.78)))})
flat.position.set(x-w/2,h/2-y-mix(275*u,Math.min(target*75,available*.32),q),-600)
flat.scale.set(mix(1320*u,340*target,q),mix(500*u,130*target,q),1)
shadow.material.opacity=t*.55
base.visible=q>0
base.position.set(x-w/2+17*u*(1-q),h/2-y+27*u*(1-q)-46*target*spread4+Math.sin(q*Math.PI)*30,100+q*300)
base.scale.setScalar(mix(u,target,q))
base.rotation.x=tilt*q;cell.rotation.z=spin4*q
for(let o of layers){let {idx,z,x}=o.userData;o.position.z=z+distances[idx]*spread4;o.position.x=x+(idx===2?25:0)*spread4;o.material.emissive.set(idx===selected?0x532408:0)}
positionBulb(t,x,y,w,h,width,available,ax,ay,landing);scene.updateMatrixWorld(true)
pins.hidden=animated||q<1
if(!pins.hidden)labelPositions()
$('tag4').style.left=midX+'px';$('tag4').style.top=Math.min(bottom-28,midY+(q?Math.min(available*.47,155*target):375*u)+8)+'px'
ui4.style.opacity=clamp((t-.64)/.36)*(mode==='bulb'?1-near:1);ui4.inert=animated
renderer.render(scene,cam)
}
function move(ms,set,finish){
if(animated)return
animated=true;let start=performance.now()
function frame(now){let t=clamp((now-start)/ms);set(smooth(t));if(t>=1){animated=false;finish?.()}draw();if(t<1)requestAnimationFrame(frame)}
requestAnimationFrame(frame)}
function instructions(title,subtitle,actions){
$('title4').textContent=title;$('explain4').textContent=subtitle
$('acts4').replaceChildren()
$('back4').textContent=mode==='bulb'?'‹ 放回书页':mode==='photo'?'‹ 退回洋葱':'‹ 回到实拍';actions.forEach(([txt,fn,style])=>{let b=document.createElement('button');b.textContent=txt;b.className=style||'';b.onclick=()=>{if(!animated)fn()};$('acts4').append(b)})
$('phase4').textContent=mode==='photo'?'04　寻找边界':mode==='quiz'?'04　辨认结构':mode==='end'?'04　观察完成':'04　细胞剖面'
$('tag4').textContent=mode==='photo'?'红洋葱表皮  ·  100× 实拍':'三维示意  ·  拖动旋转'
draw()}
function askPhoto(msg){
let title=outline?'找到了一个完整的细胞':hits.length?'再找一处边界　1 / 2':'找出金点所在的细胞'
let description=msg||(outline?'浅色的边界把相邻的细胞分隔开。接下来看看它的内部。':hits.length?'在同一细胞的另一侧，轻触虚线经过的浅色边界。':'沿着金点周围的浅色细线，点出两处相隔较远的边界。')
instructions(title,description,outline?[['重新找',resetPhoto],['展开立体细胞',unfold,'primary']]:[[hits.length?'重新找':'提示边界',()=>{if(hits.length){resetPhoto();return}hits.push(edge[0]);redraw();askPhoto('绿色圆点标出了第一处，请在另一侧的虚线上点一下。')} ]])}
function resetPhoto(){hits=[];outline=false;redraw();askPhoto()}
function mark(p){
if(outline){unfold();return}
let near=Infinity,best
edge.forEach(([a,b],j)=>{
let [x,y]=edge[(j+1)%edge.length],dx=x-a,dy=y-b
let t=clamp(((p.x-a)*dx+(p.y-b)*dy)/(dx*dx+dy*dy))
let m=a+t*dx,n=b+t*dy,d=Math.hypot(p.x-m,p.y-n)
if(d<near){near=d;best=[m,n]}})
if(near>Math.min(43,Math.max(19,15/board.scale.x))){askPhoto('找金点周围最近的一圈浅色线，试试点在线上。');return}
if(hits.length&&Math.hypot(best[0]-hits[0][0],best[1]-hits[0][1])<114){askPhoto('两点太近了，试着换到金点的另一边。');return}
hits.push(best);outline=hits.length===2;redraw();sound(.1,true);askPhoto()}
function unfold(){
mode='model';selected=-1;spin4=.56;tilt=-.72;spread4=0
modelNote();sound(.33);move(1080,t=>zoom4=t)}
function toggleLayers(){
let a=spread4;move(670,t=>{spread4=mix(a,1-a,t)},()=>modelNote())}
function modelNote(){
let text=selected<0?['观察四个结构','点击编号或模型查看功能。试试分层，看看液泡占了多大空间。']:parts4[selected]
let actions=[['实拍对照',photoAgain],[spread4?'合拢':'分层',toggleLayers]]
if(visited.size===4)actions.push(['开始挑战',startQuiz,'primary'])
else actions.push(['下一个 '+visited.size+'/4',()=>choose([0,1,2,3].find(j=>!visited.has(j))),'primary'])
instructions(text[0],text[1],actions)}
function photoAgain(){
let a=spread4;mode='photo';selected=-1
move(870,t=>{zoom4=1-t;spread4=a*(1-t)},()=>askPhoto())}
function startQuiz(){quiz=0;selected=-1;mode='quiz';query()}
function query(help='点选图中对应的结构。'){
instructions((quiz+1)+' / 3　'+quiz4[quiz][0],help,[['回到学习',()=>{mode='model';selected=-1;modelNote()}]])}
function choose(j){
if(animated||zoom4!==1)return
selected=j
if(mode==='quiz'){
if(j!==quiz4[quiz][1]){query('这里是'+parts4[j][0]+'。再想想它的功能。');return}
sound(.12,true);quiz++;selected=-1
if(quiz<3){query('答对了！继续找下一个结构。');return}
mode='end';done[3]=true;try{localStorage.microBook=JSON.stringify(done)}catch{}
instructions('✓ 第四课完成　3 / 3','红洋葱的紫红色主要来自液泡中的花青素。细胞壁支撑细胞，细胞核调控生命活动。',[['再观察',()=>{mode='model';modelNote()}],['回到实拍',exit,'primary']]);return
}
mode='model';visited.add(j);modelNote()}
function enter(){
if(!ready)return
labId=3;panel.hidden=false;panel.classList.add('onion');panel.style.opacity=1;modelCanvas.style.cursor='pointer'
near=0;angle=-.48;lean=.18;inspected=false;mode='bulb';visited.clear();hits=[];selected=-1;outline=false;lifting=zoom4=spread4=0;progress=0;redraw()
pageArt=textures[6];if(!emptyArt){empty=true;emptyArt=texturePage(6);empty=false}
textures[6]=emptyArt;render();describe();sound(.32)
move(990,t=>lifting=t,()=>progress=1)}
function exit(){
if(animated)return
if(mode==='photo'){move(860,t=>{near=1-t;angle=-.48*t;lean=.18*t},()=>{inspected=false;describe()});return}
if(zoom4){photoAgain();return}
drag4=null;let q=zoom4,a=spread4;progress=0;selected=-1;sound(.32)
move(q?1300:820,t=>{let k=q ? .42 : 0;zoom4=q?1-smooth(clamp(t/k)):0;spread4=a*zoom4;lifting=1-smooth(clamp((t-k)/(1-k)))},()=>{
panel.hidden=true;panel.classList.remove('onion');panel.style.opacity='';modelCanvas.style.cursor=''
C.style.transform=C.style.filter=room.style.filter=room.style.scale=''
textures[6]=pageArt;labId=0;ui();render()
if(bookPending)bookPhoto.onload()})}
$('back4').onclick=exit;$('credit4').onclick=()=>$('license4').showModal();$('close4').onclick=()=>$('license4').close()
if(renderer){
modelCanvas.addEventListener('pointerdown',e=>{if(panel.hidden||labId!==3||animated||!e.isPrimary)return;drag4=[e.clientX,e.clientY,mode==="bulb"?angle:spin4,mode==="bulb"?lean:tilt];modelCanvas.setPointerCapture(e.pointerId)})
modelCanvas.addEventListener('pointermove',e=>{if(!drag4||animated)return;if(mode==='bulb'){angle=drag4[2]+(e.clientX-drag4[0])*.013;lean=limit(drag4[3]+(e.clientY-drag4[1])*.009,1.28);draw();return}if(!zoom4)return;let [x,y,z,r]=drag4;spin4=z+(e.clientX-x)*.012;tilt=Math.max(-1.13,Math.min(-.09,r+(e.clientY-y)*.007));draw()})
modelCanvas.addEventListener('pointerup',e=>{
if(!drag4||animated)return
let [x,y]=drag4;drag4=null;if(Math.hypot(x-e.clientX,y-e.clientY)>8)return
caster.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam)
if(mode==='bulb'){let hit=caster.intersectObject(bulb,true)[0];if(hit){let kind=hit.object.userData.kind||'skin';if(kind==='slice'&&inspected)approach();else{inspected=kind==='slice';describe(kind)}}return}
if(!zoom4){let h=caster.intersectObject(photoFace)[0];if(h)mark({x:h.uv.x*998,y:(1-h.uv.y)*698})}
else{let h=caster.intersectObjects(layers)[0];if(h)choose(h.object.userData.idx)}
})
modelCanvas.addEventListener('lostpointercapture',()=>drag4=null)}
return {enter,draw,exit,page}
})()

