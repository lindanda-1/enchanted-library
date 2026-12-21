// The original experiments are mounted once in this reader document. Their
// transparent WebGL canvas sits directly above the live, curved reader mesh.
window.mountScience = function(host,reader) {
  'use strict';
  const root=host.attachShadow({mode:'open'});
  root.innerHTML=/* SCIENCE UI */;
  const $=id=>root.getElementById(id);
  const C=reader.canvas, room=reader.room, sound=reader.sound;
  const {clamp,smooth,mix,W,D}=reader;
  const tex=surface=>surface, gl=null;
  const location={hash:''}; // Lab startup is controlled by the reader's current page.
  let spread=0,dirty=false,cw=innerWidth,ch=innerHeight;
  const originals=Array.from({length:11},()=>({})), textures=originals.slice();
  const pageRadius=()=>reader.width()/2;
  const screen=xyz=>reader.project(xyz);
  const ui=()=>{};
  function render(){
    if(panel.hidden)return;
    const faces=new Map();
    for(let i=0;i<textures.length;i++){
      if(textures[i] instanceof HTMLCanvasElement)faces.set(i+3,textures[i]);
    }
    reader.paper(faces);
  }
  /* SCIENCE ENGINE */
  // Book illustrations are already available as verified full-size prints.
  // Build only the unprinted surfaces required when a model leaves the paper.
  const ready=Promise.all([bookPhoto.decode(),onionPhoto.decode()]).then(async()=>{
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    if(!renderer)throw Error('WebGL unavailable');
    texturePage(7); // prepare V3's atlas drawings before selecting either half
    textures.splice(0,originals.length,...originals);
  });
  const observe=new MutationObserver(()=>{
    if(!panel.hidden)return;
    film.pause();
    modelCanvas.style.opacity=modelCanvas.style.filter='';
    C.style.transform=C.style.filter=room.style.filter=room.style.scale='';
    textures.splice(0,originals.length,...originals);
    reader.returned();
  });
  observe.observe(panel,{attributes:true,attributeFilter:['hidden']});
  return {
    async open(index,left){
      await ready;
      if(!Number.isInteger(index)||index<0||index>5||!panel.hidden)return false;
      if(index===2)await reader.windowView.prepare(/* WINDOW URL */);
      spread=index;cw=innerWidth;ch=innerHeight;
      const [x,y]=hotspot();
      enterLab(index>=4&&left?cw-x:x,y);
      return !panel.hidden;
    },
    close(){
      if(!panel.hidden&&!$('sourceBox').open&&!$('license4').open&&!$('cite').open)leave();
    },
    resize(){cw=innerWidth;ch=innerHeight;if(!panel.hidden)paint();},
  };
};
