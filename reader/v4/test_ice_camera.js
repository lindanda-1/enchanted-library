// node reader/v4/test_ice_camera.js [previous shots.js]
// No GPU or textbook needed. Sample the same Three.js transforms used in the reader.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const T=require('../../vendor/three.min.js');
const {PI,sin,cos,min,max,abs}=Math;
const V=(...args)=>new T.Vector3(...args);
const clamp=x=>min(1,max(0,x)),blend=(a,b,t)=>a+(b-a)*t;
const S=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
function sample(path,w,h,focus,previous=false){
  const iceLens=vm.runInNewContext(fs.readFileSync(path,'utf8')+'\niceLens',{innerWidth:w,innerHeight:h});
  const n={},set=new T.Group(),root=new T.Group();
  root.add(set);
  root.position.x=w<h?0:-.5;
  const lens=iceLens({n,set,y0:.04,V,PI,sin,cos,min,max,abs,blend,clamp,S});
  const r=focus?24.5:8.5,angle=focus?PI/2:1.393;
  const unit=min((w-(w<h?22:52))/(w<h?1:2),(h-162)/1.414);
  const book=new T.PerspectiveCamera(360/PI*Math.atan(h/(2*r*unit)),w/h,.01,100);
  book.position.set(0,r*sin(angle),r*cos(angle));
  book.lookAt(0,0,0);
  book.projectionMatrix.elements[9]=-10/h;
  book.updateMatrixWorld();
  const eye=book.clone();
  function shot(t,closing=null){
    n.t=t;eye.copy(book);
    lens(eye,null,null,w<h,null,0,closing??1,closing!==null);
    return eye;
  }
  function same(a,b){
    assert(a.position.distanceTo(b.position)<1e-8);
    assert(a.quaternion.angleTo(b.quaternion)<1e-6);
    assert(a.projectionMatrix.elements.every((v,i)=>abs(v-b.projectionMatrix.elements[i])<1e-7));
  }
  if(!previous){
    same(shot(0),book);
    same(shot(105),book);
    for(const t of [1.4,13.4,43,54,58.5,65,86.8,97]){
      const stopped=shot(t).clone();
      shot(28);
      same(shot(t),stopped);
      same(shot(t,1),stopped);
      same(shot(t,0),book);
    }
    // The user can take as long as they like at each stop. Ease to rest
    // on BOTH sides so resuming cannot kick the camera away from the prop.
    for(const t of [43,54,58.5,65]){
      const stop=shot(t).clone();
      for(const side of [-1,1])same(shot(t+side*1e-5),stop);
    }
    same(shot(16).clone(),shot(19.8));
    same(shot(84).clone(),shot(88));
  }
  // After the first second both editions are completely under their film lens.
  const fps=120,rate=2;
  const prev=shot(0).quaternion.clone();
  let peak=0,travel=0,earlyPeak=0,earlyTravel=0;
  for(let i=1;i<=105*fps/rate;i++){
    const t=i*rate/fps,cam=shot(t);
    const delta=prev.angleTo(cam.quaternion)*180/PI;
    if(!previous){
      assert(Number.isFinite(cam.position.length()+cam.fov+delta));
      assert(delta*fps<36,'Abrupt camera turn at '+t);
      if(t<=19.8){
        assert(abs(cam.quaternion.y)<1e-8&&abs(cam.quaternion.z)<1e-8,'Opening pan or roll');
        assert(cam.quaternion.x>=prev.x-1e-10,'Opening tilt reversed');
      }
    }
    if(t>2){
      travel+=delta;peak=max(peak,delta*fps);
      if(t<=19.8){earlyTravel+=delta;earlyPeak=max(earlyPeak,delta*fps);}
    }
    prev.copy(cam.quaternion);
  }
  console.log(previous?'prior':'current',w,h,focus?'focus':'natural',
    '1–9.9s',earlyTravel.toFixed(1)+'°',earlyPeak.toFixed(1)+'°/s peak',
    '1–52.5s',travel.toFixed(1)+'°',peak.toFixed(1)+'°/s peak');
}
for(const [w,h] of [[904,574],[390,844]]){
  if(process.argv[2])sample(process.argv[2],w,h,false,true);
  for(const focus of [false,true])sample(__dirname+'/unit/ice/shots.js',w,h,focus);
}
