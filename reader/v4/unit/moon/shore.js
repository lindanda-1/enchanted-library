// Moonlit shallows. The ground and its tufts are two static draws, also in the mirror.
function moonShore({T,bank,mesh,own,make,sheet,rand}){
  const lawn=bank.children[0],mat=bank.children[1];
  // Keep the distribution of reeds, fireflies and constellations independent of the bank.
  let seed=715;
  function roll(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const {abs,max,min,sin,cos,PI}=Math,turn=2*PI;
  const clip=x=>min(1,max(0,x)),ease=x=>(x=clip(x),x*x*(3-2*x));
  const center=mat.position,twist=mat.rotation.z,tilt=mat.rotation.x;
  // Signed distance to the mat in its own plane, including its tilt towards the reader.
  const u=cos(twist),v=sin(twist),heightSlope=cos(tilt)/sin(tilt);
  function margin(x,z){
    const a=x-center.x,b=(z-center.z)/sin(tilt);
    const du=abs(a*u+b*v)-mat.scale.x*.5,dv=abs(b*u-a*v)-mat.scale.y*.5;
    return Math.hypot(max(0,du),max(0,dv))+min(0,max(du,dv));
  }
  function level(x,z){
    const dx=(x-lawn.position.x)/lawn.scale.x,dz=(z-lawn.position.z)/lawn.scale.z;
    const d=dx*dx+dz*dz;
    const undulation=.017*sin(x*5+z*4.3)+.014*cos(7*z-3*x)+.008*cos(12*x+5*z)+.005*sin(18*z-x*12);
    const earth=lawn.position.y+lawn.scale.y*(1-.43*d-.24*d*d)+undulation;
    const lip=margin(x,z),floor=center.y+(z-center.z)*heightSlope-.008;
    const shelf=floor-max(0,lip-.017)*(.94+.11*cos(17*x+11*z));
    return max(-.058,shelf,earth-.26*(1-ease((lip-.029)/.155)));
  }
  const ground=own(new T.PlaneGeometry(4.56,3.22,112,76));
  ground.rotateX(-PI/2);
  const p=ground.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)+lawn.position.x+.14,z=p.getZ(i)+lawn.position.z;
    p.setXYZ(i,x,level(x,z),z);
  }
  ground.computeVertexNormals();
  const tone=[],normal=ground.attributes.normal;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),h=p.getY(i);
    const pigment=.49+.18*sin(9*x+z*3)+.13*cos(8*z-6*x)+.087*cos(22*x+13*z)+.13*roll();
    const rim=.19*ease((h-.018)/.077),lit=.55*normal.getX(i)-.41*normal.getZ(i);
    const shade=ease(margin(x,z)/.125)*.45+.55;
    const l=clip(pigment*.69+rim+lit)*shade;
    const dry=ease(h/.056);
    tone.push((.077+.229*l)*dry+.13*(1-dry),(.153+.286*l)*dry+.185*(1-dry),
              .181+.098*l+.029*(1-dry));
  }
  ground.setAttribute('paint',new T.Float32BufferAttribute(tone,3));
  // Preserve the bank's original local transform. The turf now follows the seat and waterline.
  ground.translate(-lawn.position.x,-lawn.position.y,-lawn.position.z);
  ground.scale(1/lawn.scale.x,1/lawn.scale.y,1/lawn.scale.z);
  lawn.geometry=ground;
  const paint=side=>own(new T.ShaderMaterial({
    side,vertexShader:`attribute vec3 paint;varying vec3 ink;
      void main(){ink=paint;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 ink;void main(){
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
      gl_FragColor=vec4(ink+vec3(.031*(grain-.5)),1.);
    }`
  }));
  lawn.material=paint(T.FrontSide);

  const vertices=[],colors=[],triangles=[];
  function point(x,y,z,pigment,gain=1){
    vertices.push(x,y,z);
    colors.push(((pigment>>16)&255)*gain/255,((pigment>>8)&255)*gain/255,(pigment&255)*gain/255);
    return vertices.length/3-1;
  }
  function stone(x,y,z,r){
    const a0=turn*roll(),flat=.61+.34*roll(),h=r*(.36+.54*roll());
    const top=point(x+r*.19,y+h,z-r*.22,0xa5b4a6,.71+.26*roll());
    for(let i=0;i<7;i++){
      const a=a0+i*turn/7,dx=cos(a)*r,dz=sin(a)*r*flat;
      const lit=(1+.33*cos(a)-.26*sin(a))*(.77+.21*roll());
      point(x+dx*.82,y+h*(.53+.23*roll()),z+dz*.85,0x718983,lit);
      point(x+dx,y-r*.54,z+dz,0x172439,lit);
    }
    for(let i=0;i<7;i++){
      const j=top+1+2*i,k=top+1+2*((i+1)%7);
      triangles.push(top,j,k,j,k,j+1,j+1,k,k+1);
    }
  }
  function tuft(x,y,z,h){
    const n=4+(roll()*5|0),shade=.73+.36*roll();
    const edge=roll()>.72?0xc8cd88:0x87b58b;
    for(let i=0;i<n;i++){
      const a=turn*(i+roll())/n,high=h*(.49+.64*roll());
      const lean=h*(.22+.72*roll()),dx=cos(a)*lean,dz=sin(a)*lean;
      const w=.004+h*roll()*.073;
      const start=point(x+dx*.07-w*.31,y,z+dz*.07,0x112f39);
      point(x+dx*.07+w*.31,y,z+dz*.07,0x22413e);
      point(x+dx*.44-w,y+high*.71,z+dz*.5,0x39766c,shade);
      point(x+dx*.44+w,y+high*.71,z+dz*.5,0x528562,shade);
      point(x+dx,y+high,z+dz,edge,shade);
      triangles.push(start,start+1,start+2,start+1,start+3,start+2,start+2,start+3,start+4);
    }
  }
  function wildflower(x,y,z,h){
    const a0=turn*roll(),r=.013+.011*roll(),tip=x+h*(roll()-.33)*.48;
    const j=point(x-.002,y,z,0x22423d);
    point(x+.002,y,z,0x22423d);
    point(tip-.0012,y+h,z,0xb9b783);
    point(tip+.0012,y+h,z,0xb9b783);
    triangles.push(j,j+1,j+2,j+2,j+1,j+3);
    const flower=roll()>.41?0xfff7cf:0xffcf74;
    for(let i=0;i<5;i++){
      const a=a0+turn*i/5;
      for(const b of [a-.38,a+.38,a]){
        const k=a===b?1:.68;
        point(tip+r*k*cos(b),y+h+r*k*sin(b)*.71,z-r*k*(.33+.54*sin(b)),flower,.85+.15*roll());
      }
      const idx=j+4+3*i;
      triangles.push(j+2,idx,idx+1,idx,idx+1,idx+2);
    }
  }
  for(let i=0;i<1450;i++){
    const x=-3.76+3.7*roll(),z=-.63+2.83*roll();
    const y=level(x,z),edge=margin(x,z);
    if(edge<.047||y<-.024)continue;
    if(y<.026&&roll()>.38){stone(x,y-.007,z,.023+roll()**2*.092);continue;}
    if(y<.009)continue;
    const front=x>-1.65&&z>1.29;
    const h=(front?.048:.071)+roll()**2*(front?.058:.12);
    tuft(x,y-.009,z,h);
    if(roll()<.057)wildflower(x,y-.009,z,h*1.18);
  }
  const details=own(new T.BufferGeometry());
  details.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  details.setAttribute('paint',new T.Float32BufferAttribute(colors,3));
  details.setIndex(triangles);
  mesh(bank,details,paint(T.DoubleSide));
}
