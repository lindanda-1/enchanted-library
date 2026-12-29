// Layered courtyard. A flap folds up under each rigid clay set piece. Merge
// static solids within a hinge into a single vertex-colour batch on mobile.
function winterCourt(a){
  const {T,mk,group,mesh,box,egg,bar,shade,ran,keep,paint,matte,V,plane,canvas,fog,
    PI,tau,clamp,ramp,S,blend,sin,cos,abs,min,max,sqrt,pow,exp,depth,floor,y0,one,mobile,set,prop,yard,n,media}=a;
  const wood=paint(0x7c3524),pine=paint(0x155047),tile=paint(0x354563),plum=paint(0x5c3036);
  const snow=paint(0xe7f7ff),wax=paint(0xed4222),gold=paint(0xffc360),stone=paint(0x7a879d);
  const panel=paint(0xf6d293),coal=paint(0x262032),green=paint(0x238482);
  const folds=[],lamps=[],branches=[];
  const baked=keep(new T.MeshStandardMaterial({vertexColors:true,roughness:.81,side:T.DoubleSide}));
  function batch(p){
    const vs=[],idx=[],c=[],ns=[];
    p.updateWorldMatrix(true,true);
    const inv=p.matrixWorld.clone().invert(),list=[];
    p.traverse(o=>{
      if(!o.isMesh||o.material.transparent||o.material.map||o.material.isShaderMaterial)return;
      const geo=o.geometry,pos=geo.attributes.position,normal=geo.attributes.normal;
      const matrix=inv.clone().multiply(o.matrixWorld),dir=new T.Matrix3().getNormalMatrix(matrix);
      const base=vs.length/3,v=V();
      const color=o.material.color;
      for(let i=0;i<pos.count;i++){
        v.fromBufferAttribute(pos,i).applyMatrix4(matrix);vs.push(v.x,v.y,v.z);
        v.fromBufferAttribute(normal,i).applyMatrix3(dir).normalize();ns.push(v.x,v.y,v.z);
        const ao=.94+.058*v.y;
        c.push(color.r*ao,color.g*ao,color.b*ao);
      }
      for(let i=0;i<(geo.index?.count??pos.count);i++)idx.push(base+(geo.index?geo.index.getX(i):i));
      list.push(o);
    });
    for(const o of list)o.removeFromParent();
    if(!idx.length)return;
    const g=new T.BufferGeometry();
    for(const [name,data] of [['position',vs],['normal',ns],['color',c]])g.setAttribute(name,new T.Float32BufferAttribute(data,3));
    g.setIndex(idx);mesh(p,g,baked);
  }
  function flap(x,z,t,span=.31){
    const p=group(yard,x,depth(x,z)+.017,z);
    const sh=shade(yard,x+.012,p.position.y+.002,z+.03,span,span*.49,.49,0x435370);
    sh.renderOrder=2;
    folds.push({p,t,sh,spring:new FlapSpring({size:.53}),last:-100});
    return p;
  }
  const house=flap(.005,-.358,28.1,1.36);
  box(house,stone,0,.025,0,.84,.048,.32);
  box(house,snow,0,.042,.02,.86,.018,.33);
  box(house,wood,0,.181,-.012,.74,.276,.227);
  for(const s of [-1,1]){
    // Amber silk, recessed lattice, double red doors and ring pulls.
    box(house,plum,.079*s,.175,.111,.152,.253,.035);
    box(house,wood,.077*s,.172,.129,.131,.211,.026);
    box(house,panel,.248*s,.191,.116,.162,.192,.023);
    box(house,wood,.246*s,.183,.103,.193,.219,.02);
    for(let j=-2;j<=2;j++){
      box(house,wood,.248*s+j*.032,.192,.132,.007,.199,.014);
      box(house,wood,.248*s,.195+j*.044,.131,.178,.008,.015);
    }
    for(let j=0;j<3;j++){
      box(house,gold,.118*s,.222-j*.052,.144,.019,.005,.008);
      for(let q=0;q<3;q++)egg(house,gold,(.04+.036*q)*s,.244-.025*j,.145,.0046);
    }
    const knob=mesh(house,new T.TorusGeometry(.014,.0034,6,18),gold,.038*s,.151,.157);
    egg(house,gold,.038*s,.167,.152,.009);
    for(const x of [.163,.349]){
      bar(house,wood,V(s*x,.04,.15),V(s*x,.347,.15),.018);
      bar(house,stone,V(s*x,.032,.15),V(s*x,.077,.15),.021);
    }
    const x=s*.374;
    bar(house,gold,V(x,.334,.19),V(x,.22,.19),.0026);
    egg(house,wax,x,.256,.19,.045,.047,.042);
    for(const yy of [.212,.299])egg(house,gold,x,yy,.19,.023,.009,.02);
    for(let j=0;j<5;j++)box(house,wax,x+j*.003-.006,.191,.19,.002,.043,.003);
    const light=mesh(house,plane,new T.MeshBasicMaterial({color:0xff8624,map:fog,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),x,.257,.235);
    light.scale.set(.184,.19,1);lamps.push(light);
  }
  box(house,tile,0,.316,0,.87,.034,.368);
  box(house,wood,0,.318,.177,.844,.046,.021);
  box(house,green,0,.311,.198,.176,.046,.013);
  for(const s of [-1,1])for(let j=-16;j<=16;j++){
    const x=j*.027,y=.333+.058*pow(j/16,4);
    const v=V(x,.485,.001*s),w=V(x,y+.038,.124*s),u=V(x,y,.227*s);
    bar(house,tile,v,w,.017);bar(house,tile,w,u,.017);
    const h=V(0,.016,0);
    bar(house,snow,v.add(h),w.add(h),.0166);bar(house,snow,w,u.add(h),.0163);
    egg(house,tile,x,y,.227*s,.014,.014,.011);
  }
  bar(house,tile,V(-.454,.486,0),V(.454,.486,0),.027);
  bar(house,snow,V(-.454,.508,0),V(.454,.508,0),.022);
  for(const j of [-1,1])egg(house,tile,j*.457,.497,0,.021,.033,.025);
  batch(house);
  for(let i=0;i<6;i++){
    const p=flap(.05+sin(i*.84)*.021,-.123+i*.071,30.2+i*.32,.194);
    box(p,stone,0,.005,0,.142,.016,.058);
    box(p,snow,.006,.014,-.019,.134,.007,.018);
    p.rotation.y=.12*sin(i*2);batch(p);
  }
  for(let j=0;j<15;j++){
    const s=j%2?1:-1,x=s*(.446+ran()*.35),z=-.595+ran()*.74;
    const h=.236+ran()*.295;
    const p=flap(x,z,26.24+j*.29,.38);
    bar(p,wood,V(),V(0,h*.89,0),h*.055,h*.028);
    for(let i=0;i<4;i++){
      const r=h*(.27-i*.04),y=h*(.29+i*.166);
      bar(p,pine,V(0,y,0),V(0,y+h*.26,0),r,.004,11);
      bar(p,snow,V(0,y+h*.048,0),V(0,y+h*.302,0),.91*r,.003,11);
      for(let u=0;u<5;u++){
        const b=u*tau/5+i;
        egg(p,snow,.64*r*cos(b),y+h*.052,.64*r*sin(b),r*.264,.026,r*.33);
      }
    }
    batch(p);
  }
  for(const side of [-1,1]){
    const p=flap(.342*side,.022,29.51+side*.54,.42);
    const woodPath=[V(0,0,0),V(.04*side,.16,0),V(.018*side,.277,0),V(.116*side,.45,-.036),V(.208*side,.52,-.03)];
    for(let i=0;i<4;i++)bar(p,plum,woodPath[i],woodPath[i+1],.022-i*.005,.017-i*.005);
    for(let j=0;j<9;j++){
      const i=j%3+1,b=woodPath[i],c=V(b.x+(j%2?1:-1)*(.06+ran()*.13),b.y+.077+ran()*.082,b.z+.08*ran());
      const end=c.clone().add(V(.075*side*(j%2?1:-1),ran()*.061,0));
      bar(p,plum,b,c,.0061,.0031);bar(p,plum,c,end,.004,.001);
      bar(p,snow,c.clone().add(V(0,.005,0)),end.clone().add(V(0,.003,0)),.006,.003);
      for(let k=0;k<4;k++){
        const z=(k-1.8)*.012;egg(p,wax,end.x+sin(k*2)*.013,end.y+cos(k*2)*.014,z+end.z,.012,.012,.008);
      }
    }
    batch(p);branches.push(p);
  }
  // A real six-sided pencil, from the sill of the page down to the desk.
  const bridge=group(prop),tip=V(-.329,.056,.155),tail=V(-1.295,-y0+.06,.375);
  const along=f=>tip.clone().lerp(tail,f);
  bar(bridge,coal,tip,along(.043),.003,.013);
  bar(bridge,panel,along(.042),along(.14),.013,.055,6);
  bar(bridge,gold,along(.14),along(.91),.055,.055,6);
  bar(bridge,green,along(.91),along(.97),.056,.056,24);
  bar(bridge,wax,along(.97),tail,.055,.055,20);
  batch(bridge);
  const deskShadow=shade(prop,-.831,-y0+.005,.3,1.27,.245,.79);
  deskShadow.rotation.order='YXZ';deskShadow.rotation.y=.187;
  const rubber=group(prop,one?.885:1.67,-y0,-.05);
  rubber.rotation.y=-.47;
  box(rubber,paint(0xede1bf),0,.072,0,.46,.144,.254);
  box(rubber,paint(0x46809a),-.066,.074,0,.28,.15,.26);
  shade(rubber,.045,.004,0,.78,.48);
  const cap=group(rubber,0,.148,0);
  for(let j=0;j<12;j++)egg(cap,snow,(ran()-.5)*.36,.01,(ran()-.5)*.18,.086,.062,.063);
  batch(cap);
  const cup=group(prop,-.935,-y0,-.559);
  a.lathe(cup,paint(0x4f939b,.32),[[0,0],[.148,.001],[.184,.077],[.209,.573],[.211,.603],[.19,.603],[.175,.1],[0,.078]]);
  a.ring(cup,panel,.202,.014,.599);
  for(const y of [.092,.143,.51])a.ring(cup,gold,.186+y*.04,.004,y);
  mesh(cup,new T.TorusGeometry(.121,.032,10,29),green,-.207,.31,0);
  shade(cup,0,.01,0,.82,.53);
  const line=matte(0xffedab);
  for(let i=0;i<12;i++)egg(cup,line,.195*cos(i*PI/6),.319,.195*sin(i*PI/6),.013,.014,.013);
  batch(cup);
  Object.assign(a,{bridge,along,batch,house,cap});
  return t=>{
    const E=(l,r)=>S(t,l,r);
    prop.visible=t>.002&&t<104.8;
    prop.scale.y=.001+.999*E(0,3)*(1-E(102,104.8));
    yard.visible=t>26&&t<98;
    cap.scale.y=.001+.999*E(32,36)*(1-E(93,97));
    for(const v of folds){
      const {p,sh,spring}=v;
      const value=E(v.t,v.t+.9)*(1-E(92+(32-v.t)*.47,93.5+(32-v.t)*.47));
      const dt=t-v.last;v.last=t;
      if(dt<0||dt>.19||a.n.reduced)spring.reset(value);
      else if(dt>0){spring.set(value);spring.step(dt);}
      const f=clamp(spring.p,0,1.06);
      p.visible=sh.visible=f>.005;
      p.rotation.x=-1.42*(1-f);
      p.scale.setScalar(max(.001,f));sh.material.opacity=.42*f;
    }
    for(const [i,l] of lamps.entries())l.material.opacity=.74+.074*sin(5*t+i);
    for(const [j,b] of branches.entries())b.rotation.z=.018*sin(t*1.78+j)+.085*sin(18*t)*E(73,75)*(1-E(76,78));
  };
}
