"""Render the actual winter mix in Chromium and check the audio, not just play events."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse
import base64
import shutil
import wave

MEASURE = """async ({t,seconds,kind,output})=>{
  const rate=24000,ctx=new OfflineAudioContext(2,Math.round(seconds*rate),rate);
  const levels={voice:100,fx:90,music:78};
  const n={media:testMedia,t,pan:-.5,range:1};
  const sound=makeMix(ctx,n,levels,[43,54,58.5,65]);
  const clips=await sound.ready;
  if(!clips.every(Boolean))throw Error("A lesson sound failed to decode");
  if(kind==='film'||kind==='pause'||kind==='mute'){
    sound.score(true);
    await Promise.resolve();
    if(kind==='pause')sound.score(false);
    if(kind==='mute')sound.mute(true);
  }else if(kind==='soft'||kind==='strong'||kind==='silent'){
    if(kind==='silent')sound.volume('fx',0,true);
    sound.tick();
    sound.strike(kind==='soft'?.12:.92);
  }else if(kind==='inspect')await sound.line(1);
  else if(kind==='lift'||kind==='thread')sound.touch(kind);
  else sound.preview(kind);
  const buf=await ctx.startRendering(),l=buf.getChannelData(0),r=buf.getChannelData(1);
  let peak=0,squares=0,diff=0,steps=[];
  const samples=new Int16Array(l.length*2);
  for(let i=0;i<l.length;i++){
    peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
    const p=.5*(l[i]*l[i]+r[i]*r[i]);
    squares+=p;diff+=Math.abs(l[i]-r[i]);
    const k=Math.floor(i/(rate/10));steps[k]=(steps[k]||0)+p;
    if(output){samples[i*2]=l[i]*32767;samples[i*2+1]=r[i]*32767;}
  }
  sound.dispose();
  let wav='';
  if(output){
    const raw=new Uint8Array(samples.buffer);
    for(let i=0;i<raw.length;i+=16384)wav+=String.fromCharCode(...raw.subarray(i,i+16384));
  }
  return {peak,rms:Math.sqrt(squares/l.length),diff:diff/l.length,steps,wav:btoa(wav)};
}"""


def check(folder, out=None):
    if out:
        out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        page = browser.new_page()
        # Instrument the private module namespace in memory. The shipped file is unchanged.
        program = (folder/'unit-ice.js').read_text()
        assert program.count('window.makeWinter=') == 1
        page.add_script_tag(content=program.replace(
            'window.makeWinter=', 'window.testMedia=media;window.makeMix=winterSound;window.makeWinter='))
        def render(t, length, kind='film'):
            res = page.evaluate(MEASURE, dict(t=t,seconds=length,kind=kind,output=bool(out)))
            if out:
                with wave.open(str(out/f'{kind}-{t}.wav'),'wb') as f:
                    f.setparams((2,2,24000,0,'NONE','not compressed'))
                    f.writeframes(base64.b64decode(res['wav']))
            print(kind, t, 'peak',round(res['peak'],4),'rms',round(res['rms'],5),flush=True)
            assert 0 <= res['peak'] < .98, (t,kind,res['peak'])
            return res
        for t,end in [(0,43),(43,54),(54,58.5),(58.5,65),(65,105)]:
            res = render(t,(end-t)/2+.4)
            assert res['rms'] > .002
            assert max(res['steps'][-3:]) < 1e-8, 'bleed across the next stop'
            if t==65:
                assert max(res['steps'][77:85]) < 1e-7, 'silence before the break'
                assert max(res['steps'][90:94]) > .1, 'fracture'
                assert max(res['steps'][116:119]) > .1, 'shards'
        for kind in ['music','voice','hello','fx','lift','thread','inspect']:
            assert render(0,8 if kind=='inspect' else 3.2,kind)['rms']>.002
        for kind in ['pause','mute','silent']:
            assert render(51,2,kind)['peak'] == 0
        soft = render(65,2,'soft')
        strong = render(65,2,'strong')
        assert strong['rms']>2*soft['rms']>0 and strong['diff']>0
        assert render(71,2)['rms']>.01, 'resume in mid-sentence'
        browser.close()


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('folder',type=Path)
    cli.add_argument('--capture',type=Path)
    args=cli.parse_args()
    check(args.folder,args.capture)
