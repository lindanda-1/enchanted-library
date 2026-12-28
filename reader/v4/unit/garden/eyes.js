// The second camera lives inside the paper theatre. Metres, with the eyes
// about one metre off the garden path. Share all atlases, joints and the GPU.
function gardenEyes({T,walk:w,reduced,small,assets,maps,mesh,plane,paint,solid,group,puppet,piece,shade,
                     V,mix,smooth,clamp,unit,sin,cos,PI,min,max,abs}){
  const contact=(...args)=>{const m=shade(...args);m.position.y=0;};
  const world=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.026,60);
  world.add(camera);
  const tiles=[],heads=[],targets=[],swings=[];
  const focus=paint('flora').uniforms.botany;
  const sky=new T.ShaderMaterial({side:T.BackSide,uniforms:{picture:{value:maps.courtyard},botany:focus},
    vertexShader:`varying vec3 dir;void main(){
      dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D picture;uniform float botany;varying vec3 dir;
      void main(){
        vec3 v=normalize(dir);
        float a=atan(v.x,-v.z);
        float h=asin(v.y);
        float u=1.-abs(mod(.5+a/2.7,2.)-1.);
        vec3 c=texture2D(picture,vec2(u,clamp(.21+h*1.24,.002,.998)),botany*2.15).rgb;
        c=mix(c,vec3(.475,.787,.863),smoothstep(.45,.63,h));
        gl_FragColor=vec4(mix(c,vec3(1.,.95,.78),botany*.22),1.);
      }`});
  mesh(world,new T.SphereGeometry(26,64,28),sky,0,0,0);
  const ground=plane(world,'path',19,13,0,-.012,0);
  ground.rotation.x=-PI/2;
  // One pin per botanical part. The UV inset keeps neighbouring plates out.
  function leaf(parent,i,x,y,z,size,roll=0,mirror=1){
    if(!tiles[i]){
      const geo=tiles[i]=unit.clone(),attr=geo.attributes.uv;
      for(let j=0;j<4;j++)attr.setXY(j,(i%4+.006+attr.getX(j)*.988)/4,
        1-(Math.floor(i/4)+.994-attr.getY(j)*.988)/4);
    }
    const m=mesh(parent,tiles[i],paint('flora'),x,y,z);
    m.scale.set(size*mirror,size,1);m.rotation.z=roll;return m;
  }
  const rods={};
  function stem(a,b,r=.006){
    const axis=b.clone().sub(a),mid=a.clone().lerp(b,.5);
    const stick=rod(vine,mid.x,mid.y,mid.z,r,axis.length(),0x658835);
    stick.quaternion.setFromUnitVectors(V(0,1,0),axis.normalize());
  }
  function rod(p,x,y,z,r,h,c,angle=0){
    const geometry=rods[c]??=new T.CylinderGeometry(.86,1,1,8);
    const material=rods[c+'ink']??=new T.MeshBasicMaterial({color:c});
    const m=mesh(p,geometry,material,x,y,z);m.scale.set(r,h,r);m.rotation.z=angle;return m;
  }
  // Distant meadow, then a second row of flowers. Old illustrations are
  // reused at their original size so the child sees the same place.
  for(let i=0;i<16;i++){
    const a=(i-7.5)*.215,x=sin(a)*6,z=1-5.7*cos(a);
    const b=group(world,x,0,z);b.rotation.y=-a;
    piece(b,'foliage',0,0,0,.004+.001*cos(i*2));
    if(i%2)plane(b,'border',2.8,.65,0,.33,-.35);
  }
  for(let i=0;i<2;i++){
    const sign=i?1:-1;
    for(let j=0;j<8;j++){
      const b=group(world,sign*(2.37+.29*sin(3*j)),0,-2.7+j*.82);b.rotation.y=-sign*.92;
      piece(b,'foliage',0,0,0,.0038+.0008*cos(j));
      contact(b,0,0,2.4,.95);
      if(j%2===0)plane(b,'border',2.2,.58,0,.29,.01);
    }
  }
  const grand=puppet(true);
  world.add(grand.base);grand.base.position.set(-.38,0,-1.07);grand.base.scale.setScalar(.00345);
  const bucket=group(world,-.17,0,.44);
  piece(bucket,'tub',0,0,0,.00332);
  const rest=piece(bucket,'dip',-.09,.38,.026,.0027);
  contact(bucket,0,0,.93,.45);
  function plant(x,z,id){
    const b=group(world,x,0,z);
    b.rotation.y=-x*.19;
    contact(b,0,0,.89,.52);
    if(id)heads.push({id,b});
    return b;
  }
  function pick(id,node,radius,x=0,y=0,z=0){targets.push({id,node,radius,pos:V(x,y,z)});}
  function flower(x,z,h,k,s,id){
    const b=plant(x,z,id);
    rod(b,0,h*.49,0,.012,h,0x558232);
    for(let i=0;i<4;i++){
      const sign=i%2?-1:1;
      const blade=leaf(b,6,.103*sign,h*(.22+.154*i),.02*i-.054,.34,-.25*sign,sign);
      blade.rotation.y=sign*(i===2?.68:-.39);
    }
    const head=group(b,0,h,.03);swings.push(head);
    leaf(head,2*k,0,0,0,s);
    leaf(head,2*k+1,0,0,.013,s*(k===0?.42:k===1?.29:.19));
    pick(id||(k===0?'sun':'red'),head,s*.47);
  }
  for(let i=0;i<12;i++){
    const x=-1.85+.18*(i%6),z=-1.27+Math.floor(i/6)*.7+.18*cos(i);
    flower(x,z,.89+.29*sin(i*2.14),i%2,.28+.07*cos(i*3));
  }
  flower(-1.55,.53,.99,0,.47,'sun');
  flower(-1.03,.72,.74,1,.37,'red');
  flower(-1.97,.37,.68,1,.42);
  flower(-.69,.93,.46,0,.24);
  // Old bamboo poles, a thin climbing stem and a five-lobed flower.
  const vine=plant(.455,-.31,'melon');
  for(const sign of [-1,1]){
    rod(vine,sign*.34,.86,-.12,.026,1.81,0x985c2a,sign*.11);
    rod(vine,0,1.36+sign*.23,-.11,.016,1.19,0xbf8240,PI/2);
  }
  rod(vine,.07,.82,.02,.012,1.58,0x548036,-.055);
  for(let i=0;i<7;i++){
    const s=i%2?1:-1;
    const y=.47+.183*i;
    leaf(vine,7,.19*s,y,.025,.37+.1*sin(21*i),-s*.63);
    stem(V(.07+.055*(y-.86),y-.094,.02),V(.19*s,y,.019));
  }
  stem(V(.089,1.31,.02),V(-.036,1.22,.115),.008);
  stem(V(.08,1.16,.02),V(.177,1.195,.119));
  stem(V(.101,1.58,.02),V(-.06,1.44,.04));
  stem(V(.08,1.14,.02),V(.119,1.232,.13));
  leaf(vine,10,-.08,1.61,.04,.33,.9);
  leaf(vine,10,.225,1.327,.132,.244,-.06);
  leaf(vine,4,.177,1.195,.12,.179,.04);
  leaf(vine,5,.177,1.195,.126,.039);
  leaf(vine,9,-.044,1.039,.113,.417,-.09);
  pick('melon',vine,.255,0,1.11,.15);
  function crop(x,z,h,k){
    const b=plant(x,z,k);
    const gold=k==='gold';
    const offset=gold?-.14:0;
    rod(b,offset,(h-.148)/2,0,.009,h-.125,0x78962b);
    for(let i=0;i<5;i++){
      const s=i%2?-1:1;
      const m=leaf(b,8,offset+s*.166,h-.272-.098*i,.023*(i-2),.41,s*(.15*i-.63),s);
      m.rotation.y=s*.54*sin(4*i);
    }
    const top=group(b,0,h,0);
    leaf(top,gold?11:12,0,0,0,gold?.427:.35,gold?0:-.125);
    swings.push(top);pick(k,top,gold?.209:.145);
  }
  crop(1.152,.627,.912,'gold');crop(1.704,.575,.96,'brush');
  for(let i=0;i<6;i++){
    const b=piece(world,i%2?'tail':'millet',1.49+.186*i,0,-1.08+.26*sin(i*4),.00238+.0004*cos(i));
    b.rotation.y=-.51;
  }
  const dragon=group(world),wings=[];
  for(let i=0;i<4;i++){
    const wing=piece(dragon,'glass',18,1,i<2?-1:1,1.26);
    wing.scale.x*=i%2?-1:1;wings.push(wing);
  }
  piece(dragon,'dragon',0,0,0);pick('dragon',dragon,.22);
  const bugs=Array.from({length:3},(_,i)=>{
    const b=group(world);
    const pair=[-1,1].map(s=>piece(b,'wing',0,0,s*.001,.00195-i*.0003));
    const body=solid(b,new T.SphereGeometry(1,8,5),0x492c19,0,0,0);
    body.scale.set(.033,.006,.005);pick('butterfly',b,.12);return {b,pair};
  });
  pick('pail',bucket,.31,0,.254);
  pick('grand',grand.base,.335,0,298);
  // The hand and scoop are attached to the eye, at arm's length. The splash
  // then travels independently, falling back across the field of view.
  const wrist=group(camera),water=group(camera);
  // The sleeve must reach the near edge even with the wrist fully raised
  // in portrait. Continue the cuff underneath the inked forearm.
  function fold(points,z,ink){
    const cloth=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
    solid(wrist,new T.ShapeGeometry(cloth),ink,0,0,z);
  }
  fold([[.315,-.32],[.425,-.216],[.603,-.29],[1.8,-.644],[1.65,-1.48],[.533,-.534]],-.012,0x983425);
  fold([[.322,-.32],[.426,-.223],[.602,-.302],[1.8,-.66],[1.65,-1.46],[.54,-.526]],-.01,0xc32f21);
  fold([[.425,-.257],[.647,-.328],[1.8,-.79],[.57,-.38]],-.008,0xe44221);
  fold([[.445,-.28],[.62,-.34],[.575,-.345]],-.006,0xf47636);
  leaf(wrist,13,.19,-.14,0,.56);
  leaf(wrist,14,-.033,.002,.003,.55);
  leaf(wrist,15,.195,-.146,.006,.56);
  const mist=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial(),64);
  assets.add(mist);assets.add(mist.geometry);assets.add(mist.material);
  water.add(mist);mist.frustumCulled=false;
  const drop=new T.Object3D();
  for(let i=0;i<64;i++)mist.setColorAt(i,new T.Color([0xc9feff,0x47a9ce,0x94e6ee,0xf3ffff][i%4]));
  function spray(sec,power,aspect){
    const sy=Math.tan(camera.fov*PI/360)*.46,sx=sy*min(1,aspect*1.19);
    wrist.visible=power>=0;mist.visible=sec>=0&&sec<1.52;
    wrist.scale.setScalar((aspect<1?1.76:2.17)*sx);
    wrist.position.set((aspect<1?.196:.505)*sx,sy*(-.27+.67*max(0,power)),-.46);
    wrist.rotation.z=.25-.83*power;
    if(!mist.visible)return;
    for(let j=0;j<64;j++){
      const t=sec-j*.002,x=-.02+(1.5+2.9*sin(j*81))*t-.8*t*t;
      const y=.14+t*(1.75+4.7*(.5+.5*cos(j*33))-6.25*t);
      const depth=.5+.21*t+.07*sin(j),s=t<0?0:.01+.015*(1+cos(j))*.5;
      drop.position.set(x*depth*sx/.46,y*depth*sy/.46,-depth);
      drop.rotation.z=-.6*sin(j*17);
      drop.scale.set(s*sy,s*1.45*sy,s*sy);drop.updateMatrix();mist.setMatrixAt(j,drop.matrix);
    }
    mist.instanceMatrix.needsUpdate=true;
  }
  // Merge the stationary rows into a handful of draw calls. Keep all macro
  // specimens, moving heads, people and insects independently articulated.
  const batches=new Map();
  const mobileParts=new Set([camera,grand.base,bucket,dragon,...heads.map(h=>h.b),...swings,...bugs.map(a=>a.b)]);
  function collect(parent){
    if(mobileParts.has(parent))return;
    if(parent.isMesh&&parent.geometry.attributes.position.count===4){
      const mat=parent.material;
      if(!batches.has(mat))batches.set(mat,[]);
      batches.get(mat).push(parent);
    }
    parent.children.forEach(collect);
  }
  world.updateMatrixWorld(true);collect(world);
  for(const [mat,objects] of batches){
    if(objects.length<3)continue;
    const coords=[],tex=[],indices=[];
    for(const obj of objects){
      const geo=obj.geometry,n=coords.length/3;
      for(let i=0;i<4;i++){
        const a=V().fromBufferAttribute(geo.attributes.position,i).applyMatrix4(obj.matrixWorld);
        coords.push(a.x,a.y,a.z);
        tex.push(geo.attributes.uv.getX(i),geo.attributes.uv.getY(i));
      }
      for(const j of geo.index.array)indices.push(j+n);
      obj.parent.remove(obj);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));geo.setIndex(indices);
    mesh(world,geo,mat,0,0,0);
  }
  batches.clear();
  const wild=['sun','red','melon','gold','brush'];
  const air=[[-.84,1.43,1.15],[.47,1.21,.73],[-.61,1.04,.78],[.99,1.34,.72]];
  let pos,look,aim,timer=0,last=0,amount=0,following=false;
  let pan=0,tilt=0,zoom=1,mode='',selected='',travel=0;

  const route={
    '':[0,1.06,3.12,-.02,.93,0,55],
    grand:[-.23,1,1.02,-.36,1.14,-1.05,47],
    butterfly:[-1.16,.98,1.87,-1.28,.93,.54,46],
    grain:[1.36,1.02,1.89,1.408,.92,.57,43],
    pail:[-.15,.84,1.76,-.17,.66,.4,59],
    dragon:[0,1.04,2.65,0,1.25,.43,56],
    sun:[-1.47,1.005,1.20,-1.55,.99,.53,45],
    red:[-.99,.78,1.29,-1.03,.74,.72,43],
    gold:[1.19,.97,1.20,1.177,.925,.62,46],
    brush:[1.64,.979,1.125,1.7,.966,.575,41],
    melon:[.213,1.14,.79,.485,1.131,-.21,46]
  };
  const reset=()=>{pan=tilt=0;zoom=1;travel=0;};
  function choose(name){
    selected=name;reset();aim=null;
  }
  function setAim(name,film,q,t){
    const portrait=camera.aspect<.9;
    const f=route[name]||route[''];
    const [x,y,z,lx,ly,lz,angle]=f;
    const m=wild.includes(name);
    const extra=portrait?(name==='grain'?.96:name==='butterfly'?.75:name===''?1.49:m?.33:.31):0;
    const at=V(lx,ly,lz);
    const from=V(x,y,z+extra);
    const fov=angle+(portrait?(m?11:name==='grain'?6:14):0);
    if(name==='dragon'){
      at.copy(dragon.position);
      from.x=.5*at.x;
      from.z-=.37*sin(w.flight*.69);
    }
    if(film&&!reduced){
      from.x+=.125*sin(q*PI);from.z+=.18*(.5-q);
    }
    if(aim&&!film)return aim;
    return {at,from,fov};
  }
  function stepTo(x,z){
    const p=camera.position.clone(),dx=x-p.x,dz=z-p.z;
    const from=V(clamp(p.x+.69*dx,-1.76,1.76),1,clamp(p.z+.69*dz,1.26,3.45));
    const facing=-camera.rotation.y;
    aim={at:V(from.x+sin(facing)*2,.85,from.z-cos(facing)*2),from,fov:54};reset();
  }
  function move(dx,dz){
    const p=aim?aim.from:camera.position;
    const h=-camera.rotation.y;
    stepTo(p.x+dx*cos(h)+dz*sin(h),p.z+dx*sin(h)-dz*cos(h));
  }
  function adjust(dx,dy){
    const scale=camera.fov*PI/180/innerHeight;
    pan=clamp(pan-dx*scale,-1.31,1.31);
    tilt=clamp(tilt+dy*scale,-.89,.73);
  }
  function closer(factor){zoom=clamp(zoom*factor,.8,2.45);return zoom;}
  function animate(t,take,dt){
    const {film,line:i,progress:q}=take;
    const name=film?['butterfly','grain','pail','grand'][i]||'':selected;
    if(film!==following){reset();following=film;aim=null;}
    if(mode!==name){mode=name;timer=t;}
    const ease=reduced?1:1-Math.exp(-dt*5.15);
    const close=wild.includes(name)&&!aim;
    focus.value=mix(focus.value,close?1:0,ease);
    const u=reduced?1:smooth((t-w.caught)/.83);
    const j=w.flight%4;
    const a=air[(j+3)%4],b=air[j];
    const swing=w.flight===0?1:u;
    dragon.position.set(mix(a[0],b[0],swing)+.073*sin(2*t),mix(a[1],b[1],swing)+.058*cos(t*2)+.18*sin(PI*swing),mix(a[2],b[2],swing));
    dragon.scale.set(j%2?.00177:-.00177,.00177,.00177);
    dragon.rotation.z=.1*sin(t*3.2);
    dragon.visible=name==='dragon'||name===''||name==='butterfly';
    wings.forEach((v,k)=>{
      v.rotation.x=(k<2?PI:0)+.49+.46*sin(35*t);
      v.rotation.z=(k%2?1:-1)*.29;
    });
    const goal=setAim(name,film,q,t);
    if(!pos){pos=goal.from.clone();look=goal.at.clone();camera.fov=goal.fov;}
    const dist=pos.distanceTo(goal.from);
    travel+=dist*ease;
    pos.lerp(goal.from,ease);look.lerp(goal.at,ease);
    const pulse=film&&i===2?(q*4.5-1.72):t-w.drop;
    const pouring=name==='pail';
    const power=w.fill||smooth((pulse+.27)/.39)*(1-smooth((pulse-.18)/.64));
    const head=splashTilt(pouring,power);
    const sway=reduced?0:.014*sin(travel*10)*min(1,dist);
    const yaw=clamp(Math.atan2(look.x-pos.x,pos.z-look.z)+pan,-1.44,1.44);
    const pitch=clamp(Math.atan2(look.y-pos.y,Math.hypot(look.x-pos.x,look.z-pos.z))+tilt+head,-1.035,.86);
    camera.position.copy(pos);camera.position.y+=sway;
    camera.rotation.set(pitch,-yaw,0,'YXZ');
    camera.fov=mix(camera.fov,clamp(goal.fov/zoom,16,86),ease);
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[9]=film?-.095:-.097;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();
    spray(pouring?pulse:-1,pouring?power:-1,camera.aspect);
    rest.visible=!pouring;
    bucket.rotation.y=Math.atan2(pos.x+.17,pos.z-.44);
    grand.base.rotation.y=Math.atan2(pos.x+.38,pos.z+1.07);
    grand.head.rotation.z=-.055+.045*sin(t*1.81);
    grand.fore.rotation.z=.57+.13*sin(t*2.1)+(name==='grain'?.64:0);
    grand.back.rotation.z=.24+.09*cos(t*1.8);
    grand.spine.rotation.z=-.045+.021*sin(t*2.2);
    grand.left.rotation.z=.115;grand.right.rotation.z=-.085;
    for(const item of heads){
      const delta=pos.x-item.b.position.x;
      item.b.rotation.y=clamp(Math.atan2(delta,max(.17,pos.z-item.b.position.z))*.72,-.69,.69);
    }
    const growth=smooth((t-timer)/.94);
    swings.forEach((m,k)=>{
      m.rotation.z=.045*sin(2.5*t+k);
      const flower=k<15;
      m.rotation.y=flower?.14*sin(k*35+t*.62):0;
      if(flower){
        const blossom=name==='butterfly'||name==='sun'||name==='red';
        m.scale.setScalar(reduced||!blossom?1:.57+.43*smooth(growth*1.4-k%3*.19));
      }
    });
    bugs.forEach(({b,pair},k)=>{
      b.position.set(-1.46+.29*k+.19*sin(t*2+k),1.194+.105*cos(t*2.4+k)+.107*k,.41+.28*sin(t*1.39+k));
      b.rotation.z=.23*sin(6*t+k);
      b.rotation.y=.37*cos(t+k);
      b.visible=name!=='grain'&&!wild.includes(name)&&name!=='grand';
      pair.forEach((v,j)=>{v.rotation.x=(j?-1:1)*(.68+.52*cos(t*12+k));});
    });
  }
  function splashTilt(pouring,power){return pouring&&!reduced?.49*power:0;}
  // Project each moving target against the same camera that drew this frame.
  function hit(x,y){
    const ndc=new T.Vector2(x*2/innerWidth-1,1-2*y/innerHeight);
    const ray=new T.Raycaster();ray.setFromCamera(ndc,camera);
    let best=Infinity,id='';
    for(const item of targets){
      if(!item.node.visible)continue;
      const p=item.node.localToWorld(item.pos.clone());
      const d=ray.ray.distanceToPoint(p);
      const r=max(item.radius,.046*min(1,camera.aspect)*p.distanceTo(camera.position));
      if(d<r&&d/r<best){id=item.id;best=d/r;}
    }
    if(id)return id;
    const pt=ray.ray.intersectPlane(new T.Plane(V(0,1,0),0),V(0,0,0));
    if(pt){
      selected='';stepTo(pt.x,pt.z);return 'path';
    }
    return '';
  }
  // The new view blooms through the painting. Keep the transparent desk
  // on the live canvas so the window stays visible outside the wet edge.
  // At rest a single forward render fills the whole display.
  const dissolve=new T.Scene(),quadCam=new T.Camera();
  let target;
  const reveal=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,
    uniforms:{picture:{value:null},wash:{value:maps.wash},u:{value:0.}},
    vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy*2.,0.,1.);}`,
    fragmentShader:`varying vec2 st;uniform sampler2D picture,wash;uniform float u;
      void main(){
        vec2 p=st-vec2(.5,.56);float r=length(p);
        float fade=smoothstep(-.1,.1,r-.99*u+.097+.095*(texture2D(wash,st).b-.5));
        vec2 uv=.5+(st-.5)*(.82+.18*u);
        vec4 film=texture2D(picture,uv);
        gl_FragColor=vec4(film.rgb,film.a*(1.-fade));
      }`});
  mesh(dissolve,unit,reveal,0,0,0).frustumCulled=false;
  function render(renderer,stage,eye,take,now,opening,leaving){
    const dt=clamp((now-last)/1000,.001,.11);last=now;
    const inside=w.active&&!w.memory||take.film&&take.line>=0;
    if(leaving)amount=min(amount,smooth((opening-.72)/.28));
    else if(reduced)amount=inside?1:0;
    else amount=clamp(amount+(inside?1:-1)*dt*1.56);
    if(amount<=0){
      focus.value=0;
      if(target){target.dispose();target=null;reveal.uniforms.picture.value=null;}
      return false;
    }
    camera.aspect=innerWidth/innerHeight;
    animate(w.now,take,dt);
    if(amount<1){
      target??=new T.WebGLRenderTarget(min(1152,innerWidth),min(1024,innerHeight));
      renderer.setRenderTarget(target);
      renderer.render(world,camera);
      renderer.setRenderTarget(null);
      reveal.uniforms.picture.value=target.texture;reveal.uniforms.u.value=smooth(amount);
    }
    if(amount===1&&target){target.dispose();target=null;reveal.uniforms.picture.value=null;}
    if(amount===1)renderer.render(world,camera);
    else{
      const blur=focus.value;focus.value=0;renderer.render(stage,eye);focus.value=blur;
      renderer.autoClear=false;renderer.render(dissolve,quadCam);renderer.autoClear=true;
    }
    return true;
  }
  return {choose,adjust,closer,move,hit,render,dispose(){target?.dispose();}};
}
