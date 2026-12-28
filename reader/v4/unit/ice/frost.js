function winterIce(a){
  const {T,mk,group,mesh,box,egg,bar,shade,ran,keep,paint,matte,V,plane,canvas,fog,
    PI,tau,clamp,ramp,S,blend,sin,cos,abs,min,max,sqrt,pow,exp,depth,floor,y0,one,mobile,set,prop,n,media}=a;
  const mist=media.rime;
  mist.wrapS=mist.wrapT=T.MirroredRepeatWrapping;
  const snowGeo=new T.PlaneGeometry(3.85,2.24,130,56);
  snowGeo.rotateX(-PI/2);
  const xyz=snowGeo.attributes.position;
  for(let i=0;i<xyz.count;i++){
    const x=xyz.getX(i),z=xyz.getZ(i),inside=abs(z)<.718;
    const y=inside&&abs(x)<.518?floor(x):!one&&inside&&x>.49&&x<1.52?floor(1-x)+.065:-y0;
    xyz.setY(i,y+.005+ran()*.0025);
  }
  const rime=keep(new T.ShaderMaterial({
    uniforms:{paper:{value:mist},extent:{value:0},flow:{value:0}},
    transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`varying vec2 st;void main(){st=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D paper;uniform float extent,flow;varying vec2 st;
      void main(){
        vec3 tex=texture2D(paper,st*.89+.32).rgb;
        float r=length((st-vec2(.14,.165))*vec2(.87,1.24));
        float d=extent-r+.32*(tex.r-.45)+tex.g*.089;
        float foam=smoothstep(-.036,.018,d)*(1.-smoothstep(.016,.16,d));
        float s=smoothstep(-.03,.16,d);
        vec3 col=mix(vec3(.53,.71,.84),vec3(.99,1.,1.),.26+tex.b*.73+tex.g*.31);
        float shine=smoothstep(.86,1.,tex.b)*(.55+.45*sin(flow*5.+st.x*140.));
        gl_FragColor=vec4(col+vec3(.26,.44,.54)*foam+shine,s*(.86+tex.g*.14)+foam*.78);
      }`
  }));
  const snow=mesh(set,snowGeo,rime);snow.renderOrder=1;
  const copper=paint(0xe19441,.32,.45),rim=paint(0xffc36a,.27,.35),band=paint(0xa25724,.4,.49);
  const tub=group(set,.036,.018,.427);
  const lathe=(parent,m,points,x=0,y=0,z=0)=>{
    const o=mesh(parent,new T.LatheGeometry(points.map(q=>new T.Vector2(...q)),56),m,x,y,z);
    m.side=T.DoubleSide;return o;
  };
  lathe(tub,copper,[[0,0],[.081,0],[.093,.009],[.119,.065],[.121,.071],[.117,.073],[.112,.064],[.083,.011],[0,.01]]);
  function ring(p,m,r,b,y){
    const o=mesh(p,new T.TorusGeometry(r,b,7,48),m,0,y,0);o.rotation.x=PI/2;return o;
  }
  ring(tub,rim,.122,.006,.069);ring(tub,band,.092,.004,.009);ring(tub,band,.108,.0024,.04);
  for(const j of [-1,1]){
    const ear=ring(tub,rim,.022,.003,.059);ear.position.x=j*.125;ear.rotation.y=j*.32;
  }
  const base=shade(tub,.015,-.004,.008,.43,.269,.65);base.renderOrder=2;
  const art=group(set),body=group(art);
  const holeAt=V(0,.069,0);
  const outer=new T.Shape();outer.absarc(0,0,.101,0,tau);
  const hole=new T.Path();hole.absarc(0,.069,.012,0,tau,true);outer.holes.push(hole);
  const frost=keep(new T.ShaderMaterial({
    uniforms:{ice:{value:mist},env:{value:null},ready:{value:0},when:{value:0}},
    side:T.DoubleSide,transparent:true,depthWrite:true,
    vertexShader:`varying vec3 norm,pos;
      void main(){pos=(modelMatrix*vec4(position,1.)).xyz;
      norm=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`,
    fragmentShader:`varying vec3 norm,pos;uniform samplerCube env;uniform sampler2D ice;uniform float ready,when;
      void main(){
        vec3 eye=normalize(pos-cameraPosition);vec3 p=texture2D(ice,(pos.xy+pos.yz*.28)*3.14).rgb;
        vec3 N=normalize(norm+.038*(p-.5));vec3 R=reflect(eye,N);
        float f=pow(1.-abs(dot(eye,N)),3.);
        vec3 c=mix(vec3(.29,.68,.81),vec3(.92,1.,1.),f+.155+p.g*.18+p.b*.09);
        vec3 e=textureCube(env,R).rgb;
        vec3 ref=textureCube(env,refract(eye,faceforward(N,eye,N),.768)).rgb;
        vec3 reflection=e*.39+ref*.12;
        float saturation=dot(reflection,vec3(.21,.72,.07));
        c=mix(c,c*.65+mix(vec3(saturation),reflection,.7),ready);
        float caustic=pow(max(0.,dot(R,normalize(vec3(-.38,.85,.3)))),9.);
        c+=.068*pow(.5+.5*cos((pos.x+pos.z*.22)*79.+when),9.)+caustic*.58;
        gl_FragColor=vec4(c,.83+f*.16);
      }`
  }));
  const disk=mesh(body,new T.ExtrudeGeometry(outer,{depth:.018,bevelThickness:.004,bevelSize:.0035,bevelSegments:3,curveSegments:36}),frost);
  disk.position.z=-.009;disk.renderOrder=4;
  const white=matte(0xeaffff),spark=paint(0xbdeaff,.16,.24);
  const lip=ring(body,white,.101,.001,0);lip.rotation.x=0;lip.position.z=.0115;
  const perforation=ring(body,spark,.0126,.0014,0);perforation.rotation.x=0;perforation.position.set(0,.069,.012);
  const drops=[];
  for(let i=0;i<57;i++){
    const theta=ran()*tau,r=.097*sqrt(ran());
    const x=r*cos(theta),y=r*sin(theta);
    if(abs(x)<.014&&y>.053)continue;
    const size=.00055+ran()**3*.0027;
    drops.push([x,y,.013+ran()*.0008,size]);
  }
  const bubbles=mk(body,new T.InstancedMesh(a.sphere,white,drops.length));
  keep(bubbles);const k=new T.Object3D();
  drops.forEach(([x,y,z,r],i)=>{k.position.set(x,y,z);k.scale.setScalar(r);k.updateMatrix();bubbles.setMatrixAt(i,k.matrix);});
  const fissure=[];
  for(let j=0;j<13;j++){
    const a=j*2.384;let r=.099;
    for(let i=0;i<4;i++){
      const b=a+(ran()-.5)*.11;
      fissure.push(cos(a)*r,sin(a)*r,.014,cos(b)*(r-.007),sin(b)*(r-.007),.014);
      r-=.007;
    }
  }
  const cracks=keep(new T.BufferGeometry());cracks.setAttribute('position',new T.Float32BufferAttribute(fissure,3));
  mk(body,new T.LineSegments(cracks,keep(new T.LineBasicMaterial({color:0xdffcff,transparent:true,opacity:.68}))));
  const broken=group(set),splinters=[];
  // Triangulate concentric irregular rings. Adjacent fragments share their cut edges.
  let inner=Array(12).fill(V());
  for(let j=0;j<3;j++){
    const outer=inner.map((v,i)=>{
      const t=tau*(i+.147*j)/12,r=j===2?.101:.032*(j+.62+ran()*.69);
      return V(cos(t)*r,sin(t)*r,0);
    });
    for(let i=0;i<12;i++){
      const b=(i+1)%12;
      const pieces=[[inner[i],outer[i],outer[b]]];
      if(j)pieces.push([inner[i],outer[b],inner[b]]);
      for(const tri of pieces){
        const mid=tri.reduce((v,p)=>v.add(p),V()).multiplyScalar(1/3);
        const shape=new T.Shape(tri.map(p=>new T.Vector2(p.x-mid.x,p.y-mid.y)));
        const g=new T.ExtrudeGeometry(shape,{depth:.007,bevelSegments:1,bevelSize:.0009,bevelThickness:.001});
        g.translate(0,0,-.0035);
        const flake=mesh(broken,g,frost);
        flake.renderOrder=4;
        splinters.push({flake,mid,theta:ran()*tau,r:.118+ran()*.258,h:.055+ran()*.258,spin:ran()*tau,rot:ran()*6-3});
      }
    }
    inner=outer;
  }
  const glow=shade(set,.12,.036,.46,.41,.137,.69,0x8defff);
  glow.material.blending=T.AdditiveBlending;glow.renderOrder=3;
  const sphereMap=keep(new T.WebGLCubeRenderTarget(mobile?64:128,{generateMipmaps:false}));
  const lens=new T.CubeCamera(.008,14,sphereMap);
  let last=-10;
  n.capture=(renderer,stage)=>{
    if(!n.enabled||n.t<37||n.t>93){last=-10;return;}
    if(abs(n.t-last)<(n.t<80?6:2)&&!(last<83&&n.t>=83))return;
    last=n.t;
    const show=art.visible,broke=broken.visible;
    art.visible=broken.visible=false;
    art.getWorldPosition(lens.position);
    lens.position.y=max(lens.position.y,y0+.071);
    lens.update(renderer,stage);
    frost.uniforms.env.value=sphereMap.texture;frost.uniforms.ready.value=1;
    art.visible=show;broken.visible=broke;
  };
  Object.assign(a,{body,art,broken,splinters,holeAt,ring,lathe,rim,copper,band,white,spark,glow});
  return (t,kid)=>{
    const E=(l,r)=>S(t,l,r);
    snow.visible=t>=25.85&&t<101;
    rime.uniforms.extent.value=1.44*E(25.83,32.35)*(1-E(94,101))-.115;
    rime.uniforms.flow.value=t;
    tub.visible=t>31&&t<49;
    const h=.001+.999*E(31,34)*(1-E(47.5,49));
    tub.scale.setScalar(h);
    const take=max(E(43,47),n.lift);
    const fall=E(80.2,83);
    art.visible=t>31&&t<83;
    art.scale.setScalar(t<37?h:1);
    art.position.set(.036+.042*take-.053*take*(1-E(48,51)),.084+.063*take+.096*E(47,51)-.126*fall*fall,.427-.028*take);
    art.rotation.set(-PI*.5*(1-take),.16*sin(t*1.36)*take,.274*fall);
    frost.uniforms.when.value=t;
    glow.visible=t>42&&t<81;glow.material.opacity=.46+.26*sin(t*3.17);
    broken.visible=t>=83&&t<95.3;
    if(broken.visible){
      const fly=E(83,84.4)*.47+E(84.4,87)*.066+E(87,88.5)*.464;
      for(const {flake,mid,theta,r,h,rot,spin} of splinters){
        const x=.078+mid.x+cos(theta)*r*fly,z=.378+sin(theta)*r*fly;
        const base=depth(x,z)+.021;
        const y=blend(.117+mid.y,base,fly)+sin(PI*fly)*h+abs(sin(PI*E(88.5,89.2)*2))*.014;
        flake.position.set(x,y,z);
        flake.rotation.set(-PI/2*fly+rot*sin(fly*PI),spin*sin(fly*PI),rot*fly);
        flake.scale.setScalar(1-E(92,95));
      }
    }
  };
}
