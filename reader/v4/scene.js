// Scene coordinates are measured in page widths, y points up from the desk.
const canvas = $('scene'), plain = $('plain');
const stage = new THREE.Scene(), eye = new THREE.PerspectiveCamera(34, 1, .08, 35);
const ray = new THREE.Raycaster(), cache = new Map();
let viewBlend=0, quality='standard';
try {quality=localStorage.getItem('library.quality')||quality;}catch{}
const qualityLevels={fluid:[1,1280],standard:[2,2300],high:[3,3380]};
function paperDepth(b) {
  // One leaf per two printed sides, 0.105 mm stock at a trim width of 185 mm.
  // A small minimum keeps thin workbooks legible at desk scale.
  return .024+Math.ceil(b.total/2)*.105/185;
}
// Account for the reinforced binding and make the spines usable touch targets.
const displayHeight=b=>.108+.66*paperDepth(b);
const thickness=b=>displayHeight(b)+.012;
let renderer, unit, middle, currentHover, hoverAmount = 0;
try {
  renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.localClippingEnabled=true;
} catch (_) {
  canvas.hidden = true;
  plain.hidden = false;
}
const frame = renderer ? canvas : plain;
const portrait = () => innerWidth <= innerHeight;
const single = () => portrait() || (innerWidth < 720 && innerWidth/innerHeight<1.32);
function size() {
  if (!renderer) return;
  const [maxRatio,maxSize]=qualityLevels[quality]||qualityLevels.standard;
  renderer.setPixelRatio(Math.min(devicePixelRatio,maxRatio,maxSize/Math.max(innerWidth,innerHeight)));
  renderer.setSize(innerWidth,innerHeight,false);
}
function camera(zoom,coverLift=0,travel=1) {
  const w=innerWidth,h=innerHeight, small=h<=460;
  const placed=smooth((travel-.12)/.82);
  const stack=portrait()?Math.min(w*.451,h*.247):Math.min(w*.216,h*.407);
  const resting=mix(stack,portrait()?Math.min(w*.52,h*.305):Math.min(w*.211,h*.392),placed);
  const reading=Math.min((w-(single()?22:52))/(single()?1:2),(h-(small?128:162))/D);
  unit=mix(resting,reading,zoom)*(1-.045*coverLift);
  const center=portrait()?mix(.461,.477,placed):mix(.626,.557,placed);
  middle=mix(h*center,h*.5-(small?2:5),zoom);
  const tilt=mix(1.393,Math.PI/2,viewBlend);
  const angle=mix(mix(.435,.89,placed),tilt,zoom)+.061*coverLift*(1-viewBlend);
  const r=mix(5.7,8.5+viewBlend*16,zoom)+2*coverLift;
  eye.aspect=w/h;
  eye.fov=360/Math.PI*Math.atan(h/(2*r*unit));
  eye.position.set(0,r*Math.sin(angle),r*Math.cos(angle));
  eye.lookAt(0,0,0);
  eye.updateProjectionMatrix();
  eye.projectionMatrix.elements[9]=2*middle/h-1;
  eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
  eye.updateMatrixWorld();
}
function releaseTexture(key,entry){
  entry.retired=true;
  entry.map.dispose();
  if(entry.url)URL.revokeObjectURL(entry.url);
  cache.delete(key);
}
function texture(b,n) {
  const key=b.code+'/'+n;
  if(cache.has(key)) {
    const item=cache.get(key);
    cache.delete(key);
    cache.set(key,item);
    return item;
  }
  if(!b.pages.includes(n)) throw Error('未收录的电子页 '+n);
  const image=new Image(), map=new THREE.Texture(image);
  // Filter printed ink in the source (sRGB) space. Averaging in linear
  // light first washes out the thin strokes of small Chinese characters.
  map.colorSpace=THREE.NoColorSpace;
  map.anisotropy=renderer ? Math.min(6,renderer.capabilities.getMaxAnisotropy()) : 1;
  const result={map,cover:n===1};
  const url=b.pdf?localBooks.raster(b.pdf,n,result):src(n,b);
  result.ready=Promise.resolve(url).then(async value=>{
    if(result.retired)return;
    image.src=value;
    await image.decode();
    if(!result.retired)map.needsUpdate=true;
  }).catch(err=>{
    if(cache.get(key)===result)releaseTexture(key,result);
    throw err;
  });
  cache.set(key,result);
  for(const [id,entry] of cache) {
    if(cache.size<=books.length+8) break;
    if(!entry.cover)releaseTexture(id,entry);
  }
  return result;
}
function prepare(b,ns) {
  return Promise.all(ns.map(n=>texture(b,n).ready));
}
function painted(w,h,paint) {
  const el=document.createElement('canvas');
  el.width=w;el.height=h;
  paint(el.getContext('2d'));
  const map=new THREE.CanvasTexture(el);
  map.colorSpace=THREE.SRGBColorSpace;
  return map;
}
// Seeded fine fibre pattern, bound to page UVs rather than the screen.
const fibers=painted(512,512,c=>{
  let seed=912;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  c.fillStyle='#fff';c.fillRect(0,0,512,512);
  for(let i=0;i<16000;i++){
    c.fillStyle=i%2?'#8859202b':'#4a341029';
    c.fillRect(rand()*512,rand()*512,.8+rand()*4,.35+rand());
  }
});
fibers.wrapS=fibers.wrapT=THREE.RepeatWrapping;
const edgeMap=painted(256,256,ctx=>{
  ctx.fillStyle='#ffefd2';ctx.fillRect(0,0,256,256);
  for(let i=0;i<64;i++){
    ctx.fillStyle=i%5?'#d9c4a5':'#af9472';ctx.fillRect(0,i*4,256,i%3?1:2);
  }
  const gradient=ctx.createLinearGradient(0,0,0,256);
  gradient.addColorStop(0,'#5f321077');gradient.addColorStop(.28,'#fff3de2b');
  gradient.addColorStop(.82,'#a975320a');gradient.addColorStop(1,'#55280588');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,256,256);
});
const shadowMap=painted(512,700,c=>{
  for(const [blur,dx,dy,a] of [[30,8,23,.58],[7,2,6,.78]]) {
    c.shadowColor='rgba(40,17,3,'+a+')';
    c.shadowBlur=blur;c.shadowOffsetX=dx;c.shadowOffsetY=dy;
    c.fillStyle='#301805';c.fillRect(56,67,400,566);
  }
});
function drop(parent) {
  const obj=new THREE.Mesh(new THREE.PlaneGeometry(1.28,1.75),
      new THREE.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false}));
  obj.rotation.x=-Math.PI/2;
  parent.add(obj);
  return obj;
}
function block(parent) {
  const group=new THREE.Group();
  parent.add(group);
  const binding=new THREE.Mesh(new THREE.BoxGeometry(1.009,.006,D+.012),
      new THREE.MeshBasicMaterial());
  const paper=new THREE.Mesh(new THREE.BoxGeometry(.994,1,D-.004,NX,1,1),
      new THREE.MeshBasicMaterial({map:edgeMap}));
  binding.position.y=.004;
  group.add(binding,paper);
  const position=paper.geometry.attributes.position;
  const original=position.array.slice();
  return {group, place(x,b,height,curved=false){
    group.visible=true;
    group.position.x=x;
    binding.material.color.set(b.color);
    // The edge cannot extend past the low point of a curved leaf at the hinge.
    for(let i=0;i<position.count;i++){
      const d=Math.abs(x+original[i*3]);
      const upper=curved ? pageHeight(d,height)-.0015 : .006+height;
      position.setY(i,original[i*3+1]>0?upper:.006);
    }
    position.needsUpdate=true;
  }};
}
// The same indexed grid is used for both sides. Looking through the back
// reverses the local u coordinate, so use mirrored UVs for that material.
function sheet(parent,back=false) {
  const data=grid(null,null),geometry=new THREE.BufferGeometry();
  const colors=new Float32Array(data.pos.length);
  if(back) for(let k=0;k<data.uv.length;k+=2) data.uv[k]=1-data.uv[k];
  for(const [name,a,width] of [['position',data.pos,3],['uv',data.uv,2],['color',colors,3]])
    geometry.setAttribute(name,new THREE.BufferAttribute(a,width));
  geometry.setIndex(data.idx);
  const material=new THREE.MeshBasicMaterial({vertexColors:true,side:back?THREE.BackSide:THREE.FrontSide});
  const gloss={value:0},grain={value:0};
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{paperFibre:{value:fibers},gloss,grain});
    shader.fragmentShader='uniform sampler2D paperFibre; uniform float gloss; uniform float grain;\n'+
      shader.fragmentShader.replace('#include <colorspace_fragment>',`
        vec2 uvInk=vMapUv;
        gl_FragColor.rgb*=mix(vec3(1.),texture2D(paperFibre,uvInk*vec2(2.,3.)).rgb,grain);
        float sheen=uvInk.y-uvInk.x*.35-.42+gloss*.13;
        gl_FragColor.rgb+=vec3(1.,.96,.86)*gloss*.072*exp(-35.*sheen*sheen);
      `);
  };
  const obj=new THREE.Mesh(geometry,material);
  obj.frustumCulled=false;
  parent.add(obj);
  function updatePage(b,n,style,side=1,shade=0) {
    obj.visible=true;
    material.map=(b.lessons&&liftedInk.get(n))||texture(b,n).map;
    gloss.value=style==='cover'?.85:0;
    grain.value=style==='cover'?.11:.19*(1-viewBlend);
    for(let k=0;k<data.pos.length;k+=3){
      const u=(k/3%(NX+1))/NX,v=Math.floor(k/3/(NX+1))/NZ;
      const d=side===1?u:1-u;
      let a=1;
      if(style==='cover'){
        // Thin laminated hinge, a shallow crease and a slightly raised outer corner.
        const fold=Math.exp(-Math.pow((d-.036)/.014,2));
        data.pos[k+1]=.011+paperDepth(b)+.005*Math.sin(d*Math.PI)-.003*fold+.006*d**6*v**6;
        const light=.065*Math.exp(-Math.pow((.35*d+v-.37)/.21,2));
        a=.972-.26*Math.exp(-d*132)-.14*fold+.09*Math.exp(-Math.pow((d-.054)/.014,2))-.07*v+light;
      } else if(style==='turn'){
        const ny=data.normal[k+1]*(back?-1:1);
        a=.82+.18*Math.abs(ny)-.09*Math.sin(d*Math.PI)*Math.abs(data.normal[k])-.11*Math.exp(-d*21);
      } else {
        a=1-(1-.82*viewBlend)*(.235*Math.exp(-d*41)+.058*Math.exp(-d*10))-shade*Math.exp(-d*3.2);
        // Both stacks meet at a common binding, independent of page count.
        const h=data.pos[k+1];
        data.pos[k+1]=mix(.014,h-.82*viewBlend*profile(d),smooth(d/.108));
      }
      colors[k]=a;colors[k+1]=a*.994;colors[k+2]=a*(style==='cover'?.954:.983);
    }
    geometry.attributes.position.needsUpdate=true;
    geometry.attributes.color.needsUpdate=true;
  }
  return {obj,data,updatePage,gloss};
}
// A curved glued binding, with a legible imprint and a continuous linen edge.
// The long edge faces the reader. The cover and the binding pick the same book.
function bindingMesh(b) {
  const ink=painted(1536,144,g=>{
    const stain=g.createLinearGradient(0,0,0,144);
    const colors={yw:['#984222','#c46135','#843219'],sx:['#16425a','#287594','#14374a'],kx:['#123732','#236151','#112f2b']};
    const [mid,lit,dark]=colors[b.key]||[b.color,b.color,'#201812'];
    [dark,lit,mid,mid,dark].forEach((tone,i)=>stain.addColorStop([0,.12,.33,.72,1][i],tone));
    g.fillStyle=stain;g.fillRect(0,0,1536,144);
    for(let x=0;x<1536;x+=3){g.fillStyle=x%4?'#17130711':'#fff5c50e';g.fillRect(x,0,1,144);}
    g.fillStyle='#f6ce87';
    for(const x of [82,95,1388,1401])g.fillRect(x,0,5,144);
    g.fillRect(171,70,250,3);g.fillRect(1090,70,220,3);
    g.shadowColor='#140c03';g.shadowOffsetY=3;g.shadowBlur=2;
    g.fillStyle='#fff2c9';g.font='bold 87px '+serif;g.textAlign='center';
    g.fillText(b.subject.split('').join(' '),595,101);
    g.font='600 57px '+serif;
    g.fillText(b.lessons?'微 观 世 界':'五年级 · 下册',890,94,335);
  });
  const geometry=new THREE.PlaneGeometry(D+.008,1,6,20);
  const p=geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const h=p.getY(i),z=p.getX(i);
    p.setXYZ(i,-.498-.018*Math.sqrt(Math.max(0,1-4*h*h)),h,z);
  }
  p.needsUpdate=true;
  geometry.computeVertexNormals();
  const spine=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({map:ink,side:THREE.DoubleSide}));
  spine.userData.book=b;
  return spine;
}
function fitBinding(spine,b) {
  spine.scale.y=paperDepth(b)+.011;
  spine.position.y=spine.scale.y*.5;
}
const models=books.map(b=>{
  const root=new THREE.Group(),body=block(root),top=sheet(root),shadow=drop(stage);
  const spine=bindingMesh(b);
  fitBinding(spine,b);
  body.place(0,b,paperDepth(b));
  root.add(spine);
  flat(top.data,1,0);
  top.obj.position.x=-.5;
  top.obj.userData.book=b;
  stage.add(root);
  return {b,root,top,shadow,body,spine};
});
const sun=new THREE.DirectionalLight(0xffecd3,2.1);
sun.position.set(-1,3,-1);
stage.add(sun,new THREE.AmbientLight(0xffeddb,1.55));
function pick(x,y) {
  if(!renderer)return books.find(b=>document.elementFromPoint(x,y)?.dataset.key===b.key);
  ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},eye);
  const targets=models.filter(m=>m.root.visible).flatMap(m=>[m.top.obj,m.spine]);
  return ray.intersectObjects(targets,false)[0]?.object.userData.book;
}
// The support height is the sum of the closed books underneath, in page widths.
// The slight irregularity belongs to each volume, not a fan laid out on the table.
function rest(i) {
  const x=(portrait()?.448:.245)-.5;
  const height=books.slice(i+1).reduce((sum,b)=>sum+thickness(b),0);
  return {x:x*innerWidth/unit+[-.006,.023,-.014][i%3],
    z:[-.018,.026,0][i%3],y:height,spin:[1.255,1.304,1.256][i%3]};
}
function plainImage(b,n,x,y,spin=0) {
  const el=document.createElement('img');
  el.src=b.pdf?texture(b,n).url:src(n,b);el.dataset.key=b.key;el.alt=b.subject+'第'+n+'张';
  Object.assign(el.style,{width:unit+'px',left:x+'px',top:y+'px',
    transform:'translate(-50%,-50%) rotate('+spin+'rad)'});
  plain.prepend(el);
  return el;
}
function drawDesk(chosen=null,travel=0,zoom=0) {
  camera(zoom,0,travel);
  reading.visible=false;
  if(!renderer) plain.replaceChildren();
  const index=books.indexOf(chosen);
  const shift=smooth((travel-.115)/.75);
  const liftGroup=smooth(travel/.18)*(1-smooth((travel-.744)/.22));
  const settle=smooth((travel-.76)/.21);
  const takeoff=smooth((travel-.10)/.25),land=smooth((travel-.67)/.30);
  const clearance=portrait()?smooth((travel-.29)/.46):zoom;
  models.forEach(({b,root,top,shadow},i)=>{
    const p=rest(i),active=chosen===b, above=i<index;
    const hover=hoverAmount*(1-smooth(travel/.13));
    const nudge=currentHover===b ? hover : 0;
    const raised=i<books.indexOf(currentHover)?hover:0;
    const lift=active?takeoff*(1-land):0;
    const x=(active?mix(p.x,0,shift):p.x-clearance*(innerWidth/unit+1.3)-.102*smooth(travel))+.061*nudge;
    // Push the remaining books aside as the bottom book slides across the wood.
    const slide=active?0:smooth((travel-.08)/.56);
    const z=(active?mix(p.z,0,shift):p.z-.05*slide)+.036*nudge;
    const spin=p.spin*(active?1-smooth((travel-.35)/.55):1);
    const base=active?p.y*(1-land):p.y-(above?thickness(chosen)*settle:0);
    const y=base+.098*lift+.015*nudge+.026*raised+(above?.239*liftGroup:0);
    root.visible=shadow.visible=active||clearance<.99;
    if(!root.visible)return;
    if(!renderer){
      const cover=plainImage(b,1,innerWidth*.5+x*unit,middle+z*unit*.8-y*unit,-spin);
      const compression=1-.5*(active?1-shift:1);
      const edge=Math.round(unit*displayHeight(b)*(active?1-shift:1));
      cover.style.transform='translate(-50%,-50%) scaleY('+compression+') rotate('+(-spin)+'rad)';
      cover.style.boxShadow='-'+edge*1.8+'px 0 '+b.color+', -'+(edge*2.1)+'px 0 14px #291608a0';
      return;
    }
    const bodyHeight=paperDepth(b)+.011;
    root.scale.y=mix(displayHeight(b)/bodyHeight,1,active?smooth((travel-.32)/.6):0);
    root.position.set(x,y,z);
    root.rotation.set(-.044*lift,spin,.034*lift);
    const liftOff=y-base;
    shadow.position.set(x+.13*liftOff,.001+base*(active?1-shift:1),z+.16*liftOff);
    shadow.rotation.set(-Math.PI/2,spin,0,'YXZ');
    shadow.material.opacity=.87-.45*lift-.12*nudge-(above?.39*liftGroup:0);
    shadow.scale.setScalar(1.036+.12*lift);
    if(!top.obj.material.map) top.updatePage(b,1,'cover');
    top.gloss.value=.74+.52*lift+.26*nudge;
  });
  renderer?.render(stage,eye);
}

const reading=new THREE.Group(), stacks=[block(reading),block(reading)];
const pads=[drop(reading),drop(reading)], leaves=[sheet(reading),sheet(reading)];
const front=sheet(reading), reverse=sheet(reading,true);
stage.add(reading);
const screenEdge=[new THREE.Plane(new THREE.Vector3(1,0,0),.5)];
function pageHeight(d,depth) {
  return mix(.014,depth+.008+(1-.82*viewBlend)*profile(d),smooth(d/.108));
}
function showPage(b,slot,n,side,depth,shade) {
  if(!n) return;
  const leaf=leaves[slot],block=stacks[slot],shadow=pads[slot];
  block.place(side*.5,b,depth,n!==1);
  shadow.visible=true;
  shadow.position.set(side*.5,.0005,0);
  shadow.material.opacity=.65;
  flat(leaf.data,side,depth+.008);
  leaf.updatePage(b,n,n===1?'cover':'page',side,shade);
}
// Project each curved row along the light direction onto the two leaves.
// Soft edges get wider the further the moving sheet rises above the paper.
function shadeFold(amount) {
  for(let j=0;j<=NZ;j++) {
    const row=(NX+1)*j;
    let lo=0,hi=0,lift=0;
    for(let i=0;i<=NX;i++){
      const k=(row+i)*3,y=front.data.pos[k+1];
      const x=front.data.pos[k]+.32*y;
      lo=Math.min(lo,x);hi=Math.max(hi,x);lift=Math.max(lift,y);
    }
    const blur=.014+lift*.135;
    for(const leaf of leaves) {
      if(!leaf.obj.visible)continue;
      const color=leaf.obj.geometry.attributes.color;
      for(let i=0;i<=NX;i++) {
        const k=(row+i)*3,x=leaf.data.pos[k];
        const factor=1-.29*amount*smooth(.5+Math.min(x-lo,hi-x)/blur);
        for(let c=0;c<3;c++)color.array[k+c]*=factor;
      }
      color.needsUpdate=true;
    }
  }
}
function drawRead(b,from,to=null,p=0) {
  // Leave room for a rigid cover standing upright above the page block.
  const lifting=to&&(from[0]===1||to[0]===1||from[0]===b.total||to[0]===b.total);
  camera(1,lifting?Math.sin(Math.PI*p)**2:0);
  if(!renderer) {
    plain.replaceChildren();
    const pages=to&&p>=.5?to:from;
    pages.forEach((n,i)=>plainImage(b,n,innerWidth/2+unit*(i-(pages.length-1)/2),middle));
    return;
  }
  for(const m of models) m.root.visible=m.shadow.visible=false;
  reading.visible=true;
  for(const i of [0,1]) {
    stacks[i].group.visible=pads[i].visible=leaves[i].obj.visible=false;
  }
  front.obj.visible=reverse.obj.visible=false;
  const backwards=to&&to[0]<from[0];
  // Evaluate the same trajectory in reverse, including asymmetric page counts.
  const a=backwards?to:from, c=backwards?from:to, t=backwards?1-p:p;
  const closed=a.length===1, end=c&&c.length===1;
  const rightOnly=closed&&(!c||end);
  const bend=c?Math.sin(Math.PI*t):0;
  const fraction=(mix(a[0],c?c[0]:a[0],t)-1)/Math.max(1,b.total-1);
  const depth=paperDepth(b);
  const leftDepth=.002+(depth-.004)*fraction,rightDepth=depth-leftDepth;
  const left=a.length===2?a[0]:null;
  const right=c?c[c.length-1]:a[a.length-1];
  if(rightOnly) {
    // A narrow viewport shows just one face. The hinge sits on the left edge.
    reading.position.x=-.5;
    showPage(b,1,right,1,!c&&right===b.total?depth:rightDepth,.14*bend);
  } else {
    // The hinge travels to the centre of the spread when the front cover opens.
    reading.position.x=mix(closed?-.5:0,end?.5:0,t);
    showPage(b,0,left,-1,leftDepth,.18*bend*t);
    showPage(b,1,end?null:right,1,rightDepth,.18*bend*(1-t));
  }
  if(c) {
    const face=a[a.length-1],back=c[0];
    const cover=face===1||(!b.lessons&&!b.sample&&back===b.total);
    deform(front.data,t,1,rightDepth+.012,leftDepth+.012,cover);
    for(let k=0;k<front.data.pos.length;k+=3){
      const u=(k/3%(NX+1))/NX;
      const h=mix(rightDepth+.012,leftDepth+.012,t);
      // Blend the cover's hinge into the same surface used on the desk.
      if(face===1)front.data.pos[k+1]-=profile(u)*(1-bend*.8)*(1-t);
      const x=front.data.pos[k];
      const under=pageHeight(Math.abs(x),x<0?leftDepth:rightDepth);
      front.data.pos[k+1]=Math.max(under+.002,front.data.pos[k+1]-(h-.018)*(1-smooth(u/.108)));
    }
    reverse.data.pos.set(front.data.pos);
    reverse.data.normal.set(front.data.normal);
    front.updatePage(b,face,'turn');
    reverse.updatePage(b,back,'turn');
    shadeFold(bend);
    for(const leaf of [front,reverse]){
      leaf.obj.material.clippingPlanes=rightOnly ? screenEdge : null;
    }
  }
  renderer.render(stage,eye);
}
