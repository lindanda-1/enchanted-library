// Small effects that can be manipulated independently of the story clock.
function summerActions({T,ink,group,plane,flat,wash,field,hut,world,garden,own,n,C,S,V,rod}){
  const {PI,sin,cos}=Math;
  const ripples=ink(512,256,(c,w,h)=>{
    for(let i=0;i<160;i++){
      const x=(i*91.08)%w,y=(i*71.2)%h;
      c.fillStyle=i%3?'#dbf8f3aa':'#508a79aa';
      c.beginPath();c.ellipse(x,y,3+(i%23),1.2,0,0,2*PI);c.fill();
    }
  });
  const puddle=flat(field,ripples,-.598,.003,.13,.985,1.33);
  const bank=ink(1024,256,(c,w,h)=>{
    for(let i=0;i<2450;i++){
      const x=(i*91.11)%w,y=(i*71.23)%h;
      const r=1+(i%4);
      c.fillStyle=['#fff2b74a','#56281164','#9181446c','#56382047'][i%4];
      c.beginPath();c.ellipse(x,y,r*1.65,r,(i%5)*.15,0,2*PI);c.fill();
    }
  });
  flat(world,bank,.4,.003,.372,1.356,.56);
  const floor=ink(1024,512,(c,w,h)=>{
    const g=c.createRadialGradient(712,58,7,640,200,560);
    g.addColorStop(0,'#d59b52');g.addColorStop(1,'#653c26');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<1200;i++){
      c.fillStyle=i%3?'#efb66428':'#27171138';
      c.fillRect((i*31.6)%w,(i*67.32)%h,3+i%131,1+i%2);
    }
    for(let i=0;i<9;i++){c.fillStyle='#351a1177';c.fillRect(0,i*64,w,2);}
  });
  const boards=flat(hut,floor,0,-.004,.1,3.5,1.96);boards.material.depthWrite=true;boards.renderOrder=-6;
  const loom=ink(768,164,()=>{}),c=loom.image.getContext('2d');
  const yarn=plane(hut,{map:loom,depthWrite:false},0,.135,.352,.482,.103);
  let previous=-1;
  function fibers(v){
    if(v===previous)return;
    previous=v;c.clearRect(0,0,768,164);
    for(let j=0;j<31;j++){
      c.strokeStyle=['#fef3ce','#a56634','#fff4d7','#cc995c','#f9d891'][j%5];c.lineWidth=2.3;
      c.beginPath();
      for(let x=16;x<750;x+=3){
        const u=x/750,f=S(v,u-.06,u+.02);
        const y=87+sin(u*5)*9+(1-f)*((j-15)*3.85+sin(j*2+u*6)*12+sin(j*4+u*47)*2)+f*(6*sin(.124*x+j*.798));
        c.lineTo(x,y);
      }
      c.stroke();
    }
    if(v>.89){
      const old=c.globalAlpha;c.globalAlpha=S(v,.89,1);
      for(let y=0;y<14;y++)for(let x=0;x<24;x++){
        c.fillStyle=(x+y)%2?'#ae7139':'#ffebbb';c.fillRect(511+x*9,13+y*9,10,10);
        c.fillStyle=(x+y)%2?'#f2d19b':'#bd8d4f';c.fillRect(511+x*9,13+y*9,7,8);
      }
      c.globalAlpha=old;
    }
    loom.needsUpdate=true;
  }
  const tool=group(garden,-.051,0,.002);
  rod(tool,.024,.166,.007,.007,0x986332);
  const blade=plane(tool,{map:ink(80,80,c=>{
    c.fillStyle='#5b5248';c.beginPath();c.moveTo(12,4);c.lineTo(72,3);c.lineTo(66,60);c.lineTo(40,78);c.lineTo(13,60);c.fill();
    c.strokeStyle='#d5b68b';c.lineWidth=3;c.stroke();
  })},.114,0,.002,.052,.05);
  blade.rotation.z=PI/2;
  const rain=Array.from({length:20},()=>plane(garden,{map:wash,color:0xc0fbff},0,0,0,.009,.018));
  const specks=Array.from({length:11},()=>plane(garden,{map:wash,color:0x7a4829},0,0,0,.022,.018));
  function animate(t,yaw,inside,wind){
    puddle.position.x=-.598+.016*sin(wind);
    puddle.material.opacity=(.44+.13*sin(wind*1.69))*(1-inside);
    boards.material.opacity=inside;
    yarn.visible=t>45&&t<54;
    if(yarn.visible)fibers(n.twist);
    const elapsed=n.clock-(n.workAt??-2);
    tool.visible=t>=71&&t<=77&&n.sow<4&&n.sow!==2;
    tool.rotation.z=-.16-.21*sin(PI*C(elapsed/.72));
    tool.position.y=.06-.013*sin(PI*C(elapsed/.72));
    specks.forEach((o,i)=>{
      const u=C((elapsed-.03*i)/.52);
      o.visible=(n.sow===1||n.sow===3)&&u>0&&u<1;
      o.position.set((n.sow===1?u:1-u)*(.073+.062*sin(i))*cos(i),.122*u*(1-u)*4,.017+.04*sin(i));
    });
    rain.forEach((o,i)=>{
      o.visible=t>=74&&t<80&&n.sow>=4;
      const u=(i/20+wind*1.63)%1;
      o.position.set(-.008+.028*u+.006*sin(i),.064*(1-u*u),-.019+.018*cos(i));
    });
  }
  animate.yarn=yarn;
  return animate;
}
