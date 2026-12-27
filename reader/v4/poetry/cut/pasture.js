  // The bare clay bank is progressively covered by blue-green paper as
  // the water rises. The second sun and the broken contours are its reverse.
  const pool=group(rig,0,8,-20);
  const bed='M13 296C15 116 187 22 403 29C648 37 963 -14 1110 142C1307 283 1120 565 823 599Q549 650 271 574Q14 508 13 296Z';
  const W=1200,D=638;
  const water=lay(pool,0,0,0,W,D,print(W,D,({fill,stroke,ellipse,clip,shade})=>{
    fill(bed,shade('#105862','#54b29f'));stroke(bed,cream,11);
    clip(bed,()=>{
      fill('M0 371Q141 427 284 338L437 306Q366 282 293 289L95 280L657 261L380 224L460 2H0ZM1200 454Q1109 352 832 338L1083 298L749 243L610 250L630 0H1200Z','#207d75');
      fill('M0 630V344L181 360L123 383L364 408L147 437L491 472L227 502L560 510L514 562L1150 440L1200 590V648Z','#64ba9e');
      for(let i=0;i<390;i++){
        const x=rand()*1200,y=rand()*638;
        ellipse(x,y,3+rand()**2*63,1+rand()*2,i%4?'#87cfaa':'#ebdb90',-.02+.04*rand());
      }
    });
  },1.22));
  const glints=lay(pool,0,3,80,355,383,print(355,383,({fill,ellipse,shade,clip})=>{
    const tone=shade('#fb762c',gold);
    for(let i=0;i<15;i++){
      const y=24+i*19,r=28+90*sin((i/14)*PI);
      ellipse(170+rand()*35-22,y,r,6+rand()*6,i%4===3?cream:tone);
      ellipse(41+rand()*255,y+10,16+rand()*19,3,cream);
    }
    for(let j=0;j<14;j++)ellipse(86+rand()*172,315+55*rand(),rand()*28+5,3,gold);
  }));
  const wave=print(238,112,({stroke})=>{
    stroke('M5 47C22 7 190 -7 227 43C256 91 94 125 29 80M50 48C81 18 184 28 183 49Q185 67 88 66',cream,5);
  },1.45);
  const rings=Array.from({length:5},(_,i)=>{
    const m=lay(pool,0,7,0,238,112,wave);
    Object.assign(m.material,{transparent:true,alphaTest:.03,depthWrite:false});
    return {m,t0:-10};
  });
  let clock=0,stepRing=0;
  function ripple(point){
    const r=rings[stepRing++%rings.length];
    r.m.position.set(point.x*W,7,-(point.y??point.z)*D);
    r.t0=clock-(reduced?.55:0);
  }
  // Thin paper stems sharing one pivot in the willow crown.
  const tree=fold(-485,-49,.235,2);
  shadow(-496,3,505,195,.84,21);
  sheet(tree,28,269,0,484,554,print(484,554,({stroke,fill,hole,ellipse,petal,flower,shade})=>{
    const trunk='M60 546C243 490 65 365 117 245Q134 179 42 106Q151 140 160 220Q183 103 342 39Q224 109 203 205Q301 83 438 166C261 140 200 290 217 350Q234 452 199 497Q208 510 301 539Z';
    fill(trunk,shade(red,ruby));
    hole(()=>fill('M139 478Q181 424 141 316Q112 220 163 220Q143 251 168 348Q195 428 139 478Z',ink));
    stroke('M186 342Q143 238 243 137M150 500Q196 464 190 405',honey,5);
    for(const [x,y,r] of [[78,155,71],[129,91,68],[204,74,65],[279,76,73],[358,87,61],[406,142,61],[290,155,59],[176,150,60]]){
      ellipse(x,y,r,r*.88,red);
      for(let j=0;j<9;j++)petal(x,y,r+10,37,j*tau/9,red);
      hole(()=>flower(x,y,r*.7,ink,ink,6));
      flower(x,y,r*.58,vermilion,honey);ellipse(x,y,5,5,cream);
    }
  },1.46),5);
  const braid=print(56,303,({stroke,petal,hole})=>{
    stroke('M24 3Q12 68 28 142Q41 212 25 264',ruby,4);
    for(let j=0;j<13;j++){
      const x=24-6*sin(j*.48),y=j*18+14,angle=PI+(j%2===0?.38:-.42);
      petal(x,y,54,20,angle,j%3===0?vermilion:red);
      hole(()=>petal(x,y+9,33,4,angle,ink));
    }
    petal(26,247,55,22,3,vermilion);
  },2.1);
  const branches=[[-115,387,.74],[-74,413,.99],[-46,402,.57],[86,409,.78],[121,415,.89],[169,422,.67],[203,414,.83],[233,396,.53]].map(([x,y,s],i)=>{
    const tip=group(tree,x,y,i%3*6+12);
    sheet(tip,0,-151*s,0,56*s,302*s,braid,0);return tip;
  });
  // Embossed lotus petals and lily pads bridge the folds at the waterline.
  const lily=print(177,104,({fill,ellipse,stroke,hole,at,petal})=>{
    ellipse(88,52,83,48,pine);
    ellipse(85,47,80,41,jade);
    for(let j=0;j<10;j++)at(88,50,j*tau/10,()=>{
      petal(0,-4,53,10,0,mint);
    },1,.56);
    hole(()=>fill('M87 48L0 49V21Z',ink));ellipse(96,51,7,4,gold);
  },1.6);
  const lotus=print(108,83,({petal,ellipse,hole})=>{
    for(let j=-2;j<=2;j++){
      petal(54,71,63-6*abs(j),42,j*.61,j%2?red:vermilion);
      hole(()=>petal(54,64,40-4*abs(j),10,j*.61,ink));
    }
    for(let j=-2;j<=2;j++)petal(54,73,26,17,j*.58,gold);
    ellipse(54,73,23,6,ruby);
  },2.3);
  for(const [x,z,s] of [[-365,176,1],[-253,222,.72],[-466,75,.72],[403,106,.75],[474,164,.68],[-212,-22,.51]]){
    lay(pool,x,5,z,177*s,104*s,lily);
    if(s>=.72){
      const flower=fold(x,z-20,.18,10,13);
      sheet(flower,0,41*s,0,108*s,83*s,lotus);
    }
  }
  const stalks=print(300,207,({petal,fill,hole,stroke,at,ellipse})=>{
    for(let i=-7;i<=7;i++){
      const h=65+rand()*87;
      at(150+i*13,206,i*.075+.09*rand(),()=>{
        const p='M-7 2Q-37 -103 26 -'+h+'Q-2 -83 7 0Z';
        fill(p,[pine,leaf,jade,leaf][(i+7)%4]);
        hole(()=>stroke('M-5 -9Q-16 -88 15 -'+(h-18),ink,2.5));
      });
    }
    for(let i=-1;i<=1;i++)at(140+i*38,206,i*.31,()=>{
      const y=135+36*rand();
      stroke('M0 0V-'+y,pine,4);
      ellipse(0,-y,8,27,red);ellipse(1,-y,3,19,honey);
    });
  },1.55);
  const tufts=[];
  for(let i=0;i<13;i++){
    const angle=i*PI/12,x=622*cos(angle),z=-372*sin(angle);
    const bush=fold(x,z,.12+.04*(i%4),12);
    const s=.53+.25*rand();
    sheet(bush,0,102*s,0,300*s,207*s,stalks,0);
    tufts.push(bush);
  }
  for(const [x,z,s] of [[-584,149,1],[-437,295,.76],[-326,373,.5],[602,95,.91],[543,215,.66],[432,321,.44]]){
    const bush=fold(x,z,.075,13);tufts.push(bush);
    shadow(x,z,360*s,102*s,.88,16);
    sheet(bush,0,99*s,0,300*s,207*s,stalks);
  }
  // Split promenade printed on the near lip of the pond.
  const lip=fold(0,425,.09,4);
  sheet(lip,0,31,0,859,78,print(859,78,({fill,stroke,petal,flower,hole,ellipse})=>{
    fill('M8 17Q441 63 850 17Q422 129 8 17Z',pine);
    for(let i=0;i<104;i++){
      const x=36+7.57*i,y=27+27*sin(PI*i/104);
      petal(x,y,15+rand()*26,17,rand()*1.86-.93,[leaf,pine,jade][i%3]);
      if(i%9===0)flower(x,y-18,15,red,gold,5);
      if(i%4===2)hole(()=>ellipse(x,y+3,5,3,ink));
    }
  },1.56));
