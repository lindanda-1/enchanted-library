  // A single folded window with through-cut plum blossoms and a second,
  // recessed leaf of warm rice paper. The sunset moves between the sheets.
  const arch=fold(0,-345,.42);
  sheet(arch,0,335,-18,1240,670,print(1240,670,({ellipse,shade})=>{
    ellipse(620,530,520,520,shade('#fff5d1','#ffc579'));
  }));
  sheet(arch,0,367,0,1330,734,print(1330,734,({ellipse,ring,flower,petal,hole,at,shade,fill})=>{
    ellipse(665,597,583,583,shade(vermilion,ruby));
    for(let i=-11;i<=11;i++)at(665,597,i*PI/20,()=>{
      ellipse(0,-559,64,37,red);
      hole(()=>{ellipse(0,-581,24,7,ink);});
      if(i%2===0){
        hole(()=>flower(0,-552,26,ink,ink,7));
        ellipse(0,-552,6,6,gold);
      }else{
        for(let k=-1;k<=1;k++)hole(()=>petal(k*5,-532,39,14,k*.82,ink));
      }
      ellipse(44,-550,4.5,4.5,gold);
    });
    hole(()=>ellipse(665,597,509,509,ink));
    ring(665,597,519,gold,5);
    ring(665,597,528,ruby,4);
    for(let i=-32;i<=32;i++)at(665,597,i*.052,()=>{
      if(i%3)ellipse(0,-515,3,3,cream);
    });
  },1.16),6);
  shadow(-47,-311,1520,254);
  const floorMap=print(1540,1090,({g,ellipse,stroke,at,shade,hole,flower,petal})=>{
    ellipse(770,545,760,535,ruby);
    for(let i=0;i<72;i++){
      const a=tau*i/72;
      at(770+741*cos(a),545+516*sin(a),a,()=>{
        ellipse(0,0,28,39,red);
        hole(()=>petal(19,0,26,16,-PI/2,ink));
      });
    }
    stroke(ellipse(770,545,722,495,shade(leaf,'#d5c47c')),gold,8);
    for(let j=0;j<360;j++){
      const a=tau*rand(),r=.55+.435*rand();
      petal(770+701*cos(a)*r,545+461*sin(a)*r,12+17*rand(),11,a,j%2?'#718f4c':'#e1c66e');
    }
  });
  const floor=lay(rig,0,0,0,1540,1090,floorMap);
  shadow(-30,5,1750,1330,.63,-13);
