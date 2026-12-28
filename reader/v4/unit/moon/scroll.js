// Moonlit handscroll. A 2.4 × 1.42 sheet of warm rag paper with indigo silk
// edges on brass-capped rollers. Six creases carry layered landscapes and
// folded façades, each lit upper left in straw and shaded with Prussian blue.
// The sky moon stays above the binding. Eye level 54°/67°, clear lower 22%.
// Fold angle, spool rotation and the anonymous traveller's steps follow the
// reader's hand in either direction. Only the two adjacent leaves are drawn.
function moonScroll({T,root,box,sheet,group,mesh,own,make}){
  const {PI,sin,cos,abs,min,max}=Math;
  const ease=t=>(t=min(1,max(0,t)),t*t*(3-2*t));
  let seed=732;
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const ink='#162f46',jade='#276068',gold='#efc47d',cream='#ffedbb';
  function art(k,w,h,draw){
    make(k,w,h,c=>{
      function rect(col,x,y,a,b){c.fillStyle=col;c.fillRect(x,y,a,b);}
      function path(col,str,width=0){
        const p=new Path2D(str);
        if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke(p);}
        else {c.fillStyle=col;c.fill(p);}
      }
      function disc(col,x,y,r){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill();}
      function gradient(a,b){
        const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);return g;
      }
      draw({rect,path,disc,gradient,c});
      c.globalCompositeOperation='source-atop';
      for(let j=0;j<w*h/70;j++)rect(j%2?'#593f2314':'#fff4bf1e',rng()*w,rng()*h,1+6*rng(),1+rng());
    });
  }
  art('silk',960,512,({c,path,rect,gradient,disc})=>{
    rect(gradient('#a8beb5','#ffdf9f'),0,0,960,512);
    for(let j=0;j<42;j++)rect('#fff7c646',rng()*960-90,rng()*316,40+rng()*196,1+rng()*3);
    for(const [x,y,k] of [[102,141,1],[621,99,1.3],[358,175,.56],[803,205,.94]]){
      c.save();c.translate(x,y);c.scale(k,k);
      const cloud='M-60 0Q-44 -6 0 -8Q12 -29 31 -18C28 -56 95 -65 96 -23Q113 -32 125 -13L202 -4Q128 4 -60 0Z';
      path('#ebe1bc',cloud);path('#ffebaa',cloud,2);
      path('#e5bd78','M-14 0H44Q86 -5 61 -24Q48 -30 49 -16Q51 -11 57 -17',2);
      c.restore();
    }
    for(const x of [0,898]){
      rect(ink,x,0,62,512);rect(jade,x+6,0,50,512);
      for(let k=0;k<11;k++){
        const y=k*51;
        path('#ae9e6a','M'+(x+31)+' '+(y-15)+'l22 25 -22 26 -22 -26Z',2);
        disc(gold,x+31,y+11,5);
      }
      for(const dx of [4,57])rect(gold,x+dx,0,2,512);
    }
    for(const y of [0,492]){
      rect(ink,0,y,960,20);rect(gold,0,y+3,960,3);rect(gold,0,y+13,960,2);
      for(let j=0;j<54;j++)rect('#ad9057',j*18,y+8,9,3);
    }
  });
  art('goldenPath',768,256,({rect,path,gradient})=>{
    rect(gradient('#b37643','#f9d99e'),0,0,768,256);
    for(let j=0;j<7;j++)path('#fff6be78','M0 '+(j*24+22)+'q190 45 370 0t398 0',2);
    rect(jade,0,212,768,44);
    for(let x=0;x<768;x+=32)path(gold,'M'+x+' 242l16 -16 16 16 -16 0 0 -6',3);
    for(const y of [217,248])rect(gold,0,y,768,3);
  });
  // Folded local architecture. The eaves are laminated over the walls, with
  // openings, ridge tiles and their own cut-edge lip. The side return folds
  // back along the last pilaster.
  function facade(k,style){
    art(k,384,352,({path,rect,disc,gradient})=>{
      const west=style==='west',hall=style==='hall',hut=style==='hut';
      const top=west?109:142,wall=hall?'#a75435':hut?'#e8bd79':'#ebd3a7';
      rect('#624d39',31,top,322,207);
      rect(wall,34,top,316,199);
      rect('#402e28',31,top,322,25);
      for(let j=0;j<5;j++){
        const x=51+j*60;
        rect(ink,x,top+24,42,135);
        if(west){
          disc(ink,x+21,top+24,21);disc(gold,x+21,top+26,15);
        }
        rect(gradient('#f99748','#ffe59a'),x+6,top+29,30,90);
        for(let s=0;s<3;s++)rect('#9c5338',x+6,top+43+s*31,30,4);
        rect('#995138',x+18,top+24,6,96);
        rect('#aa6b43',x+4,top+126,34,26);
        rect('#684636',x-12,top+11,9,164);rect(gold,x-10,top+11,2,164);
      }
      if(west){
        path(ink,'M13 111L60 37H287L369 111Z');
        path('#447481','M18 103L61 38H285L334 102Z');
        for(let x=66;x<307;x+=47){
          rect(ink,x,64,24,36);rect(gold,x+4,70,16,26);
          path(cream,'M'+(x-5)+' 69l17 -14 18 14Z');
        }
        for(let j=0;j<10;j++)rect('#7b4934',48+j*31,291,24,39);
        rect(gold,14,105,362,6);
      }else{
        const d=hut?'M16 166L78 71H296L369 166Z':
          'M4 110Q108 129 139 39H247Q276 126 380 110L351 153Q205 176 32 153Z';
        path('#332d2e',d);path(ink,d,6);
        path('#285761',hut?'M18 155L76 73H292L319 155Z':
          'M24 120Q117 128 142 45H241Q268 115 328 136Q90 161 24 120Z');
        for(let x=79;x<312;x+=15)path('#9db09e','M'+x+' 148l'+(192-x)*.26+' -'+(hut?62:51-abs(192-x)*.28),3);
        path(gold,hut?'M17 158H364M72 68H302':'M4 112Q59 177 354 141L378 110M120 28Q135 49 263 34',4);
        if(hall)for(const x of [42,343]){
          disc('#bb4123',x,181,17);disc('#ffc467',x-5,179,8);rect(gold,x-2,198,4,24);
        }
      }
      for(let j=0;j<3;j++)rect(j===2?ink:'#997148',22-j*7,322+j*10,340+j*14,9);
    });
  }
  facade('barn','hut');facade('school','hall');facade('inn','west');
  art('belfry',192,512,({rect,path,disc})=>{
    rect('#c79b63',32,177,128,335);rect('#725041',105,177,55,335);
    path(ink,'M12 182L83 15L118 102L178 182Z');
    path(jade,'M12 182L83 15L113 182Z');path(cream,'M11 182L83 15',4);
    disc(gold,83,13,9);rect(gold,13,180,165,7);
    disc(ink,70,241,32);disc(cream,70,241,25);
    path(ink,'M70 221V241L84 252',5);
    for(let y=305;y<498;y+=76){
      rect(ink,54,y,33,48);rect(gold,59,y+6,22,32);rect(ink,120,y,26,48);
    }
  });
  art('hills',768,384,({path,gradient})=>{
    const ridge='M0 367Q89 255 141 245L163 213Q211 205 241 102L283 86L319 27L349 37L388 132L435 110L456 138L489 95L548 76L597 162L649 180L768 355V384H0Z';
    path(gradient('#5a8e92','#203f56'),ridge);path('#f9d79a',ridge,5);
    path('#173958','M316 31L388 132L435 110L456 138L490 94L514 164L363 306L267 309L327 118Z');
    path('#93b29b','M319 32L309 127L243 215L280 101Z M545 79L566 167L462 251L531 120Z');
    path('#2c515e','M0 377Q174 170 251 267L329 183L415 279L512 218L635 163L761 375Z');
    for(let x=107;x<632;x+=12){
      const y=312+14*sin(x*.053)+10*rng();
      path(ink,'M'+x+' '+y+'l10 -'+(25+39*rng())+' 13 65Z');
    }
  });
  art('gate',384,352,({path,rect})=>{
    for(const x of [61,289]){
      rect(ink,x,78,34,274);rect('#ae6338',x+3,80,17,272);
      rect(cream,x+5,88,3,254);rect('#9e8862',x-10,315,55,37);
    }
    path(ink,'M8 32Q93 67 128 7L264 8Q290 59 376 32L335 84H44Z');
    path(jade,'M26 42Q91 63 134 11H259Q297 60 357 42L333 72H50Z');
    path(gold,'M13 37Q82 63 371 40M43 84H344',5);
    rect('#643333',41,89,302,26);rect(gold,65,95,241,6);
  });
  // Turned wooden axle, rolled silk and stepped brass caps, one mesh each.
  const rings=[
    [-.902,.036,0xa9773d],[-.89,.052,0xffdc89],[-.829,.052,0x704335],
    [-.827,.082,0xffcc71],[-.797,.082,0xbe7843],[-.788,.098,0xf4c57a],
    [-.755,.098,0xcc8447],[-.741,.085,0x182641],[-.717,.085,0xd8a557],
    [-.708,.085,0x1a4653],[-.675,.085,0x21545a],[-.663,.086,0xd6a25f],
    [-.645,.086,0xebc17e],[-.634,.085,0x16354b],[-.625,.083,0xe5c987],
  ];
  rings.push(...rings.slice().reverse().map(([h,r,c])=>[-h,r,c]));
  const positions=[],colors=[],indices=[];
  for(let i=0;i<rings.length;i++){
    const [height,r,hue]=rings[i];
    for(let j=0;j<=32;j++){
      const a=j*PI/16;
      positions.push(r*sin(a),height,r*cos(a));
      const c=new T.Color(hue).multiplyScalar(.53+.49*cos(a+.48)+.16*cos(2*a));
      colors.push(max(.025,c.r),max(.025,c.g),max(.025,c.b));
      if(i&&j){
        const k=i*33+j;
        indices.push(k-34,k-33,k,k-34,k,k-1);
      }
    }
  }
  const axle=new T.BufferGeometry();
  axle.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  axle.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  axle.setIndex(indices);
  const roller=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const frame=group(root,0,.078,0),sides=[];
  sheet(frame,'silk',2.43,1.44,0,0,-.345);
  box(frame,2.45,.047,.942,0,-.025,.11,0x6d4127);
  box(frame,2.45,.021,.959,0,-.004,.11,0xf1bf75);
  sheet(frame,'goldenPath',2.44,.92,0,-.448,.12).rotation.x=-PI/2;
  for(const x of [-1,1]){
    const spool=group(frame,1.218*x,.72,-.31);
    mesh(spool,axle,roller);
    const line=box(spool,.004,1.22,.01,0,0,.084,0x97673d);
    const tassel=group(spool,x*.05,.64,0);
    box(tassel,.009,.159,.006,.036*x,-.051,.02,0xdfa758).rotation.z=x*.37;
    for(let j=-2;j<=2;j++){
      const strand=box(tassel,.014,.179,.012,x*.065+j*.012,-.208,.03,j%2?0xbf4c24:0xd06429);
      strand.rotation.z=j*.069;
    }
    box(tassel,.055,.048,.042,.065*x,-.133,.026,0xf4c572);
    sides.push({line,tassel,x});
  }
  // One stationary strip on the back of the frame, a revolving paper stage
  // in front of it. Adjacent stations hinge in opposite directions.
  const leaves=[];
  function station(i){
    const leaf=group(frame),pop=group(leaf,0,.015,-.015);
    const flap=new FlapSpring({size:.38,p:i?0:1});
    leaves.push({leaf,pop,flap});
    const card=(k,w,h,x,z,y=0)=>sheet(pop,k,w,h,x,y,z);
    const house=(k,w,h,x,z)=>{
      const volume=group(pop,x,0,z);
      volume.rotation.y=x<0?.14:-.21;
      const width=.817*w,depth=w*.32;
      box(volume,width,.55*h,depth,0,.28*h,-depth/2-.006,0x84543a);
      sheet(volume,k,w,h,0,0,0);
      const side=sheet(volume,k,.35*w,h,x<0?-width/2:width/2,0,-depth/2);
      side.rotation.y=PI/2;
      box(volume,width,.021,depth*1.08,0,.017,-depth/2,0x3e3942);
    };
    const reeds=(x,w)=>card('reed',w,.73*abs(w),x,.19);
    if(i===0){
      card('home',1.96,.54,0,-.27);card('willow',1.02,1.215,-.47,-.108);
      house('barn',.56,.47,.49,.012);reeds(.73,.48);reeds(-.66,-.51);
    }else if(i===1){
      card('home',1.89,.42,0,-.26);
      card('willow',.51,.67,.65,-.159);
      house('barn',.48,.308,-.579,-.093);
      card('gate',.98,1.087,.16,.096);reeds(-.71,.39);reeds(.74,-.36);
    }else if(i===2){
      card('hills',1.96,1.286,0,-.245);
      card('hills',-1.92,.823,0,-.136);
      house('school',.523,.389,-.53,.05);
      card('willow',.629,.62,.618,.115);reeds(-.67,-.35);
    }else if(i===3){
      card('willow',.845,1.01,-.564,-.189);
      house('school',1.147,.84,.205,.046);
      card('bamboo',-.47,.706,.745,.179);card('gate',.506,.49,-.605,.149);
    }else if(i===4){
      house('inn',.529,.764,.66,-.073);house('inn',.669,.648,-.55,-.08);
      house('inn',.9,.58,.116,.038);card('belfry',.478,1.226,-.24,.075);
    }else{
      card('garden',1.979,.796,0,-.256);
      card('bamboo',.555,1.267,-.659,-.086);card('bamboo',-.43,1.013,.734,-.061);
      house('school',.744,.55,.284,.028);
      card('lotus',.72,.419,-.49,.154);card('lotus',-.61,.384,.644,.204);
    }
  }
  for(let i=0;i<6;i++)station(i);
  // Retain the illustrated backs from the pond and garden. Divide the print
  // on the hidden seams of the coat into a puppet with moving legs.
  const walker=group(root,0,.106,.365);
  const ages=[0,1,2].map(age=>{
    const body=group(walker),legs=[],torso=group(body);
    const h=[.61,.937,.861][age],w=h*240/440;
    const print=sheet(torso,'age'+age,w,h,0,0,0);
    function crop(node,left,top,right,bottom){
      const g=own(new T.PlaneGeometry()),uv=g.attributes.uv;
      for(let j=0;j<4;j++){
        uv.setXY(j,(left+(right-left)*uv.getX(j))/240,1-(bottom-(bottom-top)*uv.getY(j))/440);
      }
      node.geometry=g;
      node.scale.set(w*(right-left)/240,h*(bottom-top)/440,1);
      node.position.set(w*((right+left)/480-.5),h*(1-(bottom+top)/880),.002);
    }
    crop(print,0,0,240,311);
    for(const side of [-1,1]){
      const p=group(body,side*w*.136,.294*h,0);
      const leg=sheet(p,'age'+age,w,h,0,0,0);
      crop(leg,side<0?0:120,310,side<0?120:240,440);
      leg.position.sub(p.position);leg.position.z=-.002;
      legs.push({p,side});
    }
    return {body,legs,torso};
  });
  let last=-1,previous=0,walking=0;
  return (track,t)=>{
    if(!root.visible)return;
    const dt=last<0?0:max(0,min(.05,t-last)),delta=track-previous;
    last=t;previous=track;
    const age=track<2.51?0:track<4.57?1:2;
    const phase=track*PI*7;
    walking=max(walking-dt*5,min(1,abs(delta)*48));
    for(let i=0;i<ages.length;i++){
      const {body,legs,torso}=ages[i];
      body.visible=i===age;
      if(!body.visible)continue;
      for(const {p,side} of legs){
        p.rotation.x=side*sin(phase)*walking*.52;
        p.rotation.z=side*cos(phase)*walking*.097;
      }
      torso.rotation.z=.016*sin(2*t)+.041*walking*sin(phase);
      torso.position.y=.012*walking*abs(cos(phase));
    }
    walker.position.x=-.198+.077*track;
    for(let i=0;i<leaves.length;i++){
      const {leaf,pop,flap}=leaves[i],d=i-track;
      const u=abs(d);
      leaf.visible=u<.974;
      if(!leaf.visible){flap.reset(0);continue;}
      // Keep the card inside the rollers even when the reader pauses mid-drag.
      leaf.position.x=d*.94;
      leaf.rotation.y=-d*PI*.499;
      flap.set(+(u<.794));
      if(!dt)flap.reset(+(u<.65));else flap.step(dt);
      const open=(1-ease((u-.545)/.43))*min(1.057,flap.p);
      pop.rotation.x=-(1-open)*1.514;
    }
    for(const {line,tassel,x} of sides){
      line.position.set(.085*sin(track*19),0,.085*cos(track*19));
      tassel.rotation.z=.03*sin(t*2+x)+walking*.17*sin(phase*.5);
    }
  };
}
