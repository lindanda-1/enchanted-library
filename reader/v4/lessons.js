// Original companion pages for the online edition. Local textbook pixels stay untouched.
const drawings=new Map();
function src(n,b){
  if(b.pdf)return texture(b,n).url;
  if(!b.sample)return storedPage(n,b);
  const id=b.key+n;
  if(!drawings.has(id)){
    const c= n===1?studio.cover(b.key==='yw'?1:2):lessonPage(b,n);
    drawings.set(id,c.toDataURL('image/jpeg',.96));
  }
  return drawings.get(id);
}
const poemLines=['草满池塘水满陂','山衔落日浸寒漪','牧童归去横牛背','短笛无腔信口吹'];
const serif='"Songti SC","STSong","Noto Serif CJK SC",serif';
function lessonPage(b,n){
  const c=document.createElement('canvas'), g=c.getContext('2d');
  c.width=768;c.height=1080;
  const poem=b.key==='yw', left=n===2, ink=poem?'#314f43':'#234a6a',gold=poem?'#aa4926':'#146f82';
  g.fillStyle=poem?'#fcf6e5':'#f6fbff';g.fillRect(0,0,768,1080);
  function line(text,y,size,color=ink,bold=true){
    g.textAlign='center';g.font=(bold?'bold ':'')+size+'px '+serif;g.fillStyle=color;g.fillText(text,384,y,665);
  }
  line(poem?'拾 光 诗 笺    ·    五 年 级 下 册':'空 间 工 坊    ·    五 年 级 下 册',88,24,gold);
  g.fillStyle=ink+'60';g.fillRect(68,120,632,1);
  if(poem){
    line(left?'村  晚':'山是怎样“衔”住太阳的？',229,left?72:39);
    if(left){
      line('〔宋〕雷震',300,30,gold,false);
      poemLines.forEach((l,i)=>line(l+(i%2?'。':'，'),414+i*91,49,ink,false));
      g.save();g.translate(0,752);g.scale(1,.49);paintEvening(g,0);g.restore();
    }else{
      g.save();g.translate(48,289);g.scale(.875,.875);paintEvening(g,3);g.restore();
      line('看远山，听笛声，找找诗中的动词。',870,31,ink,false);
      line('轻触画面，走进诗里的黄昏',962,34,gold);
    }
  }else{
    line(left?'观察物体（三）':'正面一样，摆法也一样吗？',220,left?57:40);
    if(left){
      line('从正面看，你能看到几个正方形？',320,34,ink,false);
      for(let i=0;i<3;i++)blockIcon(g,248+i*93,535,90);
      line('把第四块藏到后面试试。',844,38);
      line('想一想，换个方向还能看见它吗？',920,31,gold,false);
    }else{
      for(let i=0;i<3;i++){
        g.fillStyle='#a5dbdf';g.strokeStyle=ink;g.lineWidth=3;
        g.fillRect(192+i*128,374,128,128);g.strokeRect(192+i*128,374,128,128);
      }
      line('正面图',575,30,gold);
      line('用 4 块小正方体摆出上图。',728,38);
      line('试着找出三种不同的摆法。',800,35,ink,false);
      line('轻触插图，开始搭积木',960,34,gold);
    }
  }
  studio.grain(g,ChalkSeed(b,n),4800);return c;
}
function ChalkSeed(b,n){return (b.key==='yw'?66:77)+n;}
function blockIcon(g,x,y,s){
  g.save();g.translate(x,y);g.scale(s/100,s/100);
  for(const [color,pts] of [['#9dd2d4',[[0,0],[100,0],[100,100],[0,100]]],['#d7f2eb',[[0,0],[44,-40],[144,-40],[100,0]]],['#539a9c',[[100,0],[144,-40],[144,60],[100,100]]]]){
    g.beginPath();for(const p of pts)g.lineTo(...p);g.closePath();
    g.fillStyle=color;g.fill();g.strokeStyle='#295365';g.lineWidth=2.5;g.stroke();
  }
  g.restore();
}
function paintEvening(g,t,sunset=.63) {
  const path=(d,ink)=>{g.fillStyle=ink;g.fill(new Path2D(d));};
  const oval=(x,y,a,b,ink)=>{
    g.fillStyle=ink;g.beginPath();g.ellipse(x,y,a,b,0,0,2*Math.PI);g.fill();
  };
  g.save();g.beginPath();g.rect(0,0,768,568);g.clip();
  const sky=g.createLinearGradient(0,0,0,568);
  ['#c9dad4','#ffdfad','#f7bb80','#a4bcab','#5d887d'].forEach((c,i)=>sky.addColorStop(i/4,c));
  g.fillStyle=sky;g.fillRect(0,0,768,568);
  for(let j=0;j<3;j++){
    if(j===1){
      oval(498,45+sunset*219,62,62,'#f9a35d50');
      oval(498,45+sunset*219,50,50,'#e66a36');
    }
    g.beginPath();g.moveTo(0,308);
    for(let x=0;x<=768;x+=2){
      const y=146+j*48+28*Math.cos(x*.016+2*j)+18*Math.sin(x*.042+j)+3*Math.sin(x*.19);
      g.lineTo(x,y);
    }
    g.lineTo(768,309);g.fillStyle=['#9aada775','#67897fcc','#3a645e'][j];g.fill();
  }
  for(let i=0;i<79;i++){
    const y=310+i*2.3;
    const w=(1+Math.sin(i*21))*(52-i*.45);
    g.fillStyle=i%3?'#ffe8aeae':'#e4825787';
    g.fillRect(498-w/2+Math.sin(i*14+t*2)*16,y,w,1.4);
    g.fillStyle='#fcf2d975';g.fillRect((i*239+t*13)%866-90,y,(i*153)%86+8,1.2);
  }
  for(let i=0;i<3;i++){
    const x=(i*47+48+t*13)%845-30,y=104+Math.sin(i*12+t)*20;
    g.save();g.translate(x,y);g.scale(1,1+.38*Math.sin(t*4+i));
    path('M-14 -4 Q-6 -5 0 1 Q6 -6 15 -6 Q6 -3 0 5 Q-7 -2 -14 -4','#46504a');g.restore();
  }
  path('M-10 403Q100 454 270 474T800 426V590H-10Z','#47694d');
  path('M-10 459Q331 543 792 458V590H-10Z','#253f37');
  g.save();g.translate(248+68*Math.sin(.29*t),455+4*Math.sin(3*t));g.scale(.92,.92);
  const ink='#252f2c';
  for(let i=0;i<4;i++) {
    g.save();g.translate([-65,-42,31,58][i],-11);g.rotate(.22*Math.sin(3*t+i*3.7));
    path('M-10 -12 L9 -14 L2 27 L7 55 L-2 55 L-10 26Z',ink);g.restore();
  }
  oval(0,-35,87,41,ink);
  path('M50 -62Q85 -87 110 -61L135 -32Q136 -14 107 -21L77 -30L56 -18ZM81 -71Q62 -94 74 -105Q72 -89 94 -78ZM100 -68Q131 -70 125 -96Q140 -67 101 -57ZM-72 -50Q-112 -69 -104 -5L-117 14Q-109 18 -99 9Q-99 -45 -72 -50',ink);
  oval(105,-54,2.8,2.8,'#f2e9c6');
  path('M-30 -76L-23 -110Q-4 -128 14 -110L42 -94L35 -85L15 -96L15 -70Z','#b44f31');
  path('M-31 -76L21 -75L39 -54L46 -26L33 -26L23 -50L-10 -61L-34 -39L-54 -35L-53 -44L-36 -52Z','#142d33');
  oval(-6,-131,17,19,ink);oval(-12,-151,8,7,ink);
  g.save();g.translate(6,-122);g.rotate(-.18+.06*Math.sin(t*5));g.fillStyle='#371d17';g.fillRect(0,0,73,5);
  g.fillStyle='#cf6041';g.fillRect(65,0,3,22);g.restore();
  path('M-12 -103L24 -126L30 -117L-4 -90Z','#d86b3e');g.restore();
  for(let i=0;i<210;i++){
    const x=(i*73)%776,h=12+36*(1+Math.sin(i*19));
    g.fillStyle=['#759166','#9baf6b','#436445'][i%3];g.beginPath();g.moveTo(x,570);
    g.quadraticCurveTo(x+5,556,x+10*Math.sin(t+i),568-h);g.lineTo(x+6,570);g.fill();
  }
  g.restore();
}

function startLesson(title,subject,controls) {
  workshop.innerHTML='<article class="course"><div class="courseTop"><button class="go" id="backPage">回书页</button><h2>'+
    title+'</h2><span>'+subject+'</span></div><div class="lessonGrid"><div id="picture"></div><section id="questions">'+controls+'</section></div></article>';
  $('backPage').onclick=leaveActivity;
  workshop.showModal();
}
const poemSteps=[
    ['陂（bēi）指池塘的岸。岸边长满青草，池水涨得与岸齐平。','两个“满”分别写什么？',['草和水','水和山'],0,'第一个写草茂盛，第二个写水涨满。'],
    ['山像一张嘴，轻轻衔住夕阳。寒漪（yī）是带着凉意的水波，山和落日都映入其中。','拖动滑块，让山峰刚好“衔”住落日。',[],0,'太阳有一部分藏到了山后，像被山含在嘴里。'],
    ['牧童赶着牛回家，随意地横坐在牛背上。读“横”时，想一想他的姿势。','把“横”换成“端坐”，会少了什么？',['山的高大','牧童的自在'],1,'一个“横”字，就让我们看见了牧童的悠闲。'],
    ['无腔是没有固定曲调。小牧童拿起短笛，想到哪儿就吹到哪儿。','诗的最后一句让你听到了什么？',['随口吹出的笛声','整齐的鼓点'],0,'前三句让我们看见乡村的黄昏，最后一句让黄昏有了声音。']
  ];
function openFlatPoem(){
  startLesson('村晚','宋 · 雷震',
    '<div id="verses"></div><div class="interpret"><p id="meaning"></p><b id="riddle"></b>'+
    '<div id="options"></div><p id="answer" aria-live="polite"></p></div>');
  $('picture').innerHTML='<canvas id="sunset" width="1536" height="1136" aria-label="牧童横坐在牛背上，远处夕阳落入山间"></canvas>'+
    '<label class="slider">日正高<input id="hour" aria-label="移动太阳" type="range" min="0" max="100" value="65">日落</label>';
  const g=$('sunset').getContext('2d');
  g.scale(2,2);
  let tick,now=0;
  function draw(time) {
    now=time;
    paintEvening(g,time/1000,Number($('hour').value)/100);
    if(!reduced.matches)tick=requestAnimationFrame(draw);
  }
  draw(0);
  disposeActivity=()=>cancelAnimationFrame(tick);
  const steps=poemSteps;
  let selected=0;
  const solved=new Set();
  function check(i,ok){
    if(ok)solved.add(i);
    $('answer').textContent=ok?steps[i][4]:'再看一眼画面，读读这一句。';
    if(solved.size===4)$('answer').textContent+='　四句都读懂了！试着看画背诗吧。';
    $('verses').children[i].classList.toggle('solved',solved.has(i));
  }
  function chooseLine(i){
    selected=i;
    for(const [j,btn] of Array.from($('verses').children).entries())btn.setAttribute('aria-pressed',i===j);
    const [note,question,answers,right]=steps[i];
    $('meaning').textContent=note;
    $('riddle').textContent=question;
    $('answer').textContent=solved.has(i)?steps[i][4]:'';
    $('options').replaceChildren();
    if(i===1&&!solved.has(i)){
      $('hour').value=18;
      paintEvening(g,now/1000,.18);
    }
    answers.forEach((label,j)=>{
      const btn=document.createElement('button');
      btn.textContent=label;
      btn.onclick=()=>check(i,j===right);
      $('options').append(btn);
    });
  }
  $('hour').oninput=e=>{
    const t=Number(e.target.value);
    paintEvening(g,now/1000,t/100);
    if(selected===1){
      if(t>=58&&t<=78)check(1,true);
      else $('answer').textContent=t<58?'再往山边移一点。':'太阳落得有点低了。';
    }
  };
  poemLines.forEach((l,i)=>{
    const btn=document.createElement('button');
    btn.textContent=l+(i%2?'。':'，');
    btn.onclick=()=>chooseLine(i);
    $('verses').append(btn);
  });
  chooseLine(0);
}
function openBlocks(){
  if(!renderer){message('积木实验需要 WebGL');return;}
  startLesson('观察物体（三）','数学 · 空间工坊',
    '<h3>把第 4 块藏起来</h3><p>让正面看起来仍然只有并排的三个正方形。试试把橙色积木放在不同位置。</p>'+
    '<div id="projection" aria-label="当前正面图"></div><div id="positions"></div>'+
    '<p id="answer" aria-live="polite"></p><div class="score"><b id="found"></b><button id="restart">重新摆放</button></div>');
  $('picture').innerHTML='<div id="blockView"></div><div id="views"></div>';
  const display=new THREE.WebGLRenderer({antialias:true,alpha:true});
  const world=new THREE.Scene(),lens=new THREE.OrthographicCamera(-3,3,3,-3,.01,50);
  display.setPixelRatio(Math.min(devicePixelRatio,2));
  const area=$('blockView');
  area.append(display.domElement);
  const sun=new THREE.DirectionalLight(0xffedcf,2);
  sun.position.set(-4,7,4);
  world.add(new THREE.HemisphereLight(0xfffdf4,0xb5c7cb,2),sun);
  const floor=new THREE.GridHelper(8,8,0x83a09c,0xb5d2cb);
  floor.position.set(.5,-.51,.5);world.add(floor);
  function cube(x,orange=false){
    const block=new THREE.Mesh(new THREE.BoxGeometry(.988,.988,.988),
      new THREE.MeshStandardMaterial({color:orange?0xef9242:0x479a99,roughness:.56}));
    block.position.set(x,0,0);
    block.add(new THREE.LineSegments(new THREE.EdgesGeometry(block.geometry),new THREE.LineBasicMaterial({color:0x163d45})));
    world.add(block);
    return block;
  }
  [-1,0,1].forEach(x=>cube(x));
  const fourth=cube(0,true);
  const spots=[[-1,0,-1],[0,0,-1],[1,0,-1],[0,1,0],[2,0,0]];
  const found=new Set();
  let yaw=.54,pitch=.48,grab,anim;
  function renderView(){
    const aspect=area.clientWidth/(area.clientHeight||1),size=Math.max(2.1,2.56/aspect);
    display.setSize(area.clientWidth,area.clientHeight,false);
    Object.assign(lens,{left:-size*aspect,right:size*aspect,top:size,bottom:-size});
    lens.updateProjectionMatrix();
    lens.position.set(9*Math.sin(yaw)*Math.cos(pitch),.2+9*Math.sin(pitch),9*Math.cos(yaw)*Math.cos(pitch));
    lens.lookAt(0,.2,0);display.render(world,lens);
  }
  function view(a,p){
    const from=yaw,height=pitch,start=performance.now();
    cancelAnimationFrame(anim);
    function tick(t){
      const f=reduced.matches?1:smooth((t-start)/440);
      yaw=mix(from,a,f);pitch=mix(height,p,f);renderView();
      if(f<1)anim=requestAnimationFrame(tick);
    }
    tick(start);
  }
  for(const [text,a,p] of [['立体',.54,.48],['正面',0,0],['左面',-Math.PI/2,0],['上面',0,Math.PI/2-.00001]]){
    const btn=document.createElement('button');
    btn.textContent=text;btn.onclick=()=>view(a,p);$('views').append(btn);
  }
  function place(i,reset=false){
    const [x,y,z]=spots[i];
    fourth.position.set(x,y,z);
    // Orthographic front projection removes depth, then counts distinct cells.
    const front=new Set(['-1,0','0,0','1,0']);
    front.add(x+','+y);
    const hidden=front.size===3;
    if(hidden)found.add(i);
    $('projection').innerHTML='<small>正面图</small><div class="tiles"></div>';
    for(const key of front){
      const [col,row]=key.split(',').map(Number),square=document.createElement('i');
      square.style.gridColumn=col+2;square.style.gridRow=2-row;
      $('projection').lastChild.append(square);
    }
    $('answer').textContent=reset?'拖动模型转一转，再选一个位置。':hidden?
      (found.size===3?'三种都找到了！正面图看不出前后深度，所以相同的正面图可以有不同的摆法。':'正面看不见第 4 块了。换到上面看看，它藏在哪一列？'):
      '正面能看到 4 个正方形。想想哪一个方向会被挡住？';
    $('found').textContent='已找到 '+found.size+' / 3 种摆法';
    for(const [j,b] of Array.from($('positions').children).entries())b.setAttribute('aria-pressed',j===i);
    renderView();
  }
  ['左后方','中间后方','右后方','中间上方','最右侧'].forEach((label,i)=>{
    const b=document.createElement('button');b.textContent=label;b.onclick=()=>place(i);$('positions').append(b);
  });
  $('restart').onclick=()=>{found.clear();place(3,true);view(.54,.48);};
  area.onpointerdown=e=>{
    cancelAnimationFrame(anim);area.setPointerCapture(e.pointerId);
    grab=[e.clientX,e.clientY,yaw,pitch];
  };
  area.onpointermove=e=>{
    if(!grab)return;
    yaw=grab[2]+(e.clientX-grab[0])*.012;
    pitch=clamp(grab[3]+(e.clientY-grab[1])*.012,0,Math.PI/2-.00001);
    renderView();
  };
  area.onlostpointercapture=()=>{grab=null;};
  const observer=new ResizeObserver(renderView);
  observer.observe(area);
  place(3,true);
  disposeActivity=()=>{
    observer.disconnect();cancelAnimationFrame(anim);
    world.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
    display.dispose();display.forceContextLoss();
  };
}
