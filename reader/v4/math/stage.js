function makeStage(T,host,api,reduced){
  const {sin,cos,PI}=Math, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,4,-4,.1,90);
  const gl=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:false});
  const canvas=gl.domElement;
  canvas.tabIndex=0;canvas.setAttribute('aria-label','三维实验台。方向键旋转，按加减键缩放。');
  host.append(canvas);
  gl.setPixelRatio(Math.min(devicePixelRatio,1.8));
  const V=(...p)=>new T.Vector3(...p),ray=new T.Raycaster(),floor=new T.Plane(V(0,1,0),0);
  const light=new T.DirectionalLight(0xfff9ef,2.26);
  light.position.set(-4,8,5);
  scene.add(light,new T.HemisphereLight(0xf6fcff,0xc7dbff,1.64));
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
    shell.frustumCulled=false;root.add(shell);
    dense={box,surface,shell};
    return dense;
  }
  const colors=[0x408ffa,0xffae39,0x18b9a1].map(c=>new T.Color(c));
  const shade=own(new T.MeshStandardMaterial({color:0x7ca6d9,transparent:true,opacity:.16,depthWrite:false}));
  const preview=own(new T.MeshBasicMaterial({color:0x13ba93,transparent:true,opacity:.58,depthWrite:false}));
  const ghost=new T.Mesh(geometry,preview);ghost.visible=false;
  const frame=new T.LineSegments(own(new T.EdgesGeometry(own(new T.BoxGeometry(1.03,1.03,1.03)))),
    own(new T.LineBasicMaterial({color:0x12438d})));frame.visible=false;
  scene.add(ghost,frame);
  const root=new T.Group();scene.add(root);
  const solid=own(new T.InstancedMesh(geometry,own(new T.MeshStandardMaterial({roughness:.34,metalness:.05})),SIZE**3*2));
  const polished=solid.material;
  const glass=own(new T.InstancedMesh(geometry,shade,SIZE**3*2));
  const matrix=new T.Matrix4();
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
      g.fillStyle='#ffffffa8';g.fillRect(-3,-3,6,6);g.strokeStyle='#adc4dd';g.lineWidth=.011;
      for(let j=-3;j<=3;j++){
        g.beginPath();g.moveTo(j,-3);g.lineTo(j,3);g.moveTo(-3,j);g.lineTo(3,j);g.stroke();
        for(let k=-3;k<=3;k++){g.fillStyle='#89a9c7';g.beginPath();g.arc(j,k,.024,0,PI*2);g.fill();}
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
  let width=1,height=1,yaw=.64,pitch=.52,zoom=1,panX=0,panY=0,span=6,animation=0,raf=0,stopped=false;
  let state,points=[],target=V(0,.8,0),side=null,pose='iso';
  function updateCamera(){
    if(!width||!height)return;
    const ratio=width/height,half=Math.max(span*.5,(side?7.7:span*.745)/ratio)/zoom;
    Object.assign(camera,{left:-half*ratio-panX*half,right:half*ratio-panX*half,
      top:half-panY*half,bottom:-half-panY*half});
    camera.updateProjectionMatrix();
    camera.position.copy(target).add(V(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(30));
    camera.up.set(-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch));
    camera.lookAt(target);camera.updateMatrixWorld();
  }
  function draw(){
    raf=0;if(stopped||!width||!height)return;
    updateCamera();
    gl.render(scene,camera);
    for(const [sel,x,z] of [['.m-front',0,3.71],['.m-left',-3.74,0]]){
      const label=host.querySelector(sel);if(!label)continue;
      const pt=V(x,0,z).project(camera);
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
    if(width&&height){gl.setSize(width,height,false);invalidate();}
  }
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  function sync(s){
    state=s;solid.count=glass.count=0;points=[];frame.visible=ghost.visible=false;
    side=s.other;const away=side?3.8:0;
    const {span:d}=bounds(s.list);
    span=Math.max(6.2,d[1]+2.5,Math.max(d[0],d[2])*1.4)+s.gap*4;
    target.y=pose==='top'?0:Math.max(.64,d[1]*.42);
    const lod=s.list.length>36?lowDetail():null;
    solid.geometry=glass.geometry=lod?lod.box:geometry;
    solid.material=lod?lod.surface:polished;
    board.visible=!side&&s.show;
    if(board.visible)paintGround(s.list.filter(p=>!s.hidden.has(key(p))&&p[s.cut]<=s.layer),s.grid);
    function add(list,offset,other){
      for(const p of list){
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
        m.setMatrixAt(m.count++,matrix.makeTranslation(...center.toArray()));
        if(!other){
          points.push({m,i:m.count-1,p,center});
          if(id===s.selected){frame.position.copy(center);frame.visible=true;}
        }
      }
    }
    if(s.show){add(s.list,-away,false);if(side)add(side,away,true);}
    solid.visible=!(lod&&!s.gap&&!s.glass&&!side&&s.show);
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
  function moved(){
    if(side)sync(state);
    invalidate();
  }
  function view(id,instant=false){
    cancel();pose=id;
    const angles={iso:[.64,.52],front:[0,0],left:[-PI/2,0],top:[0,PI/2]};
    const [a,b]=angles[id],start=performance.now(),from=yaw,up=pitch;
    const arc=Math.atan2(sin(a-from),cos(a-from));zoom=1;panX=panY=0;
    const tick=now=>{
      const t=instant||reduced?1:clamp((now-start)/375,0,1),f=t*t*(3-2*t);
      yaw=from+arc*f;pitch=up+(b-up)*f;
      if(t===1){yaw=a;pitch=b;}else animation=requestAnimationFrame(tick);
      moved();
    };
    tick(start);
  }
  function hit(e,drop=false,from=null){
    if(!state.show||side)return {};
    // Ray casting uses the latest transform, even between animation frames.
    if(raf)updateCamera();
    const box=canvas.getBoundingClientRect();
    ray.setFromCamera({x:(e.clientX-box.left)*2/width-1,y:1-(e.clientY-box.top)*2/height},camera);
    const hits=ray.intersectObjects([solid,glass],false);
    for(const h of hits){
      const cell=points.find(v=>v.m===h.object&&v.i===h.instanceId);
      if(!cell||from&&key(cell.p)===key(from))continue;
      const p=cell.p;
      if(!drop)return {p};
      const n=h.face.normal.toArray(),axis=n.map(Math.abs).indexOf(Math.max(...n.map(Math.abs)));
      const q=p.slice();q[axis]+=Math.sign(n[axis]);
      return {p,q};
    }
    const pt=ray.ray.intersectPlane(floor,V());
    if(pt&&pitch>.01)return {q:[Math.floor(pt.x+3),0,Math.floor(pt.z+3)]};
    return {};
  }
  function previewCell(p,valid){
    ghost.visible=!!p&&inside(p);
    if(ghost.visible){ghost.position.set(p[0]-2.5,p[1]+.5,p[2]-2.5);preview.color.set(valid?0x10c79d:0xfd5353);}
    invalidate();
  }
  const rotate=(dx,dy)=>{cancel();pose='orbit';yaw+=dx;pitch=clamp(pitch+dy,0,PI/2);moved();api.rotated();};
  const scale=r=>{zoom=clamp(zoom*r,.48,3.5);invalidate();};
  const pan=(dx,dy)=>{panX=clamp(panX+2*dx/height,-width/height,width/height);panY=clamp(panY-2*dy/height,-1,1);invalidate();};
  return {sync,view,hit,previewCell,rotate,pan,scale,canvas,
    dispose(){stopped=true;cancel();cancelAnimationFrame(raf);observer.disconnect();pool.forEach(o=>o.dispose());gl.dispose();gl.forceContextLoss();canvas.remove();}};
}
