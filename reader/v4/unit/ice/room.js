// Stationery, real page, the window drum and reflected parcels of light share one origin.
function winterRoom(a,source){
  const {T,mk,group,mesh,box,egg,bar,shade,ran,keep,paint,matte,V,plane,canvas,fog,
    PI,tau,clamp,ramp,S,blend,sin,cos,abs,min,max,sqrt,pow,exp,depth,floor,y0,one,mobile,set,n,media}=a;
  const room=group(set,0,-y0,0),uniforms={
    photo:{value:keep(new T.Texture(source))},veil:{value:media.rime},cold:{value:0},time:{value:0},wind:{value:0},appear:{value:0}
  };
  uniforms.photo.value.needsUpdate=true;
  const vertex=`varying vec2 st;varying vec3 dir;void main(){
    st=uv;dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const table=mesh(room,new T.PlaneGeometry(14,14),new T.ShaderMaterial({
    uniforms,transparent:true,vertexShader:vertex,depthWrite:true,
    fragmentShader:`varying vec2 st;uniform sampler2D photo,veil;uniform float cold,appear;
      void main(){
        vec2 q=(1.-abs(fract(st*vec2(3.,4.))*2.-1.));
        vec3 wood=texture2D(photo,vec2(.14+.58*q.x,.125+.245*q.y)).rgb;
        float rough=texture2D(veil,st*vec2(4.,38.)).r;
        vec3 c=mix(wood*.89,wood*vec3(.66,.75,.83)+vec3(.067,.094,.121),cold);
        gl_FragColor=vec4(c*(.9+.20*rough),appear);
      }`}),0,-.001,0);
  table.rotation.x=-PI/2;table.renderOrder=-8;
  const sceneWall=new T.CylinderGeometry(3.84,3.84,4.95,96,1,true);
  const bg=mesh(room,sceneWall,new T.ShaderMaterial({
    side:T.BackSide,uniforms,transparent:true,depthWrite:false,vertexShader:vertex,
    fragmentShader:`varying vec2 st;varying vec3 dir;
      uniform sampler2D photo,veil;uniform float cold,time,wind,appear;
      void main(){
        float yaw=atan(dir.x,-dir.z);
        float x=1.-abs(fract(.25+yaw/3.76)*2.-1.);
        float y=.412+st.y*.612;
        vec2 uv=vec2(x,y);
        vec3 frost=texture2D(veil,vec2(1.5*x,.97*y)+vec2(0.,wind*.008)).rgb;
        vec3 pic=texture2D(photo,uv+vec2(.003*wind*frost.y,0.),1.65).rgb;
        float glass=step(.18,x)*step(x,.844)*step(.526,y)*step(y,.96);
        float edge=1.-smoothstep(.004,.09,min(min(x-.18,.844-x),min(y-.522,.967-y)));
        float snow=smoothstep(.41,.83,pic.g+frost.x*.26+frost.y*.11);
        vec3 cool=pic*vec3(.56,.67,.83)+vec3(.095,.121,.17);
        cool=mix(cool,mix(vec3(.16,.25,.34),vec3(.86,.94,1.),snow),.76*glass);
        float lace=clamp(edge*(.26+frost.g+frost.r*.28)+frost.g*.19,0.,1.);
        cool=mix(cool,vec3(.87,.96,1.),glass*lace);
        gl_FragColor=vec4(mix(pic,cool,cold),appear);
      }`
  }),0,2.47,0);bg.renderOrder=-10;
  // The west curtain is pinned along its upper edge.
  const veil=new T.PlaneGeometry(1.09,2.18,29,14),pos=veil.attributes.position;
  const drape=mesh(room,veil,new T.MeshBasicMaterial({color:0xd7e6ee,transparent:true,opacity:.55,side:T.DoubleSide}),-1.62,1.22,-3);
  drape.renderOrder=-6;
  const city=group(room,.08,.832,-3.36);
  const slate=paint(0x677e98),snow=paint(0xf0f7ff),wall=paint(0xc8dbe4);
  const gable=paint(0x86949e),gold=matte(0xffcf86);
  for(let j=-2;j<3;j++){
    const x=j*.51,h=.064+ran()*.103;
    const z=-.175+sin(j*6.72)*.13;
    box(city,wall,x,h/2,z,.52,h,.16);
    const roof=new T.Shape([new T.Vector2(-.259,0),new T.Vector2(.259,0),new T.Vector2(0,.115)]);
    mesh(city,new T.ExtrudeGeometry(roof,{depth:.171,bevelEnabled:false}),gable,x,h,z-.08);
    box(city,slate,x+.135,h+.112,z,.046,.132,.043);
    box(city,snow,x+.135,h+.176,z,.053,.015,.05);
    for(const s of [-1,1]){
      for(const [m,dy] of [[slate,0],[snow,.023]]){
        const r=box(city,m,x+s*.133,h+.057+dy,z,.307,.024,.24);
        r.rotation.z=-s*.41;
      }
      for(let k=0;k<2;k++)box(city,k===1&&s===1?gold:slate,x+s*(.11+k*.04),h*.46,z+.081,.028,.069,.009);
    }
  }
  // Exterior sits above the wooden sill. A row of piled snow hides the foundations.
  box(city,slate,0,-.038,.09,2.98,.129,.158);
  for(let j=-14;j<=14;j++)egg(city,snow,j*.102,.026,.119,.151,.023+.013*cos(j*2),.097);
  function twig(base,len,angle,g){
    const tip=base.clone().add(V(len*sin(angle),len*cos(angle),0));
    bar(city,paint(0x444154),base,tip,len*.046,.013*len,6);
    if(g<3)bar(city,paint(0xf0fcff),base.clone().add(V(0,.006,.003)),tip.clone().add(V(0,.011,0)),.012,.004,7);
    if(g>0)for(const e of [-1,1])twig(tip,len*(.53+.23*ran()),angle+e*(.31+ran()*.66),g-1);
  }
  twig(V(-1.05,0,.13),.49,.31,4);twig(V(1.16,0,.135),.41,-.13,4);
  a.batch(city);
  const leaf=paint(0xc57522),leaves=[];
  for(let i=0;i<25;i++)leaves.push(egg(room,leaf,0,0,0,.043,.015,.006));
  const geo=keep(new T.BufferGeometry()),p=[],sizes=[];
  for(let i=0;i<(mobile?400:860);i++){
    p.push((ran()-.5)*4.7,1.98*ran(),ran()*3.96-3.56);sizes.push(ran());
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('radius',new T.Float32BufferAttribute(sizes,1));
  const points=mk(room,new T.Points(geo,keep(new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`uniform float time,wind;attribute float radius;varying float near;
      void main(){vec3 p=position;float speed=.071+radius*.135;
        p.x+=.094*sin(1.67*time+16.*radius)+wind*.08;
        p.y=mod(p.y-speed*time,2.);
        near=smoothstep(.06,.15,p.y);
        vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;
        gl_PointSize=(2.+7.*radius)*clamp(2.5/-q.z,.5,1.58);}`,
    fragmentShader:`uniform float cold;varying float near;void main(){
      float a=1.-smoothstep(.11,.5,length(gl_PointCoord-.5));
      gl_FragColor=vec4(.93,.984,1.,a*.85*cold*near);}`
  }))));
  points.frustumCulled=false;points.renderOrder=3;
  const flakeArt=keep(new T.MeshBasicMaterial({map:media.crystal,color:0x8cdfff,transparent:true,depthWrite:false,side:T.DoubleSide}));
  const crystal=mesh(set,plane,flakeArt);crystal.renderOrder=5;
  const shine=shade(set,-.095,.011,.301,.142,.138,.89,0x6edfff);shine.renderOrder=3;
  const burst=group(set,.082,.039,.378),twinkle=[];
  for(let i=0;i<99;i++){
    const s=mesh(burst,plane,flakeArt);s.renderOrder=5;
    const a=ran()*tau,d=.072+.52*ran();
    twinkle.push([s,d*sin(a),d*cos(a),.3+ran()*.77,ran()]);
  }
  const snowCaps=[];
  for(let i=0;i<33;i++){
    const o=egg(room,a.white,-1.24+ran()*2.65,1.1+ran()*.62,-2.83,ran()*.023+.006);
    snowCaps.push([o,o.position.y]);
  }
  return (t,angle,rise)=>{
    const E=(x,y)=>S(t,x,y);
    const ice=E(.33,8)*(1-E(99,104)),wave=sin((t-73)*29)*E(73,74)*(1-E(76,78));
    room.visible=rise>.09&&t<104.98;
    uniforms.appear.value=S(rise,.1,.94)*(1-E(102,105));
    uniforms.time.value=t;uniforms.cold.value=ice;
    uniforms.wind.value=.8*wave+sin(t*3)*E(2,3)*(1-E(5,7));
    city.visible=ice>.01;
    city.scale.y=.001+.999*ice;
    city.position.y=.826+.013*wave;
    city.scale.x=1.2;
    drape.visible=ice>.02;
    for(let i=0;i<pos.count&&drape.visible;i++){
      const u=i%30/29,v=Math.floor(i/30)/14;
      pos.setX(i,u*1.09-.545+.103*sin(12*u+t*2)*v+.26*v*uniforms.wind.value);
      pos.setZ(i,sin(u*31+v*.69*sin(t*2.4))*.084+.13*v);
    }
    pos.needsUpdate=true;
    for(const [j,l] of leaves.entries()){
      l.visible=t>.7&&t<6.3;
      const k=(j*.67+t*.216)%1;
      l.position.set(-1.49+ran0(j)*2.8+.18*sin(t*2+j),1.79-k*1.61,-2.5+.17*sin(j));l.rotation.z=3*k+j;
    }
    for(const [j,[o,y]] of snowCaps.entries()){
      o.visible=t>74&&t<77;o.position.y=y-pow(max(0,t-74-j%8*.098),2)*.58;
    }
    const fall=E(6.4,11),shrink=E(20,25);
    crystal.visible=(t>6.35&&t<25)||t>100.7;
    const grow=t>100?E(100.7,104.7):E(6.35,7)*(1-shrink);
    crystal.position.set(-.093+.118*sin(t*3.24)*(1-fall),floor(-.093)+.009+.847*(1-fall),.305-.32*(1-fall));
    crystal.scale.setScalar((.078+.048*sin(PI*E(10.8,12.1)))*grow);
    crystal.rotation.set(-1.53*fall,0,fall>.99?.1*t:t*3);
    shine.visible=crystal.visible&&fall>.99;shine.material.opacity=grow*.75;
    burst.visible=t>91.5&&t<97;
    for(const [o,x,z,h,j] of twinkle){
      const m=E(91.5+j,95.6+j);
      o.position.set(x*m+.15*sin(m*4+j*4),m*h,z*m);
      o.scale.setScalar(.031*sin(PI*m));o.rotation.z=t*j;
    }
    n.crystal=crystal;
  };
  function ran0(i){return .5+.5*sin(i*135.71);}
}
