// All starts, seeks and scene previews share the same clock. Voice clips
// are trimmed and indexed at build time, so no speech service runs at playback.
function plumSound(ctx,sounds){
  const buffers={},active=new Set();
  let serial=0;
  const ready=ctx?Promise.all(['theme','tide','voices'].map(async k=>{
    const bytes=Uint8Array.from(atob(plates[k]),x=>x.charCodeAt(0));
    try{buffers[k]=await ctx.decodeAudioData(bytes.buffer);}catch{console.warn('声音无法解码',k);}
  })):Promise.resolve();
  function stop(){
    serial++;
    for(const [node,g] of active){
      g.gain.cancelScheduledValues(ctx.currentTime);
      g.gain.setTargetAtTime(0,ctx.currentTime,.015);
      node.stop(ctx.currentTime+.072);
    }
    active.clear();
  }
  function play(k,start,offset,len,volume,fade){
    if(!buffers[k]||len<.025)return;
    const node=ctx.createBufferSource(),gain=ctx.createGain(),pair=[node,gain];
    active.add(pair);node.buffer=buffers[k];node.connect(gain);gain.connect(ctx.destination);
    const a=ctx.currentTime+start,r=Math.min(len*.4,fade);
    gain.gain.setValueAtTime(0,a);gain.gain.linearRampToValueAtTime(volume,a+r);
    gain.gain.setValueAtTime(volume,a+len-r);gain.gain.linearRampToValueAtTime(0,a+len);
    node.onended=()=>{active.delete(pair);node.disconnect();gain.disconnect();};
    node.start(a,offset,len);
  }
  const cues=[
    [0,'tide',0,10,.36],[9,'tide',10,1.7,.72],[14,'theme',0,13,.33],
    [42,'tide',1,7,.22],[71,'tide',10,5.9,.89],[79,'tide',10,2,.53],
    [120,'tide',10,2,.61],[125,'theme',0,46,.26],
    ...[139,145,151,157,163].map(t=>[t,'tide',16,7.9,.28]),
    [174,'tide',24,6.6,.83],[180,'tide',24,6.6,.94],[186,'tide',24,6.4,.64],
    [192,'tide',24,6.8,.58],[199,'tide',24,14.85,.82],[213,'tide',24,6.5,.73],
    [208,'theme',14,34,.39],[249,'theme',0,29,.26],[256,'tide',10,2,.67],
    ...spoken.slice(0,27).map(([at,s,pos,len])=>[at,'voices',pos,len,.97])
  ];
  function start(t,end,clip){
    stop();
    if(!ctx||sounds.silent)return;
    const key=serial,stamp=performance.now();
    ctx.resume().catch(()=>{});
    ready.then(()=>{
      if(key!==serial)return;
      if(clip!==undefined){
        const [,,pos,d]=spoken[clip];play('voices',0,pos,d,1,.015);return;
      }
      const now=t+(performance.now()-stamp)/1000;
      for(const [at,k,p,d,g] of cues){
        const b=Math.max(now,at),e=Math.min(end,at+d);
        if(e>b)play(k,b-now,p+b-at,e-b,g,k==='voices'?.012:.62);
      }
    });
  }
  return {start,stop,ready};
}
