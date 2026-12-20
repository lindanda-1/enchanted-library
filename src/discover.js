// Shared markings in the printed illustration and the magnified field.
function leafPins(){return [[-1.04,-.54],[.34,.98],[1.32,.40]]}
function drawSample(p,i,choice){
 let u=1536/5.8
 p.save();p.translate(768,768)
 if(!i){
 leafPins().forEach(([x,y],k)=>{
 p.save();p.translate(x*u,-y*u)
 studio.dot(p,0,0,38,'#fffce2',6);studio.dot(p,0,0,31,'#aa5722',4)
 studio.dot(p,0,0,18,'#ffda74');studio.txt(p,'ABC'[k],0,9,25,'#5f3521')
 p.restore()})
 }else if(i===1){
 p.fillStyle='#0d263d';p.fillRect(-768,-768,1536,1536)
 for(let j=-16;j<=16;j++){p.fillStyle=j%4?'#265575':'#488493';p.fillRect(j*48,-768,1.5,1536);p.fillRect(-768,j*48,1536,1.5)}
 for(let j=0;j<4;j++){studio.dot(p,0,0,124+94*j,'#6dd8d6ab',3)}
 for(let j=0;j<96;j++){p.rotate(Math.PI/48);p.fillStyle=j%8?'#86dbd5':'#ffc76b';p.fillRect(-2,382,4,j%8?14:34)}
 p.fillStyle='#e6feff'
 if(choice){
 p.beginPath();p.moveTo(0,-38);p.lineTo(26,-3);p.lineTo(9,-3);p.lineTo(9,32);p.lineTo(-9,32);p.lineTo(-9,-3);p.lineTo(-26,-3);p.closePath();p.fill()
 }else studio.txt(p,'F',0,23,65,'#ffcb72')
 studio.dot(p,53,-45,9,'#ef854c')
 for(let j=0;j<8;j++){let a=j*Math.PI/4;studio.txt(p,String(j+1),224*Math.cos(a),224*Math.sin(a)+22,67,'#bee8d6')}
 }
 p.restore()
}
const discovery=(()=>{
 let count=0,levels=new Set(),quiz=false,glow=null
 let foot=panel.querySelector('footer'),target=$('goal'),extra=document.createElement('div')
 extra.id='scienceStep';foot.append(extra)
 function begin(){
 count=0;levels.clear();quiz=false;extra.replaceChildren()
 panel.classList.add('learning');panel.classList.toggle('blueprints',labId===1)
 $('sample').textContent=labId?'换图案':'换叶片'
 if(!labId){
 let b=document.createElement('button');b.textContent='找到标记后，按这里观察'
 b.onclick=()=>{
 if(progress!==1||exiting)return
 if(count===3){count=0;lx=ly=0;range.value=30;paint();return}
 let [x,y]=leafPins()[count]
 if(Math.hypot(lx-x,ly-y)>.23){target.textContent='把镜片中心对准金环 '+('ABC'[count])+'，再观察。';return}
 if(+range.value<67){target.textContent='已对准！增大物距，让虚像放大到至少 3 倍。';return}
 count++;burst();paint()
 };extra.append(b)
 }else{
 let strip=document.createElement('div');strip.id='opticStrip';strip.innerHTML='<i>物镜</i><em></em><i>目镜</i>';extra.append(strip)
 for(let i=0;i<2;i++){let b=document.createElement('button');b.textContent=i?'视野变窄':'视野变宽';b.onclick=()=>{if(levels.size!==2)return;if(!i){target.textContent='再看看边缘的数字。放大倍数提高后，能看见的范围更小。';return}quiz=true;burst();paint()};extra.append(b)}
 }}
 function burst(){if(reduced)return
 if(glow)glow.remove();glow=document.createElement('div');glow.id='spark';panel.append(glow)
 let a=glow.animate([{opacity:1,transform:'translate(-50%,-50%) scale(.12)'},{opacity:0,transform:'translate(-50%,-50%) scale(1.15)'}],{duration:625,easing:'ease-out'})
 let el=glow;a.onfinish=()=>el.remove();sound(.12,true)}
 function update(i,v,m){
 let h=$('guide')
 if(!i){
 let [x,y]=leafPins()[Math.min(2,count)],dx=x-lx,dy=y-ly,d=Math.hypot(dx,dy)
 let dir=['右','右上','上','左上','左','左下','下','右下'][(Math.round(Math.atan2(dy,dx)*4/Math.PI)+8)%8]
 let k=count===3
 h.textContent=k?'同一片叶子，放得越大，看到的范围越小。':'拖动镜片 · 焦距 10 cm · '+(d<=.23?'已对准标记':'向'+dir+'移动')
 target.textContent=k?'✓ 收集完三处叶脉标记':'金环 '+('ABC'[count])+'　'+count+' / 3　·　对准后放大到 3 倍'
 extra.firstChild.textContent=k?'重新探索':d<=.23&&m>=3?'记录金环 '+('ABC'[count]):'观察标记'
 return k
 }
 if(progress===1&&!exiting&&(v===66||v===68))levels.add(v)
 h.textContent='物距 3 cm · 物镜焦距 2 cm · 目镜焦距 1 cm'
 extra.firstChild.style.setProperty('--gap',(61+4*(v-61))+'%')
 let reached=levels.size===2
 target.textContent=quiz?'✓ 倍率越高，视野越窄':reached?'从 5 倍调至 10 倍，视野有什么变化？':'调镜距，找到 '+(levels.has(66)?'✓ ':'')+'5× 和 '+(levels.has(68)?'✓ ':'')+'10× 的倒像'
 for(let b of extra.querySelectorAll('button'))b.hidden=!reached||quiz
 return quiz
 }
 function reticle(g){
 g.save()
 for(let j=0;j<48;j++){g.translate(320,320);g.rotate(Math.PI/24);g.translate(-320,-320)
 g.fillStyle=j%6?'#fffef488':'#ffcf7b';g.fillRect(318,19,j%6?2:4,j%6?12:24)}
 g.strokeStyle='#fffcdbaa';g.lineWidth=2;g.beginPath();g.arc(320,320,66,0,Math.PI*2);g.stroke()
 let a=g.createLinearGradient(50,32,410,493);a.addColorStop(0,'#ffffff77');a.addColorStop(.36,'#ffffff00');a.addColorStop(1,'#00152b15');g.fillStyle=a;g.fillRect(0,0,640,640);g.restore()
 }
 return {begin,update,reticle}
})()
const journal=(()=>{
 const dialog=$('journal'),snap=$('capture'),rows=$('impressions'),hint=$('captureHint')
 let entries=[]
 try{let raw=JSON.parse(localStorage.microSketch||'[]');if(Array.isArray(raw))entries=raw.filter(e=>e&&plates[e.i]&&typeof e.pic==='string'&&e.pic.startsWith('data:image/jpeg;base64,')).slice(-6)}catch{}
 function refresh(){
 rows.replaceChildren()
 for(let e of entries){
 let figure=document.createElement('figure'),im=new Image(),desc=document.createElement('figcaption')
 im.src=e.pic;im.alt=plates[e.i][1]+'观察截图'
 desc.textContent=plates[e.i][1]+' · '+e.mag+'×　模拟视场 '+(180/e.mag).toFixed(2)+' mm'
 figure.append(im,desc);rows.append(figure)}
 let ok=!bench.classList.contains('fullFrame')&&film.readyState>=2&&read('lamp')>=16&&$('focusHint').textContent.includes('已合焦')
 snap.disabled=!ok
 hint.textContent=!ok?'请先回到模拟目镜，对亮并调焦，再记录画面。':'试着对同一样本拍下两种倍率，比较视野。'
 if(ok&&entries.some(e=>e.i===plate&&e.mag!==+parseInt($('power').textContent)))hint.textContent='换了物镜，视场直径也变了。再拍一张作比较。'
 $('notebook').textContent='手记 '+entries.length
 }
 $('notebook').onclick=()=>{refresh();dialog.showModal()}
 $('notebook').textContent='手记 '+entries.length
 $('closeJournal').onclick=()=>dialog.close()
 snap.onclick=()=>{
 refresh();if(snap.disabled)return
 let cv=document.createElement('canvas');cv.width=cv.height=216
 let c=cv.getContext('2d'),d=lens.getBoundingClientRect(),f=film.getBoundingClientRect(),k=216/d.width
 try{
 c.filter=film.style.filter.replace(/blur\([^)]+\)/,'');c.drawImage(film,(f.left-d.left)*k,(f.top-d.top)*k,f.width*k,f.height*k)
 let item={pic:cv.toDataURL('image/jpeg',.84),i:plate,mag:parseInt($('power').textContent)}
 entries.push(item);entries=entries.slice(-6);refresh();sound(.15,true)
 hint.textContent='✓ 记录了 '+plates[plate][1]+' · '+item.mag+'×，试着把倍率调到另一个档位。'
 try{localStorage.microSketch=JSON.stringify(entries)}catch{hint.textContent='已记录，当前浏览器仅能在本次阅读中保留。'}
 }catch{hint.textContent='此浏览器无法保存视频画面。'}
 }
 return dialog
})()
for(let j=0;j<32;j++){
 let d=document.createElement('i'),r=(1+j%4)*.9
 d.style.cssText='left:'+((j*31.7)%105)+'%;top:'+((j*41.7)%87)+'%;width:'+r+'px;height:'+r+'px;animation-delay:-'+(j*.33)+'s;animation-duration:'+(7+j%8)+'s'
 $('shine').append(d)}
