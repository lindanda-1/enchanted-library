// Three-dimensional picture book. Units inside the stage are thousandths of a page.
async function gardenTheatre(T,state,reduced,small,images,pins){
  const {sin,cos,PI,abs,min,max}=Math;
  const clamp=(x,a=0,b=1)=>max(a,min(b,x));
  const smooth=t=>(t=clamp(t),t*t*(3-2*t));
  const mix=(a,b,t)=>a+(b-a)*t;
  const V=(x,y,z=0)=>new T.Vector3(x,y,z);
  const root=new T.Group(),assets=new Set();
  function group(p,x=0,y=0,z=0){
    const g=new T.Group();p.add(g);g.position.set(x,y,z);return g;
  }
  const art=group(root,0,.024,0);
  const maps={};
  await Promise.all(Object.entries(images).map(async([name,data])=>{
    const im=new Image();im.src='data:image/webp;base64,'+data;
    await im.decode();
    const m=maps[name]=new T.Texture(im);assets.add(m);
    m.needsUpdate=true;
  }));
  const unit=new T.PlaneGeometry(1,1);
  const shared={botany:{value:0},faint:{value:0},limits:{value:new T.Vector2()},land:{value:0},presence:{value:1}};
  const shaders={};
  const mesh=(p,geo,mat,x,y,z)=>{
    assets.add(geo);assets.add(mat);
    const m=new T.Mesh(geo,mat);p.add(m);m.position.set(x,y,z);return m;
  };
  // Cutouts keep their own depth, so a hand, a wing and a flower can overlap.
  // Storybook's per-pixel wet front expands to both sides of the child's path.
  function paint(name,kind=0){
    const key=name+kind;
    if(shaders[key])return shaders[key];
    return shaders[key]=new T.ShaderMaterial({
      uniforms:{...shared,picture:{value:maps[name]},rough:{value:maps.wash},fibre:{value:maps.paper}},
      vertexShader:`varying vec2 coord;varying float depth;
        void main(){coord=uv;vec4 view=modelViewMatrix*vec4(position,1.);depth=-view.z;gl_Position=projectionMatrix*view;}`,
      fragmentShader:`varying vec2 coord;varying float depth;
        uniform sampler2D picture,rough,fibre;
        uniform float faint,land,presence,botany;
        uniform vec2 limits;
        void main(){
          float soft=smoothstep(1.23,1.84,depth)*botany;
          vec4 c=texture2D(picture,coord,soft*1.48);
          c.rgb=mix(c.rgb,vec3(.99,.934,.76),.37*soft);
          vec3 paper=texture2D(fibre,coord).rgb;
          float grain=fract(sin(dot(floor(coord*vec2(1348.,755.)),vec2(23.14,13.12)))*465.17);
          #if KIND==1 || KIND==2
            vec3 m=texture2D(rough,coord).rgb;
            float x=coord.x+(m.r-coord.x)*.44+(m.b-.5)*.046;
            float dist=max(limits.x-x,x-limits.y);
            float wet=1.-smoothstep(-.028,.011,dist);
            float stain=smoothstep(.0,.15,land)*(.1+.9*wet);
            #if KIND==1
              float edge=smoothstep(.35,.6,c.a);
              c.a=edge;
              float a=smoothstep(-.04,.035,land*1.22-(.7*coord.y+.3*abs(x-.46)*1.8)-.08*(1.-m.b));
              paper*=1.-(.35*m.g+.02)*(1.-smoothstep(0.,.055,dist))*a;
              stain*=a;
            #endif
            c.rgb=mix(paper,c.rgb,stain);
            c.rgb*=1.-.08*wet*(1.-wet)*4.;

          #endif
          if(c.a<.38)discard;
          #if KIND==3
            if(presence<=grain)discard;
          #endif
          c.rgb+=.044*(grain-.5);
          float memory=dot(c.rgb,vec3(.26,.62,.12));
          gl_FragColor=vec4(mix(c.rgb,mix(vec3(.38,.225,.17),vec3(1.,.96,.82),memory)*.78+.22*paper,faint),1.);
        }`,
      defines:{KIND:kind},side:T.DoubleSide
    });
  }
  function plane(p,name,w,h,x,y,z,kind=0){
    const m=mesh(p,unit,paint(name,kind),x,y,z);m.scale.set(w,h,1);return m;
  }
  const sprites={};
  function piece(p,name,x,y,z,scale=1){
    const [u,v,l,t,w,h]=pins[name],im=maps.pieces.image;
    if(!sprites[name]){
      const geo=sprites[name]=unit.clone();
      const attr=geo.attributes.uv;
      for(let i=0;i<4;i++)attr.setXY(i,(u+attr.getX(i)*2*w)/im.width,1-(v+(1-attr.getY(i))*2*h)/im.height);
    }
    const pin=group(p,x,y,z);pin.scale.setScalar(scale);
    const pic=mesh(pin,sprites[name],paint('pieces'),l+w/2,-t-h/2,0);
    pic.scale.set(w,h,1);
    return pin;
  }
  function solid(p,geo,color,x,y,z){
    return mesh(p,geo,new T.MeshBasicMaterial({color}),x,y,z);
  }
  const board=group(art,0,0,-369);
  plane(board,'summer',1930,992,0,494,0,1);
  // Fold out the garden from a curved, layered sheet.
  const bed=new T.CircleGeometry(1,96);
  for(const [depth,c] of [[-17,0x75422b],[-14,0xf6dba1],[-8,0xaa7042],[-6,0xfff8d8]]){
    const m=solid(art,bed,c,0,depth,28);m.scale.set(993,577,1);m.rotation.x=-PI/2;
  }
  const lawn=mesh(art,bed,paint('path',2),0,0,28);lawn.scale.set(966,550,1);lawn.rotation.x=-PI/2;
  const shadowMat=new T.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.166,.114,.075,.38*(1.-smoothstep(.09,.5,length(v-.5))));}'});
  function shade(p,x,z,w,h){
    const m=mesh(p,unit,shadowMat,x,3,z);m.scale.set(w,h,1);m.rotation.x=-PI/2;return m;
  }
  shade(art,20,6,2230,1300).position.y=-22;
  const wallFlowers=plane(art,'border',1700,266,0,128,-252);
  const stems=[],shrubs=[];
  for(const [x,z,s] of [[-630,145,1.07],[-668,-20,1.19],[658,-125,1.11],[-410,412,.76],[446,403,.68],[710,130,.72],[-302,-220,.7],[290,-247,.84]]){
    const bush=piece(art,'foliage',x,0,z,s);
    shrubs.push({bush,s,x});
  }
  for(let i=0;i<17;i++){
    const x=i<10?-795+41*i:i<14?-546+(i-10)*70:525+(i-14)*92;
    const z=i<10?38+63*cos(3*i):i<14?365:290-i%3*56;
    const s=(i<10?1.22:.65)+.42*cos(i*1.5),b=group(art,x,0,z);
    piece(b,'stem',0,0,0);const top=piece(b,'petals'+(i%3),2,194,1,.8);
    stems.push({x,b,top,s});
  }
  const millet=piece(art,'millet',480,0,90,1.38),tail=piece(art,'tail',722,0,103,1.24);
  const tub=piece(art,'tub',-79,0,358,1.12);
  const barrelShadow=shade(art,-67,359,223,117);
  function puppet(grand){
    const base=group(art),hips=group(base,0,grand?111:86,0);
    const left=piece(hips,grand?'trouser':'step',grand?-26:-17,0,-3);
    const right=piece(hips,grand?'trouser':'step',grand?26:17,0,-6);
    const spine=group(hips);
    const back=piece(spine,grand?'guide':'reach',grand?41:24,grand?106:78,-4);
    piece(spine,grand?'coat':'blouse',0,0,0);
    const fore=piece(spine,grand?'guide':'reach',grand?-43:-25,grand?105:77,3);
    const head=piece(spine,grand?'elder':'child',grand?12:0,grand?125:89,7);
    const plaits=grand?[]:[piece(head,'braid',-72,80,-2),piece(head,'braid',68,80,-3)];
    const shadow=shade(base,10,0,grand?255:181,111);
    return {base,hips,spine,head,left,right,back,fore,plaits,shadow};
  }
  const girl=puppet(false),father=puppet(true);
  const dip=piece(girl.back,'dip',2,-69,13,1.07);
  for(const actor of [girl,father]){
    actor.hips.traverse(o=>{if(o.isMesh)o.material=paint('pieces',3);});
  }
  const laid=piece(art,'dip',-118,110,371,.96);
  const dragon=group(art),wings=[];
  for(let i=0;i<4;i++){
    const wing=piece(dragon,'glass',18,1,i<2?-1:1,1.26);
    wing.scale.x*=i%2?-1:1;wings.push(wing);
  }
  piece(dragon,'dragon',0,0,0);
  const butterflies=[0,1,2].map(i=>{
    const group0=group(art);
    const pair=[-1,1].map(s=>piece(group0,'wing',0,0,s,1-i*.16));
    const bug=solid(group0,new T.SphereGeometry(1,8,6),0x432527,0,0,0);
    bug.scale.set(17,4,4);
    return {group0,pair};
  });
  // One instanced spray. When released each drop has its own ballistic arc.
  const drops=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial(),68);
  assets.add(drops);assets.add(drops.geometry);assets.add(drops.material);
  drops.frustumCulled=false;art.add(drops);
  for(let j=0;j<68;j++)drops.setColorAt(j,new T.Color([0xfffbd4,0x8ae1ea,0xe3ffff,0x53b9ce][j%4]));
  const tmp=new T.Object3D();
  function rain(t,x,z,direction){
    drops.visible=t>=0&&t<1.62;if(!drops.visible)return;
    for(let j=0;j<68;j++){
      const dt=t-.002*j;
      const a=300+300*(.5+.5*sin(j*39));
      const b=610+580*(.5+.5*cos(j*33.8));
      const y=287+dt*(b-1040*dt);
      const s=dt<0||y<4?0:3.3+3.1*cos(7.8*j);
      tmp.position.set(x+direction*(163+dt*a),y,z+22+dt*118*sin(81*j));
      tmp.scale.set(s,1.4*s,s);tmp.rotation.z=-Math.atan2(direction*a,b-2080*dt);
      tmp.updateMatrix();drops.setMatrixAt(j,tmp.matrix);
    }
    drops.instanceMatrix.needsUpdate=true;
  }
  // A real tapered brush follows arc-length samples of the opening drawing.
  const brush=group(art);brush.rotation.z=-.62;brush.rotation.x=.35;
  const rod=(y,len,r1,r2,col)=>solid(brush,new T.CylinderGeometry(r2,r1,len,16),col,0,y+len/2,0);
  rod(0,46,1,18,0x713916);rod(46,18,18,13,0xc27b43);rod(64,54,15,13,0xeab755);
  rod(118,251,13,8,0x1e6660);rod(360,10,10,10,0xfdd575);
  for(const i of [69,75,105,110])rod(i,3,15.6,15.6,0x814327);
  const trace=[];
  const paths=[
    [[-402,21],[-413,176],[-393,296],[-448,325],[-391,334],[-331,409],[-237,405],[-195,354],[-155,341],[-202,319],[-196,258],[-236,223],[-227,107],[-229,9]],
    [[48,10],[32,83],[63,181],[12,240],[26,312],[93,352],[179,321],[183,258],[150,193],[172,91],[129,12]],
    [[-896,266],[-637,310],[-143,263],[-130,338],[116,339],[132,274],[539,292],[899,263]]
  ];
  for(const [i,pts] of paths.entries()){
    const z=[-94,108,-360][i];
    const curve=new T.CatmullRomCurve3(pts.map(([x,y])=>V(x,y,z)));
    const ink=new T.Line(new T.BufferGeometry().setFromPoints(curve.getSpacedPoints(128)),new T.LineBasicMaterial({color:0x956335}));
    assets.add(ink.geometry);assets.add(ink.material);art.add(ink);trace.push({curve,ink});
  }
  function sketch(p){
    brush.visible=p>=0&&p<3;
    trace.forEach(({ink,curve},i)=>{
      const q=clamp(p-i);
      ink.visible=q>0&&q<1;ink.geometry.setDrawRange(0,Math.round(q*129));
      if(ink.visible){brush.position.copy(curve.getPointAt(q));brush.rotation.z=-.52+.11*sin(p*13);}
    });
  }
  let drawing=-1;
  const walk={active:false,x:80,z:94,tx:80,tz:94,look:1,lo:-357,hi:375,step:0,
    action:'',since:0,flight:0,caught:0,fill:0,memory:false,drop:-9,now:0,wet:0,visited:new Set()};
  let last=null,gesture,wasFilm=false,live=false;
  const toss=(u)=>smooth(u/.33)*(1-smooth((u-.41)/.47));
  const flight=[[-555,601],[326,519],[-86,651],[550,373]];
  function target(t){
    const n=walk.flight%4, a=flight[(n+3)%4],b=flight[n];
    const k=reduced||walk.flight===0?1:smooth((t-walk.caught)/.91);
    return [mix(a[0],b[0],k)+sin(t*2)*41,mix(a[1],b[1],k)+sin(t*3)*22+sin(k*PI)*162];
  }
  function update(t,rise,take){
    const dt=clamp(t-(last??t),0,.115);last=t;
    root.visible=rise>.002;
    art.scale.set(.001*min(1,2*rise),.001*max(.001,rise),.001*min(1,2*rise));
    board.rotation.x=-1.3*(1-rise);
    const {line:i,progress:q,film}=take;
    walk.now=t;walk.film=film;
    let x=90,z=90,face=1,blossom=1,grain=0,lift=0,arm=0,hop=0,step=0,chase=0,water=-2;
    let lo=-1100,hi=1100,faint=0;
    let [dx,dy]=target(t);
    if(film||!live&&!walk.active){
      wasFilm=film;
      const p=film?(i<0?q*4:4+i*4.5+q*4.5):-1;
      const draw=reduced?4:(p-.25)/1.12;
      sketch(draw);
      drawing=draw;
      shared.land.value=smooth((draw-1.8)*.94);
      const a=smooth((p-4)/2.66),b=smooth((p-8.55)/3.06),c=smooth((p-13.06)/1.36),d=smooth((p-17.52)/3.3);
      x+=-576*a+767*b-470*c+253*d;z=90+135*c;
      const stride=sin(a*PI)+sin(b*PI)+sin(c*PI)+sin(d*PI);
      step=stride*sin(p*16);hop=abs(step)*20;
      face=i===0||i===2&&q<.27?-1:1;
      arm=.72*sin(a*PI/2)*(1-b)+.93*b*(1-c);
      blossom=a;grain=b*(1-c);
      lo=-358-744*a;hi=371+694*b;
      chase=0;water=p-14.82;lift=toss((water+.33)*.83);arm+=c*(1-d)*.64;
      dx=-500+a*763;dy=423+80*sin(t*2);
      if(!film){shared.land.value=0;drawing=-1;sketch(-1);}
    }else{
      sketch(-1);shared.land.value=drawing=4;
      if(walk.active){
        if(wasFilm){wasFilm=false;walk.lo=-365;walk.hi=377;}
        const X=walk.tx-walk.x,Z=walk.tz-walk.z,D=Math.hypot(X,Z);
        const stride=min(1,(reduced?D:dt*690)/max(.0001,D));
        walk.x+=X*stride;walk.z+=Z*stride;
        walk.step+=stride*D/47;
        x=walk.x;z=walk.z;
        if(abs(X)>5)walk.look=Math.sign(X);
        const act=walk.action;
        face=D>10?walk.look:act==='grain'||act==='pail'?1:act==='butterfly'?-1:act==='dragon'?Math.sign(dx-x)||1:walk.look;
        const walking=min(1,D/65);
        step=sin(walk.step)*walking;hop=abs(step)*19;
        walk.lo=min(walk.lo,x-373);walk.hi=max(walk.hi,x+362);
        if(!reduced&&D<3&&walk.arrive){const done=walk.arrive;walk.arrive=null;done();}
        const elapsed=t-walk.since;
        grain=act==='grain'?1:0;
        water=t-walk.drop;
        lift=walk.fill||toss(water+.32);if(reduced&&water===0){water=.4;lift=.87;}
        arm=act==='dragon'?1.2:act==='pail'?.62:act==='butterfly'?.95:grain*.87;
        lo=walk.lo;hi=walk.hi;
        blossom=clamp((-lo-234)/301);
        chase=act==='dragon'?1:0;
        if(walk.memory){
          faint=reduced?1:smooth(elapsed/2.5);
          lo=-1100;hi=1100;
          arm=0;step=0;hop=0;grain=0;
        }
      }else{
        const a=state.flight/100,b=state.grain/100,c=state.rain/100,d=state.buds/100;
        let u=[a,b,c,d];
        if(gesture){
          const p=reduced?1:smooth((t-gesture.t)/.9);
          u[gesture.i]=mix(gesture.a,gesture.b,p);
          if(p===1)gesture=null;
        }
        if(i===0){x=-94+u[0]*394;chase=u[0];dx=x+207;dy=410+60*sin(t*3);arm=1.25;}
        if(i===1){x=241;grain=u[1];arm=1.2;}
        if(i===2){x=-143;z=208;arm=.62;lift=u[2];water=gesture?(t-gesture.t-.23):u[2]*.62;}
        if(i===3){blossom=u[3];x=-105;face=-1;arm=.85;}
      }
    }
    const end=1-smooth((faint-.13)/.75);shared.presence.value=end;
    shared.faint.value=faint;
    shared.limits.value.set(.5+lo/1840,.5+hi/1840);
    if(!film&&walk.active&&walk.action==='grain'){
      hi=max(hi,475+435*(reduced?1:smooth((t-walk.since)/.92)));walk.hi=hi;
      shared.limits.value.y=.5+hi/1840;
    }
    const show=reduced&&film?1:smooth((drawing-1.41)/.8);
    const reveal=X=>show*(.34+.66*smooth((min(X-lo,hi-X)+140)/222));
    wallFlowers.scale.y=266*show;
    wallFlowers.position.y=126*show;
    wallFlowers.scale.x=1680*show;
    for(const {bush,s,x:X} of shrubs){
      bush.scale.setScalar(s*reveal(X));bush.rotation.z=.025*sin(t*2+X);
    }
    stems.forEach(({b,top,x:X,s},j)=>{
      const grow=reveal(X);
      b.scale.setScalar(s*grow);
      const bloom=smooth((blossom-j%4*.115)*1.66);
      top.scale.setScalar(.32+.55*bloom);
      top.rotation.z=sin(t+j)*.18+.63*bloom;
      b.rotation.z=.17*sin(j*14.2)+.048*sin(t*2+j);
    });
    millet.scale.setScalar(reveal(510)*1.65);tail.scale.setScalar(reveal(670)*1.53);
    millet.rotation.z=-.07+.27*grain+.032*sin(t*1.6);
    tail.rotation.z=-.14+.066*cos(t*1.66);
    const atWater=(film&&i===2)||(walk.active&&!film&&walk.action==='pail')||(!walk.active&&i===2);
    tub.scale.setScalar(1.13*show);barrelShadow.visible=show>.7;
    laid.visible=show>.7&&!atWater;dip.visible=atWater;
    const grand=father, bend=.12+grain*.18+sin(t*1.61)*.028;
    const elderX=-310+grain*139-85*(atWater?1:0);
    grand.base.position.set(live&&!reduced?mix(grand.base.position.x,elderX,1-Math.exp(-dt*5)):elderX,0,-96);
    const sg=smooth((drawing-.55)*2.6);
    grand.base.scale.setScalar(sg*1.17);
    grand.base.visible=sg>.001&&end>.001;
    grand.spine.rotation.z=-bend;grand.head.rotation.z=bend*.53-.03;
    grand.fore.rotation.z=.22+grain*.95+.06*sin(t*2.3);
    grand.back.rotation.z=.42+grain*1.38+.1*sin(t*3);
    grand.right.rotation.z=.12;grand.left.rotation.z=-.1;
    const sc=smooth((drawing-1.55)*2.5)*1.14;
    girl.base.visible=sc>.001&&end>.001;
    girl.base.scale.set(sc*face,sc,sc);
    girl.base.position.set(x,0,z);
    girl.hips.position.y=87+hop+sin(t*3.3)*2.5-9*lift;
    girl.shadow.scale.x=(184-hop*2);
    girl.left.rotation.z=-.11+step*.67;girl.right.rotation.z=.12-step*.67;
    girl.spine.rotation.z=-.061*abs(step)+.11*lift-.09*grain;
    girl.fore.rotation.z=step*.5-.23+(atWater?-.7*lift:arm*.52);
    girl.back.rotation.z=atWater?.48+lift*1.86:.35-step*.5+arm*1.31;
    dip.rotation.z=-girl.back.rotation.z-.12+lift*.61;
    girl.head.rotation.z=.03+.066*sin(t*3)+chase*.19+.16*lift-.19*grain;
    girl.plaits.forEach((a,k)=>a.rotation.z=(k?1:-1)*(.53+abs(step)*.45+.11*sin(t*4+k)));
    rain(water,x,z,1);
    dragon.visible=show>.8&&end>.4&&(walk.active||chase>.12||film&&i===3);
    dragon.position.set(dx,dy,228);dragon.scale.set(dx>x?-1.02:1.02,1.02,1);
    dragon.rotation.z=.08+.075*sin(3*t);
    wings.forEach((v,j)=>v.rotation.x=(j<2?PI:0)+.54+.57*sin(t*35));
    butterflies.forEach(({group0,pair},j)=>{
      group0.position.set(-677+85*j+sin(t*1.8+j)*61,255+j*39+blossom*(219+57*sin(t*2.26+j)),189+sin(t+j)*65);
      group0.rotation.z=.46*cos(t*1.8+j);group0.scale.setScalar(show*end*(.38+.61*blossom));
      pair.forEach((g,k)=>g.rotation.x=(k?-1:1)*(.84+.63*sin(t*15+j)));
    });
    walk.actor=x;walk.faint=faint;
  }
  // Match the page perspective at entry. Keep enough room for both feet and the raised brush.
  let framing=null;
  function frame(camera,pivot,shot,portrait,take,now,opening){
    if(opening<1)return;
    const {film,line:i,progress:u}=take;
    const full=walk.active||film;
    const x=full?.5:shot.x,y=full?(portrait?.417:.423):shot.y-(portrait?.092:.176);
    const close=portrait&&full,grain=walk.action==='grain'&&!film;
    const tour=walk.memory?1:grain?1.69:walk.action==='pail'?1.63:walk.action==='butterfly'?1.52:1.03;
    const zoom=film?[1.32,1.23,1.29,1.05][i]||1:full?(close?tour:1):portrait?1.01:.91;
    const pan=film?[-.268,.126,-.04,0][i]||0:close&&!walk.memory?
      (grain?.422:walk.action==='pail'?-.081:walk.action==='butterfly'?-.414:0):walk.active?walk.actor*.000074:0;
    const aim=V(pan,film?.34:close&&tour>1.1?.35:.39,0);
    const angle=.275+(film?(.5-u)*.085:.025),yaw=film?.13*sin((i+1+u)*PI):.035*sin(walk.now*.42);
    const want=[x,y,zoom,aim.x,aim.y,angle,yaw];
    if(!framing)framing=[shot.x,shot.y,1,0,0,.35,0];
    const step=reduced?1:1-Math.exp(-clamp(now-(walk.camStamp||now-16),0,170)/243);
    walk.camStamp=now;
    framing=want.map((v,j)=>mix(framing[j],v,step));
    const [cx,cy,k,ax,ay,tilt,turn]=framing;
    const target=V(ax,ay,0).add(pivot);
    camera.position.copy(target).addScaledVector(V(sin(turn)*cos(tilt),sin(tilt),cos(turn)*cos(tilt)),4.35/k);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8]=1-2*cx;
    camera.projectionMatrix.elements[9]=2*cy-1;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();camera.updateMatrixWorld();
  }
  const eyes=gardenEyes({T,walk,reduced,small,assets,maps,mesh,plane,paint,solid,group,puppet,piece,shade,V,mix,smooth,clamp,unit,sin,cos,PI,min,max,abs});
  function dispose(){eyes.dispose();for(const a of assets)a.dispose();assets.clear();}
  return {root,walk,eyes,update,frame,dispose,art,dragon,target,
    ready(){live=true;},cancel(){gesture=null;},
    toggle(i,a,b,t){gesture={i,a:a/100,b:b/100,t};}};
}
