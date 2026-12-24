// Bundle the same game and licenses in one HTML file that an ally can open directly.
import {readFileSync,writeFileSync} from 'node:fs'
const read=f=>readFileSync('dist/'+f,'utf8')
const url=(name,type)=>'data:'+type+';base64,'+readFileSync('dist/'+name).toString('base64')
let page=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>'+read(file).replace(/\/\/# sourceMappingURL=.*/g,'').replace(/<\/script/gi,'<\\/script')+'\n</script>')
for(const file of ['cinzel.woff2','eb-garamond.woff2','faces.jpg','faces2.jpg','realms.jpg','title.jpg','arena.jpg','choir.jpg','gates.jpg','orchard.jpg','lowtown.jpg','hour.jpg','witnesses.jpg']){
  const uri=url(file,file.endsWith('.jpg')?'image/jpeg':'font/woff2')
  page=page.replaceAll(file,()=>uri)
}
for(const name of ['eclipse','eclipse-wrath','winter','winter-wrath']){
  const file='music/'+name+'.mp3'
  page=page.replaceAll(file,()=>url(file,'audio/mpeg'))
}
for(const [file] of read('lines.js').matchAll(/voices\/\w+\.mp3/g)){
  page=page.replace(file,()=>url(file,'audio/mpeg'))
}
const licenses=['cinzel','eb-garamond','peerjs'].map(n=>read(n+'-license.txt')).join('\n')
page=page.replace('</body>',()=>'<script type="text/plain" id="licenses">'+licenses+'</script></body>')
writeFileSync('dist/Veilfall.html',page)
