// Named buttons and touches in the picture use the same routes and discoveries.
function gardenWalk({layer,village,scene,paint,on,sounds,save,saved,reduced,bookPage,replay}){
  const w=village.walk;
  const desk=document.createElement('section');
  desk.id='summerWalk';
  desk.innerHTML=`
    <div id="gardenStory">
      <div class="garden-caption" aria-live="polite"><b></b><span></span></div>
      <div id="tryGarden"></div>
      <div id="gardenPlaces" aria-label="园里去处">
        <button data-place="butterfly">花丛</button><button data-place="grain">辨谷穗</button>
        <button data-place="dragon">追蜻蜓</button><button data-place="pail">扬水</button>
        <button data-place="memory">多年以后</button>
      </div>
    </div>
    <div id="gardenAfter" hidden>
      <small>长大以后　·　读后想象</small>
      <strong>园子还在，祖父呢？</strong>
      <p>小时候，我把水扬上天，祖父由着我笑。长大后再想起那场“雨”，最想念的是谁？</p>
      <div><button id="gardenText">读第 7 页</button><button id="gardenWrite">写给祖父</button><button id="gardenAgain">回到夏天</button></div>
      <section hidden><textarea maxlength="480" rows="2" aria-label="写给祖父" placeholder="祖父，那天我……"></textarea><button id="gardenSave">存到本机</button><span role="status"></span></section>
    </div>`;
  layer.append(desk);
  const el=s=>desk.querySelector(s);
  const choices=el('#tryGarden'),places=el('#gardenPlaces');
  const buttons=Array.from(places.children);
  function caption(title,copy,actions=[]){
    if(!actions.length&&el('.garden-caption b').textContent===title)return;
    el('.garden-caption b').textContent=title;
    el('.garden-caption span').textContent=copy;
    choices.replaceChildren();
    for(const [label,fn] of actions){
      const b=document.createElement('button');b.textContent=label;b.onclick=fn;choices.append(b);
    }
    paint();
  }
  function stamp(a){
    w.visited.add(a);
    const b=buttons.find(b=>b.dataset.place===a);b?.classList.add('found');
    if(w.visited.size===4)buttons[4].classList.add('ready');
  }
  function idle(){
    caption('祖父的园子','拖动环顾，点小路走近，点花朵看花心。',[['细看植物',()=>inspect('sun')],['重听导读',replay]]);
  }
  function active(a){
    delete layer.dataset.plant;
    details.hidden=true;places.hidden=false;
    lens.choose(a);tools.hidden=a==='memory';
    w.action=a;w.since=w.now;w.fill=0;w.arrive=null;w.drop=-9;
    for(const b of buttons)b.setAttribute('aria-pressed',b.dataset.place===a);
  }
  function move(x,z,fn){
    w.tx=Math.min(655,Math.max(-674,x));
    w.tz=Math.min(275,Math.max(-119,z));
    if(reduced){w.x=w.tx;w.z=w.tz;fn?.();}
    else w.arrive=fn;
    paint();
  }
  function grain(isMillet){
    if(!isMillet){
      caption('再摸一摸','这株毛嘟嘟的，是狗尾草。找找哪株的谷粒旁伸出了细细的芒。',[['看看另一株',()=>grain(true)]]);
      return;
    }
    stamp('grain');
    caption('祖父笑了','谷穗有芒。铲错了苗，祖父却慢慢教我认，换了你，会怎样教我？',[['凑近看谷穗',()=>inspect('gold')],['再认一次',()=>visit('grain')]]);
  }
  function water(){
    if(w.action!=='pail')return;
    if(!reduced&&Math.hypot(w.tx-w.x,w.tz-w.z)>18){
      w.arrive=water;w.fill=0;return;
    }
    w.fill=0;w.drop=w.now;
    if(!sounds.silent)for(let i=0;i<6;i++)sounds.later(()=>sounds.note(i%4,.135,true),i*57);
    stamp('pail');
    caption('下雨啰！','祖父浇的是菜，我浇的是天。说说“扬”和“倒”，哪个让你看见了我的快乐？',[['再扬一次',water]]);
  }
  function catchUp(){
    w.flight++;w.caught=w.now;
    const [x]=village.target(w.now+1);
    if(!sounds.silent)sounds.note(3,.21,true);
    move(x*.83,157);
    if(w.flight>=3){
      stamp('dragon');
      caption('让它飞吧','我放下了黄瓜去追蜻蜓。园子里的花鸟虫子和我，愿意怎样就怎样。',[['再追一回',()=>{w.flight=0;visit('dragon');}]]);
    }else caption('蜻蜓又飞走了','看红红的身子和两对长翅膀。再点一次，跟它跑！',[['追过去',catchUp]]);
  }
  function visit(a){
    active(a);
    if(a==='memory'){
      w.memory=true;w.tx=w.x;w.tz=w.z;
      el('#gardenStory').hidden=true;
      el('#gardenAfter').hidden=false;
      el('#gardenText').focus({preventScroll:true});
      paint();return;
    }
    if(a==='butterfly'){
      move(-489,189,()=>stamp(a));
      caption('花丛醒了','和我一起看蝴蝶飞。留心原文，后来让我丢下黄瓜的是哪只小虫？',[['看花心',()=>inspect('sun')],['去追蜻蜓',()=>visit('dragon')]]);
    }
    if(a==='grain'){
      move(226,133);
      caption('哪一株是谷子？','祖父说，看看谷粒旁的细芒。点选园里的植株，或用下面两个按钮。',[['左边这株',()=>grain(true)],['右边这株',()=>grain(false)]]);
    }
    if(a==='dragon'){
      w.flight=0;w.caught=w.now;
      move(-316,132);
      caption('那儿有只大蜻蜓','点空中红色的蜻蜓，看看它会带我跑到哪儿。',[['追过去',catchUp]]);
    }
    if(a==='pail'){
      move(-204,225);
      caption('舀一瓢水','按住水瓢向上扬，再松手。听，小小的园子里下雨了。',[['扬上天',water]]);
    }
  }
  el('#gardenText').onclick=bookPage;
  el('#gardenAgain').onclick=()=>{
    w.memory=false;w.lo=-365;w.hi=377;w.x=w.tx=80;w.z=w.tz=94;
    el('#gardenStory').hidden=false;el('#gardenAfter').hidden=true;active('');idle();
  };
  el('textarea').value=saved.gardenLetter||'';
  el('#gardenWrite').onclick=()=>{el('#gardenAfter section').hidden=false;el('textarea').focus();};
  el('#gardenSave').onclick=()=>{
    saved.gardenLetter=el('textarea').value;
    el('#gardenAfter [role=status]').textContent=save()?'留在这台设备了。':'请先复制你的文字。';
  };
  for(const button of buttons)button.onclick=()=>visit(button.dataset.place);
  const lens=village.eyes;
  const flora=[
    ['sun','向日葵','花盘里挤着许多小花，找找螺旋的花纹。'],
    ['red','百日菊','从外层数到花心。里面和外面的花瓣，哪一圈更短？'],
    ['melon','黄瓜','找找幼瓜和卷须。卷须能缠住竹架，帮藤往上爬。'],
    ['gold','谷子','谷粒一簇簇挤在一起。找找谷粒旁伸出的细芒，看看穗子弯向哪里。'],
    ['brush','狗尾草','细密的刚毛围着小穗，像一把软刷子。对比谷粒的形状再认一次。']
  ];
  const details=document.createElement('div');
  details.id='specimens';details.hidden=true;
  details.innerHTML=flora.map(([k,title])=>'<button data-herb="'+k+'">'+title+'</button>').join('');
  places.after(details);
  const tools=document.createElement('div');
  tools.id='gardenTools';
  tools.innerHTML='<button id="bigger" aria-label="拉近">＋</button><button id="smaller" aria-label="拉远">−</button><button id="homeGarden" aria-label="回到园中">回中</button>';
  layer.append(tools);
  const expand=document.createElement('button');
  expand.className='paper';expand.id='gardenScreen';
  const root=document.documentElement;
  const native=document.fullscreenEnabled&&root.requestFullscreen;
  let own=false,quiet=false;
  function fullscreen(){
    const full=!!document.fullscreenElement||quiet;
    expand.textContent=full?'退出全屏':'全屏';
    expand.setAttribute('aria-pressed',full);
    layer.classList.toggle('wideGarden',quiet);
    if(!document.fullscreenElement)own=false;
    paint();
  }
  expand.onclick=async()=>{
    if(quiet||!native){quiet=!quiet;fullscreen();return;}
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else{await root.requestFullscreen();own=true;}
    }catch{quiet=true;}
    fullscreen();
  };
  on(document,'fullscreenchange',fullscreen);fullscreen();
  on(document,'keydown',e=>{
    if(e.key==='Escape'&&quiet){
      quiet=false;fullscreen();e.stopPropagation();
    }
  });
  layer.querySelector('#poemBar').append(expand);
  function inspect(id){
    active(id);
    details.hidden=false;places.hidden=true;
    layer.dataset.plant=id;
    const [,name,comment]=flora.find(([k])=>k===id);
    caption(name,comment,[['回到园中',home]]);
    for(const b of details.children)b.setAttribute('aria-pressed',b.dataset.herb===id);
  }
  function home(){active('');idle();}
  function step(dx,dz){
    if(w.action)home();
    lens.move(dx,dz);paint();
  }
  for(const b of details.children)b.onclick=()=>inspect(b.dataset.herb);
  tools.querySelector('#bigger').onclick=()=>zoomBy(1.25);
  tools.querySelector('#smaller').onclick=()=>zoomBy(.8);
  tools.querySelector('#homeGarden').onclick=home;
  function zoomBy(n){lens.closer(n);paint();}
  function enabled(){return w.active&&!w.memory&&!layer.querySelector('#evidence');}
  const fingers=new Map();
  let hold=null,space=0;
  function gap(){
    const [a,b]=[...fingers.values()];
    return Math.hypot(a.x-b.x,a.y-b.y);
  }
  function choosePoint(e){
    const id=lens.hit(e.clientX,e.clientY);
    if(id==='path'){
      delete layer.dataset.plant;details.hidden=true;places.hidden=false;
      w.action='';w.arrive=null;
      for(const b of buttons)b.setAttribute('aria-pressed','false');
      caption('沿着小路走','拖动画面环顾四周，点花或瓜藤，看看它长什么样。',[['细看植物',()=>inspect('sun')],['回到园中',home]]);
      return;
    }
    if(id==='dragon'){if(w.action==='dragon')catchUp();else visit('dragon');return;}
    if(id==='pail'){if(w.action==='pail')water();else visit('pail');return;}
    if(id==='grand'){
      active('grand');
      caption('祖父又笑了','我把谷穗当野草铲了，祖父会怎么跟我说呢？',[['和祖父一起辨谷穗',()=>visit('grain')],['回到园中',home]]);return;
    }
    if(id==='butterfly'){visit('butterfly');return;}
    if((id==='gold'||id==='brush')&&w.action==='grain'){grain(id==='gold');return;}
    if(id){inspect(id);return;}
    if(w.action==='pail')water();
  }
  on(scene,'pointerdown',e=>{
    if(!enabled()||e.button!==0)return;
    scene.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(fingers.size>1){hold=null;space=gap();w.fill=0;return;}
    hold={x:e.clientX,y:e.clientY,sy:e.clientY,water:w.action==='pail'&&e.clientY>innerHeight*.37};
  });
  on(scene,'pointermove',e=>{
    if(!fingers.has(e.pointerId)||!enabled())return;
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(fingers.size>1){
      const d=gap();if(d>=10&&space>=10)zoomBy(d/space);space=d;return;
    }
    if(!hold)return;
    const dx=e.clientX-hold.x,dy=e.clientY-hold.y;
    if(Math.hypot(dx,dy)<4&&!hold.drag)return;
    hold.drag=true;hold.x=e.clientX;hold.y=e.clientY;
    if(hold.water)w.fill=Math.max(0,Math.min(1,(hold.sy-hold.y)/Math.min(155,innerWidth*.27)));
    else lens.adjust(dx,dy);
    paint();
  });
  on(scene,'pointerup',e=>{
    if(hold&&enabled()){
      if(!hold.drag){if(hold.water)water();else choosePoint(e);}
      else if(hold.water){if(w.fill>.26)water();else w.fill=0;}
    }
    fingers.delete(e.pointerId);hold=null;paint();
  });
  function release(e){if(fingers.delete(e.pointerId)){hold=null;w.fill=0;paint();}}
  on(scene,'lostpointercapture',release);on(scene,'pointercancel',release);
  on(scene,'wheel',e=>{
    if(!enabled())return;
    e.preventDefault();zoomBy(Math.exp(-Math.sign(e.deltaY)*.12));
  });
  on(window,'keydown',e=>{
    if(!enabled()||e.ctrlKey||e.metaKey||e.altKey)return;
    const key=e.key.toLowerCase();
    const dir=({w:[0,.48],a:[-.53,0],s:[0,-.48],d:[.53,0]})[key];
    const angle=({arrowleft:[78,0],arrowright:[-78,0],arrowup:[0,60],arrowdown:[0,-60]})[key];
    if(dir)step(...dir);
    else if(angle){lens.adjust(...angle);paint();}
    else if(key==='+'||key==='=')zoomBy(1.25);
    else if(key==='-')zoomBy(.8);
    else if(key==='0')home();
    else return;
    e.preventDefault();
  });
  return {
    activate(ok){
      hold=null;fingers.clear();tools.hidden=!ok;w.active=ok;desk.hidden=!ok;
      if(!ok){delete layer.dataset.plant;w.memory=false;return;}
      active('');el('#gardenAfter').hidden=true;el('#gardenStory').hidden=false;idle();
    },
    dispose(){
      hold=null;fingers.clear();desk.remove();tools.remove();expand.remove();
      layer.classList.remove('wideGarden');delete layer.dataset.plant;
      if(own&&document.fullscreenElement===root)document.exitFullscreen().catch(()=>{});
    }
  };
}
