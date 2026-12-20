// Inside the existing V3 closure. Only the containing reader can select a lab.
window.openExperiment=async function(index,left,silent){
  if(!renderer || !Number.isInteger(index) || index<0 || index>5)return false;
  muted=silent;
  await bookPhoto.decode().catch(()=>{});
  await new Promise(resolve=>requestAnimationFrame(resolve));
  subject=0;opened=true;spread=index;zoom=1;off=0;
  resize();ui();render();
  const [x,y]=hotspot();
  enterLab(index>=4 && left ? cw-x : x,y);
  if(panel.hidden)return false;
  const observer=new MutationObserver(()=>{
    if(!panel.hidden)return;
    observer.disconnect();
    parent.postMessage('shiguang:close-lab','*');
  });
  observer.observe(panel,{attributes:true,attributeFilter:['hidden']});
  return true;
};
