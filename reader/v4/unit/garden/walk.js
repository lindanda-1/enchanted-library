// Named buttons and touches in the picture use the same routes and discoveries.
function gardenWalk({layer,village,scene,eye,THREE,paint,on,sounds,save,saved,reduced,bookPage,replay}){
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
    caption('祖父的园子','点一处，或牵着我走。走到哪里，哪里就有颜色。',[['重听导读',replay]]);
  }
  function active(a){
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
    caption('祖父笑了','谷穗有芒。铲错了苗，祖父却慢慢教我认，换了你，会怎样教我？',[['再认一次',()=>visit('grain')]]);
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
      caption('花丛醒了','和我一起看蝴蝶飞。留心原文，后来让我丢下黄瓜的是哪只小虫？',[['去追蜻蜓',()=>visit('dragon')]]);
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
  let hold;
  const project=v=>v.applyMatrix4(village.art.matrixWorld).project(eye);
  function at(x,y,z){
    const p=project(new THREE.Vector3(x,y,z));
    return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2];
  }
  function point(e){
    const [x0,y0]=at(0,0,0),[x1]=at(650,0,0),[,y1]=at(0,0,300);
    return [650*(e.clientX-x0)/(x1-x0),300*(e.clientY-y0)/(y1-y0)];
  }
  function pick(e){
    const hit=(x,y,z,r)=>{
      const [u,v]=at(x,y,z);
      return Math.hypot(e.clientX-u,e.clientY-v)<Math.max(30,r*Math.min(innerHeight*.69,innerWidth*.48)/1000);
    };
    if(hit(...village.dragon.position.toArray(),113)){
      if(w.action==='dragon')catchUp();else visit('dragon');
    }else if(hit(-79,81,358,119)){
      if(w.action==='pail')water();else visit('pail');
    }else if(hit(480,161,90,150)||hit(722,145,103,132)){
      if(w.action==='grain')grain(e.clientX<at(592,152,93)[0]);else visit('grain');
    }else{
      const [x,z]=point(e);
      if(x< -365)visit('butterfly');
      else if(x>355)visit('grain');
      else{active('');move(x,z);idle();}
    }
  }
  on(scene,'pointerdown',e=>{
    if(!w.active||w.memory||!e.isPrimary)return;
    scene.setPointerCapture(e.pointerId);
    const [tx,ty]=at(-79,90,358);
    const lifting=w.action!=='pail'&&Math.hypot(tx-e.clientX,ty-e.clientY)<maxReach();
    if(lifting)visit('pail');
    hold={x:e.clientX,y:e.clientY,lifting,water:w.action==='pail'&&e.clientY>at(0,380,0)[1]&&Math.abs(tx-e.clientX)<maxReach()*2.65};
    function maxReach(){return Math.max(27,Math.min(innerWidth,innerHeight)*.082);}
  });
  on(scene,'pointermove',e=>{
    if(!hold||!e.isPrimary||!w.active)return;
    if(Math.hypot(hold.x-e.clientX,hold.y-e.clientY)<6&&!hold.drag)return;
    hold.drag=true;
    if(hold.water){
      w.fill=Math.max(0,Math.min(1,(hold.y-e.clientY)/Math.min(155,innerWidth*.24)));paint();
    }else{
      active('');const [x,z]=point(e);move(x,z);
      if(x< -360){stamp('butterfly');caption('花开了','跟着蝴蝶找找，菜园里还有哪种会飞的小虫？');}
      else caption('我自己走','跟着手指，去看看园子的另一头。');
    }
  });
  on(scene,'pointerup',e=>{
    if(!hold||!e.isPrimary)return;
    if(!hold.drag&&hold.lifting){hold=null;return;}
    if(!hold.drag)pick(e);
    else if(hold.water){if(w.fill>.26)water();else{w.fill=0;paint();}}
    else if(w.tx>362)visit('grain');
    hold=null;
  });
  on(scene,'lostpointercapture',()=>{if(hold){hold=null;w.fill=0;paint();}});
  return {
    activate(ok){
      hold=null;w.active=ok;desk.hidden=!ok;
      if(!ok){w.memory=false;return;}
      active('');el('#gardenAfter').hidden=true;el('#gardenStory').hidden=false;idle();
    },
    dispose(){hold=null;desk.remove();}
  };
}
