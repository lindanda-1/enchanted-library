const paths={
 back:'M14 5l-7 7 7 7',undo:'M9 5L3 10l6 5M3 10h12a6 6 0 010 12h-3',
 redo:'M15 5l6 5-6 5m6-5H9a6 6 0 000 12h3',save:'M4 3h13l4 4v14H3V3ZM8 3v6h8V3M7 21v-7h10v7',
 folder:'M2 19V5h7l3 3h10v11zM2 11h20',full:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
 cube:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10',plus:'M12 5v14M5 12h14',minus:'M5 12h14',
 rotate:'M3 11a9 9 0 111.7 6M3 4v7h7',move:'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3m14-6l3 3-3 3',
 erase:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
 copy:'M9 9h12v12H9zM5 15H3V3h12v2',split:'M3 6l9-4 9 4-9 4zM3 11l9 4 9-4M3 16l9 5 9-5',
 eye:'M2 12q10-16 20 0-10 16-20 0zM15 12a3 3 0 11-6 0 3 3 0 016 0',
 hide:'M3 3l18 18M9 5Q17 3 22 12l-3 4m-3 2Q8 22 2 12l3-4',
 grid:'M3 3h18v18H3zM3 9h18M3 15h18M9 3v18m6-18v18',
 check:'M4 12l5 5L20 6',close:'M6 6l12 12M18 6L6 18',
 expand:'M4 14v6h6m4-16h6v6M20 4L4 20',play:'M7 4l13 8-13 8z',
 bulb:'M9 18h6m-5 3h4M9 15c0-3-4-3-4-7a7 7 0 0114 0c0 4-4 4-4 7z',
 pair:'M3 5h7v14H3zm11 0h7v14h-7z',panel:'M3 4h18v16H3zM9 4v16',
 learn:'M12 7Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-4-2-10 2v13',
 next:'M9 6l6 6-6 6',target:'M4 12a8 8 0 1016 0 8 8 0 10-16 0M12 1v5m0 12v5M1 12h5m12 0h5',
 more:'M4 12h.1m7.9 0h.1m7.9 0h.1',down:'M6 9l6 6 6-6'
};
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[id]+'"/></svg>';
function gem(large=false){
  return '<svg class="gem" viewBox="0 0 42 44" aria-hidden="true"><path fill="#83caff" d="M21 1 41 12 21 23 1 12Z"/><path fill="#338bfa" d="M1 12 21 23V44L1 33Z"/><path fill="#1958cf" d="M41 12 21 23V44L41 33Z"/>'+
   (large?'':'<path stroke="white" stroke-width="2" d="M1 12 21 23 41 12M21 23v21M11 6l20 11v10L11 38V17L31 6M1 22l20 11 20-11"/>')+'</svg>';
}
function btn(id,title,symbol='',cls='',short=false){
  return '<button '+(id==='exit'?'id="backPage" ':'')+'data-do="'+id+'" class="'+cls+'" title="'+title+'" aria-label="'+title+'">'+
   (symbol?icon(symbol):'')+(short?'':'<span>'+title+'</span>')+'</button>';
}
const ib=(a,b,c,d)=>btn(a,b,c,d,true);
function layout(){
  return `<div class="lab">
    <div class="head">
      ${btn('exit','回到课本','back','back')}
      <div class="brand">${gem()}数学实验室</div><div class="topic">观察物体（三）</div>
      <div class="end"></div>
      ${ib('undo','撤销','undo')}${ib('redo','恢复','redo')}
      <div class="sep"></div>${ib('load','打开存档','folder','folder')}${btn('save','保存模型','save','save')}
      ${ib('full','全屏实验','full')}
    </div>
    <div class="workspace">
      <div class="rail card">
        <div class="section"><strong>实验任务</strong><small id="progress"></small>${ib('collapse','收起任务','panel')}</div>
        <div id="lessons"></div>
        <div class="task"></div>
        <div class="teacher">${btn('coach','数学老师','bulb')}${btn('demo','演示','play')}</div>
      </div>
      <div class="mini">${btn('catalog','实验任务','down')}${btn('coach','数学老师','bulb')}</div>
      <div class="bench">
        <div class="topbar">${ib('collapse','展开任务','panel','openRail')}
          <div id="metrics"></div><div class="end"></div>
          ${ib('grid','网格','grid')}${btn('only','只看投影','eye','only')}${ib('foldTools','折叠或展开工具','panel','fold')}</div>
        <div id="space"><div class="m-left">左面</div><div class="m-front">正面</div></div>
        <div class="sideTag" hidden><b>我的模型</b><b>另一种摆法</b></div>
        <div class="compareEnd" hidden>${btn('restore','回到我的模型','back')}</div>
        <div class="zoom card">${ib('plus','放大','plus')}${ib('minus','缩小','minus')}${ib('reset','复位视角','target')}</div>
        <div id="views" class="camera card">${['立体','正面','左面','上面'].map((s,i)=>btn('view'+i,s,i?'':'cube')).join('')}</div>
        <div class="tools card"><button data-do="stock" title="拖出积木或点按添加">${gem(true)}<span>积木库</span></button>
          ${[['orbit','旋转','rotate'],['add','添加','plus'],['move','移动','move'],['delete','删除','erase'],['split','拆解','split'],['more','更多','more']].map(x=>btn(...x)).join('')}
        </div>
        <div class="notice" role="status" hidden></div>
      </div>
      <div class="projections"></div>
      <div class="miniTask"></div>
      <section class="classic card" hidden>
        <strong>把第 4 块藏起来</strong>　<small id="found"></small>
        <p id="answer" aria-live="polite"></p>
        <div id="positions">${['左后方','中间后方','右后方','中间上方','最右侧'].map((s,i)=>btn('spot'+i,s)).join('')}</div>
        ${btn('again','重新摆放','rotate')}${btn('resume','回到实验','back')}
      </section>
    </div>
    <div id="pop" hidden><div class="panel card"><div class="section"><strong></strong>${ib('close','关闭','close')}</div><div class="content"></div></div></div>
  </div>`;
}
