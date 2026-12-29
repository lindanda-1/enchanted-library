// s, sound, linear gain, speed, stereo position. All times are on the
// Original 105 scene units run at twice the old pace. Durations in the
// optional sixth column are real seconds, used to cut only at phrase breaks.
const winterRate=2;
const winterLaughter=new Set(['peek','hello','glee','bye']);
const winterScore=[
  [1.1,'paper',.13,.79,-.48],[2.74,'intro',.94],
  [6.94,'skid',.18,.78,.53],[8.14,'snow',.15,1.18,-.52],
  [10.98,'ring',.18,1.62,-.12],
  [11.91,'paper',.26,.87,-.22],[12.4,'toe',.13,1.48,-.23],[12.76,'toe',.16,1.37,.17],
  [13.65,'peek',.51,1,-.07],[15.35,'paper',.18,1.26,-.18],
  [17.08,'boot',.35,1.05,.12],[17.02,'snow',.28,1.1,.14],[17.46,'skid',.21,1.2,-.2],
  [17.79,'hello',.68,1,-.05],
  [25.88,'stomp',.62,.72,.09],[26.04,'frost',.62,.77,.12],
  [27.85,'frost',.36,1.05,-.56],[28.77,'paper',.23,.74,.42],
  [29.92,'boot',.25,.74,-.42],[30.55,'toe',.21,1.25,.19],
  [31.02,'chips',.14,.88,.32],[32.01,'pop',.18,1.12,-.3],[33.09,'ring',.18,1.07,.21],
  [37.32,'v0',.94],[41.76,'ring',.28,1.03,.08],
  // The take-out and threading confirmations belong to the gesture.
  [43.11,'voice0',1,1,0,2.49],[46.1,'chips',.12,1.14,.19],
  [50.47,'silk',.25,.81,-.32],[48.32,'v1',.94],[52.4,'silk',.17,1.3,.25],
  [55.4,'silk',.2,.94,.27],[56.21,'ring',.17,.93,.22],
  [57.12,'pop',.17,.64,.42],[61.25,'chips',.24,1.17,.46],[62.38,'toe',.18,.92,-.19],
  [65.94,'v2',.94],[72.61,'voice2',1,1,0,2.76],
  [73.68,'frost',.23,1.28,.42],[74.6,'skid',.29,.64,-.46],
  [75.21,'snow',.24,.8,.46],[78.08,'glee',.46,1,-.15],
  // Hold the silence after the fall. Fracture, suspended shards, then the floor.
  [82.93,'break',.48,.82,.17],
  [84.18,'v3',.93],[88.17,'break',.58,1.08,.07],[88.46,'chips',.36,.82,-.68],
  [88.68,'chips',.26,1.17,.71],[90.03,'voice3',1,1,0,1.82],
  [91.72,'skid',.13,.56,-.04],[92.19,'chips',.15,1.11,.28],
  [92.81,'frost',.14,1.06,.57],[94.14,'paper',.13,.9,.16],
  [99.44,'bye',.58,1,-.17],[101.44,'paper',.29,1.06,-.22],
  [102.37,'pop',.18,1.4,-.08],[103.45,'ring',.2,1.43,-.1]
];
// Alternate heels and toes at the contact phase of the baked running stride.
// Ease out of the run and change surfaces from paper to snow to pencil.
for(const [start,end,first,last,ground,gain] of [
  [20.23,24.71,-.32,.35,'paper',.24],[37.68,39.86,.35,-.17,'snow',.18],
  [94.91,96.51,-.05,-.37,'snow',.17],[96.82,99.58,-.44,.13,'wood',.22]
]){
  for(let i=0,t=start;t<end;i++,t=start+i*Math.PI/15){
    if(i%2)continue;
    const p=(t-start)/(end-start),side=first+(last-first)*p;
    const key=ground==='snow'?(i%4?'snow':'skid'):(i%4?'toe':'boot');
    const rate=(ground==='wood'?.94:1.18)+.09*Math.sin(i*3.91);
    winterScore.push([t,key,gain*(i%4?.69:1),rate,side]);
  }
}
winterScore.sort((a,b)=>a[0]-b[0]);
