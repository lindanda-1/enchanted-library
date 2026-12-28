async function moonTheatre(T,paper,reduced,small,images,ending){
  const {min,max,PI,sin,cos,abs,pow,atan2}=Math;
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),mix=(a,b,k)=>a+(b-a)*k;
  const clamp=(n,a=0,b=1)=>min(b,max(a,n)),smooth=x=>(x=clamp(x),x*x*(3-2*x));
  const ownSet=new Set(),own=a=>(ownSet.add(a),a);
  let seed=621;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const group=(p,x=0,y=0,z=0)=>{const b=new T.Group();p.add(b);b.position.set(x,y,z);return b;};
  const plane=own(new T.PlaneGeometry()),cube=own(new T.BoxGeometry());
  function mesh(p,geo,material,x=0,y=0,z=0){
    const obj=new T.Mesh(own(geo),own(material));obj.position.set(x,y,z);p.add(obj);return obj;
  }
  const tex={},materials={};
  await Promise.all(Object.entries(images).map(async([k,data])=>{
    const im=new Image();im.src='data:image/webp;base64,'+data;await im.decode();
    tex[k]=own(new T.Texture(im));tex[k].needsUpdate=true;
  }));
  function make(k,w,h,fn){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    fn(canvas.getContext('2d'));tex[k]=own(new T.CanvasTexture(canvas));
  }
  make('mottle',512,512,c=>{
    for(const n of [8,14,32,64,128,512]){
      const b=document.createElement('canvas');b.width=b.height=n;
      const g=b.getContext('2d'),im=g.createImageData(n,n);
      for(let i=0;i<n*n*4;i+=4){
        im.data[i]=im.data[i+1]=im.data[i+2]=rand()*255;im.data[i+3]=255;
      }
      g.putImageData(im,0,0);c.globalAlpha=n===8?1:n===512?.08:.24;c.drawImage(b,0,0,512,512);
    }
  });
  tex.mottle.wrapS=tex.mottle.wrapT=T.MirroredRepeatWrapping;
  nightDraw(tex,make,rand);
  function mat(k){
    return materials[k]??=own(new T.ShaderMaterial({
      uniforms:{art:{value:tex[k]},color:{value:new T.Color(0xffffff)}},
      side:T.DoubleSide,
      vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform sampler2D art;uniform vec3 color;varying vec2 v;
        void main(){vec4 c=texture2D(art,v);if(c.a<.31)discard;gl_FragColor=vec4(c.rgb*color,1.);}`
    }));
  }
  function sheet(p,k,w,h,x,y,z){
    const b=mesh(p,plane,mat(k),x,y+h*.5,z);b.scale.set(w,h,1);return b;
  }
  function box(p,w,h,d,x,y,z,color){
    const b=mesh(p,cube,materials[color]??=new T.MeshBasicMaterial({color}),x,y,z);
    b.scale.set(w,h,d);return b;
  }
  const popup=moonBook({T,group,sheet,box,mat,mesh,own,tex,rand});
  const old=paper.root.children[0];
  paper.root.add(popup.model);
  const world=new T.Scene(),eye=new T.PerspectiveCamera(52,1,.035,105),below=eye.clone();
  const {sky,s,w,water,fade,wash}=moonMaterials(T,tex,own);
  const dome=mesh(world,new T.SphereGeometry(60,48,32),sky);dome.renderOrder=-5;
  const lake=mesh(world,new T.PlaneGeometry(68,48,small?78:145,small?78:145),water,0,0,-9);
  lake.rotation.x=-PI/2;
  const spaces={},sway=[],fire=[],insects=[],lights=[];
  for(const name of ['home','garden','lake','dunes','sea','peaks','port','scroll'])spaces[name]=group(world);
  function band(p,k,width,height,z,center=0){
    const a=sheet(p,k,width,height,center,-.026,z);
    for(const x of [-1,1])sheet(p,k,-width,height,center+width*x,-.026,z);
    return a;
  }
  const home=spaces.home;
  band(home,'home',29,3.8,-12,-.55);
  const tree=group(home,-1.69,0,-.31);
  sheet(tree,'willow',3.95,3.76,.38,0,0);
  const bank=group(home,0,0,0);
  const lawn=mesh(bank,new T.SphereGeometry(1,32,12),new T.MeshBasicMaterial({color:0x34483d}),-2.35,-.17,.65);
  lawn.scale.set(1.95,.29,1.54);
  const matting=sheet(bank,'mat',1.12,.73,-.91,-.227,1.08);
  matting.rotation.set(-1.45,0,.21);
  moonShore({T,bank,mesh,own,make,sheet,rand});
  const child=sheet(bank,'age0',.38,.69,-.976,.172,.78);
  const glowMat=own(new T.MeshBasicMaterial({map:tex.lantern,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  const ember=mesh(bank,plane,glowMat,-1.65,.31,.84);ember.scale.set(1.86,1.68,1);
  function tuft(p,k,x,z,width,ht,y=0){
    const a=group(p,x,y,z);sheet(a,k,width,ht,0,0,0);
    sway.push({a,ht,x,z});return a;
  }
  for(let j=0;j<16;j++){
    const side=j%2?1:-1;
    tuft(home,'reed',side*(.95+rand()*2.86),-.69+rand()*2.64,(rand()>.5?1:-1)*(.62+rand()*.73),.58+rand()*.87);
  }
  for(let j=0;j<8;j++){
    const x=rand()*1.3-2.17,y=1.035+rand()*1.19;
    const cic=sheet(tree,'cicada',.219,.194,x+1.69,y,.07+j*.002);
    insects.push({x:cic.position.x,y:cic.position.y,cic});
  }
  for(let j=0;j<21;j++){
    const flick=mesh(bank,plane,glowMat,-1.65+rand()*.39,.12,.72+.12*rand());fire.push(flick);
  }
  // Point sprites share one draw call. Their stored directions are also used for picking.
  function stars(p,n,flies){
    const geo=own(new T.BufferGeometry()),a=[],b=[];
    for(let i=0;i<n;i++){
      const yaw=(rand()-.5)*3.9,alt=.045+1.51*rand();
      a.push(...(flies?[(rand()-.5)*6.9,.25+1.84*rand(),rand()*2.9-1.3]:
        [29*sin(yaw)*cos(alt),29*sin(alt),-29*cos(yaw)*cos(alt)]));b.push(rand());
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(a,3));
    geo.setAttribute('k',new T.Float32BufferAttribute(b,1));
    const dust=own(new T.ShaderMaterial({uniforms:{t:s.time},defines:{FLY:flies?1:0},
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`attribute float k;uniform float t;varying float v;
        void main(){
          vec3 p=position;v=.65+.35*sin(k*63.+t*(1.3+k));
          #if FLY==1
            p.x+=.21*cos(k*94.+t*.56);p.y+=.16*sin(t+k*36.);
            gl_PointSize=4.+9.*v;
          #else
            gl_PointSize=2.+8.*k*k*k;
          #endif
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`varying float v;
        void main(){float r=distance(gl_PointCoord,vec2(.5));
          float a=exp(-r*8.)+.65*(1.-smoothstep(.03,.18,r));
          gl_FragColor=vec4(FLY==1?vec3(1.,.89,.26):vec3(.81,.91,1.),v*a);}`
    }));
    const obj=new T.Points(geo,dust);obj.frustumCulled=false;p.add(obj);return obj;
  }
  const constellation=stars(world,1450,false),flies=stars(home,56,true);
  const meteor=group(world);
  for(let i=0;i<15;i++){
    const a=mesh(meteor,plane,glowMat,i*.134,i*.051,0);a.scale.setScalar(.48-i*.027);
  }
  const garden=spaces.garden;
  band(garden,'garden',23,5.65,-11.7,-2.44);
  for(let i=0;i<12;i++){
    const x=(i%2?1:-1)*(.87+rand()*2.94);
    tuft(garden,'lotus',x,-.63+rand()*2.18,(i%3?1:-1)*(.66+rand()*.74),.36+rand()*.42);
  }
  for(const j of [-1,1]){
    tuft(garden,'bamboo',j*2.17,.21,1.87*j,4.6);
    tuft(garden,'bamboo',j*3.14,-.48,-j*2.58,5.2);
  }
  const windowSeat=group(garden);
  for(const side of [-1,1]){
    for(let i=0;i<4;i++)box(windowSeat,i?.042:.115,4,.088,side*(1.42+i*.078),1.8,1.53,0x351e22);
    for(let i=0;i<5;i++)box(windowSeat,.31,.028,.07,side*1.57,1.05+i*.249,1.549,0x854431);
  }
  box(windowSeat,4.5,.07,.25,0,.153,1.49,0x48262a);
  sheet(windowSeat,'age2',-.527,1.04,-1.144,.184,1.41);
  const swiss=spaces.lake;
  band(swiss,'lake',29,7.05,-13,-.77);
  const yacht=sheet(swiss,'boat',1.33,1.2,-1.5,.015,-2);
  const bow=group(swiss);
  for(const j of [-1,1]){
    const r=box(bow,.15,.122,2.36,.53*j,0,0,0x8e5933);r.rotation.y=j*.38;
    const trim=box(bow,.152,.015,2.37,.53*j,.069,0,0xf7c780);trim.rotation.y=j*.38;
  }
  box(bow,.29,.26,.21,0,.032,-1.13,0x724523);
  const sand=spaces.dunes;
  band(sand,'dunes',39,6.61,-17);
  // A succession of actual ridgelines. The viewing point climbs above the nearest crest.
  const field=new T.PlaneGeometry(62,29,164,112);field.rotateX(-PI/2);
  const a=field.attributes.position,cols=[];
  for(let i=0;i<a.count;i++){
    const x=a.getX(i),z=a.getZ(i);
    const d=.86*sin(x*.53+z*.85)+.69*cos(z*.63-x*.47)+.46*cos(.64*x+.28*z);
    const h=.45+.51*d+.36*abs(sin(x*.46+z*1.07));
    a.setY(i,h);
  }
  field.computeVertexNormals();
  for(let i=0;i<a.count;i++){
    const n=field.attributes.normal.getX(i)+field.attributes.normal.getZ(i)*.25;
    const c=new T.Color(0x382445).lerp(new T.Color(0xd78354),smooth(n+.6));
    c.lerp(new T.Color(0xffc180),smooth(n-.11)*.54);cols.push(c.r,c.g,c.b);
  }
  field.setAttribute('color',new T.Float32BufferAttribute(cols,3));
  mesh(sand,field,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),0,-.28,-3);
  const peak=spaces.peaks;
  band(peak,'peaks',30,9.9,-12,-1.75);
  sheet(peak,'peaks',-15,3.03,-3,-.03,-3.83);
  sheet(peak,'peaks',16,2.71,8,-.1,-1.29);
  const clouds=[];
  for(let i=0;i<14;i++){
    const q=mesh(peak,plane,new T.MeshBasicMaterial({map:tex.mist,transparent:true,depthWrite:false,opacity:.88}),0,.94+rand()*.66,-5.5+rand()*6);
    q.scale.set(8,3.56,1);clouds.push(q);
  }
  const port=spaces.port;
  band(port,'port',29,5.82,-10);
  const fleet=[];
  for(let i=0;i<4;i++)fleet.push(sheet(port,'ship',(i%2?1:-1)*(1.71+i*.33),.88+i*.18,(i%2?1:-1)*(1.56+i*.49),0,-.71-i*1.92));
  const family=group(port);
  box(family,5,.195,1.34,-.93,0,1.19,0x303342);
  for(let i=0;i<15;i++)box(family,.246,.043,1.36,-2.19+.261*i,.127,1.19,0x604a42);
  for(const [k,x,h] of [['age1',-.885,.98],['age0',-.536,.61],['woman',-.22,.927]])sheet(family,k,h*.45,h,x,.14,1.17);
  box(family,.046,2.5,.046,-1.6,1.22,1.49,0x293541);
  box(family,.24,.35,.24,-1.6,2.11,1.49,0xffbf5c);
  mesh(family,plane,glowMat,-1.59,2.1,1.66).scale.set(2,2,1);
  const scroll=moonScroll({T,root:spaces.scroll,box,sheet,group,mesh,own,make});
  const mirror=own(new T.WebGLRenderTarget(8,8)),past=own(new T.WebGLRenderTarget(8,8));
  const wipe=own(new T.WebGLRenderTarget(8,8)),front=new T.Scene(),quadCam=new T.Camera();
  mesh(front,plane,wash).frustumCulled=false;
  const n={enabled:true,id:'page',place:'home',time:0,elapsed:0,pan:0,tilt:0,zoom:1,aim:0,
    t:0,track:0,go:0,echo:false,shaken:-20,splash:-20,drag:0,merged:false,travel:0};
  const themes={
    home:['0a153a','578891','ffd488','0b2842',.192,.052],
    lake:['061335','f4a096','ffe4ab','163969',.312,.082],
    dunes:['161137','bf5e54','ffbd80','2e1d4b',.285,.085],
    sea:['070f3a','3a8da7','9edaff','0b3554',.206,.083],
    peaks:['142352','cca1bc','ffdbb5','323554',.248,.078],
    garden:['101d42','679f96','e5facd','123a43',.213,.058],
    port:['121741','dd8972','ffda95','17365e',.247,.068],
    scroll:['193049','e7bd88','fff4d9','223456',.282,.055]
  };
  const rgb=h=>V(...h.match(/../g).map(c=>parseInt(c,16)/255));
  for(const theme of Object.values(themes))for(let j=0;j<4;j++)theme[j]=rgb(theme[j]);
  function expose(k){
    for(const [key,b] of Object.entries(spaces))b.visible=key===k;
    const [zen,edge,aura,base,y,r]=themes[k];
    s.zen.value=zen;s.edge.value=edge;s.aura.value=aura;w.base.value=base;
    s.orb.value.set(.049,y,-1).normalize();s.radius.value=r;
    dome.position.copy(eye.position);
    s.dream.value=n.id==='dream'?(reduced?1:smooth(n.elapsed/.8)):0;
    w.douse.value=s.dream.value;
  }
  let view=0,dim=0,localTime=0;
  const pose=[0,.685,4.1,0,.006,53];
  const pin=new T.Raycaster();
  const cursor=new T.Vector2();
  function project(point){
    const q=point.clone().project(eye);
    return [(1+q.x)*innerWidth*.5,(1-q.y)*innerHeight*.5,q.z];
  }
  function geometry(k,t,dt){
    const id=n.id,ratio=innerWidth/innerHeight,portrait=ratio<.85;
    const pace=reduced?1:1-Math.exp(-dt*4.1),u=n.elapsed;

    const st=n.id==='stars',atTree=id==='willow',village=k==='home';
    const nightReturn=id==='return',voyage=n.travel,homeScale=portrait?.64:1;
    let target=[0,.73,4.28,0,-.021,53];
    if(village){
      if(st)target=[-.8,.35,3.38,0,1.083,73];
      if(atTree)target=[-1.52,.95,2.91,-.05,.098,58];
      if(id==='pond')target=[.16,.59,3.95,.03,n.aim?-.162:.164,49];
      if(id==='dream')target=[0,.59,4.57,.039,0,52];
      if(nightReturn)target=[.1,.635,4.36-.42*smooth(u/9),0,-.016,49];
    }
    if(k==='lake')target=[-.39+voyage*1.55,.52+.035*sin(t*1.2),4.18-voyage*2.54,.063,.019,57];
    if(k==='dunes')target=[-.415+voyage*2,1.68+1.93*voyage,4.33-voyage*3.14,.03,.016-.14*voyage,60];
    if(k==='sea')target=[.11,.532+.115*sin(t*.96),4.6-1.65*voyage,0,-.06+.034*sin(t*.96),54];
    if(k==='peaks')target=[-.8+voyage*1.25,2.31+3.55*voyage,5.87-voyage*2,.025,.023-.199*voyage,61];
    if(k==='garden')target=[0,.845,n.aim?3.39:4.37,.017,n.aim?-.171:.023,55];
    if(k==='scroll')target=portrait?[0,.81,4.18,0,.018,54]:[0,.91,3.25,0,-.021,54];
    if(k==='port')target=[0,.84,4.31,.04,.044,58];
    if(portrait){target[5]+=13;if(k==='port'||k==='garden')target[2]+=.77;}
    target[3]+=n.pan;target[4]+=n.tilt;
    target[5]=clamp(target[5]/n.zoom,27,90);
    for(let i=0;i<6;i++)pose[i]=mix(pose[i],target[i],pace);
    eye.aspect=ratio;eye.fov=pose[5];eye.updateProjectionMatrix();
    eye.position.set(...pose.slice(0,3));eye.rotation.set(clamp(pose[4],-.47,1.44),-pose[3],0,'YXZ');
    eye.updateMatrixWorld();below.copy(eye);
    below.position.y*=-1;below.rotation.set(-eye.rotation.x,eye.rotation.y,0,'YXZ');below.updateMatrixWorld();
    const swing=reduced?1:clamp((n.time-n.shaken)/1.48);
    const shake=sin(swing*25)*pow(1-swing,2);
    const arb=atTree?1:homeScale;
    tree.scale.x=atTree?1:portrait?.605:.84;
    tree.scale.y=atTree?1:portrait?.72:1;
    tree.scale.z=tree.scale.x;
    tree.position.x=mix(tree.position.x,-1.69*arb,pace);
    tree.rotation.z=.008*sin(t)+shake*.15+n.drag*.124;
    bank.position.x=portrait&&!atTree?.24:0;
    bank.visible=!nightReturn&&id!=='dream';
    child.visible=!atTree&&id!=='pond'&&!st;
    ember.visible=atTree;
    for(const [j,f] of fire.entries()){
      const age=(t*.645+j*.067)%1;
      f.visible=atTree;f.position.y=.12+age*.58;f.scale.setScalar(.234*(1-age));
    }
    insects.forEach(({x,y,cic},j)=>{
      const a=n.shaken<0?0:reduced?1:clamp((n.time-n.shaken-j*.06)/1.45);
      cic.visible=atTree;cic.position.x=x+(.51*sin(19*j)+.27)*a;
      cic.position.y=mix(y,.235,a*a)+.115*sin(11*a)*a*(1-a);cic.rotation.z=sin(a*11+j)*a;
    });
    meteor.visible=st&&(t%6.3)<1.41;
    meteor.position.set(9-(t%6.3)*13,13,-8-(t%6.3)*2.6);
    flies.visible=!nightReturn;
    for(const {a,x,z,ht} of sway){
      a.rotation.z=windSway(t,x,z,{amp:ht>2?1.4:3.2});
      a.position.x=portrait?x*.63:x;
      if(a.parent===home&&k==='garden')a.position.x=x*.67;
      if(a.parent===garden&&ht<2)a.position.y=.023*sin(t+x*7);
    }
    windowSeat.scale.x=portrait?.76:1.22;
    windowSeat.position.y=mix(windowSeat.position.y,n.aim?-.385:0,pace);
    windowSeat.position.z=mix(windowSeat.position.z,n.aim?.46:0,pace);
    family.position.x=portrait?.24:0;
    yacht.position.x=-1.06+.226*sin(t*.266)+voyage*.83;yacht.position.y=.049*sin(t)+.04;
    yacht.rotation.z=.022*sin(t*.89);
    bow.position.set(eye.position.x,.036+.04*sin(t*1.21),eye.position.z-1.94);
    bow.rotation.z=.038*sin(t*.7);
    fleet.forEach((a,j)=>{a.position.y=.035+.025*sin(t+j);a.rotation.z=.025*cos(t+j);});
    clouds.forEach((a,j)=>a.position.x=6*sin(.026*t+j*1.75));
    if(k==='scroll')scroll(n.track,t);
    s.time.value=t;s.veil.value=nightReturn?smooth(u*.24):0;
    w.pulse.value=n.time-n.splash;w.sea.value=k==='sea'?1+voyage*.94:k==='lake'?.17:0;
    return k!=='scroll'&&k!=='dunes'&&k!=='peaks';
  }
  function lookAtPixel(x,y){
    cursor.set(x/innerWidth*2-1,1-y/innerHeight*2);pin.setFromCamera(cursor,eye);
    const q=pin.ray.intersectPlane(new T.Plane(V(0,1,0),0),V());
    return q&&q.z> -13?q:null;
  }
  function ripple(x,y){
    const q=lookAtPixel(x,y);
    if(q)w.touch.value.set(q.x,q.z);
    else w.touch.value.set(0,.1);
    n.splash=n.time;
  }
  function star(x,y){
    const a=constellation.geometry.attributes.position;
    let nearest=null,dist=36;
    for(let i=0;i<a.count;i++){
      const p=V().fromBufferAttribute(a,i),[u,v,z]=project(p),d=Math.hypot(x-u,y-v);
      if(z<1&&d<dist){nearest={i,p};dist=d;}
    }
    return nearest;
  }
  function mark(p){
    const a=mesh(world,plane,glowMat,p.x,p.y,p.z);a.scale.setScalar(1.62);a.lookAt(eye.position);lights.push(a);
  }
  function reflection(){
    const depth=below.position.y;
    const q=s.orb.value.clone().multiplyScalar(46).add(V(eye.position.x,depth,eye.position.z));
    const spot=q.project(below);w.rays.value.set(.5+.5*spot.x,.5+.5*spot.y);
    return [innerWidth*(.5+.5*spot.x),innerHeight*(.5+.5*spot.y)];
  }
  const prior=paper.update,clean=paper.dispose;
  let dt=0,sceneZero;
  paper.update=(t,rise,take)=>{
    sceneZero??=t;
    const clock=t-sceneZero;
    dt=clamp(clock-localTime,0,.4);localTime=clock;
    if(!n.enabled){
      old.visible=true;popup.model.visible=false;prior(t,rise,take);return;
    }
    n.time+=dt;n.elapsed=n.time-n.t;
    n.tick?.(dt);
    old.visible=false;popup.model.visible=n.id!=='letter';
    paper.root.visible=rise>.002;
    popup.tick(n.time,rise,reduced,n.closing,dt);
  };
  function drawNature(renderer,out){
    const k=n.place;
    expose(k);
    const wet=geometry(k,n.time,dt);
    lights.forEach(a=>a.visible=n.id==='stars');
    dome.position.copy(eye.position);lake.visible=false;
    // The camera below the water looks through the same frustum, at reflected pitch.
    // In Langrun Garden the water has a second exposure with no child on the bank.
    if(wet){
      const {width,height}=renderer.domElement,scale=min(.78,(small?506:1024)/max(width,height));
      const capture=rt=>{
        rt.setSize(max(2,Math.round(width*scale)),max(2,Math.round(height*scale)));
        dome.position.copy(below.position);
        renderer.setRenderTarget(rt);renderer.render(world,below);
      };
      const memory=k==='garden'&&n.echo;
      w.under.value=memory?(reduced?1:smooth((n.time-n.remember)/1.95)):0;
      if(w.under.value<1)capture(mirror);
      w.mirror.value=mirror.texture;
      if(memory){
        expose('home');bank.visible=flies.visible=false;
        // A lower childhood horizon puts the familiar cottages between the reeds.
        tree.position.x=innerWidth<innerHeight?-.96:-1.53;
        home.position.z=-1.51;
        capture(past);
        home.position.z=0;expose(k);
      }
      w.old.value=memory?past.texture:mirror.texture;
      n.reflection=reflection();
      dome.position.copy(eye.position);
    }
    lake.visible=wet;
    renderer.setRenderTarget(out);renderer.render(world,eye);
  }
  paper.eyes={render(renderer,stage,bookEye,take,now,opening,leaving){
    const dark=n.enabled&&n.id!=='letter';
    const goal=dark?(reduced||n.id!=='page'?1:smooth((n.elapsed-.3)/5.6)):0;
    dim=goal*(leaving?opening:1);
    document.body.style.setProperty('--moonNight',dim.toFixed(3));
    if(!dark||n.id==='page'){view=0;return false;}
    const moving=reduced?1:smooth((n.time-n.enter)/1.5);
    view=leaving?min(view,smooth((opening-.24)/.75)):moving;
    if(view===0)return false;
    fade.bloom.value=n.merged?(reduced?1:smooth((n.time-n.fused)/2.37)):0;
    if(view===1&&!n.merged){drawNature(renderer,null);return true;}
    const {width,height}=renderer.domElement;
    wipe.setSize(width,height);
    drawNature(renderer,wipe);
    renderer.setRenderTarget(null);
    if(view<1)renderer.render(stage,bookEye);
    fade.pic.value=wipe.texture;fade.v.value=view;
    const ac=renderer.autoClear;renderer.autoClear=false;
    renderer.render(front,quadCam);renderer.autoClear=ac;
    return true;
  }};
  paper.dispose=()=>{
    document.body.style.removeProperty('--moonNight');
    paper.root.remove(popup.model);
    ownSet.forEach(obj=>obj.dispose());
    clean();
  };
  paper.moon=Object.assign(n,{ending,mark,star,ripple,lookAtPixel});
  return paper;
}
