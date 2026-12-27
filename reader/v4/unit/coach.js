// Look up words in context without moving the reader or allocating a second book.
function evidencePage(layer,at,question){
  const [page,top,bottom]=at;
  if(!matchesVolume(book)||book.sample)return;
  const dialog=document.createElement('dialog');
  dialog.id='evidence';dialog.setAttribute('aria-label','课本第 '+page+' 页');
  dialog.innerHTML='<div class="sourceHead"><b></b><button class="zoomText">放大</button><button class="sourceBack">返回精读</button></div><p></p><div class="pageClip" tabindex="0"><div><img alt="语文课本原页"><i></i></div></div>';
  const get=sel=>dialog.querySelector(sel),frame=get('.pageClip'),im=get('img'),band=get('i');
  get('b').textContent='课本第 '+page+' 页';
  get('p').textContent=question;
  band.style.top=100*top+'%';band.style.height=100*(bottom-top)+'%';
  function center(){
    frame.scrollTop=(top+bottom)*im.height/2-frame.clientHeight/2;
    frame.scrollLeft=(im.width-frame.clientWidth)/2;
  }
  get('.zoomText').onclick=e=>{
    const large=frame.classList.toggle('expanded');
    e.currentTarget.textContent=large?'还原':'放大';center();
  };
  get('.sourceBack').onclick=()=>dialog.close();
  dialog.onkeydown=e=>e.stopPropagation();
  const resize=new ResizeObserver(center);resize.observe(frame);
  dialog.onclose=()=>{resize.disconnect();dialog.remove();};
  im.onload=center;
  im.onerror=()=>{get('p').textContent='原页暂时未能载入。请先返回精读，稍后重试。';};
  layer.append(dialog);dialog.showModal();
  im.src=src(page+6,book);
}
function readingCoach({layer,body,paper,poem,start,btn,row,choose,replay,showScene,labels,goStudy,saved,save}){
  const guide=readings[poem.id],prose=poem.prose;
  const full=lessonData[poem.id]?.lines||poemLines;
  const canRead=matchesVolume(book)&&!book.sample;
  const taskKey='draftV425';
  let index=start;
  function text(parent,tag,content,cls=''){
    const node=document.createElement(tag);node.className=cls;node.textContent=content;parent.append(node);return node;
  }
  function source(box,place,question,label='原文'){
    if(canRead)btn(box,label+' · '+place[0]+'页',()=>evidencePage(layer,place,question),'readClue');
  }
  function nav(){
    body.replaceChildren();paper.scrollTop=0;
    const tabs=row(body,'focusNav');
    [...guide.rows.map(r=>r.key),poem.id==='fields'?'默写':'练笔'].forEach((s,j)=>{
      const b=btn(tabs,s,()=>j===4?write():focus(j));
      b.setAttribute('aria-pressed',String(j===index));
    });
  }
  function focus(i){
    index=i;choose(i);nav();
    const r=guide.rows[i],main=row(body,'studyNote');
    text(main,'small',guide.theme,'aim');
    const title=row(main,'rhythm');
    if(prose)text(title,'b',full[i]);
    else for(const s of r.beat.split('／')){
      const segment=text(title,'b',s);
      if(r.words.some(([word])=>s.includes(word)))segment.className='emphasis';
    }
    const actions=row(main,'focusTools');
    btn(actions,prose?'听导读':'听范读',replay,'listenFocus');
    btn(actions,labels[i],()=>showScene(i),'seeFocus');
    source(actions,r.place,r.ask);
    text(main,'p',r.voice,'readTip');
    const words=row(main,'gloss');
    for(const [word,sound,note] of r.words){
      const item=row(words,'wordEntry');
      const name=text(item,'b',word);text(name,'small',sound);
      text(item,'span',note);
    }
    text(main,'p',r.sense,'meaningNote');
    const challenge=row(main,'think');
    text(challenge,'small','考点 · '+r.focus);
    text(challenge,'strong',r.ask);
    const reveal=row(challenge,'focusTools');
    const help=text(challenge,'p','','reply');help.setAttribute('aria-live','polite');
    const hint=btn(reveal,'给我提示',()=>{help.textContent=r.hint;help.scrollIntoView({block:'nearest'});},'getHint');
    btn(reveal,'看讲解',()=>{
      help.textContent=r.why;hint.hidden=true;help.scrollIntoView({block:'nearest'});
    },'explain');
    if(r.proof&&canRead)btn(reveal,'找依据 · '+r.proof[0]+'页',()=>evidencePage(layer,r.proof,r.ask));
    const foot=row(main,'focusTools');
    btn(foot,'回到互动',()=>goStudy(i),'goStudy');
    btn(foot,i<3?'下一处 ›':'试一试 ›',()=>i<3?focus(i+1):write(),'nextFocus');
  }
  function write(){
    index=4;choose(-1);nav();
    const main=row(body,'studyNote');
    text(main,'small',guide.theme,'aim');
    text(main,'strong',guide.task);
    if(guide.guide)text(main,'p',guide.guide);
    if(guide.extra)source(row(main,'focusTools'),guide.extra,guide.task,'阅读链接');
    const box=text(main,'textarea','');box.rows=5;box.maxLength=700;
    box.id='writeBack';box.setAttribute('aria-label',guide.task);
    box.placeholder=guide.guide?'在这里写下你的想法……':'每行一句，标点可省略';
    box.value=saved[taskKey]||'';
    const controls=row(main,'focusTools');
    const result=text(main,'p','','reply');result.setAttribute('aria-live','polite');
    btn(controls,'存到本机',()=>{
      saved[taskKey]=box.value;
      result.textContent=save()?'已保存到这台设备。':'未能保存，请先复制你的文字。';
    },'saveDraft');
    if(!guide.guide)btn(controls,'核对默写',()=>{
      const input=Array.from(box.value.replace(/[，。！？、；,.!?;\s]/gu,''));
      const correct=Array.from(full.join(''));
      if(input.length!==correct.length)result.textContent='全诗四句，每句七个字。你写了 '+input.length+' 个字，先找一找有没有漏写或多写。';
      else{
        const diff=correct.flatMap((s,j)=>input[j]===s?[]:['第'+(1+Math.floor(j/7))+'句第'+(1+j%7)+'字应为“'+s+'”']);
        result.textContent=diff.length?diff.slice(0,3).join('。')+'。再改一改。':'四句的字和顺序都对了。再读一遍，读出孩子学种瓜的认真。';
      }
    },'checkWriting');
    btn(controls,'回到讲解',()=>focus(0));
    box.oninput=()=>result.textContent='';
  }
  focus(index);
}
