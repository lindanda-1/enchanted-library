const activityPanel=(()=>{
const layer=$('paperLab'),art=$('storyArt'),g=art.getContext('2d'),slot=$('storyActions'),msg=$('storyAnswer'),guide=$('storyGuide'),title=$('storyTitle')
const wins=new Set()
try{JSON.parse(localStorage.paperWins||'[]').forEach(k=>wins.add(k))}catch{}
function completed(s,n){return wins.has(s+'-'+n)}
let pickup=1,n=0,p=0,closing=false,touch=null,selected=new Set(),parts=4,step=0,fold=0,angle=0,frame=0,tm=0,playing=true,answer=false,tween=null,tilt=0,target=0,elapsed=0
function btn(str,fn,cls=''){
 let b=document.createElement('button');b.textContent=str;b.className=cls;b.onclick=()=>{if(p===1&&!closing)fn(b)};slot.appendChild(b);return b}
function clear(){slot.replaceChildren();msg.textContent=''}
function success(text){
 clear();wins.add(subject+'-'+n);try{localStorage.paperWins=JSON.stringify([...wins])}catch{}
 title.textContent='✓ '+studio.lessons[subject][n]
 guide.textContent=text;msg.textContent='这一课已完成'
 btn('再玩一次',reset);btn(n?'放回书页':'下一课',()=>close(!n),'on');sound(.22,true)
}
function poem(){
 clear();let book=studio.poems[n]
 guide.textContent='第 '+(step+1)+' 句　'+studio.meaning[n][step]
 let order=n?[2,0,3,1]:[3,1,0,2]
 order.forEach(j=>{
 let b=btn(book[j+1],()=>{
 if(j!==step){msg.textContent=n?['先找阳光照在山峰上的景象。','哪句写出了远看的感觉？','找一个形容高度的数字。','最后一句把瀑布想象成了什么？'][step]:['开头写远处的群山。','接着看山间小路。','找出画面中唯一的人。','结尾点出江面上的雪。'][step];return}
 step++;sound(.12,true)
 if(step<4){poem();msg.textContent='接对了 · '+step+' / 4'}
 else{answer=true;clear();guide.textContent=n?'“三千尺”是准确的测量值吗？':'“孤舟”和“独钓”一起写出了什么？'
 btn(n?'是精确的高度':'热闹的渔村',()=>msg.textContent=n?'想想瀑布为什么又被比作银河。':'再看看雪中的江面，有几条船？')
 btn(n?'夸张地写出落差':'独自垂钓的寂静',()=>success(n?'“挂”写远看时的静，“飞”写近看时的动。试试读出动静的变化。':'“绝”和“灭”写四周的空寂，“孤”和“独”把视线引向江上的老翁。'))}
 },'verse');b.disabled=j<step})
 btn(playing?(n?'定格飞瀑':'定格雪景'):'继续',b=>{playing=!playing;b.textContent=playing?(n?'定格飞瀑':'定格雪景'):'继续'})
 btn('重排诗句',reset)
}
function pie(){
 clear();let goals=[[1,2],[3,4],[2,3]],goal=goals[step]
 guide.textContent='第 '+(step+1)+' 关　点扇形涂色，拼出 '+goal.join(' / ')+'。'
 for(let k of [4,6,8])btn(k+' 等份',()=>{parts=k;selected.clear();pie()},parts===k?'on':'')
 btn('清空',()=>{selected.clear();pie()})
 btn('验证分数',()=>{
 let a=selected.size
 if(a*goal[1]===parts*goal[0]){
 sound(.13,true);if(++step===3){success('分子和分母同时乘同一个非零整数，分数的大小不变。比如 2/3 = 4/6。');return}
 selected.clear();parts=step===1?8:4;pie();msg.textContent='正确！分母表示一共平均分了几份。'
 }else msg.textContent=parts*goal[0]%goal[1]?'试试换一种等分数，让每份都能完整涂色。':a*goal[1]<parts*goal[0]?'涂得还不够，再加一份试试。':'涂得多了，再点一次可以取消。'
 },'large')
}
function net(){
 clear();guide.textContent='拖动滑杆把纸片折成立方体，再左右拖动模型。哪一面与甲相对？'
 let slider=document.createElement('input');slider.type='range';slider.min=0;slider.max=100;slider.value=0;slider.setAttribute('aria-label','折叠角度');slot.append(slider)
 function set(v){fold=v;slider.value=100*v;msg.textContent='折起 '+Math.round(v*90)+'°　·　'+(v===1?'沿水平方向拖动模型':'也可以点「折好」')}
 slider.oninput=()=>{tween=null;set(slider.value/100)}
 function transition(to){tween={from:fold,to,start:performance.now(),set}}
 btn('展开',()=>transition(0));btn('折好',()=>transition(1));btn('转半圈',()=>{angle+=Math.PI})
 for(let i of [1,3,5])btn('乙丁己'[(i-1)/2]+' 面',()=>{
 if(fold<.97){msg.textContent='先把展开图折到 90°，看清各面的相对位置。';return}
 if(i===5){answer=true;success('甲和己不共用棱，它们是相对面。正方体有 6 个面、12 条棱和 8 个顶点。')}
 else msg.textContent='这个面和甲有一条公共棱，是相邻面。试试转半圈。'
 })
}
function reset(){
 step=fold=angle=tilt=target=elapsed=0;playing=true;answer=false;tween=null;parts=4;selected.clear()
 $('chapterTag').textContent=studio.titles[subject]+'   /   0'+(n+1)+'　·　'+(subject===1?studio.poems[n][0]:'几何工坊')
 title.textContent=studio.lessons[subject][n]
 if(subject===1)poem();else if(n)net();else pie()
}
function layout(){
 let rect=$('storyNote').getBoundingClientRect(),mobile=rect.width>cw*.64
 let w=mobile?cw:rect.left,h=mobile?rect.top:ch
 let span=Math.max(128,Math.min(w*.95,(h-50)*1.19,920)),mx=w*.51,my=h*.5+(mobile?21:5)
 let [ox,oy]=screen([pickup*W*.5,.092,0])
 let lift=Math.sin(Math.PI*p),x=mix(ox,mx,p),y=mix(oy,my,p)-span*.18*lift
 let width=mix(Math.abs(ox-cw/2)*1.73,span,p)
 art.style.width=width+'px';art.style.height=width*.81+'px';art.style.left=x-width/2+'px';art.style.top=y-width*.405+'px'
 art.style.transform='perspective(1100px) rotateX('+(47*(1-p)-lift*11)+'deg) rotateY('+(lift*26+tilt)+'deg)'
 let k=mix(1,Math.max(1.16,Math.min(2.28,span/Math.max(52,(ox-cw/2)*1.76))),p)
 C.style.transform='translate('+((mx-cw/2-(ox-cw/2)*k)*p)+'px,'+((my+span*.205-ch/2-(oy-ch/2)*k)*p)+'px) scale('+k+')'
 room.style.scale=1+p*.06;layer.style.opacity=clamp(p*4)
 $('storyNote').style.opacity=clamp(4*p-3)
}
function draw(){
 g.clearRect(0,0,1000,810);g.save()
 if(subject===1){
 g.translate(33,39);g.scale(1.21,1.21)
 studio.landscape(g,n,elapsed);g.lineWidth=6;g.strokeStyle='#f8e6ba';g.strokeRect(0,0,768,620)
 g.fillStyle='#663a24';for(let x of [-13,758]){g.fillRect(x,-7,25,634);g.fillStyle='#ae8852';g.fillRect(x,-14,25,18);g.fillRect(x,618,25,18);g.fillStyle='#663a24'}
 let a=studio.poems[n]
 for(let i=0;i<step;i++){g.save();g.shadowColor='#fffdf6';g.shadowBlur=5;studio.txt(g,a[i+1],n?541:225,64+46*i,33,'#122c2e',330);g.restore()}
 if(step===4){g.fillStyle='#a33a29';g.fillRect(664,232,48,48);studio.txt(g,'赏',688,268,32,'#fff9eb')}
 }else{
 g.translate(500,383)
 if(!n){
 studio.dot(g,0,0,321,'#fffaee');studio.dot(g,0,0,311,'#c99c57',3)
 studio.drawPie(g,parts,selected,277)
 g.fillStyle='#fdf4da';g.beginPath();g.roundRect(-136,322,272,80,40);g.fill();studio.txt(g,selected.size+' / '+parts,0,381,56,'#163c48')
 }else{
 let v=smooth(fold)
 g.translate(-103*(1-v),0);studio.cube(g,fold,(angle-.61)*v,mix(214,395,v),answer?5:-1)
 g.fillStyle='#fff5dc';g.beginPath();g.roundRect(-163,322,326,73,30);g.fill();studio.txt(g,fold===1?'旋转观察':Math.round(fold*90)+'°',0,373,40,'#214b60')
 }}
 g.restore()
}
function loop(now){
 if(layer.hidden)return
 let dt=Math.max(0,Math.min(.08,(now-tm)*.001));tm=now
 if(playing)elapsed+=dt
 if(tween){let f=clamp((now-tween.start)/800);tween.set(mix(tween.from,tween.to,smooth(f)));if(f===1)tween=null}
 tilt=mix(tilt,target,.2)
 if(now-lastDraw>32||p!==1){layout();draw();lastDraw=now}
 frame=requestAnimationFrame(loop)
}
let lastDraw=0
function rise(up,next=false){
 let start=performance.now()
 function cycle(t){
 let f=clamp((t-start)/(reduced?90:up?1040:750));p=up?smooth(f):1-smooth(f)
 if(f<1)requestAnimationFrame(cycle)
 else if(!up){
 cancelAnimationFrame(frame);layer.hidden=true;cacheKey="";room.style.scale=C.style.transform='';closing=false;ui();render();if(next)startTurn(1)
 }}
 requestAnimationFrame(cycle)
}
function close(next=false){if(p<1||closing||layer.hidden)return;closing=true;touch=null;sound(.4);rise(false,next)}
function hit(x,y){
 let [ax,ay]=screen([W*.5,.093,0]),a=Math.abs(ax-cw/2)
 if(Math.abs(Math.abs(x-cw/2)-a)>a*.92||Math.abs(y-ay)>a*.78)return false
 n=spread;pickup=x<cw/2?-1:1;reset();p=0;layer.hidden=false;cacheKey="";render();layer.style.setProperty('--ink',studio.leafInk[subject]);layer.style.opacity=0;tm=performance.now();layout();draw();rise(true);loop(tm);sound(.56);return true
}
$('foldScene').onclick=()=>close()
art.onpointerdown=e=>{
 if(p!==1||closing)return
 if(subject===2&&!n){
 let rect=art.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*1000-500,y=(e.clientY-rect.top)/rect.height*810-383
 if(Math.hypot(x,y)>308||step===3)return
 let j=Math.floor(((Math.atan2(y,x)+Math.PI*2.5)%(Math.PI*2))/(Math.PI*2)*parts)
 if(selected.has(j))selected.delete(j);else selected.add(j)
 msg.textContent='你涂了 '+selected.size+' 份，共 '+parts+' 份。';sound(.065,true);return
 }
 touch=[e.clientX,angle];art.setPointerCapture(e.pointerId)}
art.onpointermove=e=>{if(!touch)return;let dx=e.clientX-touch[0];if(subject===2)angle=touch[1]+dx*.018;else target=Math.max(-21,Math.min(21,dx*.09))}
art.onlostpointercapture=()=>{touch=null;target=0}
return {slot:()=>2*n+(pickup<0?-1:0),get active(){return !layer.hidden},hit,close,completed}
})()
