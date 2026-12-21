// Shared camera for paper-bound scenes. Default framing is the approved microscope.
const windowView=(()=>{
  const back=document.createElement('div'), pane=new Image(), light=document.createElement('div');
  back.id='windowView';
  back.setAttribute('aria-hidden','true');
  pane.alt='';
  light.className='sunbeams';
  back.append(pane,light);
  const original=new THREE.Mesh(leaves[1].obj.geometry,
    new THREE.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,
      polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
  original.visible=false;
  original.frustumCulled=false;
  reading.add(original);
  let warmed,active=false,lastView='';
  const pivot=new THREE.Vector3();
  // Deterministic, softly defocused motes suspended in the light from the left.
  for(let i=0;i<44;i++){
    const p=document.createElement('i'), r=1.2+((i*13)%19)/6;
    p.style.cssText='left:'+(6+(i*53%88))+'%;top:'+(9+(i*29%62))+'%;width:'+r+'px;height:'+r+
      'px;animation-duration:'+(8+i%7)+'s;animation-delay:-'+(i%11)+'s;filter:blur('+(r*.23)+'px)';
    light.append(p);
  }
  function prepareWindow(url=roomURL){
    if(!warmed){
      pane.src=url;
      warmed=pane.decode().catch(()=>{pane.hidden=true;console.warn('Window panorama unavailable, using the desk light.');});
    }
    return warmed;
  }
  function reset(){
    if(!active)return;
    active=false;lastView='';
    back.remove();
    original.visible=false;
    original.material.map=null;
    $('room').style.cssText='';
    canvas.style.filter='';
    $('shade').style.opacity='';
  }
  function frame(t,q,pitch,shot={}){
    if(!active){
      active=true;
      canvas.before(back);
      $('room').style.transition='none';
    }
    const w=innerWidth,h=innerHeight,one=pages.length===1;
    const sweep=smooth((t-.015)/.965), height=clamp(pitch-.35,-.22,.70);
    const angle=mix(mix(1.393,Math.PI/2,viewBlend),.35+height,sweep);
    const scale=shot.width??(one?Math.min(.565,1.21*w/h):.545);
    const key=[w,h,t,q,angle,one,scale,shot.x,shot.y,shot.offset].join('/');
    if(key!==lastView){
      // Return to the exact reading camera at t=0, including focus mode.
      camera(1);
      const radius=mix(eye.position.length(),4.35,sweep);
      pivot.set(reading.position.x+(shot.offset??.5),leaves[1].data.pos[(NX/2)*3+1],.025);
      const target=pivot.clone().multiplyScalar(sweep);
      eye.position.set(0,radius*Math.sin(angle),radius*Math.cos(angle)).add(target);
      eye.lookAt(target);
      const width=mix(unit,h*scale*(1-.36*Math.max(0,height)),sweep);
      eye.fov=360/Math.PI*Math.atan(h/(2*radius*width));
      eye.updateProjectionMatrix();
      eye.projectionMatrix.elements[8]=mix(0,shot.x===undefined?(one?0:-.113):1-2*shot.x,sweep);
      eye.projectionMatrix.elements[9]=mix(2*middle/h-1,shot.y===undefined?(h<470?.365:.426)-height*.31:2*shot.y-1,sweep);
      eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
      eye.updateMatrixWorld();
      // Keep the printed microscope in register while it lifts out of the illustration.
      original.visible=book.lessons!==undefined&&t<.35&&pages.at(-1)===7;
      if(original.visible){
        original.material.map=texture(book,7).map;
        original.material.opacity=1-smooth((t-.07)/.092);
      }
      // The high desk and the matching low window meet over the same stretch of wood.
      const reveal=smooth((sweep-.04)/.91);
      const drift=(1-reveal)*.50+height*.26+q*.06;
      const room=$('room');
      room.style.transform='scale('+mix(1.68,1.09,sweep)+') translateY('+(-12*(1-sweep))+'%)';
      room.style.filter='brightness('+(.72+.19*sweep-q*.25)+') blur('+(2+1.4*sweep+q*8)+'px)';
      $('shade').style.opacity=1-sweep;
      back.style.opacity=smooth(sweep/.58);
      const span=Math.max(w*1.035,h*1.62);
      pane.style.width=span+'px';
      pane.style.left=(w*.5-span*(one?.407:.5))+'px';
      pane.style.top=(h*.50-span*.5625*.567)+'px';
      pane.style.transform='translateY('+(-h*drift)+'px) scale('+(1+.08*(1-reveal)+.12*q)+')';
      pane.style.filter='blur('+(Math.min(8,Math.max(4,w*.0044))+q*8)+'px) brightness('+(1.04-q*.4)+')';
      light.style.opacity=reveal*(1-q);
      canvas.style.filter=q?'blur('+(q*11)+'px) brightness('+(1-q*.37)+')':'';
      if(!shot.defer)renderer.render(stage,eye);
      lastView=key;
    }
    const anchor=pivot.clone();
    anchor.z=mix(.217,.025,smooth((t-.18)/.6));
    return {camera:eye,anchor,angle,pivot};
  }
  return {prepare:prepareWindow,frame,reset,invalidate(){lastView='';}};
})();
