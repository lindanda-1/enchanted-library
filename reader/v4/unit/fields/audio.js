function farmAudio(ctx,n,sounds){
  const audio={},playing=new Map(),stops=[30,48,74,95];
  const ready=ctx?Promise.all(Object.entries(n.tracks).map(async([key,b64])=>{
    try{
      const raw=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
      audio[key]=await ctx.decodeAudioData(raw.buffer);
    }catch{console.warn('田园声轨未载入',key);}
  })):Promise.resolve();
  let ended=false,id=0;
  function halt(k){
    const v=playing.get(k);if(!v)return;
    playing.delete(k);
    v.gain.gain.cancelScheduledValues(ctx.currentTime);
    v.gain.gain.setTargetAtTime(0,ctx.currentTime,.022);v.node.stop(ctx.currentTime+.11);
  }
  function stop(){
    id++;for(const k of playing.keys())halt(k);
    sounds.stop();
  }
  function play(name,from,length,volume=1,at=0,key=name,fade=.08){
    if(!audio[name]||sounds.silent||ended)return;
    halt(key);
    const node=ctx.createBufferSource(),gain=ctx.createGain(),start=ctx.currentTime+at;
    node.buffer=audio[name];node.connect(gain);gain.connect(ctx.destination);
    const sec=Math.min(length,node.buffer.duration-from);
    if(sec<=0){node.disconnect();gain.disconnect();return;}
    const r=Math.min(sec*.4,fade);
    gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(volume,start+r);
    gain.gain.setValueAtTime(volume,start+sec-r);gain.gain.linearRampToValueAtTime(0,start+sec);
    node.onended=()=>{if(playing.get(key)?.node===node)playing.delete(key);node.disconnect();gain.disconnect();};
    playing.set(key,{node,gain});node.start(start,from,sec);
  }
  // Schedule only as far as the next gesture. No sound runs through a pause.
  const cues=[
    [0,'lark',0,14.8,.64],[12,'air',0,17,.65],[18,'lark',3,11,.45],
    [30,'air',7,9,.76],[32,'lark',1,8,.31],[38,'cricket',0,10,.47],
    [48,'cricket',0,11,.5],[54,'air',7,18,.72],[58,'lark',0,14,.43],
    [69,'joy',0,.6,.36],[74,'lark',4,10,.38],[76,'qin',0,19,.28],
    [85,'air',6,10,.74],[90.3,'joy',0,.62,.43]
  ];
  function start(){
    stop();if(!ctx||sounds.silent)return;
    const ticket=id;
    ctx.resume().catch(()=>{});
    ready.then(()=>{
      if(ticket!==id||ended)return;
      const t=n.t,until=stops.find(x=>x>t)??95;
      for(const [time,name,pos,length,vol] of cues){
        const begin=Math.max(time,t),finish=Math.min(until,time+length);
        if(begin<finish)play(name,pos+begin-time,finish-begin,vol,begin-t,name+time,name==='joy'?.027:.75);
      }
    });
  }
  function voice(index){
    stop();
    if(index===4)play('tale',31.95,16.6);
    else play('tale',index*8,7.66);
  }
  return {start,stop,voice,play,dispose(){ended=true;stop();}};
}
