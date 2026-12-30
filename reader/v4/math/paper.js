// Surfaces stay in book units. Only the lattice and its occupants use cell units.
function paperExtension(T,bridge,anchor,geometry,own){
  const {reading,gl,sun,leaves}=bridge,sm=gl.shadowMap;
  const old={enabled:sm.enabled,autoUpdate:sm.autoUpdate,type:sm.type,shadow:sun.shadow,cast:sun.castShadow};
  const group=new T.Group();
  group.name='Math3D.Receivers';
  reading.add(group);
  const object=(parent,geo,mat,x=0,y=0,z=0)=>{
    const o=new T.Mesh(geo,mat);
    o.position.set(x,y,z);parent.add(o);return o;
  };
  const u=anchor.scale.x,surface=anchor.position.y;
  sm.enabled=true;sm.type=bridge.software?T.BasicShadowMap:T.PCFSoftShadowMap;sm.autoUpdate=false;
  sun.castShadow=true;sun.shadow=old.shadow.clone();
  const shadow=sun.shadow,sz=innerWidth<700?512:1024;
  shadow.mapSize.set(sz,sz);
  Object.assign(shadow.camera,{left:-2.4,right:2.4,bottom:-2.4,top:2.4,near:.04,far:8});
  shadow.camera.updateProjectionMatrix();
  shadow.bias=-.00024;shadow.normalBias=.001;
  // Share the source vertex buffers, including the book's gutter. These
  // receivers never own (or dispose) a single page texture or geometry.
  const receiver=own(new T.ShadowMaterial({opacity:.34,depthWrite:false,polygonOffset:true,
    polygonOffsetFactor:-1,polygonOffsetUnits:-1,color:0x291c12}));
  const sheets=leaves.map(leaf=>{
    const o=object(group,leaf.obj.geometry,receiver);
    o.frustumCulled=false;o.receiveShadow=true;o.renderOrder=-4;
    return o;
  });
  const plane=own(new T.PlaneGeometry(9,7));
  const table=object(group,plane,own(new T.MeshBasicMaterial({colorWrite:false})));
  table.rotation.x=-Math.PI/2;table.renderOrder=-10;
  const catcher=object(group,plane,receiver);
  catcher.rotation.x=-Math.PI/2;catcher.receiveShadow=true;catcher.renderOrder=-4;
  const shelf=new T.Group();
  anchor.add(shelf);
  const box=own(new T.BoxGeometry()),brass=own(new T.MeshStandardMaterial({color:0xdba967,roughness:.35,metalness:.39}));
  const enamel=own(new T.MeshStandardMaterial({color:0x327868,roughness:.43}));
  function beam(x,y,z,w,h,d,mat=brass){
    const o=object(shelf,box,mat,x,y,z);o.scale.set(w,h,d);
    o.castShadow=o.receiveShadow=true;return o;
  }
  // Open brass rim and two actual feet on the wood beyond the fore edge.
  const reach=surface/u;
  for(const side of [-1,1]){
    beam(0,-.012,side*3,6.05,.032,.042);
    beam(side*3,-.012,0,.042,.032,6);
    beam(2.76,-reach/2-.01,side*2.78,.24,reach-.02,.24,enamel);
    beam(2.76,-reach+.028,side*2.78,.32,.056,.32);
  }
  beam(2.46,-.058,0,1.1,.097,6,enamel);
  beam(2.46,-.013,0,1.1,.017,6,own(new T.MeshStandardMaterial({color:0xc8e2d6})));
  // The spare block is draggable but not counted in the pupil's construction.
  const stock=object(group,geometry,own(new T.MeshStandardMaterial({color:0x48bca5,roughness:.36})),1.42,u/2,.28);
  stock.name='Math3D.Supply';stock.rotation.y=.18;
  stock.castShadow=stock.receiveShadow=true;
  const plus=own(new T.MeshBasicMaterial({color:0xfff9e4}));
  for(const [w,d] of [[.45,.08],[.08,.45]])object(stock,box,plus,0,.502,0).scale.set(w,.007,d);
  const ink=document.createElement('canvas');ink.width=ink.height=96;
  const g=ink.getContext('2d');
  g.shadowBlur=9;g.shadowColor='#24170f';g.fillStyle='#24170f';g.fillRect(16,16,64,64);
  const patch=object(group,own(new T.PlaneGeometry(u*1.48,u*1.48)),own(new T.MeshBasicMaterial({
    map:own(new T.CanvasTexture(ink)),transparent:true,opacity:.52,depthWrite:false})),stock.position.x,.0009,stock.position.z);
  patch.rotation.set(-Math.PI/2,stock.rotation.y,0,'YXZ');
  // Short plinths under both alternatives, so no example floats off the page.
  const trays=[0,1].map(()=>{
    const o=object(anchor,box,enamel);o.castShadow=o.receiveShadow=true;o.visible=false;
    return o;
  });
  function support(i,list,dx,dz){
    const {lo,span}=bounds(list),tray=trays[i];
    tray.position.set(lo[0]+span[0]/2-3+dx,-reach/2,lo[2]+span[2]/2-3+dz);
    tray.scale.set(span[0]+.09,reach,span[2]+.09);
    tray.visible=true;
  }
  function show(t,visible,changed=true){
    if(!changed&&shelf.visible===visible&&stock.visible===visible)return;
    for(const tray of trays)tray.visible=false;
    sheets.forEach((o,i)=>o.visible=leaves[i].obj.visible);
    shelf.visible=stock.visible=patch.visible=visible&&t>0;
    shelf.scale.set(t,t,t);
    stock.scale.setScalar(t*u);stock.position.y=t*u/2;patch.scale.setScalar(t);
    sm.needsUpdate=true;
  }
  function dispose(){
    reading.remove(group);
    shadow.dispose();sun.shadow=old.shadow;sun.castShadow=old.cast;
    Object.assign(sm,{enabled:old.enabled,type:old.type,autoUpdate:old.autoUpdate,needsUpdate:true});
  }
  return {show,stock,support,dispose,hideStock(){stock.visible=patch.visible=false;}};
}
