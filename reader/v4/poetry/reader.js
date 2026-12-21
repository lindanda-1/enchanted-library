// A lesson runs on the live book. The stage, camera and audio context are
// borrowed from the reader; no copy of the desk or additional WebGL context.
let activePoem=null;
function openPoem(){
  if(!renderer){openFlatPoem();return;}
  if(busy||activePoem)return;
  const poem=poemFor(book,pages);
  if(!poem)return;
  effect('slide');
  beginPoetry(poem);
}
async function beginPoetry(poem){
  const layer=$('poemLayer');
  busy=true;
  const state={hour:68,wind:45,level:95,grass:92,side:true,ridge:100,path:0,turn:0};
  let village,ui,frameId=0,opening=0,closed=false,animating=true;
  const start=performance.now(),mark=focus;
  const tall=()=>innerWidth<820||innerHeight>innerWidth;
  const time=()=>reduced.matches?0:(performance.now()-start)/1000;
  function paint(){
    if(!village||closed)return;
    const w=innerWidth,h=innerHeight,portrait=tall()&&h>w*.90;
    const singlePage=pages.length===1;
    const shot={defer:true,
      width:portrait?Math.min(.545*w/h,.315):Math.min(.409*w/h,.636),
      x:portrait?.50:.633, y:portrait?.437:.696,
      offset:singlePage?.5:.257};
    const {pivot}=windowView.frame(opening,0,.35,shot);
    const slope=smooth((opening-.025)/.94);
    village.root.position.copy(pivot);
    village.root.position.y+=.006;
    village.root.position.x+=(1-slope)*(singlePage?.13:.37);
    village.root.position.z+=(1-slope)*.46;
    village.root.rotation.y=state.turn*slope;
    village.update(time(),slope);
    if(village.root.userData.hidden)village.root.visible=false;
    renderer.render(stage,eye);
  }
  function cycle(now){
    if(closed||animating||reduced.matches)return;
    if(!document.hidden && now-last>1000/(quality==='fluid'?22:35)){paint();last=now;}
    frameId=requestAnimationFrame(cycle);
  }
  let last=0;
  function destroy(){
    closed=true;cancelAnimationFrame(frameId);
    ui?.dispose();ui=null;
    if(village){stage.remove(village.root);village.dispose();}
    layer.replaceChildren();layer.hidden=true;
    document.body.classList.remove('inVerse');
    windowView.reset();
    $('stage').inert=false;
    activePoem=null;
    busy=false;
    finish(mark);
  }
  async function leave(){
    if(closed||animating)return;
    animating=true;
    layer.classList.remove('verseReady');
    layer.inert=true;
    ui?.stop();effect('close');
    await animate(1490,t=>{opening=1-smooth(t);paint();});
    destroy();
  }
  activePoem={leave,resize(){windowView.invalidate();paint();}};
  const waiting=setTimeout(()=>activity.textContent='展卷中…',280);
  try{
    await Promise.all([windowView.prepare(),window.createVillage?null:new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.onload=resolve;script.onerror=reject;script.src='cunwan.js';document.head.append(script);
    })]);
    if(closed)return;
    village=window.createVillage(THREE,state,reduced.matches);
    stage.add(village.root);
    document.body.classList.add('inVerse');
    $('stage').inert=true;layer.hidden=false;layer.inert=false;
    ui=showVerses({layer,state,poem,leave,paint,village,time});
    await animate(2020,t=>{opening=smooth(t);paint();});
    animating=false;
    layer.classList.add('verseReady');
    ui.ready();
    if(!reduced.matches)cycle(performance.now());
  }catch(e){
    console.error(e);destroy();message('诗境未能展开，请再点一次');
  }finally{clearTimeout(waiting);}
}
