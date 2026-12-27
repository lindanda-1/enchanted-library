// One vertex batch per moving part. Small repeated features share sampled
// geometry, while the mechanisms, foliage and actors keep their own pivots.
function createPaperWorld(T,state,reduced,small,id){
  const root=new T.Group(),art=new T.Group();root.add(art);
  const {sin,cos,PI}=Math,tau=2*PI;
  const batches=new Map(),colors=new Map(),models=new Map(),disposables=new Set();
  let seed=87197;
  function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
  function pick(a){return a[Math.floor(rand()*a.length)];}
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
  }
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  const light=V(.52,.84,.37).normalize();
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const p=V(),n=V(),matrix=new T.Matrix4(),nm=new T.Matrix3();
  const quat=new T.Quaternion(),Y=V(0,1,0);
  function shape(g,type,at,scale,color,rot=0,a=0){
    const key=type+a;
    if(!models.has(key)){
      const src=type==='round'?new T.SphereGeometry(1,a,Math.max(4,a>>1)):
        type==='cone'?new T.CylinderGeometry(a,1,1,small?7:9):new T.BoxGeometry();
      models.set(key,src);
    }
    const {attributes:{position,normal},index}=models.get(key);
    if(!colors.has(color))colors.set(color,new T.Color(color));
    const c=colors.get(color);
    if(!batches.has(g))batches.set(g,{pos:[],col:[],idx:[]});
    const {pos,col,idx}=batches.get(g),base=pos.length/3;
    if(typeof rot==='number')quat.setFromEuler(new T.Euler(0,0,rot));
    else quat.copy(rot);
    matrix.compose(at,quat,scale);
    nm.getNormalMatrix(matrix);
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i).applyMatrix4(matrix);
      n.fromBufferAttribute(normal,i).applyNormalMatrix(nm);
      const d=.75+.35*light.dot(n)+.055*position.getY(i);
      pos.push(p.x,p.y,p.z);col.push(c.r*d,c.g*d,c.b*(d*.8+.2));
    }
    for(const k of index.array)idx.push(base+k);
  }
  function ball(g,x,y,z,w,h,d,c,rot=0,quality=8){
    shape(g,'round',V(x,y,z),V(w,h,d),c,rot,small?Math.max(6,Math.round(quality*.81)):quality);
  }
  function box(g,x,y,z,w,h,d,c,rot){shape(g,'box',V(x,y,z),V(w,h,d),c,rot);}
  function stick(g,x,y,z,X,H,Z,r,c,end=r){
    const delta=V(X-x,H-y,Z-z),len=delta.length();
    if(!len)return;
    shape(g,'cone',V((X+x)/2,(H+y)/2,(Z+z)/2),V(r,len,r),c,
      new T.Quaternion().setFromUnitVectors(Y,delta.normalize()),end/r);
  }
  function line(g,points,r,c){
    for(let i=1;i<points.length;i++)stick(g,...points[i-1],...points[i],r,c);
  }
  // Two translucent radial stamps, for contact with the paper and soft light.
  const mapCanvas=document.createElement('canvas');mapCanvas.width=mapCanvas.height=96;
  const ctx=mapCanvas.getContext('2d'),gradient=ctx.createRadialGradient(48,48,0,48,48,48);
  ['#fff','#ffffffaa','#ffffff38','#ffffff00'].forEach((c,i)=>gradient.addColorStop(i/3,c));
  ctx.fillStyle=gradient;ctx.fillRect(0,0,96,96);
  const texture=new T.CanvasTexture(mapCanvas);
  function haze(g,x,y,z,w,h,c,alpha,flat=false){
    const fog=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
      map:texture,color:c,transparent:true,opacity:alpha,depthWrite:false,side:T.DoubleSide}));
    fog.position.set(x,y,z);if(flat)fog.rotation.x=-PI/2;g.add(fog);return fog;
  }
  function shadow(g,x,z,w,d){haze(g,x,.078,z,w,d,0x261123,.48,true);}
  const dark=0x342338,wood=0x894131,milk=0xfff1d0,gold=0xfabf49,jade=0x286459;
  function base(c,trim){
    haze(art,0,.007,0,2.12,1.42,0x3c1812,.66,true);
    ball(art,0,.032,0,.822,.033,.538,trim,0,42);
    ball(art,0,.045,0,.821,.031,.535,0xffda75,0,42);
    ball(art,0,.054,0,.809,.024,.525,c,0,42);
    for(let i=0;i<27;i++){
      const a=tau*i/27;
      ball(art,.75*cos(a),.058,.479*sin(a),.081,.014,.059,c);
    }
  }
  function mountains(g,tints){
    for(let i=0;i<10;i++){
      const h=.14+rand()*.25,x=.135*i-.608;
      const p=group(g,x,0,-.31-.05*(i%2));
      p.rotation.z=(rand()-.5)*.39;
      ball(p,0,.076,0,.166,h,.104,pick(tints),0,12);
      for(let j=0;j<4;j++)ball(p,rand()*.12-.06,.08+h*.92,0,.031,.039,.028,pick(tints));
    }
  }
  function cottage(g,x,z,size=1){
    const hut=group(g,x,.073,z);hut.scale.setScalar(size);
    box(hut,0,.099,0,.33,.195,.226,0xffe5af);
    for(let j=-1;j<2;j++){
      box(hut,j*.104,.082,.116,.072,.148,.01,wood);
      if(j)for(let a=0;a<4;a++)box(hut,j*.104+.026*(a%2)-.013,.088+Math.floor(a/2)*.035,.125,.018,.028,0xffc85b);
      stick(hut,j*.146,0,.121,j*.146,.2,.121,.008,0x6c3325);
    }
    for(const k of [-1,1]){
      box(hut,k*.108,.235,0,.244,.031,.302,0x334956,-k*.45);
      for(let j=-6;j<=6;j++)stick(hut,0,.307,j*.024,k*.22,.201,j*.024,.011,0x566971);
      stick(hut,k*.204,.192,-.163,k*.204,.192,.163,.016,dark);
      stick(hut,k*.196,.197,.15,k*.245,.218,.15,.015,dark,.006);
      ball(hut,k*.153,.149,.161,.029,.039,.029,0xe94221);
      stick(hut,k*.153,.104,.16,k*.153,.191,.16,.005,gold);
    }
    stick(hut,0,.31,-.165,0,.31,.169,.018,0x294157);
    return hut;
  }
  function child(g,x,z,size,coat,kind='child',turn=0){
    shadow(g,x,z,.31*size,.155*size);
    const actor=group(g,x,.078,z);actor.rotation.y=turn;actor.scale.setScalar(size);
    const skin=0xffc495,hair=kind==='old'?0xd9d3be:0x282037;
    const head=group(actor,0,.299,0);
    for(const sign of [-1,1]){
      stick(actor,sign*.039,.025,0,sign*.033,.118,0,.027,0x353655);
      ball(actor,sign*.04,.022,.015,.034,.02,.05,dark);
      ball(head,sign*.096,-.002,0,.019,.025,.021,skin);
    }
    stick(actor,0,.086,0,0,.213,0,.077,coat,.058);
    stick(actor,0,.126,0,0,.144,0,.074,0xffd693);
    line(actor,[[-.05,.213,.03],[.003,.167,.071],[.052,.209,.035]],.008,milk);
    ball(head,0,.002,0,.101,.099,.098,skin,0,18);
    ball(head,0,.048,-.016,.111,.091,.104,hair,0,16);
    ball(head,-.046,.065,.063,.065,.026,.034,hair,.43,12);
    ball(head,.05,.061,.067,.053,.02,.029,hair,-.55,12);
    for(const k of [-1,1]){
      ball(head,k*.038,0,.091,.009,.014,.006,dark);
      ball(head,k*.038+.002,.005,.097,.003,.004,.002,0xffffff);
      ball(head,k*.058,-.021,.078,.018,.008,.008,0xff8066);
      ball(head,k*.04,.024,.091,.018,.004,.005,hair,-k*.18);
    }
    line(head,[[-.012,-.033,.093],[0,-.038,.093],[.012,-.033,.093]],.003,0x943c32);
    if(kind==='farmer'){
      stick(head,0,.097,0,0,.184,0,.171,0xe4a84a,.032);
      ball(head,0,.095,0,.179,.011,.173,0xfbd880,0,24);
    }else if(kind==='old'){
      ball(head,0,-.079,.035,.078,.087,.052,hair);
      for(const k of [-1,1])ball(head,k*.026,-.024,.093,.031,.011,.012,0xfffcec,-k*.3);
    }else if(kind==='winter'){
      ball(head,0,.085,0,.115,.085,.105,0xc02336,0,18);
      ball(head,0,.16,0,.036,.036,.036,milk);
      ball(head,0,.062,0,.12,.024,.111,milk,0,18);
      ball(actor,0,.217,0,.095,.035,.084,0xcb3330);
      box(actor,-.078,.161,.038,.033,.124,.026,0xd12528,-.2);
    }else{
      ball(head,0,.149,-.01,.052,.054,.05,hair);
      ball(head,0,.126,-.009,.056,.009,.052,0xd8303e);
    }
    const arms=[];
    for(const sign of [-1,1]){
      const arm=group(actor,sign*.055,.19,.008);
      stick(arm,0,0,0,sign*.05,-.039,.079,.026,coat,.033);
      ball(arm,sign*.056,-.043,.089,.025,.023,.025,skin);
      arms.push(arm);
    }
    return {actor,head,left:arms[0],right:arms[1]};
  }
  function blossom(g,x,y,z,size,c,count=5){
    for(let i=0;i<count;i++){
      const a=tau*i/count;
      ball(g,x+size*.73*sin(a),y+size*.73*cos(a),z,size*(count===5?.57:.24),size*.66,size*.254,c,-a,6);
    }
    ball(g,x,y,z+size*.23,size*.41,size*.41,size*.22,count===5?gold:0x8f4722);
  }
  function tufts(g,n,tints){
    for(let i=0;i<n;i++){
      const a=rand()*tau,x=.73*cos(a),z=.42*sin(a);
      for(let j=-1;j<=1;j++)ball(g,x+j*.013,.083+rand()*.028,z,.009,.025+rand()*.028,.009,pick(tints),-j*.57,6);
    }
  }
  // Text on the unfurling scroll is a separate leaf of textured silk.
  function calligraphy(g,x,y,z,lines){
    const page=document.createElement('canvas');page.width=256;page.height=768;
    const brush=page.getContext('2d');
    brush.font='600 81px "Kaiti SC", KaiTi, STKaiti, "Noto Serif CJK SC", serif';
    brush.textAlign='center';brush.fillStyle='#402c22';
    lines.forEach((s,j)=>Array.from(s).forEach((c,i)=>brush.fillText(c,192-j*128,99+99*i+26*j)));
    const text=new T.CanvasTexture(page);text.colorSpace=T.SRGBColorSpace;
    disposables.add(text);
    const silk=new T.Mesh(new T.PlaneGeometry(.169,.505),new T.MeshBasicMaterial({map:text,transparent:true,depthWrite:false}));
    silk.position.set(x,y,z);g.add(silk);
  }
  function snow(){
    const flakes=group(art);
    for(let i=0;i<108;i++){
      const r=.002+rand()*.006;
      ball(flakes,(rand()-.5)*1.55,rand()*.84,(rand()-.5)*.79,r,r,r,0xf4fcff,0,6);
    }
    return flakes;
  }

  function clayButterfly(){
    const {poses,groups}=window.gardenSculpt;
    const body=group(art);
    body.name='Clay butterfly';
    const parts=[body,group(body),group(body)];
    groups.forEach((meshes,i)=>{
      const pos=[],col=[],idx=[];
      for(const [hex,coords,indices] of meshes){
        const base=pos.length/3, pigment=new T.Color(hex);
        for(const value of coords)pos.push(value/10000);
        for(let j=0;j<coords.length;j+=3)col.push(pigment.r,pigment.g,pigment.b);
        for(const k of indices)idx.push(base+k);
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      const normal=geo.attributes.normal;
      for(let j=0;j<normal.count;j++){
        const d=.73+.42*(.36*normal.getX(j)+.72*normal.getY(j)+.58*normal.getZ(j));
        for(let k=0;k<3;k++)col[3*j+k]*=d;
      }
      geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
      parts[i].add(new T.Mesh(geo,mat));
    });
    body.scale.setScalar(3.15);
    return (time,flight)=>{
      const frame=Math.max(0,Math.floor(time*12))%poses.length;
      const [x,y,roll,flap]=poses[frame];
      const u=flight;
      body.position.set(-.46+.53*u+4*x,.51+4*y+.046*Math.sin(u*Math.PI),.24+.13*u);
      body.rotation.set(-.08,.16-.26*u,roll-.12);
      parts[1].rotation.y=-flap;
      parts[2].rotation.y=flap;
    };
  }
  const kit={clayButterfly,art,group,rand,pick,calligraphy,ball,stick,box,line,haze,shadow,base,mountains,cottage,child,blossom,tufts,snow,
    dark,wood,milk,gold,jade,tau,sin,cos,PI};
  const story=stories[id](kit);
  for(const [g,b] of batches){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(b.col,3));
    geo.setIndex(b.idx);g.add(new T.Mesh(geo,mat));
  }
  for(const src of models.values())src.dispose();
  batches.clear();models.clear();
  const staging={
        fields:[[.35,.36],[.06,.74],[.27,.43],[.49,.33]],
        ice:[[.39,.29],[.15,.37],[.07,.14],[.023,.18]],
        garden:[[.08,.58],[.3,.56],[.23,.44],[.22,.59]],
        moon:[[.31,.39],[.09,.53],[.09,.59],[.29,.5]],
        plum:[[.05,.55],[.24,.58],[.09,.72],[.22,.53]]
      }[id];
  function update(t,rise,take){
    root.visible=rise>.001;
    art.scale.set(.18+.82*rise,.0001+rise,.18+.82*rise);
    const values=story.keys.map((key,i)=>{
      if(!take.film)return state[key]/100;
      if(take.line<0){
        const intro=story.intro?.[i]||0;
        if(reduced)return intro;
        const end=Math.min(1,Math.max(0,(take.progress-.67)*3.15));
        return intro*(1-end*end*(3-2*end));
      }
      if(i!==take.line)return +(i<take.line);
      // Hold the change until the reader reaches the verb. The ice breaks
      // sharply on 忽, after the previous ringing sound has died away.
      const [begin,span]=staging[i];
      const u=reduced?1:Math.min(1,Math.max(0,(take.progress-begin)/span));
      return u*u*(3-2*u);
    });
    // A tap moves the control through the same intermediate poses as a drag.
    if(!take.film&&gesture){
      const progress=Math.min(1,(t-gesture.start)/gesture.duration);
      values[gesture.i]=gesture.a+(gesture.b-gesture.a)*progress*progress*(3-2*progress);
      if(progress===1)gesture=null;
    }else gesture=null;
    story.animate(t,...values);
    if(story.tint)mat.color.setRGB(...story.tint(values));
  }
  function shot(i,t,film,portrait){
    if(i<0)return [0,.31,0,.31,.08-.15*t,1,1];
    const [x,y,z,angle,yaw,push]=story.views[i];
    const zoom=film?push*(portrait?.92:1):Math.min(1.23,push*.82);
    return [x+(t-.5)*.05,y,z,angle+.09*(.5-t),yaw+.28*(t-.5),zoom*(1+.09*(t-.5)),film?1:0];
  }
  function dispose(){
    art.traverse(o=>{if(o.isMesh){disposables.add(o.geometry);disposables.add(o.material);}});
    for(const item of disposables)item.dispose();texture.dispose();
  }
  let gesture=null;
  function toggle(i,a,b,start){
    if(reduced)return;
    gesture={i,a:a/100,b:b/100,start,duration:story.keys[i]==='shatter'?.59:1.1};
  }
  return {root,shot,update,dispose,toggle,cancel(){gesture=null;}};
}
