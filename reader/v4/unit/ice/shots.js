// Focus pull expressed in physical page units. Camera never detaches from
// the book, including the pass between shards and the return along the pencil.
function iceLens(a){
  const {blend,clamp,S,PI,cos,sin,min,max,abs,V,n}=a;
  const route=[
    // t, aim x,y,z, range, elevation, azimuth
    [0,.15,.045,.06,3.53,1.1,0],[2,.07,.36,-.32,2.65,.26,.025],
    [5,.1,.78,-1.43,2.46,.009,-.04],[7,-.09,.68,-.39,2.32,.081,-.066],
    [9,-.153,.32,.16,1.59,.46,-.18],[11.6,-.082,.013,.275,.712,.91,0],
    [12.28,-.143,.027,.07,.601,.55,-.017],[13.55,-.142,.104,.053,.661,.26,-.025],
    [14.86,-.139,.115,.068,.744,.206,-.087],[15.6,-.136,.17,.066,.932,.22,-.102],
    [16.46,-.127,.242,.072,1.04,.17,-.064],
    [17.3,-.127,.188,.072,.996,.184,-.083],[18.72,-.126,.21,.072,.923,.16,.005],[19.8,-.12,.186,.078,.93,.136,.09],
    [21,-.09,.16,.085,.99,.119,.42],[23.6,.06,.193,.14,1.58,.096,.97],
    [25.8,.14,.099,.166,1.26,.23,1.38],[28,.094,.088,.084,2.18,.556,1.12],
    [32,.004,.153,.017,2.23,.55,-.08],[35,.009,.206,.02,2.14,.48,-1.18],
    [36.5,0,.185,.019,2.05,.446,-1.57],[38,.055,.173,.167,1.78,.44,-1.19],
    [40,-.04,.151,.267,1.152,.367,-.11],[41.5,.02,.119,.389,.741,.54,.23],
    [43,.024,.115,.422,.748,.713,.45],[46.9,-.022,.162,.337,1.066,.254,-.095],
    [50,.001,.183,.294,1.18,.262,-.211],[52,-.074,.162,.336,.983,.298,.105],
    [54,-.006,.203,.381,.93,.093,.074],[56,.043,.227,.364,.74,.17,.18],
    [58.5,.113,.221,.358,1.085,.121,.155],[61.8,.134,.188,.362,.97,.195,.132],
    [64,-.018,.192,.333,1.032,.24,.114],[69,-.013,.185,.315,1.246,.3,-.11],
    [71,.095,.214,.133,1.39,.268,-.346],[73,.035,.355,-.31,1.13,.099,.09],
    [75,.21,.885,-1.69,1.196,-.025,.036],[76.6,.08,.599,-.93,1.424,.1,.029],
    [79,.005,.216,.29,1.064,.169,.33],[80.3,.037,.208,.352,.827,.159,.353],
    [82.9,.054,.107,.381,.626,.227,.146],[84.4,.073,.166,.364,.586,.184,.354],
    [85.9,.057,.189,.38,.29,.076,.617],[86.8,.083,.18,.35,.328,.14,.992],
    [88.43,.022,.103,.303,.968,.488,.42],[90,-.064,.14,.312,.896,.218,.09],
    [92,-.088,.151,.321,.865,.154,.036],[95,-.13,.254,.27,1.69,.272,-.036],
    [97,-.626,.171,.213,1.74,.307,-.21],[99,-.32,.179,.175,1.386,.287,-.43],
    [100.5,-.174,.187,.135,1.067,.224,-.176],[102.6,-.139,.108,.14,1.31,.547,0],
    [105,0,.001,.089,2.52,1.225,0]
  ];
  function pose(t){
    const i=max(0,route.findLastIndex(k=>k[0]<=t));
    const l=route[max(0,i-1)],q=route[i],r=route[min(i+1,route.length-1)],f=route[min(i+2,route.length-1)];
    if(q===r)return q.slice(1);
    const h=r[0]-q[0],u=clamp((t-q[0])/h);
    return q.slice(1).map((v,j)=>{
      j++;
      const a=(r[j]-l[j])*h/(r[0]-l[0]),b=(f[j]-q[j])*h/(f[0]-q[0]);
      return blend(v,r[j],u*u*(3-2*u))+u*(1-u)*(a*(1-u)-b*u);
    });
  }
  return (eye,pivot,shot,portrait,take,now,opening)=>{
    const t=n.t;
    let [x,y,z,d,pitch,pan]=pose(t);
    const narrow=innerWidth/innerHeight;
    if(narrow<1){
      const mm=S(t,39.5,42)*(1-S(t,47.2,50))+S(t,52,54)*(1-S(t,64,66));
      d*=blend(1,min(2.33,(1.03-.102*mm)/narrow),.88);
      if(t>56&&t<63){
        const wide=sin(PI*(t-56)/7);
        x-=.019*wide;d*=1+.181*wide;
      }
    }
    if(n.lesson!=null){
      d*=.95;
      if(narrow<1)y-=d*.077;
      else x+=d*Math.min(.23,.126*narrow);
    }
    const from=eye.position.clone(),rot=eye.quaternion.clone();
    const goal=V(x+a.set.parent.position.x,y+a.y0,z);
    const dist=d/(n.inspect?1+.16*(n.zoom-1):1);
    eye.position.copy(goal).add(V(sin(pan)*cos(pitch)*dist,dist*sin(pitch),dist*cos(pan)*cos(pitch)));
    eye.lookAt(goal);
    eye.position.lerp(from,1-opening);eye.quaternion.slerp(rot,1-opening);
    eye.fov=blend(eye.fov,34,opening);eye.updateProjectionMatrix();
    eye.projectionMatrix.elements[9]=opening*blend(.073,.145,S(1-narrow,0,.5));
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
