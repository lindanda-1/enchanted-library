// Normalized regions refer to the verified unmodified leaf. Keep turn gestures
// separate from taps, and never transfer a lesson onto a different edition.
const poems=[{
  id:'cunwan',title:'村晚',subject:'yw',edition:'1211001502191',page:9,studio:3,
  areas:[[.17,.042,.81,.35],[.26,.758,.984,.992]]
}];
function poemFor(b,list){
  return !b.pdf&&poems.find(p=>p.subject===b.key&&
    ((b.sample&&list.some(n=>n>1))||(b.code===p.edition&&list.includes(p.page))));
}
function poemHit(x,y){
  const poem=poemFor(book,pages);
  if(!poem||book.sample||!renderer)return false;
  ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},eye);
  const at=ray.intersectObject(leaves[1].obj,false)[0]?.uv;
  if(!at)return false;
  const u=at.x,v=1-at.y;
  if(!poem.areas.some(([l,t,r,b])=>u>=l&&u<=r&&v>=t&&v<=b))return false;
  activity.click();return true;
}
const workshop=$('workshop'), activity=$('activity');
let disposeActivity=null;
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
  const poem=poemFor(book,pages);
  const hasLesson=poem||(book.key==='sx'&&(book.sample?number>1:pages.includes(8)));
  if(!book.pdf&&!book.lessons && hasLesson){
    label=poem?(verseComplete(poem)?'入诗境 · 已研读':'入诗境'):'搭积木';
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

  if(disposeActivity)disposeActivity();
  disposeActivity=null;
  workshop.replaceChildren();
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
