// Maps V3's instrument coordinates onto the V4 curved sheet. Model space
// is centred on the stand, whose bottom is at y = -2.17.
const scopeRim=new T.DirectionalLight(0xffdf9e,2.15);
scopeRim.position.set(-3,4,-5);
const bounce=new T.DirectionalLight(0xfff6e7,1.65);
bounce.position.set(5,2,6);
scopeRim.visible=bounce.visible=false;
world.add(scopeRim,bounce);
// Broad window reflections on the enamel, glass and brass. The highlight
// follows the actual surface normals as the child rotates the instrument.
scope.traverse(o=>{
  const m=o.material;
  if(!m?.isMeshStandardMaterial||o===glow)return;
  const gold=m.color.getHex()===brass;
  m.metalness=gold?.61:.23;
  m.roughness=gold?.25:.34;
  m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 sheenDirection=reflect(-normalize(vViewPosition),normal);
      float broad=pow(max(0.,dot(sheenDirection,normalize(vec3(-.81,.36,.47)))),5.);
      float stripe=exp(-42.*pow(abs(sheenDirection.x+.72),2.))*smoothstep(-.1,.6,sheenDirection.z);
      float fresnel=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
      outgoingLight+=vec3(1.,.87,.62)*(.038*broad+.105*stripe+.075*fresnel);
      #include <opaque_fragment>`);
  };
});

function renderScope(){
  if(panel.hidden||labId!==2||!panel.classList.contains('micro'))return;
  const w=innerWidth,h=innerHeight,t=progress,q=nearEye;
  const dpr=Math.min(1.75,devicePixelRatio);
  if(modelCanvas.width!==Math.floor(w*dpr)||modelCanvas.height!==Math.floor(h*dpr))
    renderer.setSize(w*dpr,h*dpr,false);
  const {camera,anchor,angle}=reader.windowView.frame(t,q,pitch);
  const base=new T.Vector3(0,-2.17,0);
  const conversion=.181;
  // Start in the printed pose of src/art.js. Lift around the bottom of
  // the stand as the reader looks up. Keep the far edge on the same page.
  const reveal=smooth((t-.165)/.655);
  const grow=.652+.348*reveal+.014*Math.sin(Math.PI*clamp((t-.76)/.24));
  rig.scale.setScalar(grow);
  const upright=smooth((t-.175)/.49);
  rig.rotation.set((.34-angle)*(1-upright),-.18*(1-upright),0);
  scope.rotation.set(.27*(1-upright),mix(-.49,azimuth,upright)-.25*Math.sin(Math.PI*reveal),0);
  const foot=base.clone().applyQuaternion(scope.quaternion).applyQuaternion(rig.quaternion);
  rig.position.copy(base).addScaledVector(foot,-grow);
  const visible=smooth((t-.07)/.092);
  contact.visible=shadowFloor.visible=q<.72;
  contact.scale.setScalar(grow);
  contact.material.opacity=visible*(.15+.85*upright)*(1-smooth((q-.36)/.35));
  shadowFloor.material.opacity=.146*visible*upright*(1-smooth((q-.22)/.41));
  scopeRim.visible=bounce.visible=true;
  sun.position.set(-2.7,8,-2.35);
  world.updateMatrixWorld(true);
  // The same projection for both WebGL scenes keeps the contact point fixed
  // through orbit, aspect changes, and the return trip to the flat ink.
  const offset=camera.position.clone().sub(anchor).divideScalar(conversion);
  rideCam.aspect=w/h;
  rideCam.fov=camera.fov;
  rideCam.position.copy(base).add(offset);
  rideCam.quaternion.copy(camera.quaternion);
  rideCam.updateProjectionMatrix();
  rideCam.projectionMatrix.elements[8]=camera.projectionMatrix.elements[8];
  rideCam.projectionMatrix.elements[9]=camera.projectionMatrix.elements[9];
  rideCam.updateMatrixWorld();
  const focal=h/(2*Math.tan(rideCam.fov*Math.PI/360));
  let dist=offset.length();
  if(q>0){
    // Fly to the real ocular, then line up its aperture with the live specimen.
    const from=base.clone().project(rideCam);
    const focus=base.clone().lerp(frontGlass.getWorldPosition(new T.Vector3()),smooth(q*1.42));
    const theta=mix(angle,Math.PI/2-.0001,smooth(q*1.23));
    const end=focal*.61/Math.max(80,lens.clientWidth);
    dist=Math.exp(mix(Math.log(dist),Math.log(end),smooth((q-.12)/.88)));
    rideCam.position.set(focus.x,focus.y+Math.sin(theta)*dist,focus.z+Math.cos(theta)*dist);
    rideCam.lookAt(focus);
    rideCam.updateMatrixWorld();
    const box=$('lensWrap').getBoundingClientRect(),pan=smooth(q*1.85);
    rideCam.projectionMatrix.elements[8]=-mix(from.x,(2*box.left+box.width)/w-1,pan);
    rideCam.projectionMatrix.elements[9]=-mix(from.y,1-(2*box.top+box.height)/h,pan);
  }
  rideCam.projectionMatrixInverse.copy(rideCam.projectionMatrix).invert();
  modelCanvas.style.opacity=visible*(1-smooth((q-.765)/.205));
/* V3 OCULAR HUD */
}
