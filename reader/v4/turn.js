// Gesture state is held until the captured pointer releases or cancels.
function flip(a,b,duration=.64,progress=0,target=1,speed=0) {
  if(target)sound(duration);
  // Cubic Hermite easing carries the release velocity into a damped landing.
  const travel=Math.abs(target-progress);
  const ms=Math.max(230,duration*1000*travel/(1+.3*speed));
  const slope=clamp(speed*ms/(1000*Math.max(.001,travel)),0,2);
  return animate(ms,t=>drawRead(book,a,b,mix(progress,target,smooth(t)+slope*t*(1-t)**2)));
}
async function jump(n) {
  if(!book||busy||drag||n<1||n>book.total)return;
  if(!book.pages.includes(n))return gap(n,n>focus?1:-1);
  const dest=spread(book,n);
  if(pages.includes(n)){finish(n);return;}
  busy=true;
  corner=1;
  const toolbar=document.querySelector('nav');
  toolbar.inert=true;
  const wait=setTimeout(()=>toolbar.setAttribute('aria-busy','true'),360);
  try{
    await prepare(book,dest);
    await flip(pages,dest);
    finish(n);
  }catch(err){busy=false;redraw();message('这一页无法读取');}
  finally{
    clearTimeout(wait);
    toolbar.removeAttribute('aria-busy');
    toolbar.inert=false;
  }
}
const adjacent=dir=>dir>0?pages.at(-1)+1:pages[0]-1;
const turn=dir=>jump(adjacent(dir));
function inside(x,y) {
  return Math.abs(x-innerWidth/2)<unit*pages.length*.52&&Math.abs(y-middle)<unit*D*.53;
}
frame.onpointerdown=e=>{
  if(busy||e.button!==0||drag||press||!e.isPrimary)return;
  const x=e.clientX,y=e.clientY,dir=x>innerWidth/2?1:-1;
  if(!pages.length){
    const b=pick(x,y);
    if(!b||(book&&b!==book))return;
    if(!book)hover(b);
    press={b,x,y,id:e.pointerId};
    frame.setPointerCapture(e.pointerId);
    return;
  }
  if(!inside(x,y))return;
  frame.setPointerCapture(e.pointerId);
  drag={x,y,dir,id:e.pointerId,t:0,velocity:0,last:e.timeStamp};
  corner=clamp((y-middle)/(unit*D*.39),-1,1);
};
// Coalesce touch samples without dropping any velocity or curl information.
function dragFrame(d){
  if(d.pending)return;
  d.pending=requestAnimationFrame(()=>{
    d.pending=0;
    if(drag===d&&d.ready)drawRead(book,pages,d.to,d.t);
  });
}
frame.onpointermove=e=>{
  if(busy)return;
  const x=e.clientX,y=e.clientY;
  if(!book){if(!press&&e.pointerType==='mouse')hover(pick(x,y));return;}
  if(!pages.length){frame.style.cursor=pick(x,y)===book?'pointer':'default';return;}
  if(!drag){frame.style.cursor=inside(x,y)?'grab':'default';return;}
  if(drag.id!==e.pointerId)return;
  const d=drag,dx=d.x-x;
  if(!d.to&&Math.abs(dx)>7) {
    if(pages.length===1)d.dir=Math.sign(dx);
    if(dx*d.dir<0)return;
    d.n=adjacent(d.dir);
    if(!book.pages.includes(d.n))return;
    d.to=spread(book,d.n);
    sound(.3);
    frame.style.cursor='grabbing';
    d.loading=prepare(book,d.to).then(()=>{
      d.ready=true;
      if(drag===d)dragFrame(d);
    }).catch(()=>{d.failed=true;});
  }
  if(!d.to)return;
  const t=clamp(dx*d.dir/(unit*(pages.length===1?1.06:1.65)),0,.99);
  corner=clamp((d.y*.72+y*.28-middle)/(unit*D*.39),-1,1);
  d.velocity=mix(d.velocity,(t-d.t)*1000/Math.max(e.timeStamp-d.last,12),.58);
  d.last=e.timeStamp;d.t=t;
  if(d.ready)dragFrame(d);
};
async function release(e,cancel=false) {
  if(press&&press.id===e.pointerId){
    const start=press;press=null;
    if(!cancel&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<16){
      if(book)openCover();else choose(start.b);
    }else if(!book)hover(null);
    return;
  }
  if(!drag||drag.id!==e.pointerId)return;
  const d=drag;drag=null;
  frame.style.cursor='grab';
  if(!d.to) {
    if(!cancel&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<8&&book.sample&&pages[0]>1&&
       Math.abs(d.y-middle)<unit*.35&&Math.abs(d.x-innerWidth/2)<unit*(pages.length*.5-.10)){
      activity.click();return;
    }
    if(!cancel && Math.hypot(e.clientX-d.x,e.clientY-d.y)<8 && (poemHit(d.x,d.y)||scienceHit(d.x,d.y)))return;
    if(!cancel&&(Math.abs(e.clientX-d.x)<8&&Math.abs(e.clientY-d.y)<9||
      (d.x-e.clientX)*d.dir>unit*.28))turn(d.dir);
    return;
  }
  busy=true;
  await d.loading;
  const complete=!cancel&&!d.failed&&d.t>=.27;
  const momentum=clamp((complete?1:-1)*d.velocity*Math.exp(-(e.timeStamp-d.last)/90),0,2.5);
  if(!d.failed)await flip(pages,d.to,complete?.7:.82,d.t,complete?1:0,momentum);
  else message('这一页未加载，已回到原页');
  finish(complete?d.n:focus);
}
frame.onpointerup=e=>release(e);
frame.onpointercancel=e=>release(e,true);
frame.onlostpointercapture=e=>release(e,true);
frame.onpointerleave=()=>{if(!book&&!busy)hover(null);};
