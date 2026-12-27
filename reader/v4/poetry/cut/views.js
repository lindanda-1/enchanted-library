  const sun=group(arch,0,368,13),sunPoint=new T.Vector3();
  sheet(sun,0,0,0,228,228,print(228,228,({ellipse,ring,fill,shade,at})=>{
    ellipse(114,114,110,110,honey);
    ring(114,114,105,cream,5);
    ellipse(114,114,101,101,shade('#ff661c','#d9211e'));
    for(let i=0;i<30;i++)at(114,114,i*tau/30,()=>fill('M-4 -96L-1 -79L4 -96Z','#ffa046'));
    fill('M42 111Q57 70 74 69Q104 45 128 66Q78 63 42 111Z','#ff9639');
  },1.8),5);
  // Paired ruyi clouds slide across the ochre paper and the sun.
  const curl=print(308,96,({stroke,fill,hole,shade})=>{
    const p='M4 69Q20 47 69 50C57 35 89 19 108 32C134 -9 210 -3 211 45Q235 30 249 57Q284 52 304 76Q221 64 185 83C145 103 109 83 128 64Q60 55 4 69Z';
    stroke(p,honey,5);fill(p,shade('#fffbe0',gold));
    stroke('M40 59Q75 55 92 57C55 42 99 24 113 48C122 7 204 3 193 47C190 62 147 63 151 40Q154 26 172 37M145 47C110 89 159 86 185 74Q218 62 263 66',honey,4);
    hole(()=>stroke('M102 63Q129 59 134 45M202 60Q216 43 233 58',ink,5));
  },1.55);
  const clouds=[[-208,427,1],[233,463,-.78],[-67,548,.47]].map(([x,y,s])=>{
    const v=group(arch,x,y,24);v.scale.set(s,abs(s),1);sheet(v,0,0,0,308,96,curl);
    return {v,x};
  });
  // Shingles of mountains. Knife cuts inside the slopes let sunset through.
  const ranges=[];
  function range(z,delay,height,shape,top,base,trim,peaks){
    const hill=fold(0,z,delay);ranges.push(hill);
    const map=print(1150,height,({fill,clip,stroke,at,ellipse,shade,petal,hole})=>{
      fill(shape,shade(top,base));
      clip(shape,()=>{
        for(const [x,y,s,dir] of peaks)at(x,y,0,()=>{
          fill('M-5 -6C53 76 18 110 132 215L335 268L355 81Z',base);
          for(let j=0;j<6;j++)stroke('M'+(-16-j*11)+' '+(22+j*13)+'q-35 92 -149 131',trim,4);
          for(let i=0;i<5;i++)for(let j=0;j<4;j++)petal(34+15*i+j*9,73-i*5+j*19,18,8,.58,trim);
          hole(()=>fill('M-4 19Q-4 77 45 107Q12 67 -4 19Z',ink));
        },dir*s,s);
        for(let i=0;i<120;i++)ellipse(rand()*1150,rand()*height,2,2,trim);
        stroke(shape,trim,8);
      });
    },1.12);
    sheet(hill,0,height/2,0,1150,height,map,5);
  }
  range(-260,.366,468,'M10 468L35 240Q97 196 173 64Q221 -6 262 41Q311 112 343 71C409 -31 424 196 565 160C706 128 754 14 789 46Q817 83 839 44C924 -40 947 130 1096 185L1144 468Z',
    '#efa24d','#d96430','#ffd079',[[221,18,1,1],[365,61,.7,1],[895,18,1.2,-1],[773,42,.7,-1]]);
  range(-219,.32,397,'M4 397L23 177C148 10 209 60 236 65C329 87 300 -22 384 21C452 67 499 129 578 117C652 119 711 2 766 26Q830 71 888 53Q964 12 1034 98L1140 397Z',
    '#559777','#147574','#acd694',[[138,48,.8,1],[350,12,1,1],[734,20,1,-1],[945,38,.95,-1]]);
  range(-163,.27,302,'M10 302Q30 112 142 41Q183 3 245 38C328 87 353 45 419 91Q539 185 675 128Q713 111 772 110Q902 68 918 46Q985 -7 1041 69L1135 302Z',
    jade,pine,'#5bb297',[[180,22,1,1],[389,75,.8,1],[941,30,1,-1]]);
  // The last roof tile and lantern are cut on a separate fold by the water.
  const hamlet=fold(367,-105,.25);
  sheet(hamlet,0,148,2,395,296,print(395,296,({fill,stroke,at,hole,ellipse,ring,petal})=>{
    for(const [x,y,s] of [[278,110,1],[348,167,.74],[78,142,.71],[139,83,.69]]){
      at(x,y,0,()=>{
        stroke('M0 206Q-12 78 0 19',ruby,9);
        ellipse(0,0,59,69,ruby);ellipse(-7,-13,56,64,vermilion);
        for(let i=-1;i<=1;i++){
          hole(()=>petal(i*8,4,57,14,i*.73,ink));
          petal(i*8,17,32,12,PI+i*.73,honey);
        }
      },s);
    }
    for(const [x,y,s] of [[300,198,.86],[114,204,.91],[216,153,1.13]]){
      at(x,y,0,()=>{
        fill('M-60 90V2L0 -46L58 0V87Z',cream);
        fill('M22 90V-9L58 0V87Z','#e08236');
        fill('M-83 0Q-55 11 -14 -47L19 -48Q42 -4 83 0L67 15H-73Z',ink);
        stroke('M-78 3Q-47 6 -14 -43H19Q38 -1 80 3',red,5);
        for(let i=-1;i<=1;i++)stroke('M'+i*9+' -37l'+i*16+' 36',ruby,4);
        fill('M-16 86V37Q1 12 16 37V86Z',ruby);
        for(const a of [-38,36]){fill('M'+(a-11)+' 26h21v23h-21Z',pine);stroke('M'+a+' 26v22m-10 -11h20',honey,3);}
        stroke('M-64 6v57',ruby,2);ellipse(-64,33,10,14,red);stroke('M-67 33h6',gold,4);
      },s);
    }
    fill('M1 293Q29 251 105 260Q164 228 243 259Q331 234 394 293Z',pine);
    for(let i=0;i<34;i++)petal(56+8*i,282,10+rand()*22,11,rand(),leaf);
  },1.52));
  const flock=Array.from({length:3},(_,i)=>{
    const v=group(arch,0,0,37);
    const wing=group(v);
    const part=print(70,47,({fill})=>fill('M3 4Q24 6 31 31Q44 14 68 18Q45 25 34 45Q20 16 3 4Z',ink),2);
    sheet(wing,0,21,0,70,47,part,0);
    sheet(v,0,0,1,42,22,print(42,22,({fill})=>fill('M0 9C18 6 23 -2 28 6L41 10L30 11Q25 17 17 13L1 20L9 13Z',ink),3),0);
    v.scale.setScalar(.84-.16*i);
    return {v,wing};
  });
