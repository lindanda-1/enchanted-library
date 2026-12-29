// Summer in the open book. Coordinates are page widths, +z towards the reader.
// All artwork stands on a lower hinge. A small edge, contact wash and shadow
// keep the fine outlines legible against the print. The path never cuts away.
async function summerBook(T,old,opt,images,tracks){
  const {min,max,cos,sin,PI}=Math, mix=(a,b,u)=>a+(b-a)*u;
  const C=x=>max(0,min(1,x)),S=(t,a,b)=>{const u=C((t-a)/(b-a));return u*u*(3-2*u);};
  const V=(...a)=>new T.Vector3(...a),tex={},keep=new Set(),own=o=>(keep.add(o),o);
  await Promise.all(Object.entries(images).map(async([id,url])=>{
    const i=new Image();i.src=url;await i.decode();
    const m=tex[id]=own(new T.Texture(i));m.colorSpace=T.SRGBColorSpace;m.needsUpdate=true;
  }));
  const {root,update,dispose}=old,base=root.children[0];
  const n=old.summer={enabled:true,t:0,animate:false,tracks,weed:0,twist:0,sow:0,clock:0,orbit:0,spots:{}};
  const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();p.add(g);g.position.set(x,y,z);return g;};
  const set=group(root),world=group(set),field=group(world),summer=group(world),hut=group(set);
  const stock=own(new T.PlaneGeometry()),cards=[],shades=[];
  let seed=317;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  function plane(p,m,x,y,z,w,h,geo=stock){
    const obj=new T.Mesh(geo,own(new T.MeshBasicMaterial({...m,transparent:true,side:T.DoubleSide,alphaTest:.035})));
    obj.position.set(x,y,z);obj.scale.set(w,h,1);p.add(obj);return obj;
  }
  function ink(w,h,draw){
    const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
    const m=own(new T.CanvasTexture(c));m.colorSpace=T.SRGBColorSpace;return m;
  }
  const wash=ink(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'white');g.addColorStop(.47,'#ffffff98');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  function flat(p,map,x,y,z,w,h,color=0xffffff,opacity=1){
    const o=plane(p,{map,color,opacity,depthWrite:false},x,y,z,w,h);o.rotation.x=-PI/2;return o;
  }
  function shadow(p,x,z,w,h,strength=.55){
    const o=flat(p,wash,x,.002,z,w,h,0x453127,strength);shades.push(o);return o;
  }
  const rects={
    girl:[[40,74,322,413],[463,9,198,490],[813,11,301,487],[1197,7,281,492],[83,514,224,505],[386,596,340,397],[773,579,339,418],[1211,512,266,508]],
    folk:[[46,62,451,435],[533,11,450,498],[1099,3,401,532],[71,508,348,507],[618,525,202,500],[942,587,549,395]],
    village:[[16,1,734,496],[768,7,762,493],[0,588,767,352],[778,506,758,490]]
  };
  const frames=new Map();
  function frame(id,k){
    const key=id+k;
    if(!frames.has(key)){
      const [x,y,w,h]=rects[id]?.[k]||(id==='walk'?[384*(k%4),512*(k>>2)+10,384,486]:[512*(k%3),512*(k/3|0),512,512]);
      const bones=(id==='girl'&&k===5)||(id==='folk'&&k===2);
      const geo=own(new T.PlaneGeometry(w/h,1,bones?64:1,bones?80:1).translate(0,.5,0)),uv=geo.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,(x+1+(w-2)*uv.getX(i))/1536,1-(y+1+(h-2)*(1-uv.getY(i)))/1024);
      frames.set(key,geo);
    }
    return frames.get(key);
  }
  function card(p,id,k,x,z,h,side=1){
    const g=group(p,x,0,z),pivot=group(g);
    const print=plane(pivot,{map:tex[id],alphaTest:.19},0,0,0,1,1,frame(id,k));
    const edge=plane(pivot,{map:tex[id],color:0xa38361,alphaTest:.41},.001,0,-.003,1,1,print.geometry);
    if(id==='plants'){
      for(const o of [print,edge]){
        o.material.alphaTest=.855;
        o.material.onBeforeCompile=shader=>{
          shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',
            'if(diffuseColor.a<.855)discard;diffuseColor.a=smoothstep(.855,.98,diffuseColor.a);');
        };
      }
    }
    const mark=shadow(g,.01,.005,.84*h,.21*h);
    const o={g,pivot,print,edge,mark,h,pose(id,k,r=1){
      print.geometry=edge.geometry=frame(id,k);
      print.material.map=edge.material.map=tex[id];
      pivot.scale.set(h*r*side,h*r,1);
    }};
    o.pose(id,k);cards.push(o);return o;
  }
  const flap=new FlapSpring({size:.54}).reset(0);flap.set(1);
  const sprung=Array.from({length:181},()=>flap.step(1/120));
  function fold(o,u){
    o.g.visible=u>0;
    o.pivot.rotation.x=-(1-sprung[Math.round(C(u)*180)])*1.56;
    o.mark.material.opacity=.53*u;
  }
  const girl=card(set,'girl',1,-.27,-.09,.295);
  const bridge=group(set,-.164,.036,-.062);
  function rod(p,x,h,r1,r2,col){
    const geo=own(new T.CylinderGeometry(r2,r1,h,8));
    const o=new T.Mesh(geo,own(new T.MeshStandardMaterial({color:col,roughness:.78})));
    p.add(o);o.position.x=x;o.rotation.z=-PI/2;return o;
  }
  const sunlight=new T.DirectionalLight(0xfff4d8,2.1);sunlight.position.set(-1,3,2);
  bridge.add(new T.AmbientLight(0xfff4e3,1.04),sunlight);sunlight.target=bridge;
  rod(bridge,0,.03,.002,.012,0x463837);rod(bridge,.055,.08,.012,.035,0xffdfad);
  rod(bridge,.428,.67,.035,.035,0xe4a135);rod(bridge,.789,.054,.036,.036,0x789490);rod(bridge,.845,.06,.035,.035,0xe7a081);
  const smear=shadow(set,.28,-.06,1.22,.118);
  const canopy=card(set,'village',3,.51,-.412,.392);
  const dapple=flat(set,tex.shade,.01,.025,0,2.5,1.44,0xffffff,.25);
  // Thin linen in front of the window, behind the book. The hem lags the wind.
  const gauze=ink(256,512,c=>{
    for(let j=0;j<256;j++){
      c.fillStyle='rgba(255,248,218,'+(.44+.19*sin(j*.125)+.11*cos(j*.095))*(1-S(j,229,255))+')';
      c.fillRect(j,0,1,512);
    }
    c.fillStyle='#fff5cf77';
    for(const y of [486,490,506])c.fillRect(0,y,229,2);
  });
  const curtain=plane(set,{map:gauze,depthWrite:false},0,0,0,1,1,own(new T.PlaneGeometry(1,1,2,24)));
  dapple.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\nvec2 edge=abs(vMapUv-.5)*2.;diffuseColor.a*=1.-smoothstep(.68,1.,max(edge.x,edge.y));');
  };
  const day=plane(set,{map:tex.mist,depthWrite:false},0,0,0,1,1);
  const night=plane(set,{map:tex.night,depthWrite:false},0,0,0,1,1);
  day.renderOrder=-18;night.renderOrder=-16;
  const earth=flat(world,tex.earth,0,-.001,0,2.42,1.68);
  earth.material.depthWrite=true;earth.renderOrder=-8;
  // Feather the edge of the field into a larger, paler repeat of the wash.
  const meadow=flat(world,tex.earth,0,-.01,0,7.26,5.04);
  meadow.renderOrder=-10;
  meadow.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      'vec2 q=abs(vMapUv-.5)*2.; diffuseColor*=texture2D(map,abs(mod(vMapUv*3.,2.)-1.)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.69,.27),.66); diffuseColor.a*=1.-smoothstep(.32,.81,length(q));');
  };
  earth.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\nvec2 q=abs(vMapUv-.5)*2.;diffuseColor.a*=1.-smoothstep(.71,1.,max(q.x,q.y));');
  };
  const tree=card(summer,'village',0,.60,-.134,.86);
  const house=card(summer,'village',1,-.004,-.439,.475);
  const village=card(summer,'village',2,-.63,-.64,.38);
  const steam=Array.from({length:8},()=>plane(world,{map:wash,depthWrite:false},0,0,0,.1,.13));
  const gleam=plane(hut,{map:wash,color:0xffaf40,blending:T.AdditiveBlending,depthWrite:false},.41,.224,-.18,.51,.52);
  const farmer=card(field,'folk',0,-.47,.098,.337);
  const woman=card(hut,'folk',2,-.171,-.03,.443);
  const wheel=card(hut,'folk',5,.203,-.007,.285);
  const boy=card(summer,'folk',3,.046,.141,.291);
  const friend=card(summer,'folk',4,.54,.15,.255);
  const pile=card(world,'folk',5,-.101,-.218,.143);
  // Pin the paper puppet at the shoulder. Each joint carries its children.
  // Weights fade at the seam of the sleeve so that there is no gap in the ink.
  function limb(id,k,chain){
    const [,,w,h]=rects[id][k],pos=frame(id,k).attributes.position,weights=[];
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i)*h+w/2,y=h*(1-pos.getY(i));
      const bone=chain.map(([a,b,weight])=>[a,b,weight(x,y)]);
      if(bone.some(([,,value])=>value>0))weights.push([i,x,y,bone]);
    }
    return angles=>{
      for(const [i,x,y,bones] of weights){
        let u=x,v=y;
        for(let j=bones.length-1;j>=0;j--){
          const [a,b,w]=bones[j],r=w*angles[j],dx=u-a,dy=v-b;
          u=a+dx*cos(r)-dy*sin(r);v=b+dy*cos(r)+dx*sin(r);
        }
        pos.setXY(i,(u-w/2)/h,1-v/h);
      }
      pos.needsUpdate=true;
    };
  }
  const reach=limb('girl',5,[
    [204,200,(x,y)=>S(y,199,280)*S(x,177,209)],
    [241,273,(x,y)=>S(x,222,264)*S(y,250,304)],
    [291,337,(x,y)=>S(x,277,302)*S(y,300,337)]
  ]);
  const rolling=limb('folk',2,[
    [260,276,(x,y)=>S(x,204,268)*(1-S(y,219,285))*S(y,119,154)],
    [289,196,(x,y)=>S(x,251,296)*(1-S(y,190,243))*S(y,123,159)]
  ]);
  const grasses=[];
  for(let j=0;j<6;j++){
    const row=group(field,0,0,-.41+j*.169);
    const count=opt.small?6:9;
    for(let i=0;i<count;i++){
      const x=-1.1+i*.86/count;
      if(j>=2&&x>-.73)continue;
      const o=card(row,'plants',0,x,0,.11+rnd()*.054);
      o.g.position.y=-.019;grasses.push(o);
    }
  }
  const weeds=[0,1,0,1,0].map((k,i)=>{
    const o=card(field,'plants',k,-.362+(i-2)*.122,.337+.016*cos(i*3),k?.138:.181);
    return o;
  });
  const garden=group(summer,.306,0,.34);
  const pit=flat(garden,wash,0,.005,0,.34,.146,0x613611);
  const seedling=card(garden,'plants',2,0,0,.132);
  const vine=card(garden,'plants',3,-.03,.037,.34);
  const runners=[-1,1].map(side=>card(garden,'plants',3,side*.14,.086,.204,side));
  const buds=[-1,1].map(side=>card(garden,'plants',4,side*.123,.089,.064));
  const flower=card(garden,'plants',4,-.068,.055,.096);
  const melon=card(garden,'plants',5,.038,.108,.141);
  const seedArt=plane(garden,{map:wash,color:0xffeb9b},0,.029,.01,.046,.025);
  const bead=ink(192,192,c=>{
    c.beginPath();c.arc(96,96,91,0,2*PI);c.clip();
    c.translate(96,96);c.scale(-1,-1);c.drawImage(tex.mist.image,-165,-96,330,192);
    const g=c.createRadialGradient(0,0,28,0,0,92);
    g.addColorStop(0,'#ffee9920');g.addColorStop(.73,'#365c5977');g.addColorStop(1,'#fffedebb');
    c.fillStyle=g;c.fillRect(-96,-96,192,192);
    c.shadowColor='#fff4ad';c.shadowBlur=17;c.fillStyle='#fffbcd';
    for(const [x,y,r] of [[2,2,24],[43,57,10],[58,41,5]]){c.beginPath();c.arc(x,y,r,0,2*PI);c.fill();}
  });
  const drop=plane(set,{map:bead,depthWrite:false},0,0,0,.026,.037);
  const sun=plane(set,{map:wash,color:0xffbc59,blending:T.AdditiveBlending,depthWrite:false},0,0,0,.6,.6);
  const grains=Array.from({length:32},()=>[rnd()*1.88-.94,rnd()*.55,rnd()-.5,rnd()]);
  const motes=own(new T.BufferGeometry());
  motes.setAttribute('position',new T.Float32BufferAttribute(grains.flatMap(v=>v.slice(0,3)),3));
  const dust=new T.Points(motes,own(new T.PointsMaterial({map:wash,color:0xffef94,size:.016,transparent:true,depthWrite:false,blending:T.AdditiveBlending})));
  set.add(dust);
  const artist=summerActions({T,ink,group,plane,flat,wash,field,hut,world,garden,own,n,C,S,V,rod});
  const keyframes=[
    // t, target, vertical span, elevation
    [0,0,0,0,1,0],[8,-.18,.116,-.09,.759,.253],[12,-.19,.157,-.07,.564,.172],
    [17,.096,.205,-.05,.679,.158],[21,.007,.182,-.04,.98,.184],
    [26,-.307,.158,.176,.70,.24],[30,-.36,.132,.222,.657,.288],
    [35,-.36,.132,.222,.657,.288],[39,-.231,.215,.047,.837,.181],
    [43,.004,.224,-.32,.679,.113],[46,.004,.196,.028,.772,.131],
    [52,.004,.196,.028,.772,.131],[56,.004,.236,.035,1.02,.188],
    [60,.184,.147,.145,.753,.088],[66,.237,.149,.145,.741,.089],
    [70,.34,.289,.041,.91,.236],[74,.291,.147,.272,.687,.284],
    [77,.291,.147,.272,.687,.284],[84,.308,.196,.28,.918,.266],
    [89,.308,.196,.28,.918,.266],[95,0,.224,.032,1.272,.409]
  ];
  function sample(t){
    let i=keyframes.findLastIndex(v=>v[0]<=t),a=keyframes[i],b=keyframes[i+1];
    if(!b)return a.slice(1);
    const u=S(t,a[0],b[0]);
    return a.slice(1).map((v,j)=>mix(v,b[j+1],u));
  }

  old.update=(clock,rise,take)=>{
    if(!n.enabled){set.visible=false;base.visible=true;update(clock,rise,take);return;}
    n.tick?.(rise);
    root.visible=true;set.visible=true;base.visible=false;
    root.position.set(opt.one?0:-.5,opt.y+.02,0);root.rotation.set(0,0,0);
  };
  old.frame=(eye,pivot,shot,portrait,take,now,opening,leaving)=>{
    const t=n.t,E=(a,b)=>S(t,a,b),span=(a,b,c,d)=>E(a,b)*(1-E(c,d));
    const wind=opt.reduced?0:n.clock,ratio=innerWidth/innerHeight;
    const ref=eye.position.length()*2*Math.tan(PI*eye.fov/360),sweep=E(0,8)*(leaving?opening:1);
    const fit=1+max(0,1/ratio-1)*(.91-.225*span(5,9,16,20));
    keyframes[0]=[0,-root.position.x,-root.position.y,0,ref/fit,Math.atan2(eye.position.y,eye.position.z)];
    let [x,y,z,size,pitch]=sample(t);
    if(leaving){
      [x,y,z,size,pitch]=[x,y,z,size,pitch].map((v,i)=>mix(keyframes[0][i+1],v,opening));
    }
    const u=C((t-77)/16);
    const loop=opt.reduced?0:2*PI*u*u*(3-2*u);
    // The orbit stays anchored to the mulberry. Never unwind a full turn on close.
    const yaw=(leaving?Math.atan2(sin(loop+n.orbit),cos(loop+n.orbit))*opening:loop+n.orbit);
    y+=.055*E(16,21)*(leaving?opening:1);
    eye.fov=mix(eye.fov,34,sweep);
    const distance=size*fit/(2*Math.tan(PI*eye.fov/360));
    const target=V(x,y,z).add(root.position);
    eye.position.copy(target).add(V(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(distance));
    eye.lookAt(target);
    const shift=mix(eye.projectionMatrix.elements[9],.056,sweep);
    eye.updateProjectionMatrix();eye.projectionMatrix.elements[9]=shift;
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();eye.updateMatrixWorld();
    const foldOut=E(16,21)*(leaving?opening:1),inside=span(41.4,45,54,58);
    set.position.y=.064*foldOut;
    // A distant painted cyclorama follows the azimuth behind the real paper layers.
    for(const o of [day,night]){
      const k=distance+2.9,H=2*k*Math.tan(eye.fov*PI/360)*max(1.12,ratio/(o===day?1.91:1.74));
      o.position.copy(eye.position).sub(root.position).sub(set.position).add(V(0,0,-k).applyQuaternion(eye.quaternion));
      o.quaternion.copy(eye.quaternion);o.scale.set(H*(o===day?2:1.778),H,1);
    }
    curtain.visible=t>0&&t<19;
    if(curtain.visible){
      const d=distance+1.16,h=2*d*Math.tan(eye.fov*PI/360);
      curtain.position.copy(eye.position).sub(root.position).sub(set.position).add(V(-ratio*.57*h,.199*h,-d).applyQuaternion(eye.quaternion));
      curtain.quaternion.copy(eye.quaternion);curtain.scale.set(.184*h*ratio,.762*h,1);
      curtain.material.opacity=sweep*(1-E(12,19));
      const pos=curtain.geometry.attributes.position;
      for(let j=0;j<pos.count;j++){
        const v=.5-pos.getY(j);
        pos.setX(j,j%3*.5-.5+.25*v*v*(.8+sin(wind*.91-v*2)+.25*cos(wind*1.8+v*4)));
      }
      pos.needsUpdate=true;
    }
    day.material.opacity=foldOut;day.visible=foldOut>0;
    const twilight=span(36,42,54,58);
    day.material.color.set(0xffffff).lerp(new T.Color(0xffac5c),span(35,39,39,42)).lerp(new T.Color(0x434e77),twilight);
    night.material.opacity=inside*foldOut;night.visible=inside>0;
    const outside=1-inside;
    world.visible=foldOut>0&&outside>.016;
    world.scale.setScalar(.001+.999*foldOut);
    earth.material.opacity=foldOut*outside;earth.material.color.copy(day.material.color);
    meadow.material.color.copy(day.material.color);meadow.material.opacity=earth.material.opacity;
    hut.visible=inside>.05;hut.scale.setScalar(max(.001,inside));
    gleam.material.opacity=.45+.05*sin(wind*9)+.035*sin(wind*17);
    fold(tree,E(17,21)*foldOut);fold(house,E(16,20)*foldOut);
    fold(village,E(13,20)*foldOut);fold(pile,E(16,22)*foldOut);
    for(const [i,o] of steam.entries()){
      const k=(wind*.16+i/8)%1;
      o.visible=world.visible;o.position.set(-.033+.055*sin(5*k),.392+.34*k,-.455);
      o.scale.setScalar(.06+.17*k);o.material.opacity=.35*(1-k);
    }
    tree.pivot.rotation.x+=windSway(wind,.6,.2,{amp:.75});
    const front=span(2,7,15,20);
    canopy.g.visible=front>0;canopy.g.position.set(.67-(portrait?.43:.22)*front,.19,-.412);
    canopy.pivot.scale.setScalar(.395*front);canopy.pivot.rotation.z=.018*sin(wind*1.3);
    dapple.visible=t<41||t>56;dapple.material.opacity=.23*E(0,4);dapple.position.x=.052*sin(.7*wind);
    dapple.rotation.z=.063*sin(wind*.43);
    bridge.visible=smear.visible=t<20;
    bridge.position.y=.036-.155*E(17,20);
    smear.material.opacity=.49*(1-E(17,20));
    const step=E(12,17.8),toward=E(18.4,25);
    let gx=-.257+.652*step-.527*toward+.252*E(58,69);
    let gz=-.035+.242*toward+.095*span(70,74,79,84);
    gx+=.149*span(39,43,55,59);
    const visit=span(41,45,53,58);gx=mix(gx,.382,visit);gz=mix(gz,.124,visit);
    gx-=(portrait?.074:0)*span(12,16,17,21);
    let gy=-.302*(1-E(4,8))+.071*span(12,13.9,16.8,18.15);
    let pose=t<9?0:t<11?1:t<12?0:t<18?2:t<23?4:t<27?1:t<34?0:t<61?4:t<72?1:t<77?(n.sow>=4?6:5):t<81?6:7;

    const walking=(t>=12&&t<18)||(t>=21&&t<25);
    if(walking){
      const phase=Math.abs(t<18?step*6:toward*5);
      girl.pose('walk',Math.floor(phase*8)%8);
      gy+=.012*Math.abs(sin(phase*2*PI));
    }else girl.pose('girl',pose,[.825,1,1,1,1,.796,.82,1][pose]);
    if(pose===5){
      const dig=sin(PI*C((n.clock-(n.workAt??-1))/.8));
      reach([-.074+.065*dig,-.202+.19*dig,-.086+dig*.13]);
    }
    if(inside)rolling([.047*sin(wind*3.2+13*n.twist),.068*sin(4*wind+20*n.twist)]);
    gx+=.093*span(70,73,79,82);
    girl.g.position.set(gx,gy,gz);
    girl.pivot.scale.x*=t>=21&&t<58?-1:1;
    girl.pivot.rotation.z=.015*sin(wind*2.43)+.038*span(9,10,11,12);
    girl.mark.position.y=.003-min(0,gy);girl.mark.material.opacity=.57*E(5,8);
    girl.g.visible=t>4;girl.pivot.rotation.x=-(1-E(4,7))*.28;
    const planting=E(69,74);
    boy.g.visible=friend.g.visible=t>=55&&inside<.9;
    boy.g.position.set(.19-.286*E(61,65)-.041*planting,.012*Math.abs(sin(t*5))*span(61,62,65,68),.136-.24*span(61,62,65,69)+.128*planting);
    friend.g.position.set(.46+.087*planting,0,.199);
    boy.pivot.rotation.z=.042*sin(3*wind)-.17*span(71,73,74,76);
    friend.pivot.rotation.z=-.033*sin(wind*2.4);
    farmer.pose('folk',t>=27&&t<33?1:0,t>=27&&t<33?1.06:1);
    farmer.g.position.x=-.547;farmer.pivot.rotation.z=.061*sin(wind*2)*(.95-.92*span(27,28,32,33));
    woman.pivot.rotation.z=.018*sin(wind*3);
    for(const [i,o] of grasses.entries())o.pivot.rotation.x=windSway(wind,i,.6,{amp:3});
    for(const [i,o] of weeds.entries()){
      const gone=n.weed&(1<<i);
      o.g.visible=!gone;o.g.position.y=-.022;o.pivot.rotation.x=.045*sin(wind*2+i);
      o.pivot.scale.setScalar(o.h*(1+.23*E(30,35)));
    }
    pit.material.opacity=n.sow?(.8-.48*(n.sow>=3)):.09;
    seedArt.visible=n.sow===2;
    const fall=C((n.clock-n.workAt)/.62);
    seedArt.position.set(-.014*(1-fall),.012+.049*(1-fall*fall),.01);
    for(const [i,o] of runners.entries()){
      const growth=E(80+i,87+i);
      o.g.visible=growth>0;o.g.position.x=(i?1:-1)*(.03+.12*growth);
      o.pivot.scale.y=o.h*growth;o.pivot.scale.x=(i?1:-1)*o.h*growth;
      o.g.position.y=-.014;o.pivot.rotation.x=-.96;
      const b=buds[i];b.g.visible=t>84+i;b.pivot.scale.setScalar(b.h*E(84+i,88+i));
      b.g.position.y=.025;b.pivot.rotation.z=.47*(i?1:-1)+sin(wind*2)*.12;
    }
    for(const [o,a,b] of [[seedling,77,80],[vine,79,86],[flower,83,87],[melon,86,91]]){
      const growth=E(a,b);o.g.visible=growth>0;
      o.pivot.scale.setScalar(o.h*growth);
      o.pivot.rotation.x=.054*sin(wind*1.9);
    }
    vine.pivot.rotation.x=-.68;vine.g.position.y=-.041;
    flower.g.position.y=.019;melon.g.position.z=.147;
    const dew=span(34,36,40,42);
    drop.visible=dew>0||t>24&&t<27;drop.position.set(-.37+.214*E(36,40),.132+.29*E(36,40),.315);
    drop.material.opacity=t<27?1:dew*(1-E(38,40));
    drop.scale.setScalar(.029+.184*dew*E(35,39));
    if(t<27){drop.position.set(-.61,.264-.247*((t*1.2)%1),.122);drop.scale.set(.012,.02,1);}
    sun.visible=dew>0;sun.position.set(-.144,.611-.38*E(37,41),-.5);
    sun.material.opacity=dew*.95;
    for(const [i,[u,v,w,s]] of grains.entries()){
      motes.attributes.position.setXYZ(i,u+.042*sin(wind+s*34),v+.026*sin(wind*1.66+s*9),w);
    }
    motes.attributes.position.needsUpdate=true;
    dust.material.opacity=(.49+.21*sin(wind))*E(3,12);
    for(const o of cards){
      o.g.rotation.y=yaw;
      const lit=o===woman||o===wheel?0:twilight;
      o.print.material.color.set(0xffffff).lerp(new T.Color(0x695c63),lit*.89);
      // During the orbit look past intervening foreground pieces.
      const near=(o.g.position.x-x)*sin(yaw)+(o.g.position.z-z)*cos(yaw);
      const fading=[tree,house,farmer,village,boy,friend].includes(o)?span(77,81,89,93)*S(near,.083,.31):0;
      if(o===friend||o===boy)o.mark.material.opacity=.54*(1-fading);
      const out=o===woman||o===wheel?inside:o===girl||o===canopy?1:outside*foldOut;
      o.print.material.opacity=o.edge.material.opacity=(1-fading)*(leaving?opening:1)*out;
      if(o.print.material.map===tex.plants)o.pivot.visible=out>.86;
    }
    artist(t,yaw,inside,wind);
    const weedTime=n.clock-(n.pulled?.at??-10);
    if(weedTime<.64){
      const o=weeds[n.pulled.index],u=weedTime/.64;
      o.g.visible=true;o.g.position.y=-.024+.228*u;o.pivot.rotation.z=-u*.82;
      o.pivot.scale.setScalar(o.h*(1-u*u));
    }
    for(const [i,o] of weeds.entries())if(!(n.weed&(1<<i)))o.pivot.rotation.z=0;
    root.updateMatrixWorld(true);
    function spot(id,o,h=0,dx=0){
      const q=o.localToWorld(V(dx,h,0)).project(eye);
      n.spots[id]=[(q.x+1)*innerWidth/2,(1-q.y)*innerHeight/2];
    }
    weeds.forEach((o,i)=>spot('p'+i,o.g,.088));
    spot('tree',tree.g,.49);spot('girl',girl.g,.207);spot('rice',farmer.g,.126);
    spot('flax',pile.g,.094);spot('garden',garden,.082);
    spot('thread',artist.yarn);spot('farmer',farmer.g,.263);
    n.present?.();
  };
  old.dispose=()=>{keep.forEach(o=>o.dispose());dispose();};
  return old;
}
