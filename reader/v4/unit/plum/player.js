function plumUI({layer,n,scene,on,paint,sounds,ctx,mode,save,saved,reduced,original}){
  const box=document.createElement('section');box.id='plumFilm';layer.append(box);
  const B=(id,title)=>'<button data-pm="'+id+'">'+title+'</button>';
  const $=s=>box.querySelector(s),clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  const music=plumSound(ctx,sounds);
  box.innerHTML=`
    <button id="plumTitle" data-pm="index">梅花魂　⌄</button>
    <div id="plumInk"></div>
    <div id="plumScene"></div>
    <div id="plumBottom">
      <div id="plumCaption"></div>
      <div id="plumControls">${B('play','播放')}<input type="range" min="0" max="280" step=".1" value="0" aria-label="影片进度"><time></time>${B('read','精读')}${B('events','五件往事')}${B('words','字词')}${B('quiz','挑战')}</div>
    </div>
    <aside id="plumNote" hidden></aside>`;
  const panel=$('aside'),marks=$('#plumScene'),cap=$('#plumCaption'),ink=$('#plumInk'),play=$('[data-pm=play]'),title=$('#plumTitle'),range=$('input');
  let live=false,playing=false,limit=280,last=0,restart=false,screen='',where=0,index=0,drag=null;
  let question=0,correct=0,wrong=0,solved=false,retry=false;
  const chapter=()=>chapters.findLastIndex(([at])=>at<=n.t-(limit<280&&n.t===limit?.01:0));
  const hide=()=>{panel.hidden=true;box.classList.remove('reading');};
  function run(value){
    playing=value&&n.t<limit;last=performance.now();
    music.stop();if(playing)music.start(n.t,limit);
    paint();
  }
  function hear(id,manual=false){
    if(manual&&sounds.silent)layer.querySelector('#poemSound').click();
    music.start(0,0,id);
  }
  function seek(t,auto=false,end=280){
    hide();restart=false;n.t=t;limit=end;n.object=0;n.turn=0;screen=null;run(auto);
  }
  n.seek=seek;
  function note(label,html){
    if(panel.hidden)restart=playing;
    run(false);panel.hidden=false;box.classList.add('reading');
    panel.innerHTML='<header><strong>'+label+'</strong>'+B('close','收起')+'</header><article>'+html+'</article>';
    panel.querySelector('article').scrollTop=0;
  }
  function close(){
    hide();run(restart);restart=false;
  }
  function evidence(at){
    where=at;return original?B('source','看课本 · '+at[0]+' 页'):'';
  }
  function menu(){
    note('一枝梅花，万里故乡','<small>陈慧瑛《梅花魂》 · 画卷导读 4′40″</small><div class="plumList">'+
      chapters.map(([at,name],i)=>'<div>'+B('part'+i,clock(at)+'　'+name)+B('study'+i,'精读')+'</div>').join('')+'</div>'+
      '<p>选一幕单独观看，或从当前位置继续。角色独白为改写，旁白为合成导读。岸影和故乡长卷为艺术想象。</p>'+
      B('continue','继续全片')+B('why','题目里的魂')+B('classic','原版导读')+B('coach','词句精讲'));
  }
  function read(i){
    const [at,name,body,place]=chapters[i];
    note(name,'<p>'+body+'</p>'+(i===1?couplets.map((a,j)=>B('poem'+j,spoken[3+j][1])).join(''):'')+
      (i===4?B('storm','试一试风雪'):'')+evidence(place)+B('part'+i,'单看这一幕')+
      (i>=4?B('why','题目里的魂'):'')+B('index','八幕目录'));
  }
  function poem(i){
    const [source,tag,body]=couplets[i];
    note(tag,'<h3>'+spoken[i+3][1]+'</h3><small>'+source+'</small><p>'+body+'</p>'+
      B('hear'+(i+3),'听吟诵')+evidence([10,.42,.581])+B('study1','三组诗句'));
    hear(i+3);
  }
  function events(i){
    if(i>=0)seek(tears[i][1]);
    const nav=tears.map(([,at,name,m],j)=>B('event'+j,clock(at)+'　'+name+([0,2,4].includes(j)?' · 泪':'') )).join('');
    note('五件往事 · 三次落泪','<div class="plumList">'+nav+'</div>'+
      (i<0?'<p>读诗时思亲，不能同行时悲伤，送别时含泪。三回落泪，哪一次最让你舍不得离开？</p>':
      '<h3>'+tears[i][3]+'</h3><p>'+spoken[27+i][1]+'</p>'+B('hear'+(27+i),'重听讲解')+evidence(tears[i][4])+B('part'+tears[i][0],'看这一幕'))+B('why','读懂梅花魂'));
    if(i>=0){panel.querySelector('[data-pm=event'+i+']').classList.add('hot');hear(27+i);}
  }
  function word(i,c=0){
    const [label,pinyin,body,place]=glossary[i],ch=label[c],drawing=strokes[ch];
    note('字词与笔顺','<div class="plumWords">'+glossary.map(([k],j)=>B('word'+j,k)).join('')+'</div>'+
      '<h3>'+label+'　<small>'+pinyin+'</small></h3><p>'+body+'</p>'+
      '<div class="pmGlyph"><svg viewBox="-40 -55 1100 1110" aria-label="'+ch+'的笔顺"><g transform="translate(0 900) scale(1 -1)">'+
      drawing.map((d,j)=>'<path d="'+d+'" style="animation-delay:'+j*.51+'s"/>').join('')+'</g></svg>'+
      '<div>'+[...label].map((v,j)=>B('glyph'+j,v)).join('')+'<p>'+ch+' · '+drawing.length+' 画</p>'+B('glyph'+c,'重看笔顺')+'</div></div>'+
      B('hear'+(i+33),'读词')+evidence(place)+'<p><small>笔画取自 Make Me a Hanzi · © 1999 Arphic Technology，依许可再分发，无担保。</small></p>'+B('license','笔画许可'));
    index=i;panel.querySelector('[data-pm=word'+i+']').classList.add('hot');
    if(!c)hear(i+33);
  }
  function why(){
    note('为什么题目是《梅花魂》？',meaning.map(([label,text])=>'<h3>'+label+'</h3><p>'+text+'</p>').join('')+
      B('hear32','听讲解')+B('events','找出证据')+B('quiz','读懂梅花魂')+B('coach','写给外祖父'));
  }
  function challenge(){
    const [q,answers,j,hint]=quiz[question];
    note('读懂梅花魂　'+correct+' / 3','<h3>'+q+'</h3><div class="plumList">'+answers.map((a,i)=>B('pick'+i,a)).join('')+'</div>'+
      (solved?'<p>'+[spoken[27][1],spoken[30][1],spoken[32][1]][question]+'</p>'+B('advance',question===2?'回到两件礼物':'下一题'):
       retry?'<p>'+hint+'</p>':'<p>选一句最能解释你刚才看到的画面的话。</p>'));
    if(solved)panel.querySelector('[data-pm=pick'+j+']').classList.add('hot');
  }
  function object(i){
    seek(280);n.object=i;n.turn=.04;screen='';paint();
  }
  function present(){
    const t=n.t,i=chapter(),j=spoken.findIndex(([at,s,p,d])=>at>=0&&at<=t&&t<at+d+.13);
    title.textContent=(i===0?'梅花魂':chapters[i][1])+'　⌄';
    range.value=t;range.style.setProperty('--filled',t/2.8+'%');
    $('time').textContent=clock(t)+' / 4:40';
    play.textContent=playing?'暂停':t>=280?'重看':t>=limit?'继续':'播放';
    const line=j>=0?spoken[j][1]:'';
    if(cap.textContent!==line)cap.textContent=line;
    ink.textContent=t>1&&t<12?'一枝梅花，万里故乡':t>=149&&t<164?['有品格','有灵魂','有骨气'].slice(0,1+(t>=154)+(t>=156)).join('　'):'';
    const kind=t>=265?'objects'+n.object:t>=135&&t<165?'wind':t>=26&&t<54?'poems':t>=206&&t<212?'shore':t>=220&&t<241?'dream':'';
    if(kind===screen)return;
    screen=kind;
    marks.innerHTML=kind==='poems'?couplets.map((a,j)=>B('poem'+j,a[1])).join(''):
      kind==='wind'?'<label>风雪 <input aria-label="风雪强度" min="0" max="100" value="'+Math.round(n.wind*100)+'" type="range"><output>'+Math.round(n.wind*100)+'%</output></label>':
      kind==='shore'?'<small>回望 · 艺术想象</small>':kind==='dream'?'<small>故乡长卷 · 艺术想象</small>':
      kind==='objects0'?B('scroll','墨梅图')+B('silk','梅花手绢'):
      n.object?'<small>左右拖动观察</small>'+B(n.object===1?'event3':'event4','回顾往事')+B('gifts','放回'):'';
  }
  n.present=()=>{if(live)present();};
  n.tick=()=>{
    if(!live)return;
    const now=performance.now(),delta=Math.max(0,(now-last)/1000);last=now;
    if(playing){
      n.t=Math.min(n.t+delta,limit);n.clock+=delta;
      if(n.t>=limit)run(false);
    }
    n.animate=playing;
  };
  on(range,'input',()=>seek(+range.value,playing));
  on(box,'input',e=>{
    if(marks.contains(e.target)){
      n.wind=e.target.value/100;$('output').textContent=e.target.value+'%';paint();
    }
  });
  on(box,'click',e=>{
    const id=e.target.closest('button')?.dataset.pm;if(!id)return;
    const k=parseInt(id.match(/\d+$/)?.[0]);
    if(id==='play'||id==='continue'){
      if(playing)run(false);else seek(n.t>=280?0:n.t,true,id==='continue'||n.t>=limit?280:limit);
    }else if(id==='close')close();
    else if(id==='index')panel.hidden?menu():close();
    else if(id==='read')read(chapter());
    else if(id==='events')events(-1);
    else if(id==='words')word(0);
    else if(id==='license'){
      note('Arphic Public License','<pre></pre>'+B('word'+index,'返回字词'));
      $('pre').textContent=license;
    }
    else if(id==='source'){music.stop();original(where,'在标出的原文里，找一处能说明你想法的词句。');}
    else if(id==='classic'||id==='coach')mode(id==='classic'?0:3);
    else if(id==='why')why();
    else if(id==='storm')seek(144,true,175);
    else if(id==='scroll'||id==='silk')object(id==='scroll'?1:2);
    else if(id==='gifts')seek(280);
    else if(id==='quiz'){wrong=correct=question=0;solved=retry=false;challenge();}
    else if(id==='advance'){
      if(++question===3){saved.plumQuiz={score:correct,retries:wrong};save();seek(280);}
      else{solved=retry=false;challenge();}
    }else if(id.startsWith('pick')&&!solved){
      if(k===quiz[question][2]){correct++;solved=true;}else{wrong++;retry=true;}
      challenge();
    }else if(id.startsWith('part'))seek(chapters[k][0],true,chapters[k+1]?.[0]??280);
    else if(id.startsWith('study'))read(k);
    else if(id.startsWith('poem'))poem(k);
    else if(id.startsWith('event'))events(k);
    else if(id.startsWith('word'))word(k);
    else if(id.startsWith('glyph'))word(index,k);
    else if(id.startsWith('hear'))hear(k,true);
  });
  on(scene,'pointerdown',e=>{
    if(!live)return;
    if(!panel.hidden){close();return;}
    if(n.t<265)return;
    if(!n.object){
      if(Math.abs(e.clientY/innerHeight-.5)<.23)object(e.clientX<innerWidth/2?1:2);
    }else{
      drag={x:e.clientX,turn:n.turn};scene.setPointerCapture(e.pointerId);
    }
  });
  on(scene,'pointermove',e=>{if(live&&drag){n.turn=Math.min(1.24,Math.max(-1.24,drag.turn+(e.clientX-drag.x)*4/innerWidth));paint();}});
  on(scene,'lostpointercapture',()=>drag=null);
  on(document,'visibilitychange',()=>{if(live&&document.hidden)run(false);});
  let first=true;
  return {ready:music.ready,activate(v){
    live=n.enabled=v;box.hidden=!v;layer.classList.toggle('plumDay',v);
    hide();run(first&&v&&!reduced);if(v)first=false;
  },mute(m){if(m)music.stop();else if(playing)music.start(n.t,limit);},
  stop(){live=false;run(false);},dispose(){music.stop();layer.classList.remove('plumDay');}};
}
