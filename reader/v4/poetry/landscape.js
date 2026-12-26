// The pop-up occupies about one and a half page widths. Everything in it
// (including the water, the rider and the lighting) is in the reader scene.
function createVillage(T, state, reduced, small) {
  const root=new T.Group(), sky=new T.Group(), hills=new T.Group(), banks=new T.Group();
  root.add(sky,hills,banks);
  const V=(...args)=>new T.Vector3(...args), C=v=>new T.Color(v);
  const {sin,cos,PI,pow,exp,abs,sqrt,min,max}=Math;
  const clamp=x=>max(0,min(1,x)), ease=x=>clamp(x)**2*(3-2*clamp(x));
  let seed=731;
  const random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
  const wave=(v,f)=>sin(v*f+.8)+.52*sin(v*f*2.63)+.27*sin(v*f*5.7+1.2)+.13*sin(v*f*13.6);
  function mesh(parent,geometry,mat,x=0,y=0,z=0){
    const ob=new T.Mesh(geometry,mat);
    ob.position.set(x,y,z);parent.add(ob);
    return ob;
  }
  // Bake scattered foliage and individual brush marks into a few draw calls.
  function brush(){
    const v=[],rgb=[];
    const vertex=(p,col)=>{v.push(...p);rgb.push(col.r,col.g,col.b);};
    function tri(a,b,c,x,y=x,z=x){vertex(a,x);vertex(b,y);vertex(c,z);}
    function stroke(a,b,r,s,c,d=c){
      const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;
      const edge=(p,f)=>[p[0]-dy/L*f,p[1]+dx/L*f,p[2]];
      tri(edge(a,-r),edge(a,r),edge(b,s),c,c,d);
      tri(edge(a,-r),edge(b,s),edge(b,-s),c,d,d);
    }
    function wash(x,y,z,w,h,c,n=9){
      const loop=[];
      for(let j=0;j<n;j++){
        const a=2*PI*j/n;
        loop.push([x+w*cos(a)*(.78+.36*random()),y+h*sin(a)*(.72+.45*random()),z+.002*random()]);
      }
      for(let j=0;j<n;j++)tri([x,y,z+.002],loop[j],loop[(j+1)%n],c);
    }
    function bake(parent){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(v,3));
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      return mesh(parent,g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
    }
    return {tri,stroke,wash,bake};
  }
  function canvasTexture(w,h,draw){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    draw(canvas.getContext('2d'),w,h);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;return map;
  }
  function glow(group,x,y,z,w,h,colors,flat=false){
    const map=canvasTexture(128,128,g=>{
      const grad=g.createRadialGradient(64,64,0,64,64,64);
      colors.forEach(([p,c])=>grad.addColorStop(p,c));
      g.fillStyle=grad;g.fillRect(0,0,128,128);
    });
    const plane=mesh(group,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z);
    if(flat)plane.rotation.x=-PI/2;
    return plane;
  }
  // A ragged pooling of mineral colour at the foot of the paper mountains.
  const trace=glow(root,0,.002,-.04,1.86,1.38,[[0,'#172c27c9'],[.68,'#3144318a'],[.84,'#65533250'],[1,'#5a5c3600']],true);
  trace.renderOrder=1;
  // Two irregular edges advance at different speeds over the paper. Fade
  // the ink into the contact shadow as the ridges unfold above it.
  const ink=mesh(root,new T.PlaneGeometry(1.98,1.49),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{spread:{value:0}},
    vertexShader:`varying vec2 p;
      void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float spread;
      void main(){
        float r=length(p)+.04*sin(p.y*21.)+.042*sin(p.x*17.+p.y*7.)
          +.014*sin(p.y*92.+p.x*26.)+.008*cos(p.x*135.);
        float a=1.-smoothstep(spread-.10,spread+.05,r);
        float b=1.-smoothstep(spread-.19,spread-.11,r);
        gl_FragColor=vec4(mix(vec3(.31,.48,.35),vec3(.06,.22,.20),b),
          (a*.48+b*.41)*(1.-smoothstep(.68,.86,spread)));
      }`
  }),0,.024,.03);
  ink.rotation.x=-PI/2;
  const peaks=[
    [[-.65,.26,.14],[-.45,.51,.15],[-.24,.38,.15],[-.03,.18,.13],[.23,.25,.11],[.45,.59,.156],[.63,.4,.11]],
    [[-.626,.435,.13],[-.383,.298,.14],[-.17,.21,.095],[.01,.223,.15],[.216,.254,.11],[.35,.42,.11],[.585,.29,.15]],
    [[-.72,.22,.12],[-.51,.246,.14],[-.32,.14,.135],[.245,.154,.145],[.55,.28,.16],[.71,.18,.076]]
  ];
  function ridge(x,j){
    const m=max(...peaks[j].map(([a,h,w])=>h*exp(-.47*((x-a)/w)**2)));
    return .055+(.019*wave(x,34+j*5)+.004*wave(x,130)+m)*ease((.828-abs(x))/.134);
  }
  const trees=brush();
  function pine(x,y,z,s,tone){
    const col=C(tone);
    trees.stroke([x,y,z],[x+s*.07,y+s,z],s*.04,0,C(0x4c4635));
    for(let j=0;j<8;j++){
      const u=.32+j*.088,k=s*(.43-.25*u),dx=(j%2?1:-1)*k*.52;
      trees.stroke([x,y+s*u,z],[x+dx,y+s*u+.05*s,z],.015*s,0,col);
      trees.wash(x+dx,y+s*u+.045*s,z+.002,k*.82,s*.103,col.clone().multiplyScalar(.75+random()*.65));
    }
  }
  for(let j=0;j<3;j++){
    const b=brush(),z0=-.587+.112*j,cols=[
      [0x96b2aa,0x577f80,0xfaf0ce],[0x53a69e,0x195366,0xc3d6b2],[0x367b66,0x103e43,0x8eaf7a]
    ][j].map(C);
    const N=small?118:195,M=small?7:14;
    let prev;
    for(let i=0;i<=N;i++){
      const x=1.65*(i/N-.5),height=ridge(x,j),row=[];
      const fold=wave(x,42+j*9);
      for(let k=0;k<=M;k++){
        const u=k/M;
        const c=cols[0].clone().lerp(cols[1],clamp(.32+.35*fold+.2*sin(i*.84+k*.17)+random()*.13));
        c.lerp(cols[2],pow(1-u,2.35)*.94+.082*random());
        if(k===M)c.lerp(C(0xf6dea0),.44);
        const p=[x+(1-u)*(.019*fold-.035),.012+height*u,z0+(.054+.015*fold)*(1-u)+.025*wave(x,12)];
        row.push([p,c]);
        if(k&&i){
          const [a,ca]=prev[k-1],[f,cf]=prev[k],[d,cd]=row[k-1];
          b.tri(a,f,p,ca,cf,c);b.tri(p,d,a,c,cd,ca);
        }
      }
      if(i>0){
        const p=row[M][0],q=prev[M][0];
        b.stroke(p,q,.0016,.001,C(0xb99a68));
        if(j&&height>.19&&random()>(small?.81:.72))pine(x,p[1]-.008,p[2]+.002,.012+random()*.041,j===2?0x23493b:0x33645a);
      }
      prev=row;
    }
    b.bake(hills);
  }
  // Vermilion sun behind the distant ridgeline. Depth testing clips the disc.
  const sun=new T.Group();sky.add(sun);
  const sunMap=canvasTexture(192,192,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#ffe6a0');grad.addColorStop(.54,'#ff9144');grad.addColorStop(1,'#e74623');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
  });
  const disc=mesh(sun,new T.CircleGeometry(.121,72),new T.MeshBasicMaterial({map:sunMap}));
  disc.rotation.x=-.31;
  glow(sun,0,0,-.013,.655,.655,[[0,'#ff8e35f0'],[.35,'#ffab4bad'],[.61,'#ffdb8160'],[1,'#ffca6500']]).rotation.x=-.31;
  const mist=[];
  for(let i=0;i<(small?8:14);i++){
    const x=(i%2?1:-1)*(.1+.51*random());
    const m=glow(hills,x,.13+.28*random(),-.46+.171*random(),.28+random()*.44,.019+random()*.053,
      [[0,'#fff3cda2'],[.48,'#fff2d26e'],[1,'#fff9d900']]);
    mist.push([m,x]);
  }
  // Painted banks taper into the physical page. Lowering the water exposes
  // the shallower shoreline underneath instead of just recolouring the lake.
  function boundary(a){
    const r=1+.025*wave(a,9)+.013*wave(a,18);
    return [cos(a)*.741*r,sin(a)*.555*r-.034];
  }
  function poolEdge(a){
    const r=.97+.065*wave(a,3)+.037*wave(a,7);
    return [.04+cos(a)*.58*r,sin(a)*.362*r-.067];
  }
  function bank(a,v){
    const [a1,b1]=poolEdge(a),[a2,b2]=boundary(a);
    const h=.025*wave(a,6)+.009*wave(a,12);
    return [a1+(a2-a1)*v, [.023,.073,.089,.101+h*.38,.08+h*.56,.012][[0,.12,.22,.5,.79,1].indexOf(v)],b1+(b2-b1)*v];
  }
  const earth=brush(),grass=brush();
  let prev;
  for(let i=0;i<=200;i++){
    const a=i*PI/100;
    const points=[0,.12,.22,.5,.79,1].map(v=>bank(a,v));
    const colors=[0x937656,0xd9b67d,0xaec26a,0x718f41,0x40683c,0x203f33].map(x=>C(x).multiplyScalar(.83+random()*.26));
    if(i)for(let k=1;k<6;k++){
      const p=points[k],q=points[k-1],c=colors[k],d=colors[k-1];
      earth.tri(p,q,prev[k],c,d,c);earth.tri(prev[k],q,prev[k-1],c,d,d);
    }
    prev=points;
    for(let j=0;j<13;j++){
      const at=a+random()*.031,v=random()>.5?.22:.79;
      const [x,y,z]=bank(at,v),h=.012+.055*random(),tilt=random()*.036-.011;
      const w=.002+random()*.003;
      grass.tri([x-w,y-.011,z],[x+w,y-.011,z],[x+tilt,y+h,z],C(0x305538),C(0x49733a),C([0xdfe589,0x9fc14c,0xc6ca56,0x89b563][j%4]));
      if(random()<.066)grass.wash(x+tilt,y+h,z,.004,.004,C(random()>.6?0xffeee1:0xffc749),5);
    }
  }
  earth.bake(banks);
  const meadow=grass.bake(banks);
  const waterBed=brush();
  for(let j=0;j<170;j++){
    const e=a=>{const [x,z]=poolEdge(a);return [x*1.065,0,z*1.075];};
    waterBed.tri([0,0,0],e(2*PI*j/170),e(2*PI*(j+1)/170),C(0x99c6ad),C(0x295949),C(0x326e5d));
  }
  const water=waterBed.bake(banks),drops=Array.from({length:5},()=>new T.Vector3(0,0,-20));
  let dropIndex=0;
  water.material.dispose();
  water.material=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{clock:{value:0},sunY:{value:.3},breeze:{value:1},drops:{value:drops}},
    vertexShader:`varying vec2 p;
    void main(){p=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p; uniform float clock,sunY,breeze;uniform vec3 drops[5];
      void main(){
        float x=p.x,z=p.y,t=clock*breeze;
        float swell=.48*sin(z*147.+t*2.+cos(x*24.))+.28*sin(z*391.-t*3.+sin(x*73.))+.36*sin(z*76.+x*7.-t);
        float rings=0.;
        for(int i=0;i<5;i++){
          vec3 d=drops[i];float age=clock-d.z;
          if(age>0. && age<2.4){
            float u=length(p-d.xy)-age*.137;
            rings+=cos(u*242.)*exp(-u*u*440.)*max(0.,1.-age*.45);
          }
        }
        float shade=smoothstep(-.21,.27,z+.018*swell);
        vec3 col=mix(vec3(.035,.168,.157),vec3(.16,.43,.30),shade);
        float reflected=smoothstep(.20,.44,sunY);
        float k=x+.005+.03*swell+.027*rings;
        float broad=exp(-k*k*11.);
        col=mix(col,vec3(1.,.64,.23),broad*(.5+.23*reflected)*(.61+.17*swell));
        float trail=1.-smoothstep(.01,.11+shade*.035,abs(k));
        col+=vec3(1.,.68,.22)*trail*max(.08,reflected)*(.4+smoothstep(.1,.72,swell))*1.7;
        col+=vec3(.46,.51,.36)*(.065*swell+smoothstep(.79,1.,swell)*.56+.67*rings);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  });
  // Folded white walls, tiled eaves, and lit doorways on the far bank.
  const village=brush();
  function house(x,y,z,w){
    const a=(dx,h,d=0)=>[x+dx*w,y+h*w,z+d*w];
    const wall=C(0xffefd2),dark=C(0x233c3d),eave=C(0x455963);
    village.tri(a(-.52,0),a(.5,0),a(.5,.5),wall);
    village.tri(a(-.52,0),a(-.52,.5),a(.5,.5),wall);
    village.tri(a(-.69,.47,.02),a(.68,.47,.02),a(.4,.77),dark);
    village.tri(a(-.69,.47,.02),a(-.37,.77),a(.4,.77),dark,eave,eave);
    village.stroke(a(-.44,.775),a(.46,.775),.003,.002,dark);
    for(let j=-1;j<=1;j++){
      village.stroke(a(.295*j,j?.21:0,.03),a(j*.295,.355,.03),w*.074,w*.074,dark);
      if(j)village.stroke(a(j*.295,.236,.05),a(j*.295,.329,.05),w*.042,w*.042,C(0xffb846));
    }
    for(const s of [-1,1])village.stroke(a(.53*s,.49,.02),a(.78*s,.56,.02),.004,.0004,dark);
  }
  for(let i=0;i<56;i++){
    const x=(i%2?-1:1)*(.16+random()*.55);
    pine(x,.075,-.375+random()*.066,.06+random()*.123,random()>.55?0x15453b:0x3e603d);
  }
  for(const [x,z,s] of [[-.44,-.32,.115],[-.55,-.28,.137],[-.325,-.306,.083],[.325,-.30,.11],[.42,-.286,.085]])house(x,.112,z,s);
  for(let j=0;j<43;j++){
    const u=j/42,x=-.71+u*.475,h=.097+.088*sin(u*PI);
    village.stroke([x,h,-.184],[x+.013,.095+.088*sin((u+.028)*PI),-.184],.014,.014,C(0xb49161));
    village.stroke([x,h+.016,-.183],[x+.013,h+.014+.088*(sin((u+.028)*PI)-sin(u*PI)),-.183],.003,.003,C(0x4d4731));
    if(j%4===0)village.stroke([x,h+.011,-.181],[x,h+.044,-.181],.003,.003,C(0x634832));
  }
  village.bake(banks);
  trees.bake(hills);
  // Old willow: an angled trunk with tapering branches and hanging sprays.
  const willow=brush(),leaves=brush();
  const bark=C(0x483827);
  let a=[.596,.055,.104];
  for(const [x,y,z,r] of [[.56,.19,.105,.038],[.60,.314,.105,.029],[.523,.453,.106,.018],[.426,.49,.105,.01],[.367,.538,.10,.002]]){
    const b=[x,y,z];
    willow.wash(x,y,z,r*1.2,r*1.3,bark);
    willow.stroke(a,b,r*1.35,r,bark,C(0x725539));a=b;
  }
  for(let k=0;k<13;k++){
    const x=.354+k*.029,y=.445+.111*sin(k*.212)+.043*sin(k*3.13+.3)+random()*.066,z=.08+random()*.088;
    willow.stroke([.56,.376,.105],[x,y,z],.011,.002,bark);
    for(let j=0;j<18;j++){
      const xx=x+random()*.086-.045,yy=y+random()*.05;
      leaves.wash(xx,yy,z,.027+random()*.028,.016+random()*.018,C([0x36572c,0x84a043,0xa6af4e,0x63883b][j%4]));
    }
    for(let j=0;j<(small?5:7);j++){
      let p=[x+random()*.092-.037,y+.01,z+.003];const len=.069+.194*random();
      const segments=small?10:15;
      for(let i=0;i<segments;i++){
        const q=[p[0]+(sin(k*42+j-i*.27)*.004)-.001,p[1]-len/segments,p[2]+.001];
        const c=C([0x9bb442,0x708e3c,0x617f47,0xd2cf62][(j+k)%4]);
        leaves.stroke(p,q,.00085,.00076,c);
        leaves.stroke(q,[q[0]+.01*(i%2?1:-1),q[1]-.023,q[2]],.0036,.0001,c);
        p=q;
      }
    }
  }
  willow.bake(banks);const sprays=leaves.bake(banks);
  // Lotus pads, curling reeds and flowers on the water.
  const pads=brush();
  for(let i=0;i<27;i++){
    const x=.211+random()*.27,z=.008+random()*.146,r=.017+.033*random();
    for(let j=1;j<13;j++){
      const v=u=>[x+r*cos(u),.002+.004*sin(u*4)+.003*i/27,z+r*sin(u)];
      pads.tri([x,.002,z],v(j*PI/6.5),v((j+1)*PI/6.5),C(0x1f5d43),C(0x62965c),C(0x94b25c));
    }
    if(i%5===0){
      pads.stroke([x,0,z],[x,.052,z],.0013,.001,C(0x556633));
      for(let j=-2;j<=2;j++)pads.tri([x,.042,z],[x+j*.013-.007,.086-.014*abs(j),z],[x+j*.013+.008,.085-.012*abs(j),z],C(0xb73044),C(0xffc0aa),C(0xffeed7));
    }
  }
  pads.bake(water);
  const birdInk=new T.MeshBasicMaterial({color:0x1c3439,side:T.DoubleSide});
  const swallows=Array.from({length:5},(_,j)=>{
    const bird=new T.Group();root.add(bird);
    for(let k of [-1,1]){
      const wing=new T.BufferGeometry();
      wing.setAttribute('position',new T.Float32BufferAttribute([0,0,0,k*.022,.013,0,k*.056,.009,0,0,0,0,k*.033,.005,0,k*.025,.012,0],3));
      mesh(bird,wing,birdInk);
    }
    bird.scale.setScalar(.65+j*.056);
    return bird;
  });
  const hero=buildHerd(T,banks,glow,small);
  const sunPoint=V(),sunOffset=.006;
  let time=0;
  function update(t,rise){
    time=t;
    const dusk=(state.sunset??state.hour)/100, wind=state.wind/80+.16;
    const y=.771-dusk*.742;
    sun.position.set(sunOffset,y,-.652);
    hills.scale.y=state.ridge/100;
    water.position.y=.037+.00039*state.level;
    water.material.uniforms.clock.value=t;
    water.material.uniforms.sunY.value=y;
    water.material.uniforms.breeze.value=wind;
    meadow.scale.y=.65+state.grass*.004;
    meadow.position.x=.005*sin(t*2)*wind;
    sprays.position.x=.009*sin(1.7*t)*wind;
    mist.forEach(([o,x],i)=>{o.position.x=x+.044*sin(i+.27*t);});
    swallows.forEach((bird,j)=>{
      bird.position.set(-.245+.14*sin(.28*t)-j*.062,.66-.065*sin(j*3.4+.6*t)-j*.007,-.345+j*.03);
      bird.children.forEach((wing,k)=>wing.rotation.z=(k?1:-1)*sin(5*t+j)*.6);
    });
    hero.update(t,state);
    ink.visible=rise<.49;
    ink.material.uniforms.spread.value=rise*1.8;
    root.scale.y=max(.001,ease((rise-.116)/.884));
    root.scale.x=root.scale.z=.22+.78*ease(rise*1.21);
    root.visible=rise>.004;
  }
  return {root,update,water,sun,animal:hero.group,
    sunWorld:()=>sun.getWorldPosition(sunPoint),
    ripple(local){drops[dropIndex++%drops.length].set(local.x,local.z,time-(reduced?.65:0));},
    dispose(){
      const all=new Set();
      root.traverse(o=>{if(o.isMesh){all.add(o.geometry);all.add(o.material);if(o.material.map)all.add(o.material.map);}});
      all.forEach(v=>v.dispose());
    }};
}
