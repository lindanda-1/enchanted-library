const workshop=$('workshop'), activity=$('activity');
let disposeActivity=null;
function updateActivity() {
  $('unitMenu').hidden=!matchesVolume(book);
  const number=pages[0], lesson=Math.floor(number/2);
  let label='',action;
  if(book.lessons){
    $('title').textContent=lesson?'科学 · 第 '+lesson+' 课':'科学 · 微观世界';
    if(lesson){
      label='做实验';
      action=()=>openLab(lesson-1,focus%2===0);
    }
  }
  const poem=poemFor(book,pages);
  const hasLesson=poem||(book.key==='sx'&&(book.sample?number>1:pages.some(p=>p>=8&&p<=10)));
  if(!book.pdf&&!book.lessons && hasLesson){
    label=poem?(poem.label+(verseComplete(poem)?' · 已研读':'')):'搭积木';
    action=poem?openPoem:openMath;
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

  const wasMath=!!activeMath;
  if(disposeActivity)disposeActivity();
  disposeActivity=null;
  workshop.replaceChildren();
  if(wasMath&&spread(book,focus).length!==pages.length){
    const current=book;
    prepare(book,spread(book,focus)).then(()=>{if(book===current&&!busy&&!activeMath)finish(focus);}).catch(()=>message('书页加载失败'));
  }
  redraw();
};
const scienceLayer=$('scienceLayer'),liftedInk=new Map();
let scienceLab=null,scienceActive=false;
function updateInk(faces) {
  for(const map of liftedInk.values())map.dispose();
  liftedInk.clear();
  for(const [page,picture] of faces){
    const map=new THREE.CanvasTexture(picture);
    map.colorSpace=THREE.NoColorSpace;
    liftedInk.set(page,map);
  }
  drawRead(book,pages);
}
function returnFromLab(){
  if(!scienceActive)return;
  windowView.reset();
  scienceActive=false;
  scienceLayer.hidden=true;
  $('stage').inert=false;
  document.body.classList.remove('experiment');
  busy=false;
  updateInk(new Map());
  redraw();
}
function projectOnPaper([x,y,z]){
  const px=pages.length===1?(x<0?-.0001:.0001):x;
  const point=new THREE.Vector3(px,y,z).project(eye);
  return [(1+point.x)*innerWidth/2,(1-point.y)*innerHeight/2];
}
async function openLab(index,left) {
  if(scienceActive||busy||!book?.lessons)return;
  if(!renderer){message('此实验需要浏览器支持 WebGL');return;}
  busy=scienceActive=true;
  const waiting=setTimeout(()=>activity.textContent='准备中…',250);
  try{
    if(!scienceLab){
      if(!window.mountScience)await new Promise((resolve,reject)=>{
        const script=document.createElement('script');
        script.onload=resolve;script.onerror=reject;
        script.src='science.js';document.head.append(script);
      });
      scienceLab=window.mountScience(scienceLayer,{
        canvas,room:$('room'),windowView,reduced,sound,clamp,smooth,mix,W,D,width:()=>unit,
        aspectCorrection:()=>1080/(768*D*Math.sin(mix(1.393,Math.PI/2,viewBlend))),
        project:projectOnPaper,paper:updateInk,returned:returnFromLab
      });
    }
    scienceLayer.hidden=false;
    if(!await scienceLab.open(index,left))throw Error('Cannot lift object');
    $('stage').inert=true;
    document.body.classList.add('experiment');
  }catch(err){
    console.error(err);returnFromLab();message('无法加载实验，请检查网络与 WebGL');
  }finally{clearTimeout(waiting);}
}

let loadingMath,activeMath;
function mathBook(){
  const restore=()=>{
    activeMath=null;
    workshop.removeAttribute('data-math');
    document.body.classList.remove('math-open');
    windowView.reset();
    eye.up.set(0,1,0);
  };
  // Never redraw a leaf under a moving finger. Resample the same spread
  // during rotation; resolve single/double page layout after returning.
  const bridge={scene:stage,camera:eye,gl:renderer,reading,leaves,sun,windowView,restore,readView:()=>camera(1),
    resize(){windowView.invalidate();drawRead(book,pages);bridge.invalidate?.();}};
  document.body.classList.add('math-open');
  workshop.dataset.math='';
  activeMath=bridge;
  return bridge;
}
function loadMath(){
  if(window.Math3D)return Promise.resolve();
  return loadingMath??=new Promise((resolve,reject)=>{
    const file=document.createElement('script');file.src='math3d.js';
    file.onload=resolve;file.onerror=()=>{loadingMath=null;file.remove();reject(Error('Math3D'));};
    document.head.append(file);
  });
}
async function openMath(){
  if(workshop.open||busy||!book||book.key!=='sx'||book.pdf)return;
  if(!renderer){message('积木实验需要 WebGL');return;}
  const current=book;
  try{
    const before=pages;
    await Promise.all([loadMath(),windowView.prepare()]);
    if(current!==book||before!==pages||workshop.open||busy||drag)return;
    const host=document.createElement('div'),root=host.attachShadow({mode:'open'});
    root.innerHTML='<style>'+window.Math3D.css+'</style>'+window.Math3D.layout();
    const bridge=mathBook();
    workshop.replaceChildren(host);workshop.showModal();
    disposeActivity=window.Math3D.mount({root,bridge,T:THREE,reduced:reduced.matches,exit:leaveActivity,
      classic(){
        disposeActivity?.();disposeActivity=null;
        openBlocks();
      }});
  }catch(error){
    activeMath?.restore();console.error(error);leaveActivity();message('数学实验室打开失败，请稍后重试。');
  }
}
