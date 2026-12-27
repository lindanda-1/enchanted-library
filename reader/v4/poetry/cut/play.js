  const ease=x=>x*x*(3-2*x),unit=x=>max(0,min(1,x));
  let lastSong=-1,returnStart=-1,travel=0;
  function update(t,rise,take){
    const {line,progress,film}=take;
    clock=t;hinges(t,rise);
    const hour=state.sunset??state.hour;
    const breeze=state.wind/50;
    contact.material.opacity=.96*unit(rise*4-.45);
    sun.position.y=hour<24?548-hour*.83:528-4.6*(hour-24);
    for(const [i,{x,v}] of clouds.entries())v.position.x=x+17*breeze*sin(.38*t+i);
    for(const [i,{v,wing}] of flock.entries()){
      const a=t*.39+i*.38;
      v.position.x=189*sin(a)-38;
      v.position.y=444+24*sin(2*a)+i*20;
      v.rotation.z=.23*sin(2*a);
      v.rotation.y=cos(a)>0?0:PI;
      wing.rotation.x=.94*sin(8*t+i);
    }
    ranges.forEach(h=>h.scale.y=state.ridge/100);
    pool.scale.x=.62+.004*state.level;pool.scale.z=.46+.0057*state.level;
    glints.position.z=134-(hour-24)*2.5+4*sin(t*2);
    glints.scale.x=313+50*unit(1-abs(hour-68)/26)+14*sin(t*3);
    glints.visible=hour<98;
    glints.scale.y=383*max(.05,unit((100-hour)/30));
    for(const b of tufts)b.scale.y=.19+.0085*state.grass;
    branches.forEach((v,i)=>v.rotation.z=breeze*(.044+.09*sin(t*1.65+.41*i)));
    for(const r of rings){
      const age=(t-r.t0)/1.75;
      r.m.visible=age>=0&&age<1;
      if(!r.m.visible)continue;
      r.m.scale.set(65+283*age,42+131*age,1);r.m.material.opacity=1-age;
    }
    // Animal progresses along the embankment, then pauses for the flute.
    if(film){
      travel=line<2?0:line===2?(reduced?.66:ease(unit(progress*1.19))):1;
      returnStart=-1;
    }else if(rise===1&&returnStart<0)returnStart=t;
    const walk=film||returnStart<0?travel:reduced?1:travel+(1-travel)*ease(unit((t-returnStart)*1.2));
    const stride=sin(PI*walk),beat=walk*tau*2.3;
    animal.position.x=64+202*(1-walk)-2.55*state.path;
    const bob=sin(t*2.2)*1.55+cos(beat*2)*stride*4;
    contact.position.x=animal.position.x-33;
    contact.position.z=319+sin(animal.rotation.x)*65;
    back.position.y=113+bob;
    legs.forEach((v,i)=>v.rotation.z=(i%3?1:-1)*(.128+stride*.46*sin(beat)));
    skull.rotation.z=.06+.068*sin(t*1.73)+stride*.10*sin(beat);
    tail.rotation.z=.33*sin(2*t)+.14*sin(3.2*t);
    bell.rotation.z=.14*sin(4.1*t)+.33*stride*sin(beat);
    rider.rotation.z=state.side?-.106+.032*sin(t*2)+.04*sin(beat)*stride:0;
    knees[0].rotation.z=state.side?.16+.27*sin(3*t):-.41;
    knees[1].rotation.z=state.side?.51+.24*sin(3*t+.73):.34;
    knees[0].visible=state.side;
    face.rotation.z=.09+.046*sin(t*1.67);
    pipe.rotation.z=-.195+.052*sin(t*3.2);
    fringe.rotation.z=.23+.32*sin(t*3);
    if(film&&line===3&&!reduced){
      const key=Math.floor(progress*7);
      if(key!==lastSong)blow([0,2,3,1,4,2,5][key%7]);
      lastSong=key;
    }else lastSong=-1;
    let accent=0;
    for(const {v,t0,i} of notes){
      const age=reduced?.31:(t-t0)/1.35;
      v.visible=t0>=0&&line===3&&age<1&&(!reduced||v===notes[(nextBird-1)%notes.length]?.v);
      if(!v.visible)continue;
      accent=max(accent,(1-age)**6);
      v.position.set(animal.position.x+185+168*age,297+33+age*(112+i*23)+19*sin(8*age+i),361);
      v.rotation.z=.34+.37*sin(age*7);
      v.rotation.y=PI*.5*unit((age-.72)/.28);
    }
    hands[0].rotation.z=-.30+.08*sin(5*t)+.14*accent;
    hands[1].rotation.z=-.71-.08*sin(5*t)-.13*accent;
  }
  function shot(i,t,film,portrait){
    const k=film?1:0,x=animal.position.x/1000;
    if(!film&&i===1)return [0,0,0,.35,0,1,0];
    switch(i){
      case 0:return [-.03-.105*t,.092,.014,.76-.16*t,.40-.32*t,film?(portrait?1.19:1.33)+.15*t:1.06,k];
      case 1:return [0,.346-.17*t,-.192,.266+.055*t,-.16+.2*t,(portrait?1.38:1.46)+.14*t,k];
      case 2:return [x-.053,.194,.318,.29-.10*t,-.41+.39*t,film?(portrait?1.67:1.86)+.19*t:1.42,k];
      case 3:return [x+.016,.307,.368,.144-.060*t,.16+.28*t,film?(portrait?2.78:2.57)+.5*t:1.96,k];
      default:return [0,.20,0,.34,0,1,k];
    }
  }
  return {timedFolds:true,root,water,animal,update,dispose,shot,blow,ripple,sunWorld:()=>sun.getWorldPosition(sunPoint)};
}
