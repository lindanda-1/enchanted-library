// The reader owns book position, the original experiment owns its 3D cameras.
const workshop=$('workshop'), activity=$('activity');
let activeFrame=null,disposeActivity=null;
function updateActivity() {
  const number=pages[0], lesson=Math.floor(number/2);
  let label='',action;
  if(book.lessons){
    $('title').textContent=lesson?'科学 · 第 '+lesson+' 课':'科学 · 微观世界';
    if(lesson){
      label='做实验';
      action=()=>openLab(lesson-1,focus%2===0);
    }
  }
  const poem=book.key==='yw';
  const hasLesson=book.sample ? number>1 : pages.includes(poem?9:8);
  if(!book.pdf&&!book.lessons && hasLesson){
    label=poem?'入诗境':'搭积木';
    action=poem?openPoem:openBlocks;
    if(book.sample)$('title').textContent=book.subject+' · 互动课';
  }
  activity.hidden=!label;
  activity.textContent=label;
  activity.onclick=()=>{if(!busy&&!drag&&action)action();};
}
function scienceHit(x,y) {
  if(!book.lessons || pages[0]===1)return false;
  const offset=(x-innerWidth/2)/unit;
  const u=pages.length===2?offset+(offset<0?1:0):offset+.5;
  if(u<.10||u>.90||Math.abs(y-middle)>.3*D*unit)return false;
  openLab(Math.floor(pages[0]/2)-1,pages.length===2?offset<0:focus%2===0);
  return true;
}
function leaveActivity(){
  if(workshop.open)workshop.close();
}
workshop.onclose=()=>{
  activeFrame=null;
  if(disposeActivity)disposeActivity();
  disposeActivity=null;
  workshop.replaceChildren();
  redraw();
};
addEventListener('message',event=>{
  if(activeFrame && event.source===activeFrame.contentWindow && event.data==='shiguang:close-lab')leaveActivity();
});
function openLab(index,left) {
  if(workshop.open)return;
  if(!renderer){message('此实验需要浏览器支持 WebGL');return;}
  workshop.innerHTML='<div class="labWait"><div><small>微观世界　/　0'+(index+1)+'</small><h2>'+book.lessons[index]+'</h2><p>正在准备实验器材…</p><button class="go">回到书页</button></div></div>';
  workshop.querySelector('button').onclick=leaveActivity;
  workshop.showModal();
  const frame=document.createElement('iframe');
  frame.title=book.lessons[index];
  frame.allow='autoplay; fullscreen';
  activeFrame=frame;
  frame.onload=async()=>{
    if(activeFrame!==frame)return;
    try {
      const ok=await frame.contentWindow.openExperiment(index,left,muted);
      if(activeFrame!==frame)return;
      if(!ok)throw Error('WebGL unavailable');
      frame.style.visibility='visible';
      frame.focus();
      workshop.querySelector('.labWait').hidden=true;
    }catch(e){
      if(activeFrame===frame)workshop.querySelector('p').textContent='实验器材加载失败，请检查 WebGL 后重试。';
    }
  };
  const packed=$('science-lab');
  if(packed){
    const data=atob(packed.textContent),bytes=new Uint8Array(data.length);
    for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i);
    frame.srcdoc=new TextDecoder().decode(bytes);
  }else frame.src='lab.html';
  workshop.append(frame);
}
