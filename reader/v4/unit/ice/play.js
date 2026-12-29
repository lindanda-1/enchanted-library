
window.winterUI=function({layer,n,scene,on,paint,sounds,ctx,spec,notes,mode,save,saved,reduced}){
  const root=document.createElement('section');root.id='winter';layer.append(root);
  const names=['冬天的降临','书中的小生命','冰雪小院','金盆脱冰','彩丝穿冰','玉磬穿林','忽闻碎响','雪落书页'];
  const starts=[0,12,25,38,50,62,80,90],stops=[43,54,58.5,65],gates=['lift','thread','inspect','hit'];
  const frames=[46.9,58.5,65,88.9],steps=['脱冰','穿丝','观钲','敲冰'];
  const line=i=>spec.lines[i]+(i%2?'。':'，');
  const glyphs={
    play:'M8 5v14l11-7z',hold:'M8 5v14M16 5v14',redo:'M3 4v6h6M3 10a9 9 0 1 1 1 8',
    book:'M12 7Q7 4 2 6v13q5-2 10 1 5-3 10-1V6q-5-2-10 1v13',
    down:'M6 9l6 6 6-6',exit:'M5 5l14 14M5 19L19 5'
  };
  const icon=id=>`<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${glyphs[id]}"/></svg>`;
  root.innerHTML=`
    <button id="iceLearn" aria-label="稚子弄冰 · 学习菜单" aria-expanded="false">${icon('book')} <span>稚子弄冰</span>${icon('down')}</button>
    <nav id="iceMenu" hidden aria-label="古诗学习">${['赏诗动画','古诗朗读','字词注释','逐句精讲','互动体验','背诵训练','读写手记','声音设置'].map((s,i)=>`<button data-study="${i}">${s}</button>`).join('')}</nav>
    <div id="icePoem" hidden>${spec.lines.map((v,i)=>'<span>'+line(i)+'</span>').join('')}</div>
    <div id="icePins"><i id="iceArrow" hidden></i><i id="iceTarget" hidden></i></div>
    <div id="iceFooter">
      <div id="iceCall" hidden></div>
      <div id="iceCaption" hidden></div>
      <div id="iceRail">
        <button id="icePlay" aria-label="播放"></button><span id="iceHead"></span>
        <div id="iceStrip"><input id="iceSeek" aria-label="赏诗动画进度" type="range" min="0" max="105" step=".1" value="0">
        ${starts.slice(1).map(s=>`<i style="left:${s/1.05}%"></i>`).join('')}</div>
        <time id="iceTime"></time>
      </div>
    </div>
    <aside id="iceSheet" hidden></aside>`;
  const get=id=>root.querySelector('#ice'+id);
  const play=get('Play'),slider=get('Seek'),learn=get('Learn'),menu=get('Menu'),sheet=get('Sheet'),call=get('Call'),caption=get('Caption');
  const defaults={voice:100,fx:90,music:78},levels={...defaults};
  for(const key in levels){
    const v=saved.winterLevels?.[key];
    if(Number.isFinite(v)&&v>=0&&v<=100)levels[key]=v;
  }
  const audio=winterSound(ctx,n,levels,stops);
  const labels={voice:'人声',fx:'音效',music:'配乐'};
  const enabled=()=>{if(sounds.silent)layer.querySelector('#poemSound').click();audio.unlock();};
  function mixer(){
    return '<div id="iceMix">'+Object.entries(labels).map(([key,title])=>
      `<div class="iceTrack"><label for="mix-${key}">${title}</label>
      <input id="mix-${key}" data-track="${key}" type="range" min="0" max="100" value="${levels[key]}">
      <output for="mix-${key}">${levels[key]}%</output>
      <button data-preview="${key}" aria-label="试听${title}">试听</button></div>`
    ).join('')+'<div class="iceCredit"><button data-preview="hello">听笑声</button>'+
      '<small>Child Laughing · <a href="https://freesound.org/people/OBXJohn/sounds/242932/" target="_blank" rel="noopener noreferrer">OBXJohn</a><br>'+
      '<a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer">CC BY 3.0</a> · 原录音节选</small></div>'+
      '<p id="iceStatus" role="status"></p>'+action('resetMix','恢复默认')+action('doneMix','回到动画')+'</div>';
  }
  function status(message=''){
    const note=get('Status');
    if(note)note.textContent=!ctx?'当前浏览器无法启用声音':sounds.silent?'当前已静音，点试听开启声音。':message||'人声包括孩子的笑声、朗读和讲解。';
  }
  function setTrack(key,value){
    levels[key]=value;
    audio.volume(key,value);
    if(key==='voice')sounds.volume(value/100);
    const input=get('Mix').querySelector('[data-track="'+key+'"]');
    input.value=value;input.nextElementSibling.textContent=value+'%';
  }
  function saveLevels(){
    saved.winterLevels={...levels};
    status(save()?'音量已保存在本机。':'这次调整仅在本次阅读有效。');
  }
  on(sheet,'input',e=>{
    const key=e.target.dataset.track;
    if(key)setTrack(key,+e.target.value);
  });
  on(sheet,'change',e=>{if(e.target.dataset.track)saveLevels();});
  on(sheet,'click',e=>{
    const key=e.target.closest('[data-preview]')?.dataset.preview;
    if(!key)return;
    const channel=key==='hello'?'voice':key;
    if(levels[channel]===0){status('先调高'+labels[channel]+'音量，再试听。');return;}
    enabled();audio.preview(key);status('试听'+(key==='hello'?'笑声':labels[key])+'　'+levels[channel]+'%');
  });
  on(root,'pointerdown',()=>{if(!sounds.silent)audio.unlock();});
  on(scene,'pointerdown',()=>{if(active&&!sounds.silent)audio.unlock();});
  const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x));
  let active=false,playing=false,last=0,gesture=null,ready=false,ended=false;
  let page='',resume=null,idx=0,uncovered=false,gateNumber=0,menuPlay=false;
  const action=(id,text)=>`<button data-act="${id}">${text}</button>`;
  function sync(){
    if(!active)return;
    const t=n.t,p=starts.findLastIndex(s=>s<=t);
    if(root.dataset.gate!==n.gate)root.dataset.gate=n.gate;
    if(root.dataset.phase!==String(p))root.dataset.phase=String(p);
    n.animate=playing||page==='read'||n.events.some(e=>n.fx-e.when<2.1&&!page&&n.gate);
    const label=t>=105?'重新播放':playing?'暂停':'播放';
    if(play.getAttribute('aria-label')!==label||!play.firstChild){
      play.setAttribute('aria-label',label);play.innerHTML=icon(t>=105?'redo':playing?'hold':'play');
    }
    play.hidden=!!n.gate;
    get('Rail').hidden=!!page;
    if(get('Head').textContent!==names[p])get('Head').textContent=names[p];
    const elapsed=t/winterRate;
    const time='0:'+Math.floor(elapsed).toString().padStart(2,'0')+(t>=105?'.5':'')+' / 0:52.5';
    if(slider.getAttribute('aria-valuetext')!==time)slider.setAttribute('aria-valuetext',time);
    if(get('Time').textContent!==time)get('Time').textContent=time;
    slider.value=t;slider.style.setProperty('--percent',t/1.05+'%');
    get('Poem').hidden=!!page||t<32.5||t>37.28;
    sheet.hidden=!page;
    call.hidden=!!page||!n.gate&&t<105&&!(reduced&&!playing&&t===0);
    const i=t>=37.3&&t<48.27?0:t>=48.28&&t<62?1:t>=62.8&&t<79.8?2:t>=84.15&&t<100?3:-1;
    caption.hidden=!!page||!!n.gate||i<0;
    if(!caption.hidden){
      const key=i+':'+(t>=72&&t<77);
      if(caption.dataset.value!==key){
        caption.dataset.value=key;
        const text=['稚子  zhì zǐ　年幼的孩子','钲  zhēng　古代金属打击乐器',
          t>=72&&t<77?'发光的波纹是声音的艺术想象':'穿林　声音传过树林',
          '忽，突然。玻璃，这里指古代的一种玉石。'][i];
        caption.innerHTML=`<button data-detail="${i}"><b>${line(i)}</b><small>${text}</small></button>`;
      }
    }
  }
  function controls(){
    const gate=n.gate;
    n.inspect=gate==='inspect';
    if(gate==='lift')call.innerHTML=`<strong>按住冰面，往上提</strong>${action('lift','帮他取冰 ↑')}`;
    else if(gate==='thread')call.innerHTML=`<strong>拖动彩丝，穿过小孔</strong>${action('thread','穿过冰片')}`;
    else if(gate==='inspect')call.innerHTML=`<strong>铜钲 <small>zhēng　拖动旋转</small></strong><div>${action('turn','旋转')}${action('minus','−')}${action('plus','＋')}${action('inspect','继续赏诗')}</div>`;
    else if(gate==='hit'){
      call.innerHTML=`<label>敲击力度 <input id="iceForce" min="12" max="100" type="range" value="${Math.round(n.power*100)}"><output>${Math.round(n.power*100)}%</output></label>${action('hit','敲击冰钲　'+n.events.length+' / 3')}`;
      get('Force').oninput=e=>{n.power=e.target.value/100;call.querySelector('output').value=e.target.value+'%';};
    }else if(n.t>=105)call.innerHTML=action('replay','轻点冰晶，再看一次');
    else call.innerHTML=action('replay','赏诗动画　▷');
    sync();paint();
  }
  function run(v){
    playing=v;last=performance.now();audio.score(v);sync();paint();
  }
  function openStop(i,voice=true){
    n.gate=gates[i];gateNumber=i;gesture=null;
    n.t=stops[i];n.zoom=1;n.spin=0;n.drag=null;n.events=[];
    if(i===0)n.lift=0;
    if(i===1)n.thread=0;
    run(false);controls();
    if(voice&&i===2)audio.line(1);
  }
  function seek(t,advance=false){
    audio.stopLine();run(false);
    gesture=null;n.t=clamp(t,0,105);n.gate='';n.spin=0;n.zoom=1;n.drag=null;n.events=[];
    n.lift=n.t>43?clamp((n.t-43)/4):0;n.thread=n.t>54?clamp((n.t-54)/1.46):0;
    const i=stops.indexOf(n.t);
    if(i>=0)openStop(i,advance);
    else{controls();run(advance&&n.t<105);}
  }
  n.seek=seek;
  function complete(){
    if(n.gate==='lift'){n.lift=.75;audio.touch('lift');}
    if(n.gate==='thread'){n.thread=1;audio.touch('thread');}
    if(n.gate==='inspect'){audio.stopLine();n.spin=0;n.zoom=1;}
    if(n.gate==='hit'){
      if(n.events.length>=3)return;
      last=performance.now();n.events.push({when:n.fx,power:n.power});audio.strike(n.power);
      if(n.events.length<3){controls();return;}
    }
    n.drag=null;n.gate='';saved.winter=(saved.winter||0)|(1<<gateNumber);save();
    controls();run(true);
  }
  function toggle(){
    if(page||n.gate)return;
    if(n.t>=105)seek(0,true);else{if(playing)audio.stopLine();run(!playing);}
  }
  function moveZoom(by){n.zoom=clamp(n.zoom+by,.69,1.43);paint();}
  on(play,'click',toggle);
  on(slider,'input',()=>seek(+slider.value));
  on(call,'click',e=>{
    const key=e.target.closest('button')?.dataset.act;
    if(key===n.gate)complete();
    if(key==='turn'){n.spin+=.67;audio.touch('bronze');paint();}
    if(key==='plus'||key==='minus')moveZoom(key==='plus'?.14:-.14);
    if(key==='replay')seek(0,true);
  });
  on(caption,'click',e=>study('words',+e.target.closest('button').dataset.detail));
  function near(e,p,r){return p&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<r;}
  n.pin=()=>{
    for(const [id,p,show] of [['Arrow',n.end,n.gate==='thread'],['Target',n.gate==='thread'?n.hole:n.gate==='hit'?n.ice:n.star,n.gate==='thread'||n.gate==='hit'||n.t>=105]]){
      const pin=get(id);
      pin.hidden=!!page||!show;
      if(!pin.hidden)pin.style.transform=`translate(${Math.round(p.x)}px,${Math.round(p.y)}px)`;
    }
  };
  on(scene,'pointerdown',e=>{
    if(!active||page||!e.isPrimary||!menu.hidden)return;
    if(n.t>=105&&near(e,n.star,51)){seek(0,true);return;}
    if(n.gate==='hit'&&near(e,n.ice,Math.max(innerHeight*.2,64))){complete();return;}
    if(n.gate==='lift'&&!near(e,n.ice,Math.max(innerHeight*.28,95)))return;
    if(n.gate==='thread'&&!near(e,n.end,75))return;
    if(!['lift','thread','inspect'].includes(n.gate))return;
    scene.setPointerCapture(e.pointerId);gesture={x:e.clientX,y:e.clientY,spin:n.spin,id:e.pointerId};
  });
  on(scene,'pointermove',e=>{
    if(!active||page||gesture?.id!==e.pointerId)return;
    if(Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>6)
      audio.touch(n.inspect?'spin':n.gate==='lift'?'pull':'draw');
    if(n.inspect)n.spin=gesture.spin+(e.clientX-gesture.x)*.021;
    if(n.gate==='lift')n.lift=.75*clamp((gesture.y-e.clientY)/Math.min(130,innerHeight*.22));
    if(n.gate==='thread'){
      n.drag=n.dragAt(e.clientX,e.clientY);
    }
    paint();
  });
  function release(e){
    if(e.pointerId!==gesture?.id)return;
    const ok=e.type==='pointerup'&&(n.gate==='thread'&&near(e,n.hole,51)||n.gate==='lift'&&n.lift>.42);
    gesture=n.drag=null;
    if(ok)complete();
    else if(n.gate==='lift'||n.gate==='thread'){
      if(e.type==='pointerup')audio.touch('retry');
      if(n.gate==='lift')n.lift=0;
    }
    paint();
  }
  on(scene,'pointerup',release);on(scene,'pointercancel',release);
  on(scene,'wheel',e=>{if(active&&n.inspect&&!page){e.preventDefault();moveZoom(-Math.sign(e.deltaY)*.094);}});
  function clockAt(t){
    const prior=n.t;
    n.t=Math.min(105,t);
    for(let i=0;i<stops.length;i++){
      if(prior<stops[i]&&n.t>=stops[i]){openStop(i);return;}
    }
    if(n.t>=105){run(false);controls();}
  }
  n.tick=(_,rise)=>{
    if(ended)return;
    if(!ready){n.t=reduced?0:2*rise;return;}
    if(!active||document.hidden)return;
    const now=performance.now(),sec=Math.max(0,(now-last)/1000);last=now;
    if(!page&&menu.hidden){
      if(playing||n.gate)n.fx+=sec;
      if(playing)clockAt(n.t+sec*winterRate);
    }
    if(page==='read'){
      const where=sounds.position(),i=where<4?-1:Math.min(3,Math.floor((where-4)/4.5));
      if(idx!==i){idx=i;n.t=i<0?32:frames[i];syncVerse();}
      if(where>=21.98){page='done';showSheet();}
    }
    audio.tick();sync();
  };

  const titles={mix:'声音设置',read:'古诗朗读',done:'古诗朗读',words:'字词注释',talk:'逐句精讲',recall:'背诵训练',act:'互动体验'};
  function syncVerse(){
    sheet.querySelectorAll('p span').forEach((e,i)=>e.classList.toggle('lit',i===idx));
  }
  function showSheet(){
    const close=`<button data-act="close" aria-label="回到动画">${icon('exit')}</button>`;
    const r=notes.rows[idx];
    let content='';
    if(page==='mix')content=mixer();
    else if(page==='read'||page==='done'){
      content=`<b>稚子弄冰　<small>宋 · 杨万里</small></b><p>${spec.lines.map((s,i)=>'<span>'+line(i)+'</span>').join('')}</p>${action('read','重新朗读')}`;
    }else if(page==='act'){
      content=`<p>选一处，和小稚子一起玩冰。</p><div>${steps.map((s,i)=>action('a'+i,s+(saved.winter&(1<<i)?' ✓':''))).join('')}</div>`;
    }else{
      const help=page==='recall';
      const key=['稚子','银钲','穿林','忽'][idx];
      const verse=`<b>${line(idx).replace(key,'<mark>'+key+'</mark>')}</b>`;
      if(help){
        content=`<small>第 ${idx+1} 句　看画面，试着背一背</small>${uncovered?verse:'<b>○ ○ ○ ○ ○ ○ ○</b>'}`;
        content+=action('hint',uncovered?'再背一次':'对照原诗');
      }else{
        content=verse;
        if(page==='talk'){
          content+=`<p>${r.sense}</p><small>${r.focus}　${r.ask}</small><details><summary>想好后看提示</summary>${r.why}</details><p>${r.voice}</p>`;
        }else content+='<dl>'+r.words.map(([w,pron,s])=>`<dt>${w} <small>${pron}</small></dt><dd>${s}</dd>`).join('')+'</dl>';
        content+=action('speak','听讲解');
      }
      content+=action('prev','上一句')+action('next',idx===3?'从头看':'下一句');
    }
    sheet.innerHTML=`<header>${titles[page]}${close}</header>${content}`;
    sheet.scrollTop=0;status();syncVerse();sync();paint();
  }
  function returnFilm(){
    sounds.stop();audio.stopLine();page='';n.lesson=null;sheet.replaceChildren();
    if(!resume)return;
    const state=resume;resume=null;
    Object.assign(n,state.model);controls();run(state.playing);
  }
  function study(what,i=0){
    if(!resume){
      const {t,gate,lift,thread,zoom,spin,events}=n;
      resume={model:{t,gate,lift,thread,zoom,spin,events},playing:playing||menuPlay};
    }
    menuPlay=false;run(false);audio.stopLine();sounds.stop();n.gate='';n.inspect=false;n.drag=null;gesture=null;
    if(what!=='mix'){n.events=[];n.lift=1;n.thread=1;n.zoom=1;}
    if(what==='read')enabled();
    page=what;idx=i;uncovered=false;
    n.lesson=['act','read','mix'].includes(what)?null:i;
    if(what==='read'){n.t=32;idx=-1;sounds.cue(0,22);}
    else if(what!=='act'&&what!=='mix')n.t=frames[i];
    showSheet();
  }
  on(sheet,'click',e=>{
    const key=e.target.closest('button')?.dataset.act;
    if(!key)return;
    if(key==='prev'||key==='next')study(page,(idx+(key==='next'?1:3))%4);
    if(key==='hint'){uncovered=!uncovered;showSheet();}
    if(key==='speak'){enabled();audio.line(idx);}
    if(key==='resetMix'){
      audio.stopLine();
      for(const channel in defaults)setTrack(channel,defaults[channel]);
      saveLevels();
    }
    if(key==='read')study('read');
    if(key==='close'||key==='doneMix')returnFilm();
    if(key[0]==='a'){
      const i=+key[1];
      returnFilm();seek(stops[i],true);
    }
  });
  function showMenu(open){
    if(open){
      menuPlay=playing;run(false);audio.stopLine();
      if(page==='read'){sounds.stop();page='done';showSheet();}
    }
    menu.hidden=!open;learn.setAttribute('aria-expanded',open);
  }
  on(learn,'click',()=>{
    if(menu.hidden)showMenu(true);
    else{showMenu(false);if(menuPlay)run(true);menuPlay=false;}
  });
  on(menu,'click',e=>{
    const b=e.target.closest('button');if(!b)return;
    showMenu(false);
    const i=+b.dataset.study;
    if(i===6){returnFilm();mode(3);return;}
    if(i===7){study('mix');return;}
    if(i===0){
      if(page)returnFilm();else if(!n.gate){if(n.t>=105)seek(0,true);else run(true);}
      menuPlay=false;return;
    }
    study(['','read','words','talk','act','recall'][i]);
  });
  on(document,'visibilitychange',()=>{
    if(!active)return;
    if(document.hidden){
      audio.stopLine();run(false);
      if(page==='read'){page='done';sounds.stop();showSheet();}
    }
    last=performance.now();
  });
  function activate(v){
    active=n.enabled=v;root.hidden=!v;sounds.volume(v?levels.voice/100:1);
    layer.classList.toggle('snowFilm',v);
    if(!v){audio.stopLine();run(false);n.animate=false;return;}
    menuPlay=false;showMenu(false);
    const start=!ready&&!reduced;ready=true;controls();run(start);
  }
  function stop(){ended=true;playing=false;audio.dispose();}
  return {tempo:winterRate,prepared:audio.ready,activate,stop,dispose(){stop();layer.classList.remove('snowFilm');},mute(value){
    audio.mute(value);status();
    if(page==='read'){page='done';showSheet();}
  }};

};
