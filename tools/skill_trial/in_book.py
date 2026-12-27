"""Use only with a private V4.2.3 single-file build. Writes a separate trial."""
import argparse
import json
from pathlib import Path


def once(text, before, after):
    if text.count(before) != 1:
        raise ValueError('Expected one V4.2.3 injection point: '+before)
    return text.replace(before, after, 1)


def apply(html, model):
    if len(model['poses']) != 48 or len(model['groups']) != 3:
        raise ValueError('Need the butterfly export')
    payload = json.dumps(model, separators=(',',':')).replace('<', r'\u003c')
    # Keep the original materials in Blender. Three.js gets the evaluated
    # sculpt and vertex colours, with one draw call for each moving part.
    render = r"""
  function clayButterfly(){
    const {poses,groups}=__DATA__;
    const body=group(art);
    body.name='Clay butterfly';
    const parts=[body,group(body),group(body)];
    groups.forEach((meshes,i)=>{
      const pos=[],col=[],idx=[];
      for(const [hex,coords,indices] of meshes){
        const base=pos.length/3, pigment=new T.Color(hex);
        for(const value of coords)pos.push(value/10000);
        for(let j=0;j<coords.length;j+=3)col.push(pigment.r,pigment.g,pigment.b);
        for(const k of indices)idx.push(base+k);
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      const normal=geo.attributes.normal;
      for(let j=0;j<normal.count;j++){
        const d=.73+.42*(.36*normal.getX(j)+.72*normal.getY(j)+.58*normal.getZ(j));
        for(let k=0;k<3;k++)col[3*j+k]*=d;
      }
      geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
      parts[i].add(new T.Mesh(geo,mat));
    });
    body.scale.setScalar(3.15);
    return (time,flight)=>{
      const frame=Math.max(0,Math.floor(time*12))%poses.length;
      const [x,y,roll,flap]=poses[frame];
      const u=flight;
      body.position.set(-.44+.62*u+4*x,.51+4*y+.046*Math.sin(u*Math.PI),.24+.13*u);
      body.rotation.set(-.08,.16-.26*u,roll-.12);
      parts[1].rotation.y=-flap;
      parts[2].rotation.y=flap;
    };
  }
""".replace('__DATA__',payload)
    html = once(html, '  const kit={art,',render+'  const kit={clayButterfly,art,')
    html = once(html,'stories.garden=({art,','stories.garden=({clayButterfly,art,')
    html = once(html,'  const wings=[];\n  for(let i=0;i<4;i++){',
                '  const fly=clayButterfly(),wings=[];\n  for(let i=1;i<4;i++){')
    html = once(html,'      stalk.rotation.z=-g*1.27;', '      fly(t,f);\n      stalk.rotation.z=-g*1.27;')
    return once(html, "const lead=location.hash==='#unit';",
                "if(!location.hash)history.replaceState(null,'','#garden');\n  const lead=location.hash==='#unit';")


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    for key in ('private_book','model','trial'):
        parser.add_argument(key,type=Path)
    args=parser.parse_args()
    html=apply(args.private_book.read_text(),json.loads(args.model.read_text()))
    with args.trial.open('x') as dest:
        dest.write(html)
