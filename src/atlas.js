const atlas=(()=>{
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,4000),root=new T.Group()
scene.add(root,new T.HemisphereLight(0xfffae4,0xb0cbd1,1.82))
let light=new T.DirectionalLight(0xfff5cc,2.2);light.position.set(-3,6,5);scene.add(light)
const objects=Array.from({length:4},()=>new T.Group())
root.add(...objects)
const titles=['保卫细胞','红细胞','绿草履虫','眼虫'],lessons=['观察更多的生物细胞','观察水中微小的生物']
const latin=['Guard cells','Red blood cell','Paramecium bursaria','Euglena']
const accents=['#406645','#963f35','#136269','#29624d']
const notes=['两侧的保卫细胞吸水膨胀时，气孔通常张开。二氧化碳可以进入，水蒸气也更容易散失。','人的成熟红细胞像一张两面凹进去的圆饼。形状让它拥有较大的相对表面积，便于交换气体。','它像一只小鞋。周围的短纤毛协调摆动，推动身体前进。体内的绿点是共生藻。','眼虫靠前端的鞭毛游动，身体也能伸缩变形。红色眼点参与感光，帮助它感知光的方向。']
const captions=['小白菜叶片的电镜照片。中间的缝隙就是气孔，两旁各有一个保卫细胞。','着色电镜照片。左边是红细胞，中间是血小板，右边是白细胞。注意红细胞中间的凹陷。','仔细看身体里的绿色小点。它们是共生藻，边缘细小的纤毛在原片中不易看清。','试试慢放，观察眼虫从圆润到细长的变化。鞭毛在原片中不易看清。']
const questions=[['如果叶片要减少水分散失，哪种细胞能调节气孔？','哪一种细胞能把氧从肺运到全身？'],['哪一种生物靠许多短纤毛协调摆动？','哪一种生物能借助鞭毛游动？']]
let empty=false,index=0,which=0,open=.68,pitch=0,yaw=0,roll=0,step=0,moving=false,playing=true,active=false,show=false,dragging=null,clock=0,quiz=-1,home,last=0,raf
const reel=$('reel'),media=$('media'),ctrl=$('ctrl'),swap=$('swap'),actions=$('actions'),paperImages=[],labels=$('tracer')
const tau=Math.PI*2,seq=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n)),lerp=mix
const wash=document.createElement('canvas'),ink=document.createElement('canvas'),pad=wash.getContext('2d'),pen=ink.getContext('2d')
wash.id='wash';ink.id='ink'
function line(g,pts,r=.55,c=0x314137,alpha=1){
return part(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),Math.max(10,pts.length),r,5,false),new T.MeshBasicMaterial({color:c,transparent:alpha<1,opacity:alpha}),0,0,0)}
function enamel(low,high,power){
return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{low:{value:new T.Color(low)},high:{value:new T.Color(high)},power:{value:power}},
vertexShader:`varying vec3 n,at;
void main(){n=normalize(normalMatrix*normal);at=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`uniform vec3 low,high;uniform float power;varying vec3 n,at;
float grain(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
void main(){
vec3 N=normalize(n);if(N.z<0.)N=-N;
vec3 L=normalize(vec3(-.48,.67,.63));
float diff=dot(N,L)*.5+.5;
float light=smoothstep(.13,1.15,diff);
float rim=pow(1.-N.z,2.);
float spec=pow(max(0.,dot(N,normalize(L+vec3(0.,0.,1.)))),25.);
float paper=grain(floor(at*2.6))-.5;
float wash=.03*sin(at.x*.24+sin(at.y*.13))+.018*sin(at.y*.56+at.x*.2);
vec3 c=mix(low,high,clamp(light+paper*.13+wash,0.,1.));
c+=vec3(1.,.92,.64)*(power*spec+.33*rim);
c=mix(c,low*.32,.85*(1.-smoothstep(.02,.2,N.z)));
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`})}
function surface(g,fn,mat,n=70,m=64){
let geo=new T.BufferGeometry(),coords=[],idx=[]
for(let i=0;i<=n;i++)for(let j=0;j<m;j++){
coords.push(...fn(i/n,j/m*tau));let k=i*m+j,b=i*m+(j+1)%m
if(i<n)idx.push(k,b,k+m,b,b+m,k+m)}
geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setIndex(idx);geo.computeVertexNormals()
return part(g,geo,mat,0,0,0)}
const beads=new T.SphereGeometry(1,16,12)
function oval(g,x,y,z,a,b,c,col){
let obj=part(g,beads,col,x,y,z);obj.scale.set(a,b,c);return obj}
let guards=[],prevOpen=-1
for(let side of [-1,1]){
let g=new T.Group();objects[0].add(g);guards.push(g)
function guard(t,a){let k=Math.sin(Math.PI*t),r=23*Math.sqrt(k)
return [side*(r+25*k+r*Math.cos(a)),(t-.5)*170,r*.9*Math.sin(a)]}
surface(g,guard,enamel(0x244b36,0xc7df72,.26))
for(let j=0;j<12;j++)line(g,seq(65,t=>guard(t,j*tau/12).map(v=>v*1.009)),j%6?.22:.8,j%6?0xe4ec9c:0x294f38,j%6?.48:.9)
for(let j=0;j<22;j++){
let a=.64+(j%3)*.87,[x,y,z]=guard(.115+j*.036,a)
let o=oval(g,x,y,z,3.1,5.4,1.7,0x4e863c);o.rotation.z=.42*Math.sin(j)
let h=oval(g,x-.6,y+1,z+1.12,1.25,2.55,1,0x9fce57);h.rotation.z=o.rotation.z
}
}
function aperture(){
if(prevOpen===open)return
prevOpen=open
guards.forEach((g,j)=>g.children.forEach(o=>{
let shift=y=>(j?1:-1)*25*(open-1)*Math.max(0,Math.cos(Math.min(85,Math.abs(y))*Math.PI/170))
if(o.geometry===beads){o.userData.start??=o.position.x;o.position.x=o.userData.start+shift(o.position.y);return}
let a=o.geometry.attributes.position
if(!o.userData.rest)o.userData.rest=a.array.slice()
let rest=o.userData.rest
for(let i=0;i<a.count;i++)a.setX(i,rest[3*i]+shift(rest[3*i+1]))
a.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere()
}))
}
const blood=objects[1],redMat=enamel(0x68182a,0xf5684d,.26)
function disk(t,a){let b=t*Math.PI,r=Math.sin(b),z=21*Math.cos(b)*(.4+3.7*r*r-1.84*r**4);return [87*r*Math.cos(a),87*r*Math.sin(a),z]}
surface(blood,disk,redMat,78,96)
for(let t of [.135,.153,.41,.46,.5,.54,.65,.83])line(blood,seq(96,a=>disk(t,a*tau).map(v=>v*1.009)),t===.5?.64:.27,0x681c28,.63)
for(let i=0;i<74;i++)line(blood,seq(9,t=>disk(.29+t*(.065+.054*Math.cos(i)**2),i*tau/74+t*.055).map(v=>v*1.013)),.21,0x761627,.55)
let hairs=[],tail=[],hairGeo
for(let k of [2,3]){
let g=objects[k]
function body(t,a){
let r=(k===2?43:30)*Math.sin(Math.PI*t)**(k===2?.5:.81)*(1+.14*Math.cos(t*Math.PI))
let groove=k===2?.18*Math.exp(-Math.pow((t-.47)*8,2))*Math.max(0,-Math.cos(a)):0
return [(t-.5)*175,r*Math.cos(a)*(1-groove)+5*Math.sin(t*tau),r*.84*Math.sin(a)]}
surface(g,body,k===2?enamel(0x226e6b,0xcbe5a0,.27):enamel(0x08524a,0x93d753,.35))
for(let j=0;j<16;j++)line(g,seq(65,t=>body(t,j*tau/16+(k===3?.69*t:0)).map(v=>v*1.011)),j%8?.27:.61,j%8?0xf9f7ae:0x193e38,j%8?.45:1)
for(let j=0;j<108;j++){
let a=j*2.4,[x,y,z]=body(.085+(j*17%109)/132,a),r=1.56+j%3*.56
let o=oval(g,x,y,z,k===2?r:r*1.86,r,r*.71,[0x5da638,0x2a7052,0xa8d245,0x538f44][j%4]);o.rotation.z=.26*Math.sin(j*.9)
}
if(k===2){
let paths=[]
for(let j=0;j<136;j++){
let sign=j%2?1:-1,[x,y]=body(.008+Math.floor(j/2)*.0146,sign>0?0:Math.PI)
hairs.push([x,y,sign]);paths.push(...Array(12).fill(0))}
hairGeo=new T.BufferGeometry();hairGeo.setAttribute('position',new T.Float32BufferAttribute(paths,3))
let filaments=new T.LineSegments(hairGeo,new T.LineBasicMaterial({color:0x174e48}));filaments.frustumCulled=false;g.add(filaments)
for(let s of [-1,1]){
let x=54*s,y=1,z=30
oval(g,x,y,z,8,7,4,0xd6f1c0)
for(let j=0;j<8;j++)line(g,[[x,y,z],[x+13*Math.cos(j*.785),y+12*Math.sin(j*.785),z]],.65,0xf6f5c7)}
oval(g,0,5,35,15,8,4,0x408f79)
line(g,seq(22,t=>[-34+t*53,-19+9*Math.sin(t*3),35]),1.25,0x375955)
}else{
oval(g,-63,10,21,6,4.3,3.8,0xff4624)
for(let i=0;i<34;i++)tail.push(rod(g,0x205743,0,0,0,.91,2.8))}
}
function pose(){
aperture()
if(which===2){
let a=hairGeo.attributes.position
hairs.forEach(([x,y,s],j)=>{
let wave=Math.sin(j*.29+clock*8),shift=wave*6+2,dy=s*(11-3*wave*wave)
a.setXYZ(j*4,x,y,0);a.setXYZ(j*4+1,x+shift*.23,y+dy*.54,0);a.setXYZ(j*4+2,x+shift*.23,y+dy*.54,0);a.setXYZ(j*4+3,x+shift,y+dy,0)})
a.needsUpdate=true}
if(which===3){
let a=1+Math.sin(clock*2.2)*.092
objects[3].scale.set(a,1/Math.sqrt(a),1/Math.sqrt(a))
let x=-87,y=0
tail.forEach((l,j)=>{let angle=1.62+.99*Math.sin(clock*5-j*.24),dx=-Math.sin(angle)*2.6,dy=Math.cos(angle)*2.6;l.rotation.z=angle;l.position.set(x+dx/2,y+dy/2,0);x+=dx;y+=dy})}
}
function setup(i){objects.forEach((g,j)=>g.visible=i===j);pitch=[.26,.74,.22,.15][i];yaw=-.19;roll=[-.41,-.34,-.42,-.38][i];root.rotation.set(pitch,yaw,roll)}
function preload(){
if(!renderer)return
let preview=new T.OrthographicCamera(-130,130,104,-104,.1,1000);preview.position.z=500
renderer.setSize(650,520,false)
for(let i=0;i<4;i++){
which=i;setup(i);pose();root.position.x=i===3?17:0;renderer.render(scene,preview)
let c=document.createElement('canvas');c.width=650;c.height=520;c.getContext('2d').drawImage(modelCanvas,0,0);paperImages.push(c)}
}
function page(p,i){
let k=i-7,lesson=Math.floor(k/2),c=accents[k]
if(!paperImages.length)preload()
p.save();p.textAlign='center'
if(empty){
p.strokeStyle='#bb976455';p.lineWidth=2
p.strokeRect(44,44,680,992)
p.font='italic 26px Georgia,serif';p.fillStyle='#886740';p.fillText(latin[k],384,973)
p.beginPath();p.moveTo(266,991);p.lineTo(502,991);p.stroke()
p.restore();return
}
p.fillStyle=c;p.font='bold 25px serif'
p.fillText(k%2?lessons[lesson]:'微 观 世 界   /   第 '+(5+lesson)+' 课',384,87)
p.strokeStyle='#b99858';p.lineWidth=2
for(let s of [-1,1]){
p.beginPath();p.moveTo(384+178*s,79);p.lineTo(384+323*s,79);p.stroke()
p.beginPath();p.arc(384+179*s,79,4,0,tau);p.fill()}
p.font='bold 64px "Noto Serif CJK SC",serif';p.fillText(titles[k],384,195)
p.fillStyle='#83683c';p.font='italic 29px Georgia,serif';p.fillText(latin[k],384,245)
p.translate(384,540)
let tint=['#abc886','#eca58e','#84c7cc','#94cbbb'][k]
let grad=p.createRadialGradient(0,0,12,0,0,276)
grad.addColorStop(0,tint+'85');grad.addColorStop(.86,tint+'3e');grad.addColorStop(1,tint+'00')
p.fillStyle=grad;p.fillRect(-284,-284,568,568)
p.strokeStyle=c+'65';p.lineWidth=1.8
for(let r of [250,264]){p.beginPath();p.arc(0,0,r,.15,tau-.15);p.stroke()}
for(let j=0;j<84;j++){
p.save();p.rotate(j*tau/84)
p.fillStyle=c+'9a';p.fillRect(250,0,j%7?5:14,j%7?1.5:3);p.restore()}
p.strokeStyle=c+'66'
for(let j=0;j<18;j++){
let a=j*2.4,r=214+j%5*19,x=Math.cos(a)*r,y=Math.sin(a)*r
p.beginPath();p.arc(x,y,3+j%4*2,0,tau);p.stroke()}
if(!empty&&paperImages[k]){
p.save();p.shadowColor='#3b27192b';p.shadowBlur=12;p.shadowOffsetY=9;p.drawImage(paperImages[k],-325,-260);p.restore()
}else{
p.fillStyle=c+'37';p.font='italic 58px Georgia,serif';p.fillText('0'+(k+1),0,18)}
p.translate(-384,-540)
p.fillStyle=c;p.font='bold 33px serif'
p.fillText(['气孔如何开合？','为什么两面都凹进去？','一身短毛，怎样游泳？','长长的鞭毛藏在哪里？'][k],384,885)
p.font='26px serif';p.fillStyle='#6c5736';p.fillText('轻触插图  ·  立体观察',384,954)
p.fillStyle='#977d50';p.font='italic 23px Georgia,serif';p.fillText('—   0'+(k+1)+'   —',384,1028);p.restore()
}
const research=[
[['气孔',[0,0,0],'两片保卫细胞之间的开口。张开时气体进出更容易。'],['叶绿体',[43,13,20],'保卫细胞里的绿色小体。它们含有叶绿素。']],
[['中央凹陷',[0,0,9],'红细胞中间很薄，但不是一个洞。转到侧面辨认双凹形状。'],['外缘',[75,-15,16],'柔软的细胞膜让红细胞能变形，穿过狭窄的毛细血管。']],
[['纤毛',[-23,46,0],'许多短纤毛像一排排小桨，依次摆动，共同推动身体。'],['共生藻',[29,-15,28],'草履虫体内的绿藻能进行光合作用，它们是另一种生物。']],
[['鞭毛',[-118,6,0],'前端细长的鞭毛在水中摆动，帮助眼虫游动。'],['眼点',[-63,10,23],'红色眼点像一道小遮光板，配合感光结构帮助辨认光的方向。']]]
const learned=new Set(),seen=new Set(),stations=[[-.238,.139],[.246,-.125],[-.204,-.17]]
let inspected=-1,lastRender=0,playingSlow=false,underway=false,route=0,swimX=0,swimY=0,head=0,trail=[],capacity=0,phase=0,transfer=-1,closed=false,openedWide=false,activity=false,loc,poseTween=null,homeSlot
try{for(const id of JSON.parse(localStorage.atlasStars||'[]'))if([0,1,2,3].includes(id))learned.add(id)}catch{}
const tag=$('seal'),note=$('note'),how=$('howto')
const svgIcon=paths=>'<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" fill="none">'+paths+'</svg>'
const cameraIcon=svgIcon('<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>')
function stamp(){
tag.hidden=!learned.has(which)
tag.textContent='已发现'
}
function achieved(){
if(!learned.has(which)){learned.add(which);try{localStorage.atlasStars=JSON.stringify([...learned])}catch{};sound(.19,true);stamp();buttons()}
}
function paintText(){
if(quiz!==-1)return
note.textContent=show?captions[which]:inspected<0?notes[which]:research[which][inspected][2]
if(show){how.textContent=index?'实拍录像 · 试着慢放，观察运动细节。':'实拍对照 · 找找模型中看到的结构。';return}
if(which===0)how.textContent=closed&&openedWide?'气孔开大时，水蒸气也更容易散失。':closed?'再把气孔开大，看看气体如何通过。':'将气孔关闭，再打开，比较气体的进出。'
if(which===1)how.textContent=['先在肺部装载氧气，再把它送到组织。','氧气正在与红细胞内的血红蛋白结合…','氧已装载。点击送氧，看看颜色怎么变。','红细胞正在向组织释放部分氧气…','送氧成功！放氧后，血液呈较深的红色。'][phase]
if(which>=2)how.textContent=activity?(route===3?'抵达终点！观察水中留下的运动轨迹。':'点亮水滴中的三个光点　'+route+' / 3'):'试试引导它游动，留意'+(which===2?'纤毛的波浪。':'鞭毛的摆动。')
}
function button(parent,label,fn,cls=''){
let b=document.createElement('button');b.innerHTML=label;b.className=cls
b.onclick=()=>{if(!moving)fn()};parent.append(b);return b}
function pins(){
labels.replaceChildren()
if(show||quiz!==-1)return
if(activity){
if(route<3&&!underway)button(labels,'',swim,'target').setAttribute('aria-label','游向第'+(route+1)+'个光点')
return}
research[which].forEach(([name],j)=>{
let b=button(labels,name,()=>{inspected=inspected===j?-1:j;paintText();pins();draw()},'mark'+(inspected===j?' selected':''))
b.setAttribute('aria-pressed',inspected===j)})
}
function buttons(){
if(quiz!==-1)return
ctrl.replaceChildren();actions.replaceChildren()
if(show){
if(index){
button(ctrl,reel.paused?'播放':'暂停',()=>{if(reel.paused)reel.play().catch(()=>{});else reel.pause();buttons()})
button(ctrl,reel.playbackRate===1?'¼ 慢放':'恢复原速',()=>{reel.playbackRate=reel.playbackRate===1?.25:1;buttons()})}
button(ctrl,'回到书上',real,'go')
}else{
if(which===0){
let l=document.createElement('input');l.type='range';l.setAttribute('aria-label','气孔开度');l.value=open*100
function set(v){open=v;l.value=v*100;if(v<.04)closed=true;if(closed&&v>.87){openedWide=true;achieved()}paintText();draw()}
button(ctrl,'闭合',()=>set(0));l.oninput=()=>set(l.value/100);ctrl.append(l);button(ctrl,'张开',()=>set(1))
}else if(which===1){
button(ctrl,'看侧面',()=>turnTo(1.51,0,0))
button(ctrl,['在肺部载氧','载氧中…','向组织送氧','送氧中…','再送一次'][phase],()=>{if(phase%2)return;turnTo(.63,-.2,-.28);phase=phase===2?3:1;transfer=performance.now();buttons();paintText()},'go').disabled=!!(phase%2)
}else{
button(ctrl,playing?'暂停':'继续',()=>{playing=!playing;buttons()})
button(ctrl,playingSlow?'原速':'慢动作',()=>{playingSlow=!playingSlow;playing=true;buttons()})
button(ctrl,activity?(route===3?'再游一次':'返回观察'):'游动挑战',()=>{
activity=!activity||route===3;route=0;trail=[];swimX=swimY=0;head=0;playing=true;underway=false
turnTo(.16,0,activity?0:-.42);paintText();pins();buttons();draw()},'go')
}
button(actions,cameraIcon+(index?'实拍录像':'实拍照片'),real)
}
let a=2*index,b=a+1
if((seen.has(a)||learned.has(a))&&(seen.has(b)||learned.has(b)))button(actions,'观察挑战',()=>{quiz=0;show=false;reel.pause();resetMotion();question()},'go')
else if(show||learned.has(which))button(actions,'对比'+titles[which^1],()=>switchTo(which^1))
}
function update(){
swap.replaceChildren()
for(let i of [index*2,index*2+1]){
let btn=button(swap,titles[i],()=>{if(i===which){if(show)real();else if(quiz!==-1)choose(i);else turnTo(i===1?.74:.23,-.19,i===0?-.41:-.34);return}switchTo(i)},i===which?'active':'')
let img=new Image();img.alt='';img.src=paperImages[i].toDataURL();btn.prepend(img)}
$('folio').textContent='观察手记　/　0'+(5+index)+'　·　'+(show?'实拍对照':'立体示意')
$('specName').textContent=titles[which]
stamp();paintText();buttons();pins();draw()
}
function question(message=''){
swap.replaceChildren();ctrl.replaceChildren();actions.replaceChildren();pins()
$('folio').textContent='第 0'+(5+index)+' 课　/　观察挑战'
$('specName').textContent='辨认结构　'+(quiz+1)+' / 2';tag.hidden=true
note.textContent=questions[index][quiz]
how.textContent=message||'根据刚才的观察，选出正确答案。'
for(let k of [1,0])button(ctrl,titles[2*index+k],()=>{
if(k!==quiz){how.textContent=['想一想，哪种细胞成对出现？','想想刚才给组织送氧的圆盘。','寻找像一排小桨的结构。','它还有一个红色的眼点。'][index*2+quiz];return}
if(++quiz<2){question('答对了！继续下一题。');return}
done[4+index]=true;try{localStorage.microBook=JSON.stringify(done)}catch{}
sound(.25,true);ctrl.replaceChildren();actions.replaceChildren();$('specName').textContent='观察完成';tag.hidden=false;tag.textContent='2 / 2'
note.textContent=index?'绿草履虫靠纤毛，眼虫靠鞭毛。两者都是能独立生活的单细胞生物。':'保卫细胞调节气孔开闭，红细胞运输氧气。细胞的形状与功能有关。'
how.textContent=index?'延伸发现：绿草履虫的绿色来自体内的共生藻。':'叶片关闭气孔能减少水分散失，也会限制二氧化碳进入。'
button(ctrl,'再观察',()=>choose(which));button(ctrl,'放回书页',exit,'go');draw()})
button(actions,'回看模型',()=>choose(which));draw()}
function turnTo(p,y,r){poseTween={p,y,r,from:[pitch,yaw,roll],start:performance.now()}}
function swim(){
if(underway||route>2)return
playing=true;buttons()
let [x,y]=stations[route];underway={at:0,x,y,from:[swimX,swimY],angle:head};pins()}
function circle(p,x,y,r,fill,stroke){
p.beginPath();p.arc(x,y,r,0,tau)
if(fill){p.fillStyle=fill;p.fill()}
if(stroke){p.strokeStyle=stroke;p.stroke()}}
function ellipse(p,x,y,w,h,fill,stroke){
p.beginPath();p.ellipse(x,y,w,h,0,0,tau)
if(fill){p.fillStyle=fill;p.fill()}
if(stroke){p.strokeStyle=stroke;p.stroke()}}
function feather(p,x,y,rx,ry,a,b){
p.save();p.translate(x,y);p.scale(rx,ry)
let g=p.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,a);g.addColorStop(1,b);circle(p,0,0,1,g);p.restore()}
function flowPoint(x,y){
let {mx,my,span}=loc;return [mx+x*span,my+y*span]}
function background(){
let {mx,my,span,unit,origin,baseY}=loc
let z=step
pad.save();pad.globalAlpha=z
feather(pad,mx,baseY,span*.57,span*.25,'#52352339','#77554200')
let color=which===1?'#c05e3f':index?'#299fa4':'#6ca460'
let [sx,sy]=source(),grow=mix(Math.abs(sx-innerWidth/2)*.0032,span/450,z)
pad.translate(mix(sx,mx,z),mix(sy,my,z));pad.scale(grow,grow*(.67+.33*z))
let g=pad.createRadialGradient(-28,-55,15,0,0,204)
g.addColorStop(0,index?'#ebfffc':'#fff8eb');g.addColorStop(.78,['#e2edcfed','#f9dfcfee','#b6e4e7ed','#b5e5e2eb'][which]);g.addColorStop(.965,['#90b78df2','#d69479ea','#509795ef','#509795ef'][which]);g.addColorStop(1,'#fcfdeaee')
pad.save();pad.shadowColor='#4320064a';pad.shadowBlur=28;pad.shadowOffsetY=20;circle(pad,0,0,204,'#fffbebc9');pad.restore()
pad.lineWidth=1.2;circle(pad,0,0,204,g,'#fcfffadc')
circle(pad,0,0,207,null,color+'81')
circle(pad,0,0,197,null,'#fffbee9c')
circle(pad,0,0,202,null,'#fffcebca')
if(!index){
pad.save();pad.globalAlpha*=.35;pad.beginPath();pad.arc(0,0,192,0,tau);pad.clip()
for(let j=0;j<26;j++){
let a=j*2.4,r=149+j%6*11
pad.save();pad.translate(Math.cos(a)*r,Math.sin(a)*r);pad.rotate(a+.45)
if(which===1){
ellipse(pad,0,0,17+j%6,12,'#d47a6466','#b0685466');ellipse(pad,0,0,8,5,'#a2574350')
}else{
pad.beginPath();for(let m=0;m<6;m++){let x=Math.cos(m*tau/6)*25,y=Math.sin(m*tau/6)*37;pad.lineTo(x,y)}
pad.closePath();pad.strokeStyle='#78945b91';pad.stroke()
}
pad.restore()}
pad.restore()}

for(let j=0;j<96;j++){
pad.save();pad.rotate(j*tau/96)
pad.fillStyle=j%8?'#69492365':'#956b36';pad.fillRect(205,-.7,j%8?4:10,1.4);pad.restore()}
if(index){
for(let j=0;j<26;j++){
let a=j*7.58+clock*.016,r=135+53*Math.sin(j*261+clock*.13)
let x=r*Math.cos(a),y=r*Math.sin(a),b=1.7+j%5
circle(pad,x,y,b,'#98e4eb45','#28869270');circle(pad,x-b*.28,y-b*.34,b*.36,'#fffdfa')}
pad.beginPath();pad.arc(0,0,194,3.6,4.48);pad.strokeStyle='#fffdf1c4';pad.lineWidth=5;pad.stroke()
}
pad.restore()
let {x,y}=loc
pad.save();pad.globalAlpha=z*.68
feather(pad,x+6,y+unit*56,unit*88,unit*24,'#35201574','#53260e00')
if(activity){
for(let i=0;i<stations.length;i++){
let [u,v]=flowPoint(...stations[i]);pad.globalAlpha=1
if(i<route){
circle(pad,u,v,9,'#236356','#fffeea')
pad.font='bold 12px system-ui';pad.textAlign='center';pad.fillStyle='#fff8d0';pad.fillText('✓',u,v+4)
}else if(i>route){circle(pad,u,v,7,'#ffffff41','#ffffffdc')}
}
for(let j=0;j<trail.length;j++){
let v=trail[j],a=clock-v[2],p=flowPoint(v[0],v[1])
pad.globalAlpha=Math.max(0,1-a/3.5)*.72
circle(pad,...p,(2+a*9)*span/470,null,'#298e99')
circle(pad,...p,1.6,'#fff')}}
pad.restore()}
function screenPoint(a){
let q=objects[which].localToWorld(new T.Vector3(...a))
return [innerWidth/2+q.x,innerHeight/2-q.y,q.z]}
function tokens(){
if(quiz!==-1||moving||show||activity)return
let {unit,mx,my,span}=loc
function atom(x,y,c,r,label){
let r1=r*unit
circle(pen,x+2,y+3,r1,'#381e102e')
circle(pen,x,y,r1,c,'#ffffffbd');circle(pen,x-r1*.27,y-r1*.38,r1*.25,'#fff8')
if(label&&r1>9){pen.textAlign='center';pen.fillStyle='#fff';pen.font='bold '+Math.round(r1*.87)+'px serif';pen.fillText(label,x,y+r1*.28)}}
if(which===0){
for(let j=0;j<10;j++){
let inwards=j%2===0,f=(clock*.33+j*.317)%1
let s=inwards?1:-1
let through=(j%5+.2)/5<open
let progress=through?f:Math.sin(f*Math.PI)*.34
let v=1-2*progress
let p=screenPoint([s*v*86,(j%5-2)*15+Math.sin(f*6)*7,27+20*Math.cos(f*3)])
pen.globalAlpha=Math.min(1,f*7,(1-f)*7)*.94
atom(p[0],p[1]-s*v*span*.16,inwards?'#2a7772':'#447dad',j<2?10:4.2,j<2?(inwards?'CO₂':'H₂O'):null)}
pen.globalAlpha=1
}
if(which===1){
let t=phase===1||phase===3?clamp((performance.now()-transfer)/1850):1
for(let i=0;i<8;i++){
let a=i*tau/8+clock*.11,k=phase===1?smooth(clamp(t*1.48-i*.065)):phase===2?1:phase===3?1-smooth(clamp(t*1.48-i*.065)):0
if(!k&&phase!==1&&phase!==3)continue
let [x,y]=screenPoint([54*Math.cos(a),54*Math.sin(a),22])
x=mix(mx+span*.38*Math.cos(a),x,k);y=mix(my+span*.38*Math.sin(a),y,k)
pen.globalAlpha=phase===3?k:1
atom(x,y,'#2985a2',7.6,'O₂')}
pen.globalAlpha=1
}
}
function indicators(){
if(moving||show||quiz!==-1)return
let {mx,my,span}=loc
if(activity){if(route<3&&!underway&&labels.firstChild){
let [x,y]=flowPoint(...stations[route])
labels.firstChild.style.left=x+'px';labels.firstChild.style.top=y+'px'}
return}
for(let j=0;j<2;j++){
let el=labels.children[j];if(!el)continue
let v=research[which][j][1].slice()
if(which===0&&j===1)v[0]=23+23*open
if(which===3&&!j)v=tail[15].position.toArray()
let [x,y]=screenPoint(v),s=j?1:-1,dx=mx+s*span*.337,dy=my+s*span*.311
let ww=el.offsetWidth
dx=Math.max(ww/2+5,Math.min(innerWidth-ww/2-5,dx))
el.style.left=dx+'px';el.style.top=dy+'px'
pen.save();pen.lineWidth=3;pen.strokeStyle='#fffce1ce';pen.beginPath();pen.moveTo(x,y);pen.lineTo(lerp(x,dx,.38),dy);pen.lineTo(dx,dy);pen.stroke()
pen.lineWidth=1.2;pen.strokeStyle='#214838';pen.stroke()
circle(pen,x,y,5,'#fff3c4','#214838');circle(pen,x,y,2.5,inspected===j?'#b6492e':'#1b5048')
pen.restore()}}
function resizePad(p,w,h,d){
let c=p.canvas
if(c.width!==Math.floor(w*d)||c.height!==Math.floor(h*d)){c.width=Math.floor(w*d);c.height=Math.floor(h*d);c.style.width=w+'px';c.style.height=h+'px';p.setTransform(d,0,0,d,0,0)}
p.clearRect(0,0,w,h)}
function source(){
let left=which%2===0
return screen([(left?-1:1)*W/2,(left?.053:.089)+.034,0])}
function draw(){
if(!active)return
let w=innerWidth,h=innerHeight,t=step
let side=w>850||(w>630&&h<=630),tab=$('tabs').getBoundingClientRect()
let top=$('atop').getBoundingClientRect().bottom+6
let aw=side?tab.left-12:w,ah=Math.max(110,(side?h-10:tab.top-4)-top)
let span=Math.max(112,Math.min(aw*.945,ah*.92,725)),mx=side?aw*.52:w/2,my=top+ah*.5
let [ox,oy]=source()
let dest=span/(activity?790:which===3?373:331)
let size=mix(Math.abs(ox-w/2)*.0065,dest,t)
let scale=mix(1,Math.min(2.1,Math.max(1.07,span/(Math.abs(ox-w/2)*1.92))),t)
let baseY=my+span*.245
C.style.transform='translate('+((mx-w/2-(ox-w/2)*scale)*t)+'px,'+((baseY-h/2-(oy-h/2)*scale)*t)+'px) scale('+scale+')'
room.style.scale=1+t*.054
C.style.filter=room.style.filter=show?'blur(9px) brightness(.67)':''
let d=Math.min(devicePixelRatio,1.55)
if(modelCanvas.width!==Math.floor(w*d)||modelCanvas.height!==Math.floor(h*d))renderer.setSize(w*d,h*d,false)
Object.assign(cam,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});cam.position.z=1200;cam.updateProjectionMatrix()
let lift=Math.sin(t*Math.PI),rise=lift*.29*span
let x=mix(ox,mx,t)+t*swimX*span,y=mix(oy,my,t)+t*swimY*span-rise
let drift=playing&&index&&!activity&&!moving?Math.sin(clock*2)*span*.014:0
let rot=activity?head:roll
let shift=which===3?19*size:0
root.rotation.set(pitch+.48*(1-t),yaw+lift*.98,rot-lift*.23)
root.scale.setScalar(size*(1+.095*lift))
root.position.set(x-w/2+shift*Math.cos(rot),h/2-y+shift*Math.sin(rot)+drift,0)
modelCanvas.style.opacity=show?0:clamp(t*9)
media.hidden=!show;$('fold').lastChild.textContent=show?'模型':'书页'
let ratio=index?1.5:which?1.49:1.25
let mw=Math.min(aw*.89,ah*.87*ratio,960)
Object.assign(media.style,{width:mw+'px',height:mw/ratio+'px',left:mx+'px',top:my+'px'})
$('atlas').style.opacity=clamp((t-.59)/.41);$('atlas').inert=moving
loc={mx,my,unit:size,x,y,span,baseY}
resizePad(pad,w,h,d);resizePad(pen,w,h,d)
if(!show){
background();pose();renderer.render(scene,cam)
if(moving){
for(let i=0;i<15;i++){
let a=i*2.4,r=span*(.12+.34*t)
let u=x+Math.cos(a)*r,v=y+Math.sin(a)*r*.78,b=lift*(i%3+1)*2.35
pen.fillStyle=i%3?'#fffbcc':'#ce943f';pen.globalAlpha=lift;pen.beginPath()
pen.moveTo(u-b,v);pen.quadraticCurveTo(u,v,u,v-1.5*b);pen.quadraticCurveTo(u,v,u+b,v);pen.quadraticCurveTo(u,v,u,v+b*1.5);pen.quadraticCurveTo(u,v,u-b,v);pen.fill()
}
pen.globalAlpha=1}
tokens();indicators()
}}
function loop(now){
if(!active)return
raf=requestAnimationFrame(loop)
if(moving||show||now-last<33)return
let dt=Math.min(.32,(now-last)*.001);last=now
if(playing)clock+=dt*(playingSlow?.32:1)
if(poseTween){
let a=poseTween,t=smooth(clamp((now-a.start)/560))
pitch=mix(a.from[0],a.p,t);yaw=mix(a.from[1],a.y,t);roll=mix(a.from[2],a.r,t)
if(t===1)poseTween=null}
if(phase%2===1){
let v=clamp((now-transfer)/1850)
capacity=phase===1?v:1-v
redMat.uniforms.high.value.set(0xda6062).lerp(new T.Color(0xff4930),capacity)
redMat.uniforms.low.value.set(0x561b36).lerp(new T.Color(0x991e17),capacity)
if(v>=1){phase++;if(phase===4)achieved();paintText();buttons()}}
if(activity&&underway&&playing){
let p=underway;p.at=clamp(p.at+dt*(playingSlow?.37:1)*.57)
let dx=p.x-p.from[0],dy=p.y-p.from[1],a=Math.atan2(dy,-dx),t=smooth(clamp((p.at-.21)/.79))
head=p.angle+Math.atan2(Math.sin(a-p.angle),Math.cos(a-p.angle))*smooth(clamp(p.at/.28))
swimX=mix(p.from[0],p.x,t)+dy*Math.sin(t*tau)*(which===3?.084:.03)
swimY=mix(p.from[1],p.y,t)-dx*Math.sin(t*tau)*(which===3?.084:.03)
if(t>0)trail.push([swimX,swimY,clock])
if(t===1){underway=false;route++;if(route===3)achieved();else sound(.1,true);pins();buttons();paintText()}}
trail=trail.filter(v=>clock-v[2]<3.5)
if((which!==1&&playing)||phase%2||poseTween||trail.length||now-lastRender>500){lastRender=now;draw()}}
function resetMotion(){
poseTween=null;activity=underway=playingSlow=closed=openedWide=false;clock=route=swimX=swimY=head=phase=0;trail=[];playing=true;inspected=-1;open=.68
redMat.uniforms.high.value.set(0xda6062);redMat.uniforms.low.value.set(0x561b36)}
function choose(i){
which=i;resetMotion();setup(i);show=false;reel.pause();quiz=-1;update()}
function real(){
show=!show
if(show){
if(phase%2){phase--;redMat.uniforms.high.value.set(phase===2?0xff4930:0xda6062);redMat.uniforms.low.value.set(phase===2?0x991e17:0x561b36);buttons()}
reel.hidden=!index;$('still').hidden=!!index
if(index){reel.src=stream(which===2?'par':'eug');reel.playbackRate=1;reel.play().catch(()=>{if(active&&show)buttons()})}
else $('still').src=photos[which]
}else reel.pause()
update()}
function bookPage(turnOn){
if(turnOn){homeSlot=which+7;home=textures[homeSlot];empty=true;textures[homeSlot]=texturePage(homeSlot);empty=false}
else{if(gl)gl.deleteTexture(textures[homeSlot]);textures[homeSlot]=home}
render()}
function tween(reverse,next=-1){
moving=true;let start=performance.now(),from=[pitch,yaw,roll]
function run(now){
let t=clamp((now-start)/(next!==-1?720:1040))
step=reverse?1-smooth(t):smooth(t)
if(reverse){
pitch=mix([.26,.74,.22,.15][which],from[0],step);yaw=mix(-.19,from[1],step);roll=mix([-.41,-.34,-.42,-.38][which],from[2],step)}
moving=t<1;draw()
if(moving)requestAnimationFrame(run)
else if(reverse){
bookPage(false)
if(next!==-1){choose(next);bookPage(true);sound(.42);tween(false);return}
active=false;cancelAnimationFrame(raf);panel.hidden=true;panel.classList.remove('atlas');labId=0
modelCanvas.style.opacity=C.style.filter=C.style.transform=room.style.filter=room.style.scale=''
ui();render()
}}
requestAnimationFrame(run)}
function switchTo(i){if(moving)return;show=false;reel.pause();dragging=null;resetMotion();sound(.36);tween(true,i)}
function enter(x,y){
let side=x<cw/2?0:1
index=spread-4;which=index*2+side
let [ax,ay]=source()
if(Math.abs(x-ax)>Math.abs(ax-cw/2)*.9||Math.abs(y-ay)>Math.abs(screen([W*.5,.1,D*.29])[1]-ay))return false
if(!renderer){$('tip').textContent='请使用支持 WebGL 的浏览器';return true}
labId=spread;active=true;panel.hidden=false;panel.classList.add('atlas');panel.style.opacity=1;step=0
if(!wash.isConnected){panel.prepend(wash);panel.insertBefore(ink,$('atlas'))}
choose(which);bookPage(true);sound(.43);tween(false);loop(performance.now());return true}
function exit(){if(moving||$('cite').open)return;if(show){real();return}dragging=null;reel.pause();resetMotion();sound(.32);tween(true)}
$('fold').onclick=exit;$('refs').onclick=()=>$('cite').showModal();$('closeCite').onclick=()=>$('cite').close()
function observed(){if(active&&show){seen.add(which);buttons();draw()}}
reel.onplaying=observed;$('still').onload=observed
reel.onerror=()=>{if(show&&active)how.textContent='录像暂时无法播放，请返回模型后重试。'}
if(renderer){
modelCanvas.addEventListener('pointerdown',e=>{if(!active||moving||show||activity||!e.isPrimary)return;poseTween=null;dragging=[e.clientX,e.clientY,yaw,pitch];modelCanvas.setPointerCapture(e.pointerId)})
modelCanvas.addEventListener('pointermove',e=>{if(!dragging)return;yaw=dragging[2]+(e.clientX-dragging[0])*.013;pitch=dragging[3]+(e.clientY-dragging[1])*.013;draw()})
modelCanvas.addEventListener('lostpointercapture',()=>dragging=null)}
const photos=['data:image/jpeg;base64,@@base64:originals/Stoma_with_Accompanying_Guard_Cells.jpg@@','data:image/jpeg;base64,@@base64:originals/Red_White_Blood_cells.jpg@@']
if(['#lesson5','#lesson6'].includes(location.hash))requestAnimationFrame(()=>{opened=true;spread=Number(location.hash.slice(-1))-1;zoom=1;off=0;ui();render()})
return {page,enter,draw,exit}
})()

