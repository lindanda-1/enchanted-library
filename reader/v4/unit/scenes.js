// Shot coordinates are relative to the book. The six readings share a
// camera and sound clock, but each model has its own articulated action.
const stories={};
stories.fields=({art,group,rand,pick,ball,stick,box,base,mountains,cottage,child,tufts,haze,
                 gold,milk,dark,wood,jade,tau,sin,cos})=>{
  base(0x9aba50,0x92613b);
  mountains(art,[0x87b29b,0x699d8c,0x87ac80]);
  const sky=group(art,0,.12,-.4);
  ball(sky,0,0,0,.124,.124,.042,0xffd462,0,28);
  const glow=haze(sky,0,0,.03,.65,.65,0xffcf54,.48);
  cottage(art,-.31,-.225,1.03);
  const lantern=haze(art,-.227,.211,-.04,.59,.52,0xff981a,.04);
  const tree=group(art,.497,.067,-.061);
  stick(tree,0,0,0,.043,.49,0,.063,wood,.031);
  for(let i=0;i<14;i++){
    const a=tau*i/14,x=cos(a)*.211,z=sin(a)*.148,y=.42+rand()*.17;
    stick(tree,.034,.26,0,x,y,z,.021,0x603f2e,.008);
    ball(tree,x,y,z,.132,.12,.123,pick([0x297759,0x569749,0x99ba45,0x7ba740]),0,12);
    for(let j=0;j<9;j++)ball(tree,x+(rand()-.5)*.23,y+.071+rand()*.05,z+rand()*.1,.033,.017,.016,
      pick([0xadd248,0x7eb644,0xc1d94d]),rand()*2);
  }
  ball(tree,0,.602,0,.199,.126,.162,0x569b51);
  const wheel=group(art,-.172,.203,.029);
  for(let i=0;i<20;i++){
    const a=tau*i/20,b=tau*(i+1)/20;
    stick(wheel,.105*cos(a),.105*sin(a),0,.105*cos(b),.105*sin(b),0,.009,0x854026);
    if(!(i%2))stick(wheel,0,0,0,.104*cos(a),.104*sin(a),0,.004,0xad6134);
  }
  ball(wheel,0,0,0,.031,.03,.028,0xe5a754);
  const thread=group(art,-.029,.078,.102);
  stick(thread,0,0,0,0,.12,0,.033,milk);
  stick(art,-.17,.08,.05,-.17,.207,.05,.009,wood);
  stick(art,-.17,.211,.05,-.027,.12,.105,.002,milk);
  const worker=child(art,-.426,.13,.95,0x356a74,'farmer',.38);
  stick(worker.right,.032,.048,-.03,.118,-.17,.191,.007,wood);
  box(worker.right,.119,-.17,.201,.081,.02,.048,dark);
  const kid=child(art,.283,.16,.71,0xda5428,'child',-.51);
  stick(kid.left,-.05,-.038,.09,-.11,-.19,.161,.008,wood);
  ball(kid.left,-.111,-.19,.161,.034,.024,.021,jade);
  for(let j=0;j<4;j++){
    const col=group(art,-.29+j*.11,.077,.348);
    ball(col,0,0,0,.059,.018,.109,0x986438);
    for(let i=0;i<4;i++)for(const k of [-1,1])
      ball(col,-k*.012,.028,(i-1.5)*.044,.011,.041,.009,0x477632,k*.42);
  }
  const vine=group(art,.267,.083,.324);
  for(let i=0;i<8;i++){
    const a=tau*i/8;
    ball(vine,.096*cos(a),.03,.073*sin(a),.041,.025,.039,0x3b873f,-a);
    ball(vine,.031*cos(a),.064,.031*sin(a),.044,.071,.044,i%2?0x8ec63c:0x46964c);
  }
  stick(vine,0,.126,0,.024,.156,0,.008,jade,.005);
  tufts(art,62,[0xd9c64f,0x447942,0x80a13e]);
  return {
    keys:['dusk','spindle','imitate','melon'],
    views:[[-.29,.31,.01,.27,.24,1.44],[-.18,.226,.05,.298,-.31,1.93],[.21,.267,.139,.20,-.52,2.05],[.291,.183,.269,.41,.36,2.07]],
    tint:([d])=>[1-.59*d,1-.45*d,1-.13*d],
    animate(t,d,w,k,m){
      sky.position.set(-.13+.285*d,.56-.29*d,-.41);
      glow.material.opacity=.54-.38*d;lantern.material.opacity=.03+d*.76;
      worker.right.rotation.x=.15+.26*sin(3*t);worker.head.rotation.x=.12+.13*cos(3*t);
      kid.left.rotation.x=k*.25+.23*sin(4*t)*k;
      kid.head.rotation.y=-.37+.68*k;kid.head.rotation.x=.21+m*.25;
      wheel.rotation.z=-.45*t-w*7;thread.scale.set(.5+w,.34+w*.67,.5+w);
      vine.scale.setScalar(.19+.81*m);
    }
  };
};
stories.ice=({art,group,rand,ball,stick,box,base,child,snow,haze,shadow,
              gold,milk,dark,wood,tau,sin,cos,PI})=>{
  base(0xd9edf2,0x59859c);
  const flakes=snow();
  for(let i=0;i<9;i++){
    const x=(i-4)*.166,z=.156*Math.abs(x)-.307;
    const h=.21+rand()*.3+(i===0||i===8?.175:0);
    stick(art,x,.07,z,x,h,z,.024,wood);
    for(let j=0;j<4;j++){
      const y=.137+h*j*.18,r=.145-j*.022;
      stick(art,x,y,z,x,y+.32*h,z,r,0x274a57,.005);
      stick(art,x,y+.046,z,x,y+.37*h,z,r*.91,0xf5fcff,.004);
    }
  }
  const kid=child(art,-.239,.092,1.27,0xe23630,'winter',.62);
  const basin=group(art,.106,.08,.215);
  shadow(art,.12,.21,.59,.35);
  ball(basin,0,.046,0,.202,.06,.174,0xb56625,0,26);
  ball(basin,0,.086,0,.216,.032,.187,0xffc45c,0,32);
  ball(basin,0,.094,0,.189,.03,.157,0xad5d24,0,32);
  ball(basin,0,.107,0,.18,.024,.147,0x7bc2da,0,32);
  const disc=group(art),silk=group(disc),gong=group(disc),pieces=group(art,.152,.082,.26);
  ball(gong,0,0,0,.166,.166,.028,0x79bee4,0,34);
  ball(gong,0,0,.015,.153,.153,.019,0xccf7ff,0,32);
  ball(gong,0,0,.021,.131,.131,.018,0x96d9f5,0,30);
  for(let j=0;j<6;j++){
    const spoke=group(gong);spoke.rotation.z=tau*j/6;
    stick(spoke,0,0,.04,0,.114,.039,.005,0xffffff);
    for(const k of [-1,1])stick(spoke,0,.063,.04,k*.031,.087,.04,.004,0xffffff);
  }
  for(const k of [-1,1]){
    stick(silk,0,.139,.044,k*.057,.244,0,.006,0xee3944);
    stick(silk,k*.057,.244,0,0,.269,0,.006,0xe82b3e);
    ball(silk,k*.026,.172,.045,.031,.013,.011,k<0?gold:0xec2c4d,k*.42);
  }
  const mallet=group(art,-.085,.269,.308);
  stick(mallet,0,0,0,.145,.122,.051,.01,0x914930);
  ball(mallet,.145,.122,.051,.033,.033,.033,0xcc2826);
  const flash=haze(disc,0,0,.054,.62,.62,0xe5faff,0);
  const shards=[];
  for(let i=0;i<14;i++){
    const a=tau*i/14;
    const shard=group(pieces);
    stick(shard,0,0,0,.032,.039,.01,.034,i%3?0x88dbfb:0xe7fcff,.001);
    shards.push([shard,cos(a)*(.16+.21*rand()),sin(a)*.163,.16+.37*rand()]);
  }
  return {
    keys:['lift','tie','strike','shatter'],intro:[1,1,0,0],
    views:[[.082,.282,.21,.7,.45,1.91],[.135,.481,.23,.18,-.28,1.89],[-.037,.4,.21,.24,.43,1.65],[.116,.169,.248,.55,-.35,1.77]],
    animate(t,l,r,k,b){
      flakes.position.set(.025*sin(t),.05*cos(1.3*t),0);
      disc.position.set(.106,.217+.165*l+.074*r,.215);
      disc.rotation.x=-(1-l)*1.5;disc.rotation.z=r*(.071+.17*k)*sin(4*t);
      disc.visible=b<.09;silk.scale.setScalar(Math.max(r,.0001));
      flash.material.opacity=k*(.35+.32*sin(7*t));
      mallet.rotation.z=(1-k)*.61+k*.36*cos(7*t);
      kid.right.rotation.x=-l*.97;kid.head.rotation.x=.36-.33*l+.38*b;
      pieces.visible=!disc.visible;
      shards.forEach(([s,x,z,h],i)=>{
        s.position.set(x*b,h*(1-b*b)+.029,z*b);
        s.rotation.set(i+b*3,i*b,b*7);
      });
    }
  };
};
stories.garden=({clayButterfly,art,group,rand,pick,ball,stick,box,base,child,blossom,tufts,
                 gold,milk,dark,wood,jade,tau,sin,cos})=>{
  base(0xa3c957,0x916336);
  for(let i=0;i<19;i++){
    const x=-.69+.076*i;
    box(art,x,.17,-.264,.057,.236,.027,0xc3884c,.15*(rand()-.5));
    ball(art,x,.141,-.282,.108,.115+rand()*.152,.102,pick([0x438649,0x83b735,0x2c8353]));
  }
  box(art,0,.131,-.231,1.446,.034,.027,0x874b33);
  box(art,0,.241,-.231,1.446,.027,.027,0x975333);
  const petals=group(art,-.44,.078,-.04);
  for(let i=0;i<10;i++){
    const x=rand()*.43-.229,y=.248+rand()*.364,z=rand()*.24-.087;
    stick(petals,x*.87,0,z,x,y,z,.008,jade);
    ball(petals,x-.031,y*.43,z,.041,.073,.014,0x428647,.8);
    ball(petals,x+.031,y*.69,z,.023,.063,.013,0x91bc46,-.8);
    blossom(petals,x,y,z,.057,i%3?0xffc12a:0xff811c,12);
  }
  for(let i=0;i<17;i++){
    const x=.08+i*.032;
    const y=.54+.12*sin(i*.19);
    if(!(i%4)){
      stick(art,x,.077,-.19,x,y,-.19,.008,wood);
      ball(art,x+.023,y-.092,-.159,.019,.088,.018,jade,.14);
    }
    ball(art,x,y,-.192,.05,.048,.046,pick([0x458f39,0x78a837,0x287346]));
    if(i%3===0)blossom(art,x,y-.017,-.146,.024,0xffd535);
  }
  const grandpa=child(art,.05,-.028,1.1,0x435d73,'old',-.58);
  const kid=child(art,-.187,.143,.744,0xec5134,'child',.42);
  stick(kid.right,0,0,0,.188,.025,.079,.012,wood);
  ball(kid.right,.19,.028,.079,.05,.024,.044,0xe6a03d);
  const drops=group(art,-.039,.286,.135);
  for(let i=0;i<63;i++){
    const t=rand();
    ball(drops,.056+.385*t,.284*sin(3.65*t)+rand()*.115,(rand()-.5)*t*.34,.007,.014,.007,i%2?0x7ce4ff:0xfaffff,-1.3+3*t,6);
  }
  const stalk=group(art,.322,.241,.24);
  stick(art,.322,.077,.24,.322,.243,.24,.008,0x659738);
  stick(stalk,0,0,0,.042,.141,0,.007,0xd69d38);
  for(let i=0;i<8;i++)for(const sign of [-1,1])
    ball(stalk,.006*i+.011*sign,i*.017+.036,0,.009,.021,.012,0xffc941,sign*.62);
  stick(art,.505,.073,.159,.505,.383,.159,.005,jade);
  for(let i=0;i<17;i++)ball(art,.504,.276+i*.007,.159,.029,.013,.022,0xb6cc46,.42*sin(i),6);
  for(let i=0;i<30;i++){
    const a=rand()*tau;
    if(cos(a)>.2&&sin(a)>.15)continue;
    const x=.668*cos(a),z=.378*sin(a);
    stick(art,x,.07,z,x,.132,z,.004,jade);
    blossom(art,x,.138,z,.021,pick([0xff5563,0xfffaf3,0xf89436]));
  }
  const fly=clayButterfly(),wings=[];
  // A dragonfly has a slender segmented abdomen and two pairs of long wings.
  // It is distinct from the butterflies at the opening of the text.
  const dragon=group(art);
  for(let j=0;j<9;j++)ball(dragon,-.012*j,0,0,.009,.009-j*.00055,.008,j%2?0x036979:0x30a28d);
  for(const s of [-1,1])ball(dragon,.016,.004,s*.009,.013,.014,.012,dark);
  const vanes=[];
  for(const s of [-1,1])for(const j of [-1,1]){
    const vane=group(dragon,-.016+.013*j,0,0);
    ball(vane,j*.013,.056*s,0,.014,.065,.006,0xc1eaff,-s*j*.23);
    stick(vane,0,0,0,j*.026,.11*s,0,.0018,0x357983);
    vanes.push([vane,s]);
  }
  for(let i=1;i<4;i++){
    const bug=group(art);ball(bug,0,0,0,.005,.035,.008,dark);
    for(const k of [-1,1]){
      const wing=group(bug);
      const c=[0x51d4e4,0xf66d27,0xfbf1dc,0xffbb33][i];
      for(const j of [-1,1]){
        ball(wing,k*.025,j*.012,0,.028,j>0?.035:.025,.008,dark,-k*j*.83);
        ball(wing,k*.024,j*.012,.003,.023,.024,.009,c,-k*j*.83);
        ball(wing,k*.037,j*.022,.011,.005,.006,.003,milk);
      }
      wings.push([bug,wing,i,k]);
    }
  }
  tufts(art,78,[0x396a32,0x65a62d,0xb9d331]);
  return {
    keys:['flight','grain','rain','buds'],
    views:[[-.395,.458,.095,.24,-.34,1.59],[.39,.271,.213,.21,.21,2.23],[-.023,.343,.125,.27,-.36,1.66],[-.065,.348,.062,.34,.13,1.23]],
    animate(t,f,g,r,b){
      fly(t,f);
      dragon.position.set(.26-.59*f+.082*cos(3*t),.435+.105*sin(4*f+t*2.45),.365);
      dragon.rotation.z=.29*sin(2.35*t);
      dragon.rotation.y=Math.PI;
      dragon.visible=f>.18&&r<.7;
      vanes.forEach(([v,s])=>v.rotation.x=s*(.71+.4*sin(22*t)));
      stalk.rotation.z=-g*1.27;
      petals.scale.y=.79+.21*b+.02*sin(t);
      kid.right.rotation.x=-.71*r;kid.head.rotation.x=-.18*r;grandpa.head.rotation.x=.21+.06*sin(t);
      drops.scale.setScalar(Math.max(.001,r));drops.rotation.x=.16*sin(3*t);
      for(const [bug,wing,i,k] of wings){
        bug.position.set(-.491+.27*i+.23*sin(1.26*t+i+f*4),.48+.127*sin(1.74*t+1.4*i)+f*.077,.103+.172*cos(t+i+f*5));
        wing.rotation.y=k*(.75+.72*sin(11*t+i));bug.rotation.z=.6*sin(t*2+i);
      }
    }
  };
};
stories.moon=({art,group,rand,pick,ball,stick,base,child,cottage,mountains,haze,
               gold,milk,dark,wood,jade,tau,sin,cos})=>{
  base(0x234767,0x18223f);
  // A round fan of night sky stands behind the miniature lake.
  const sky=group(art,.032,.474,-.362);
  ball(sky,0,0,0,.496,.496,.037,0xecbd72,0,48);
  ball(sky,0,0,.004,.487,.49,.04,0x1b2956,0,48);
  const lights=group(sky);
  for(let i=0;i<123;i++){
    const a=rand()*tau,d=.456*Math.sqrt(rand()),r=rand()*.004+.0015;
    ball(lights,d*cos(a),d*sin(a),.048,r,r,r,milk,0,6);
  }
  const moon=group(sky,.075,.188,.067);
  ball(moon,0,0,0,.107,.107,.018,0xffe8a2,0,42);
  haze(moon,0,0,.01,.63,.63,0xffd371,.55);
  for(let i=0;i<11;i++)ball(sky,rand()*.54-.27,.057+rand()*.035,.07,.077,.005,.013,0x717897);
  const distant=group(art),shore=group(art);
  mountains(distant,[0x314b71,0x3c6d85,0x316287]);
  for(let j=0;j<19;j++){
    const x=rand()*1.18-.59;
    ball(distant,x,.082+rand()*.046,.04,.07+rand()*.13,.005,.047,0x6c98a5);
  }
  mountains(shore,[0x276363,0x244959,0x32566a]);
  cottage(shore,-.39,-.167,.67);
  haze(shore,-.386,.158,-.058,.33,.23,0xf99b48,.61);
  ball(shore,-.416,.077,.125,.304,.04,.198,0x317268);
  const boy=child(shore,-.325,.135,.646,0xe67a38,'child',1.64);
  boy.head.rotation.x=-.45;
  for(let i=0;i<44;i++){
    const x=(rand()*.249+.438)*(i%2?1:-1),z=rand()*.465-.149,h=rand()*.255+.128;
    stick(shore,x,.078,z,x+.045,h,z,.003,0x72895b);
    ball(shore,x+.047,h,z,.009,.032,.009,0xebc37a,-.34);
    ball(shore,x-.013,h*.61,z,.011,.072,.01,0x467d5f,.51);
  }
  const path=group(art,.106,.081,.183),flies=group(shore);
  for(let i=0;i<52;i++){
    const z=rand()*.61-.324;
    ball(path,(rand()-.5)*.224,0,z,.014+.065*rand(),.002,.006,pick([0x91babc,0xffdd8b,0xffedaf]));
    ball(art,(rand()-.5)*.94,.08,(rand()-.5)*.522,.029,.002,.005,0x568b99);
    ball(flies,(rand()-.5)*1.13,.124+rand()*.341,.027+rand()*.372,.004,.005,.004,0xffe673,0,6);
  }
  const reflection=haze(path,0,.005,0,.38,.67,0xffdd88,.31,true);
  return {
    keys:['reflection','stars','far','memory'],intro:[1,1,0,0],
    views:[[.063,.265,.045,.48,.18,1.34],[-.283,.368,.008,.18,-.433,1.51],[.084,.436,-.165,.184,.31,1.46],[-.047,.338,-.03,.243,-.095,1.16]],
    animate(t,r,s,f,m){
      const travel=f*(1-m);
      shore.scale.y=1-travel*.937;shore.visible=travel<.92;
      distant.scale.y=.26+1.3*travel;distant.position.z=.179*travel;
      moon.scale.setScalar(.956+travel*.31);
      path.scale.set(.033+r*(.9+.095*cos(3*t)),1,.033+r);
      reflection.material.opacity=.29+.09*sin(3*t);
      lights.scale.set(.75+.25*s,.75+.25*s,1);
      flies.position.set(.05*cos(t),.04*sin(1.76*t),0);
      flies.scale.setScalar(.65+.35*s);
    }
  };
};
stories.plum=({art,group,rand,pick,calligraphy,ball,stick,box,line,base,snow,blossom,haze,
               gold,milk,dark,wood,tau,sin,cos})=>{
  base(0xebe3dd,0x63343a);
  const paper=group(art,-.081,.413,-.226);
  box(paper,0,0,0,.976,.665,.019,0xd8af78);
  box(paper,0,0,.011,.913,.586,.008,0xfff2cd);
  for(const sign of [-1,1]){
    stick(paper,sign*.501,-.373,0,sign*.501,.373,0,.031,0x623130);
    for(const k of [-1,1])stick(paper,sign*.501,k*.348,0,sign*.501,k*.398,0,.029,gold);
  }
  // The impression on the silk and its raised, flowering counterpart.
  const verse=group(paper);
  calligraphy(verse,.209,0,.031,['独在异乡为异客','每逢佳节倍思亲']);
  const ink=group(paper,-.433,-.281,.025);
  for(let i=0;i<16;i++){
    const h=.05+rand()*.094;
    ball(ink,.026+i*.051,h*.49,0,.053,h*.58,.003,pick([0xaaa696,0x8e9084,0xc2ba9d]),.21);
  }
  const brush=[[.047,0,0],[.149,.197,0],[.09,.319,0],[.264,.475,0],[.388,.504,0]];
  line(ink,brush,.012,0x383741);
  line(ink,[[.109,.311,0],[.268,.325,0],[.432,.462,0],[.621,.474,0]],.007,0x4f4642);
  for(let i=0;i<15;i++)blossom(ink,.155+rand()*.441,.351+rand()*.163,.014,.014,0x704342);
  box(paper,.362,.151,.021,.049,.066,.007,0xb5382d);
  for(const k of [-1,1])line(paper,[[.347,.151+.02*k,.026],[.378,.151+.02*k,.026],[.371,.151+.005*k,.026]],.002,milk);
  const tree=group(art,.495,.061,.146),flowers=[];
  const trunk=[[0,0,0],[.012,.177,0],[-.137,.307,-.01],[-.196,.483,0],[-.404,.542,.018],[-.506,.667,.015]];
  for(let i=1;i<trunk.length;i++)stick(tree,...trunk[i-1],...trunk[i],.061-i*.009,0x392438,.053-i*.009);
  for(let i=0;i<12;i++){
    const start=trunk[1+i%4];
    const sign=i%2?-1:1;
    const mid=[start[0]+sign*rand()*.189,start[1]+rand()*.165,start[2]+rand()*.119];
    const tip=[mid[0]+sign*.134,mid[1]+rand()*.143,mid[2]-.034];
    stick(tree,...start,...mid,.016,0x472839,.008);
    stick(tree,...mid,...tip,.009,0x3a2333,.002);
    const bud=group(tree,...mid);flowers.push(bud);
    for(let j=0;j<3;j++){
      const x=j*.049*sign,y=j*.028+rand()*.036;
      blossom(bud,x,y,.021,.033,pick([0xe21a51,0xb21337,0xff6f78,0xf14454]));
      ball(bud,x+.017,y+.033,.013,.012,.017,.014,0xeb3453);
      for(let k=0;k<5;k++)ball(bud,x+.011*cos(tau*k/5),y+.011*sin(tau*k/5),.037,.003,.003,.003,milk,0,6);
    }
  }
  const cloth=group(art,-.25,.144,.249);
  cloth.rotation.set(-.76,.23,.26);
  box(cloth,0,0,0,.347,.347,.008,0x9e3243);
  box(cloth,0,0,.005,.326,.326,.007,0xfff7df);
  line(cloth,[[-.151,-.14,.013],[-.063,-.067,.013],[-.034,.024,.013],[.054,.074,.013],[.108,.147,.013]],.006,wood);
  for(let j=0;j<6;j++)blossom(cloth,-.083+.036*j,.041*j-.07,.029,.021,0xc31b45);
  const flakes=snow();
  return {
    keys:['letter','ink','frost','gift'],intro:[1,1,1,0],
    views:[[-.143,.414,-.133,.207,-.211,1.27],[-.281,.423,-.152,.14,.29,1.84],[.316,.486,.117,.22,.32,1.54],[-.179,.297,.224,.5,-.26,1.91]],
    animate(t,l,k,f,g){
      paper.scale.x=.39+.61*l;
      verse.position.x=-.16+.40*k;
      verse.scale.x=.97-.25*k;
      ink.scale.setScalar(.03+.97*k);
      tree.scale.setScalar(.66+.14*k+.2*f);
      tree.rotation.z=.028*sin(2*t)*f;
      flowers.forEach((p,i)=>p.scale.setScalar(.43+.57*Math.max(0,Math.min(1,f*1.36-(i%4)*.116))));
      flakes.visible=f>.04;flakes.scale.y=.58+.42*f;
      flakes.position.set(.054*cos(t),.032*sin(2*t),.012);
      cloth.scale.setScalar(.008+.992*g);cloth.position.y=.13+.212*g;cloth.rotation.y=.14+.12*sin(t);
    }
  };
};
