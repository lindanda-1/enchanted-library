// Stage dimensions are in the focal plane of the reader's perspective camera.
// Each shot can be reconstructed from the clock, including a seek while paused.
async function makePlum(T,old,reduced,small,leaf,total){
  const {PI,cos,sin,min,max}=Math, C=v=>min(1,max(0,v));
  function S(v,a,b){const u=C((v-a)/(b-a));return u*u*(3-2*u);}
  const n=old.plum={enabled:true,animate:false,t:0,wind:.45,clock:0,object:0,turn:0};
  const V=(...p)=>new T.Vector3(...p),pool=new Set(),own=o=>(pool.add(o),o);
  let seed=4191;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  const {root,dispose,update}=old,original=root.children[0];
  function group(p){const g=new T.Group();p.add(g);return g;}
  const view=group(root),maps={};
  await Promise.all(Object.keys(plates).filter(k=>!['theme','tide','voices'].includes(k)).map(async k=>{
    const img=new Image();img.src='data:image/webp;base64,'+plates[k];await img.decode();
    const m=maps[k]=own(new T.Texture(img));m.colorSpace=T.SRGBColorSpace;m.needsUpdate=true;
  }));
  function texture(w,h,brush){
    const c=document.createElement('canvas');c.width=w;c.height=h;brush(c.getContext('2d'),w,h);
    const m=own(new T.CanvasTexture(c));m.colorSpace=T.SRGBColorSpace;return m;
  }
  const mat=(color,map=null)=>own(new T.MeshBasicMaterial({map,color,transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide,forceSinglePass:true}));
  const quad=own(new T.PlaneGeometry());
  function mesh(p,geo,m,order){
    const o=new T.Mesh(geo,m);p.add(o);o.renderOrder=order;return o;
  }
  function plane(p,map,w,h,order){
    const o=mesh(p,quad,mat(0xffffff,map),order);o.scale.set(w,h,1);return o;
  }
  const kit=plumObjects({T,group,V,texture,mesh,mat,plane,own,rand,view,small,S});
  const {scroll,silk,branches,petal}=kit;
  const backdrop=plane(view,maps.paper,1,1,3);
  const tint=plane(view,null,1,1,1);tint.material.color.set(0x302c31);
  const mountain=[0,1,2].map(i=>plane(view,maps['peak'+i],4,2,13+i));
  const table=[
    // First frame, last frame, atlas and quadrant, focal x, start/end camera size.
    [14,24,'study',3,.49,1.1,1.36],[20,46,'study',0,.5,1,1.18],
    [43,52,'study',1,.44,1.04,1.22],[50,58,'study',2,.42,1.1,1],
    [55,65,'study',3,.5,1.04,1.48],[62,76,'memory',0,.46,1,1.27],
    [73,81,'memory',1,.52,1.13,1.01],[79,88,'memory',2,.44,1.12,1.02],
    [86,93,'study',2,.43,1,1.16],[90,101,'home',0,.42,1.22,1],
    [98,111,'home',1,.41,1.1,1.24],[108,122,'home',2,.39,1.24,1],
    [119,133,'memory',3,.485,1.02,1.2],[129,145,'study',3,.49,1.19,1.02],
    [160,176,'people',-1,.68,1,1.24],[173,186,'pier',0,.49,1.13,1],
    [183,193,'home',3,.5,1.06,1.26],[191,201,'pier',1,.52,1,1.14],
    [198,209,'pier',2,.54,1.11,1.23],[206,215,'home',3,.5,1.34,1],
    [212,228,'pier',3,.56,1.13,1],[223,245,'valley',-1,.46,1.54,1]
  ].map(([a,b,id,k,x,p,q],i)=>{
    const m=own(maps[id].clone());
    if(k>=0){m.repeat.set(.491,.489);m.offset.set(.0045+k%2*.5,.006+(1-(k>>1))*.5);}
    m.needsUpdate=true;
    const o=plane(view,m,1,1,5+i*.2),wash={value:1};
    // Three passages from reality to ink. Fibres interrupt the spreading edge.
    if([14,160,223].includes(a)){
      o.material.onBeforeCompile=shader=>{
        shader.uniforms.wet=wash;
        shader.fragmentShader='uniform float wet;\n'+shader.fragmentShader.replace('#include <map_fragment>',
          `#include <map_fragment>
          vec2 uv=fract(vMapUv * ${k<0?'1.':'2.'});
          vec2 f=uv*vec2(13.,17.);
          float noise=sin(f.x+sin(f.y*2.3))*.039 + cos(f.y*3.9+sin(f.x*4.7))*.019;
          float rim=distance(uv,vec2(.46,.48))+noise+.006*sin(f.x*91.+f.y*83.);
          diffuseColor.a*=1.-smoothstep(wet-.15,wet,rim);`);
      };
      o.material.customProgramCacheKey=()=>k<0?'singleInk':'atlasInk';
    }
    return {a,b,id,k,x,p,q,o,wash};
  });
  const mirror=plane(view,maps.valley,1,1,12);
  const ink=texture(256,256,c=>{
    for(let i=0;i<500;i++){
      const a=rand()*PI*2,r=rand()**1.45*115;
      c.fillStyle='rgba(31,24,20,'+(.12*rand())+')';
      c.beginPath();c.arc(128+r*sin(a),128+r*cos(a),rand()*24,0,2*PI);c.fill();
    }
  });
  const stain=plane(view,ink,1,1,17),smudge=plane(view,ink,.16,.19,18);
  const drop=texture(64,96,c=>{
    const g=c.createRadialGradient(35,66,5,32,58,29);g.addColorStop(0,'#ffd39350');g.addColorStop(.7,'#3e404758');g.addColorStop(1,'#ffeccddc');
    c.fillStyle=g;c.beginPath();c.moveTo(32,1);c.bezierCurveTo(23,34,-24,84,31,90);c.bezierCurveTo(90,87,38,36,32,1);c.fill();
    c.fillStyle='white';c.beginPath();c.ellipse(23,57,5,10,.32,0,7);c.fill();
  });
  const tear=plane(view,drop,.035,.06,44);
  const halo=texture(64,64,c=>{
    const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'white');g.addColorStop(.5,'#ffffff90');g.addColorStop(1,'#ffffff00');
    c.fillStyle=g;c.fillRect(0,0,64,64);
  });
  const sun=plane(view,halo,3,3,20);sun.material.color.set(0xffdc94);sun.material.blending=T.AdditiveBlending;
  const flakes=(num,map,order)=>{
    const geo=own(new T.BufferGeometry()),p=new T.Float32BufferAttribute(new Float32Array(num*3),3);
    geo.setAttribute('position',p);
    const o=new T.Points(geo,own(new T.PointsMaterial({map,transparent:true,depthTest:false,depthWrite:false})));
    view.add(o);o.renderOrder=order;o.frustumCulled=false;
    return (opacity,size,point)=>{
      o.visible=opacity>.001;if(!o.visible)return;
      o.material.opacity=opacity;o.material.size=size;
      for(let i=0;i<num;i++)point(p,i);
      p.needsUpdate=true;
    };
  };
  const snow=flakes(small?460:850,halo,48),rain=flakes(61,drop,45),dust=flakes(82,halo,16),souls=flakes(small?680:1280,kit.stem,50);
  // Three remembered verses: a hill in the distance, blades rising and flowers
  // carried by a slanting rain. Keep the faces free of any text.
  const poems=plane(view,maps.peak1,4,.98,19);
  const shoots=Array.from({length:24},(_,j)=>{
    const blade=own(new T.PlaneGeometry(.023,.42,1,8).translate(0,.21,0)),p=blade.attributes.position;
    for(let i=0;i<p.count;i++){
      const u=p.getY(i)/.42;
      p.setX(i,p.getX(i)*(1-u)+.095*u*u*(j%2?1:-1));
    }
    return mesh(view,blade,mat(j%2?0x373b26:0x65633e),21);
  });
  const drift=Array.from({length:19},()=>plane(view,kit.stem,.063,.056,42));
  const targets=[];
  const letter=texture(512,512,c=>{
    c.fillStyle='#40312b';c.textBaseline='middle';c.textAlign='center';c.font='bold 425px "Noto Serif CJK SC",serif';
    c.fillText('魂',256,230);
    const pix=c.getImageData(0,0,512,512).data;
    for(let y=0;y<512;y+=3)for(let x=0;x<512;x+=3)
      if(pix[(y*512+x)*4+3]>115)targets.push([x/512-.5,.5-y/512]);
  });
  const soul=plane(view,letter,1.49,1.49,46);
  const flecks=Array.from({length:1280},()=>[rand(),rand(),rand(),rand(),targets[Math.floor(rand()*targets.length)]]);
  const fold=new FlapSpring({size:.7}).reset(0);fold.set(1);
  const paperLift=Array.from({length:161},()=>fold.step(1/120));
  const swells=Array.from({length:22},(_,i)=>{
    const curve=new T.CatmullRomCurve3(Array.from({length:38},(_,j)=>V((j-19)*.19,.032*sin(j*.71+i)+.023*sin(j*1.3+i*.61),0)));
    return mesh(view,own(new T.TubeGeometry(curve,86,.002+rand()*.007,3)),mat(i%2?0x655949:0xfff1d2),22);
  });
  old.update=(clock,rise,take)=>{
    if(!n.enabled){view.visible=false;original.visible=true;update(clock,rise,take);return;}
    n.tick?.();original.visible=false;root.visible=view.visible=true;
    root.position.set(0,0,0);root.rotation.set(0,0,0);root.scale.setScalar(1);
  };
  old.frame=(eye,pivot,shot,portrait,take,now,opening,leaving)=>{
    const t=n.t,E=(a,b)=>S(t,a,b),L=(a,b,c,d)=>E(a,b)*(1-E(c,d));
    const k=leaving?opening:1,wind=n.wind,clock=reduced?t:n.clock;
    const aspect=eye.aspect,H=max(2,1.82/aspect),W=H*aspect,D=H*.5/Math.tan(eye.fov*PI/360);
    const proj=eye.projectionMatrix.elements;
    view.quaternion.copy(eye.quaternion);
    view.position.copy(eye.position).add(V(proj[8]*W/2,proj[9]*H/2,-D).applyQuaternion(eye.quaternion));
    const fade=(o,v)=>{o.visible=v>.001;o.material.opacity=C(v*k);};
    const fadeGroup=(g,v)=>{g.visible=v>.001;if(g.visible)g.traverse(o=>{if(o.material)o.material.opacity=C(v*k);});};
    backdrop.scale.set(W*1.04,H*1.04,1);tint.scale.copy(backdrop.scale);
    fade(tint,.43*L(0,7,255,269));
    fade(backdrop,L(12,19,253,266));
    const height=portrait?min(1.72,H*.68):max(2,W/1.773);
    for(const {a,b,o,id,x,p,q,wash} of table){
      if(t<a||t>b){o.visible=false;continue;}
      const r=E(a,b),size=height*(p+(q-p)*r)*(portrait&&((a===119)||(a===191)||(a===62))?.8:1),w=size*1.777;
      const move=id==='valley'?.23*E(222,243)-.12:0;
      o.position.x=(.5-x+move)*max(0,w-W);
      o.position.y=portrait?.13:0;
      if(a===206){
        const depart=E(207,215);
        o.position.z=-D*.47*depart;
      }
      if(a===191||a===198){
        // A breath of movement at the handoff, decaying before the whistle.
        const tremor=reduced?0:.0035*sin(t*13)*L(191,197,201,205);
        o.position.x+=tremor;
      }
      o.scale.set(w,size,1);
      wash.value=E(a,a+2.8);
      fade(o,L(a,a+2.25,b-1.3,b));
    }
    mirror.scale.set(height*1.78,height,1);fade(mirror,.53*L(104,110,114,120));
    const intro=L(7.2,12,15,20),winter=L(130,139,159,168),ending=E(251,259);
    const show=max(intro,winter,ending);
    for(const [i,o] of mountain.entries()){
      const progress=E(133+i*1.3,143+i*1.3);
      fade(o,progress*(1-E(157,166))*(.99-.1*i));
      o.position.set((i-1)*.12+.053*i*sin(t*.13),.03-.21*i-(1-progress)*1.15,-.12+.04*i);
      o.rotation.x=-(1-progress)*1.38;
      o.scale.set(max(W*1.34,4.36),2.29,1);
    }
    const final=E(255,267);
    const focus=n.object,short=W<2.56,apart=short?.433:.621;
    const open=max(intro,L(126,136,141,150),ending);
    fadeGroup(scroll,max(intro,L(126,136,141,149),ending));
    scroll.position.set(intro?-.21:focus===1?0:-apart*final,intro?.08:final*(short?.04:-.04),.06);
    scroll.rotation.set(-.36*(1-paperLift[Math.floor(open*160)])-.78*final+(focus===1?.62:0),focus===1?n.turn:.08*final,.028);
    scroll.scale.setScalar(focus===1?.95:final?1-.42*final-(short?.13:0)*final:intro?.68:1);
    fadeGroup(silk,E(262,270));silk.scale.setScalar(focus===2?1.13:short?.61:.79);
    silk.position.set(focus===2?0:apart,0,focus===2?.44:.14);
    silk.rotation.set(focus===2?-.14:-.86,focus===2?n.turn:-.21,-.22);
    if(focus===1)silk.visible=false;
    if(focus===2)scroll.visible=false;
    const zoom=L(143,155,157,165),lastBranch=L(250,255,257,265);
    branches.visible=show>0&&!focus&&t<265;
    const zoomScale=short?1.2:1.8;
    branches.scale.setScalar(intro?.64:final?.68:1+zoom*zoomScale);
    branches.position.set(-.4*zoom,zoom*-.54+.07,.085);
    branches.rotation.y=.2*sin(t*.14);branches.rotation.z=windSway(clock,1,0,{amp:1.3*wind});
    kit.update(clock,wind,k*max(intro,winter,lastBranch),intro?E(7,15):t>248?1:E(131,148),max(.01,open));
    const start=leaf===0&&total===2?-.375:.168;
    const landing=(portrait?.429*W:.294*H)*(1-E(6,12));
    const fall=E(1,7),fly=E(219,242);
    petal.scale.setScalar(t<15?.112:.162);
    fade(petal,max(L(.45,2,7,9),L(217,220,241,244)));
    petal.position.set(t<15?start+.37*sin(PI*fall):(.39+.088*sin(fly*18))*sin(fly*8),t<15?H*.62*(1-fall)+landing*fall:-.31+fly*.95,.36);
    petal.rotation.set(.45*cos(clock*2),sin(clock*1.7),.87*sin(clock*1.55));
    // At the opening, the petal lands beside the printed heading before
    // the reader tilts down to the level of the picture.
    fade(stain,L(6.5,8,10,13)*.83);stain.position.set(start,landing,.011);stain.scale.setScalar(.04+.97*E(6.6,13));
    fade(smudge,L(63,64,75,79)*.69);smudge.position.set(-.03,-.24,.01);
    fade(tear,L(44,45.5,49,50));tear.position.set(portrait?-.255:-.51,.08-.83*E(45.5,49.6),.15);
    fade(sun,.26*L(256,272,280,295)+.16*L(15,23,43,55));sun.position.set(-.75,.88,.28);
    fade(poems,.7*L(27,30,31,34));poems.position.set(0,-.63+.19*E(27,33),.03);
    for(const [i,o] of shoots.entries()){
      const frost=L(131,138,158,165),bow=wind*frost;
      const stemRise=max(L(33+.045*i,36+.05*i,38,40),frost);
      o.material.color.set(0x585635).lerp(new T.Color(0x776853),bow);
      fade(o,stemRise*.85);o.scale.y=stemRise*(.7+(i%6)*.16);
      o.rotation.z=.57*cos(i)+.17*sin(clock+i)-bow*1.21;
      o.position.set((i%2?-1:1)*(.38+W*(i%12)/30),-.86+.29*frost,.055);
    }
    for(const [i,o] of drift.entries()){
      const [x,y,z]=flecks[i],u=t<100?(t-38)/9:(t-219)/21;
      fade(o,.69*max(L(39,41,44,46),L(221,231,236,240)));
      o.position.set((x-.52)*W+.24*sin(6*u+i),1.3-((y+u)%1)*2.6,.12+z*.46);
      o.rotation.set(cos(i+clock),sin(3*i+clock),i+clock*.86);
    }
    const waves=max(L(169,175,177,182),L(210,219,224,230)*.6);
    for(const [i,o] of swells.entries()){
      fade(o,waves*(.33+sin(i+clock)*.18));
      o.position.set(.21*sin(clock*.51+i),-.94+.042*i+.024*sin(i+clock),.1);
      o.rotation.z=.018*sin(clock*.38+i);
    }
    dust(k*L(15,20,119,128)*.41,.178,(p,i)=>{
      const [x,y,z]=flecks[i];p.setXYZ(i,(x-.5)*W+.06*cos(clock*.63+i),y*2-1-.17*sin(clock*.34+i),z*.25);
    });
    rain(k*max(L(.1,4,11,17),L(40,42,43,45))*.58,portrait?.101:.158,(p,i)=>{
      const [x,y,z]=flecks[i];p.setXYZ(i,(x-.5)*W,H*(.56-(y+clock*(.045+z*.14))%1),.08);
    });
    snow(k*L(132,142,169,175)*(.34+.63*wind),portrait?.082:.14,(p,i)=>{
      const [x,y,z,s]=flecks[i];
      p.setXYZ(i,((x+t*.06*wind+.024*sin(t+i))%1-.5)*W*1.2,(.5-(y+t*(.056+.16*z+.025*wind))%1)*H,s*.6);
    });
    const converge=E(236,245),scatter=E(248,254);
    fade(soul,.93*L(242,246,248,252));
    souls(k*L(234,244,246,253)*(.97-.68*L(244,246,247,249)),portrait?.088:.156,(p,i)=>{
      const [x,y,z,a,[u,v]]=flecks[i];
      const dx=sin(t*.5+i)*W*(1-converge)*.54+(x-.5)*scatter*W;
      const dy=cos(t*.3+i)*H*(1-converge)*.55+scatter*(y-.5)*H;
      p.setXYZ(i,1.49*u+dx,1.49*v+dy,.03+z*(.4*(1-converge)+scatter));
    });
    n.present?.();
  };
  old.dispose=()=>{pool.forEach(o=>o.dispose());dispose();};
  return old;
}
