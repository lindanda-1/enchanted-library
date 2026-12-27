// A camera track expressed in book coordinates. Each take has a short
// travelling component; the clock is shared with the recitation.
function poetryCamera(village,state){
  const still=[0,0,0,.35,0,1,0,0];
  const focusPoint=new THREE.Vector3(),offset=new THREE.Vector3();
  let current=still.slice(),from=current,changed=0,lastKey='';
  let heroX=0;
  function view(i,t,film,portrait){
    if(village.shot)return village.shot(i,t,film,portrait);
    // target x/y/z, elevation, azimuth, optical push and centred composition.
    const k=film?1:0;
    if(!film&&i===1)return [0,0,0,.35,0,1,0,0]; // all solar positions are reachable
    switch(i){
      case 0:return [.058-.11*t,.13,.047,.63-.15*t,.29-.17*t,film?(portrait?1.19+.13*t:1.44+.14*t):1.15,k];
      case 1:return [.03,.333-.079*t,-.28,.257-.074*t,.17-.09*t,1.41+.32*t,k];
      case 2:return [heroX+.052,.272,.359,.28-.074*t,-.49+.34*t,film?1.62+.22*t:1.39,k];
      case 3:return [heroX+.04,.347,.40,.172-.065*t,.18+.33*t,film?(portrait?2.72+.51*t:2.33+.31*t):1.80,k];
      default:return [0,.218,0,.35,0,1,k];
    }
  }
  function frame(pivot,shot,portrait,take,now,opening){
    const film=take.film;
    const id=take.line;
    const key=(film?'film':'page')+id;
    const phase=film?take.progress:.48;
    heroX=village.animal?.position.x||0;
    if(key!==lastKey){
      from=current.slice();changed=now;
      lastKey=key;
    }
    const to=id===-1&&!film?still.slice():view(id,phase,film,portrait);
    to[7]=id===-1||(village.sunWorld&&id===1)?0:1;
    const elapsed=now-changed;
    const blend=reduced.matches?1:smooth(elapsed/(film?1070:820));
    current=to.map((v,j)=>mix(from[j],v,blend));
    const [x,y,z,tilt,yaw,zoom,centering,pan]=current;
    if(opening<1)return;
    // Aim from a true orbit so the foreground separates from distant hills.
    focusPoint.set(x,y,z).applyAxisAngle(THREE.Object3D.DEFAULT_UP,state.turn).add(pivot);
    offset.set(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt));
    const distance=4.35/zoom;
    eye.position.copy(focusPoint).addScaledVector(offset,distance);
    eye.lookAt(focusPoint);
    eye.updateProjectionMatrix();
    eye.projectionMatrix.elements[8]=1-2*mix(shot.x,.5,centering);
    const yStudy=shot.y-(portrait?.103:.18)*pan;
    eye.projectionMatrix.elements[9]=2*mix(yStudy,portrait?.465:.508,centering)-1;
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
    eye.updateMatrixWorld();
  }
  return {frame};
}
