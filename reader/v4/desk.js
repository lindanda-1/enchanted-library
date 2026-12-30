const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const panel=$('panel'),detail=$('detail'),content=$('content');
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
let resumePage=1, press=null;
let book=null,focus=1,pages=[],drag=null,busy=false,hoverLoop=0,noticeTimer;
const mode=state=>{document.body.dataset.mode=state;$('notes').inert=state!=='desk';};
function message(text) {
  clearTimeout(noticeTimer);
  $('status').textContent=text;$('status').hidden=false;
  noticeTimer=setTimeout(()=>$('status').hidden=true,2400);
}
function animate(duration,render) {
  if(reduced.matches||!renderer){render(1);return Promise.resolve();}
  return new Promise(resolve=>{
    let start;
    function run(now) {
      start??=now;
      const t=clamp((now-start)/duration);
      render(t);
      if(t<1)requestAnimationFrame(run);
      else resolve();
    }
    requestAnimationFrame(run);
  });
}
function spread(b,n) {
  if(single()||n===1||(!b.lessons&&!b.sample&&n===b.total))return [n];
  const left=n-n%2;
  return b.pages.includes(left)&&b.pages.includes(left+1)?[left,left+1]:[n];
}
function readMark(b) {
  try {
    const n=Number(localStorage.getItem('shiguang.v4.'+b.code));
    if(b.pages.includes(n))return n;
  } catch {}
  return 1;
}
function marks() {
  $('marks').replaceChildren();
  for(const b of books) {
    const n=readMark(b),btn=document.createElement('button');
    btn.id=b.key;
    btn.setAttribute('aria-label',b.subject+(n===1?'，取出课本':'，继续阅读第'+n+'张'));
    btn.innerHTML=icon('ribbon')+'<b>'+b.subject+'</b><span>'+(n===1?(b.sample?(b.key==='yw'?'村晚':'观察物体（三）'):'取出课本'):'续读第 '+n+' 张')+'</span>'+icon('right');
    if(b.pdf&&n===1)btn.querySelector('span').textContent='本地 PDF · '+b.total+' 张';
    if(b.lessons)btn.querySelector('span').textContent=n>1?'续读第 '+Math.floor(n/2)+' 课':'探索微观世界';
    btn.firstChild.style.color=b.color;
    btn.onclick=()=>choose(b,n);
    btn.onpointerenter=()=>hover(b);
    btn.onpointerleave=()=>{if(!book)hover(null);};
    $('marks').append(btn);
  }
}
function redraw() {
  if(busy)return;
  if(!book){drawDesk();return;}
  if(!pages.length){drawDesk(book,1);return;}
  drawRead(book,pages);
  $('title').textContent=book.subject+(book.pdf?' · 本地 PDF':book.missing.length?' · 部分原页':' · 下册');
  $('number').innerHTML=pages.join('–')+' <span>/ '+book.total+'</span>';
  $('prev').disabled=pages[0]===1;
  $('next').disabled=pages.at(-1)===book.total;
  updateActivity();
}
function finish(n) {
  focus=n;
  pages=spread(book,n);
  try {localStorage.setItem('shiguang.v4.'+book.code,n);}catch{}
  busy=false;
  mode('read');
  redraw();
  const near=[];
  for(let d=1;d<=3;d++)near.push(pages[0]-d,pages.at(-1)+d);
  if(renderer&&((book.lessons&&pages.includes(7))||poemFor(book,pages)))windowView.prepare();
  prepare(book,near.filter(num=>book.pages.includes(num))).catch(()=>{});
}
function resetDesk() {
  book=null;pages=[];busy=false;press=null;currentHover=null;hoverAmount=0;
  document.body.classList.remove('focused');
  mode('desk');marks();redraw();
}
async function choose(b,resume=1) {
  if(busy||book)return;
  busy=true;book=b;resumePage=resume;mode('moving');
  frame.style.cursor='default';
  cancelAnimationFrame(hoverLoop);
  effect('slide');
  await animate(1750,t=>drawDesk(b,t));
  effect('land');
  $('title').textContent=b.subject+(b.pdf?' · 本地 PDF':b.lessons?' · 微观世界':b.sample?' · 互动课':' · 下册');
  $('openBook').lastChild.textContent=resume>1?'翻开续读':'点击封面打开';
  currentHover=null;hoverAmount=0;
  busy=false;
  mode('placed');
  redraw();
}
async function openCover() {
  if(busy||!book||pages.length)return;
  const b=book, title=b.pdf?2:b.pages.includes(3)?3:2;
  const lab=b.key==='sx'&&!b.pdf&&resumePage===1;
  if(lab)loadMath().catch(()=>{});
  const n=lab&&!b.sample&&b.pages.includes(8)?8:resumePage>1?resumePage:title, first=spread(b,title);
  busy=true;mode('moving');
  try{
    document.body.classList.add('focused');
    await Promise.all([prepare(b,[...first,...spread(b,n)]),
      animate(620,t=>drawDesk(b,1,smooth(t)))]);
    corner=1;
    sound(.72);
    await animate(840,t=>drawRead(b,[1],first,smooth(t)));
    if(!first.includes(n))await flip(first,spread(b,n),.56);
    finish(n);
    if(lab)openMath();
  }catch(err) {
    console.error(err);resetDesk();message('课本无法打开，请检查原页文件');
  }
}
$('openBook').onclick=openCover;
$('perspective').onclick=async()=>{
  if(busy||drag||!pages.length)return;
  busy=true;
  const from=viewBlend;
  await animate(450,t=>{
    viewBlend=mix(from,1-from,smooth(t));
    drawRead(book,pages);
  });
  $('perspective').setAttribute('aria-pressed',String(viewBlend===1));
  $('perspective').lastChild.textContent=viewBlend?'自然阅读':'专注阅读';
  busy=false;
  redraw();
};
async function putBack() {
  if(!book||busy||drag)return;
  busy=true;mode('moving');corner=1;
  if(pages.length){
    if(pages[0]!==1) {
      sound(.52);
      await animate(690,t=>drawRead(book,pages,[1],smooth(t)));
      effect('close');
    }
    document.body.classList.remove('focused');
    await animate(540,t=>drawDesk(book,1,1-smooth(t)));
  }
  effect('slide');
  await animate(1480,t=>drawDesk(book,1-t));
  effect('land');resetDesk();
}
function openPanel(title,html) {
  $('heading').textContent=title;content.innerHTML=html;
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
}
const gaps=b=>b.missing.map(r=>r[0]===r[1]?r[0]:r.join('–')).join('、');
function gap(n,dir) {
  const [low,high]=book.missing.find(([a,b])=>n>=a&&n<=b);
  const next=dir>0?high+1:low-1;
  openPanel('这里缺少原页','<p>'+book.subject+'下册第 '+(low===high?low:low+'–'+high)+' 张还未收录。已保留原书页序。</p>'+
    '<button id="skip" class="go">跳至第 '+next+' 张</button> <button id="stay">留在当前页</button>');
  $('skip').onclick=()=>{panel.close();jump(next);};
  $('stay').onclick=()=>panel.close();
}
$('unitMenu').onclick=openUnit;
$('prev').onclick=()=>turn(-1);
$('next').onclick=()=>turn(1);
$('return').onclick=putBack;
$('dismiss').onclick=()=>panel.close();
panel.onclick=e=>{
  const r=panel.getBoundingClientRect();
  if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))panel.close();
};
$('contents').onclick=()=>{
  if(busy||drag)return;
  if(book.pdf)openPanel(book.subject+' · 本地 PDF','<p>按文件原序定位。无内置目录时，每十张提供一个跳转点。</p>');
  else if(book.lessons)openPanel('科学 · 微观世界','<p>点选课题，再轻触书页插图进入实验。</p>');
  else if(book.sample)openPanel(book.subject+' · 互动课','<p>打开插图，动手体验这一课。</p>');
  else openPanel(book.subject+' · 五年级下册','<p>按电子页序定位，封面为第 1 张。'+
    (book.missing.length?'暂缺第 '+gaps(book)+' 张。':'')+'</p>');
  for(const [n,title] of book.chapters){
    if(!book.pages.includes(n))continue;
    const btn=document.createElement('button');
    btn.className='row';
    const num=document.createElement('span');
    num.textContent=book.lessons?(n===1?'':'第 '+Math.floor(n/2)+' 课'):'第 '+n+' 张';
    btn.append(title,num);
    btn.onclick=()=>{panel.close();jump(n);};
    content.append(btn);
  }
};
$('number').onclick=()=>{
  if(busy||drag)return;
  openPanel('跳至原页','<p>输入电子页序（1–'+book.total+'），从封面开始计数。'+
    (book.missing.length?'暂缺第 '+gaps(book)+' 张。':'')+'</p>'+
    '<form><input aria-label="电子页序" type="number" min="1" inputmode="numeric" max="'+book.total+'" value="'+focus+'" required><button class="go">跳转</button></form>');
  const input=content.querySelector('input');
  input.focus();input.select();
  content.querySelector('form').onsubmit=e=>{e.preventDefault();panel.close();jump(input.valueAsNumber);};
};
$('help').onclick=()=>{
  openPanel('魔法藏书阁 · V4.3.0',
  '<div class="quality">画质 <select id="quality" aria-label="画质"><option value="high">高清</option><option value="standard">标准</option><option value="fluid">流畅</option></select></div>'+
  '<p>点书堆取书，等书落稳后点封面打开。从「我的书签」取书可继续上次阅读。</p>'+
  '<p>轻点左右书页或拖动书角翻页。点底部页码可以跳转。放大后可拖动原页。</p>'+
  '<p>键盘左右键翻页，Esc 退出当前视图。</p>'+
  '<p>《科学 · 微观世界》沿用拾光书桌的六课互动实验。点书页插图或「做实验」，模型从纸面升起，结束后收回原位。</p>'+
  (books.some(b=>b.sample||b.pdf)?'<b>五年级下册 · 互动体验</b><p>语文《村晚》和数学《观察物体（三）》为原创讲解。可从书签下方选择自己的 PDF，原页仅在当前设备显示。</p>':'<b>五年级下册 · 人民教育出版社</b>')+
  books.filter(b=>!b.lessons&&!b.sample&&!b.pdf).map(b=>'<p>'+b.subject+'　'+b.pages.length+' / '+b.total+' 张'+
    (b.missing.length?'，缺第 '+gaps(b)+' 张':'')+'<br>电子教材编号 '+b.code+'</p>').join('')+
  '<p>书签和画质设置保存在当前浏览器中。</p>');
  $('quality').value=quality;
  $('quality').onchange=e=>{
    quality=e.target.value;
    try{localStorage.setItem('library.quality',quality);}catch{}
    size();redraw();
  };
};
$('sound').onclick=()=>{
  muted=!muted;
  $('sound').setAttribute('aria-pressed',String(!muted));
  $('sound').innerHTML=icon(muted?'quiet':'loud');
  if(!muted)sound(.2);
};
if(!document.fullscreenEnabled)$('screen').hidden=true;
$('screen').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{message('当前浏览器不支持全屏');}
};
document.onfullscreenchange=()=>$('screen').innerHTML=icon(document.fullscreenElement?'shrink':'expand');

function hover(b) {
  frame.style.cursor=b?'pointer':'default';
  if(book||busy||currentHover===b)return;
  currentHover=b;
  hoverAmount=0;
  cancelAnimationFrame(hoverLoop);
  const start=performance.now();
  function tick(now){
    if(book||busy)return;
    hoverAmount=smooth((now-start)/180);
    drawDesk();
    if(b&&hoverAmount<1)hoverLoop=requestAnimationFrame(tick);
  }
  hoverLoop=requestAnimationFrame(tick);
}
const image=$('full'),view=$('viewport');
let scale=1,panX=0,panY=0,preview,pan;
function magnify(value) {
  scale=clamp(value,1,5);
  const w=Math.min(view.clientWidth,view.clientHeight/D,1274);
  image.style.width=w+'px';image.style.height=w*D+'px';
  const maxX=Math.max(0,(w*scale-view.clientWidth)/2);
  const maxY=Math.max(0,(w*D*scale-view.clientHeight)/2);
  panX=clamp(panX,-maxX,maxX);panY=clamp(panY,-maxY,maxY);
  image.style.transform='translate('+panX+'px,'+panY+'px) scale('+scale+')';
  $('scale').textContent=Math.round(scale*100)+'%';
}
function showFull(n) {
  preview=n;
  image.src=src(n,book);image.alt=book.subject+'下册 · 第 '+n+' 张';
  $('other').hidden=pages.length===1;
  $('other').textContent=n===pages[0]?'看右页':'看左页';
  panX=panY=0;
  magnify(1);
}
$('enlarge').onclick=()=>{
  if(busy||drag)return;
  detail.showModal();
  showFull(focus);
};
$('done').onclick=()=>detail.close();
$('other').onclick=()=>showFull(pages.find(n=>n!==preview));
$('more').onclick=()=>magnify(scale+.5);
$('less').onclick=()=>magnify(scale-.5);
$('scale').onclick=()=>magnify(1);
view.onwheel=e=>{e.preventDefault();magnify(scale-Math.sign(e.deltaY)*.25);};
view.ondblclick=()=>magnify(scale===1?2:1);
view.onpointerdown=e=>{
  view.setPointerCapture(e.pointerId);
  pan={x:e.clientX-panX,y:e.clientY-panY};
};
view.onpointermove=e=>{
  if(!pan)return;
  panX=e.clientX-pan.x;panY=e.clientY-pan.y;magnify(scale);
};
view.onpointerup=view.onpointercancel=()=>{pan=null;};
addEventListener('keydown',e=>{
  if(activePoem){if(e.key==='Escape')activePoem.leave();return;}
  if(scienceActive){if(e.key==='Escape')scienceLab?.close();return;}
  if(detail.open||panel.open||workshop.open||!book||busy||drag)return;
  if(e.key==='Escape')putBack();
  if(!pages.length){
    if(e.key==='Enter'&&e.target===document.body)openCover();
    return;
  }
  if(e.key==='ArrowLeft')turn(-1);
  if(e.key==='ArrowRight')turn(1);
});
addEventListener('resize',async()=>{
  size();
  if(activePoem){activePoem.resize();return;}
  if(scienceActive){windowView.invalidate();drawRead(book,pages);scienceLab?.resize();return;}
  if(busy)return;
  press=null;drag=null;
  if(!book||!pages.length){redraw();return;}
  busy=true;
  try{await prepare(book,spread(book,focus));finish(focus);}
  catch{busy=false;message('页面加载失败，请重试');}
  if(detail.open)showFull(focus);
});
document.querySelector('.rings').innerHTML='<b></b>'.repeat(11);
size();
busy=true;
localBooks.restore().then(()=>Promise.all(books.map(b=>prepare(b,[1])))).then(()=>{
  $('status').hidden=true;
  if(location.hash==='#math'){
    const volume=books.find(b=>b.key==='sx'&&!b.pdf);
    if(volume){
      book=volume;
      const n=book.sample?3:book.pages.includes(8)?8:2;
      document.body.classList.add('focused');
      return prepare(book,spread(book,n)).then(()=>{finish(n);return openMath();});
    }
  }
  const lead=location.hash==='#unit';
  const entry=lead?unitChapters[0]:unitChapters.find(p=>'#'+p.id===location.hash);
  if(entry){
    const original=books.find(b=>b.key===entry.subject);
    unitChoice=entry.id;
    const n=original.sample?entry.studio:entry.page;
    if(poemFor(original,[n])){
      book=original;
      document.body.classList.add('focused');
      return prepare(book,spread(book,n)).then(()=>{finish(n);if(lead)openUnit();});
    }
  }
  if(location.hash==='#microscope'){
    book=books.find(b=>b.key==='kx');
    document.body.classList.add('focused');
    return prepare(book,spread(book,7)).then(()=>finish(7));
  }
  resetDesk();
}).catch(err=>{
  console.error(err);
  $('status').textContent='无法载入封面，请重新打开离线文件';
});
