// The reader owns the book, audio context, and progress record. The moon owns
// one continuous visit. Inspection, free travel and close reading share a bookmark.
function moonUI({layer,n,scene,paint,on,sounds,ctx,saved,save,reduced,mode,bookPage}){
  const air=moonAmbience(ctx,n.ending);
  const scenes={
    page:['扉页','一轮明月，走过一生','看过那么多月亮，为什么独独忘不了故乡的那一轮？','走进月夜'],
    home:['山东西北部 · 大平原','苇坑边的夏夜','一眼望不到头的平地。来，坐到柳树下的草席上。','躺下数星星'],
    stars:['童年 · 草席','一颗，两颗……','拖动画面找星星，轻点一颗，把它点亮。','去古柳下'],
    willow:['童年 · 古柳','谁藏在柳枝里？','拖住树枝，轻轻摇一摇，再松手。看，知了落在哪里？','去苇坑边'],
    pond:['童年 · 苇坑','还有一个月亮','天上有一轮，另一轮藏在哪里？向上划，低头找一找。','低头看水'],
    dream:['入梦 · 想象画面','梦里的两轮月亮','拖动其中一轮，让天上的月亮和水里的重叠。','让月亮相遇'],
    scroll:['离乡 · 艺术长卷','六岁，离开故乡','向右拖开画卷。看看身边的风景，再看看那个人的背影。','看世界的月亮'],
    lake:['远行 · 一','瑞士莱芒湖','轻点泛舟，拖动环顾，双指或滚轮放大。从画面边缘横划可换景。','泛舟湖上'],
    dunes:['远行 · 二','非洲大沙漠','登上沙丘，往两边望一望。你能找到沙漠的尽头吗？','登上沙丘'],
    sea:['远行 · 三','辽阔的大海','轻触海面。月光落在波峰上，会变成什么形状？','迎着波浪'],
    peaks:['远行 · 四','巍峨的高山','沿着山脊向上走，看看云在头顶还是脚下。','登高望远'],
    choice:['远行 · 留影','你想把哪轮月亮带回家？','点一处地名，留下你最喜欢的月色。','去朗润园'],
    garden:['晚年 · 北京','朗润园的荷塘','窗前就是赏月胜地。低头轻点水里的月亮，看看老人心里藏着哪里。','低头看水'],
    return:['重回苇坑 · 回忆','故乡的小月亮','古柳还在。草席上数星星的那个孩子呢？','我的故乡'],
    port:['我的故乡 · 想象画面','玉环的月夜','如果有一天，你离开玉环，走得很远很远，见到月亮会想起谁？','写下我的回忆'],
    letter:['学习手记','我的故乡，也有一轮月亮','','保存手记']
  };
  const names=Object.keys(scenes),far=['lake','dunes','sea','peaks'],picks=[...far,'home'];
  const tags=['莱芒湖','沙漠','大海','高山','故乡'];
  const steps=[
    ['童年','向右拖动画卷，看六岁的孩子离开这片大平原。'],
    ['离乡','六岁离家。离开故乡，到外地生活，叫作“离乡背井”。'],
    ['济南','到了济南，才第一次看见山。之前那片平原，在身后了。'],
    ['北京','在北京求学，走过一个又一个月夜。'],
    ['欧洲','辗转各地，离家越来越远。“漂泊天涯”，你从哪里读出了远？'],
    ['朗润园','人老了，月亮还在。展开一生里见过的四幅月色吧。']
  ];
  const words=[
    '风光旖旎（yǐ nǐ）｜山色、湖光和灯火交织，柔和而美好。',
    '无边无垠（yín）｜沙丘一重又一重，目光走不到尽头。',
    '碧波万顷（qǐng）｜一片碧波铺向远方，写水面的辽阔。',
    '巍峨雄奇｜群峰高耸，气势不凡。把四处景色连起来读，听听排比的节奏。'
  ];
  const root=document.createElement('section');root.id='moonJourney';root.hidden=true;
  layer.append(root);
  const el=s=>root.querySelector(s);
  const lim=(x,l,h)=>Math.min(h,Math.max(l,x));
  const button=(text,id)=>'<button type="button" id="'+id+'">'+text+'</button>';
  const counted=new Set(),fingers=new Map();
  let active=false,free=false,done=false,stage=-1,spoken=false,draft,place,drag,pinch=0;
  let first=true,anchored=false,lastWorld='lake',voiceTimer;
  function caption(msg,title){
    if(title)el('h2').textContent=title;
    el('.moonLine').textContent=msg;
  }
  function updateStation(value){
    n.track=lim(+value,0,5);
    const i=Math.round(n.track);
    el('#year').value=n.track;
    if(i!==stage){
      if(stage>=0)air.effect('step');
      stage=i;
      el('.moonName').textContent='离乡 · 艺术长卷　'+(i+1)+' / 6';
      caption(steps[i][1],steps[i][0]);
      el('#year').setAttribute('aria-valuetext',steps[i][0]);
      root.querySelectorAll('[data-year]').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
    }
    paint();
  }
  function next(){
    visit(names[names.indexOf(n.id)+1]||'page');
  }
  function visit(id){
    if(!(id in scenes)||n.closing)return;
    const enter=['page','letter'].includes(n.id);
    const was=n.id;
    clearTimeout(voiceTimer);
    n.id=id;
    if(far.includes(id))lastWorld=id;
    const where=id==='choice'?(picks.includes(saved.moonPick)?saved.moonPick:lastWorld):
      [...far,'garden','scroll','port'].includes(id)?id:'home';
    Object.assign(n,{place:where,pan:0,tilt:0,zoom:1,aim:0,t:n.time,elapsed:0,
      go:0,travel:0,drag:0,echo:false,merged:false,splash:-20,shaken:-20,track:0});
    if(enter)n.enter=n.time;
    done=spoken=anchored=false;
    stage=-1;drag=null;fingers.clear();
    air.scene(id==='letter'?'off':id);
    const [label,title,line,action]=scenes[id];
    root.dataset.shot=id;
    const abroad=far.includes(id),prev=names[names.indexOf(id)-1];
    root.innerHTML=`<div class="moonInk"></div>
      <div class="moonTools">`+(free?button('选景','moonMap'):'')+
      (['page','letter','scroll','dream'].includes(id)?'':button('回正','levelMoon'))+`</div>
      <div class="moonScript"><div class="moonText"><div class="moonName">`+label+`</div>
      <h2>`+title+`</h2><p class="moonLine" aria-live="polite">`+line+`</p></div>
      <div class="moonActions">`+
      (prev?'<button id="moonPrev" aria-label="上一景">‹</button>':'')+
      (id==='willow'?button('摇柳枝','shakeTree'):'')+
      (id==='return'?button('听末句','sayLast')+(bookPage?button('看原文','lastPage'):''):'')+
      (id==='port'?button('换个地方','anotherPlace'):'')+
      (id==='stars'?button('点一颗','oneStar'):'')+
      (id==='home'?button('看苇坑','pondNow'):'')+
      (id==='garden'?button('抬头','lookUp'):'')+
      (id==='pond'?button('入梦','dreamNow'):'')+
      (id==='letter'?button('收回书页','moonClose'):'')+
      button(action,'moonAction')+
      (abroad?'<button id="worldNext" aria-label="下一景">›</button>':'')+`</div></div>`;
    const click=(q,fn)=>{const b=el('#'+q);if(b)b.onclick=fn;};
    click('moonAction',act);click('moonPrev',()=>visit(prev));click('moonMap',openMap);
    click('levelMoon',()=>{n.pan=n.tilt=0;n.zoom=1;paint();});
    click('pondNow',()=>visit('pond'));click('dreamNow',()=>visit('dream'));
    click('shakeTree',shake);click('oneStar',()=>star(innerWidth/2,innerHeight/2,true));
    click('worldNext',next);click('lookUp',()=>{n.tilt=n.pan=n.aim=0;n.zoom=1;el('#moonAction').textContent='低头看水';paint();});
    click('anotherPlace',()=>{place='';visit('letter');el('#myTown').focus();});
    click('moonClose',()=>layer.querySelector('#backPage').click());
    click('lastPage',bookPage);
    click('sayLast',()=>{if(sounds.silent)layer.querySelector('#poemSound').click();lastLine();});
    if(id==='stars'&&counted.size)starCount();
    if(id==='dream')dream();
    if(id==='scroll'){
      root.insertAdjacentHTML('beforeend',`<div class="moonYears"><input type="range" min="0" max="5" step=".01" value="0" id="year" aria-label="展开人生长卷"><div>`+
        steps.map(([s],j)=>'<button data-year="'+j+'">'+s+'</button>').join('')+'</div></div>');
      el('#year').oninput=e=>updateStation(e.target.value);
      root.querySelectorAll('[data-year]').forEach((b,j)=>b.onclick=()=>updateStation(j));
      updateStation(0);
    }
    if(id==='choice'){
      root.insertAdjacentHTML('beforeend','<div class="moonChoice">'+tags.map((name,i)=>`<button data-pick="`+picks[i]+`">`+name+'</button>').join('')+'</div>');
      root.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>choose(b.dataset.pick));
      if(picks.includes(saved.moonPick))choose(saved.moonPick,false);
    }
    if(id==='letter')letter();
    if(id==='return'&&reduced)voiceTimer=setTimeout(()=>{
      if(active&&!n.closing&&!spoken)lastLine();
    },3250);
    if(!reduced&&was!=='page'&&id!=='page')el('.moonInk').animate([{opacity:.8},{opacity:0}],{duration:id==='return'?1750:825,easing:'ease-out'});
    paint();
  }
  function choose(key,write=true){
    saved.moonPick=n.place=key;n.pan=n.tilt=0;n.zoom=1;
    if(write)save();
    root.querySelectorAll('[data-pick]').forEach(b=>b.setAttribute('aria-pressed',key===b.dataset.pick));
    caption('异乡越美，越衬出故乡在他心里的分量。他在月光里看见了什么？','我选了'+tags[picks.indexOf(key)]+'的月亮');
    paint();
  }
  function letter(){
    root.insertAdjacentHTML('beforeend',`<div class="moonLetter">
      <h3>我的故乡，也有一轮月亮</h3>
      <label>我熟悉的地方<input id="myTown" maxlength="30" placeholder="写一个你熟悉的地方"></label>
      <label for="myMoon">如果有一天你长大了，离家很远……看到月亮，会想起家乡的什么？哪件平常小事，最让你怀念？</label>
      <textarea id="myMoon" maxlength="650" placeholder="那天月亮出来了，我和……"></textarea>
      <span role="status">只保存在这台设备的浏览器里。</span></div>`);
    const town=el('#myTown'),memo=el('#myMoon');
    memo.value=draft??saved.moonLetter?.text??'';
    town.value=place??saved.moonLetter?.place??'玉环';
    memo.oninput=town.oninput=()=>{
      draft=memo.value;place=town.value;el('[role=status]').textContent='还没保存。';
    };
    for(const a of [memo,town])a.onkeydown=e=>e.stopPropagation();
  }
  function dream(){
    root.insertAdjacentHTML('beforeend','<div class="twins"><button aria-label="天上的月亮"></button><button aria-label="水里的月亮"></button></div>');
    const pair=[...root.querySelectorAll('.twins button')];
    for(const [j,b] of pair.entries()){
      b.onpointerdown=e=>{
        if(n.merged)return;
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        const other=pair[1-j].getBoundingClientRect(),r=b.getBoundingClientRect();
        pair.forEach(x=>{const a=x.getBoundingClientRect();x.style.animation='none';x.style.left=a.left+a.width/2+'px';x.style.top=a.top+a.height/2+'px';});
        b.onpointermove=p=>{
          b.style.left=lim(p.clientX,0,innerWidth)+'px';b.style.top=lim(p.clientY,0,innerHeight)+'px';
          if(Math.hypot(other.left+other.width/2-p.clientX,other.top+other.height/2-p.clientY)<r.width*.78)merge();
        };
        b.onpointercancel=b.onpointerup=()=>{b.onpointermove=null;};
      };
      b.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')merge();};
    }
  }
  function merge(){
    if(n.merged)return;
    n.merged=done=true;n.fused=n.time;
    root.querySelectorAll('.twins button').forEach(b=>{b.onpointermove=null;b.removeAttribute('style');});
    el('.twins').classList.add('together');
    el('.moonInk').classList.add('silver');
    air.effect('star');n.ripple(innerWidth*.5,innerHeight*.7);
    caption('有些风景，只看过几年，却会记住一辈子。','晶莹澄澈');
    el('#moonAction').textContent='展开长卷';
    paint();
  }
  function starCount(){
    caption('每天傍晚都想再来。这样喜欢，怎么也不厌倦，就是“乐此不疲”。','数到了 '+counted.size+' 颗星');
  }
  function star(x,y,fallback=false){
    let item=n.star(x,y);
    if(fallback&&(!item||counted.has(item.i))){
      for(let j=1;j<=65;j++){
        item=n.star((.16+(j*.419)%.68)*innerWidth,(.23+(j*.293)%.45)*innerHeight);
        if(item&&!counted.has(item.i))break;
      }
    }
    if(!item||counted.has(item.i))return;
    counted.add(item.i);n.mark(item.p);air.effect('star');starCount();paint();
  }
  function shake(){
    n.drag=0;n.shaken=n.time;
    air.effect('cicada');
    caption('明天黄昏还想来吗？一回又一回，玩得乐此不疲。','知了落下来了');
    paint();
  }
  function lookDown(){
    n.aim=1;n.tilt=n.pan=0;n.zoom=1;
    el('#moonAction').textContent=n.id==='pond'?'拨动水面':n.echo?'进入倒影':'轻点水月';
    if(n.id==='pond')caption('小时候，他觉得苇坑像一片大水，远处水雾茫茫。这个词叫“烟波浩渺”。','找到水里的月亮了吗？');
    paint();
  }
  function touchMoon(x,y){
    n.ripple(x,y);air.effect('splash');paint();
    const dist=n.reflection?Math.hypot(n.reflection[0]-x,n.reflection[1]-y):0;
    if(dist>Math.max(55,innerHeight*.115)){
      if(!done)caption('顺着水里的银光找一找，试着碰一下那轮月亮。');
      return;
    }
    if(n.id==='pond'){
      done=true;
      caption('涟漪散去，天上的月亮与水里的倒影互相映照，格外有趣。','相映成趣');
      el('#moonAction').textContent='带着月亮入梦';
      el('#dreamNow').hidden=true;
    }else if(n.id==='garden'){
      if(n.echo){visit('return');return;}
      lookDown();n.echo=true;n.remember=n.time;
      caption('抬头看荷塘，低头看苇坑。借眼前的美景写出藏在心里的乡情，这叫借景抒情。','月光把故乡带来了');
      el('#moonAction').textContent='进入倒影';
    }
  }
  function lastLine(){
    if(!spoken)spoken=true;
    air.speak();
    caption('“月是故乡明，我什么时候能够再看到故乡的月亮啊！”','故乡的小月亮');
  }
  function act(){
    const id=n.id;
    if(far.includes(id)&&!done){
      done=true;n.go=1;air.effect(id==='dunes'||id==='peaks'?'step':'splash');
      caption(words[far.indexOf(id)]);el('#moonAction').textContent=id==='peaks'?'选一轮月亮':'下一处月色';
    }else if(id==='dream'&&!done)merge();
    else if((id==='garden'||id==='pond')&&!done){
      if(n.echo&&n.aim)visit('return');
      else if(!n.aim)lookDown();
      else touchMoon(...(n.reflection||[innerWidth*.5,innerHeight*.62]));
    }else if(id==='letter'){
      const text=el('#myMoon').value,place=el('#myTown').value;
      saved.moonLetter={text,place};
      el('[role=status]').textContent=save()?'已保存。下次从「自主探索」打开学习手记就能读到。':'未能保存，请先复制这段文字。';
    }else next();
    paint();
  }
  function openMap(){
    const old=el('.moonIndex');
    if(old){old.remove();return;}
    root.insertAdjacentHTML('beforeend','<div class="moonIndex" role="group" aria-label="选择月景">'+
      names.map((id,i)=>'<button data-shot="'+id+'" aria-pressed="'+(id===n.id)+'">'+
        ['书页月光','故乡苇坑','数星星','捉知了','寻找水月','梦中合月','人生长卷','莱芒湖','大沙漠','大海','高山','选月亮','朗润园','重回故乡','玉环渔港','学习手记'][i]+'</button>').join('')+'</div>');
    root.querySelectorAll('[data-shot]').forEach(b=>b.onclick=()=>visit(b.dataset.shot));
  }
  function tap(x,y){
    const id=n.id;
    if(id==='page'){visit('home');return;}
    if(id==='stars')star(x,y);
    if(id==='home'){
      if(x<innerWidth*.475)visit(y>innerHeight*.55?'stars':'willow');
      else visit('pond');
    }else if(id==='willow')shake();
    else if(id==='garden'||id==='pond'){
      if(n.lookAtPixel(x,y)||y>innerHeight*.52)touchMoon(x,y);
      else {n.aim=0;n.tilt=0;paint();}
    }else if(['sea','lake','port'].includes(id)&&n.lookAtPixel(x,y)){
      n.ripple(x,y);air.effect('splash');paint();
    }
  }
  function distance(){
    const [a,b]=fingers.values();
    return Math.hypot(a.x-b.x,a.y-b.y);
  }
  function zoom(scale){
    if(!active||['page','dream','letter','scroll'].includes(n.id))return;
    n.zoom=lim(n.zoom*scale,.81,2.14);paint();
  }
  on(scene,'wheel',e=>{if(active){e.preventDefault();zoom(Math.exp(-e.deltaY*.0013));}});
  on(scene,'pointerdown',e=>{
    if(!active||n.closing||e.button!==0)return;
    if(el('.moonIndex')){openMap();return;}
    const x=e.clientX,y=e.clientY;
    scene.setPointerCapture(e.pointerId);fingers.set(e.pointerId,{x,y});
    if(fingers.size>1){drag=null;pinch=distance();return;}
    drag={x,y,pan:n.pan,tilt:n.tilt,year:n.track,edge:far.includes(n.id)&&(x<innerWidth*.116||x>innerWidth*.884)};
  });
  on(scene,'pointermove',e=>{
    if(!active||!fingers.has(e.pointerId))return;
    const x=e.clientX,y=e.clientY;
    fingers.set(e.pointerId,{x,y});
    if(fingers.size>1){
      const d=distance();if(pinch>2)zoom(d/pinch);pinch=d;return;
    }
    if(!drag||drag.edge)return;
    const dx=(x-drag.x)/innerWidth,dy=(y-drag.y)/innerHeight;
    if(n.id==='scroll')updateStation(drag.year+dx*6);
    else if(n.id==='willow'&&drag.y<innerHeight*.75)n.drag=lim(5*(dx+dy),-1,1);
    else if(!['page','letter','dream'].includes(n.id)){
      n.pan=lim(drag.pan-dx*1.38,-.71,.71);
      n.tilt=lim(drag.tilt+dy*1.02,-.42,.42);
    }
    paint();
  });
  on(scene,'pointercancel',()=>{fingers.clear();drag=null;n.drag=0;paint();});
  on(scene,'pointerup',e=>{
    if(!fingers.delete(e.pointerId)||!drag||!active)return;
    const {x,y,edge}=drag,dx=e.clientX-x,dy=e.clientY-y;drag=null;
    if(edge&&Math.abs(dx)>Math.max(38,innerWidth*.08)&&Math.abs(dx)>Math.abs(dy)){
      visit(names[names.indexOf(n.id)+(dx>0?-1:1)]);
    }else if(Math.hypot(dx,dy)<9)tap(x,y);
    else if(n.id==='willow'&&y<innerHeight*.75)shake();
  });
  on(layer,'keydown',e=>{
    if(!active||e.target.closest('input,textarea,dialog'))return;
    if(e.key==='Escape'&&el('.moonIndex')){e.stopPropagation();openMap();return;}
    const step=({ArrowRight:1,ArrowLeft:-1})[e.key];
    if(step&&n.id==='scroll')updateStation(n.track+step);
    else if(step)n.pan=lim(n.pan+step*.084,-.71,.71);
    else if(e.key==='ArrowUp'||e.key==='ArrowDown')n.tilt=lim(n.tilt+(e.key==='ArrowUp'?.09:-.09),-.42,.42);
    else if(e.key==='+'||e.key==='-')zoom(e.key==='+'?1.1:.91);
    else return;
    e.preventDefault();paint();
  });
  n.tick=dt=>{
    if(!active||n.closing||el('.moonIndex'))return;
    if(n.id==='page'&&!free&&!reduced&&n.elapsed>7.8)visit('home');
    if(n.id==='return'&&!spoken&&n.elapsed>=3.25)lastLine();
    if(n.id==='return'&&!reduced&&n.elapsed>=13&&!anchored){
      anchored=true;caption('再读题目。开头和结尾都在说故乡的月亮。最舍不得的，还有哪个长大了的孩子？','首尾呼应');
    }
    n.travel=reduced?n.go:Math.min(n.go,n.travel+dt*.326);
  };
  return {
    activate(i){
      active=n.enabled=i>=4;free=i===5;
      layer.classList.toggle('moonWalk',active);
      root.hidden=!active;
      air.pause(!active);
      if(!active){fingers.clear();drag=null;return;}
      if(first){first=false;visit('page');}
      else if(el('.moonIndex'))el('.moonIndex').remove();
      let map=el('#moonMap');
      if(!map){
        el('.moonTools').insertAdjacentHTML('afterbegin',button('选景','moonMap'));
        map=el('#moonMap');map.onclick=openMap;
      }
      map.hidden=!free;
      if(free)openMap();
      paint();
    },
    reading(){
      if(['home','stars','willow'].includes(n.id))return 1;
      if(far.includes(n.id)||['choice','scroll'].includes(n.id))return 2;
      return ['garden','return','port','letter'].includes(n.id)?3:0;
    },
    mute:flag=>air.mute(flag),
    stop(){n.closing=true;air.pause(true);},
    dispose(){clearTimeout(voiceTimer);air.dispose();layer.classList.remove('moonWalk');n.tick=null;root.remove();}
  };
}
