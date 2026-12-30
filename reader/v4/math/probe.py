"""Observe the real shared scene without exporting a production test API."""
PROBE = """(() => {
 let current;
 Object.defineProperty(window,'Math3D',{get:()=>current,set:lib=>{
   current=lib;
   const mount=lib.mount;
   lib.mount=options=>{
     const {T,bridge:b}=options;
     window.inspectBook=b;
     window.projectCell=(x,y,z,stock=false)=>{
       const obj=b.reading.getObjectByName(stock?'Math3D.Supply':'Math3D.BookAnchor');
       const p=obj.localToWorld(new T.Vector3(x,y,z)).project(b.camera);
       return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2];
     };
     return mount(options);
   };
 }});
})();"""

