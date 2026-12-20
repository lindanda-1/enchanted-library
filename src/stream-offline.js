function stream(key){
let p=mediaPack[key]
if(!p.url){let bytes=Uint8Array.from(atob(p.src),c=>c.charCodeAt(0));p.url=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}))}
return p.url}
