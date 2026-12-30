const assert=require('node:assert/strict'),fs=require('node:fs');
const run=names=>Function(names.map(f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8')).join('\n')+'\nreturn {Blocks,validate,key,bounds,views:typeof views==="function"?views:null}')();
const {Blocks,validate,key,bounds}=run(['model']);
const a=new Blocks([[1,0,2]]);
assert.ok(a.place([1,0,2]));assert.ok(a.place([2,1,3]));
assert.ok(a.place([-1,0,1]));assert.equal(a.place([1,1,2]),'');
assert.ok(a.place(null,[1,0,2]));assert.equal(a.list.length,2);
assert.equal(a.copy(0,1),'');assert.equal(a.list.length,4);
assert.ok(a.copy(0,-1));a.history(true);assert.equal(a.list.length,2);a.history(false);
assert.deepEqual(bounds(a.list).span,[2,2,1]);a.commit([]);a.history(true);assert.equal(a.list.length,4);
assert.ok(validate([[2.5,0,3]]));console.log('Voxel validation, support, copy, bounds, history OK');
const {views}=run(['model','projection']);
const THREE=require('../../../vendor/three.min.js');
const cameras=[ [0,0,9],[-9,0,0],[0,9,0] ].map((p,j)=>{
  const c=new THREE.OrthographicCamera(-5,5,5,-5,.1,60);
  c.position.set(...p);if(j===2)c.up.set(0,0,-1);c.lookAt(0,0,0);c.updateMatrixWorld();return c;
});
// Exhaust every supported 2×2 tower combination of heights 0..3.
for(let i=0;i<256;i++){
  const arr=[];
  for(let j=0;j<4;j++)for(let y=0;y<(i>>(2*j)&3);y++)arr.push([j%2+2,y,(j>>1)+3]);
  const maps=views(arr);
  for(const [k,cam] of cameras.entries()){
    const pts=arr.map(p=>new THREE.Vector3(...p).project(cam));
    const dx=Math.min(...pts.map(v=>v.x)),dy=Math.max(...pts.map(v=>v.y));
    const keys=pts.map(v=>key([Math.round((v.x-dx)*5),Math.round((dy-v.y)*5)]));
    const my=[...maps[k].values()].map(ray=>ray.map(p=>arr.indexOf(p)));
    const expected=[...new Set(keys)].map(id=>arr.map((p,j)=>j).filter(j=>keys[j]===id).sort((a,b)=>pts[a].z-pts[b].z));
    assert.deepEqual(my,expected);
    for(let j=0;j<keys.length;j++){
      const [u,v]=keys[j].split(',').map(Number);
      const h=Math.max(...arr.map(p=>p[1]));
      assert(maps[k].get(key([u,k===2?v:v-h])).includes(arr[j]));
    }
  }
}
console.log('256 models × 3 orthographic cameras, screen orientation and occlusion order OK');
const {fresh,assess,alternative,experiments}=Function(['model','projection','lesson'].map(f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8')).join('\n')+';return {fresh,assess,alternative,experiments}')();
for(let k=0;k<50;k++)for(let i=0;i<experiments.length;i++){
  const task=fresh(i,k);
  assert.equal(validate(task.list),'');
  if(task.target){
    assert(!assess(task,task.list).match);
    assert(assess(task,task.target).match);
    const shifted=task.target.map(([x,h,z])=>[x-1,h,z-1]);
    assert(assess(task,shifted).match);
    if(i===1)assert(assess(task,alternative(task,task.target)).match);
  }
}
const lesson=fresh(2),mirror=[[2,0,3],[3,0,3],[3,0,2]];
assert(!assess(lesson,mirror).match);
assert(assess(lesson,mirror).diff.slice(0,2).every(d=>d.ok));
assert(!assess(fresh(1),[[1,0,2],[2,0,2],[3,0,2],[1,1,2]]).match);
console.log('250 exercises, alternative solutions, equal-count counterexamples and page 2 verified');
