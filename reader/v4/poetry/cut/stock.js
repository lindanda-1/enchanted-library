// 村晚 · 暮色窗花. Art direction in millimetre-like units (1 page = 1000).
// Red festival lattice around a 620-radius window. Layered mulberry stock,
// thickness 4, fibre +/-5%. Golden-hour key from the upper right (55°,30°),
// 1:3 cool fill baked into cuts. Warm cast behind layers. Keep the reader's
// 20° seated view, window blur and book. 1280x800 & 390x844. Four takes in
// 21.35s over the original audio. No glossy primitives or scaling entrances.
// Ground: two scalloped paper wings around the pond. Wind, swallows, ripples,
// willow strands and a jointed buffalo. Creases staggered ~60ms, then latch.
// QA: flat, mid-rise, ready, four shots, drag sun and reverse the folds.
function createVillage(T,state,reduced,small){
  const root=new T.Group(),stage=new T.Group();
  root.add(stage);stage.scale.setScalar(.001);
  const {sin,cos,PI,min,max,abs,round}=Math,tau=2*PI;
  const red='#bc2923',ruby='#861b25',vermilion='#e74724',honey='#ed9c39',gold='#ffd883',cream='#fff1bf',
    ink='#372033',pine='#104a48',jade='#218473',leaf='#91ac56',lake='#75beb0',mint='#b7d686';
  const foldList=[],bins=new Set();
  let seed=3403;
  const rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
  }
  const rig=group(stage,0,28);
  // Integrate the lab's flap spring once, so scrubbing and slow devices see
  // identical revolute motion, independent of frame rate.
  function bake(reverse){
    const s=new FlapSpring({size:.27,p:+reverse});s.set(+!reverse);
    return Array.from({length:301},()=>s.step(1/240));
  }
  const up=bake(false),down=bake(true);
  function fold(x,z,delay,wind=0,y=0){
    const g=group(rig,x,y,z);
    foldList.push({g,delay,wind});return g;
  }
  let lastRise=0,closing=false;
  function hinges(t,rise){
    if(rise!==lastRise)closing=rise<lastRise;
    lastRise=rise;
    for(const {g,delay,wind} of foldList){
      const clock=closing?(1-rise)*1.65-(.46-delay):rise*1.75-delay;
      const p=rise>=1?1:rise<=0?0:(closing?down:up)[min(300,max(0,round(clock*240)))];
      g.rotation.x=(p-1)*PI*.5+(wind&&!reduced?windSway(t,g.position.x,g.position.z,{amp:wind*state.wind/50,heroHeight:400})*p:0);
    }
    root.visible=rise>.001;
    const edge=min(1,rise*1.55);
    opening.value.set(root.position.x,root.position.z,1.33*edge*edge*(3-2*edge));
  }
  const paper=document.createElement('canvas');paper.width=paper.height=256;
  const f=paper.getContext('2d');
  for(let i=0;i<9300;i++){
    f.fillStyle=i%2?'#ffe7b53b':'#56271b2b';f.fillRect(256*rand(),256*rand(),rand()*2,.84);
  }
  for(let i=0;i<610;i++){
    f.save();f.translate(256*rand(),256*rand());f.rotate(PI*rand());
    f.fillStyle=i%2?'#ffefd13d':'#661f1826';f.fillRect(0,0,1+8*rand(),.67);f.restore();
  }
  function print(w,h,draw,res=1){
    const c=document.createElement('canvas'),k=small?min(res,w<490?2.35:1.22):res;
    c.width=Math.ceil(k*w);c.height=Math.ceil(k*h);
    const g=c.getContext('2d');g.scale(k,k);g.lineJoin='round';g.lineCap='round';
    function fill(p,color,rule='nonzero'){
      g.fillStyle=color;g.fill(typeof p==='string'?new Path2D(p):p,rule);
    }
    function stroke(path,color,width=3){
      g.strokeStyle=color;g.lineWidth=width;g.stroke(typeof path==='string'?new Path2D(path):path);
    }
    function ellipse(x,y,rx,ry,c,a=0){
      const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,tau);fill(p,c);return p;
    }
    function at(x,y,a,paint,s=1,h=s){
      g.save();g.translate(x,y);g.rotate(a);g.scale(s,h);paint();g.restore();
    }
    function hole(fn){g.save();g.globalCompositeOperation='destination-out';fn();g.restore();}
    function shade(top,bottom){
      const grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,top);grad.addColorStop(1,bottom);return grad;
    }
    function petal(x,y,l,b,a,col){
      at(x,y,a,()=>fill('M0 0 Q-1 -.42 0 -1 Q1 -.42 0 0Z',col),b,l);
    }
    function flower(x,y,r,c,m,count=6){
      for(let i=0;i<count;i++)petal(x,y,r,r*.72,i*tau/count,c);
      ellipse(x,y,r*.25,r*.25,m);
    }
    function clip(path,fn){
      g.save();g.clip(typeof path==='string'?new Path2D(path):path);fn();g.restore();
    }
    function ring(x,y,r,color,width){const p=new Path2D();p.arc(x,y,r,0,tau);stroke(p,color,width);}
    draw({g,fill,stroke,ellipse,at,hole,shade,petal,flower,clip,ring});
    // The paper edge comes from the actual die mask, including interior cuts.
    const stamp=document.createElement('canvas');stamp.width=c.width;stamp.height=c.height;
    const e=stamp.getContext('2d');e.drawImage(c,0,0);
    g.setTransform(1,0,0,1,0,0);
    g.globalCompositeOperation='source-atop';g.fillStyle=g.createPattern(paper,'repeat');g.fillRect(0,0,c.width,c.height);
    for(const [a,b,color] of [[-1.6,2,'#ffdd8aaf'],[2,-2,'#4c182780']]){
      e.clearRect(0,0,c.width,c.height);e.globalCompositeOperation='source-over';e.fillStyle=color;e.fillRect(0,0,c.width,c.height);
      e.globalCompositeOperation='destination-out';e.drawImage(c,a*k,b*k);
      g.drawImage(stamp,0,0);
    }
    stamp.width=stamp.height=1;
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
    bins.add(map);return map;
  }
  // Front, recessed backing and cut core registered to the same pierced mask.
  // Reveal real folded pieces through a scalloped iris centred at the
  // illustration. Shared across all sheets. No scaling or second renderer.
  const opening={value:new T.Vector3()};
  function unveil(shader){
    shader.uniforms.aperture=opening;
    shader.vertexShader='varying vec2 onPage;uniform vec3 aperture;\n'+shader.vertexShader.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\nonPage=(modelMatrix*vec4(transformed,1.)).xz-aperture.xy;'
    );
    shader.fragmentShader='varying vec2 onPage;uniform vec3 aperture;\n'+shader.fragmentShader.replace(
      '#include <map_fragment>',
      `if(aperture.z<1.32 && length(onPage)>aperture.z*(1.+.024*cos(22.*atan(onPage.y,onPage.x))))discard;
      #include <map_fragment>`
    );
  }
  const plane=new T.PlaneGeometry(1,1);
  function sheet(parent,x,y,z,w,h,map,depth=3){
    const m=new T.MeshBasicMaterial({map,alphaTest:.44,side:T.DoubleSide});
    m.onBeforeCompile=unveil;
    const face=new T.Mesh(plane,m);face.scale.set(w,h,1);face.position.set(x,y,z);parent.add(face);
    if(depth){
      const core=new T.Mesh(plane,new T.MeshBasicMaterial({map,color:0x8a5544,alphaTest:.4,side:T.DoubleSide}));
      core.material.onBeforeCompile=unveil;
      core.scale.copy(face.scale);core.position.set(x-.8,y-.55,z-depth);parent.add(core);
    }
    return face;
  }
  function lay(parent,x,y,z,w,d,map){
    const mesh=sheet(parent,x,y,z,w,d,map,0);mesh.rotation.x=-PI/2;return mesh;
  }
  const spot=print(128,64,({g})=>{
    g.scale(2,1);const s=g.createRadialGradient(32,32,0,32,32,32);
    s.addColorStop(0,'#471626e6');s.addColorStop(.46,'#451c2970');s.addColorStop(1,'#45213700');
    g.fillStyle=s;g.fillRect(0,0,64,64);
  });
  function shadow(x,z,w,d,a=.63,y=4){
    const mesh=lay(rig,x,y,z,w,d,spot);
    Object.assign(mesh.material,{transparent:true,opacity:a,alphaTest:0,depthWrite:false});return mesh;
  }
  function dispose(){
    root.traverse(o=>{if(o.isMesh){bins.add(o.geometry);bins.add(o.material);}});
    for(const b of bins){b.dispose();if(b.isTexture)b.image.width=1;}
    bins.clear();
  }
