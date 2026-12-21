// All notes and outdoor sounds are generated locally. No microphone, account
// or network endpoint is needed to play, store and replay a short melody.
function verseSounds(){
  const synth=window.speechSynthesis;
  const notes=[392,440,493.88,587.33,659.25,784,880];
  let master,wind,timer,silenced=muted,owned=false,sequence=0;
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
    timer=setInterval(()=>{
      if(document.hidden||owned||silenced)return;
      note(1,.19,true);later(()=>note(4,.11,true),220);
    },7700);
  }
  function stop(){
    sequence++;
    if(owned){synth?.cancel();owned=false;}
    scheduled.forEach(clearTimeout);scheduled.clear();
  }
  function read(lines,select,finished){
    stop();
    const seq=sequence;
    let i=0;
    function next(){
      if(seq!==sequence)return;
      if(i===lines.length){owned=false;finished();return;}
      const line=lines[i++];
      select(line);
      let done=false;
      function after(fallback){
        if(done||seq!==sequence)return;
        done=true;owned=false;
        later(next,fallback?2660:470);
      }
      const voices=synth?.getVoices()?.filter(v=>/^zh|^cmn/i.test(v.lang))||[];
      if(silenced||!synth||!window.SpeechSynthesisUtterance||!voices.length){after(true);return;}
      const u=new SpeechSynthesisUtterance(poemLines[line]+'。');
      u.lang='zh-CN';u.voice=voices.find(v=>/^zh[-_]CN/i.test(v.lang)&&v.localService)||voices.find(v=>/CN/.test(v.lang))||voices[0];
      u.rate=.78;u.pitch=1.02;
      u.onend=()=>after(false);u.onerror=()=>after(true);
      owned=true;synth.speak(u);
      later(()=>after(false),6800);
    }
    next();
    return !silenced&&synth?.getVoices()?.some(v=>/^zh|^cmn/i.test(v.lang));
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
  return {ambient,note,read,stop,shutdown,later,get silent(){return silenced;},
    toggle(){silenced=!silenced;if(silenced)shutdown();else ambient();}};
}
