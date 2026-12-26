// A jointed water buffalo and player, in the same units as the pop-up hills.
// The shoulders and hips govern alternating hoof steps. The reed follows the mouth.
function buildHerd(T,parent,glow,small){
  const group=new T.Group();parent.add(group);
  const vector=(...p)=>new T.Vector3(...p);
  const {PI,cos,sin}=Math;
  const ink=0x22292d,hide=0x514d4b,black=0x161919,ivory=0xffe6a2,
    skin=0xffbc83,red=0xbd311d,blue=0x143e52;
  const sphere=new T.SphereGeometry(1,small?14:22,small?10:14),paints=new Map();
  function joint(parent,x,y,z){
    const j=new T.Group();parent.add(j);j.position.set(x,y,z);return j;
  }
  function part(parent,geo,col,x,y,z){
    if(!paints.has(col))paints.set(col,new T.MeshStandardMaterial({color:col,roughness:.79}));
    const o=new T.Mesh(geo,paints.get(col));
    parent.add(o);o.position.set(x,y,z);return o;
  }
  function oval(g,x,y,z,w,h,d,c,angle=0){
    const piece=part(g,sphere,c,x,y,z);
    piece.scale.set(w,h,d);piece.rotation.z=angle;return piece;
  }
  function rod(g,a,b,r,s,c){
    const end=vector(...b),v=end.clone().sub(vector(...a)),mid=end.addScaledVector(v,-.5);
    const p=part(g,new T.CylinderGeometry(s,r,v.length(),small?8:12),c,...mid.toArray());
    p.quaternion.setFromUnitVectors(vector(0,1,0),v.normalize());
    return p;
  }
  function arc(g,points,r,c){
    const path=new T.CatmullRomCurve3(points.map(p=>vector(...p)));
    return part(g,new T.TubeGeometry(path,16,r,7,false),c,0,0,0);
  }
  const body=joint(group,0,.147,0);
  oval(body,-.018,.004,0,.172,.092,.078,hide,.02);
  oval(body,.084,.008,0,.086,.090,.079,hide);
  oval(body,.148,.011,0,.091,.064,.062,hide,-.32);
  oval(body,.158,-.026,0,.048,.066,.04,0x423b38,.48);
  const legs=[];
  for(const side of [-1,1])for(const dir of [-1,1]){
    const leg=joint(body,.116*dir,-.01,.046*side);
    oval(leg,0,-.008,0,.045,.068,.036,hide);
    const bend=dir===1?.009:-.017;
    rod(leg,[0,-.02,0],[bend,-.086,0],.027,.014,hide);
    const knee=joint(leg,bend,-.086,0);
    oval(knee,0,0,0,.016,.018,.016,hide);
    rod(knee,[0,0,0],[.005,-.042,0],.013,.009,hide);
    oval(knee,.009,-.045,0,.018,.009,.014,black);
    legs.push({leg,knee,offset:(dir===side?0:PI)+(side<0?.57:0)});
  }
  const tail=joint(body,-.177,.045,0);
  arc(tail,[[0,0,0],[-.03,-.028,.014],[-.044,-.104,.027],[-.06,-.127,.035]],.0045,hide);
  oval(tail,-.065,-.133,.035,.008,.025,.01,ink,-.48);
  const head=joint(body,.204,.003,0);
  oval(head,.02,.003,0,.067,.059,.056,hide,-.6);
  oval(head,.064,-.029,0,.05,.039,.046,0x6c5b52,-.52);
  oval(head,.09,-.045,0,.029,.023,.041,0x504140,-.5);
  for(const k of [-1,1]){
    oval(head,.11,-.044,k*.018,.006,.004,.005,black);
    oval(head,.046,.006,k*.05,.011,.009,.005,black);
    oval(head,.048,.01,k*.054,.0032,.0032,.002,0xfff4cd);
    oval(head,-.02,.012,k*.057,.036,.013,.021,hide,.45);
    const horn=Array.from({length:15},(_,i)=>{
      const u=i/14;return [-.011-.093*u,.04+.07*u*u-.022*sin(PI*u),k*(.038+.081*sin(u*1.85))];
    });
    for(let i=0;i<14;i++)rod(head,horn[i],horn[i+1],.018*(1-i/14),.018*(1-(i+1)/14),i<9?0x36332d:0xb39566);
  }
  arc(head,[[.083,-.066,.03],[.072,-.035,.044],[.083,-.01,.024],[.091,-.009,0],[.077,-.033,-.043]],.003,0xb57228);
  arc(body,[[.285,-.042,.042],[.232,-.054,.083],[.162,-.012,.09],[.104,.082,.073]],.0025,0x895229);
  const child=joint(body,-.023,.088,0);
  oval(child,0,0,0,.052,.029,.049,blue);
  const shins=[];
  for(const k of [-1,1]){
    const leg=joint(child,.023*k,.003,.027);
    rod(leg,[0,0,0],[.012*k,-.025,.05],.025,.019,blue);
    rod(leg,[.012*k,-.025,.05],[.018*k,-.049,.058],.021,.016,blue);
    rod(leg,[.018*k,-.048,.058],[.014*k,-.077,.061],.012,.009,skin);
    oval(leg,.014*k,-.078,.065,.011,.009,.017,skin);
    shins.push(leg);
  }
  const coat=joint(child,0,.006,0);
  oval(coat,0,.044,0,.05,.061,.038,red,-.09);
  oval(coat,0,.013,0,.055,.011,.04,0xe6a43e);
  arc(coat,[[-.025,.089,.014],[.004,.071,.034],[.024,.089,.014]],.005,ivory);
  oval(coat,.008,.13,0,.047,.052,.045,skin);
  oval(coat,-.002,.15,-.006,.05,.044,.048,0x221d1b);
  oval(coat,-.014,.187,-.011,.025,.024,.024,black);
  oval(coat,-.011,.176,-.009,.026,.006,.025,red);
  oval(coat,-.034,.135,.021,.014,.024,.018,black);
  oval(coat,-.033,.129,.025,.01,.012,.009,skin);
  for(const x of [.008,.038]){
    oval(coat,x,.13,x===.008?.044:.035,.003,.004,.003,black);
    oval(coat,x-.006,.12,x===.008?.043:.036,.007,.004,.004,0xef8861);
  }
  const pipe=joint(coat,.025,.112,.047);
  rod(pipe,[-.046,0,0],[.149,0,0],.0055,.005,0x834217);
  for(let i=0;i<7;i++)oval(pipe,.014+i*.016,0,.004,.002,.002,.002,black);
  for(const x of [-.042,.135,.144])rod(pipe,[x,0,0],[x+.003,0,0],.0059,.0059,ivory);
  const tie=joint(pipe,.132,0,0);
  rod(tie,[0,0,0],[0,-.022,0],.001,.001,red);
  rod(tie,[0,-.021,0],[0,-.049,0],.003,.007,red);
  for(const k of [-1,1]){
    const elbow=[k*.057,.062,.048],wrist=[k<0?.022:.087,.11,.05];
    rod(coat,[k*.029,.077,0],elbow,.021,.023,red);
    rod(coat,elbow,wrist,.022,.013,red);
    oval(coat,...wrist,.012,.012,.011,skin);
  }
  // One indexed draw per joint. Bake the local transforms, normals and
  // colours, retaining the separate knees, horns on head, reed and tassel.
  const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.79});
  const normal=new T.Matrix3(),v=vector();
  function bind(j){
    const positions=[],normals=[],rgb=[],index=[];
    for(const part of [...j.children]){
      if(part.isGroup){bind(part);continue;}
      part.updateMatrix();normal.getNormalMatrix(part.matrix);
      const g=part.geometry,attrs=g.attributes,base=positions.length/3,col=part.material.color;
      for(let i=0;i<attrs.position.count;i++){
        v.fromBufferAttribute(attrs.position,i).applyMatrix4(part.matrix);
        positions.push(v.x,v.y,v.z);
        v.fromBufferAttribute(attrs.normal,i).applyNormalMatrix(normal);
        normals.push(v.x,v.y,v.z);rgb.push(col.r,col.g,col.b);
      }
      for(const a of g.index.array)index.push(base+a);
      j.remove(part);if(g!==sphere)g.dispose();
    }
    if(!index.length)return;
    const geo=new T.BufferGeometry();
    for(const [key,values] of [['position',positions],['normal',normals],['color',rgb]])
      geo.setAttribute(key,new T.Float32BufferAttribute(values,3));
    geo.setIndex(index);j.add(new T.Mesh(geo,cloth));
  }
  bind(group);sphere.dispose();
  paints.forEach(p=>p.dispose());
  glow(group,0,.004,0,.58,.23,[[0,'#24271dd9'],[.62,'#29301ba8'],[1,'#38361100']],true);
  function update(t,state){
    const stride=sin(t*.43),pace=t*3.9;
    group.position.set(-.224+.058*stride+state.path*.0016,.101,.37+.012*stride);
    group.rotation.y=-.29+.05*sin(t*.5);
    body.position.y=.147+.0035*sin(pace*2);
    head.rotation.z=-.066+.066*sin(pace);
    tail.rotation.x=.36*sin(t*1.55);tail.rotation.z=.15*cos(t*1.55);
    for(const {leg,knee,offset} of legs){
      leg.rotation.z=.122*sin(pace+offset);knee.rotation.z=-.27*Math.max(0,cos(pace+offset));
    }
    child.rotation.y=state.side?.25:1.24;
    coat.rotation.z=(state.side?.104:0)+.024*sin(pace);
    shins[0].rotation.x=state.side?.14*sin(pace):0;
    shins[1].rotation.x=state.side?-.16*cos(pace):0;
    pipe.rotation.z=.024*sin(5*t);tie.rotation.z=.22*sin(3*t);
  }
  return {group,update};
}
