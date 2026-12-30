function bindGestures(stage,stock,api,signal){
  const canvas=stage.canvas,down=new Map();
  let drag=null,pinch=null;
  const listen=(el,type,fn)=>el.addEventListener(type,fn,{signal,passive:false});
  function two(){
    const [a,b]=[...down.values()];
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  function begin(e){
    if(e.button>2)return;
    e.preventDefault();
    const warehouse=e.currentTarget===stock||(!down.size&&e.button===0&&!e.shiftKey&&stage.hit(e).stock);
    if(warehouse)api.tool('add');
    stage.canvas.focus({preventScroll:true});
    e.currentTarget.setPointerCapture(e.pointerId);
    down.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(down.size>=2){pinch=two();drag=null;stage.previewCell();return;}
    const op=e.button||e.shiftKey?'pan':api.tool();
    const from=op==='move'?stage.hit(e).p:null;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,from,op,warehouse};
  }
  function move(e){
    const prev=down.get(e.pointerId);if(!prev)return;
    const x=e.clientX,y=e.clientY;
    down.set(e.pointerId,{x,y});
    if(down.size>=2){
      const next=two();
      stage.scale(next.d/pinch.d);stage.pan(next.x-pinch.x,next.y-pinch.y);
      pinch=next;return;
    }
    if(!drag||drag.id!==e.pointerId)return;
    const {op,from}=drag;
    if(!drag.moved&&Math.hypot(x-drag.x,y-drag.y)<4)return;
    drag.moved=true;
    if(op==='pan')stage.pan(x-prev.x,y-prev.y);
    else if(op==='add'||from){
      const {q}=stage.hit(e,true,from);
      stage.previewCell(q,q&&!api.validate(q,from));
    }else stage.rotate(-(x-prev.x)*.011,(y-prev.y)*.011);
  }
  function end(e){
    if(!down.delete(e.pointerId))return;
    if(!drag||drag.id!==e.pointerId)return;
    stage.previewCell();
    const {op,from,moved,warehouse}=drag;drag=null;
    if(e.type!=='pointerup'||(warehouse&&!moved)||op==='pan')return;
    const adding=op==='add'||from&&moved;
    const {p,q}=stage.hit(e,adding,adding?from:null);
    if(adding)api.edit(q,from);
    else if(!moved)api.pick(p,op);
  }
  for(const el of [stock,canvas]){
    listen(el,'pointerdown',begin);listen(el,'pointermove',move);
    for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(el,name,end);
    listen(el,'contextmenu',e=>e.preventDefault());
  }
  listen(canvas,'wheel',e=>{e.preventDefault();stage.scale(Math.exp(-e.deltaY*.0014));});
}
