// Three bound books rendered in the same perspective and light as the paper.
let subject=0
const folios=[0,1,2].map(studio.cover),bonusPages=new Map()
function pageAt(i){
 if(!subject&&i>=0)return textures[i]
 if(subject&&activityPanel.active&&i===activityPanel.slot()){
 if(!bonusPages.has('empty')){
 let z=document.createElement('canvas');z.width=768;z.height=1080
 let g=z.getContext('2d');g.fillStyle='#fff9e9';g.fillRect(0,0,768,1080);studio.grain(g,970)
 for(let r of [193,206,227])studio.dot(g,384,555,r,'#ac98724a',2)
 studio.txt(g,'✦',384,581,72,'#b6935c68');bonusPages.set('empty',tex(z))}
 return bonusPages.get('empty')
 }
 const key=subject+':'+i
 if(!bonusPages.has(key)){
 let c=document.createElement('canvas');c.width=768;c.height=1080;let g=c.getContext('2d')
 let shade=g.createLinearGradient(0,0,768,0);shade.addColorStop(0,'#f3ecda');shade.addColorStop(.18,'#fffdf5');shade.addColorStop(.86,'#fffdf5');shade.addColorStop(1,'#e3d9bf');g.fillStyle=shade;g.fillRect(0,0,768,1080)
 if(!subject){labId=0;specimen()}studio.page(g,subject,i);bonusPages.set(key,tex(c))}
 return bonusPages.get(key)
}
function lastPage(){return studio.lessons[subject].length-1}
function placeBook(){
 const picks=[1,0,2].map((s,j)=>{
 const hit=$('choose'+s),tone=[[.064,.22,.19],[.48,.19,.115],[.06,.13,.24]][s]
 let parts=[box(-.55,.55,.004,.024,-.78,.78,tone),box(-.51,.528,.024,.102,-.754,.754,[1,1,1],edge),
 box(-.55,.55,.101,.119,-.78,.78,tone),box(-.551,-.51,.022,.104,-.77,.77,tone),box(.265,.34,.047,.05,.68,.917,[.67,.17,.105])]
 let board=grid(folios[s],blank)
 for(let v=0;v<=NZ;v++)for(let u=0;u<=NX;u++){let a=u/NX,b=v/NZ
 pos.set([(a-.5)*1.099,.121+.006*Math.sin(Math.PI*a)-.001*Math.cos(a*24),(b-.5)*1.559],(v*(NX+1)+u)*3)}
 calcNormals();update(board,pos,normals);board.vertices=pos.slice();board.faces=normals.slice();parts.push(board)
 let memory=parts.map(m=>[m.vertices,m.faces])
 let hover=0,goal=0
 hit.onpointerenter=e=>{if(e.pointerType!=='touch')goal=1}
 hit.onpointerleave=hit.onblur=()=>goal=0;hit.onfocus=()=>goal=1
 hit.onclick=()=>{goal=0;take(s)}
 const bounds=[]
 function pose(t,now){
 const tall=ch>cw*1.22,both=j!==1,move=s===subject?t:0,out=s===subject?0:t
 const x0=(j-1)*(tall?.73:1.30)
 let x=mix(x0,0,move)+out*(j===0?-3.3:j===2?3.3:0)
 let z=mix(tall?(both?.66:-1.08):both?-.083:.035,0,move)-out*(both?.8:4.25)
 let a=(j-1)*.094*(1-move),u=Math.cos(a),v=Math.sin(a),k=1-.24*out
 let height=.058*hover*(1-t)+.28*Math.sin(Math.PI*move)
 let tilt=.115*Math.sin(Math.PI*move)+hover*.025
 function tr(X,Y,Z){let h=Y*Math.cos(tilt)+Z*Math.sin(tilt),f=Z*Math.cos(tilt)-Y*Math.sin(tilt)
 return [k*(X*u-f*v),h,k*(f*u+X*v)]}
 function point(X,Y,Z){let q=tr(X,Y,Z);return [q[0]+x,q[1]+height,q[2]+z]}
 parts.forEach((m,i)=>{let [q,l]=memory[i],p=m.dPos,n=m.dNorm
 for(let r=0;r<q.length;r+=3){p.set(point(q[r],q[r+1],q[r+2]),r);n.set(tr(l[r],l[r+1],l[r+2]),r)}
 update(m,p,n);sceneItems.push(m)})
 let pts=[[-.54,-.77],[.54,-.77],[-.54,.77],[.54,.77]].map(([x,z])=>screen(point(x,.121,z)))
 let xs=pts.map(v=>v[0]),ys=pts.map(v=>v[1]),L=Math.min(...xs),R=Math.max(...xs),T0=Math.min(...ys),B=Math.max(...ys)
 Object.assign(hit.style,{left:L+'px',top:T0+'px',width:R-L+'px',height:B-T0+'px'})
 }
 return {pose,hovering(){if(hover===goal)return false;hover=mix(hover,goal,.24);if(Math.abs(hover-goal)<.01)hover=goal;return true}}
 })
 return picks
}
function take(s){
 if(opened||opening||turn||activityPanel.active)return
 subject=s;spread=0;cover=folios[s];cacheKey='';openBook()
}
function deskView(){return !opened&&!opening}
function totalDone(){return subject?studio.lessons[subject].filter((_,n)=>activityPanel.completed(subject,n)).length:done.slice(0,6).filter(Boolean).length}
function showControls(){
 let active=deskView(),book=studio.titles[subject]
 document.body.classList.toggle('shelf',active)
 $('shelf').hidden=!active
 $('nav').classList.toggle('transitioning',!!opening)
 $('brand').textContent=active?'拾光书桌':book+' · '+studio.lessons[subject][spread]
 $('tip').textContent=opened&&!opening?(subject?'轻触插图进入体验':spread>3?'轻触任一插图':'轻触右页插图')+'　·　已完成 '+totalDone()+' / '+(1+lastPage()):''
 $('hint').hidden=!active
 $('open').textContent='‹ 回书桌'
 $('count').textContent=(spread+1)+' / '+(1+lastPage())
 $('next').disabled=!!turn||!!opening||spread>=lastPage()
 $('prev').disabled=!!turn||!!opening||spread===0
 $('open').disabled=!!turn||!!opening
}
function reflectPage(){
 let dest=opened?'#'+['lesson','chinese','math'][subject]+(1+spread):''
 try{if(location.hash!==dest)history.replaceState(null,'',location.pathname+location.search+dest)}catch{}
}
function initialRoute(){
 let m=location.hash.match(/^#(chinese|math|lesson)([12]?)$/)
 if(!m)return
 subject=m[1]==='math'?2:m[1]==='chinese'?1:0;cover=folios[subject]
 spread=(+m[2]||1)-1;opened=true;zoom=1;off=0;ui();dirty=true
}
