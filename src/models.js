const world=new T.Scene(),eyeLab=new T.OrthographicCamera(-4,4,4,-4,.1,100),rig=new T.Group(),models=[],lenses=[]
let renderer
try{renderer=new T.WebGLRenderer({alpha:true,antialias:true});panel.prepend(renderer.domElement)}catch{}
world.add(rig,new T.HemisphereLight(0xfff8e8,0x829aaa,2))
const sun=new T.DirectionalLight(0xfff1ce,3);sun.position.set(-4,6,7);world.add(sun);eyeLab.position.z=20
const brass=0xe5a54e,ink=0x103b40,ivory=0xeee3cc
function part(g,geo,c,x,y,z,r=0){let o=new T.Mesh(geo,typeof c==='number'?new T.MeshStandardMaterial({color:c,metalness:.34,roughness:.34}):c);o.position.set(x,y,z);o.rotation.z=r;g.add(o);return o}
function rod(g,c,x,y,z,r,h,a=0){return part(g,new T.CylinderGeometry(r,r,h,48),c,x,y,z,a)}
function sheet(n){let c=document.createElement('canvas');c.width=c.height=n;let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return [c,c.getContext('2d'),t]}
const [spec,pen,paper]=sheet(1536),[field,brush,glass]=sheet(640)
function specimen(){
let p=pen;p.fillStyle=labId===2?'#f9dfb1':'#efe4bc';p.fillRect(0,0,1536,1536)
if(labId===2){
if(bookPhoto.naturalWidth)p.drawImage(bookPhoto,120,0,480,480,0,0,1536,1536)
}else{
p.save();p.translate(768,768);p.rotate(-.48);p.beginPath();p.moveTo(-755,0);p.bezierCurveTo(-350,-795,450,-600,755,0);p.bezierCurveTo(280,670,-475,685,-755,0);p.clip();let gr=p.createLinearGradient(0,-480,0,490);gr.addColorStop(0,variant?'#e69031':'#98b548');gr.addColorStop(1,variant?'#9a3223':'#16614b');p.fillStyle=gr;p.fillRect(-770,-600,1540,1200)
function vein(x,y,a,h,w,n){p.beginPath();p.moveTo(x,y);p.lineTo(x+h*Math.cos(a),y+h*Math.sin(a));p.lineWidth=w;p.strokeStyle='#fff39aaf';p.stroke();if(n)for(let k=1;k<9;k++)vein(x+h*k/9*Math.cos(a),y+h*k/9*Math.sin(a),a+(k%2?1:-1)*.69,h*.26,w*.35,n-1)}
for(let i=-720;i<700;i+=87)for(let d of [-1,1])vein(i,0,d*(1-i/2050),570,5,3);vein(-770,0,0,1540,17,0);p.restore()
}if(labId<2)drawSample(p,labId,variant);paper.needsUpdate=true}
specimen();brush.drawImage(spec,600,600,336,336,0,0,640,640);glass.needsUpdate=true
const card=part(rig,new T.PlaneGeometry(5.8,5.8),new T.MeshBasicMaterial({map:paper}),0,0,-.1)
function ring(g,z,handle,view){
let h=new T.Group();g.add(h);h.position.z=z
for(let [r,w,c] of [[1.29,.135,ink],[1.39,.05,brass],[1.18,.045,brass]])part(h,new T.TorusGeometry(r,w,16,96),c,0,0,0)
if(handle){for(let [d,r,l,c] of [[2.22,.155,1.85,brass],[2.48,.21,1.39,ink],[3.14,.22,.11,brass],[1.84,.22,.09,brass]])rod(h,c,d*.707,-d*.707,0,r,l,.785)}
part(h,new T.CircleGeometry(1.18,96),view?new T.MeshBasicMaterial({map:glass}):new T.MeshPhongMaterial({transparent:true,opacity:.3,color:0x93dcff}),0,0,0)
part(h,new T.TorusGeometry(1.04,.021,8,32,.85),0xfffcea,0,0,.04,1.7);return h}
for(let i=0;i<3;i++){let g=new T.Group();models.push(g);rig.add(g);if(i<2){lenses.push(ring(g,.6,true,true));if(i)ring(g,0,false,false)}}
let scope=models[2]
const stage=new T.Group(),tube=new T.Group(),nose=new T.Group()
scope.add(stage,tube);tube.add(nose)
const block=(g,x,y,z,a,b,c,col)=>part(g,new T.BoxGeometry(a,b,c),col,x,y,z)
rod(scope,ink,0,-2,0,1.48,.34);rod(scope,brass,0,-1.83,0,1.35,.08)
part(scope,new T.TorusGeometry(1.48,.28,20,64,3.3),ivory,0,-.35,-.25,1.5)
block(stage,.48,-.7,0,2.5,.16,1.7,ink)
const slide=block(stage,.57,-.58,0,1.45,.05,.72,0x81b4ad)
for(let z of [-.53,.53])block(stage,.2,-.59,z,1.2,.05,.09,brass)
for(let [y,r,h,c] of [[-1.72,.55,.2,ink],[-1.56,.45,.12,ivory],[-1.05,.32,.25,ink],[-.93,.39,.06,brass]])rod(y<-1.3?scope:stage,c,.52,y,0,r,h)
const glow=rod(scope,0xffefa9,.52,-1.48,0,.38,.05)
glow.material.emissive.set(0xffc964)
const lever=block(stage,.58,-.95,.39,.075,.09,.48,brass)
for(let [y,r,h,c] of [[1.42,.39,1.54,ivory],[2.27,.29,.47,ink],[2.56,.36,.13,brass],[2.69,.41,.12,ink],[.73,.44,.14,ink],[2.08,.41,.06,brass],[1.1,.4,.08,brass]])rod(tube,c,.52,y,0,r,h)
nose.position.set(.52,.54,-.40);nose.rotation.x=-.28
rod(nose,ink,0,0,0,.57,.21);rod(nose,brass,0,-.09,0,.58,.052)
for(let j=0;j<3;j++){
const socket=new T.Group();nose.add(socket);socket.rotation.y=2*Math.PI*j/3;socket.rotation.x=.28
let h=[.36,.53,.72][j]
rod(socket,ivory,0,-.12-h/2,.40,.15,h)
rod(socket,[0xdd4739,0xf4bd33,0x388fea][j],0,-h-.016,.40,.157,.078)
rod(socket,ink,0,-h-.17,.40,.1,.1)
}
const wheels=[]
for(let j=0;j<2;j++){
let wheel=new T.Group();wheels.push(wheel);scope.add(wheel);wheel.position.set(-1.06,.43,j?.68:.38)
let r=j?.23:.42
rod(wheel,j?brass:ink,0,0,0,r,j?.25:.35).rotation.x=1.57
for(let a=0;a<36;a++){let b=a*Math.PI/18;block(wheel,r*Math.sin(b),r*Math.cos(b),0,.021,.026,j?.22:.31,j?0xc69343:0x497070).rotation.z=-b}
block(wheel,0,r*.79,j?.13:.18,.028,.1,.022,ivory)
}
// 光学镜面、刻线与物镜色环
const rim=rod(tube,ink,.52,2.775,0,.398,.065)
const frontGlass=rod(tube,new T.MeshPhongMaterial({color:0x163c46,specular:0xbee7eb,shininess:62}),.52,2.814,0,.305,.014)
function band(g,x,y,z,r,b,color){
let ring=part(g,new T.TorusGeometry(r,b,10,64),color,x,y,z);ring.rotation.x=Math.PI/2;return ring}
band(tube,.52,2.817,0,.32,.013,brass)
band(tube,.52,2.815,0,.387,.016,ink)
band(tube,.52,2.198,0,.293,.012,brass)
for(let j=0;j<54;j++){
let a=j*Math.PI/27
block(tube,.52+.291*Math.sin(a),2.36,.291*Math.cos(a),.012,.17,.014,0x315653).rotation.y=a}
const [logoCtx,labelPen,labelMap]=sheet(512)
labelPen.fillStyle='#123f3d';labelPen.textAlign='center';labelPen.font='bold 80px serif';labelPen.fillText('10×',256,310)
part(tube,new T.CylinderGeometry(.394,.394,.79,64,1,true,-1.26,2.52),new T.MeshBasicMaterial({map:labelMap,transparent:true}),.52,1.61,0)
for(let j=0;j<3;j++){
let g=nose.children[j+2],height=[.36,.53,.72][j]
band(g,0,-.16,.40,.148,.017,brass);band(g,0,-height-.117,.4,.123,.012,ink)}
block(stage,.4,-.65,.847,1.76,.035,.014,brass)
for(let j=0;j<=32;j++)block(stage,-.44+j*.052,-.68,.86,.008,j%4?.04:.08,.02,ivory)
band(scope,0,-1.786,0,1.26,.028,ink)
band(scope,0,-2.11,0,1.478,.02,brass)
const specimenDot=rod(stage,0x608446,.58,-.55,0,.16,.01)
const contactTex=sheet(256),shadePen=contactTex[1],rad=shadePen.createRadialGradient(128,128,5,128,128,127)
rad.addColorStop(0,'rgba(42,21,2,.78)');rad.addColorStop(.58,'rgba(46,24,5,.5)');rad.addColorStop(.83,'rgba(46,24,5,.14)');rad.addColorStop(1,'rgba(46,24,5,0)')
shadePen.fillStyle=rad;shadePen.fillRect(0,0,256,256)
const contact=part(world,new T.PlaneGeometry(4.45,4.45),new T.MeshBasicMaterial({map:contactTex[2],transparent:true,depthWrite:false}),.08,-2.165,.04)
contact.rotation.x=-Math.PI/2;contact.visible=false
const shadowFloor=part(world,new T.PlaneGeometry(9,8),new T.ShadowMaterial({opacity:.21,depthWrite:false}),0,-2.17,0)
shadowFloor.rotation.x=-Math.PI/2;shadowFloor.visible=false;shadowFloor.receiveShadow=true
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00035;sun.shadow.normalBias=.016
scope.traverse(o=>{if(o.isMesh)o.castShadow=true})
if(renderer)renderer.shadowMap.type=T.PCFSoftShadowMap

const ocular=ring(rig,3,false,true);ocular.position.x=1.39
function configure(i){
models.forEach((m,k)=>m.visible=k===i);card.visible=i!==2;ocular.visible=i===2;scope.position.x=-1.39;scope.rotation.set(.27,-.49,0)
}
