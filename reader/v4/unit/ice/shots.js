// One dolly anchored to the open page. Times are story seconds (two per second).
function iceLens(a){
  const {blend,clamp,S,PI,cos,sin,min,max,V,n}=a;
  const angle=PI/360,field=34,half=Math.tan(field*angle);
  const reading=[0],end=[105];
  const route=[
    // t, aim x,y,z in the book, range at 34° FOV, elevation, azimuth
    reading,
    // Let the snow cross the frame. No cut down to the glyph and back up.
    [7,-.09,.156,.07,1.89,.163,0],
    [12.6,-.136,.125,.076,1.05,.163,0],
    [16,-.136,.193,.076,1.05,.163,0],
    [19.8,-.136,.193,.076,1.05,.163,0],
    // A single shallow arc keeps the growing courtyard on the same side.
    [25,.054,.177,.137,1.41,.232,.22],
    [32,.018,.155,.071,2.08,.405,-.101],
    [35,.018,.155,.071,2.08,.405,-.234],
    [39,-.012,.15,.231,1.46,.426,-.074],
    [43,.024,.115,.422,.886,.528,.174],
    [49,-.01,.18,.332,1.113,.246,.076],
    [54,-.006,.203,.381,1.028,.168,.074],
    [58.5,.113,.221,.358,1.1,.15,.155],
    [65,-.018,.192,.333,1.054,.218,.114],
    // Stay this side of the basin while the sound travels to the window.
    [74.5,.014,.336,.078,1.79,.108,.055],
    [81,.025,.181,.343,1.018,.18,.176],
    [84,.035,.149,.358,.875,.208,.248],
    [88,.035,.149,.358,.875,.208,.248],
    [92,-.072,.161,.307,1.085,.22,.091],
    // Make room for the pencil run instead of chasing each change of direction.
    [97,-.448,.185,.165,1.741,.291,-.033],
    end
  ];
  for(const key of route.slice(1,-1))key[4]=Math.log(key[4]);
  // Monotone Hermite tangents. A hold or a reversal has zero velocity.
  // Computing from story time also makes a seek identical to normal play.
  function slope(i,j){
    const p=route[i-1],q=route[i],r=route[i+1];
    if(!p||!r||q[0]===43||q[0]===54||q[0]===58.5||q[0]===65)return 0;
    const l=q[0]-p[0],h=r[0]-q[0],u=(q[j]-p[j])/l,v=(r[j]-q[j])/h;
    if(u*v<=0)return 0;
    return 3*(l+h)/((2*h+l)/u+(2*l+h)/v);
  }
  function pose(t){
    const i=max(0,route.findLastIndex(k=>k[0]<=t)),q=route[i],r=route[i+1];
    if(!r)return q.slice(1);
    const h=r[0]-q[0],u=clamp((t-q[0])/h);
    return q.slice(1).map((v,j)=>{
      j++;
      return blend(v,r[j],u*u*(3-2*u))+h*u*(1-u)*(slope(i,j)*(1-u)-slope(i+1,j)*u);
    });
  }
  let last;
  return (eye,pivot,shot,portrait,take,now,opening,departing)=>{
    const t=n.t,narrow=innerWidth/innerHeight,rootX=a.set.parent.position.x;
    const fit=narrow<1?blend(1,min(2.33,1.03/narrow),.88):1;
    // Match the live reader (including focus mode, resize and page layout).
    // Interpolate projected size, so changing FOV cannot cause a zoom pulse.
    const range=eye.position.length()*Math.tan(eye.fov*angle)/(half*fit);
    for(const page of [reading,end]){
      page[1]=-rootX;page[2]=-a.y0;page[3]=0;page[4]=Math.log(range);
      page[5]=Math.atan2(eye.position.y,eye.position.z);page[6]=0;
    }
    let [x,y,z,logD,pitch,pan]=pose(t);
    let d=Math.exp(logD)*fit;
    if(narrow<1){
      const wide=S(t,54,58.5)*(1-S(t,58.5,65));
      x-=.019*wide;d*=1+.128*wide;
    }
    if(n.lesson!=null){
      d*=.95;
      if(narrow<1)y-=d*.077;
      else x+=d*min(.23,.126*narrow);
    }
    if(n.inspect)d/=1+.16*(n.zoom-1);
    let amount=S(t,0,7)*(1-S(t,97,105));
    if(departing&&last){
      // Retrace directly to the page, even when stopped mid-gesture.
      [x,y,z,logD,pitch,pan]=last.pose.map((v,j)=>blend(reading[j+1],v,opening));
      amount=last.amount*opening;
      d=Math.exp(logD)*fit;
    }else last={pose:[x,y,z,Math.log(d/fit),pitch,pan],amount};
    const goal=V(x+rootX,y+a.y0,z);
    const offset=blend(eye.projectionMatrix.elements[9],blend(.073,.145,S(1-narrow,0,.5)),amount);
    eye.fov=blend(eye.fov,field,amount);
    const dist=d*half/Math.tan(eye.fov*angle);
    eye.position.copy(goal).add(V(sin(pan)*cos(pitch)*dist,dist*sin(pitch),dist*cos(pan)*cos(pitch)));
    eye.lookAt(goal);
    eye.updateProjectionMatrix();
    eye.projectionMatrix.elements[9]=offset;
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
    eye.updateMatrixWorld();a.set.parent.updateMatrixWorld(true);
    n.beatView?.(eye);
    // Project the gesture onto the physical plane just in front of the ice.
    n.dragAt=(x,y)=>{
      const start=a.set.worldToLocal(eye.position.clone());
      const ray=a.set.worldToLocal(V(x/innerWidth*2-1,1-y/innerHeight*2,0).unproject(eye)).sub(start);
      return start.addScaledVector(ray,(.422-start.z)/ray.z);
    };
  };
}
