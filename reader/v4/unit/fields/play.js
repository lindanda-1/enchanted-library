// Only the book's existing lesson owns playback, sound, progress and input.
function farmUI({layer,n,scene,on,paint,sounds,ctx,spec,notes,mode,save,saved,reduced}){
  const root=document.createElement('section');root.id='farm';layer.append(root);
  const $=s=>root.querySelector(s),btn=(id,text)=>'<button type="button" data-farm="'+id+'">'+text+'</button>';
  const lines=spec.lines.map((l,i)=>l+(i%2?'。':'，'));
  const acts=['纸上初夏','昼出耘田','灯下绩麻','童孙未解','桑阴种瓜','一夏入诗'];
  const begin=[0,18,38,55,70,95],gates=[30,48,74];
  const tasks=['挖个浅坑','放入瓜子','轻轻盖土','浇一点水'];
  const album=['认桑叶','看禾苗','拈麻线','看瓜藤','问阿禾'];
  const keys=['tree','rice','flax','garden','girl'];
  const titles=['桑阴 · 树荫下的凉意','耘田 · 给禾苗让出阳光','绩麻 · 指头上的功夫','种瓜 · 从一粒种子开始','阿禾 · 我也想试一试'];
  const copy=[
    '看枝头，桑叶边缘像细细的锯齿，深紫色的是成熟的桑葚。一个“傍”字告诉我们，孩子就挨着这片树荫种瓜。',
    '稻种萌芽，长出秧苗，再分蘖、抽穗、结出稻谷。大人要除去抢水、养分和阳光的杂草。哪两个字让你感觉这一天特别长？',
    '剥取麻皮，处理后分出细纤维，用手接续搓捻成线，再把经线、纬线交错织成布。“各当家”写出每个人都担着一份活。',
    '瓜子发芽，抽藤、开花，再慢慢结瓜。诗里只写到“学种瓜”。后来结出的瓜，是我们把许多天浓缩成的想象。',
    '“早上呀，我差点拔了禾苗。后来，我跟小伙伴在桑树底下，种了一颗瓜子。你猜，明天一早，我最想去看什么？”\n阿禾是为这首诗创作的向导。'
  ];
  root.innerHTML=`
    <button id="farmTitle" aria-expanded="false">四时田园杂兴 <small>⌄</small></button>
    <nav id="farmMenu" hidden aria-label="选择章节与学习方式">
      <b>其三十一　·　宋　范成大</b>
      ${acts.map((s,i)=>btn('chapter'+i,s)).join('')}
      ${btn('about','诗人与组诗')}${btn('read','朗读全诗')}${btn('coach','词句精讲')}${btn('recall','背诵挑战')}${btn('study','逐句赏析')}${btn('collect','我的画卷')}
    </nav>
    <div id="farmSpots"></div><aside id="farmNote" hidden></aside>
    <div id="farmPoem" hidden>${lines.map((v,i)=>btn('line'+i,v)).join('')}</div>
    <div id="farmFoot">
      <div id="farmPrompt" role="status"></div>
      <div id="farmRail"><button id="farmPlay"></button>
      <b></b><input type="range" aria-label="夏日田园进度" min="0" max="95" step=".1" value="0">
      <time></time>${btn('next','下一幕 ›')}</div>
    </div>`;
  const title=$('#farmTitle'),menu=$('nav'),note=$('aside'),spots=$('#farmSpots'),prompt=$('#farmPrompt'),poem=$('#farmPoem');
  const rail=$('#farmRail'),play=$('#farmPlay'),slider=$('input'),mixer=farmAudio(ctx,n,sounds);
  let ready=false,active=false,playing=false,last=0,gate=-1,stopped=false,revision='',message='',then=0;
  let resume=false,detail=false,explore=false,drag=null,settled=0,studyLine=0,readAt=false;
  const enable=()=>{if(sounds.silent)layer.querySelector('#poemSound').click();ctx?.resume().catch(()=>{});};
  const chapter=()=>begin.findLastIndex(x=>x<=n.t);
  const seconds=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  const pin=(id,text,extra='')=>'<button data-spot="'+id+'" aria-label="'+text+'" class="'+extra+'">'+text+'</button>';
  function run(v){
    playing=v;last=performance.now();readAt=false;
    if(v)mixer.start();else mixer.stop();
    paint();
  }
  function closePanel(restart=true){
    menu.hidden=note.hidden=true;title.setAttribute('aria-expanded',false);detail=false;
    run(restart&&resume&&gate<0&&n.t<95);resume=false;revision='';
  }
  function hold(){
    if(menu.hidden&&note.hidden)resume=playing;
    menu.hidden=note.hidden=true;title.setAttribute('aria-expanded',false);
    run(false);detail=true;
  }
  function popup(heading,content,tools,where){
    hold();note.hidden=false;
    note.innerHTML='<header><b>'+heading+'</b>'+btn('close','收起')+'</header>'+content+'<footer>'+tools+'</footer>';
    const p=n.spots[where]||[innerWidth*.74,innerHeight*.45];
    note.classList.toggle('nearLeft',p[0]>innerWidth/2);
    note.style.setProperty('--center',Math.max(145,Math.min(innerHeight-145,p[1]))+'px');
    note.scrollTop=0;
  }
  function explain(i){
    studyLine=i;
    const r=notes.rows[i];
    popup(lines[i],'<p>'+r.sense+'</p>'+r.words.map(([k,p,d])=>'<div><strong>'+k+'</strong> <small>'+p+'</small>　'+d+'</div>').join('')+
      '<details><summary>'+r.ask+'</summary>'+r.why+'</details>',
      btn('speak','听诗句')+btn('listen','听讲解')+btn('more','下一句'),['rice','thread','girl','garden'][i]);
  }
  function visit(i){
    studyLine=[3,0,1,3,2][i];
    const action=[3,0,1,2,2][i];
    popup(titles[i],'<p>'+copy[i]+'</p><strong>'+lines[studyLine]+'</strong>',
      btn('speak','听诗句')+btn(i===4?'tale':'listen',i===4?'再听阿禾':'听讲解')+
      btn('line'+studyLine,'读注释')+btn('revisit'+action,['看桑树','再耘田','再绩麻','再种瓜','和她种瓜'][i]),keys[i]);
    if(!sounds.silent){if(i===4)mixer.voice(4);else sounds.cue(spec.cues[studyLine+1],spec.cues[studyLine+2]);}
  }
  function about(){
    popup('范成大与《四时田园杂兴》',
      '<p>南宋诗人范成大晚年住在苏州石湖。他把四季里的乡村见闻写成六十首组诗。“杂兴”（zá xìng）指随兴写下的诗。这一首写的是夏日农忙。</p>'+
      '<p>先找“昼”和“夜”，看一天有多忙。再看“儿女”和“童孙”，分清谁在干活，谁在学。孩子明明“未解”，却偏偏想“学”。这份天真和勤快里，藏着诗人对劳动者与田园生活的喜爱。</p>'+
      '<small>阿禾、结瓜的延时画面和角色独白为艺术想象。笑声取自 OBXJohn 的 <a target="_blank" rel="noopener" href="https://freesound.org/people/OBXJohn/sounds/242932/">Child Laughing</a>，按 <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a> 节选。</small>',btn('line0','逐句读')+btn('read','朗读全诗'));
  }
  function messageFor(s){
    message=s;then=n.clock+3.4;revision='';paint();
  }
  function complete(s){
    saved.summer=(saved.summer||0)|(1<<gate);save();gate=-1;
    messageFor(s);run(true);
  }
  function takeWeed(i){
    if(gate!==0||n.weed&(1<<i))return;
    if(i%2===0){messageFor('留住它！这里一丛丛细长、成行的是禾苗。');return;}
    settled=n.clock;n.weed|=1<<i;n.pulled={index:i,at:n.clock};
    mixer.play('fingers',4.43,.94,.83);
    if(n.weed===10)complete('耘田，就是除草。禾苗有了更多水分、养分和阳光。');
    else messageFor('拔对了！再找一株开小白花的阔叶草。');
  }
  function twist(amount){
    if(gate!==1)return;
    settled=n.clock;const prior=n.twist;n.twist=Math.min(1,n.twist+amount);
    if(!prior||Math.floor(n.twist*5)>Math.floor(prior*5))mixer.play('fingers',8.1+prior*2,.58,.52);
    paint();
    if(n.twist>=1)complete('绩麻，把麻纤维接续搓成线。经纬交织，线才变成布。');
  }
  function plant(){
    if(gate!==2)return;
    n.sow++;n.workAt=n.clock;settled=n.clock;
    if(n.sow===4){
      complete('诗里写“学种瓜”。往后许多天，藏在这一小段时光里。');
      mixer.play('water',0,2,.96);
    }else{
      mixer.play('fingers',[0,12.9,14.3,15.2][n.sow],.89,.76);
      messageFor(['','坑挖好了，接下来放什么？','种子躺好了，给它盖上薄土。','最后，给种子浇一点水。'][n.sow]);
    }
  }
  function seek(v,advance=false){
    closePanel(false);drag=null;message='';n.t=Math.min(95,Math.max(0,v));gate=gates.indexOf(n.t);
    n.weed=n.t>30?10:0;n.twist=n.t>48?1:0;n.sow=n.t>74?4:0;
    n.workAt=-20;n.pulled=null;n.orbit=0;explore=false;settled=n.clock;revision='';
    run(advance&&gate<0&&n.t<95);
  }
  n.seek=seek;
  function promptState(){
    const t=n.t,section=chapter(),tip=message&&n.clock<then?message:'';
    const line=t<18?-1:t<49?0:t<55?1:t<70?2:3;
    const cur=[section,gate,n.weed,n.sow,explore,detail,tip,line,t>=91,t>=79,t>=45,readAt].join('|');
    if(cur===revision)return;
    revision=cur;let text='',marks='';
    if(gate===0){
      for(let i=0;i<5;i++)if(!(n.weed&(1<<i)))marks+=pin('p'+i,'第'+(i+1)+'株','plant');
      text=tip||'哪两株是杂草？轻点白花阔叶草，留下细长的禾苗。';
    }else if(gate===1){
      marks=pin('thread','搓麻','spin');
      text='按住麻纤维，向右搓捻，看看它怎么变成线。'+btn('turn','搓一搓');
    }else if(gate===2){
      marks=pin('garden',tasks[n.sow],'dig');
      text=(tip||'也来学大人的样子，在桑阴下种一颗瓜。')+btn('plant',tasks[n.sow]);
    }else if(t>=95){
      if(explore)marks=album.map((s,i)=>pin(keys[i],s,'visit')).join('');
      text=(explore?btn('poem','再读古诗'):btn('free','探索田园'))+btn('read','听全诗')+btn('recall','背诵挑战')+btn('restart','重看');
    }else if(t>=91)text='';
    else if(tip)text=tip;
    else if(line>=0)text=btn('line'+line,(t>=38&&t<45?'夜绩麻　·　':t>=79?'时光流转　·　':'')+lines[line]+'  ›');
    else text=section===0?'':'';
    rail.querySelector('b').textContent=acts[section];
    spots.innerHTML=detail?'':marks;
    prompt.innerHTML=detail?'':text;prompt.hidden=detail||!text;
    poem.hidden=detail||explore||t<91;
    rail.hidden=detail;
  }
  n.present=()=>{
    if(!active)return;
    promptState();
    const t=n.t;
    slider.value=t;slider.style.setProperty('--pct',t/95*100+'%');
    const label=t>=95?'重播':playing?'暂停':'播放';
    play.hidden=gate>=0;
    if(play.textContent!==label)play.textContent=label;
    const time=seconds(t)+' / 1:35';if($('time').textContent!==time)$('time').textContent=time;
    for(const o of spots.children){
      const [x,y]=n.spots[o.dataset.spot];
      const rise=explore?({tree:-26,rice:22,flax:-58,girl:12,garden:72}[o.dataset.spot]):0;
      const edge=explore?43:21;
      o.style.left=Math.min(innerWidth-edge,Math.max(edge,x))+'px';
      o.style.top=Math.min(innerHeight-106,Math.max(80,y+rise))+'px';
    }
    spots.style.setProperty('--twist',n.twist*100+'%');
    for(const [i,b] of Array.from(poem.children).entries()){
      b.style.opacity=t>=95?1:Math.min(1,Math.max(0,(t-91-i)*1.5));
      b.classList.toggle('lit',readAt&&sounds.position()>=spec.cues[i+1]&&sounds.position()<spec.cues[i+2]);
    }
  };
  n.tick=rise=>{
    if(!ready){n.t=reduced?0:rise*2;return;}
    if(!active||document.hidden||stopped)return;
    const now=performance.now(),dt=Math.max(0,(now-last)/1000);last=now;
    if(!detail&&(playing||gate>=0||n.t===95))n.clock+=Math.min(.15,dt);
    if(playing){
      const prev=n.t,next=gates.find(x=>x>prev)??95;
      n.t=Math.min(prev+dt,next);
      for(const [i,at] of [22,49.2,61,71].entries())if(prev<at&&n.t>=at&&!sounds.silent)sounds.cue(spec.cues[i+1],spec.cues[i+2]);
      if(n.t===next){gate=gates.indexOf(next);playing=false;message='';settled=n.clock;revision='';}
    }
    if(readAt&&sounds.position()>=22)readAt=false;
    n.animate=playing||readAt||(!detail&&(gate>=0||n.t===95)&&(!reduced||n.clock-settled<6));
  };
  on(title,'click',()=>{
    if(!menu.hidden){closePanel();return;}
    hold();menu.hidden=false;title.setAttribute('aria-expanded',true);
  });
  on(play,'click',()=>{if(n.t>=95)seek(0,true);else run(!playing);});
  on(slider,'input',()=>seek(+slider.value));
  on(root,'click',e=>{
    const b=e.target.closest('button');if(!b)return;
    const id=b.dataset.farm,k=b.dataset.spot;
    if(k){
      if(gate===0)takeWeed(+k[1]);
      else if(gate===2)plant();
      else if(gate===1&&e.detail===0)twist(.25);
      else if(explore)visit(keys.indexOf(k));
    }
    if(!id)return;
    const i=Number(id.slice(-1));
    if(id.startsWith('chapter'))seek(begin[i],true);
    else if(id.startsWith('revisit'))seek(gates[i]??70,i===3);
    else if(id.startsWith('line'))explain(i);
    else if(id==='next')seek(begin[(chapter()+1)%6],true);
    else if(id==='turn')twist(.25);
    else if(id==='plant')plant();
    else if(id==='restart')seek(0,true);
    else if(id==='about')about();
    else if(id==='close')closePanel();
    else if(id==='listen'||id==='tale'){enable();mixer.voice(id==='tale'?4:studyLine);}
    else if(id==='speak'){enable();mixer.stop();sounds.cue(spec.cues[studyLine+1],spec.cues[studyLine+2]);}
    else if(id==='more')explain((studyLine+1)%4);
    else if(id==='read'){
      seek(95);enable();sounds.cue(0,22);readAt=true;paint();
    }else if(id==='free'||id==='poem'){explore=id==='free';settled=n.clock;paint();}
    else if(['study','collect','recall','coach'].includes(id))mode(['study','collect','recall','coach'].indexOf(id));
  });
  let moved=false;
  function down(e){
    moved=false;
    if(!active||detail||!e.isPrimary||e.button!==0)return;
    if(gate===1||explore){
      drag={x:e.clientX,id:e.pointerId,origin:n.orbit,start:e.clientX};
      e.currentTarget.setPointerCapture(e.pointerId);
    }else if(gate===2&&Math.hypot(e.clientX-n.spots.garden[0],e.clientY-n.spots.garden[1])<75)plant();
  }
  for(const el of [spots,scene]){
    on(el,'pointerdown',e=>{if(el===scene||gate===1)down(e);});
    on(el,'pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      if(gate===1)twist(Math.abs(e.clientX-drag.x)/Math.min(270,innerWidth*.54));
      else if(explore){moved||=Math.abs(e.clientX-drag.start)>7;n.orbit=Math.max(-.34,Math.min(.34,drag.origin+(e.clientX-drag.start)/innerWidth));paint();}
      drag.x=e.clientX;
    });
    on(el,'lostpointercapture',()=>drag=null);
  }
  on(scene,'click',e=>{
    if(!active)return;
    if(detail){closePanel();return;}
    if((!explore&&gate!==0)||moved)return;
    const [id,d]=Object.entries(n.spots).filter(([k])=>explore?keys.includes(k):k.startsWith('p')).map(([k,[x,y]])=>[k,Math.hypot(e.clientX-x,e.clientY-y)]).sort((a,b)=>a[1]-b[1])[0];
    if(d<(explore?86:48))explore?visit(keys.indexOf(id)):takeWeed(+id[1]);
  });
  on(document,'visibilitychange',()=>{if(active&&document.hidden)run(false);last=performance.now();});
  return {
    activate(v){
      active=n.enabled=v;root.hidden=!v;layer.classList.toggle('summerDay',v);
      if(!v){run(false);return;}
      const first=!ready;ready=true;closePanel(false);run(first&&!reduced);
    },
    mute(value){if(value){readAt=false;mixer.stop();}else if(playing)mixer.start();paint();},
    stop(){stopped=true;run(false);},
    dispose(){layer.classList.remove('summerDay');mixer.dispose();}
  };
}
