// Palette in display RGB. One seeded noise tile for pigment, mist, waves and the wet edge.
function moonMaterials(T,tex,own){
  const U=v=>({value:v});
  const time=U(0),ink=U(tex.mottle),dream=U(0);
  const s={time,ink,dream,zen:U(null),edge:U(null),aura:U(null),orb:U(new T.Vector3()),radius:U(.05),veil:U(0)};
  const common=`
    uniform sampler2D ink;
    uniform float time;
    float grain(vec2 p){return texture2D(ink,p).x;}
    float fbm(vec2 p){return .55*grain(p)+.28*grain(p*2.32)+.17*grain(p*6.17);}
    float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
  `;
  const sky=own(new T.ShaderMaterial({uniforms:s,side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 dir;
      void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:common+`
      varying vec3 dir;
      uniform vec3 zen,edge,aura,orb;
      uniform float radius,dream,veil;
      void main(){
        vec3 d=normalize(dir);
        vec2 uv=vec2(atan(d.x,-d.z),asin(d.y));
        float h=max(.0,uv.y);
        vec3 col=mix(edge,zen,1.-exp(-h*4.85));
        float haze=fbm(uv*vec2(.24,1.3)+vec2(.0028*time,.18));
        float veil2=fbm(uv*vec2(.73,3.6)-vec2(.001*time,.4));
        float cloud=smoothstep(.526,.725,haze*.69+veil2*.31)*exp(-h*1.5);
        col=mix(col,edge*.55+vec3(.17,.16,.19),cloud*.53);
        // A band of distant stars just above the horizon.
        vec2 f=uv*vec2(87.,92.);
        float seed=hash(floor(f));
        float dotstar=1.-smoothstep(.008,.118,length(fract(f)-vec2(.2+.6*fract(seed*14.),.5)));
        col+=smoothstep(.84,.99,seed)*dotstar*smoothstep(.04,.38,h)*(.67+.27*sin(2.*time+seed*33.));
        // Halo, lunar seas and the sunlit limb share a single direction.
        float r=length(d-orb)/radius;
        vec2 m=(d.xy-orb.xy)/radius;
        float glow=.32*exp(-r*.29)+.46*exp(-abs(r-1.)*2.2);
        float light=1.-smoothstep(.95,1.03,r);
        float rock=fbm(m*.2+.2)+.18*grain(m*.89);
        vec3 moon=mix(vec3(.76,.75,.59),vec3(1.,.98,.844),smoothstep(.31,.68,rock+.22*(1.-r)));
        moon=mix(moon,vec3(1.,.999,.94),.35+.4*smoothstep(.87,1.,r));
        col=mix(col+aura*glow*(1.-dream),moon,light*(1.-dream));
        col+=.032*(hash(gl_FragCoord.xy)-.5);
        col=mix(col,vec3(.88,.89,.83),veil*.36);
        gl_FragColor=vec4(col,1.);
      }`}));
  const w={time,ink,mirror:U(null),old:U(null),under:U(0),pulse:U(-9),touch:U(new T.Vector2()),
    base:U(new T.Vector3()),sea:U(0),rays:U(new T.Vector2()),douse:U(0)};
  const water=own(new T.ShaderMaterial({uniforms:w,side:T.DoubleSide,
    vertexShader:`varying vec3 world;varying vec4 projected;
      uniform float time,sea;
      void main(){
        vec3 p=(modelMatrix*vec4(position,1.)).xyz;
        float surface=.064*sin(2.5*p.z+1.41*time+.7*sin(1.71*p.x))+.036*cos(4.1*p.x+3.1*p.z-1.94*time);
        p.y+=sea*surface;
        world=p;projected=projectionMatrix*viewMatrix*vec4(p,1.);gl_Position=projected;
      }`,
    fragmentShader:common+`
      varying vec3 world;varying vec4 projected;
      uniform vec3 base;uniform vec2 touch,rays;
      uniform sampler2D mirror,old;
      uniform float pulse,under,sea,douse;
      void main(){
        vec2 uv=.5+.5*projected.xy/projected.w;
        uv.y=1.-uv.y;
        vec2 p=world.xz;
        float dist=distance(p,cameraPosition.xz);
        float attenuation=min(1.,6./max(1.,dist));
        float ridge=grain(p*vec2(.15,.47)+time*vec2(.005,.039));
        float crest=grain(p*vec2(.077,.2)+time*vec2(-.008,-.023));
        float wave=sin(26.*p.y+ridge*6.+time*1.7+cos(p.x*4.));
        float dt=max(0.,pulse);
        vec2 from=p-touch;
        float a=length(from)-dt*1.79;
        float ring=sin(a*19.)*exp(-abs(a)*2.7)*max(0.,1.-dt*.42);
        float bend=(wave*.36+ridge*2.+crest-1.5)*(.009+sea*.041);
        vec2 offset=vec2(.5*bend,bend)+(.001+.049*attenuation)*ring*normalize(from+.0001);
        vec2 v=clamp(uv+offset*attenuation,vec2(.002),vec2(.998));
        vec3 ref=texture2D(mirror,v).rgb;
        if(under>.001)ref=mix(ref,texture2D(old,v).rgb,under);
        float streak=exp(-abs(v.x-rays.x)*19.)*smoothstep(.65,1.03,crest+wave*.38+abs(ring)*.5);
        vec3 col=mix(base,ref,.84-.17*attenuation)+.045*(ridge-.55);
        col+=vec3(1.,.916,.67)*streak*(.36+.55*sea)*(1.-douse);
        col+=vec3(.49,.63,.67)*abs(ring)*.34;
        col+=smoothstep(.95,1.26,ridge+.38*wave)*sea*vec3(.32,.49,.52);
        gl_FragColor=vec4(col,1.);
      }`}));
  const fade={ink,time,pic:U(null),v:U(0),bloom:U(0)};
  const wash=own(new T.ShaderMaterial({uniforms:fade,transparent:true,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy*2.,0.,1.);}`,
    fragmentShader:common+`varying vec2 st;uniform sampler2D pic;uniform float v,bloom;
      void main(){
        float brush=fbm(st*.8+vec2(v*.08,.35));
        float d=length((st-.5)*vec2(.95,1.04))+.25*(brush-.5);
        float a=1.-smoothstep(-.09,.09,d-1.16*v+.18);
        vec3 c=texture2D(pic,.5+(st-.5)*(.78+.22*v)).rgb;
        if(bloom>0.){
          vec2 p=st-vec2(.5,.57);
          float fib=grain(st*vec2(31.,8.));
          float rim=length(p)+.28*(brush-.5)+.06*(fib-.5);
          float spread=1.-smoothstep(-.1,.15,rim-bloom*.91);
          float luma=dot(c,vec3(.3,.59,.11));
          vec3 paper=vec3(.94,.93,.86)+.1*(fib-.55)+.15*(brush-.45);
          vec3 inked=mix(vec3(.13,.235,.27),paper,smoothstep(.06,.57,luma+.09*(fib-.5)));
          float light=exp(-7.*length(p))*.35+smoothstep(.0,.94,bloom)*.54;
          c=mix(c,mix(inked,paper,light),spread);
        }
        gl_FragColor=vec4(c+.072*sin(a*3.14159),a);
      }`}));
  return {s,w,sky,water,fade,wash};
}
