// The weather and animals are synthesised in the shared audio context.
// ending.mp3 has two separate cues: textbook p. 9 at 0 s, a distant laugh at
// 9 s. Neither cue can run into the other. There is no additional music.
function moonAmbience(ctx,ending){
  const noop=()=>{};
  if(!ctx||ctx.state==='closed')return {scene:noop,effect:noop,speak:noop,mute:noop,pause:noop,dispose:noop};
  let place='',startAt=0,paused=false,muted=false,dead=false,hidden=document.hidden;
  let recording=null,cue=null,giggled=false,stepNo=0;
  const out=ctx.createGain(),bed=ctx.createGain(),voices=ctx.createGain();
  out.connect(ctx.destination);bed.connect(out);voices.connect(out);
  const active=new Set(),timers=new Set(),lastHit={};
  const noise=ctx.createBuffer(1,72000,24000);
  const samples=noise.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  const random=(a,b)=>a+(b-a)*Math.random();
  const now=()=>ctx.currentTime;
  const audible=()=>!dead&&!muted&&!paused&&!hidden&&ctx.state!=='closed';
  function fade(gain,v,time){
    gain.cancelScheduledValues(now());
    gain.setTargetAtTime(v,now(),time);
  }
  function later(fn,seconds){
    const timer=setTimeout(()=>{
      timers.delete(timer);
      if(audible())fn();
    },seconds*1000);
    timers.add(timer);
  }
  function pan(node,p){
    if(!ctx.createStereoPanner||!p)return node;
    const stereo=ctx.createStereoPanner();
    stereo.pan.value=p;
    node.connect(stereo);
    return stereo;
  }
  // Transients stop on the audio clock, even if drawing a frame stalls.
  function play(source,shaper,level,length,delay=0,attack=.016,p=0){
    const t=now()+delay,volume=ctx.createGain();
    if(shaper!==source)source.connect(shaper);
    shaper.connect(volume);
    const tail=pan(volume,p);
    tail.connect(bed);
    const env=volume.gain;
    // Future gusts must already be silent when a scene change cancels the
    // first ramp, including Safari's cancelScheduledValues fallback.
    env.value=0;
    env.setValueAtTime(0,t);
    env.linearRampToValueAtTime(level,t+attack);
    env.exponentialRampToValueAtTime(level*.012,t+length);
    env.linearRampToValueAtTime(0,t+length+.016);
    const item={source,env,start:t};
    active.add(item);
    source.onended=()=>{
      active.delete(item);
      for(const node of [source,shaper,volume,tail])node.disconnect();
    };
    if(source.buffer)source.start(t,random(0,noise.duration));
    else source.start(t);
    source.stop(t+length+.023);
  }
  function breeze(hz,q,level,length,delay=0,attack=.03,p=0){
    const source=ctx.createBufferSource(),f=ctx.createBiquadFilter();
    source.buffer=noise;source.loop=true;
    f.type='bandpass';f.Q.value=q;
    f.frequency.setValueAtTime(hz,now()+delay);
    f.frequency.exponentialRampToValueAtTime(hz*random(.58,.91),now()+delay+length);
    play(source,f,level,length,delay,attack,p);
  }
  function call(from,to,level,length,delay=0,p=0){
    const osc=ctx.createOscillator(),t=now()+delay;
    osc.frequency.setValueAtTime(from,t);
    osc.frequency.exponentialRampToValueAtTime(to,t+length*.74);
    play(osc,osc,level,length,delay,Math.min(.028,length*.32),p);
  }
  function bird(soft){
    const hz=random(1830,2380),side=random(-.77,.72),v=soft?.005:.009;
    call(hz*.83,hz*1.33,v,.157,0,side);
    call(hz*1.25,hz*.92,v*.81,.12,.113,side);
    call(hz*1.04,hz*1.54,v*.78,.178,.268,side);
    if(!soft)call(hz*.95,hz*1.21,v*.56,.092,.55,side);
  }
  function cricket(scale=1){
    const hz=random(3370,3940),side=random(-.83,.83);
    for(let k=0;k<4;k++)call(hz,hz*1.044,.0042*scale,.042,k*.052,side);
  }
  function frog(){
    const low=random(275,356),side=random(-.65,.65);
    for(let j=0;j<2;j++){
      const t=.245*j;
      call(low,low*.72,.013,.228,t,side);
      for(let k=0;k<5;k++){
        const f=low*(2.35-.17*k);
        call(f,f*.84,.011-.0013*k,.052,t+k*.032,side);
      }
      breeze(734,4.6,.078,.25,t,.032,side);
    }
  }
  // Low wind, close reeds, breaking waves. Each is a separate noise band.
  const air={
    page:[.032,.01,0],home:[.035,.019,.004],stars:[.032,.012,0],
    willow:[.039,.024,0],pond:[.032,.016,.009],dream:[.018,.005,.003],
    scroll:[.021,.004,0],lake:[.034,.008,.027],dunes:[.066,.011,0],
    sea:[.049,.006,.098],peaks:[.071,.004,0],choice:[.025,.006,0],
    garden:[.032,.018,.007],return:[.019,.007,.003],port:[.036,.007,.048]
  };
  function wind(){
    const [low,rustle,wave]=air[place]||[0,0,0];
    if(!low)return;
    const p=random(-.44,.44);
    breeze(random(215,405),.66,low,6.3,0,1.86,p);
    breeze(random(1190,1760),1.4,rustle,3.8,.22,1.15,-p);
    if(wave){
      breeze(570,.67,wave,4.9,.17,1.42,-p);
      breeze(2150,.95,wave*.38,3.25,.61,1.25,p);
    }
    later(wind,random(1.85,2.59));
  }
  function wildlife(){
    const seconds=now()-startAt;
    if(place==='page'&&seconds<4){bird(seconds>2);later(wildlife,2.76);return;}
    if(place==='garden'){bird(true);later(wildlife,random(8.5,14));return;}
    if(place==='return'&&seconds>2)return;
    if(!['page','home','willow','stars','pond','return'].includes(place))return;
    cricket(place==='return'?.42:random(.64,1.06));
    if(Math.random()<.6)later(()=>cricket(.5),random(.28,.49));
    if(place!=='return'&&Math.random()<.31)later(frog,random(.57,1.26));
    later(wildlife,random(1.54,2.67));
  }
  function startBed(){
    if(!audible()||!air[place])return;
    wind();later(wildlife,.41);
    if(place==='pond')later(frog,1.03);
  }
  function stopBed(time){
    timers.forEach(clearTimeout);timers.clear();
    for(const {source,env,start} of active){
      if(start>=now()){source.stop(now());continue;}
      if(env.cancelAndHoldAtTime)env.cancelAndHoldAtTime(now());
      else{const v=env.value;env.cancelScheduledValues(now());env.setValueAtTime(v,now());}
      env.linearRampToValueAtTime(0,now()+time);
      source.stop(now()+time+.01);
    }
    active.clear();
  }
  function stopVoice(keep=false){
    if(cue?.source){
      cue.offset+=Math.max(0,now()-cue.at);
      fade(cue.env,0,.009);
      cue.source.stop(now()+.046);
      cue.source=null;
    }
    if(!keep)cue=null;
    fade(bed.gain,1,.26);
  }
  function startVoice(){
    if(!audible()||!cue||cue.source||!recording)return;
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    const laugh=cue.laugh,offset=cue.offset;
    const duration=Math.min(laugh?recording.duration:8.60,recording.duration)-offset;
    if(duration<=0){cue=null;return;}
    source.buffer=recording;source.connect(gain);gain.connect(voices);
    gain.gain.value=laugh?.18:.86;
    cue.at=now()+.052;cue.source=source;cue.env=gain.gain;
    fade(bed.gain,laugh?.65:.39,.085);
    source.onended=()=>{
      source.disconnect();gain.disconnect();
      if(cue?.source===source){cue=null;fade(bed.gain,1,.25);}
    };
    source.start(cue.at,offset,duration);
  }
  if(ending){
    try{
      const bytes=Uint8Array.from(atob(ending),ch=>ch.charCodeAt(0));
      ctx.decodeAudioData(bytes.buffer).then(buffer=>{
        if(!dead){recording=buffer;startVoice();}
      }).catch(()=>{cue=null;});
    }catch{recording=null;}
  }
  function effect(name){
    if(!audible()||!air[place])return;
    if(now()-(lastHit[name]??-10)<(name==='cicada'?.7:.15))return;
    lastHit[name]=now();
    if(name==='star')call(3190,4050,.007,.068);
    if(name==='laugh'&&!giggled&&!cue){
      giggled=true;cue={offset:9,laugh:true};startVoice();
    }
    if(name==='splash'){
      breeze(1070,.78,.13,.47,0,.018);
      call(429,174,.064,.144);
      for(let k=0;k<5;k++){
        const low=random(460,1090);
        call(low,low*1.76,.018,.077,.035+.051*k,random(-.55,.55));
      }
    }
    if(name==='step'){
      const p=stepNo++%2?.16:-.16;
      breeze(178,.8,.19,.235,0,.012,p);
      breeze(1212,1.52,.07,.20,.041,.027,p);
    }
    if(name==='cicada'){
      breeze(2751,6,.047,.82,0,.12,-.46);
      for(let k=0;k<13;k++)call(2640+17*k,3210,.0107,.055,k*.054,-.46);
      breeze(843,1.78,.07,.3,.81,.035,.13);
    }
  }
  function change(id){
    if(dead||place===id)return;
    stopVoice();stopBed(.48);
    place=id;startAt=now();
    startBed();
    if(id==='return')effect('laugh');
  }
  function update(){
    if(dead)return;
    if(!audible()){
      stopVoice(true);stopBed(.05);fade(out.gain,0,.009);
    }else{
      fade(out.gain,1,.037);startBed();startVoice();
    }
  }
  function visibility(){hidden=document.hidden;update();}
  document.addEventListener('visibilitychange',visibility);
  return {
    scene:change,effect,
    speak(){
      if(dead||!ending)return;
      stopVoice();cue={offset:0,laugh:false};startVoice();
    },
    mute(on){if(muted!==!!on){muted=!!on;update();}},
    pause(on){if(paused!==!!on){paused=!!on;update();}},
    dispose(){
      if(dead)return;
      dead=true;
      document.removeEventListener('visibilitychange',visibility);
      stopVoice();stopBed(.05);fade(out.gain,0,.009);
      recording=null;
      setTimeout(()=>{out.disconnect();bed.disconnect();voices.disconnect();},112);
    }
  };
}
