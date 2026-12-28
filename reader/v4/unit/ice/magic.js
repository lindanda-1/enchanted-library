// Silk, bronze vessel and the three resonances, in the same coordinates as the paper.
function winterMagic(a,hand){
  const {T,mk,group,mesh,egg,bar,ran,keep,paint,matte,V,plane,canvas,
    PI,tau,clamp,S,blend,sin,cos,abs,min,max,exp,set,n,art,body,ring,lathe,batch}=a;
  const brass=paint(0xecaf58,.27,.53),bronze=paint(0x48857a,.43,.34),dark=paint(0x205659);
  const bell=group(set,.299,.227,.375);
  lathe(bell,bronze,[[0,.069],[.047,.069],[.056,.057],[.065,-.036],[.084,-.087],[.079,-.089],[.058,-.038],[.049,.049],[0,.062]]);
  for(const [y,r] of [[.068,.047],[.048,.057],[.007,.061],[-.032,.065],[-.081,.082],[-.089,.085]])ring(bell,brass,r,.0025,y);
  lathe(bell,dark,[[.001,.065],[.022,.067],[.012,.087],[.012,.139],[.017,.147],[0,.15]]);
  for(let i=0;i<4;i++)ring(bell,brass,.0125,.0018,.084+.017*i);
  const dots=group(bell);
  for(let i=0;i<20;i++){
    const x=cos(i*PI/10),z=sin(i*PI/10);
    for(let j=0;j<2;j++)egg(dots,brass,x*(.059+.004*j),.028-.04*j,z*(.059+.004*j),.0048);
    bar(dots,brass,V(x*.078,-.074,z*.078),V(x*.065,-.034,z*.065),.0015);
  }
  batch(dots);
  const pole=group(set,.086,.012,.318);
  bar(pole,dark,V(.142,0,0),V(.142,.435,0),.008);
  bar(pole,brass,V(.142,.435,0),V(-.039,.435,0),.007);
  egg(pole,brass,.142,.442,0,.013);egg(pole,brass,-.039,.435,0,.012);
  lathe(pole,bronze,[[0,.004],[.058,.004],[.054,.019],[.023,.037],[.008,.061]],.142);
  pole.rotation.y=.02;
  const spool=group(set),silks=[];
  const colors=[0xe63724,0xffb220,0x2474db];
  // Update swept ribbons in place, including the part running through the actual hole.
  for(const color of colors){
    const count=54,g=keep(new T.BufferGeometry());
    const pos=new T.BufferAttribute(new Float32Array((count+1)*6),3),idx=[];
    for(let j=0;j<count;j++){let i=2*j;idx.push(i,i+1,i+2,i+1,i+3,i+2);}
    g.setAttribute('position',pos);g.setIndex(idx);
    const m=matte(color);m.side=T.DoubleSide;
    const o=mesh(spool,g,m);o.frustumCulled=false;o.renderOrder=6;
    silks.push({pos,count});
  }
  const label=mesh(set,plane,new T.MeshBasicMaterial({transparent:true,depthWrite:false,
    map:canvas(384,184,c=>{
      c.textAlign='center';c.font='bold 135px serif';c.strokeStyle='white';c.lineWidth=10;
      c.strokeText('彩丝',192,140);c.fillStyle='#c53125';c.fillText('彩丝',192,140);
    })}));
  label.renderOrder=7;
  const jewel=egg(spool,brass,0,0,0,.009);
  const wand=group(set),wood=paint(0xab4b1d);
  bar(wand,wood,V(),V(0,1,0),.0065,.0048);
  egg(wand,brass,0,1,0,.012,.059,.012);
  const shard=mesh(set,new T.OctahedronGeometry(.031),a.splinters[0].flake.material);
  shard.renderOrder=5;
  const ripples=Array.from({length:6},(_,i)=>{
    const m=new T.MeshBasicMaterial({transparent:true,opacity:.6,depthWrite:false,
      color:i%2?0x147ced:0x67ebff,side:T.DoubleSide});
    const p=mesh(set,new T.RingGeometry(.936,1,96),m);
    p.renderOrder=8;
    return p;
  });
  const sparkles=group(set),dust=[];
  for(let i=0;i<40;i++){
    const p=mesh(sparkles,new T.OctahedronGeometry(.005),i%2?a.white:a.spark);
    dust.push([p,ran()*tau,.107+ran()*.19,ran()]);
  }
  const cursor=V();
  n.beatView=eye=>{
    const screen=p=>{p.project(eye);return {x:(1+p.x)*innerWidth/2,y:(1-p.y)*innerHeight/2};};
    n.hole=screen(body.localToWorld(a.holeAt.clone()));
    n.ice=screen(body.localToWorld(V()));
    n.end=screen(set.localToWorld(cursor.clone()));
    n.star=screen(n.crystal.getWorldPosition(V()));
    n.pan=clamp(n.ice.x/innerWidth*2-1,-1,1);
    n.range=eye.position.distanceTo(art.getWorldPosition(V()));
    n.pin?.();
  };
  return t=>{
    const E=(l,r)=>S(t,l,r),h=E(56.59,57.87)*(1-E(60.9,61.94));
    bell.visible=h>0;bell.rotation.set(-.21,n.spin+.84*t,.07);
    bell.scale.setScalar(h*n.zoom);
    const sh=E(60.99,62);
    sparkles.visible=sh>0&&t<62.1;
    if(sparkles.visible)for(const [o,angle,d,v] of dust){
      o.position.set(.299+cos(angle)*d*sh,.227+sin(angle)*d*sh,.37+.072*v*sh);
      o.scale.setScalar(sin(PI*sh));
    }
    const last=n.events.at(-1),age=last?n.fx-last.when:99;
    const swing=last?last.power*exp(-age*4.7):0;
    art.rotation.y+=.18*E(56,58)*(1-E(79,80))*sin(2*t)+.12*sin(age*37)*swing;
    art.rotation.x+=.138*cos(age*50)*swing;
    label.visible=t>50&&t<53;
    const fade=E(50,50.84)*(1-E(51.6,53));
    label.position.set(-.27+.169*E(50,53),.025+.287*E(50,52),.391);
    label.rotation.x=-1.466*(1-E(50,51.6));label.scale.set(.169*fade,.084*fade,1);
    pole.visible=t>55&&t<93;pole.scale.y=max(.001,E(55,57)*(1-E(90,93)));
    // Keep the upright out of the exhibit until the illustration vanishes.
    pole.position.z=.237+.085*E(61,63);
    spool.visible=t>50.65&&t<82;
    if(spool.visible){
      const v=E(50.65,53.96),u=max(n.thread,E(54,55.46)),tied=E(55,56.9),snap=E(80,81.82);
      const target=set.worldToLocal(body.localToWorld(a.holeAt.clone()));
      const start=V(-.15,.115,.399).lerp(V(.084,.445,pole.position.z),tied);
      const tip=V(-.069,.16,.435).lerp(target,u);
      if(n.drag)tip.set(n.drag.x,n.drag.y,.422);
      tip.lerp(V(.081,.445,pole.position.z),tied);
      cursor.copy(tip);jewel.position.copy(tip);
      for(const [j,{pos,count}] of silks.entries()){
        for(let i=0;i<=count;i++){
          const f=i/count,b=f*v,swirl=b*11+j*tau/3+t*3.6;
          const cur=start.clone().lerp(tip,b);
          cur.y+=sin(b*PI)*.056*(1-tied);
          cur.x+=sin(PI*b*2)*.036*(1-u);
          cur.z+=.033*sin(b*PI)*(1-tied);
          const bend=target.clone();bend.z+=.051*cos(PI*b);
          bend.y+=.12*Math.pow(abs(2*b-1),1.24);
          bend.z=blend(bend.z,pole.position.z,abs(2*b-1)**2);
          cur.lerp(bend,tied);
          cur.lerp(start,snap);
          const r=(.014-.012*tied)*sin(PI*b);
          const x=cur.x+r*sin(swirl),y=cur.y+r*cos(swirl),z=cur.z+.003*sin(swirl);
          const w=.0029-.0013*tied;
          pos.setXYZ(i*2,x-w,y-w,z);pos.setXYZ(i*2+1,x+w,y+w,z);
        }
        pos.needsUpdate=true;
      }
    }
    const palm=set.worldToLocal(hand.getWorldPosition(V()));
    shard.visible=t>90.35&&t<93;
    shard.position.copy(palm);shard.rotation.y=t*3;
    shard.scale.setScalar(E(90.35,91)*(1-E(92,93)));
    wand.visible=t>62&&t<80.31;
    if(wand.visible){
      const aim=art.position.clone().add(V(-.067,.05-.066*swing,.081-.068*swing));
      const dir=aim.sub(palm);
      wand.position.copy(palm);wand.scale.y=dir.length()*E(62,62.8)*(1-E(79.85,80.31));
      wand.quaternion.setFromUnitVectors(V(0,1),dir.normalize());
    }
    for(const [j,o] of ripples.entries()){
      const event=n.events[Math.floor(j/2)];
      const p=event?(n.fx-event.when)*.55-(j%2)*.046:-1;
      const wave=t>65.02&&t<77;
      o.visible=(p>0&&p<1)||wave;
      if(!o.visible)continue;
      const flight=E(69.45,75.95),phase=(t-65)*.335+j*.093;
      const q=wave?phase%1:p;
      const r=wave?.077+q*.88:.09+p*(.36+event.power*.68);
      o.position.set(.078,.244+.65*flight,.391-flight*3.35-(wave?.051*j:0));
      o.rotation.x=-1.22+1.184*flight;
      o.scale.setScalar(r);
      o.material.opacity=(1-q)*(wave?.68*(1-E(76,77)):.89);
    }
  };
}
