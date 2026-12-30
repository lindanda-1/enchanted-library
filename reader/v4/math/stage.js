function makeStage(T,host,api,reduced,bridge){
  const {sin,cos,PI}=Math,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const {scene,camera,gl,reading,leaves,sun,windowView}=bridge;
  const canvas=host;
  const ctxGL=gl.getContext(),gpu=ctxGL.getExtension('WEBGL_debug_renderer_info');
  bridge.software=!!gpu&&/swiftshader|llvmpipe/i.test(ctxGL.getParameter(gpu.UNMASKED_RENDERER_WEBGL));
  // Keep UI and exact vector diagrams at device resolution during a gesture.
  // Only reduce fill rate on slow frames; restore the reader buffer at rest.
  let low=false,settle=0,previous=0,lag=0;
  function qualityDuringMotion(){
    const now=performance.now(),delta=now-previous;
    previous=now;
    if(delta>45&&delta<250)lag++;
    else if(delta>260||delta<26)lag=0;
    if(!low&&(bridge.software||lag>2)){
      const ratio=(bridge.software?430:1100)/Math.max(width,height);
      if(ratio<gl.getPixelRatio()){gl.setPixelRatio(ratio);low=true;}
    }
    if(!low)return;
    clearTimeout(settle);
    settle=setTimeout(()=>{
      if(stopped)return;
      bridge.restoreSize();low=false;invalidate();
    },bridge.software?460:190);
  }
  canvas.tabIndex=0;canvas.setAttribute('aria-label','三维实验台。方向键旋转，按加减键缩放。');
  const V=(...p)=>new T.Vector3(...p),ray=new T.Raycaster(),floor=new T.Plane(V(0,1,0),0);
  const anchor=new T.Group(),unit=.207;
  anchor.name='Math3D.BookAnchor';
  anchor.scale.setScalar(unit);
  reading.add(anchor);
  function register(){
    // The reading system reuses these buffers for single and double spreads.
    const pos=leaves[1].obj.geometry.attributes.position;
    let top=0;
    for(let i=0;i<pos.count;i++)top=Math.max(top,pos.getY(i));
    anchor.position.set(.61,top+.002,.075);
    anchor.updateWorldMatrix(true,true);
  }
  register();
  const pool=[],own=o=>(pool.push(o),o);
  // Rounded edge support loops, shared by every instance, flat contact faces.
  const geometry=own(new T.BoxGeometry(1,1,1,6,6,6));
  const pos=geometry.attributes.position,norm=geometry.attributes.normal;
  for(let i=0;i<pos.count;i++){
    const p=V().fromBufferAttribute(pos,i);
    for(const k of ['x','y','z'])p[k]=Math.sign(p[k])*[0,.444,.475,.5][Math.round(Math.abs(p[k])*6)];
    const core=p.clone().clampScalar(-.443,.443),normal=p.sub(core).normalize();
    core.addScaledVector(normal,.056);
    pos.setXYZ(i,...core.toArray());norm.setXYZ(i,...normal.toArray());
  }
  // On large builds the bevel is smaller than a few pixels. Keep the same
  // cell bounds, but draw its fine border in UV space on twelve triangles.
  let dense;
  function lowDetail(){
    if(dense)return dense;
    const tile=document.createElement('canvas');tile.width=tile.height=128;
    const g=tile.getContext('2d');
    for(const [i,ink] of ['#b9b9b9','#cccccc','#eeeeee','#ffffff'].entries()){
      g.fillStyle=ink;g.fillRect(i,i,128-i*2,128-i*2);
    }
    const texture=own(new T.CanvasTexture(tile));texture.colorSpace=T.SRGBColorSpace;
    const box=own(new T.BoxGeometry(1,1,1)),surface=own(new T.MeshLambertMaterial({map:texture}));
    const shellGeo=own(new T.BufferGeometry());
    for(const [name,stride] of [['position',3],['normal',3],['color',3],['uv',2]]){
      const attr=new T.BufferAttribute(new Float32Array(SIZE**3*36*stride),stride);
      shellGeo.setAttribute(name,attr.setUsage(T.DynamicDrawUsage));
    }
    const shell=new T.Mesh(shellGeo,own(new T.MeshLambertMaterial({map:texture,vertexColors:true})));
    shell.castShadow=shell.receiveShadow=true;
    shell.frustumCulled=false;root.add(shell);
    dense={box,surface,shell};
    return dense;
  }
  const colors=[0x3c99da,0xffb33c,0x19b8a0].map(c=>new T.Color(c));
  const shade=own(new T.MeshStandardMaterial({color:0x7ca6d9,transparent:true,opacity:.16,depthWrite:false}));
  const preview=own(new T.MeshBasicMaterial({color:0x13ba93,transparent:true,opacity:.58,depthWrite:false}));
  const ghost=new T.Mesh(geometry,preview);ghost.visible=false;
  const frame=new T.LineSegments(own(new T.EdgesGeometry(own(new T.BoxGeometry(1.03,1.03,1.03)))),
    own(new T.LineBasicMaterial({color:0x1d3846})));frame.visible=false;
  const root=new T.Group();root.name='Math3D.Blocks';anchor.add(root,ghost,frame);
  const solid=own(new T.InstancedMesh(geometry,own(new T.MeshStandardMaterial({roughness:.34,metalness:.05})),SIZE**3*2));
  const polished=solid.material;
  // Deterministic matte grain, small enough to preserve the flat teaching faces.
  const grain=new Uint8Array(128*128*4);
  let seed=79;
  for(let i=0;i<grain.length;i+=4){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    grain[i]=grain[i+1]=grain[i+2]=242+(seed>>>28)*.85;grain[i+3]=255;
  }
  polished.map=own(new T.DataTexture(grain,128,128));
  polished.map.generateMipmaps=true;polished.map.minFilter=T.LinearMipMapLinearFilter;
  polished.map.magFilter=T.LinearFilter;polished.map.needsUpdate=true;
  const glass=own(new T.InstancedMesh(geometry,shade,SIZE**3*2));
  const matrix=new T.Matrix4(),extension=paperExtension(T,bridge,anchor,geometry,own);
  solid.castShadow=solid.receiveShadow=true;
  for(const m of [solid,glass]){m.frustumCulled=false;m.count=0;root.add(m);}
  // Project the soft contact marks on the same unit grid used for ray casting.
  const tex=document.createElement('canvas');tex.width=tex.height=1024;
  const ctx=tex.getContext('2d'),map=own(new T.CanvasTexture(tex));map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=Math.min(8,gl.capabilities.getMaxAnisotropy());
  const board=new T.Mesh(own(new T.PlaneGeometry(8,8)),own(new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})));
  board.rotation.x=-PI/2;board.position.y=-.003;board.renderOrder=-2;root.add(board);
  let lastGround='';
  function paintGround(list,grid){
    const signature=String(grid)+list.filter(p=>!p[1]).map(key).join('/');
    if(signature===lastGround)return;
    lastGround=signature;
    const g=ctx;g.setTransform(128,0,0,128,512,512);g.clearRect(-4,-4,8,8);
    if(grid){
      g.fillStyle='#effaf4ab';g.fillRect(-3,-3,6,6);g.strokeStyle='#64988c';g.lineWidth=.011;
      for(let j=-3;j<=3;j++){
        g.beginPath();g.moveTo(j,-3);g.lineTo(j,3);g.moveTo(-3,j);g.lineTo(3,j);g.stroke();
        for(let k=-3;k<=3;k++){g.fillStyle='#467568';g.beginPath();g.arc(j,k,.024,0,PI*2);g.fill();}
      }
      for(const [angle,col] of [[0,'#3178e1'],[Math.PI/2,'#13a18d']]){
        g.save();g.rotate(angle);g.fillStyle=col;g.beginPath();g.moveTo(-.15,3.37);g.lineTo(0,3.1);g.lineTo(.15,3.37);g.fill();g.restore();
      }
    }
    g.save();g.shadowColor='#20437699';g.shadowBlur=39;g.shadowOffsetX=12;g.shadowOffsetY=-8;
    for(const [x,h,z] of list)if(!h){
      g.fillStyle='#1e457476';g.fillRect(x-2.96,z-2.96,.92,.92);
    }
    g.restore();map.needsUpdate=true;
  }
  let width=1,height=1,yaw=.64,pitch=.54,zoom=1,panX=0,panY=0,span=6,animation=0,raf=0,stopped=false;
  let state,points=[],target=V(0,.8,0),side=null,pose='iso';
  const ease=v=>clamp(v)**2*(3-2*clamp(v));
  let orthographic=0;
  const parallel=new T.Matrix4();
  let opening=reduced?1:0,progress=opening,liftFrame=0,closing=false;
  function unfold(close){
    if(closing)return;
    closing=!!close;
    cancelAnimationFrame(liftFrame);
    const start=performance.now(),first=progress,end=close?0:1,duration=close?580:1510;
    const lab=host.closest('.lab');
    function tick(now){
      if(stopped)return;
      const t=reduced?1:clamp((now-start)/duration);
      progress=first+(end-first)*t;
      opening=ease(progress/.82);
      lab.style.opacity=ease((progress-.63)/.37);
      lab.inert=t<1||!!close;
      lab.dataset.phase=t<1?(close?'return':'growing'):'ready';
      if(t<1)qualityDuringMotion();
      sync(state);
      if(t<1)liftFrame=requestAnimationFrame(tick);
      else if(close)close();
      else canvas.focus({preventScroll:true});
    }
    tick(start);
  }
  function updateCamera(){
    if(!width||!height)return;
    const portrait=width<=height,short=height<570;
    const centerY=portrait?clamp(.43-(844-height)*.00022,.36,.43):short?.43:.47;
    const ratio=width/height,flat=orthographic;
    const framing=portrait?clamp(4.48+(755-height)*.008,4.48,5.7):6.8;
    const half=Math.max(span*(portrait?.8:short?1.05:.87),(side?7.9:framing*(1-flat)+3.68*flat)/ratio)*unit/zoom;
    const aim=anchor.localToWorld(V(side||portrait?0:-.72*(1-flat),pose==='top'?0:target.y,0));
    if(frame.visible&&!side&&zoom>1&&(pose==='orbit'||pose==='iso')){
      aim.lerp(anchor.localToWorld(frame.position.clone()),ease((zoom-1)/1.2));
    }
    const direction=V(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch));
    const up=V(-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch));
    const turn=reading.getWorldQuaternion(new T.Quaternion());
    direction.applyQuaternion(turn);up.applyQuaternion(turn);
    camera.up.set(0,1,0);
    windowView.frame(opening,0,.45,{defer:true,verse:true,offset:.61,y:centerY});
    if(opening<1)bridge.readView();
    const r=4.35,oldShift=camera.projectionMatrix.elements[9];
    const pos=aim.clone().addScaledVector(direction,r);
    camera.position.lerp(pos,opening);
    camera.up.set(0,1,0).lerp(up,opening).normalize();
    camera.lookAt(V().lerp(aim,opening));
    camera.fov+=(360/PI*Math.atan(half/r)-camera.fov)*opening;
    camera.aspect=ratio;
    camera.updateProjectionMatrix();
    const m=camera.projectionMatrix;
    m.elements[8]=-panX/ratio*opening;
    m.elements[9]=oldShift*(1-opening)+(2*centerY-1-panY)*opening;
    if(flat){
      // Match homogeneous w at the pivot; corners stay parallel at the
      // endpoint, and unprojection uses the very same interpolated matrix.
      parallel.makeOrthographic(-half*ratio,half*ratio,half,-half,camera.near,camera.far);
      parallel.elements[12]=panX/ratio;parallel.elements[13]=1-2*centerY+panY;
      const k=flat*opening;
      for(let i=0;i<16;i++)m.elements[i]=m.elements[i]*(1-k)/r+parallel.elements[i]*k;
    }
    camera.projectionMatrixInverse.copy(m).invert();camera.updateMatrixWorld();
  }
  function draw(){
    raf=0;if(stopped||!width||!height)return;
    updateCamera();
    gl.render(scene,camera);
    for(const [sel,x,z] of [['.m-front',0,3.71],['.m-left',-3.74,0]]){
      const label=host.querySelector(sel);if(!label)continue;
      const pt=anchor.localToWorld(V(x,0,z)).project(camera);
      label.hidden=!state?.grid||side||pitch<.24||Math.abs(pt.x)>.9||Math.abs(pt.y)>.92||Math.cos(yaw-.64)<.3;
      label.style.left=(pt.x+1)*50+'%';label.style.top=(1-pt.y)*50+'%';
    }
  }
  // Omit buried faces on dense intact builds. The instanced cells still
  // provide exact picking and are shown again when layers separate.
  function updateShell(){
    const {shell,box}=dense,base=box.attributes,out=shell.geometry.attributes;
    const cells=new Set(points.map(cell=>key(cell.p))),color=new T.Color();
    let v=0;
    for(const {p,center,i} of points){
      solid.getColorAt(i,color);
      for(let f=0;f<6;f++){
        const neighbor=p.slice();neighbor[f>>1]+=f%2?-1:1;
        if(cells.has(key(neighbor)))continue;
        for(let k=0;k<6;k++){
          const j=box.index.getX(6*f+k);
          out.position.setXYZ(v,center.x+base.position.getX(j),center.y+base.position.getY(j),center.z+base.position.getZ(j));
          out.normal.copyAt(v,base.normal,j);out.uv.copyAt(v,base.uv,j);
          out.color.setXYZ(v++,color.r,color.g,color.b);
        }
      }
    }
    shell.geometry.setDrawRange(0,v);
    for(const attr of Object.values(out))attr.needsUpdate=true;
  }
  function invalidate(){if(!raf&&!stopped)raf=requestAnimationFrame(draw);}
  function resize(){
    width=host.clientWidth;height=host.clientHeight;
    if(low){clearTimeout(settle);bridge.restoreSize();low=false;}
    if(width&&height){register();invalidate();}
  }
  bridge.invalidate=resize;
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  function sync(s){
    state=s;solid.count=glass.count=0;points=[];frame.visible=ghost.visible=false;
    side=s.other;const away=side?3.8:0;
    const {span:d}=bounds(s.list);
    span=Math.max(6.2,d[1]+2.5,Math.max(d[0],d[2])*1.4)+s.gap*4;
    target.y=pose==='top'?0:Math.max(.64,d[1]*.42);
    const lod=s.list.length>36?lowDetail():null;
    const extend=ease((progress-.62)/.38);
    board.scale.setScalar(extend);board.material.opacity=extend;
    extension.show(extend,s.show&&!side&&!s.gap);
    if(s.practice||pose==='front'||pose==='left')extension.hideStock();
    solid.geometry=glass.geometry=lod?lod.box:geometry;
    solid.material=lod?lod.surface:polished;
    board.visible=!side&&s.show;
    if(board.visible)paintGround(s.list.filter(p=>!s.hidden.has(key(p))&&p[s.cut]<=s.layer),s.grid);
    function add(list,offset,other){
      if(side)extension.support(+other,list,offset*cos(yaw),-offset*sin(yaw));
      for(const [index,p] of list.entries()){
        const id=key(p);
        if(s.hidden.has(id)||p[s.cut]>s.layer)continue;
        const q=p.map((v,i)=>v+(i===1?.5:-2.5)+(s.axis===i?s.gap*(v-(i===1?0:2.5)):0));
        const center=V(...q);
        center.x+=offset*cos(yaw);center.z-=offset*sin(yaw);
        const mark=!other&&(s.mark.has(id)||id===s.selected);
        const m=s.glass&&!mark&&!other?glass:solid;
        if(m===solid){
          const shadeId=mark?1:other?2:p[1]&&!s.mark.size?1:0;
          m.setColorAt(m.count,colors[shadeId]);
        }
        const rise=ease((progress-.08-.34*index/Math.max(1,list.length-1)-.048*p[1])/.31);
        if(!rise)continue;
        const h=progress===1?center.y:(center.y-.5)*rise+.5*rise-.03*(1-rise);
        m.setMatrixAt(m.count++,matrix.makeScale(.85+.15*rise,Math.max(.0001,rise),.85+.15*rise).setPosition(center.x,h,center.z));
        if(!other){
          points.push({m,i:m.count-1,p,center});
          if(id===s.selected){frame.position.copy(center);frame.visible=true;}
        }
      }
    }
    if(s.show){add(s.list,-away,false);if(side)add(side,away,true);}
    solid.visible=!(progress===1&&lod&&!s.gap&&!s.glass&&!side&&s.show);
    if(dense){
      dense.shell.visible=!solid.visible;
      if(dense.shell.visible)updateShell();
    }
    for(const m of [solid,glass]){
      m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;
      m.computeBoundingSphere();
    }
    invalidate();
  }

  function cancel(){cancelAnimationFrame(animation);}
  function moved(animate=true){
    if(animate)qualityDuringMotion();
    if(side)sync(state);
    else extension.show(1,state.show&&!state.gap,false);
    if(state.practice||pose==='front'||pose==='left')extension.hideStock();
    invalidate();
  }
  function view(id,instant=false){
    cancel();pose=id;
    const angles={iso:[.64,.54],front:[0,0],left:[-PI/2,0],top:[0,PI/2]};
    const [a,b]=angles[id],start=performance.now(),from=yaw,up=pitch;
    const startFlat=orthographic,endFlat=id==='iso'?0:1;
    const arc=Math.atan2(sin(a-from),cos(a-from));zoom=1;panX=panY=0;
    const tick=now=>{
      const t=instant||reduced?1:clamp((now-start)/375,0,1),f=t*t*(3-2*t);
      orthographic=startFlat+(endFlat-startFlat)*f;
      yaw=from+arc*f;pitch=up+(b-up)*f;
      if(t===1){yaw=a;pitch=b;}else animation=requestAnimationFrame(tick);
      moved(t<1);
    };
    tick(start);
  }
  function hit(e,drop=false,from=null){
    if(!state.show||side)return {};
    // Ray casting uses the latest transform, even between animation frames.
    if(raf)updateCamera();
    const box=canvas.getBoundingClientRect();
    const x=(e.clientX-box.left)*2/width-1,y=1-(e.clientY-box.top)*2/height;
    const origin=V(x,y,-1).unproject(camera);
    ray.set(origin,V(x,y,1).unproject(camera).sub(origin).normalize());
    anchor.updateWorldMatrix(true,true);
    const hits=ray.intersectObjects([solid,glass],false);
    if(!state.practice&&!drop&&extension.stock.visible){
      const spare=ray.intersectObject(extension.stock,false)[0];
      if(spare&&(!hits.length||spare.distance<hits[0].distance))return {stock:true};
    }
    for(const h of hits){
      const cell=points.find(v=>v.m===h.object&&v.i===h.instanceId);
      if(!cell||from&&key(cell.p)===key(from))continue;
      const p=cell.p;
      if(!drop)return {p};
      const n=h.face.normal.toArray(),axis=n.map(Math.abs).indexOf(Math.max(...n.map(Math.abs)));
      const q=p.slice();q[axis]+=Math.sign(n[axis]);
      return {p,q};
    }
    ray.ray.applyMatrix4(anchor.matrixWorld.clone().invert());
    const pt=ray.ray.intersectPlane(floor,V());
    if(pt&&pitch>.01)return {q:[Math.floor(pt.x+3),0,Math.floor(pt.z+3)]};
    return {};
  }
  function previewCell(p,valid){
    ghost.visible=!!p&&inside(p);
    if(ghost.visible){qualityDuringMotion();ghost.position.set(p[0]-2.5,p[1]+.5,p[2]-2.5);preview.color.set(valid?0x10c79d:0xfd5353);}
    invalidate();
  }
  const rotate=(dx,dy)=>{cancel();pose='orbit';orthographic=0;yaw+=dx;pitch=clamp(pitch+dy,0,PI/2);moved();api.rotated();};
  const scale=r=>{qualityDuringMotion();zoom=clamp(zoom*r,.48,3.5);invalidate();};
  const pan=(dx,dy)=>{qualityDuringMotion();panX=clamp(panX+2*dx/height,-width/height,width/height);panY=clamp(panY-2*dy/height,-1,1);invalidate();};
  return {unfold,sync,view,hit,previewCell,rotate,pan,scale,canvas,
    dispose(){
      stopped=true;cancel();clearTimeout(settle);if(low)bridge.restoreSize();
      cancelAnimationFrame(raf);cancelAnimationFrame(liftFrame);
      observer.disconnect();bridge.invalidate=null;
      extension.dispose();pool.forEach(o=>o.dispose());
      reading.remove(anchor);bridge.restore();
    }};
}
