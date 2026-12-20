let origin,unit,exiting=false
function hotspot(){return screen([W*.5,.1,0])}
function enterLab(x,y){if(spread>=4)return atlas.enter(x,y);
let [a,b]=hotspot()
if(Math.abs(x-a)>a-cw/2||Math.abs(y-b)>Math.abs(screen([W*.5,.1,D*.29])[1]-b))return false
if(!renderer){$('tip').textContent='实验需要支持 WebGL 的浏览器';return true}
if(spread===3){onion.enter();return true}origin=[a,b];labId=spread;variant=0;moved=switched=false;lx=ly=0;configure(labId);specimen()
range.min=[10,61,0][labId];range.max=[85,68,100][labId];range.value=[30,62,20][labId]
$('lesson').textContent=names[labId];$('measure').textContent=['物距','镜距','调焦'][labId]
$('guide').textContent=['拖动放大镜观察叶脉 · 焦距 10 cm','物距 3 cm · 物镜焦距 2 cm · 目镜焦距 1 cm','拖动仪器旋转 · 拖动视野移动切片'][labId]
panel.hidden=false;progress=0;if(labId===2)beginMicro();else {discovery.begin();card.visible=false;leafPage(true)}animateLab(1);sound(.32);return true}
function animateLab(dir){
let start=performance.now(),from=progress
function step(t){let f=clamp((t-start)/(labId===2?(dir>0?1180:870):950));progress=mix(from,dir>0?1:0,smooth(f));paint();if(f<1)requestAnimationFrame(step);else if(dir<0){panel.hidden=true;if(labId===2)restorePaper();else leafPage(false);if(bookPending)bookPhoto.onload();panel.classList.remove("micro","learning","blueprints");exiting=false;ui()}}
requestAnimationFrame(step)}
function leave(){if(journal.open){journal.close();return}if(labId>=4){atlas.exit();return}if(labId===3){if(!$('license4').open)onion.exit();return}if(labId===2){if(travelling)return;if(nearEye){toOcular(false);return}if(selectedPart)setPart(null);cancelAnimationFrame(orbitAnim)}if(progress<1||exiting)return;exiting=true;film.pause();grab=null;animateLab(-1);sound(.22)}
function paint(){if(labId>=4){atlas.draw();return}if(labId===3){onion.draw();return}if(labId===2){syncMicro();return}
let i=labId,v=+range.value,m=i===0?100/(100-v):i===1?20/(70-v):3.7,blur=i===2?Math.abs(v-(variant?42:72))*.21:0
// Two thin lenses: f1=2 cm, u1=3 cm, v1=6 cm, f2=1 cm, separation 6.1–6.8 cm.
// Effective lateral magnification = -2/(7-d).

let ok=discovery.update(i,v,m)
if(ok&&!done[i]){done[i]=true;try{localStorage.microBook=JSON.stringify(done)}catch{}sound(.18,true)}
$('readout').textContent=i===2?v:(v/10).toFixed(1)+' cm'
$('result').textContent=i===2?(variant?'黑藻叶片':'洋葱表皮')+' · 模拟视野 · '+(blur<.8?'清晰':'虚焦'):(i?(variant?'箭头':'字母 F'):(variant?'秋叶':'绿叶'))+' · '+(i?'倒立':'正立')+'虚像  '+m.toFixed(2)+' ×'
let u=1536/5.8,r=1.18*u/m
brush.save();brush.fillStyle='#efe4bc';brush.fillRect(0,0,640,640);brush.filter='blur('+blur+'px)';if(i===1){brush.translate(640,640);brush.rotate(Math.PI)}
brush.drawImage(spec,768+lx*u-r,768-ly*u-r,2*r,2*r,0,0,640,640);brush.restore();discovery.reticle(brush);glass.needsUpdate=true
if(i<2){models[i].position.set(lx,ly,0);lenses[i].position.z=i?.6+(v-61)*.14:.14+v*.012;models[i].rotation.x=i?.37:.07}
tube.position.y=0
let w=innerWidth,h=innerHeight,t=progress;let side=h<=460&&w>=610;unit=Math.max(12,Math.min(w/(side?11.2:6.65),(h-(side?10:h<510?163:217))/6.4))
let size=Math.min(1.6,devicePixelRatio)
if(renderer.domElement.width!==Math.floor(w*size)||renderer.domElement.height!==Math.floor(h*size))renderer.setSize(w*size,h*size,false)
Object.assign(eyeLab,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});eyeLab.far=5000;eyeLab.position.z=2000;eyeLab.updateProjectionMatrix()
rig.scale.setScalar(mix(Math.abs(origin[0]-w/2)*.2,unit,t));rig.position.set((origin[0]-w/2)*(1-t),mix(h/2-origin[1],15,t)+45*Math.sin(t*Math.PI),0)
rig.rotation.set(mix(.79,i===1?.25:.045,t),-.45*Math.sin(t*Math.PI),0)
panel.style.opacity=Math.min(1,t*4);if(i<2){
let [ax,ay]=screen([W*.5,.123,0])
let goalX=unit*5.8/(2*(ax-w/2)*642/768),goalY=goalX*1.45
let sx=mix(1,goalX,t),sy=mix(1,goalY,t)
let tx=(w/2-ax)*sx*t-(side?w*.215:0)*t,ty=(h/2-ay)*sy*t-t*(side?0:23)
C.style.transform='translate('+tx+'px,'+ty+'px) scale('+sx+','+sy+')'
room.style.scale=1+t*.08
rig.position.x=(ax-w/2)*sx+tx
rig.position.y=(h/2-ay)*sy-ty+60*Math.sin(t*Math.PI)
rig.rotation.z=-.135*Math.sin(t*Math.PI)
models[i].position.z=.28*t
modelCanvas.style.filter='drop-shadow(3px '+Math.round(3+t*read('adjust')*.075)+'px 4px #2e24194d)'
};panel.querySelectorAll('section,footer').forEach(o=>o.style.opacity=Math.max(0,4*t-3))
renderer.render(world,eyeLab)}
range.oninput=paint;$('back').onclick=leave;$('sample').onclick=()=>{variant^=1;switched=true;specimen();leafPage(true);paint()}
panel.onpointerdown=e=>{if(labId>=2||e.target!==renderer.domElement||progress<1)return;grab=[e.clientX,e.clientY,e.clientX<innerWidth/2];panel.setPointerCapture(e.pointerId)}
panel.onpointermove=e=>{if(!grab)return;let dx=(e.clientX-grab[0])/unit,dy=(grab[1]-e.clientY)/unit;grab[0]=e.clientX;grab[1]=e.clientY
if(labId===2&&grab[2])scope.rotation.y+=dx;else{lx=Math.max(-1.7,Math.min(1.7,lx+dx));ly=Math.max(-1.7,Math.min(1.7,ly+dy));if(Math.hypot(lx,ly)>.18)moved=true}paint()}
panel.onpointerup=panel.onpointercancel=()=>grab=null
addEventListener('resize',()=>{if(!panel.hidden)paint()})
