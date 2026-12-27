// All numbers below are electronic leaf numbers in this particular edition.
// A rendered spread can contain three poems, and one leaf can contain two.
const unitChapters=[
 {id:'fields',page:8,title:'四时田园杂兴（其三十一）',short:'四时田园杂兴',author:'范成大',label:'昼夜田园',areas:[[.10,.15,.91,.58]]},
 {id:'ice',page:8,title:'稚子弄冰',author:'杨万里',label:'稚子弄冰',areas:[[.10,.583,.92,.90]]},
 {id:'cunwan',page:9,title:'村晚',author:'雷震',label:'入诗境',studio:3,areas:[[.17,.042,.81,.35],[.26,.758,.984,.992]]},
 {id:'garden',page:10,end:13,title:'祖父的园子',author:'萧红',label:'走进园子'},
 {id:'moon',page:14,end:15,title:'月是故乡明',author:'季羡林',label:'故乡望月'},
 {id:'plum',page:16,end:18,title:'梅花魂',author:'陈慧瑛',label:'展开墨梅'}
].map((p,i)=>({...p,subject:'yw',edition:'1211001502191',prose:i>2,lesson:Math.max(1,i-1),
  areas:p.areas||[[.095,.045,.905,.938]]}));
let unitChoice='';
const matchesVolume=b=>b&&!b.pdf&&!b.sample&&b.key==='yw'&&b.code===unitChapters[0].edition;
function onLeaf(p,n){return n>=p.page&&n<=(p.end||p.page);}
function poemFor(b,list){
  if(b.pdf||b.key!=='yw')return;
  if(b.sample)return list.some(n=>n>1)?unitChapters[2]:null;
  if(!matchesVolume(b))return;
  const choices=unitChapters.filter(p=>list.some(n=>onLeaf(p,n)));
  return choices.find(p=>p.id===unitChoice)||choices.find(p=>p.id==='cunwan')||choices[0];
}
function poemHit(x,y){
  if(!matchesVolume(book)||!renderer||!poemFor(book,pages))return false;
  ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},eye);
  for(let i=0;i<pages.length;i++){
    const at=ray.intersectObject(leaves[pages.length===1?1:i].obj,false)[0]?.uv;
    if(!at)continue;
    const p=unitChapters.find(p=>onLeaf(p,pages[i])&&p.areas.some(([l,t,r,b])=>
      at.x>=l&&at.x<=r&&1-at.y>=t&&1-at.y<=b));
    if(!p)return false;
    unitChoice=p.id;
    updateActivity();activity.click();return true;
  }
  return false;
}
function openUnit(){
  if(busy||drag||!matchesVolume(book))return;
  openPanel('童年往事','<p class="unitByline">五年级下册　·　第一单元</p><div id="unitList"></div>');
  const list=$('unitList');
  for(const [i,p] of unitChapters.entries()){
    const item=document.createElement('button');
    item.dataset.story=p.id;
    const name=p.short||p.title;
    item.innerHTML='<span>'+['田','冰','笛','园','月','梅'][i]+'</span><div><b>'+name+'</b><small>第'+['一','二','三','四'][p.lesson-1]+'课 · '+p.author+'　电子第 '+p.page+' 张</small></div><em>'+(verseComplete(p)?'已研读':(p.prose?'入课文':'入古诗'))+'</em>';
    item.onclick=async()=>{
      panel.close();unitChoice=p.id;
      if(!pages.includes(p.page))await jump(p.page);
      if(!busy&&pages.includes(p.page)&&matchesVolume(book)){
        updateActivity();message('点「'+p.label+'」或轻触课文进入');
      }
    };
    list.append(item);
  }
}
