// Short synthesized desk sounds. Reuse the V3 context, volume switch and leaf noise.
function effect(name) {
  if(muted)return;
  try {
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context)return;
    audio??=new Context();
    audio.resume();
    const now=audio.currentTime;
    if(name==='slide') {
      const duration=.74, sr=audio.sampleRate;
      const buffer=audio.createBuffer(1,Math.floor(sr*duration),sr);
      const samples=buffer.getChannelData(0);
      let friction=0;
      for(let i=0;i<samples.length;i++){
        const t=i/samples.length;
        friction=.87*friction+.13*(Math.random()*2-1);
        samples[i]=friction*.42*Math.sin(Math.PI*t)**1.2*(.8+.2*Math.sin(t*64));
      }
      const node=audio.createBufferSource();
      node.buffer=buffer;node.connect(audio.destination);node.start(now+.13);
      return;
    }
    const close=name==='close';
    if(close)sound(.17,true);
    for(const [freq,gain,length] of (close?[[206,.07,.12],[451,.027,.085]]:[[113,.10,.21],[255,.036,.12]])){
      const osc=audio.createOscillator(), amp=audio.createGain();
      osc.frequency.setValueAtTime(freq,now);
      osc.frequency.exponentialRampToValueAtTime(freq*.6,now+length);
      amp.gain.setValueAtTime(0,now);
      amp.gain.linearRampToValueAtTime(gain,now+.006);
      amp.gain.exponentialRampToValueAtTime(.0001,now+length);
      osc.connect(amp);amp.connect(audio.destination);
      osc.start(now);osc.stop(now+length);
    }
  }catch{/* Audio may be unavailable in a restricted browser. */}
}
