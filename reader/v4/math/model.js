// World axes +x right, +y up, +z toward the front observer. Cells are immutable.
const SIZE=6, key=p=>p.join(','), inside=p=>Array.isArray(p)&&p.length===3&&p.every(n=>Number.isInteger(n)&&n>=0&&n<SIZE);
const occupied=(list,p)=>list.some(q=>key(q)===key(p));
function validate(list){
  if(!Array.isArray(list)||list.length>SIZE**3||!list.every(inside))return '积木超出了实验台。';
  const keys=new Set(list.map(key));
  if(keys.size!==list.length)return '这个位置已有积木。';
  if(list.some(([x,y,z])=>y&&!keys.has(key([x,y-1,z]))))return '先放底下的积木，让每一层都有支撑。';
  return '';
}
class Blocks{
  constructor(list=[]){
    if(validate(list))throw Error(validate(list));
    this.list=list; this.past=[]; this.future=[];
  }
  commit(list){
    const err=validate(list);
    if(err)return err;
    if(JSON.stringify(list)!==JSON.stringify(this.list)){
      this.past.push(this.list);if(this.past.length>80)this.past.shift();
      this.list=list;this.future=[];
    }
    return '';
  }
  place(p,from=null){
    const base=this.list.filter(q=>!from||key(q)!==key(from));
    return this.commit(p?[...base,p]:base);
  }
  copy(axis,sign){
    if(!this.list.length)return '先搭一块，再复制。';
    const values=this.list.map(p=>p[axis]),width=Math.max(...values)-Math.min(...values)+1;
    return this.commit(this.list.concat(this.list.map(p=>p.map((v,i)=>i===axis?v+width*sign:v))));
  }
  history(back){
    const [a,b]=back?[this.past,this.future]:[this.future,this.past];
    if(a.length){b.push(this.list);this.list=a.pop();}
  }
}
function bounds(list){
  const lo=[0,1,2].map(i=>list.length?Math.min(...list.map(p=>p[i])):0);
  const span=lo.map((v,i)=>list.length?Math.max(...list.map(p=>p[i]))-v+1:0);
  return {lo,span};
}
