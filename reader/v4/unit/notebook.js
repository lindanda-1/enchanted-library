// Exercises borrow the book's progress store and never send a child's text away.
function observationPage(body,spec,saved,save,row,btn,tell){
  body.innerHTML='<h3>写在页边</h3><p></p><textarea id="observation" rows="5" maxlength="500" placeholder="写下你的发现……" aria-label="我的观察"></textarea>';
  body.querySelector('p').textContent=spec.note;
  const editor=body.querySelector('textarea');
  editor.value=saved.observation||'';
  const status=row(body,'verseTools');
  const button=btn(status,'保存手记',()=>{
    saved.observation=editor.value;
    if(save()){tell('手记已保存在这台设备上');button.textContent='已保存';}
  },'saveNote');
  const counter=row(status,'');
  function count(){counter.textContent=editor.value.length+' / 500';button.textContent='保存手记';}
  editor.oninput=count;count();
}
function readingChallenge(body,spec,saved,save,row,btn){
  body.innerHTML='<h3>理清线索</h3>';
  const prompt=row(body,'unitPrompt'),list=row(body,'unitCards'),result=row(body,'taskResult');
  result.setAttribute('aria-live','polite');
  let step=0;
  const [question,...events]=spec.task;
  prompt.textContent=question;
  for(const i of [2,0,1]){
    const card=btn(list,events[i],()=>{
      if(step!==i){result.textContent='回想一下课文，前面还有哪个片段？';return;}
      step++;card.disabled=true;card.textContent=step+'　'+events[i];
      result.textContent='已排好 '+step+' / 3';
      if(step===3)inference();
    });
  }
  function inference(){
    const [question,choices,correct,reason]=spec.infer;
    body.querySelector('h3').textContent='找出依据';
    list.replaceChildren();prompt.textContent=question;result.textContent='';
    choices.forEach((label,i)=>btn(list,label,()=>{
      if(i!==correct){result.textContent='这个细节能说明作者的感情吗？再找找。';return;}
      saved.evidence=true;save();
      result.textContent='读懂了！'+reason;
      Array.from(list.children).forEach((b,j)=>{b.disabled=true;b.setAttribute('aria-pressed',j===i);});
      btn(body,'再练一次',()=>readingChallenge(body,spec,saved,save,row,btn));
    }));
  }
}
