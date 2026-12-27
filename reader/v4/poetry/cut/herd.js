  // Shadow-puppet construction. Each pin is the origin of its own card.
  const animal=fold(0,318,.13,0,6);
  const contact=shadow(0,324,618,161,.96,8);
  const back=group(animal,0,113);
  const dark='#1b3040',denim='#294965',tan='#cb7237',apricot='#ffcb86';
  function cut(parent,x,y,z,w,h,paint){
    return sheet(parent,x,y,z,w,h,print(w,h,paint,2.75),2.4);
  }
  const legs=[];
  for(const [i,x] of [-85,112,-111,87].entries()){
    const v=group(back,x,-5,i<2?-14:3);legs.push(v);
    cut(v,0,-50,0,65,129,({fill,stroke})=>{
      fill('M5 3Q11 28 18 59L11 93L27 118H59L51 90L57 54L56 2Z',i<2?ink:dark);
      fill('M14 99L40 102L52 95L57 118H14L7 113Z',ink);
      stroke('M14 99L40 102L52 95',tan,4);
      stroke('M16 28Q34 50 23 82',i<2?ruby:denim,7);
      stroke('M28 108L25 116',tan,2);
    });
  }
  const tail=group(back,132,70,-9);
  cut(tail,52,-39,0,125,138,({fill,stroke,hole})=>{
    stroke('M5 7Q54 11 55 63Q63 104 79 99',ink,10);
    fill('M68 100Q88 80 121 104Q103 104 111 128Q88 125 68 100Z',dark);
    hole(()=>stroke('M80 101Q99 105 104 118',ink,2));
  });
  cut(back,4,21,9,356,191,({fill,stroke,ellipse,hole,petal,flower,shade,ring})=>{
    const p='M9 126Q-1 90 30 44C52 -4 143 23 183 16C235 8 300 -11 335 32Q376 83 321 158Q297 182 272 156Q190 193 92 161Q62 193 35 143Z';
    fill(p,shade('#2a5460',dark));stroke(p,ink,5);
    fill('M87 138Q186 166 274 135Q190 181 87 138Z','#b66b3c');
    stroke('M102 137Q187 158 260 133',honey,2.5);
    fill('M250 18Q334 0 337 64Q312 31 250 34Z','#609284');
    for(let i=0;i<6;i++)petal(266+i*11,135-i*3,19,11,.6,leaf);
    ring(291,76,35,tan,3);ellipse(291,76,31,31,red);
    hole(()=>flower(291,76,30,ink,ink,7));
    flower(291,76,24,gold,vermilion,7);ellipse(291,76,5,5,cream);
    stroke('M323 44Q361 84 304 136',honey,3);
    for(let j=0;j<6;j++)ellipse(144+j*16,138,2,2,gold);
  });
  cut(back,8,52,15,171,141,({fill,stroke,hole,flower,ellipse,petal})=>{
    const p='M7 16Q8 4 45 8L152 6Q168 10 160 21L148 104Q95 158 32 116Z';
    fill(p,ruby);stroke(p,gold,5);
    fill('M18 19L151 16L139 95Q92 140 39 107Z',red);
    for(let i=-2;i<=2;i++){
      const x=86+22*i,y=110-i*i*3.5;
      hole(()=>petal(x,y,22,14,i*.28,ink));ellipse(x,y+7,3,3,gold);
    }
    stroke('M6 19L161 16',honey,8);
    flower(88,59,38,vermilion,gold,8);
  });
  const bell=group(back,-96,-6,23);
  cut(bell,0,-27,0,49,65,({ellipse,stroke,fill})=>{
    stroke('M24 4V26',red,7);ellipse(24,57,6,6,red);
    fill('M4 50Q11 44 10 30Q21 6 38 27Q39 44 45 51Q22 61 4 50Z',honey);
    stroke('M14 39Q18 22 24 27M9 49H39',cream,4);
  });
  const skull=group(back,-144,45,29);
  cut(skull,0,11,0,227,183,({at,fill,ellipse,stroke,hole,petal,shade})=>{
    for(const s of [-1,1])at(112,78,0,()=>{
      fill('M32 -20Q67 -27 91 -74C102 -32 74 -1 35 6Z',ink);
      fill('M37 -17Q69 -25 90 -70Q88 -19 47 1Z',gold);
      stroke('M61 -26Q76 -35 86 -52',cream,4);
      fill('M33 -6Q71 -18 109 -8Q93 30 51 19Z',dark);
      fill('M48 7Q78 -7 98 -3Q78 17 48 7Z',tan);
      hole(()=>petal(54,4,34,8,1.42,ink));
    },s,1);
    ellipse(112,98,61,65,ink);
    fill('M57 91Q56 34 103 35Q170 28 168 90L145 152L71 139Z',shade('#365669',dark));
    for(let j=-1;j<=1;j++)petal(110+j*5,74,30,14,.69*j,gold);
    stroke('M53 93Q64 131 91 126M171 88Q155 122 130 129',vermilion,6);
    for(const x of [79,141]){
      ellipse(x,94,13,15,apricot);ellipse(x-1,94,11,13,ink);
      ellipse(x-4,90,4.6,4.6,cream);
      stroke('M'+(x-11)+' 77q12 -8 20 -3',tan,3);
    }
    ellipse(108,140,52,32,ink);ellipse(105,136,49,31,'#df8955');
    ellipse(105,130,44,23,'#ffbc81');
    ellipse(83,128,7,5,ruby,.68);ellipse(125,128,7,5,ruby,-.68);
    stroke('M94 143Q105 152 117 142',ruby,3.2);
    stroke('M65 135Q69 153 92 159',apricot,3);
  });
  // A child with two tied buns, tipped heels and a transverse bamboo flute.
  const rider=group(back,8,113,27);
  const knees=[-1,1].map(s=>{
    const leg=group(rider,18*s,5,1);
    cut(leg,0,-40,0,58,108,({fill,stroke,ellipse})=>{
      fill('M10 6H46L43 74L12 77Z',apricot);
      fill('M4 8Q9 -3 51 5L49 50L44 52L46 59H8L10 49Z',pine);
      stroke('M10 45L45 44M13 54L41 54',mint,4);
      fill('M10 76Q27 81 43 71L52 78Q57 104 5 96L4 82Z',ink);
      stroke('M5 91Q34 98 52 85',cream,5);
      ellipse(41,77,6,6,vermilion);
    });return leg;
  });
  const child=group(rider,0,0,6);
  cut(child,0,48,0,133,132,({fill,ellipse,stroke,petal,flower,shade})=>{
    fill('M24 45Q26 24 63 21Q112 20 111 64L113 99L125 109Q64 134 7 113L23 89Z',shade(vermilion,red));
    fill('M45 4H88L79 40L62 48L46 36Z',apricot);
    stroke('M17 105Q68 119 117 102M41 32L66 51L94 34M66 51L63 106',gold,4);
    for(let i=0;i<3;i++)stroke('M58 '+(60+i*14)+'l13 2',cream,4);
    flower(92,86,17,gold,ruby);
  });
  const face=group(child,0,115,6);
  cut(face,0,24,0,209,186,({fill,stroke,ellipse,at,hole,shade})=>{
    for(const s of [-1,1])at(104,74,0,()=>{
      ellipse(57,-31,28,30,ink);ellipse(58,-40,22,12,dark);
      stroke('M58 -51Q78 -48 76 -34',tan,3);
      stroke('M44 -30L70 -12',vermilion,10);
      fill('M66 -19Q82 -43 90 -32Q99 -18 68 -13Q96 -13 99 24L90 14L84 26Q91 -4 66 -11Z',red);
      hole(()=>ellipse(80,-25,6,3,ink,-.45));
    },s,1);
    ellipse(104,89,74,71,ink);
    ellipse(42,121,18,20,apricot);ellipse(169,117,15,19,apricot);
    ellipse(39,122,9,11,tan);ellipse(171,118,7,11,tan);
    ellipse(108,109,62,63,shade('#ffb870','#ffd895'));
    fill('M36 118Q4 53 90 24Q182 13 175 110Q149 97 148 70Q136 90 104 90L117 67Q94 97 63 91Q74 87 80 73Q53 86 54 123Z',ink);
    fill('M45 76Q50 39 97 33Q67 39 45 76M66 66Q78 29 134 36Q97 33 66 66',tan);
    for(const x of [86,141]){
      stroke('M'+(x-11)+' 118q10 -15 21 -2',ink,4.8);
      stroke('M'+(x-9)+' 104q8 -6 14 -4',tan,2.4);
    }
    ellipse(72,135,12,8,'#fa8852');ellipse(152,132,10,8,'#fa8852');
    stroke('M114 125L117 130L112 131',tan,2.1);
    ellipse(116,148,7,6,ruby);
  });
  const pipe=group(face,11,-31,14);
  cut(pipe,47,0,0,208,26,({stroke,fill,ellipse})=>{
    stroke('M9 14H200',ruby,17);stroke('M9 13H200',honey,12);
    stroke('M9 10H200',gold,3);
    for(const x of [12,39,162,192])stroke('M'+x+' 5v16',red,5);
    for(let i=0;i<6;i++)ellipse(68+i*16,12,3,4,ink);
  });
  const fringe=group(pipe,136,-4,0);
  cut(fringe,0,-40,0,40,89,({ellipse,stroke,fill})=>{
    stroke('M20 4V44',ruby,3);ellipse(20,25,10,10,red);ellipse(20,25,4,4,gold);
    fill('M4 83L15 39H25L37 82L30 79L26 61L23 85L12 86L12 71Z',vermilion);
    stroke('M13 44H27',honey,4);
  });
  const hands=[-1,1].map(s=>{
    const arm=group(pipe,s<0?-37:72,-5,8);
    cut(arm,0,-26,0,62,85,({fill,ellipse,stroke})=>{
      fill('M8 27Q-1 71 22 77Q50 84 55 65L49 25Z',red);
      stroke('M12 35L47 33M11 43L47 41',gold,4);
      ellipse(32,19,15,15,apricot);
      stroke('M21 12l5 8m4 -11l3 8',tan,1.4);
      for(let i=0;i<3;i++)stroke('M'+(22+i*9)+' 14l-1 -10',apricot,7);
    });
    return arm;
  });
  // A fresh little bird lifts off for every fingered note, including replay.
  const song=print(89,74,({fill,stroke,ellipse,hole,petal})=>{
    fill('M4 64L23 37Q8 24 14 3Q32 7 45 31Q60 4 75 23L87 26L76 33Q61 66 29 54L7 71L12 60Z',red);
    hole(()=>petal(35,39,34,9,-.55,ink));ellipse(65,26,4,4,cream);
    stroke('M36 47Q62 45 57 34',gold,4);
  },2);
  let nextBird=0;
  const notes=Array.from({length:5},()=>{
    const v=group(rig);sheet(v,0,0,0,50,41,song,0);v.visible=false;
    return {v,t0:-10,i:0};
  });
  function blow(i){
    const note=notes[nextBird++%notes.length];
    note.i=i;note.t0=clock;
  }
