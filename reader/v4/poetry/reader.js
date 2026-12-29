// A lesson runs on the live book. The stage, camera and audio context are
// borrowed from the reader; no copy of the desk or additional WebGL context.
let activePoem=null;
function openPoem(){
  if(busy||activePoem)return;
  const poem=poemFor(book,pages);
  if(!poem)return;
  if(!renderer){if(poem.id==='cunwan')openFlatPoem();else message('立体导读需要开启 WebGL，仍可阅读原文。');return;}
  effect('slide');
  beginPoetry(poem);
}
async function beginPoetry(poem){
  const layer=$('poemLayer');
  busy=true;
  const state={sunset:35,hour:68,wind:45,level:95,grass:92,side:true,ridge:100,path:0,turn:0};
  const lesson=lessonData[poem.id];
  lesson?.actions.forEach(([field],i)=>state[field]=lesson.initial?.[i]||0);
  let village,ui,director,frameId=0,opening=0,closed=false,animating=true;
  const start=performance.now(),mark=focus;
  const small=matchMedia('(pointer:coarse)').matches||Math.min(innerWidth,innerHeight)<=540;
  let dirty=true,lateFrames=0,penalty=1;
  function resolution(){
    if(!small)return;
    const h=innerHeight,w=innerWidth;
    const [ratio,pixels]=({fluid:[1,410000],standard:[1.35,660000],high:[1.9,1350000]})[quality]||[1.35,660000];
    const desired=Math.min(devicePixelRatio,ratio,Math.sqrt(pixels/(w*h)))*penalty;
    renderer.setDrawingBufferSize(w,h,desired);
  }
  const tall=()=>innerWidth<820||innerHeight>innerWidth;
  let pausedSince=0,pausedDuration=0;
  const time=()=>reduced.matches?0:((pausedSince||performance.now())-start-pausedDuration)/1000;
  function paint(){dirty=true;}
  function draw(now,take={film:false,line:-1,progress:0}){
    if(!village||closed)return;
    const w=innerWidth,h=innerHeight,portrait=tall()&&h>w*.90;
    const singlePage=pages.length===1;
    const shot={defer:true,verse:true,
      width:portrait?Math.min(.545*w/h,.315):Math.min(.409*w/h,.636),
      x:portrait?.50:.633, y:portrait?.437:.696,
      offset:singlePage?.5:.257};
    if(lesson){
      if(!singlePage)shot.offset=onLeaf(poem,pages[0])?-.17:.17;
      shot.width*=portrait?.94:.88;
      shot.x=portrait?.5:.643;
    }
    if(village.walk){
      shot.width=Math.min(.472*w/h,h<540?.455:.552);
      shot.y=portrait?.425:.674;
    }
    if(village.moon?.enabled){
      shot.x=.5;shot.y=portrait?.61:.71;shot.width=Math.min(.51*w/h,.62);
    }
    // Winter owns the entire move, including the reading pose at both ends.
    // Leave the shared background on the desk until the 3D room covers it.
    const winter=village.winter?.enabled;
    const summer=village.summer?.enabled;
    const plum=village.plum?.enabled;
    if(plum){shot.x=.5;shot.y=portrait?.606:.676;shot.width=portrait?.48*w/h:.53;shot.offset=singlePage?.5:0;}
    const reveal=plum?opening*smooth((village.plum.t-6)/7):summer?opening*Math.min(1,village.summer.t/7):opening;
    const {pivot}=windowView.frame(winter?0:reveal,0,.35,shot);
    const slope=smooth((opening-.025)/.94);
    village.root.position.copy(pivot);
    village.root.position.y+=.006;
    village.root.position.x+=(1-slope)*(lesson?(singlePage?0:shot.offset*1.72):singlePage?.13:.37);
    village.root.position.z+=(1-slope)*(poem.id==='fields'?-.3:.46);
    if(village.timedFolds){
      // Leave the illustration with the small first cuts, then move inland
      // before the full near bank appears.
      const shift=1-smooth(opening*2.25);
      village.root.position.z=pivot.z+.38*shift;
      village.root.position.x=pivot.x+(singlePage?.13:.37)*shift;
    }
    village.root.rotation.y=state.turn*slope;
    // The spring integrator expects elapsed time. Undo the easing of the
    // shared camera for the cut-paper hinges alone.
    const rise=(winter||summer) ? opening : village.timedFolds ? .5-Math.sin(Math.asin(1-2*opening)/3) : slope;
    village.update(time(),rise,take);
    if(village.root.userData.hidden)village.root.visible=false;
    if(plum)village.frame(eye,pivot,shot,portrait,take,now,opening,departing);
    else if(winter||summer){
      camera(1);
      village.frame(eye,pivot,shot,portrait,take,now,opening,departing);
    }else if(departing){
      const blend=smooth((opening-.58)/.42);
      eye.position.lerp(departing.position,blend);
      eye.quaternion.slerp(departing.quaternion,blend);
      const proj=eye.projectionMatrix.elements;
      for(const i of [8,9])proj[i]=mix(proj[i],departing.projectionMatrix.elements[i],blend);
      eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();eye.updateMatrixWorld();
      windowView.invalidate();
    }else if(village.frame&&!village.winter&&!village.summer&&!village.plum)village.frame(eye,pivot,shot,portrait,take,now,opening);
    else if(!village.moon?.enabled)director.frame(pivot,shot,portrait,take,now,opening);
    village.winter?.capture(renderer,stage);
    if(!village.eyes?.render(renderer,stage,eye,take,now,opening,departing))renderer.render(stage,eye);
    dirty=false;
  }
  let last=0,departing=null;
  function cycle(now){
    if(closed||animating)return;
    if(!document.hidden){
      const take=ui.sync();
      if(ui.suspended&&!pausedSince)pausedSince=now;
      if(!ui.suspended&&pausedSince){pausedDuration+=now-pausedSince;pausedSince=0;}
      const dt=now-last;
      // One draw at most per display frame even during continuous dragging.
      const running=!ui.suspended&&(village.winter?.enabled?village.winter.animate:village.plum?.enabled?village.plum.animate:village.summer?.enabled?village.summer.animate:!reduced.matches);
      if(dirty||(running&&dt>=1000/60-1)){
        if(small&&running&&last&&penalty===1&&quality==='standard'){
          lateFrames=dt>44?lateFrames+1:Math.max(0,lateFrames-1);
          if(lateFrames>=6){penalty=.78;resolution();}
        }
        draw(now,take);last=now;
      }
    }
    frameId=requestAnimationFrame(cycle);
  }
  function destroy(){
    closed=true;cancelAnimationFrame(frameId);
    ui?.dispose();ui=null;
    if(village){stage.remove(village.root);village.dispose();}
    layer.replaceChildren();layer.hidden=true;
    document.body.classList.remove('inVerse');
    windowView.reset();
    if(small)size();
    $('stage').inert=false;
    activePoem=null;
    busy=false;
    finish(mark);
  }
  async function leave(){
    if(closed||animating)return;
    if(pausedSince){pausedDuration+=performance.now()-pausedSince;pausedSince=0;}
    animating=true;
    layer.classList.remove('verseReady');
    layer.inert=true;
    ui?.stop();effect('close');
    departing=eye.clone();
    await animate(1490,t=>{opening=1-smooth(t);draw(performance.now());});
    destroy();
  }
  activePoem={leave,resize(){windowView.invalidate();resolution();paint();}};
  const waiting=poem.id==='ice'?0:setTimeout(()=>activity.textContent='展卷中…',280);
  try{
    const load=src=>new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.onload=resolve;script.onerror=reject;script.src=src;document.head.append(script);
    });
    const parts=poem.id==='garden'?[window.createGarden||load('unit-garden.js')]:lesson?[window.createPaperWorld||load('unit-world.js'),
      window.bookClips?.[poem.id]||load('unit-'+poem.id+'.js')]:[window.createVillage||load('cunwan.js')];
    await Promise.all([windowView.preparePoem(),...parts]);
    if(closed)return;
    resolution();
    village=poem.id==='garden'?await window.createGarden(THREE,state,reduced.matches,small):lesson?window.createPaperWorld(THREE,state,reduced.matches,small,poem.id):window.createVillage(THREE,state,reduced.matches,small);
    if(poem.id==='moon')village=await window.makeMoon(THREE,village,reduced.matches,small);
    if(poem.id==='plum')village=await window.makePlum(THREE,village,reduced.matches,small,pages.indexOf(16),pages.length);
    if(poem.id==='fields')village=await window.makeSummer(THREE,village,{
      one:pages.length===1,y:leaves[pages.length===1?1:0].data.pos[(NX/2)*3+1],small,reduced:reduced.matches});
    if(poem.id==='ice')village=await window.makeWinter(THREE,village,{
      image:windowView.image,nx:NX,one:pages.length===1,leaf:leaves[pages.length===1?1:0],mobile:small,reduced:reduced.matches});
    director=poetryCamera(village,state);
    stage.add(village.root);
    document.body.classList.add('inVerse');
    $('stage').scrollTo(0,0);
    $('stage').inert=true;layer.hidden=false;layer.inert=false;
    ui=showVerses({layer,state,poem,leave,paint,village,time});
    await Promise.all([ui.prepared,animate(2020/(ui.tempo||1),t=>{
      opening=(village.winter?.enabled||village.summer?.enabled)?t:smooth(t);
      draw(performance.now());
    })]);
    animating=false;
    layer.classList.add('verseReady');
    village.ready?.();
    ui.ready();
    cycle(performance.now());
  }catch(e){
    console.error(e);destroy();message('诗境未能展开，请再点一次');
  }finally{clearTimeout(waiting);}
}
