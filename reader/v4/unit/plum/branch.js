// An ink stroke traced in space. Taper the tube, lift from the paper in depth,
// and let each blossom open from a bud independently of the snow.
function plumObjects({T,group,V,texture,mesh,mat,plane,own,rand,view,small,S}){
  const {sin,cos,PI}=Math;
  const paint=texture(1024,650,(c,w,h)=>{
    c.fillStyle='#fff8e5';c.fillRect(0,0,w,h);
    c.strokeStyle='#ad854d';c.lineWidth=2;c.strokeRect(14,14,w-28,h-28);
    c.lineWidth=4;c.strokeRect(21,21,w-42,h-42);
    for(let j=0;j<8500;j++){
      c.fillStyle=j%2?'#815a3310':'#b4804512';c.fillRect(rand()*w,rand()*h,rand()*21,1);
    }
    function brush(x,y,a,len,d,k){
      const X=x+len*cos(a),Y=y+len*sin(a);
      c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+X)*.5+8,(y+Y)*.5-8,X,Y);
      c.strokeStyle=k>3?'#39312af2':'#2d241db5';c.lineWidth=d;c.stroke();
      if(k>0){
        brush(X,Y,a+(rand()-.46),len*.84,d*.72,k-1);
        if(k>1)brush(X,Y,a+(rand()>.45?1:-1)*(.62+.32*rand()),len*.62,d*.48,k-2);
      }
      if(k<3&&rand()>.23){
        for(let i=0;i<5;i++){
          c.fillStyle=['#b11731ea','#912336de','#ec3a40aa'][i%3];
          c.beginPath();c.arc(X+10*cos(1.257*i),Y+10*sin(1.257*i),10+rand()*4,0,2*PI);c.fill();
        }
        c.fillStyle='#f5c390';c.fillRect(X-3,Y-3,7,7);
      }
    }
    brush(33,607,-.81,201,32,7);brush(977,59,2.35,124,14,5);
    c.fillStyle='#a33228';c.fillRect(87,164,32,49);c.fillStyle='#fff8e5';c.font='24px serif';
    c.fillText('墨',91,185);c.fillText('梅',91,208);
  });
  const scroll=group(view),silk=group(view);
  const sheet=plane(scroll,paint,1.69,1.056,25);
  const rail=own(new T.CylinderGeometry(.034,.034,1.18,20)),cap=own(new T.CylinderGeometry(.042,.042,.054,20));
  const rollers=[-1,1].map(side=>{
    const g=group(scroll);
    mesh(g,rail,mat(0x47261b),26);
    for(const s of [-1,1])mesh(g,cap,mat(0xbd9655),27).position.y=s*.545;
    return g;
  });
  const clothGeo=own(new T.PlaneGeometry(1,1,38,32));
  const linen=texture(620,620,c=>{
    c.fillStyle='#fffdf5';c.fillRect(0,0,620,620);
    for(let i=0;i<620;i+=3){
      c.fillStyle=i%6?'#83624b26':'#c49f7030';c.fillRect(i,0,1,620);c.fillRect(0,i,620,1);
    }
    c.lineWidth=5;c.strokeStyle='#ba9c7c';c.strokeRect(12,12,596,596);
    c.setLineDash([8,5]);c.lineWidth=3;c.strokeRect(26,26,568,568);c.setLineDash([]);
    c.strokeStyle='#594035';c.lineWidth=8;
    for(const path of ['M40 580Q150 366 260 354T482 193','M177 395Q179 328 141 258','M321 344Q402 367 467 319']){
      c.stroke(new Path2D(path));c.lineWidth=4;
    }
    for(const [x,y,r] of [[141,258,1],[186,303,.55],[238,361,1.2],[337,327,.8],[379,286,1.06],[482,193,.77],[467,319,.54],[130,470,.72]]){
      c.save();c.translate(x,y);c.scale(r,r);
      for(let j=0;j<5;j++){
        c.rotate(PI*.4);c.fillStyle='#ab1328';c.beginPath();c.ellipse(0,-25,20,24,0,0,PI*2);c.fill();
        c.strokeStyle='#fa6b6e9e';c.lineWidth=1.7;
        for(let a=-16;a<=16;a+=3){c.beginPath();c.moveTo(a*.39,-8);c.lineTo(a,-48+a*a*.03);c.stroke();}
      }
      c.fillStyle='#eeb756';c.beginPath();c.arc(0,0,8,0,7);c.fill();c.restore();
    }
  });
  mesh(silk,clothGeo,mat(0xffffff,linen),30);
  const uv=clothGeo.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setX(j,.5+(uv.getX(j)-.5)*.99);
  const flowerMap=texture(216,216,c=>{
    c.translate(108,108);
    for(let i=0;i<5;i++){
      c.rotate(2*PI/5);
      const g=c.createRadialGradient(0,0,4,0,0,98);
      g.addColorStop(0,'#5d0814');g.addColorStop(.45,'#b10c28');g.addColorStop(.92,'#f13b4a');g.addColorStop(1,'#b70b26');
      c.fillStyle=g;c.beginPath();c.moveTo(0,7);
      c.bezierCurveTo(-77,-57,-35,-113,-3,-94);c.bezierCurveTo(36,-113,64,-36,0,7);c.fill();
      for(let k=0;k<45;k++){c.strokeStyle=k%2?'#ffe7c21a':'#3d00141a';c.lineWidth=1;
        c.beginPath();c.moveTo(0,0);c.lineTo((rand()-.5)*54,-34-rand()*54);c.stroke();}
    }
    for(let j=0;j<26;j++){
      c.rotate(2.4);const v=13+rand()*26;c.strokeStyle='#f7c787';c.lineWidth=1.45;
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-5,13,3,v);c.stroke();
      c.fillStyle='#ffe7a3';c.beginPath();c.arc(3,v,2.6,0,2*PI);c.fill();
    }
  });
  const branches=group(view),parts=[],flowers=[];
  const dry=texture(512,128,c=>{
    c.fillStyle='#382a25';c.fillRect(0,0,512,128);
    for(let i=0;i<3900;i++){
      c.fillStyle=['#ffd8a13b','#00000062','#33221569','#eedcbc49'][i%4];
      c.fillRect(rand()*512,rand()*128,rand()**3*40+2,rand()*2.4);
    }
  });
  const bark=mat(0xffffff,dry),floral=mat(0xffffff,flowerMap);
  const budGeo=own(new T.PlaneGeometry(1,1,10,10)),pos=budGeo.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setZ(i,.67*(pos.getX(i)**2+pos.getY(i)**2));
  function grow(path,width,start,len,depth){
    const curve=new T.CatmullRomCurve3(path.map(p=>V(...p)));
    const count=depth?20:10,geo=own(new T.TubeGeometry(curve,count,width,7,false)),p=geo.attributes.position;
    for(let j=0;j<p.count;j++){
      const u=Math.floor(j/8)/count,q=curve.getPointAt(u),v=V().fromBufferAttribute(p,j).sub(q);
      v.multiplyScalar((1-.82*u)*(.84+.31*rand())).add(q);
      p.setXYZ(j,v.x,v.y,v.z);
    }
    const limb=mesh(branches,geo,bark,36);
    parts.push({limb,start,len,count});
    if(depth)for(let j=1;j<=5;j++){
      const u=.14+j*.139,q=curve.getPointAt(u),a=(j%2?-1:1)*(depth===2?.89:1.31)+.48;
      const step=depth===2?.46:.158;
      const r=q.clone().add(V(cos(a)*step,sin(a)*step,.065));
      const end=r.clone().add(V(.18*(depth===2?1:.37),.21*(j%2?.4:1)*(depth===2?1:.42),.085));
      grow([q.toArray(),r.toArray(),end.toArray()],width*.41,start+u*len,len*.43,depth-1);
    }else for(let i=0;i<3;i++){
      const u=.29+i*.35,o=mesh(branches,budGeo,floral,38+i);
      o.position.copy(curve.getPointAt(u));o.position.z+=.025;o.rotation.z=rand()*PI*2;
      o.rotation.x=(rand()-.5)*.98;o.rotation.y=(rand()-.5)*.9;
      flowers.push([o,start+u*len,.058+rand()**3*.125]);
    }
  }
  grow([[-2.04,-1.17,0],[-1.01,-.28,.07],[-.69,-.19,.12],[-.35,.092,.14],[.14,.19,.24],[.46,.33,.22],[.93,.39,.265]],.054,0,.61,2);
  const hero=mesh(branches,budGeo,floral,43);hero.position.set(.17,.176,.36);
  const stem=texture(64,64,c=>{
    c.fillStyle='#b71131';c.beginPath();c.moveTo(33,61);c.bezierCurveTo(-23,16,15,0,31,7);
    c.bezierCurveTo(53,-4,81,27,33,61);c.fill();
  });
  const petal=plane(view,stem,.1,.12,56);
  return {scroll,silk,stem,petal,branches,
    update(time,wind,a,growBy,open){
      for(const [j,g] of rollers.entries())g.position.x=(j?1:-1)*.845*open;
      sheet.scale.x=1.69*open;
      const p=clothGeo.attributes.position;
      for(let j=0;j<p.count;j++){
        const x=p.getX(j),y=p.getY(j);
        p.setZ(j,.036*sin(x*12+y*6+time*.72)+.015*sin(y*17-x*13)+.026*sin(x*26+time)*x);
      }
      p.needsUpdate=true;
      if(!branches.visible)return;
      for(const {limb,start,len,count} of parts){
        const k=Math.ceil(S(growBy,start,start+len)*count);
        limb.visible=k>0;limb.geometry.setDrawRange(0,k*42);
      }
      for(const [o,start,size] of flowers){
        const h=S(growBy,start,start+.11);
        o.visible=h>0;o.scale.setScalar(h*size*(.8+wind*.37));
      }
      hero.scale.setScalar(.24*S(growBy,.52,.81)*(1+.24*wind));hero.rotation.z=.7+.04*sin(time*1.6);
      bark.opacity=floral.opacity=a;
    }};
}
