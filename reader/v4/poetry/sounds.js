// All notes and outdoor sounds are generated locally. No microphone, account
// or network endpoint is needed to play, store and replay a short melody.
const reciteCues=[0,3.24,7.56,11.92,16.20,21.35];
let verseBuffer=null;
function verseSounds(id='cunwan'){
  let volumeScale=1,score=null,source=null,started=0,offset=0,until=0,wallTime=0;
  // Use the audio clock for pictures, even if a phone drops a render frame.
  async function prepare(){
    if(verseBuffer?.id===id){score=verseBuffer.score;return;}
    try{
      if(!audio){
        const Context=window.AudioContext||window.webkitAudioContext;
        if(!Context)return;
        audio=new Context();
      }
      const raw=atob(id==='cunwan'?window.cunwanScore:window.bookClips[id]),bytes=new Uint8Array(raw.length);
      for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
      score=await audio.decodeAudioData(bytes.buffer);verseBuffer={id,score};
    }catch{score=null;}
  }
  function cue(from,to){
    stop();
    offset=from;until=to;wallTime=performance.now();
    if(!output()||!score)return false;
    if(audio.state!=='running'){
      // iOS can finish unlocking after the gesture. Start at the elapsed
      // position without replaying a skipped line or blocking silent captions.
      const stamp=wallTime;
      audio.resume().then(()=>{
        if(wallTime!==stamp||source||silenced||audio.state!=='running')return;
        const where=position();
        if(where<to-.05)cue(where,to);
      }).catch(()=>{});
      return false;
    }
    const node=source=audio.createBufferSource();
    node.buffer=score;
    const gain=audio.createGain();gain.gain.value=1.33*volumeScale;
    node.connect(gain);gain.connect(master);
    started=audio.currentTime;
    node.start(started,from,to-from);
    node.onended=()=>{node.disconnect();gain.disconnect();};
    return audio.state==='running';
  }
  function position(){
    const elapsed=source?audio.currentTime-started:(performance.now()-wallTime)/1000;
    return Math.min(until,offset+elapsed);
  }
  const notes=[392,440,493.88,587.33,659.25,784,880];
  let master,wind,timer,silenced=muted;
  const scheduled=new Set();
  function output(){
    if(silenced)return false;
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context)return false;
    audio??=new Context();
    if(audio.state==='suspended')audio.resume().catch(()=>{});
    if(!master){
      master=audio.createGain();master.gain.value=.64;
      master.connect(audio.destination);
    }
    return true;
  }
  function note(index,duration=.59,chirp=false){
    if(!output())return;
    const a=audio.currentTime,f=chirp?2180+index*126:notes[index];
    for(const [k,level] of (chirp?[[1,.014]]:[[1,.17],[2,.025],[3,.013]])){
      const osc=audio.createOscillator(),gain=audio.createGain();
      osc.frequency.setValueAtTime(f*k*(chirp?.81:.967),a);
      osc.frequency.exponentialRampToValueAtTime(f*k,a+.045);
      osc.frequency.exponentialRampToValueAtTime(f*k*(chirp?1.39:.994),a+duration);
      gain.gain.setValueAtTime(.00001,a);
      gain.gain.exponentialRampToValueAtTime(level,a+.032);
      gain.gain.exponentialRampToValueAtTime(level*.47,a+duration*.68);
      gain.gain.exponentialRampToValueAtTime(.00001,a+duration);
      osc.connect(gain);gain.connect(master);osc.start(a);osc.stop(a+duration);
      osc.onended=()=>{osc.disconnect();gain.disconnect();};
    }
  }
  function later(fn,ms){
    const id=setTimeout(()=>{scheduled.delete(id);fn();},ms);scheduled.add(id);
  }
  function ambient(){
    if(!output()||wind)return;
    const buf=audio.createBuffer(1,2*audio.sampleRate,audio.sampleRate);
    const data=buf.getChannelData(0);
    let v=0;
    for(let i=0;i<data.length;i++){v=v*.975+.025*(Math.random()*2-1);data[i]=v*.21;}
    wind=audio.createBufferSource();wind.buffer=buf;wind.loop=true;
    wind.connect(master);wind.start();
    if(id!=='garden'&&id!=='cunwan'&&id!=='fields')return;
    timer=setInterval(()=>{
      if(document.hidden||source||silenced)return;
      note(1,.19,true);later(()=>note(4,.11,true),220);
    },7700);
  }
  function stop(){
    wallTime=0;
    if(source){source.stop();source=null;}
    scheduled.forEach(clearTimeout);scheduled.clear();
  }
  function shutdown(){
    stop();
    clearInterval(timer);
    wind?.stop();wind?.disconnect();wind=null;
    if(master){
      const node=master;
      node.gain.setTargetAtTime(.0001,audio.currentTime,.03);
      setTimeout(()=>node.disconnect(),240);
      master=null;
    }
  }
  return {ambient,note,prepare,cue,position,stop,shutdown,later,volume(v){volumeScale=v;},get silent(){return silenced;},
    toggle(outdoor=true){silenced=!silenced;if(silenced)shutdown();else if(outdoor)ambient();}};
}
