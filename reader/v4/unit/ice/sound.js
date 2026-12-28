// Timeline and audio clock are distinct. Do not advance the score while a
// child studies a word or manipulates an object. All sounds stay in the reader.
function winterSound(ctx,n){
  if(!ctx)return new Proxy({},{get:()=>()=>{}});
  const bus=ctx.createGain(),air=ctx.createGain(),music=ctx.createGain();
  bus.connect(ctx.destination);air.connect(bus);music.connect(bus);
  air.gain.value=music.gain.value=0;
  const voices=new Map(),nodes=new Set();
  let bg=null,coach=null,muted=false,dead=false,run=false,token=0;
  const now=()=>ctx.currentTime;
  const load=key=>{
    if(!voices.has(key)){
      const bytes=Uint8Array.from(atob(n.media[key]),x=>x.charCodeAt(0));
      voices.set(key,ctx.decodeAudioData(bytes.buffer).catch(()=>null));
    }
    return voices.get(key);
  };
  load('waltz');
  function track(o){
    nodes.add(o);o.onended=()=>{nodes.delete(o);o.disconnect();};return o;
  }
  const buf=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),samples=buf.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  const breeze=track(ctx.createBufferSource()),filter=ctx.createBiquadFilter();
  breeze.buffer=buf;breeze.loop=true;filter.frequency.value=690;
  breeze.connect(filter);filter.connect(air);breeze.start();
  function stopLine(){
    token++;coach?.stop();coach=null;
  }
  async function line(i){
    stopLine();
    const id=token;
    if(dead||muted)return;
    const b=await load('voice'+i);
    if(!b||dead||id!==token||muted)return;
    coach=track(ctx.createBufferSource());coach.buffer=b;coach.connect(bus);coach.start();
    const source=coach,clean=source.onended;
    source.onended=()=>{clean();if(coach===source)coach=null;};
  }
  function score(active){
    run=active;
    if(!active||n.t>=80||muted){
      bg?.stop();bg=null;
      air.gain.setTargetAtTime(0,now(),.036);return;
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    load('waltz').then(b=>{
      if(!b||dead||bg||!run||n.t>=80||muted)return;
      bg=track(ctx.createBufferSource());bg.buffer=b;bg.connect(music);
      bg.start(0,n.t);
    });
  }
  function mute(v){
    muted=v;
    if(dead)return;
    bus.gain.setTargetAtTime(v?0:1,now(),.013);
    if(v)stopLine();
    score(run);
  }
  const space=ctx.createGain(),pan=ctx.createStereoPanner?.()||ctx.createGain();
  space.connect(pan);pan.connect(bus);
  const hall=ctx.createDelay(.6),tail=ctx.createGain();
  hall.delayTime.value=.27;tail.gain.value=.26;pan.connect(hall);hall.connect(tail);tail.connect(bus);tail.connect(hall);
  // Short inharmonic resonances of thin ice, not notes on an equal-tempered scale.
  function strike(power,broken=false){
    if(muted||dead)return;
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    const when=now();
    for(let i=0;i<(broken?23:6);i++){
      const o=track(ctx.createOscillator()),g=ctx.createGain();
      const at=when+(broken?Math.random()**2*.48:i*.001);
      const life=broken?.04+Math.random()*.32:1.85/(1+i*.58);
      o.frequency.value=broken?880+Math.random()*4300:[1033,1627,2890,3121,4813,6647][i]*(.99+.015*power);
      o.connect(g);g.connect(space);
      g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(power*(broken?.054:.147/(1+i)),at+.002);
      g.gain.exponentialRampToValueAtTime(.0001,at+life);o.start(at);o.stop(at+life+.002);
    }
  }
  function tick(){
    if(muted||dead)return;
    const t=n.t,level=run&&t<80;
    music.gain.setTargetAtTime(level?(coach ? .075 : .235):0,now(),.045);
    air.gain.setTargetAtTime(level?(.016+(t<11?.085:.011)*(.5+.5*Math.sin(1.3*t))):0,now(),.2);
    if(pan.pan)pan.pan.setTargetAtTime(n.pan||0,now(),.04);
    space.gain.setTargetAtTime(Math.min(1.3,.98/(n.range||1)),now(),.06);
    if(bg&&t>=80)score(false);
  }
  function dispose(){
    if(dead)return;dead=true;stopLine();
    nodes.forEach(v=>{v.stop();v.disconnect();});nodes.clear();
    [air,filter,bus,music,space,pan,hall,tail].forEach(o=>o.disconnect());voices.clear();
  }
  return {mute,score,tick,line,stopLine,strike,dispose};
}
