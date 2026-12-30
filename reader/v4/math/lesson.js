// Lesson configuration. Only the first two constrained goals refer to the
// printed diagrams. Other arrangements are classroom variations.
const line3=[[2,0,3],[3,0,3],[4,0,3]];
const example=[...line3,[2,0,2],[3,0,2],[2,1,3]];
const angle=[[2,0,3],[3,0,3],[2,0,2]];
const experiments=[
  {name:'多角度观察',title:'从不同方向看',icon:'eye',start:example,
   goal:'旋转模型，比较同一组积木的三个投影。',action:'切换到正面、左面和上面。点投影里的色块，找出落在同一格的积木。',
   notice:'视线前后的积木会重合。换个方向，原来藏着的积木就能露出来。',
   rule:'看到的格数是不同视线的数量，可能比实际块数少。',ask:'换到左面，哪些积木挡住了彼此？'},
  {name:'同图不同摆法',title:'藏起第 4 块',icon:'pair',start:line3,target:[...line3,[2,0,2]],onlyFront:true,total:4,
   goal:'用 4 块拼出正面横排三格，想出两种摆法。',action:'切到立体或上面，向一排积木后面加一块。点验证，再和另一种模型比较。',
   notice:'把多出的一块移到另一列后方，正面可能完全不变。',
   rule:'只知道一个方向的图形，通常不能确定前后的摆法。',ask:'再加一块，怎样保持正面不变？'},
  {name:'三视图还原',title:'把平面图搭起来',icon:'grid',start:[],target:angle,
   goal:'对照三个方向的虚线轮廓，还原课本第 2 页例 2。',action:'先按上面的轮廓铺底层，再从正面和左面看，检查是否要加高。',
   notice:'正面限制宽和高，左面限制深和高，上面确定每一列的位置。',
   rule:'每个方向的每一格都要吻合。即使三视图相同，复杂模型也可能有多种搭法。',ask:'把左后方的积木挪到右后方，哪幅图会变？'},
  {name:'隐藏积木',title:'看不见的那一块',icon:'hide',start:line3,target:[...line3,[3,0,2]],total:4,
   goal:'正面仍有三格。根据上面的轮廓找出缺少的那一块。',action:'从正面猜一猜，换到上面补齐，再旋转模型检验猜想。',
   notice:'前面的积木挡住了后面的积木。上面图保留了这条视线的深度信息。',
   rule:'可以把多个方向的条件合起来，推断被挡住的位置。',ask:'换个方向，哪块会挡住哪块？'},
  {name:'自由创造',title:'我的积木作品',icon:'cube',start:[],
   goal:'试着搭一座楼梯，或自由设计自己的作品。',action:'从积木仓库拖到格子里。尝试叠高、移动、复制和拆解。',
   notice:'同样多的积木可以占用不同的底面，也可以有不同的高度。',
   rule:'俯视图标上各列高度，所有数字相加就是积木总数。',ask:'你能用六块积木，搭出三种高度吗？'}
];
function fresh(id,variation=0){
  const spec=experiments[id];
  let list=spec.start,target=spec.target,total=spec.total;
  if(variation){
    const pick=n=>Math.floor(Math.random()*n);
    if(id===0||id===4){
      list=[...angle];for(let j=0;j<2+pick(3);j++){
        const [x,,z]=angle[pick(3)];list.push([x,list.filter(p=>p[0]===x&&p[2]===z).length,z]);
      }
    }else if(id===1){
      total=variation%2?5:4;target=[...line3,[2,0,2]];if(total===5)target.push([3,0,2]);
    }else if(id===2){
      target=[...angle,[3,0,2]];const k=pick(4);
      target.push([target[k][0],1,target[k][2]]);
      if(variation%2)target.push([target[k^1][0],1,target[k^1][2]]);
    }else{
      target=[...line3,[2+pick(3),0,2],[2+pick(3),1,3]];
      total=5;list=[...line3,target[4]];
    }
  }
  return {id,list,target,total,variation,dir:variation%3,done:false};
}
function assess(task,list){
  if(validate(list))throw Error('Invalid model');
  const current=views(list),goal=task.target?views(task.target):[];
  if(experiments[task.id].onlyFront)goal.splice(1);
  const diff=compare(current,goal);
  const countOK=!task.total||task.total===list.length;
  return {current,goal,diff,countOK,match:!!goal.length&&countOK&&diff.every(d=>!d||d.ok)};
}
function alternative(task,list){
  const samePlan=(a,b)=>[...views(a)[2].keys()].sort().join('/')===[...views(b)[2].keys()].sort().join('/');
  const options=[2,3,4].map(x=>{
    const model=[...line3,[x,0,2]];
    if(task.total===5)model.push([x===4?2:x+1,0,2]);return model;
  });
  return options.find(m=>!samePlan(m,list));
}
