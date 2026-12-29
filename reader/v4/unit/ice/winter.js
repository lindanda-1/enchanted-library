/* 冬冬 / 105 s / 1260 pose intervals. Local frame in book widths, Z toward the reader.
   Paper brief: north courtyard in blue dawn. White stock #ecf6ff over blue-grey cut
   edges, black glazed tile ribs #394453, cinnabar doors, brass latches, ochre coat.
   Window from back left; amber room bounce. Roof/tab folds spring from their feet.
   FX checks: fingertip pressure at 13–15 s, radial rime 26–32, ice caesura at 83 s. */
function winterBook(T,old,opt,puppet,media){
  const {root}=old,art=root.children[0],{leaf,one,reduced,mobile}=opt;
  const {sin,cos,sqrt,min,max,abs,PI,exp,pow}=Math,tau=PI*2;
  const clamp=(x,a=0,b=1)=>min(b,max(a,x)),blend=(a,b,t)=>a+(b-a)*t;
  const ramp=(t,a,b)=>clamp((t-a)/(b-a)),S=(t,a,b)=>{const u=ramp(t,a,b);return u*u*(3-2*u);};
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  let seed=1023;
  const ran=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const stock=new Set(),keep=o=>(stock.add(o),o);
  Object.values(media).forEach(x=>{if(x?.isTexture)keep(x);});
  const mk=(p,o,x=0,y=0,z=0)=>{p.add(o);o.position.set(x,y,z);return o;};
  const group=(p,x,y,z)=>mk(p,new T.Group(),x,y,z),set=group(root);
  const paint=(c,rough=.72,metal=0)=>keep(new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal}));
  const matte=c=>keep(new T.MeshBasicMaterial({color:c}));
  function mesh(p,geo,m,x,y,z){return mk(p,new T.Mesh(keep(geo),keep(m)),x,y,z);}
  const sphere=keep(new T.SphereGeometry(1,20,12)),cube=keep(new T.BoxGeometry()),plane=keep(new T.PlaneGeometry());
  // Small knobs, roof tiles and clumps of snow never need the resolution of
  // a macro prop. This also cuts the cost of all six reflection probes.
  const bead=keep(new T.SphereGeometry(1,9,6));
  function egg(p,m,x,y,z,a,b=a,c=a){
    const o=mesh(p,max(a,b,c)<.052?bead:sphere,m,x,y,z);o.scale.set(a,b,c);return o;
  }
  function box(p,m,x,y,z,a,b,c){
    const o=mesh(p,cube,m,x,y,z);o.scale.set(a,b,c);return o;
  }
  function bar(p,m,a,b,r,top=r,N=10){
    const dir=b.clone().sub(a),q=a.clone().lerp(b,.5);
    const o=mesh(p,new T.CylinderGeometry(top,r,dir.length(),N),m,q.x,q.y,q.z);
    o.quaternion.setFromUnitVectors(V(0,1),dir.normalize());return o;
  }
  function canvas(w,h,fn){
    const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
    const a=keep(new T.CanvasTexture(c));a.colorSpace=T.SRGBColorSpace;return a;
  }
  const fog=canvas(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    for(const [f,a] of [[0,1],[.35,.73],[.67,.28],[1,0]])g.addColorStop(f,'rgba(255,255,255,'+a+')');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  function shade(p,x,y,z,w,d,alpha=.52,color=0x36223b){
    const o=mesh(p,plane,new T.MeshBasicMaterial({map:fog,color,transparent:true,opacity:alpha,depthWrite:false}),x,y,z);
    o.rotation.x=-PI/2;o.scale.set(w,d,1);return o;
  }
  const flat=leaf.data.pos.slice(),attr=leaf.obj.geometry.attributes.position;
  const y0=flat[(opt.nx>>1)*3+1];
  const floor=x=>{
    const f=clamp(x+.5)*opt.nx,i=Math.min(opt.nx-1,Math.floor(f));
    return blend(flat[i*3+1],flat[i*3+4],f-i)-y0;
  };
  const depth=(x,z)=>x>-.5&&x<.5&&abs(z)<.705?floor(x):-y0;
  const n={enabled:true,t:0,spin:0,zoom:1,lift:0,thread:0,power:.72,events:[],echo:0,media,
    story:'film',gate:'',held:false,wall:0,fx:0,edition:opt.edition};
  const yard=group(set),prop=group(set);
  const shared={T,mk,group,mesh,box,egg,bar,shade,ran,keep,paint,matte,V,plane,cube,canvas,fog,sphere:bead,
    PI,tau,clamp,ramp,S,blend,sin,cos,abs,min,max,sqrt,pow,exp,depth,floor,y0,one,mobile,set,prop,yard,n,media};
  const poses=Int8Array.from(atob(puppet.poses),x=>x.charCodeAt(0));
  const clay=keep(new T.MeshStandardMaterial({vertexColors:true,roughness:.64}));
  clay.onBeforeCompile=g=>{
    g.vertexShader='varying vec3 mold;\n'+g.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n mold=position;');
    g.fragmentShader='varying vec3 mold;\n'+g.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 p=mold*1.37;
      float arc=sin(8.*length(p.xy-vec2(2.,4.))+sin(p.x*.5));
      float tooth=fract(52.982*fract(dot(p.xy+p.z*.6,vec2(.0671,.00583))))-.5;
      diffuseColor.rgb*=.97+.026*sin(p.z*2.+sin(p.x)*2.)+.024*arc+.061*tooth;`);
  };
  // Soft, brushed-in colour follows the actual face, even when it turns.
  const cheeks=keep(clay.clone());
  cheeks.onBeforeCompile=g=>{
    clay.onBeforeCompile(g);
    g.fragmentShader=g.fragmentShader.replace('#include <roughnessmap_fragment>',`
      vec2 cheek=(vec2(abs(mold.x),mold.y)-vec2(14.5,13.3))/vec2(5.6,3.32);
      float flush=exp(-dot(cheek,cheek))*smoothstep(11.,15.,mold.z)*smoothstep(.27,.44,diffuseColor.g);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.134,.11),flush*.78);
      #include <roughnessmap_fragment>`);
  };
  const eyePaint=keep(new T.MeshStandardMaterial({vertexColors:true,roughness:.26}));
  const actor=group(set),joints={root:actor};
  actor.scale.setScalar(.00336);
  for(const [key,[parent,origin,parts]] of Object.entries(puppet.parts)){
    const coords=[],colors=[],indices=[];
    for(const [m,color,x,y,z,w,h,d,a,b] of parts){
      const [vs,idx]=puppet.molds[m],offset=coords.length/3;
      const rgb=new T.Color('#'+color);
      for(let i=0;i<vs.length;i+=3){
        const q=V(vs[i]*w/100,vs[i+1]*h/100,vs[i+2]*d/100).applyEuler(new T.Euler(b,0,a,'ZXY'));
        if(key==='smile'){
          const arch=((q.x+x)/4.93)**2;
          q.y+=2.3*arch-.7;
          q.z-=.39*arch;
        }
        coords.push(q.x+x,q.y+y,q.z+z);
        const ao=(key==='face'?1.05+.055*vs[i+1]/100:.9+.1*vs[i+1]/100)*(key==='face'&&q.y+y>26&&q.y+y<32?.84:1);
        colors.push(rgb.r*ao,rgb.g*ao,rgb.b*ao);
      }
      for(const i of idx)indices.push(offset+i);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();
    const pos=V(...origin).sub(V(...(puppet.parts[parent]?.[1]||[0,0,0])));
    joints[key]=mesh(joints[parent],g,key==='face'?cheeks:key==='eyes'?eyePaint:clay,pos.x,pos.y,pos.z);
  }
  // Loose flecks flick off the hood on the first bounce. No extra lights.
  const fluff=keep(new T.InstancedMesh(bead,paint(0xfff8ec),13)),flake=new T.Object3D();
  set.add(fluff);fluff.frustumCulled=false;
  const foot=shade(set,0,0,0,.205,.131,.76);
  const soft=shade(set,0,0,0,.39,.198,.37);
  const hole=shade(set,0,0,0,.306,.102,.46,0x866347);
  const pressure=[-1,1].map(()=>shade(set,0,0,0,.079,.059,.65));
  const glint=mk(set,new T.DirectionalLight(0xbddfff,1.56),1,1,-2);
  const bounce=mk(set,new T.DirectionalLight(0xffd099,.79),.5,.8,1.8);
  function paper(t,childX){
    const press=S(t,11.8,12.7)*(1-S(t,15.37,16.24)),flap=S(t,98.5,102)*(1-S(t,102,103));
    const wiggle=S(t,2,4)*(1-S(t,7,9));
    for(let i=0;i<flat.length;i+=3){
      const x=flat[i],z=flat[i+2],d=x+.5;
      const q=x-(one?.5:-.5),r=z-.084;
      const dent=exp(-r*r*170-((abs(q-childX)-.066)**2)*600);
      const curve=exp(-r*r*180-(q-childX)**2*78);
      attr.array[i+1]=flat[i+1]+.012*wiggle*sin(5*t+z*4)*pow(one?x:-x,4)
        +(press+flap)*(.015*curve-.013*dent);
    }
    attr.needsUpdate=true;
  }
  const tiny=group(joints.armR,2,-22,4);
  let pressureActive=false;
  function player(t){
    const f=Math.round(t*12),q=f/12,u=f*6;
    const E=(a,b)=>S(q,a,b);
    const running=E(19.8,20.4)*(1-E(24.3,25))+E(37.3,38)*(1-E(39.6,40))+E(94.8,95.4)*(1-E(99.1,100));
    // The fingers find a hold. Peek, dip, kick, float and land on bent knees.
    const bump=(a,b,c)=>E(a,b)*(1-E(b,c));
    const peek=bump(12.36,13.57,15.44),tuck=bump(14.62,15.18,15.89);
    const leap=ramp(q,15.84,17.07),air=4*leap*(1-leap);
    const land=bump(16.85,17.2,17.53),rebound=bump(17.39,17.72,18.13);
    const rising=E(12.02,13.36),down=E(101.15,102.8);
    const spring=E(15.21,15.94),waveHop=bump(18.32,18.72,19.13);
    const release=bump(15.26,15.85,16.62);
    const chuckle=bump(13.78,14.1,14.93)+bump(17.75,18.48,20.5)
      +bump(77.8,78.61,79.97)+bump(99.52,100,101.53);
    const joy=chuckle*(.54+.46*sin(q*17));
    const skip=sin(PI*E(20.1,21.22));
    const step=sin(q*15)*running;
    let x=-.152+.292*E(20,24.8)-.282*E(37.5,40)+.054*E(39.7,42.5)-.054*E(48,51)-.19*E(95.3,96.8)+.18*E(96.8,100.3);
    let z=.057+.107*E(20,24.8)+.086*E(37.5,40)+.055*E(47,50)-.248*E(94.9,99.9);
    const stamp=sin(PI*E(25,26)),kneel=E(40,41.6)*(1-E(44,46.4))+.88*E(89.55,90.56)*(1-E(91.1,92));
    const roll=bump(17.09,17.49,18.2)*sin(q*9.4);
    x+=.027*E(15.28,17.1)*(1-E(19.8,24.6))+.014*peek;
    z-=.018*(1-E(15.74,17.2));
    const drop=E(80,83)*(1-E(84.1,86.8));
    const look=E(39,41)*(1-E(45,48))+E(84.1,86)*(1-E(91.4,93));
    const turn=E(19.8,20.9)*(1-E(24.6,25.5))*1.23-E(37,38)*1.1+E(39.2,40.9)*1.93
      -.48*E(40,42)+.441*E(52,57)-1.91*E(94,96)+2.03*E(96.4,97.48)-.91*E(99.2,100);
    const scale=.00323;
    const lift=-.389+.229*rising-.019*tuck+.16*spring;
    let y=floor(x)+.003+.024*abs(step)+.046*stamp+lift-.386*down
      +.071*air+.012*rebound+.026*waveHop+.017*skip+.004*joy
      +.042*sin(PI*E(100.6,101.7));
    if(q>94.8&&q<100.4){
      const f=E(94.8,96.75)*(1-E(99.33,100.4)),h=.43-.419*E(96.8,99.75);
      const pt=shared.along(h);
      x=blend(x,pt.x,f); z=blend(z,pt.z,f);
      y=blend(y,pt.y+.054*clamp(h/.14)+.018*abs(step),f)+.104*sin(PI*E(94.8,96.75));
    }
    actor.visible=q>=11.95&&q<=102.8;
    actor.position.set(x+poses[u]*.000022,y,z);actor.rotation.y=turn;
    const height=1-.127*kneel+.067*release-.109*land-.086*bump(26,26.23,26.62)
      -.058*bump(18.01,18.27,18.53)-.034*bump(19,19.19,19.51);
    actor.scale.set(scale/sqrt(height),scale*height,scale/sqrt(height));
    const {armL,armR,bootL,bootR,face,eyes,happy,smile,surprise,coat,earL,earR,brows}=joints;
    coat.rotation.x=kneel*.28+.16*running-.135*drop+.14*tuck-.073*air+.1*land-.06*waveHop;
    coat.rotation.z=.061*step+.075*roll+.073*peek-.09*air+.054*waveHop;
    // Follow-through on the soft ears is deliberately behind the skull.
    const flop=.3*tuck-.35*release+.21*air-.36*land+.16*rebound+.14*step+.12*joy;
    earL.rotation.set(.2+flop,.18,.09+.1*step+.16*waveHop);
    earR.rotation.set(-.14+.74*flop,-.16,-.18+.093*step-.14*rebound);
    const inquisitive=.31*bump(12.41,13.31,13.91)-.35*bump(13.78,14.25,14.81);
    const salute=bump(17.68,18.5,20.09)+bump(99.25,100,101.34);
    const lookUp=bump(12.23,13.45,16.7);
    face.rotation.set(-.13+.35*look-.17*lookUp+.16*tuck-.1*salute+.18*roll-.08*joy,
      poses[u+2]/120-.12*sin(q*.87)+inquisitive-.12*air-.18*salute,
      .049*sin(q*3)+.16*peek-.14*air+.18*salute-.09*joy);
    const startled=poses[u+5]/100;
    const grin=chuckle>.58||land>.68||tuck>.8||stamp>.82;
    const blink=!n.gate&&n.lesson==null&&poses[u+4]<30&&q>21;
    happy.visible=grin||blink;eyes.visible=!happy.visible;
    eyes.position.x=.65*inquisitive-.43*look;
    eyes.scale.y=1+.064*peek+.085*startled;
    brows.position.y=23+.82*peek+.57*joy+.47*startled;
    smile.visible=startled<.4;surprise.visible=!smile.visible;
    smile.scale.set(.89+.23*chuckle,.56+.44*joy+.14*air+.094*sin(q*3),1);
    smile.position.y=10.65+.42*joy;
    const up=E(43.3,47)*(1-E(50,52)),grab=E(50.5,52)*(1-E(54.5,56));
    const play=E(62,63)*(1-E(79,80));
    const wave=E(17.69,18.25)*(1-E(19.87,20.52))+E(99,99.6)*(1-E(101,101.5));
    const openArms=.67*release+1.11*air+.38*land;
    armR.rotation.set(-1.53*kneel-.81*play-1.6*up-1.88*drop-.95*step-.51*wave-.29*roll,
      -.15*up,.18+openArms+wave*(2.12+poses[u+3]/120)+grab*2.32+.25*play);
    armL.rotation.set(-1.13*kneel-1.52*up-1.75*drop+.95*step+.55*roll-.33*salute,
      0,-.21-.86*openArms-.49*salute-.25*roll);
    bootL.rotation.set(-step*.81-.73*air+.34*land,.08,-.28*air-.24*waveHop);
    bootR.rotation.set(step*.81+.38*stamp+.96*air+.36*waveHop,-.07,.19*air);
    // Plant the two hands independently at the fold instead of lifting a
    // rigid spread-eagled figure out of the paper.
    for(const [i,hand] of [armL,armR].entries()){
      const side=i?1:-1;
      const hold=E(12.03+i*.16,12.42+i*.16)*(1-E(15.17+i*.12,15.8+i*.12));
      hand.position.set(side*15,21,.5);
      const px=x+side*.079,pz=z+.062;
      if(hold>0){
        const target=coat.worldToLocal(set.localToWorld(V(px,floor(px)+.013,pz)));
        hand.position.y+=max(0,target.y-hand.position.y-12)*hold;
        hand.position.z+=hold*5;
        const dir=target.sub(hand.position);
        const grip=new T.Quaternion().setFromUnitVectors(V(side*3,-22,1).normalize(),dir.normalize());
        hand.quaternion.slerp(grip,hold);
      }
      pressure[i].visible=hold>0;
      pressure[i].position.set(px,floor(px)+.009,pz);pressure[i].material.opacity=.47*hold;
    }
    const open=E(11.8,12.36)*(1-E(15.5,16.7))+E(100,101)*(1-E(102.4,103.3));
    hole.visible=open>0;hole.position.set(x,floor(x)+.018,z);hole.scale.x=.281*open;
    foot.visible=soft.visible=actor.visible&&spring>.47;
    foot.position.set(x,floor(x)+.005,z);soft.position.set(x+.064,floor(x)+.004,z+.032);
    const grounding=clamp(1-(y-floor(x))*10,.18,1);
    foot.material.opacity=.69*grounding;soft.material.opacity=.35*grounding;
    fluff.visible=q>15.88&&q<18.18;
    if(fluff.visible){
      for(let i=0;i<fluff.count;i++){
        const a=i*2.4,b=ramp(q,15.88+.082*(i%6),17.82+.11*(i%4));
        flake.position.set(x+cos(a)*(.042+.135*b),floor(x)+.352+.19*b-.55*b*b,z+sin(a)*(.045+.106*b));
        flake.scale.setScalar(.0038*(1+i%3*.37)*sin(PI*b));
        flake.updateMatrix();fluff.setMatrixAt(i,flake.matrix);
      }
      fluff.instanceMatrix.needsUpdate=true;
    }
    const change=t>=1.9&&t<=9||t>=11.8&&t<=17||t>=98.5&&t<=103;
    if(change||pressureActive)paper(t,x);
    pressureActive=change;
    return {x,y,z};
  }
  n.reduced=reduced;
  const fx=winterIce(shared),court=winterCourt(shared),room=winterRoom(shared,opt.image);
  const lens=iceLens(shared),magic=winterMagic(shared,tiny);
  const baseUpdate=old.update,clean=old.dispose;
  old.update=(clock,rise,take)=>{
    if(!n.enabled){
      if(set.visible){art.visible=true;set.visible=false;attr.array.set(flat);attr.needsUpdate=true;}
      baseUpdate(clock,rise,take);return;
    }
    art.visible=false;set.visible=true;root.visible=rise>0;
    root.position.y=y0;root.position.x=one?0:-.5;root.position.z=0;
    root.rotation.y=0;
    n.tick?.(clock,rise);
    const t=n.t;
    court(t);room(t,0,rise);
    const kid=player(t);
    fx(t,kid);
    const reach=S(t,40.04,41.32)*(1-S(t,48.6,50.71));
    for(const [i,arm] of [joints.armL,joints.armR].entries()){
      arm.scale.setScalar(1);
      if(reach>0){
        const disk=shared.art.position;
        const grip=V(disk.x+(i?.051:-.085),disk.y-.026*max(n.lift,S(t,43,46.6)),disk.z-.04);
        const q=arm.parent.worldToLocal(set.localToWorld(grip)).sub(arm.position);
        const target=new T.Quaternion().setFromUnitVectors(V(i?3:-3,-22,1).normalize(),q.clone().normalize());
        arm.quaternion.slerp(target,reach);
        arm.scale.y=blend(1,clamp(q.length()/22,.83,1.59),reach);
      }
    }
    // Use the final wrist position after a seek, including the reach for the ice.
    magic(t);
  };
  old.frame=lens;
  old.winter=n;
  old.dispose=()=>{attr.array.set(flat);attr.needsUpdate=true;stock.forEach(a=>a.dispose());clean();};
  return old;
}
