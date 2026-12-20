let bookPending=false;const bookPhoto=new Image()
bookPhoto.onload=()=>{if(!panel.hidden){bookPending=true;return}bookPending=false
const old=labId;for(let i of [3,4]){if(gl)gl.deleteTexture(textures[i]);textures[i]=texturePage(i)}labId=old;dirty=true}
bookPhoto.src='data:image/jpeg;base64,@@base64:images/microscope.jpg@@'
let leafMode=false,leafArt,leafTexture
function leafPage(on){
const index=2*labId
if(on){
if(!leafArt)leafArt=textures[index]
leafMode=true
if(leafTexture&&gl)gl.deleteTexture(leafTexture)
leafTexture=texturePage(index);textures[index]=leafTexture;leafMode=false
}else{
textures[index]=leafArt;leafArt=null
C.style.transform='';room.style.scale=''
modelCanvas.style.filter=''
}
render()
}
function printPage(p,i){if(i>=7){atlas.page(p,i);return}if(i===5||i===6){onion.page(p,i);return}
if(leafMode){
p.fillStyle='#395b44';p.font='bold 36px serif'
p.fillText(names[labId],64,128)
p.fillRect(64,162,640,2)
p.font='24px sans-serif';p.fillText('观察记录   /   '+(labId===1?'倒像观察':variant?'秋叶':'绿叶'),64,932)
p.drawImage(spec,63,220,642,642)
return
}

let k=Math.ceil(i/2);labId=k;specimen();brush.drawImage(spec,540,540,456,456,0,0,640,640);glass.needsUpdate=true;studio.page(p,0,i)}
