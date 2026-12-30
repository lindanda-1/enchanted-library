function mount({root,bridge,T,reduced,exit}){
  const $=selector=>root.querySelector(selector),all=selector=>[...root.querySelectorAll(selector)];
  const lab=$('.lab'),pop=$('#pop'),abort=new AbortController(),signal=abort.signal;
  const on=(el,event,fn)=>el.addEventListener(event,fn,{signal});
  const ns='shiguang.math3d.1.', read=k=>{try{return JSON.parse(localStorage.getItem(ns+k));}catch{return null;}};
  function write(k,v){try{localStorage.setItem(ns+k,JSON.stringify(v));return true;}catch{return false;}}
  const valid=t=>t&&Number.isInteger(t.id)&&experiments[t.id]&&!validate(t.list)&&(!t.target||!validate(t.target))&&
    Number.isInteger(t.variation)&&Number.isInteger(t.dir)&&t.dir>=0&&t.dir<3;
  let tasks=experiments.map((_,i)=>{const v=read('task'+i);return valid(v)&&v.id===i?v:fresh(i);});
  let models=tasks.map(t=>new Blocks(t.list));
  let id=tasks[read('current')]?.id??0,task,blocks,report,projection=-1,op='orbit',angleId=0,hints=0,toast,playing,demoList;
  const state={grid:true,show:true,hidden:new Set(),mark:new Set(),axis:1,gap:0,cut:1,layer:SIZE-1,glass:false,selected:''};
  const stage=makeStage(T,$('#space'),{rotated(){setAngle(-1);}},reduced,bridge);
  function say(text,duration=3200){
    clearTimeout(toast);const el=$('.notice');el.textContent=text;el.hidden=false;
    toast=setTimeout(()=>el.hidden=true,duration);
  }
  function close(){
    if(!pop.hidden)stage.canvas.focus({preventScroll:true});
    pop.hidden=true;projection=-1;lab.classList.remove('wide');
  }
  function panel(mode,title,html,wide=false){
    pop.dataset.panel=mode;pop.hidden=false;lab.classList.toggle('wide',wide);
    $('#pop strong').textContent=title;$('.content').innerHTML=html;$('.content').scrollTop=0;
  }
  function storeTask(){
    task.list=blocks.list;
    write('current',id);write('task'+id,task);
  }
  function setAngle(i){
    angleId=i;all('.camera button').forEach((b,j)=>b.classList.toggle('chosen',i===j));
  }
  function look(i,instant=false){
    setAngle(i);stage.view(['iso',...directions][i],instant);
  }
  function clearEffects(){
    clearInterval(playing);playing=null;demoList=null;state.hidden.clear();state.mark.clear();
    Object.assign(state,{selected:'',axis:1,gap:0,cut:1,layer:SIZE-1,glass:false,show:true,other:null});
    $('.notice').hidden=true;
  }
  function choose(i,initial=false){
    close();clearEffects();id=i;task=tasks[i];blocks=models[i];hints=0;storeTask();
    op=[1,2,4].includes(i)?'add':'orbit';
    setAngle(id===3?1:0);refresh();look(angleId,initial);
  }
  function freshTask(i,variation=0){
    tasks[i]=fresh(i,variation);models[i]=new Blocks(tasks[i].list);choose(i);
  }
  function menu(){
    return experiments.map((spec,i)=>'<button class="lesson '+(i===id?'active':'')+'" data-do="lesson'+i+'"><b>'+
      String(i+1).padStart(2,'0')+'</b>'+spec.name+'<span class="end"></span>'+(tasks[i].done?icon('check'):i===id?icon('next'):'')+'</button>').join('');
  }
  function card(compact=false){
    const spec=experiments[id],d=task.dir,n=report.current[d].size,count=state.list.length;
    const txt=id===0?'从'+labels[d]+'看，有几个正方形？':id===1?'用 '+task.total+' 块积木，让正面仍是横排三格。':
      id===2?'按三幅图的虚线轮廓，搭出立体模型。':id===3?'补上一块，让三幅图都符合轮廓。':'自由搭建，试试同样多的积木能搭多高。';
    const choices=Array.from(new Set([Math.max(0,n-1),n,n+1,count])).sort((a,b)=>a-b);
    const controls=id===0?'<div class="choices">'+choices.map(v=>btn('guess'+v,v+'','')).join('')+'</div>':
      id===4?btn('stats','查看数据','grid','primary'):btn('verify','验证模型','check','primary');
    const message=task.done&&id===4?'已保存作品':task.done?'已验证 · '+(id===0?'同一条视线只算一格':id===1?'正面一样，摆法可以不同':'成功还原目标图'):'';
    return (compact?'':'<div class="eyebrow">实验 '+(id+1)+' <span> / 05</span></div><h2>'+spec.title.replace('4',task.total||4)+'</h2>')+
      '<p>'+txt+'</p>'+controls+(message?'<div class="good">'+message+'</div>':'')+
      (compact?'':'<div class="pair">'+btn('hint','提示','bulb')+btn('quiz','换一题','rotate')+'</div>');
  }
  function projections(){
    $('.projections').innerHTML=directions.map((name,i)=>{
      const m=report.current[i],d=report.diff[i],goal=report.goal[i];
      const info=d?d.ok?'吻合':'虚线为目标':id===0&&!task.done?'':m.size+' 格';
      return '<div class="card projection '+name+'"><div class="legend"><button data-do="view'+(i+1)+'"><b></b>'+labels[i]+'图</button><small>'+info+'</small></div>'+
       diagram(i,m,goal,state.grid,state.mark)+ib('zoom'+i,'放大'+labels[i]+'图','expand')+'</div>';
    }).join('');
    if(projection>=0)enlarge(projection);
  }
  function refresh(){
    const list=demoList||blocks.list;state.list=list;report=assess(task,list);
    const s=stats(list);
    $('#metrics').innerHTML=icon('cube')+'<b>'+s.count+'</b> 块 <em></em> 高 <b>'+s.h+'</b> 层';
    $('#progress').textContent=tasks.filter(t=>t.done).length+' / 5';
    $('#lessons').innerHTML=menu();
    $('.task').innerHTML=card();$('.miniTask').innerHTML=card(true);
    $('.mini [data-do=catalog] span').textContent='0'+(id+1)+'  '+experiments[id].name;
    $('[data-do=undo]').disabled=!blocks.past.length;
    $('[data-do=redo]').disabled=!blocks.future.length;
    $('[data-do=only] span').textContent=state.show?'只看投影':'显示模型';
    $('[data-do=grid]').classList.toggle('chosen',state.grid);
    lab.classList.toggle('onlyMaps',!state.show);
    $('.sideTag').hidden=!state.other;
    $('.compareEnd').hidden=!(state.other||demoList||state.gap||state.glass||state.hidden.size||state.layer<SIZE-1||op==='hide');
    $('.compareEnd span').textContent=state.other||demoList?'回到我的模型':'恢复完整';
    state.practice=lab.classList.contains('practising');
    syncTools();projections();stage.sync(state);
  }
  function syncTools(){
    all('.tools button').forEach(b=>b.classList.toggle('chosen',b.dataset.do===op));
    stage.canvas.style.cursor=op==='orbit'?'grab':op==='move'?'move':'crosshair';
  }
  function tool(next){
    if(!next||state.practice)return op;
    if(next!=='orbit'&&next!=='hide'&&(state.gap||state.other||demoList||state.hidden.size||state.layer<SIZE-1||!state.show||state.glass)){
      clearEffects();refresh();
    }
    const hiding=op==='hide';op=next;syncTools();close();
    if(hiding||next==='hide')refresh();
    if(next==='add'&&(angleId===1||angleId===2))look(0,true);
    return op;
  }
  function commit(error){
    if(error){say(error);return;}
    clearEffects();task.done=false;hints=0;storeTask();refresh();
  }
  function pick(p,mode){
    if(demoList||state.other)return;
    if(!p){state.mark.clear();state.selected='';refresh();return;}
    if(mode==='delete')return commit(blocks.place(null,p));
    if(mode==='hide'){state.hidden.add(key(p));refresh();return;}
    state.mark.clear();state.selected=key(p);
    say('坐标 ('+p.join(', ')+') · 第 '+(p[1]+1)+' 层');refresh();
  }
  bindGestures(stage,$('[data-do=stock]'),{tool,pick,validate:(q,from)=>validate([...blocks.list.filter(p=>p!==from),q]),
    edit(q,from){
      if(state.other||demoList||state.gap||!state.show||state.hidden.size||state.layer<SIZE-1)return say('先回到完整模型再搭建。');
      if(!q)return say('拖到网格或积木表面。');
      commit(blocks.place(q,from));
    }},signal);
  function inspect(i,k){
    if(state.hidden.size||state.gap||state.layer<SIZE-1){clearEffects();op='orbit';}
    const ray=report.current[i].get(k);
    if(!ray)return say('这里还缺一格，试着在这条视线上放一块。');
    state.mark=new Set(ray.map(key));state.selected=key(ray[0]);state.show=true;
    refresh();say(labels[i]+'图的这一格对应 '+ray.length+' 块，已用金色标出。');
  }
  function enlarge(i){
    projection=i;
    panel('projection',labels[i]+'图 · 每格对应的积木数','<div class="largeMap '+directions[i]+'">'+
      diagram(i,report.current[i],report.goal[i],state.grid,state.mark,true)+'</div><p>点一格定位积木。数字表示沿这个方向有几块重合。虚线表示还缺的格，红色表示多出的格。</p>'+
      btn('view'+(i+1),'从'+labels[i]+'观察','eye','primary'),true);
  }
  function coach(){
    const spec=experiments[id];
    panel('coach','数学老师 · '+spec.name,'<p>'+spec.goal.replace('4 块',task.total+' 块')+'</p><div class="actions">'+
      btn('why','为什么','learn')+btn('hint','提示我','bulb')+btn('demo','演示一下','play')+btn('quiz','考考我','target')+
      btn('method','换一种方法','rotate')+btn('classic','经典练习','cube')+'</div>');
  }
  function guidance(){
    const spec=experiments[id];
    panel('why',spec.name+' · 知识卡',['学习目标','动手试试','观察现象','发现规律','想一想'].map((label,i)=>
      '<h4>'+label+'</h4><p>'+[spec.goal.replace('4 块',task.total+' 块'),spec.action,spec.notice,spec.rule,spec.ask][i]+'</p>').join('')+
      btn('quiz','考考我','target','primary'));
  }
  function errorHint(){
    const i=report.diff.findIndex(d=>d&&!d.ok);
    if(i===-1)return task.total&&!report.countOK?'图形吻合了，还要核对积木总数。试试沿视线把积木藏到后面。':'换个方向再验证一次。';
    look(i+1);
    const d=report.diff[i];
    state.mark=new Set(d.extra.flatMap(k=>report.current[i].get(k).map(key)));refresh();
    return '看看'+labels[i]+'图。'+(d.extra.length?'红色的格子多出来了，找找对应的积木。':'虚线处还缺一格。')+'你的摆法还在。';
  }
  function hint(){
    close();
    const level=Math.min(2,hints++);
    if(level===0)return say(experiments[id].action,5700);
    if(report.goal.length&&!report.match&&level===2)return say(errorHint(),5200);
    const d=id===0?task.dir:2;look(d+1);
    const ray=[...report.current[d].values()].find(a=>a.length>1);
    if(ray){state.mark=new Set(ray.map(key));refresh();say('金色的几块在同一条视线上。从'+labels[d]+'看，只占几个格子？',5100);}
    else say('把俯视图当作地基，再看哪些位置需要叠高。',4600);
  }
  function verify(guess){
    if(demoList){say('示范结束后，回到自己的模型再验证。');return;}
    close();clearEffects();refresh();
    if(id===0&&!blocks.list.length)return say('先放几块积木再来数一数。');
    if(id===0&&guess!==report.current[task.dir].size){
      const rays=[...report.current[task.dir].values()];
      state.mark=new Set(rays.filter(r=>r.length>1).flatMap(r=>r.slice(1).map(key)));
      look(task.dir===0?2:1);refresh();
      return say(state.mark.size?'金色积木刚才被挡住了。回到'+labels[task.dir]+'，同一格只数一次。':'切回'+labels[task.dir]+'，逐格数出有颜色的格子。',5400);
    }
    if(id!==0&&!report.match)return say(errorHint(),4800);
    task.done=true;storeTask();
    if(id===1){state.other=alternative(task,blocks.list);look(0);op='orbit';}
    if(id===3)look(0);
    refresh();say('验证成功！'+experiments[id].rule,5200);
  }
  function demo(){
    close();clearEffects();op='orbit';look(0);
    const list=task.target||(id===4?[[2,0,3],[3,0,3],[3,1,3],[4,0,3],[4,1,3],[4,2,3]]:blocks.list.length?blocks.list:example);
    let k=0;
    const next=()=>{
      k++;demoList=list.slice(0,k);
      if(k>list.length)look(k-list.length);
      if(k>=list.length+3){clearInterval(playing);playing=null;say(experiments[id].rule,5800);}
      refresh();
    };
    next();playing=setInterval(next,1000);
    say('示范中 · 你的搭法会保留',2600);
  }
  function data(){
    const s=stats(blocks.list);
    const rows=s.heights.map(r=>'<tr>'+r.map(n=>'<td>'+(n||'·')+'</td>').join('')+'</tr>').join('');
    const counts=[...Array(s.h)].map((_,i)=>blocks.list.filter(p=>p[1]===i).length);
    const profile=i=>[...Array(i?s.d:s.w)].map((_,u)=>Math.max(0,...[...report.current[i].keys()].map(k=>{
      const [x,y]=k.split(',').map(Number);return x===u?1-y:0;
    })));
    panel('stats','我的模型 · 实验数据','<p>积木 '+s.count+' 块，体积 '+s.count+' 立方单位。外接长方体宽、深、高为 '+[s.w,s.d,s.h].join(' × ')+'。</p><p>投影面积（平方单位）<br>正面 '+s.areas[0]+'　左面 '+s.areas[1]+'　上面 '+s.areas[2]+'</p>'+
      '<h4>上面看 · 每列高度</h4><table>'+rows+'</table><p>正面从左到右　'+profile(0).join('、')+'<br>左面从左到右　'+profile(1).join('、')+'<br>从底层向上每层块数　'+counts.join('、')+'</p>'+btn('save','保存作品','save','primary'));
  }
  function more(){
    panel('more','模型工具','<div class="actions">'+btn('stats','实验数据','grid')+btn('copy','整组复制','copy')+
      btn('place','按坐标搭建','cube')+btn('load','打开存档','folder')+btn('restart','重新实验','rotate')+btn('clear','清空积木','erase')+
      btn('classic','经典练习','play')+btn('keys','操作说明','move')+'</div>');
  }
  function split(){
    if(demoList||state.other||!state.show){clearEffects();refresh();}
    op='orbit';syncTools();
    const axis=(k,v)=>'<div class="axes">'+['左右','高度','前后'].map((s,i)=>btn(k+i,s,'',i===v?'chosen':'')).join('')+'</div>';
    panel('split','拆开看一看','<p>只改变显示，投影仍按完整模型计算。</p><h4>分层方向</h4>'+axis('axis',state.axis)+
      '<label>拉开间距<input aria-label="拉开间距" type="range" min="0" max="1" step=".05" value="'+state.gap+'" data-range="gap"></label>'+
      '<h4>剖切方向</h4>'+axis('cut',state.cut)+
      '<label>保留前 <output>'+(state.layer+1)+'</output> 格<input aria-label="剖切位置" type="range" min="0" max="5" value="'+state.layer+'" data-range="layer"></label>'+
      '<div class="actions">'+btn('hide','点块隐藏','hide')+btn('glass',state.glass?'取消半透明':'半透明','cube')+
      btn('inside','标出内部','target')+btn('restore','恢复完整','rotate')+'</div>');
  }
  function position(){
    const p=state.selected?state.selected.split(',').map(Number):[2,0,3];
    panel('place','按坐标搭建','<p>每个方向为 0 至 5。x 向右，y 向上，z 向前。底层 y 为 0。</p><div class="axes">'+
      p.map((v,i)=>'<label>'+'xyz'[i]+' <input type="number" min="0" max="5" step="1" value="'+v+'"></label>').join('')+
      '</div><div class="actions">'+btn('put','放一块','plus')+btn('take','移除一块','minus')+'</div>');
  }
  // Use a temporary fourth block. No write to any of the five saved tasks.
  const found=new Set();
  function classic(i=3,reset=false){
    close();clearEffects();op='orbit';
    lab.classList.add('practising');$('.classic').hidden=false;
    if(reset){task=fresh(1);found.clear();look(0);}
    const p=[[2,0,2],[3,0,2],[4,0,2],[3,1,3],[5,0,3]][i];
    demoList=[...line3,p];state.mark.add(key(p));refresh();
    const hidden=report.current[0].size===3;
    if(hidden)found.add(i);
    $('#answer').textContent=reset?'把金色积木放在哪里，正面仍是三个方格？':hidden?
      found.size===3?'三种都找到了！只看正面，分不出前后深度。':'藏住了！换到上面，看看它在哪一列。':'正面有四格。试试让两块在同一条视线上。';
    $('#found').textContent='已找到 '+found.size+' / 3';
    all('#positions button').forEach((el,j)=>el.classList.toggle('chosen',j===i));
  }
  function handle(cmd){
    const k=Number(cmd.slice(-1));
    if(/^spot/.test(cmd))return classic(k);
    if(/^lesson/.test(cmd))return choose(k);
    if(/^view/.test(cmd)){close();state.show=true;refresh();look(k);return;}
    if(/^guess/.test(cmd))return verify(Number(cmd.slice(5)));
    if(/^zoom/.test(cmd))return enlarge(k);
    if(/^axis/.test(cmd)){state.axis=k;state.gap=state.gap||.45;refresh();return split();}
    if(/^cut/.test(cmd)){state.cut=k;state.layer=SIZE-1;refresh();return split();}
    if(/^clone/.test(cmd)){
      close();return commit(blocks.copy(Math.floor(k/2),k%2?-1:1));
    }
    if(['orbit','move','add','delete','hide'].includes(cmd)){
      tool(cmd);if(cmd==='hide')say('点一块暂时隐藏。再点「恢复完整」还原。');
      if(cmd==='add'){say('点格子或积木表面放置，也可以从积木库拖入。');}
      return;
    }
    switch(cmd){
      case 'exit':stage.unfold(exit);break;
      case 'classic':case 'again':classic(3,true);break;
      case 'resume':lab.classList.remove('practising');$('.classic').hidden=true;choose(id);break;
      case 'close':close();break;
      case 'collapse':lab.classList.toggle('collapsed');break;
      case 'foldTools':{
        const folded=lab.classList.toggle('foldTools');
        $('[data-do=foldTools]').setAttribute('aria-expanded',String(!folded));break;
      }
      case 'catalog':panel('catalog','选择实验',menu()+btn('quiz','换一题','rotate'));break;
      case 'undo':case 'redo':blocks.history(cmd==='undo');commit();break;
      case 'plus':case 'minus':stage.scale(cmd==='plus'?1.18:1/1.18);break;
      case 'reset':look(0);break;
      case 'restore':close();clearEffects();op='orbit';refresh();look(0);break;
      case 'grid':state.grid=!state.grid;refresh();break;
      case 'only':state.show=!state.show;refresh();break;
      case 'more':more();break;
      case 'split':split();break;
      case 'glass':state.glass=!state.glass;refresh();split();break;
      case 'inside':{
        state.mark=new Set(blocks.list.filter(p=>[0,1,2].every(i=>[-1,1].every(s=>occupied(blocks.list,p.map((v,j)=>i===j?v+s:v))))).map(key));
        state.glass=state.mark.size>0;close();refresh();
        say(state.mark.size?'已标出六面都被包围的积木。':'还没有六面都被包围的积木。试试搭满 3 × 3 × 3。');break;
      }
      case 'stats':data();break;
      case 'hint':hint();break;
      case 'coach':coach();break;
      case 'why':guidance();break;
      case 'demo':demo();break;
      case 'verify':verify();break;
      case 'quiz':
        if(id===4){close();const s=stats(blocks.list);if(!s.count)return say('先搭一个模型，再来猜它的高度。');
          panel('predict','我的挑战','<p>如果再叠一块到最高处，俯视图的格数会怎样？</p>'+btn('predictNo','增加一格')+btn('predictYes','保持不变'));
        }else freshTask(id,task.variation+1);
        break;
      case 'predictYes':case 'predictNo':close();look(3);say(cmd==='predictYes'?'正确！叠高不会增加底面的位置。':'观察上面图。向上叠还会多占一个底格吗？');break;
      case 'method':
        close();clearEffects();op='orbit';
        if(id===1&&assess(task,blocks.list).match){state.other=alternative(task,blocks.list);look(0);}
        else{state.axis=id===0?2:1;state.gap=.65;look(0);}
        refresh();say(experiments[id].notice,4800);break;
      case 'save':
        close();if(id===4&&blocks.list.length){task.done=true;storeTask();refresh();}
        say(write('snapshot',{...task,list:blocks.list})?'已保存到这台设备 · 在文件夹中恢复':'浏览器存储不可用');break;
      case 'load':{
        const v=read('snapshot');
        if(!valid(v)){close();say('还没有保存过模型。');break;}
        tasks[v.id]=v;models[v.id]=new Blocks(v.list);choose(v.id);say('已打开上次保存的模型');break;
      }
      case 'copy':panel('copy','向哪个方向复制整组？','<div class="actions">'+['向右','向左','向上','向下','向前','向后'].map((s,i)=>btn('clone'+i,s,'copy')).join('')+'</div><p>需要有足够空间和支撑。撤销可以退回上一步。</p>');break;
      case 'restart':freshTask(id);break;
      case 'clear':close();commit(blocks.commit([]));tool('add');look(0);break;
      case 'place':position();break;
      case 'put':case 'take':{
        const p=all('.axes input').map(el=>el.valueAsNumber);close();
        if(!inside(p))return say('请输入 0 到 5 的整数。');
        if(cmd==='take'&&!occupied(blocks.list,p))return say('这里还没有积木。');
        commit(cmd==='put'?blocks.place(p):blocks.place(null,p));break;
      }
      case 'keys':panel('keys','操作说明','<p>拖空白处旋转，滚轮缩放。按住 Shift 拖动或用双指平移，双指捏合缩放。</p><p>添加时点底板或积木的面。移动时把顶层积木拖到空位。只有底部有支撑时才能叠放。</p><p>方向键旋转，1–4 切换视角，+ 和 − 缩放。Ctrl / ⌘ + Z 撤销，按住 Shift 重做。按 Esc 收起。</p>');break;
      case 'stock':tool('add');say('拖一块到网格或积木上，松手放下。');break;
      case 'full':
        if(document.fullscreenElement)document.exitFullscreen();
        else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>lab.classList.toggle('collapsed'));
        else lab.classList.toggle('collapsed');
        break;
    }
  }
  on(lab,'click',e=>{
    if(e.target===pop)return close();
    const b=e.target.closest('[data-do]'),cell=e.target.closest('[data-ray]');
    if(cell){const [i,k]=cell.dataset.ray.split(':');if(projection>=0)close();inspect(+i,k);}
    else if(b)handle(b.dataset.do);
  });
  on(lab,'input',e=>{
    const name=e.target.dataset.range;if(!name)return;
    state[name]=+e.target.value;$('.content output').textContent=state.layer+1;refresh();
  });
  on(lab,'keydown',e=>{
    if(e.target.matches('input'))return;
    const k=e.key;
    if(!lab.classList.contains('practising')&&(e.ctrlKey||e.metaKey)&&k.toLowerCase()==='z'){e.preventDefault();handle(e.shiftKey?'redo':'undo');return;}
    if(!pop.hidden)return;
    const arrows={ArrowUp:[0,.1],ArrowDown:[0,-.1],ArrowLeft:[-.14,0],ArrowRight:[.14,0]};
    if(arrows[k]){stage.rotate(...arrows[k]);e.preventDefault();}
    if(['1','2','3','4'].includes(k))look(Number(k)-1);
    if(['+','=','-'].includes(k))stage.scale(k==='-'?.86:1.16);
  });
  on(root.host.closest('dialog'),'cancel',e=>{e.preventDefault();if(!pop.hidden)close();else stage.unfold(exit);});
  choose(id,true);stage.unfold();
  return ()=>{clearTimeout(toast);clearInterval(playing);abort.abort();stage.dispose();lab.replaceChildren();root.replaceChildren();};
}
