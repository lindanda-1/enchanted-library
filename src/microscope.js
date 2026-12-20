@@media@@
const plates=[
['par','绿草履虫','纤毛虫','注意体内的绿色共生藻','Paramecium_bursaria.ogv','Deuterostome','by-sa/3.0','00:02–00:22',5],
['eug','眼虫','单细胞生物','它在游动时怎样改变形状？','Euglena_metaboly_and_swimming_movement.ogv','Deuterostome','by-sa/3.0','00:12–00:33',-7],
['bac','细菌群体','黏质沙雷菌','试试慢放，追踪旋涡的方向','Collective-Motion-of-Spherical-Bacteria-pone.0083760.s003.ogv',"Rabani A, Ariel G, Be'er A · PLOS ONE, Movie S1",'by/4.0','原速全片 9.52 秒 · 原视场约 60 μm',9],
['onion','洋葱表皮','植物细胞','沿着细胞壁寻找流动的小颗粒','Cytoplasmic_streaming.webm','Heiti Paves','by-sa/4.0','00:06–00:30',-10]]
const film=$('film'),lens=$('lens'),bench=$('bench'),instrument=$('instrument'),objButtons=[...$('obj').children]
const controls=['coarse','fine','iris','lamp'],read=id=>+$(id).value
let plate=0,powerIndex=0,px=0,py=0,slow=false,scopeDrag=null,stageDrag=null,aim=0,spin=0,changedSlide=false
const limit=(v,m)=>Math.min(m,Math.max(-m,v))
@@stream@@
plates.forEach(([key,name,type,prompt,file,author,cc,time],i)=>{
let btn=document.createElement('button');btn.innerHTML='<img alt="" src="data:image/jpeg;base64,'+mediaPack[key].img+'"><div>'+name+'<span>'+type+'</span></div>';btn.onclick=()=>selectPlate(i);$('plates').append(btn)
$('credits').insertAdjacentHTML('beforeend','<p><a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:'+file+'">'+name+' ↗</a>　'+time+'<br>'+author+' · <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/'+cc+'/">CC '+cc.replace('/',' ').toUpperCase()+'</a></p>')})
function playClip(){film.muted=true;film.play().catch(()=>{$('play').textContent=film.paused?'播放':'暂停'})}
function selectPlate(i,initial=false){
if(!initial&&i!==plate)changedSlide=true
plate=i;let [key,name,type,prompt]=plates[i]
$('subject').textContent=name;$('caption').textContent=prompt
;[...$('plates').children].forEach((el,k)=>el.setAttribute('aria-pressed',i===k))
film.poster='data:image/jpeg;base64,'+mediaPack[key].img;film.src=stream(key);film.playbackRate=slow?.25:1
px=py=0;if(!initial)playClip();syncMicro()}
film.onloadedmetadata=()=>{if(panel.classList.contains('micro'))syncMicro()}
film.onplay=()=>{$('play').textContent='暂停'}
film.onpause=()=>{$('play').textContent='播放'}
film.onerror=()=>{$('caption').textContent='视频解码失败，请用支持 MP4 的浏览器打开'}
$('play').onclick=()=>film.paused?playClip():film.pause()
$('slow').onclick=()=>{slow=!slow;film.playbackRate=slow?.25:1;$('slow').setAttribute('aria-pressed',slow);$('slow').textContent=slow?'恢复原速':'慢放 0.25×'}
$('sources').onclick=()=>$('sourceBox').showModal()
$('closeSrc').onclick=()=>$('sourceBox').close()
$('microBack').onclick=leave
$('centerSlide').onclick=()=>{px=py=0;syncMicro()}
function focusReset(){[0,0,78,78].forEach((v,i)=>$(controls[i]).value=v);px=py=0;scope.rotation.set(.24,-.32,0);switchObj(0)}
$('reset').onclick=focusReset
function switchObj(j){
powerIndex=j
let diff=-j*2*Math.PI/3-nose.rotation.y
aim=nose.rotation.y+Math.atan2(Math.sin(diff),Math.cos(diff))
cancelAnimationFrame(spin)
function rotate(){let gap=aim-nose.rotation.y;nose.rotation.y+=gap*.23;if(Math.abs(gap)>.008)spin=requestAnimationFrame(rotate);else nose.rotation.y=aim;if(labId===2&&!panel.hidden)renderScope()}
rotate();syncMicro()}
objButtons.forEach((b,j)=>b.onclick=()=>switchObj(j))
controls.forEach(id=>$(id).oninput=syncMicro)
function syncMicro(){
if(labId!==2||panel.hidden)return
let j=powerIndex,mag=[4,10,40][j],na=[.1,.25,.65][j],ap=read('iris')/100,light=read('lamp')/100
let z=read('coarse')+read('fine'),delta=z-plates[plate][8]-[0,1.5,3][j]
let tolerance=[14,4,1][j]*.78/ap
let focused=Math.abs(delta)<=tolerance
lens.classList.toggle('inFocus',focused&&light>.15&&!bench.classList.contains('fullFrame'))
let defocus=Math.max(0,Math.abs(delta)/tolerance-1)
let brightness=light===0?0:Math.pow(light/.78,.7)*Math.pow(ap/.78,.56)*[1,.94,.81][j]
let diameter=lens.clientWidth,zoom=1.08*mag/4,aspect=(film.videoWidth||720)/(film.videoHeight||480),u=Math.max(1,aspect),v=Math.max(1,1/aspect)
let scale=diameter*zoom
px=limit(px,(u-1/zoom)/2);py=limit(py,(v-1/zoom)/2)
film.style.width=diameter*u+'px';film.style.height=diameter*v+'px'
film.style.transform='translate('+(diameter/2-(u/2+px)*scale)+'px,'+(diameter/2-(v/2+py)*scale)+'px) scale('+zoom+')'
lens.style.filter='none'
film.style.filter='contrast('+(plate===2?1.75-ap*.44:1.38-ap*.44)+') brightness('+brightness*(plate===2?1.23:1)+') blur('+Math.min(16,defocus*1.6+Math.max(0,.38-ap)*4)/zoom+'px)'
$('power').textContent=mag*10+'×';$('objInfo').textContent='物镜 '+mag+'× / NA '+na.toFixed(2)+'　·　模拟视场 Ø '+(18/mag).toFixed(2)+' mm'
objButtons.forEach((b,k)=>b.setAttribute('aria-pressed',k===j))
$('coarse').disabled=j===2
controls.forEach((id,k)=>$(id+'Val').textContent=read(id)+(k<2?' μm':'%'))
$('xy').textContent=' · X '+(px*4.86).toFixed(2)+' Y '+(py*4.86).toFixed(2)+' mm'
$('focusHint').textContent=(!light?'灯光已关闭':j===2&&Math.abs(delta+read('fine'))>25?'退回低倍调整粗调手轮':(j===2?'粗调锁定 · ':'')+(focused?'已合焦':(Math.abs(delta)>25?'粗调':'细调')+(delta>0?'向左':'向右')))
if(nearEye===1&&!bench.classList.contains('fullFrame')&&changedSlide&&focused&&light>.15&&!done[2]){done[2]=true;try{localStorage.microBook=JSON.stringify(done)}catch{}sound(.18,true)}
$('task').textContent=(done[2]?'✓ 已完成':'观察任务')+' · 切换样本并调清物像'
wheels[0].rotation.z=read('coarse')/46;wheels[1].rotation.z=read('fine')/3
stage.position.y=z*.00047;slide.position.x=.57+px*.55;slide.position.z=py*.55
glow.material.emissiveIntensity=light*2;glow.material.color.setScalar(light);lever.rotation.y=(ap-.5)*1.8
renderScope()}
lens.onpointerdown=e=>{if(bench.classList.contains("fullFrame"))return;lens.setPointerCapture(e.pointerId);stageDrag=[e.clientX,e.clientY]}
lens.onpointermove=e=>{if(!stageDrag)return;let n=lens.clientWidth*1.08*[1,2.5,10][powerIndex];px+=(e.clientX-stageDrag[0])/n;py+=(e.clientY-stageDrag[1])/n;stageDrag=[e.clientX,e.clientY];syncMicro()}
lens.onlostpointercapture=()=>stageDrag=null
lens.onkeydown=e=>{if(bench.classList.contains("fullFrame"))return;if(e.key.startsWith('Arrow')){e.preventDefault();let s=.03/[1,2.5,10][powerIndex];px+=s*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));py+=s*((e.key==='ArrowDown')-(e.key==='ArrowUp'));syncMicro()}}
function rawFrame(enable){
bench.classList.toggle('fullFrame',enable)
$('rawView').textContent=enable?'返回目镜':'原片'
$('rawView').setAttribute('aria-pressed',enable)
$('panHelp').textContent=enable?'实拍全画幅 · 未应用模拟光学':'拖动玻片，物像反向移动'
$('xy').hidden=enable
$('knobs').inert=enable
syncMicro()}
$('rawView').onclick=()=>rawFrame(!bench.classList.contains('fullFrame'))
new ResizeObserver(()=>{if(panel.classList.contains('micro')&&!panel.hidden)syncMicro()}).observe(lens)

const rideCam=new T.PerspectiveCamera(34,1,.025,160),rayScope=new T.Raycaster()
const explore=$('explore'),modelCanvas=renderer?.domElement
let pitch=.35,azimuth=-.38,nearEye=0,travelling=false,selectedPart=null,activeDrag=null,orbitAnim=0,bookArt,underlay,underlayMode=false
const infos={
eye:['目镜 · 10×','眼睛靠近这里，观察物镜形成的放大像。'],
tube:['镜筒','连接目镜和物镜，使它们保持合适的距离和方向。'],
nose:['物镜转换器','转动这个圆盘，让不同倍率的物镜依次对准玻片。'],
low:['低倍物镜 · 4×','红色环。视野较宽，便于寻找观察目标。'],
mid:['中倍物镜 · 10×','黄色环。与 10× 目镜配合，总放大倍率为 100×。'],
high:['高倍物镜 · 40×','蓝色环。能观察更小的细节，视野也更窄。'],
arm:['镜臂','支撑镜筒和调焦装置，把它们与镜座连接起来。'],
coarse:['粗准焦螺旋','转动外侧大手轮，较大幅度地改变载物台高度。'],
fine:['细准焦螺旋','转动内侧小手轮，微调载物台高度，使物像更清晰。'],
stage:['载物台','支撑玻片。移动玻片时，目镜中的物像会向相反方向移动。'],
slide:['载玻片','承载观察样本的薄玻璃片。'],
iris:['光圈','改变照明光束的孔径，影响亮度、对比度和景深。'],
condenser:['聚光器','把下方光源发出的光集中到样本上。'],
lamp:['光源','从下方照亮玻片，让光透过样本进入物镜。'],
base:['镜座','支撑整个显微镜，保持仪器平稳。']}
const hasParent=(o,p)=>{for(;o;o=o.parent)if(o===p)return true;return false}
function identify(o){
if(hasParent(o,wheels[0]))return 'coarse'
if(hasParent(o,wheels[1]))return 'fine'
if(hasParent(o,nose)){
for(let j=0;j<3;j++)if(hasParent(o,nose.children[j+2]))return ['low','mid','high'][j]
return 'nose'}
if(hasParent(o,tube))return o.position.y>2.06?'eye':'tube'
if(o===slide||o===specimenDot)return 'slide'
if(hasParent(o,stage))return o===lever||o.position.y===-.93?'iris':o.position.y<-.8?'condenser':'stage'
if(o.position.y< -1.75)return 'base'
return o.position.y< -1.3?'lamp':'arm'}
function setPart(hit){
scope.traverse(o=>{if(o.material?.emissive&&o!==glow)o.material.emissive.set(0)})
selectedPart=null
if(hit){
let code=identify(hit.object)
if(code==='eye'){toOcular(true);return}
selectedPart={object:hit.object,point:hit.object.worldToLocal(hit.point.clone()),code}
scope.traverse(o=>{if(o.material?.emissive&&o!==glow&&identify(o)===code)o.material.emissive.set(0x764013)})
;[$('partName').textContent,$('partRole').textContent]=infos[code]
}
renderScope()}
function hitScope(e){
rayScope.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},rideCam)
return rayScope.intersectObject(scope,true)[0]}
function projectScope(vec){
let n=vec.clone().project(rideCam)
return [(n.x+1)*innerWidth*.5,(1-n.y)*innerHeight*.5]}
function leader(id,x,y,a,b){
let [line,dot]=$(id).children
for(let [k,v] of Object.entries({x1:x,y1:y,x2:a,y2:b}))line.setAttribute(k,v)
dot.setAttribute('cx',x);dot.setAttribute('cy',y)}
function labels(){
let w=innerWidth,h=innerHeight
let [x,y]=projectScope(frontGlass.getWorldPosition(new T.Vector3()))
let btn=$('toEye'),bw=btn.offsetWidth
let left=x+bw+52<w?x+Math.min(94,w-bw-x-12):x-bw-40
left=Math.max(10,Math.min(w-bw-10,left))
let top=Math.max(79,Math.min(y-6,h-64))
if(h<500)top=Math.max(57,y)
btn.style.left=left+'px';btn.style.top=top+'px'
leader('eyeLead',x,y,left>x?left:left+bw,top)
let note=$('partText');note.hidden=!selectedPart
$('partLead').style.display=selectedPart?'':'none';$('how').hidden=!!selectedPart
if(!selectedPart)return
let [a,b]=projectScope(selectedPart.object.localToWorld(selectedPart.point.clone()))
let nw=note.offsetWidth,nh=note.offsetHeight
let wide=w>760
let tx=wide?(a>w*.52?Math.max(18,w*.31-nw):Math.min(w-nw-18,w*.69)):(w-nw)/2
let ty=wide?Math.max(78,Math.min(h-nh-16,b-nh*.6)):h-nh-23
note.style.left=tx+'px';note.style.top=ty+'px'
leader('partLead',a,b,wide?(tx<a?tx+nw:tx):w/2,wide?ty+nh/2:ty)
}
function popPaper(on){
if(on){
bookArt=textures[4]
if(!underlay){underlayMode=true;underlay=texturePage(4);underlayMode=false}
textures[4]=underlay
}else if(bookArt){textures[4]=bookArt;bookArt=null}
render()}
function beginMicro(){
pitch=.35;azimuth=-.38;nearEye=0;selectedPart=null;travelling=false
popPaper(true)
panel.classList.add('micro');panel.style.opacity=1
bench.scrollTop=0;ocular.visible=false;scope.position.set(0,0,0);changedSlide=false
renderer.shadowMap.enabled=true;sun.position.set(-3,9,4);rawFrame(false);focusReset();selectPlate(plate,true);film.pause()
}
function restorePaper(){
cancelAnimationFrame(orbitAnim);cancelAnimationFrame(spin)
renderer.shadowMap.enabled=false;sun.position.set(-4,6,7);contact.visible=shadowFloor.visible=false
C.style.transform=C.style.filter=room.style.filter=room.style.scale=''
modelCanvas.style.opacity='';modelCanvas.style.filter='';modelCanvas.style.cursor='';panel.style.opacity=''
panel.classList.remove('viewing','flying');bench.style.opacity='';bench.style.transform=''
scope.rotation.set(.27,-.49,0);scope.position.x=-1.39
rig.rotation.set(0,0,0);rig.position.set(0,0,0);rig.scale.setScalar(1)
popPaper(false)}
function renderScope(){
if(panel.hidden||labId!==2||!panel.classList.contains('micro'))return
let w=innerWidth,h=innerHeight,t=progress,q=nearEye,portrait=w<h*.86
let dpr=Math.min(1.65,devicePixelRatio)
if(modelCanvas.width!==Math.floor(w*dpr)||modelCanvas.height!==Math.floor(h*dpr))renderer.setSize(w*dpr,h*dpr,false)
let [ox,oy]=hotspot(),bx=mix(ox,w*(portrait?.50:.535),t),by=mix(oy,h*(portrait?.693:.773),t)
let enlarge=mix(1,portrait?1.94:1.32,t)*(1+q*.25)
let dz=by-h/2-(oy-h/2)*enlarge+q*h*.13
C.style.transform='translate('+(bx-w/2-(ox-w/2)*enlarge)+'px,'+dz+'px) scale('+enlarge+')'
room.style.scale=1+.067*t+.15*q
C.style.filter=room.style.filter=q>0?'blur('+(q*12)+'px) brightness('+(1-q*.36)+')':''
let lift=4*t*(1-t),s=Math.min(w*.188,h*(portrait?.104:.122)),pix=mix(Math.max(12,(ox-w/2)*.185),s,Math.min(t*1.18,1))
let flightArc=Math.sin(Math.PI*clamp(t/.84))
let hop=1.56*flightArc+(t>.84?.115*Math.sin(Math.PI*(t-.84)/.16):0)
rig.scale.setScalar(1);rig.position.set(0,hop,0);rig.rotation.set(0,0,-.13*lift)
scope.rotation.set(0,azimuth-.85*lift,0)
contact.visible=shadowFloor.visible=q<.72
contact.material.opacity=Math.min(1,t*5)*(1-.88*flightArc)*(1-smooth(clamp((q-.36)/.35)))
contact.scale.setScalar(1+.36*lift);shadowFloor.material.opacity=.155*Math.min(1,t*4)*(1-smooth(clamp((q-.22)/.41)))
world.updateMatrixWorld(true)
const point=frontGlass.getWorldPosition(new T.Vector3()),base=new T.Vector3(0,-2.17,0)
let focus=new T.Vector3(0,.22,0).lerp(point,smooth(clamp(q*1.42)))
let theta=mix(mix(.75,pitch,t),Math.PI/2-.0001,smooth(clamp(q*1.23)))
const focal=h/(2*Math.tan(17*Math.PI/180))
let distance=focal/pix,endDistance=focal*.61/Math.max(80,lens.clientWidth)
let zoomIn=smooth(clamp((q-.12)/.88))
let dist=Math.exp(mix(Math.log(distance),Math.log(endDistance),zoomIn))
rideCam.position.set(focus.x,focus.y+Math.sin(theta)*dist,focus.z+Math.cos(theta)*dist)
rideCam.lookAt(focus);rideCam.aspect=w/h;rideCam.updateProjectionMatrix();rideCam.updateMatrixWorld()
let x=bx,y=by+pix*1.68*Math.pow(1-t,4)
if(q>0){
let anchor=$('lensWrap').getBoundingClientRect()
let ux=anchor.left+anchor.width/2,uy=anchor.top+anchor.height/2
let r=focus.clone().project(rideCam)
let ref=base.clone().project(rideCam)
let from=1-smooth(clamp(q*1.85))
x=mix(ux,bx,from);y=mix(uy,by,from)
rideCam.projectionMatrix.elements[8]=mix(r.x,ref.x,from)-(2*x/w-1)
rideCam.projectionMatrix.elements[9]=mix(r.y,ref.y,from)-(1-2*y/h)
}else{
let v=base.clone().project(rideCam)
rideCam.projectionMatrix.elements[8]=v.x-(2*x/w-1);rideCam.projectionMatrix.elements[9]=v.y-(1-2*y/h)}
rideCam.projectionMatrixInverse.copy(rideCam.projectionMatrix).invert()
modelCanvas.style.opacity=Math.min(1,t*12)*(1-smooth(clamp((q-.765)/.205)))
const glassFade=smooth(clamp((q-.61)/.19)),hudFade=smooth(clamp((q-.88)/.12))
const sizeRatio=q>.60?Math.min(1,.61*focal/dist/Math.max(1,lens.clientWidth)):1
lens.parentNode.style.setProperty('--lens-scale',sizeRatio)
bench.style.setProperty('--glass-fade',glassFade)
bench.style.setProperty('--hud-fade',hudFade)
modelCanvas.style.filter=q>.71&&q<1?'blur('+((q-.71)*35)+'px)':''

let ready=t===1&&!travelling&&!exiting&&q===0
explore.style.visibility=ready?'visible':'hidden'
bench.style.opacity=q>.60?1:0
if(q<1)renderer.render(world,rideCam)
if(ready)labels()
}
function toOcular(enter){
if(travelling||exiting||progress!==1||panel.hidden||labId!==2)return
cancelAnimationFrame(orbitAnim)
travelling=true
if(enter){
if(selectedPart)setPart(null)
playClip();bench.scrollTop=0
}else{if(bench.classList.contains('fullFrame'))rawFrame(false);film.pause();bench.scrollTop=0}
panel.classList.remove('viewing');panel.classList.add('flying')
const ts=performance.now()
function fly(now){
let f=clamp((now-ts)/(enter?1480:1080))
nearEye=enter?smooth(f):1-smooth(f)
if(f===1){travelling=false;panel.classList.remove('flying');panel.classList.toggle('viewing',enter);syncMicro()}
renderScope()
if(f<1)requestAnimationFrame(fly)}
requestAnimationFrame(fly)}
function allowOrbit(){return labId===2&&progress===1&&!exiting&&!travelling&&!nearEye&&!panel.hidden}
if(renderer){
modelCanvas.addEventListener('pointerdown',e=>{
if(!allowOrbit()||!e.isPrimary)return
cancelAnimationFrame(orbitAnim)
activeDrag={id:e.pointerId,x:e.clientX,y:e.clientY,a:azimuth,p:pitch,moved:false}
modelCanvas.setPointerCapture(e.pointerId)})
modelCanvas.addEventListener('pointermove',e=>{
if(!allowOrbit())return
if(!activeDrag){if(e.pointerType==='mouse')modelCanvas.style.cursor=hitScope(e)?'pointer':'grab';return}
let d=activeDrag,dx=e.clientX-d.x,dy=e.clientY-d.y
if(d.id!==e.pointerId||Math.hypot(dx,dy)<5&&!d.moved)return
d.moved=true;azimuth=d.a+dx*.012;pitch=Math.max(.085,Math.min(1.12,d.p+dy*.006));renderScope()})
modelCanvas.addEventListener('pointerup',e=>{
if(!activeDrag||activeDrag.id!==e.pointerId)return
let tap=!activeDrag.moved;activeDrag=null
if(tap&&allowOrbit())setPart(hitScope(e))})
modelCanvas.addEventListener('lostpointercapture',()=>activeDrag=null)}
$('dismiss').onclick=()=>setPart(null)
$('homeView').onclick=()=>{
if(!allowOrbit())return
cancelAnimationFrame(orbitAnim);setPart(null)
let a=azimuth,p=pitch,d=-.38-a,ts=performance.now()
function resetView(now){let t=smooth(clamp((now-ts)/540));azimuth=a+t*Math.atan2(Math.sin(d),Math.cos(d));pitch=mix(p,.35,t);renderScope();if(t<1)orbitAnim=requestAnimationFrame(resetView)}
orbitAnim=requestAnimationFrame(resetView)}
$('toEye').onclick=()=>toOcular(true)
$('microBack').onclick=()=>toOcular(false)
$('putBack').onclick=leave
bench.onscroll=()=>{if(nearEye===1)renderScope()}

function launchFromHash(){if(['#microscope','#lesson3'].includes(location.hash)&&panel.hidden)requestAnimationFrame(()=>{
opened=true;spread=2;zoom=1;off=0;ui();render();if(location.hash!=='#lesson3')enterLab(...hotspot())})}
if(bookPhoto.complete)setTimeout(launchFromHash,0);else {
bookPhoto.addEventListener('load',launchFromHash,{once:true});bookPhoto.addEventListener('error',launchFromHash,{once:true})}

