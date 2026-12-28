/*
 Paper spec, measured in page widths. The old blue reed pond, not a mountain,
 occupies a scalloped 1.6 × .86 sheet. Cotton rag / indigo #173957, ink #101e37,
 cut edge #e4c892, straw #dfb763, lantern #ffb960, mist #87babb, roof #33445a,
 shadow #082242. Baked moonlight upper left 50°/38°, amber window fill ~1/4.
 Existing tabletop lens eases from overhead to 20°. House box folds, double
 wall paper, willow and laminated reeds rise in .12s steps, soft flap overshoot.
 The hand-off is the moon. After entering the water, natural reflections replace
 printed ripples. Check the crease, the empty flat horizon and return at 390/1200.
*/
function nightDraw(tex,make,rand){
  const fill=(c,d,t)=>{c.fillStyle=t;c.fill(new Path2D(d));};
  function path(c,pts,col,width){
    c.beginPath();c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';
    pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
  }
  function circle(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
  make('lantern',96,96,c=>{
    let g=c.createRadialGradient(48,48,1,48,48,48);
    for(const [x,a] of [[0,1],[.1,.7],[.26,.22],[1,0]])g.addColorStop(x,'rgba(255,242,173,'+a+')');
    c.fillStyle=g;c.fillRect(0,0,96,96);
  });
  make('mist',512,192,c=>{
    for(let i=0;i<190;i++){
      const x=66+rand()*380,y=100+rand()*43+27*Math.sin(x*.015),r=20+rand()*40;
      const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(219,233,241,.22)');g.addColorStop(1,'rgba(190,228,243,0)');
      c.fillStyle=g;c.fillRect(0,0,512,192);
    }
  });
  make('skyfan',1024,576,c=>{
    const bg=c.createLinearGradient(0,0,0,570);bg.addColorStop(0,'#111c49');bg.addColorStop(.57,'#236184');bg.addColorStop(1,'#f7c28e');
    c.beginPath();c.ellipse(512,560,502,545,0,Math.PI,2*Math.PI);
    c.strokeStyle='#875329';c.lineWidth=13;c.stroke();c.strokeStyle='#e7c999';c.lineWidth=7;c.stroke();c.fillStyle=bg;c.fill();c.clip();
    for(let i=0;i<430;i++)circle(c,rand()*1024,rand()*530,rand()*2,'#ffeccc');
    for(let i=0;i<140;i++){
      const x=rand()*1100,y=273+rand()*148+29*Math.sin(x/64);
      path(c,[[x,y],[x+rand()*270,y-16]],'#d6e7d617',1+rand()*8);
    }
    c.shadowBlur=55;c.shadowColor='#fff4b5';circle(c,580,198,70,'#ffedbe');circle(c,580,198,66,'#fff4d5');
  });
  make('pool',768,460,c=>{
    const g=c.createLinearGradient(0,0,0,460);g.addColorStop(0,'#377c8b');g.addColorStop(1,'#10294c');c.fillStyle=g;c.fillRect(0,0,768,460);
    for(let k=0;k<1600;k++){
      const x=rand()*768,y=rand()*460;
      path(c,[[x,y],[x+5+rand()*42,y-1]],Math.abs(x-422)<rand()*68?'#fbeeae9f':'#a2e6df41',.6+rand()*2);
    }
  });
  make('mat',480,260,c=>{
    c.fillStyle='#d8af73';c.fillRect(0,0,480,260);
    for(let x=0;x<480;x+=7){
      path(c,[[x,0],[x,260]],x%2?'#dbbd74':'#9b6838',2);
      for(let y=0;y<260;y+=22)path(c,[[x,y],[x+4,y+5]],'#f0d499',2);
    }
    for(const d of [4,10,35]){c.strokeStyle='#734937';c.lineWidth=3;c.strokeRect(d,d,480-2*d,260-2*d);}
  });
  make('cicada',256,220,c=>{
    c.save();c.translate(121,117);
    for(let j=-1;j<=1;j++)path(c,[[-82,65],[j*16,-13],[92,72]],'#141922',6);
    c.restore();circle(c,127,54,44,'#29252b');circle(c,96,37,14,'#bc6835');circle(c,157,37,14,'#bc6835');
    fill(c,'M97 46Q65 109 126 191Q188 137 157 46Z','#3d3031');
    for(let j=0;j<2;j++){
      c.save();if(j){c.translate(256,0);c.scale(-1,1);}
      fill(c,'M113 48Q36 43 11 178Q45 201 106 124Z','#aebca7dc');
      for(let k=0;k<4;k++)path(c,[[107,53],[44+k*16,94],[19+k*9,171]],'#825e3e',3);
      path(c,[[88,63],[90,27],[126,17]],'#ffd684',4);
      circle(c,94,33,5,'#f9e6a6');c.restore();
    }
  });
  make('bamboo',410,820,c=>{
    for(let i=0;i<8;i++){
      const x=40+rand()*338,dx=(rand()-.5)*120;
      for(let j=0;j<11;j++){
        const y=j*82,px=x+j*dx*.1;
        path(c,[[px,y],[px+dx*.1,y+80]],'#123337',10);
        path(c,[[px+4,y],[px+4+dx*.1,y+80]],'#668376',1.9);
        for(let k=0;k<6;k++){
          const a=rand()*120-60,b=rand()*42-21;
          c.save();c.translate(px+a*.62,y+b);
          path(c,[[0,0],[-a*.62,-b]],'#234144',1.3);c.rotate(rand()*1.6-.8);
          fill(c,'M0 0Q-12 18 -4 66Q8 13 0 0',rand()>.52?'#355956':'#112f39');c.restore();
        }
      }
    }
  });
  make('woman',230,400,c=>{
    circle(c,115,54,39,'#101e2d');circle(c,113,25,25,'#131f2e');
    fill(c,'M81 88Q43 113 67 205L28 355Q89 374 195 347L162 187Q188 126 146 86Z','#36283a');
    path(c,[[88,98],[67,122],[52,205],[21,234]],'#55303b',21);
    path(c,[[151,101],[165,147],[190,217]],'#55303b',22);
    path(c,[[83,345],[79,398]],'#151b28',20);path(c,[[142,344],[143,398]],'#151b28',23);
    path(c,[[56,139],[77,95],[129,87]],'#e8aa74',4);
  });
  for(let age=0;age<3;age++)make('age'+age,240,440,c=>{
    const grey=age===2,child=age===0;
    const ink='#111d30';
    c.save();c.translate(124,133);c.rotate(grey?-.18:0);
    const r=child?59:43;
    circle(c,0,-r*.97,r,grey?'#afb3ab':ink);circle(c,-r*.94,-r*.64,9,'#b48d62');
    fill(c,'M-53 1Q-82 13 -67 106L-64 169L66 169L61 84Q90 -2 32 -11L-34 -10Z',child?'#9f5a33':'#202e44');
    path(c,[[-67,100],[-60,18],[-30,-6],[23,-8]],grey?'#788992':'#ecc189',4);
    for(let i=0;i<7;i++)path(c,[[i*15-45,28],[i*16-50,137]],'#ffe4ae16',4);
    for(const j of [-1,1]){
      path(c,[[j*54,19],[j*77,92],[j*88,164]],child?'#834a2e':'#1e293a',27);
      circle(c,j*88,170,11,'#b28665');
    }
    c.restore();
    for(const j of [-1,1])path(c,[[120+j*28,278],[120+j*34,420],[130+j*40,425]],ink,29);
    if(grey)path(c,[[182,310],[205,303],[221,438]],'#68452f',9);
    if(age===1){path(c,[[66,135],[148,290]],'#bd924e',10);c.fillStyle='#65412e';c.fillRect(140,254,63,58);}
  });
}
// All folds use the papercraft kit's latched spring. The feet stay on the page.
function moonBook({T,group,sheet,box,mat,mesh,own,tex,rand}){
  const model=new T.Group(),folds=[];
  function hinge(x,y,z,wait,size=.43){
    const pivot=group(model,x,y,z),flap=new FlapSpring({size});
    folds.push({pivot,flap,wait});return pivot;
  }
  const base=new T.CircleGeometry(1,96);
  for(let i=0;i<5;i++){
    const m=mesh(model,base,i===4?mat('pool'):new T.MeshBasicMaterial({color:[0x4c3725,0xe4c888,0x926335,0xf2dda9][i]}),0,.025+i*.004,0);
    m.rotation.x=-Math.PI/2;m.scale.set(.84-.005*i,.49-.006*i,1);
  }
  // Water is printed on the unfolded base. A small wake widens on the paper
  // before the full reflected lake takes over in the same direction.
  const pool=mat('pool');
  pool.uniforms.clock={value:0};
  pool.fragmentShader='uniform float clock;'+pool.fragmentShader.replace('texture2D(art,v)',
    'texture2D(art,v+vec2(.002,.007)*sin(89.*length(v-vec2(.55,.44))-clock*4.7))');
  function card(p,k,w,h){
    const edge=sheet(p,k,w,h,-.003,0,-.006);
    edge.material=own(edge.material.clone());edge.material.uniforms.color.value.setHex(0x966747);
    sheet(p,k,w,h,0,0,0);
  }
  card(hinge(0,.044,-.344,1.24),'skyfan',1.58,.907);
  card(hinge(0,.047,-.233,.96),'home',1.49,.313);
  for(let i=0;i<3;i++){
    const p=hinge(.302+.123*i,.052,-.174+.047*i,.56+.122*i);
    box(p,.15,.118,.132,0,.059,0,0xbaa579);
    for(const j of [-1,1]){
      box(p,.093,.012,.171,j*.041,.135,0,0x24384c).rotation.z=-j*.54;
      box(p,.035,.059,.009,j*.034,.061,.068,0xf6bb63);
      box(p,.006,.058,.012,j*.034,.061,.071,0x684231);
    }
  }
  card(hinge(-.466,.06,-.033,.43,.62),'willow',.642,.671);
  for(let j=0;j<8;j++){
    const x=(j%2?1:-1)*(.376+.092*(j%4)),z=.203-.14*Math.floor(j/4)-.033*Math.sin(j*12);
    card(hinge(x,.056,z,.095*j,.23),'reed',.205+.071*rand(),.138+.169*rand());
  }
  card(hinge(-.23,.063,.137,.182),'age0',.105,.202);
  return {model,tick(t,rise,still,closing,dt){
    pool.uniforms.clock.value=t;
    for(const {pivot,flap,wait} of folds){
      if(still)flap.reset(1);
      else{flap.set(t>wait+.13?1:0);flap.step(dt);}
      pivot.rotation.x=(Math.min(1.085,flap.p)*(closing?rise:1)-1)*Math.PI/2;
    }
  }};
}
