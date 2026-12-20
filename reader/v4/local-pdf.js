// Browser-only reader. The document and all rendered page blobs stay on this device.
const localBooks=(()=>{
  const defaults=new Map(books.filter(b=>b.sample).map(b=>[b.key,{...b}]));
  const button=$('importPdf');
  let module, candidate=null, generation=0;
  function store(key,operation,value){
    return new Promise((resolve,reject)=>{
      const request=indexedDB.open('enchanted-library-local',1);
      request.onupgradeneeded=()=>request.result.createObjectStore('pdf');
      request.onerror=()=>reject(request.error);
      request.onblocked=()=>reject(Error('本机缓存不可用'));
      request.onsuccess=()=>{
        const db=request.result;
        const tx=db.transaction('pdf',operation==='get'?'readonly':'readwrite');
        const shelf=tx.objectStore('pdf');
        const task=operation==='put'?shelf.put(value,key):shelf[operation](key);
        tx.oncomplete=()=>{db.close();resolve(task.result);};
        tx.onabort=()=>{db.close();reject(tx.error);};
      };
    });
  }
  async function outline(doc) {
    const rows=[[1,'封面']];
    async function visit(items) {
      for(const item of items||[]){
        let dest=item.dest;
        if(typeof dest==='string')dest=await doc.getDestination(dest);
        if(Array.isArray(dest)){
          const page=1+(typeof dest[0]==='number'?dest[0]:await doc.getPageIndex(dest[0]));
          if(page>1&&page<doc.numPages)rows.push([page,String(item.title).slice(0,64)]);
        }
        if(item.items?.length)await visit(item.items);
      }
    }
    try{await visit(await doc.getOutline());}catch{/* PDF outlines are optional. */}
    if(rows.length===1)for(let i=10;i<doc.numPages;i+=10)rows.push([i,'第 '+i+' 张']);
    rows.push([doc.numPages,'最后一页']);
    return rows;
  }
  async function load(b,file){
    module??=await import('./pdfjs/pdf.min.mjs');
    module.GlobalWorkerOptions.workerSrc=new URL('./pdfjs/pdf.worker.min.mjs',document.baseURI).href;
    const task=module.getDocument({data:await file.arrayBuffer(),isEvalSupported:false,
      enableXfa:false,useWasm:false,useSystemFonts:true,enableHWA:false});
    try{
      const doc=await task.promise;
      const total=doc.numPages;
      if(total<2)throw Error('请选择包含封面和内页的文件');
      const meta=await doc.getMetadata();
      const name=(file.name+' '+(meta.info.Title||'')).replace(/\s+/g,'');
      if(/上册|上学期|[一二三四六七八九12346789]年级/.test(name)||
        name.includes(b.key==='yw'?'数学':'语文'))throw Error('书名与所选科目或五年级下册不符');
      return {...defaults.get(b.key),sample:false,pdf:doc,total,
        pages:Array.from({length:total},(_,i)=>i+1),chapters:await outline(doc),
        code:'pdf-'+b.key+'-'+doc.fingerprints[0]};
    }catch(e){
      await task.destroy();
      throw e;
    }
  }
  // A portrait page is fitted without scaling the axes independently. Mixed
  // orientations retain the margins needed for their own trim boxes.
  async function render(doc,n,height=1800) {
    const page=await doc.getPage(n);
    const original=page.getViewport({scale:1});
    const canvas=document.createElement('canvas');
    canvas.width=Math.round(height/D);canvas.height=height;
    const scale=Math.min(canvas.width/original.width,height/original.height);
    const view=page.getViewport({scale});
    const ctx=canvas.getContext('2d',{alpha:false});
    try{
      await page.render({canvasContext:ctx,viewport:view,background:'#ffffff',
        transform:[1,0,0,1,(canvas.width-view.width)/2,(canvas.height-view.height)/2]}).promise;
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.97));
      if(!blob)throw Error('内存不足，请关闭其他标签页后重试');
      return URL.createObjectURL(blob);
    }finally{page.cleanup();canvas.width=canvas.height=1;}
  }
  // Limit concurrent rasterization. Six simultaneous 1800px canvases are
  // expensive on phones with a small WebGL memory budget.
  let queue=Promise.resolve();
  function raster(doc,n,entry) {
    const result=queue.then(async()=>{
      if(entry.retired)return;
      const url=await render(doc,n);
      if(entry.retired){URL.revokeObjectURL(url);return;}
      entry.url=url;
      return url;
    });
    queue=result.catch(()=>{});
    return result;
  }
  async function install(b,next){
    const old={...b};
    Object.assign(b,{pdf:null},next);
    try{
      await prepare(b,[1]);
    }catch(e){
      Object.assign(b,{pdf:null},old);
      throw e;
    }
    for(const [key,item] of cache){
      if(key.startsWith(old.code+'/')&&old.code!==b.code)releaseTexture(key,item);
    }
    const m=models.find(m=>m.b===b);
    m.body.place(0,b,paperDepth(b));
    m.spine.position.y=(paperDepth(b)+.012)/2;
    m.spine.scale.z=(paperDepth(b)+.010)/.058;
    if(m.tab)m.tab.position.y=paperDepth(b)+.021;
    m.top.updatePage(b,1,'cover');
    if(old.pdf)await old.pdf.destroy().catch(()=>{});
  }
  function discard(){
    generation++;
    if(!candidate)return;
    candidate.previews.forEach(url=>URL.revokeObjectURL(url));
    candidate.data?.pdf.destroy().catch(()=>{});
    candidate=null;
  }
  async function preview(b,file) {
    discard();
    if(!file)return;
    const token=generation;
    const result=$('pdfPreview');
    result.textContent='正在本机核对第一页和最后一页…';
    let data;
    try{
      data=await load(b,file);
      if(token!==generation){await data.pdf.destroy();return;}
      const item={data,previews:[]};candidate=item;
      for(const n of [1,data.total]){
        const url=await render(data.pdf,n,380);
        if(token!==generation){URL.revokeObjectURL(url);return;}
        item.previews.push(url);
      }
      result.innerHTML='<div class="ends"><img alt="第一页"><img alt="最后一页"></div>'+
        '<p>共 '+data.total+' 张，按 PDF 原序阅读。请核对首尾页、出版社和版本。</p>'+
        '<label><input id="editionOk" type="checkbox"> 我已核对为五年级下册'+b.subject+'，有权在本机使用</label>'+
        '<label><input id="keepPdf" type="checkbox" checked> 在此浏览器保留，方便续读</label>'+
        '<button class="go" id="installPdf" disabled>放上书桌</button>';
      result.querySelectorAll('img').forEach((el,i)=>el.src=item.previews[i]);
      $('editionOk').onchange=e=>$('installPdf').disabled=!e.target.checked;
      $('installPdf').onclick=async()=>{
        if(candidate!==item||!$('editionOk').checked)return;
        const persist=$('keepPdf').checked;
        const next=item.data;item.data=null;
        discard();panel.close();busy=true;
        try{
          await install(b,next);
          let kept=false;
          try{
            await store(b.key,persist?'put':'delete',file);
            kept=persist;
          }catch{message('缓存不可用，请检查本机存储空间');}
          message(kept?'已保存在当前浏览器':'本次打开可用，未保存新文件');
        }catch{
          await next.pdf.destroy().catch(()=>{});
          message('导入失败，已保留原书');
        }finally{resetDesk();}
      };
    }catch(e){
      if(token===generation){
        discard();
        result.textContent=/^书名|^请选择/.test(e.message)?e.message:'无法读取此 PDF，请检查是否损坏、加密，或更换较新的浏览器。';
      }
    }
  }
  function menu(){
    if(book||busy)return;
    openPanel('我的本地教材','<p>只在本机解析，不上传文件。请选择有权使用的五年级下册 PDF。导入后可随时恢复原创课。</p>'+
      '<div id="localSlots"></div><div id="pdfPreview" aria-live="polite"></div>');
    for(const b of books.filter(b=>defaults.has(b.key))){
      const row=document.createElement('div');
      row.className='localRow';
      row.innerHTML='<b>'+b.subject+'</b><span>'+(b.pdf?b.total+' 张':'原创课')+'</span>'+
        '<input type="file" accept="application/pdf,.pdf" hidden id="file-'+b.key+'">'+
        '<button class="go">'+(b.pdf?'更换':'导入')+'</button>'+(b.pdf?'<button class="remove">移除</button>':'');
      const input=row.querySelector('input');
      row.querySelector('.go').onclick=()=>{input.value='';input.click();};
      input.onchange=()=>preview(b,input.files[0]);
      if(b.pdf)row.querySelector('.remove').onclick=()=>{
        discard();
        $('pdfPreview').innerHTML='<p>移除此浏览器中的'+b.subject+'教材缓存？设备中的源文件会保留。</p>'+
          '<button class="go" id="removePdf">移除并恢复原创课</button>';
        $('removePdf').onclick=async()=>{
          busy=true;panel.close();
          try{
            await store(b.key,'delete');
            await install(b,defaults.get(b.key));
            message('已恢复原创课');
          }catch{message('清除失败，请检查浏览器存储权限');}
          finally{resetDesk();}
        };
      };
      $('localSlots').append(row);
    }
  }
  button.hidden=!defaults.size;
  button.onclick=menu;
  $('panel').addEventListener('close',discard);
  async function restore(){
    for(const b of books.filter(b=>defaults.has(b.key))){
      let file;
      try{file=await store(b.key,'get');}catch{continue;}
      if(!file)continue;
      try{
        const next=await load(b,file);
        await install(b,next);
      }catch{
        // Never let an unreadable local file prevent access to the other books.
        setTimeout(()=>message(b.subject+'缓存无法打开，请重新导入'),750);
      }
    }
  }
  return {raster,restore};
})();
