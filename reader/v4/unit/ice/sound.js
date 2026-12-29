// Each stretch plays on the Web Audio clock up to the next hands-on stop.
// Live objects have a separate lifetime: a tap must ring even with the camera held.
function winterSound(ctx,n,levels,stops){
  if(!ctx)return new Proxy({},{get:()=>()=>{}});
  const now=()=>ctx.currentTime,clamp=(x,max=1)=>Math.max(0,Math.min(max,x));
  const gain=(to,value=1)=>{
    const g=ctx.createGain();g.gain.value=value;g.connect(to);return g;
  };
  const limiter=ctx.createDynamicsCompressor();
  limiter.threshold.value=-7;limiter.knee.value=5;limiter.ratio.value=10;
  limiter.attack.value=.002;limiter.release.value=.16;limiter.connect(ctx.destination);
  const bus=gain(limiter,.9),music=gain(bus),voice=gain(bus),fx=gain(bus);
  const channels={music,voice,fx};
  const soft=(param,x,t=.025)=>param.setTargetAtTime(x,now(),t);
  function volume(key,pct,initial=false){
    const param=channels[key].gain,level=clamp(pct/100);
    if(initial)param.value=level;else soft(param,level);
  }
  for(const key in channels)volume(key,levels[key],true);

  const buffers=new Map(),pending=new Map();
  let dead=false,muted=false,running=false,epoch=0,lineToken=0,coach=null,lastDrag=-1;
  const network=new Set([bus,music,voice,fx,limiter]);
  function fetchClip(key){
    if(!pending.has(key)){
      const bytes=Uint8Array.from(atob(n.media[key]),x=>x.charCodeAt(0));
      pending.set(key,ctx.decodeAudioData(bytes.buffer).then(b=>{
        if(!dead)buffers.set(key,b);
        return b;
      }).catch(()=>null));
    }
    return pending.get(key);
  }
  // Work starts only after the reader has selected this poem. Re-entry creates
  // fresh nodes, but a pause, scrub or volume edit never re-decodes the atlas.
  const ready=Promise.all(['cues','dawn','waltz','voice0','voice1','voice2','voice3'].map(fetchClip));
  function unlock(){
    if(!dead&&ctx.state!=='running'&&ctx.resume)ctx.resume().catch(()=>{});
  }
  const live=new Set(),film=new Set();
  function clear(set){
    for(const node of set){node.stop();node.disconnect();}
    set.clear();
  }
  function track(o,set,extras=[]){
    set.add(o);
    o.onended=()=>{o.disconnect();extras.forEach(x=>x.disconnect());set.delete(o);if(o===coach)coach=null;};
    return o;
  }
  function stereo(to,p){
    if(!ctx.createStereoPanner)return gain(to);
    const pan=ctx.createStereoPanner();pan.pan.value=p;pan.connect(to);return pan;
  }
  const field=stereo(fx,0),near=gain(field);
  let echo=ctx.createDelay(.6),tail=gain(fx,.23);
  echo.delayTime.value=.238;field.connect(echo);echo.connect(tail);tail.connect(echo);
  for(const o of [field,near,echo,tail])network.add(o);
  function flushEcho(){
    // Discard the short feedback tail when leaving, muting or seeking.
    echo.disconnect();tail.disconnect();field.disconnect(echo);network.delete(echo);network.delete(tail);
    echo=ctx.createDelay(.6);echo.delayTime.value=.238;tail=gain(fx,.23);
    field.connect(echo);echo.connect(tail);tail.connect(echo);network.add(echo);network.add(tail);
  }
  function segment(name,value=1,speed=1,pan=0,delay=0,skip=0,set=live,route=fx,limit=Infinity){
    if(dead||muted)return;
    const part=winterCues[name],b=buffers.get(part?'cues':name);
    if(!b)return;
    const [from,duration]=part||[0,b.duration];
    const length=Math.min((duration-skip*speed)/speed,limit);
    if(length<.009)return;
    const extra=[],target=pan?stereo(route,pan):route;
    if(pan)extra.push(target);
    const g=gain(target,0);extra.push(g);
    const at=now()+delay,end=at+length;
    const node=track(ctx.createBufferSource(),set,extra);
    node.buffer=b;node.playbackRate.value=speed;node.connect(g);
    g.gain.setValueAtTime(0,at);
    g.gain.linearRampToValueAtTime(value,at+Math.min(.006,length/3));
    g.gain.setValueAtTime(value,end-Math.min(.016,length/3));
    g.gain.linearRampToValueAtTime(0,end);
    node.start(at,from+skip*speed);node.stop(end);return node;
  }
  const speech=name=>name==='intro'||name.startsWith('v')||winterLaughter.has(name);
  function bed(key,from,to,target,points){
    const buf=buffers.get(key);
    if(!buf||to<=from)return;
    const g=gain(target,0),node=track(ctx.createBufferSource(),film,[g]);
    node.buffer=buf;node.loop=key==='dawn';node.connect(g);
    const at=now(),end=at+(to-from)/winterRate;
    const f=t=>{
      const i=points.findIndex(([x])=>x>=t);
      if(i<0)return points.at(-1)[1];
      if(!i)return points[0][1];
      const [x,a]=points[i-1],[y,b]=points[i];
      return a+(b-a)*(t-x)/(y-x);
    };
    const edge=Math.min((to-from)*.3,.065*winterRate);
    g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(f(from+edge),at+edge/winterRate);
    for(const [s,v] of points)if(s>from+edge&&s<to-edge)g.gain.linearRampToValueAtTime(v,at+(s-from)/winterRate);
    g.gain.linearRampToValueAtTime(f(to-edge),end-edge/winterRate);g.gain.linearRampToValueAtTime(0,end);
    node.start(at,(from/winterRate)%buf.duration);node.stop(end);
  }
  // The original 80 s recording measures about -41 dBFS RMS. Lift its quiet
  // first half and dip it under the verse and the four explanations.
  const balance=[[0,3],[2.4,3.6],[2.72,1.7],[6.3,1.8],[7,4.5],[12,4.4],[14,3.2],
    [17,4.3],[20,4.4],[22,2.8],[25,3.1],[28,4.4],[32,2.7],[37.9,2.8],[38.15,1.2],
    [41,1.25],[41.38,2.15],[43.2,.91],[50.5,.58],[53.9,.55],[54.32,1.36],
    [57.9,1.45],[58.46,.51],[62.11,.73],[66,.95],[67,1],[70,1.2],[79,1.36],[80,1.5]];
  const weather=[[0,.02],[3,.15],[5,.195],[8,.1],[11,.04],[17,.045],[25,.072],[31,.042],
    [51,.04],[68,.032],[73,.085],[76,.11],[78,.05],[79.97,.045],[80,0],[90,0],[94,.05],[100,.066],[105,0]];
  function score(active){
    running=active;
    const token=++epoch;clear(film);
    if(!active||dead||muted)return;
    unlock();
    ready.then(()=>{
      if(token!==epoch||dead||muted||!running)return;
      const start=n.t,end=stops.find(x=>x>start)??105;
      bed('waltz',start,Math.min(80,end),music,balance);
      bed('dawn',start,end,fx,weather);
      for(const [time,key,value,rate,p,limit=Infinity] of winterScore){
        if(time>=end)break;
        const delay=(time-start)/winterRate,skip=Math.max(0,-delay);
        // Keep natural pitch and cadence. Seeking mid-syllable skips the elapsed
        // audio, and the next gesture gate cancels any remaining sound.
        if(skip>=limit)continue;
        segment(key,value,rate,p,Math.max(0,delay),skip,film,speech(key)?voice:fx,
          Math.min(limit-skip,(end-Math.max(start,time))/winterRate));
      }
    });
  }
  function stopLine(){
    lineToken++;coach?.stop();coach=null;
    clear(live);
    if(!dead)flushEcho();
  }
  async function line(i){
    stopLine();const token=lineToken;
    if(muted||dead)return;
    unlock();await fetchClip('voice'+i);
    if(token===lineToken)coach=segment('voice'+i,1,1,0,0,0,live,voice);
  }
  function mute(v){
    if(dead||v===muted)return;
    muted=v;soft(bus.gain,v?0:.9,.01);
    if(v)stopLine();else unlock();
    score(running);
  }
  function touch(name){
    if(muted||dead)return;
    unlock();
    if(name==='lift'){
      segment('pop',.7,1.08,.06);segment('chips',.24,1.2,.1,.096);
    }else if(name==='thread'){
      segment('silk',.51,1.16,-.19);segment('ring',.31,1.33,.19,.238);
    }else if(name==='retry')segment('toe',.13,.94);
    else if(name==='bronze')segment('ring',.28,.53,.36);
    else if(now()-lastDrag>.21){
      lastDrag=now();
      if(name==='pull')segment('skid',.16,.89,-.09);
      if(name==='draw')segment('silk',.14,1.32,-.15);
      if(name==='spin')segment('toe',.12,.74,.38);
    }
  }
  // Direct attack, bending partials and a short, position-dependent echo.
  function strike(power){
    if(muted||dead)return;
    unlock();
    const when=now(),amount=.16+.84*clamp(power);
    segment('ring',.51*amount,.86+.13*power,0,0,0,live,near);
    segment('toe',.19*amount,1.4,-.23);
    for(const [i,hz] of [1033,1627,2890,3121,4813,6647].entries()){
      const g=gain(near,0),o=track(ctx.createOscillator(),live,[g]);
      const at=when+i*.001,duration=(1.28+.87*power)/(1+i*.58);
      o.frequency.value=hz*(.99+.017*power);
      o.frequency.exponentialRampToValueAtTime(hz*.994,at+duration);
      o.connect(g);
      g.gain.setValueAtTime(.0001,at);
      g.gain.exponentialRampToValueAtTime(amount*.093/(1+i),at+.002);
      g.gain.exponentialRampToValueAtTime(.0001,at+duration);
      o.start(at);o.stop(at+duration+.004);
    }
  }
  function tick(){
    if(muted||dead)return;
    if(field.pan)soft(field.pan,n.pan||0,.052);
    soft(near.gain,clamp(.99/(n.range||1),1.08),.06);
    soft(tail.gain,.16+.16*clamp((n.range||0)/3),.047);
  }
  function preview(key){
    stopLine();if(dead||muted)return;unlock();
    if(key==='fx')strike(.73);
    if(key==='music')segment('waltz',1.63,1,0,0,51.05,live,music,2.87);
    if(key==='hello')segment('hello',.68,1,0,0,0,live,voice);
    if(key==='voice')segment('v0',.94,1,0,0,0,live,voice);
  }
  function dispose(){
    if(dead)return;
    dead=true;epoch++;stopLine();clear(film);
    network.forEach(o=>o.disconnect());network.clear();pending.clear();buffers.clear();
  }
  return {mute,score,tick,line,stopLine,strike,touch,volume,preview,dispose,ready,unlock};
}
