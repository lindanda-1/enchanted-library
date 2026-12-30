// Integer orthographic rays, not a sample of the rendered image.
// Screen y increases downwards. Front is +Z, left is -X, top has -Z up.
const directions=['front','left','top'], labels=['正面','左面','上面'];
function views(list){
  const {lo:[x0,,z0]}=bounds(list),out=directions.map(()=>new Map());
  for(const p of list){
    const [x,h,z]=p;
    const uv=[[x-x0,-h],[z-z0,-h],[x-x0,z-z0]];
    uv.forEach((v,i)=>{
      const k=key(v),map=out[i];
      if(!map.has(k))map.set(k,[]);
      map.get(k).push(p);
    });
  }
  const depth=[p=>-p[2],p=>p[0],p=>-p[1]];
  return out.map((m,i)=>{
    m.forEach(row=>row.sort((a,b)=>depth[i](a)-depth[i](b)));return m;
  });
}
function compare(actual,goal){
  return actual.map((map,i)=>{
    const target=goal?.[i];
    if(!target)return null;
    const extra=[...map.keys()].filter(k=>!target.has(k));
    const missing=[...target.keys()].filter(k=>!map.has(k));
    return {extra,missing,ok:!extra.length&&!missing.length};
  });
}
function stats(list){
  const {span:[w,h,d],lo:[x,,z]}=bounds(list);
  const maps=views(list);
  const heights=Array.from({length:d},(_,j)=>Array.from({length:w},(_,i)=>maps[2].get(key([i,j]))?.length||0));
  return {w,h,d,heights,count:list.length,areas:maps.map(m=>m.size)};
}
// Independent clickable SVG cells. Anchor front and left on the ground line.
function diagram(i,current,target,grid,marked,large=false){
  const ids=new Set([...current.keys(),...(target?.keys()||[])]);
  let w=0,h=0;
  const coords=[...ids].map(k=>k.split(',').map(Number));
  for(const [x,y] of coords){w=Math.max(w,x+1);h=Math.max(h,Math.abs(y)+1);}
  const cols=Math.max(4,w+1),rows=Math.max(3,h+1),ox=(cols-w)/2,oy=(rows-h)/2+(i===2?0:h-1);
  const cx=(x)=>ox+x,cy=(y)=>oy+y;
  let svg='<svg class="mx-map" viewBox="0 0 '+cols+' '+rows+'" aria-label="'+labels[i]+'正投影">';
  if(grid){
    let path='';
    for(let j=ox%1;j<=cols;j++)path+='M'+j+' 0V'+rows;
    for(let j=oy%1;j<=rows;j++)path+='M0 '+j+'H'+cols;
    svg+='<path d="'+path+'" stroke="#d9e5ef" stroke-width=".024"/>';
  }
  for(const [x,y] of coords){
    const k=key([x,y]),ray=current.get(k),good=target?.has(k);
    const active=ray?.some(p=>marked.has(key(p)));
    const kind=active?'lit':!ray?'need':target&&!good?'extra':'in';
    svg+='<g class="'+kind+'" data-ray="'+i+':'+k+'"><title>'+(!ray?'还缺这一格':'这一格对应 '+ray.length+' 块')+'</title><rect x="'+(cx(x)+.025)+'" y="'+(cy(y)+.025)+'" width=".95" height=".95" rx=".085"/>';
    if(large&&ray)svg+='<text x="'+(cx(x)+.5)+'" y="'+(cy(y)+.67)+'" fill="#fff" font-size=".46" text-anchor="middle" stroke="none">'+ray.length+'</text>';
    svg+='</g>';
  }
  return svg+'</svg>';
}
