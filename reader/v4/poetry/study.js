// Lesson progress is keyed by the verified edition, independent of book position.
function verseStore(p){return 'shiguang.verse.'+p.edition+'.'+p.id;}
function verseRecord(p){
  try{return JSON.parse(localStorage.getItem(verseStore(p)))||{};}catch{return {};}
}
function verseComplete(p){return verseRecord(p).mask===15;}
function showVerses({layer,state,poem,leave,paint,village,time}){
  const sounds=verseSounds(), saved=verseRecord(poem);
  const prepared=sounds.prepare();
  const take={film:false,line:-1,progress:0};
  let lastLine=-2,stopAt=0,suspended=false,pausedAt=0;
  const defaults={...state,sunset:null},key=verseStore(poem);
  const full=i=>poemLines[i]+(i%2?'。':'，');
  const controls=new AbortController();
  const on=(el,event,fn)=>el.addEventListener(event,fn,{signal:controls.signal});
  let selected=0,mode=0,verseLevel=0,readingNow=false,toastTimer,stroke=null;
  let mask=(saved.mask|0)&15,melody=[],recording=false,lastBeat=0,playing=false;
  const titles=['逐句赏析','我的画卷','背诵挑战'];
  layer.innerHTML=`
    <div id="poetryScene" aria-label="拖动夕阳，点水面，或左右拖动观察诗境"></div>
    <div id="poemBar">
      <button id="backPage" class="paper">${icon('left')}收回书页</button>
      <div id="modes" role="group" aria-label="学习方式">${titles.map(title=>'<button>'+title+'</button>').join('')}</div>
      <button id="poemSound" class="paper" aria-label="朗读和环境音"></button>
    </div>
    <div id="cinema" hidden>
      <div id="inscription" aria-live="polite"><span id="movieLine"></span><span id="poetMark">雷震</span></div>
      <div id="cinemaTools">
        <button id="holdFilm">暂停</button>
        <div id="chapters" role="group" aria-label="按诗句选镜头"></div>
        <button id="skipFilm">自己探索 ›</button>
      </div>
    </div>
    <aside id="verseScroll"  aria-label="${poem.title}">
      <header class="verseTop"><h2>${poem.title}</h2><span class="seal">宋</span><span>雷震</span>
      <button id="readAll">朗读全诗</button></header>
      <div id="lessonBody"></div>
    </aside>
    <div id="verseHint" role="status"></div>
    <div id="sceneTip">点水面泛起涟漪　·　拖动落日</div>
    <button id="reveal" hidden>显示原诗</button>`;
  const body=$('lessonBody'),bar=$('modes'),paper=$('verseScroll'),scene=$('poetryScene');
  function tell(txt){
    clearTimeout(toastTimer);
    $('verseHint').textContent=txt;toastTimer=setTimeout(()=>$('verseHint').textContent='',3000);
  }
  function save(){
    saved.mask=mask;
    try{localStorage.setItem(key,JSON.stringify(saved));return true;}
    catch{tell('当前浏览器无法保存，作品可下载到设备。');return false;}
  }
  function btn(parent,text,handler,id){
    const b=document.createElement('button');b.textContent=text;b.onclick=handler;
    if(id)b.id=id;parent.append(b);return b;
  }
  function row(parent,cls='choices'){
    const r=document.createElement('div');r.className=cls;parent.append(r);return r;
  }
  function slider(parent,field,label,low=0,high=100,act=()=>{}){
    const box=document.createElement('label');
    box.className='verseSlider';box.textContent=label;
    const input=document.createElement('input');input.type='range';input.id=field;
    input.min=low;input.max=high;input.value=state[field];input.setAttribute('aria-label',label);
    input.oninput=()=>{state[field]=+input.value;act();paint();};
    box.append(input);parent.append(box);return input;
  }
  function soundIcon(){
    $('poemSound').innerHTML=icon(sounds.silent?'quiet':'loud');
    $('poemSound').setAttribute('aria-pressed',!sounds.silent);
  }
  function stop(){
    sounds.stop();readingNow=playing=suspended=false;
    if(take.film){
      take.film=false;take.line=-1;
      state.sunset=null;
      layer.classList.remove('cinematic');
      $('cinema').hidden=true;
      paper.inert=false;
      paint();
    }
    $('readAll').textContent='朗读全诗';
    body.querySelectorAll('.reading').forEach(b=>b.classList.remove('reading'));
  }
  function playFrom(t){
    suspended=false;
    $('holdFilm').textContent='暂停';
    if(!sounds.cue(t,stopAt)&&!sounds.silent)tell('声音未开启，可点暂停后继续播放。');
  }
  function read(lines,auto=false){
    if(readingNow&&!auto){stop();return;}
    stop();
    if(sounds.silent&&!auto){sounds.toggle();soundIcon();}
    readingNow=true;lastLine=-2;
    $('readAll').textContent='停止';
    const whole=lines.length===4;
    take.film=whole&&mode===0;
    if(take.film){
      layer.classList.add('cinematic');
      $('cinema').hidden=false;paper.inert=true;
      state.turn=0;
    }
    stopAt=reciteCues[lines.at(-1)+2];
    playFrom(whole?0:reciteCues[lines[0]+1]);
    sync();paint();
  }
  function sync(){
    if(!readingNow||suspended)return take;
    const t=sounds.position();
    if(t>=stopAt-.002){stop();return take;}
    const i=reciteCues.findIndex(c=>c>t)-2;
    take.progress=clamp((t-reciteCues[i+1])/(reciteCues[i+2]-reciteCues[i+1]));
    if(take.film){
      take.line=i;
      if(i<0)state.sunset=35;
      else if(i===0)state.sunset=35+6*smooth(take.progress);
      else if(i===1)state.sunset=reduced.matches?68:41+27*smooth(take.progress*1.26);
      else state.sunset=68;
    }
    if(i!==lastLine){
      lastLine=i;
      layer.dataset.cue=i;
      body.querySelectorAll('#verses button,.reciteLine').forEach((b,j)=>b.classList.toggle('reading',j===i));
      if(take.film){
        const label=$('movieLine');
        label.textContent=i<0?poem.title:poemLines[i];
        if(!reduced.matches)label.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:550,easing:'ease-out'});
        Array.from($('chapters').children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
        if(i===0||i===1)village.ripple({x:i===0?.17:.024,z:.04});
      }
      paint();
    }
    return take;
  }
  function pause(){
    if(!take.film)return;
    if(suspended){playFrom(pausedAt);return;}
    pausedAt=sounds.position();sounds.stop();suspended=true;
    $('holdFilm').textContent='继续';
  }
  on(document,'visibilitychange',()=>{if(document.hidden&&take.film&&!suspended)pause();});
  ['一','二','三','四'].forEach((v,j)=>{
    const b=btn($('chapters'),v,()=>{playFrom(reciteCues[j+1]);lastLine=-2;sync();paint();});
    b.setAttribute('aria-label',poemLines[j]);
  });
  $('holdFilm').onclick=pause;
  $('skipFilm').onclick=()=>{stop();$('readAll').focus({preventScroll:true});};
  function check(i,ok){
    if(i!==selected||mode!==0)return;
    const before=mask;
    if(ok){mask|=1<<i;save();}
    $('answer').textContent=ok?poemSteps[i][4]:'再想一想，能从画面里找到线索吗？';
    if(ok&&mask===15){
      $('answer').textContent+=' 四句都读懂了！';
      if(before!==15){tell('获得「村晚」研读印章');sounds.note(4);}
    }
    markLines();
    if($('answer').getBoundingClientRect().bottom>paper.getBoundingClientRect().bottom)
      paper.scrollTop=paper.scrollHeight;
  }
  function markLines(){
    if(!$('verses'))return;
    Array.from($('verses').children).forEach((b,i)=>{
      b.setAttribute('aria-pressed',selected===i);
      b.classList.toggle('solved',!!(mask&(1<<i)));
    });
    $('verseProgress').textContent=mask===15?'研读完成':mask.toString(2).replace(/0/g,'').length+' / 4';
    paper.classList.toggle('stamped',mask===15);
    $('nextVerse').textContent=selected===3?'背诵挑战 ›':'下一句 ›';
  }
  function tuneSun(){
    if($('hour'))$('hour').value=state.hour;
    if(mode===0&&selected===1){
      if(state.hour>=58&&state.hour<=78)check(1,true);
      else $('answer').textContent=state.hour<58?'再往山边移一点。':'太阳藏得太深了，往上移一点。';
    }
  }
  function select(i,listen=false){
    stop();recording=false;selected=i;
    const [note,question,answers,right]=poemSteps[i];
    $('meaning').textContent=note;
    $('riddle').textContent=question;
    $('answer').textContent=mask&(1<<i)?poemSteps[i][4]:'';
    const area=$('hands');
    area.replaceChildren();$('options').replaceChildren();
    if(i===0){
      const observe=()=>{
        $('answer').textContent=state.grass>76&&state.level>80?'草长得密，水涨到池边。读一读两个“满”。':'把水和草都调高，看看池塘边。';
      };
      slider(area,'grass','青草',15,100,observe);slider(area,'level','水位',5,100,observe);
    }
    if(i===1){
      state.ridge=100;state.turn=0;
      if(!(mask&2))state.hour=24;
      slider(area,'hour','落日',0,100,tuneSun);
    }
    if(i===2){
      const poses=row(area);
      function posture(side){
        state.side=side;
        Array.from(poses.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===Number(side)));
        paint();
      }
      btn(poses,'端坐',()=>posture(false));btn(poses,'横坐',()=>posture(true));posture(true);
    }
    if(i===3)flute(area);
    answers.forEach((label,j)=>btn($('options'),label,()=>check(i,j===right)));
    markLines();take.line=i;paint();
    if(listen&&!sounds.silent)read([i]);
  }
  function study(){
    body.innerHTML=`<div id="verses"></div>
      <div class="verseTools"><button id="readOne">听这一句</button><span id="verseProgress"></span><button id="nextVerse"></button></div>
      <section class="verseDetail"><p id="meaning"></p><div id="hands"></div><strong id="riddle"></strong>
      <div class="choices" id="options"></div><div id="answer" aria-live="polite"></div></section>`;
    poemLines.forEach((_,i)=>btn($('verses'),full(i),()=>select(i,true)));
    $('readOne').onclick=()=>{take.line=selected;read([selected]);};
    $('nextVerse').onclick=()=>selected===3?switchMode(2):select(selected+1,true);
    select(selected);take.line=-1;
  }
  function flute(area){
    const keys=row(area,'bamboo'),tools=row(area,'verseTools');
    function play(i){
      if(sounds.silent){sounds.toggle();soundIcon();}
      if(playing||readingNow)stop();
      sounds.note(i);
      if(!recording)return;
      const now=performance.now();
      melody.push([i,melody.length?clamp(now-lastBeat,120,1350):0]);lastBeat=now;
      if(melody.length>=32)record();
    }
    ['宫','商','角','徵','羽','高宫','高商'].forEach((n,i)=>{
      const b=btn(keys,'',()=>play(i));b.setAttribute('aria-label','吹奏'+n);
    });
    function record(){
      stop();recording=!recording;
      if(recording){melody=[];tell('点笛孔吹奏，最多保存 32 个音。');}
      else if(melody.length){
        saved.tune=melody;if(save())tell('小曲已保存在这台设备上');
      }
      rec.textContent=recording?'保存小曲':'录一段';
      replay.disabled=recording||!saved.tune?.length;
    }
    const rec=btn(tools,'录一段',record,'recordTune');
    const replay=btn(tools,'回放小曲',()=>{
      stop();
      let wait=0;playing=true;
      for(const [i,dt] of saved.tune){
        wait+=dt;
        sounds.later(()=>sounds.note(i),wait);
      }
      sounds.later(()=>playing=false,wait+620);
    },'playTune');
    replay.disabled=!saved.tune?.length;
  }
  function compose(){
    body.innerHTML='<h3>画一幅自己的村晚</h3><p>自由创作 · 调整山水和牧童的位置，左右拖动改变视角。</p><div id="studioSliders"></div>';
    const area=$('studioSliders');
    for(const args of [['hour','落日'],['level','水位'],['grass','青草',15],['ridge','山高',67,114],['wind','风力'],['path','牧童',-43,144]])slider(area,...args);
    const tools=row(body);
    btn(tools,'重置',()=>{Object.assign(state,defaults);compose();paint();});
    btn(tools,'收藏诗境',()=>{
      saved.work={...state};
      if(save()){tell('已收藏，下次可在「我的画卷」打开。');restore.disabled=false;}
    },'saveWork');
    const other=row(body);
    const restore=btn(other,'打开收藏',()=>{
      if(!saved.work)return;
      for(const k of Object.keys(defaults))state[k]=saved.work[k]??defaults[k];
      compose();paint();tell('已打开收藏的诗境');
    },'loadWork');
    restore.disabled=!saved.work;
    btn(other,'题诗下载',exportPainting,'downloadPoem');
  }
  function exportPainting(){
    // Render only the original diorama to the keepsake, excluding textbook pixels.
    const c=document.createElement('canvas');c.width=1560;c.height=1050;
    const g=c.getContext('2d'),sky=g.createLinearGradient(0,0,0,c.height);
    sky.addColorStop(0,'#d1e0d4');sky.addColorStop(.45,'#ffe0ab');sky.addColorStop(1,'#fcf1d3');
    g.fillStyle=sky;g.fillRect(0,0,c.width,c.height);
    try{
      const cam=new THREE.OrthographicCamera(-1.2,1.2,1.2*innerHeight/innerWidth,-1.2*innerHeight/innerWidth,.01,20);
      // Fit by the shorter side, including very wide phone screens.
      const aspect=innerWidth/innerHeight,hw=Math.max(1,aspect*.69);
      cam.right=hw;cam.left=-hw;cam.top=hw/aspect;cam.bottom=-cam.top;cam.updateProjectionMatrix();
      const look=village.root.position.clone();look.y+=.29;
      cam.position.copy(look).add(new THREE.Vector3(0,1.32,4));cam.lookAt(look);
      reading.visible=false;renderer.render(stage,cam);
      g.drawImage(canvas,912-hw*660,532-660*hw/aspect,hw*1320,hw*1320/aspect);
    }finally{reading.visible=true;paint();}
    g.strokeStyle='#94754e';g.lineWidth=2;g.strokeRect(27,27,1506,996);
    g.textAlign='center';g.fillStyle='#173e39';
    function column(text,x,y,size){g.font='600 '+size+'px '+serif;Array.from(text).forEach((v,i)=>g.fillText(v,x,y+i*size*1.29));}
    column('村晚',368,164,74);column('宋雷震',361,382,32);
    poemLines.forEach((l,i)=>column(l,278-i*63,196,43));
    g.fillStyle='#ad452b';g.fillRect(330,532,62,98);g.fillStyle='#fff6df';column('拾光',361,571,32);
    c.toBlob(blob=>{
      if(!blob){tell('无法生成画卷');return;}
      const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='我的村晚.png';a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    });
  }
  const hints=['草满 · 水满','山衔 · 寒漪','归去 · 横牛背','短笛 · 信口吹'];
  function recite(level){
    stop();verseLevel=level;paper.scrollTop=0;
    const stages=['跟读全诗','补回诗字','排好诗句','看景背诗','独立背诵'];
    const gaps=[['满','慢'],['衔','落'],['迎','横'],['信','随']];
    const correct=[0,0,1,0],indices=[1,1,4,4];
    body.innerHTML='<h3>第 '+(level+1)+' 关　'+stages[level]+'</h3>';
    const track=row(body,'gateTrack');
    stages.forEach((text,i)=>{
      const b=btn(track,String(i+1),()=>recite(i));b.setAttribute('aria-label',text);b.setAttribute('aria-pressed',i===level);
    });
    const task=row(body,'verseTask');
    let completed=false;
    const result=row(body,'taskResult');result.setAttribute('aria-live','polite');
    const tools=row(body);
    const next=btn(tools,'下一关 ›',()=>recite(level+1),'nextGate');
    next.hidden=level===4;
    if(level===0){
      poemLines.forEach((_,i)=>{const line=row(task,'reciteLine');line.textContent=full(i);});
      btn(tools,'跟读一次',()=>read([0,1,2,3]),'echo');
      result.textContent='跟着高亮的诗句，读出村庄的宁静与牧童的自在。';
    }else if(level===1){
      next.disabled=true;
      let i=0;
      function ask(){
        task.replaceChildren();
        const letters=Array.from(full(i));letters[indices[i]]='□';
        row(task,'reciteLine').textContent=letters.join('');
        const choices=row(task);
        gaps[i].forEach((opt,j)=>btn(choices,opt,()=>{
          if(j!==correct[i]){result.textContent='想一想这幅画。'+hints[i];return;}
          i++;result.textContent='已补回 '+i+' / 4 句';
          if(i<4)ask();
          else{next.disabled=false;task.textContent='四句都补对了。';}
        }));
      }
      ask();
    }else if(level===2){
      next.disabled=true;
      let order=0;
      row(task,'').textContent='按诗的顺序，依次点选四幅景象。';
      [2,0,3,1].forEach(i=>{
        const b=btn(task,['青草满池','远山含日','牛背归童','短笛随心'][i],()=>{
          if(i!==order){result.textContent='再想想，诗人接着写了什么？';return;}
          order++;b.textContent=order+'　'+full(i);b.disabled=true;
          result.textContent=order===4?'从池塘、青山，读到了牧童和笛声。':'排好 '+order+' / 4 句';
          if(order===4)next.disabled=false;
        });
      });
    }else{
      task.textContent=level===3?'屏幕会收起诗句。看着诗境，从池塘开始背一背。':'诗和画都会暂时隐去。背完后再展开原诗，自己对照。';
      const attempt=btn(tools,'开始背诵',()=>{
        stop();
        layer.classList.add('wordless');
        $('reveal').hidden=false;
        if(level===4){
          layer.classList.add('blind');
          village.root.userData.hidden=true;paint();
        }else if(!sounds.silent){
          [3,1,0,3,4].forEach((n,i)=>sounds.later(()=>sounds.note(n),330*i));
        }
        $('reveal').onclick=()=>{
          restoreText();
          task.replaceChildren();
          poemLines.forEach((_,i)=>row(task,'reciteLine').textContent=full(i));
          result.textContent='对照原诗，自评这次背诵。';
          attempt.textContent='再试一次';
          if(level===4&&!completed){
            completed=true;
            btn(tools,'我背对了',()=>{
              saved.recited=true;
              if(save())result.textContent='已记下本次自评。明天再来背一遍吧。';
            },'recited');
          }
        };
      },'tryRecite');
    }
  }
  function restoreText(){
    layer.classList.remove('wordless','blind');
    $('reveal').hidden=true;village.root.userData.hidden=false;paint();
  }
  function switchMode(i){
    stop();recording=false;mode=i;take.line=-1;paint();
    layer.dataset.mode=i;
    $('sceneTip').hidden=i===2;
    $('sceneTip').textContent=i===1?'左右拖动看山水　·　点击池塘看水波':'点水面泛起涟漪　·　拖动落日';
    $('readAll').hidden=i===1;
    Array.from(bar.children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    if(i===0)study();else if(i===1)compose();else recite(verseLevel);
    paper.scrollTop=0;
  }
  function hit(e){
    ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},eye);
    const pos=village.sunWorld().clone().project(eye);
    const size=Math.min(innerWidth*.102,innerHeight*.084);
    if(Math.hypot(e.clientX-(1+pos.x)*innerWidth/2,e.clientY-(1-pos.y)*innerHeight/2)<size+13)return 'sun';
    if(ray.intersectObject(village.animal,true).length)return 'calf';
    const water=ray.intersectObject(village.water,false)[0];
    if(water)return village.water.worldToLocal(water.point);
    return 'orbit';
  }
  on(scene,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||mode===2||take.film)return;
    const which=hit(e);
    scene.setPointerCapture(e.pointerId);
    stroke={x:e.clientX,y:e.clientY,which,angle:state.turn,hour:state.hour};
    if(which==='sun'&&mode===0&&selected!==1){
      select(1);state.hour=stroke.hour;$('hour').value=state.hour;paint();
    }
    if(typeof which==='object'){
      village.ripple(which);sounds.note(2,.24,true);paint();
    }
  });
  on(scene,'pointermove',e=>{
    if(!stroke||!e.isPrimary)return;
    const dx=e.clientX-stroke.x,dy=e.clientY-stroke.y;
    if(stroke.which==='sun'){
      state.hour=clamp(Math.round(stroke.hour+dy*100/Math.min(.43*innerHeight,.39*innerWidth)),0,100);
      tuneSun();paint();
    }else if(Math.abs(dx)>5){
      state.turn=clamp(stroke.angle+dx/innerWidth*1.3,-.37,.37);paint();
    }
  });
  on(scene,'pointerup',e=>{
    if(stroke?.which==='calf'&&Math.abs(stroke.x-e.clientX)<7&&mode===0){
      if(selected===3){sounds.note(Math.floor(Math.random()*5));}
      else select(3);
    }
    stroke=null;
  });
  on(scene,'lostpointercapture',()=>stroke=null);
  Array.from(bar.children).forEach((b,i)=>b.onclick=()=>switchMode(i));
  $('backPage').onclick=leave;
  $('readAll').onclick=()=>read([0,1,2,3]);
  $('poemSound').onclick=()=>{
    if(!take.film){stop();sounds.toggle();soundIcon();return;}
    const resume=suspended?pausedAt:sounds.position();
    sounds.toggle();soundIcon();
    if(take.film&&!suspended)playFrom(resume);
  };
  soundIcon();
  return {
    prepared,sync,get suspended(){return suspended;},
    ready(){switchMode(0);sounds.ambient();read([0,1,2,3],true);},
    stop(){stop();sounds.shutdown();},
    dispose(){
      controls.abort();clearTimeout(toastTimer);sounds.shutdown();
      layer.classList.remove('wordless','blind','verseReady','cinematic');
    }
  };
}
