const heroKey='veilfall.knight.v1'
function validList(ids,n){
  return Array.isArray(ids)&&ids.length<=n&&new Set(ids).size===ids.length&&ids.every(i=>Number.isInteger(i)&&i>=0&&i<n)
}
function validBuild(p){return p&&validList(p.known,6)&&validList(p.finds,8)}
let hero={known:[],finds:[]},temporaryHero=false
try{
  const saved=JSON.parse(localStorage.getItem(heroKey))
  if(validBuild(saved))hero={known:saved.known,finds:saved.finds}
}catch{}
function equip(p,build){
  p.known=build.known.slice();p.finds=build.finds.slice()
  p.flasks=attributes(p).flasks
}
function retain(p){
  const known=talents(p),finds=p.finds
  if(known.every(i=>hero.known.includes(i))&&finds.every(i=>hero.finds.includes(i)))return
  hero.known=[...new Set([...hero.known,...known])]
  hero.finds=[...new Set([...hero.finds,...finds])]
  try{localStorage.setItem(heroKey,JSON.stringify(hero))}
  catch{temporaryHero=true}
}
function stats(p){
  const a=attributes(p)
  return '<dl class="stats">'+[
    ['Strike',a.hit],['Heavy',a.heavy],['Heavy cost',a.heavyCost],['Roll cost',a.rollCost],
    ['Recovery',a.regen+'/s'],['Damage taken',Math.round(a.incoming*100)+'%'],
    ['Flasks',a.flasks+' × '+a.heal],['Echo','+'+a.echo]
  ].map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl>'
}
let previewYaw=0
function character(){
  const p=fighter(0)
  equip(p,hero)
  const list=skills.map((s,i)=>'<li class="'+(p.known.includes(i)?'earned':'')+'"><details><summary>'+s.name+'</summary><small>'+s.gain+'<br>'+s.cost+'</small></details></li>').join('')
  const treasures=vaults.map(([name,item,buff,line],i)=>p.finds.includes(i)?
    '<details data-reply="find'+i+'"><summary>'+item+' · '+buff+'</summary><p>'+line+'</p></details>':
    '<small>'+chapters[i>>1].number+' · '+name+' — undiscovered</small>').join('')
  show('The Bell Knight','<div class="sheet"><canvas id="model" width="430" height="530"></canvas><section><h3>Path attributes</h3>'+stats(p)+
    '<h3>Talents · '+p.known.length+' / 6</h3><ul>'+list+'</ul></section></div><small>Drag to rotate. Select a talent to see its permanent effects.</small>'+
    '<h3>Hidden relics · '+p.finds.length+' / 8</h3><section class="keepsakes">'+treasures+'</section>'+
    '<small>'+(temporaryHero?'Storage unavailable. Progress lasts this session.':'Saved on this device. Boss only uses base stats.')+'</small>'+button('Back','close'))
  panel.classList.add('sheetPanel')
  const model=el('model')
  previewYaw=0
  let anchor=0
  model.onpointerdown=e=>{anchor=e.clientX;model.setPointerCapture(e.pointerId)}
  model.onpointermove=e=>{
    if(model.hasPointerCapture(e.pointerId)){
      previewYaw+=(e.clientX-anchor)*.022
      anchor=e.clientX
    }
  }
}
const voiceTrack=new Audio()
let voicesOn=true
try{voicesOn=localStorage.getItem('veilfall.dialogue')!=='off'}catch{}
function stopLine(){voiceTrack.pause()}
function speak(key){
  stopLine()
  if(!voicesOn||muted||!voiceFiles[key])return
  voiceTrack.src=voiceFiles[key]
  voiceTrack.play().catch(()=>{})
}
function dialogue(){
  voicesOn=!voicesOn
  try{localStorage.setItem('veilfall.dialogue',voicesOn?'on':'off')}catch{}
  if(!voicesOn)stopLine()
  el('dialogue').textContent='Dialogue · '+(voicesOn?'On':'Off')
}
document.addEventListener('toggle',e=>{
  if(!e.target.open||!e.target.matches('details[data-reply]'))return
  speak(e.target.dataset.reply)
},true)
function milestones(g,me){
  if(!g.path)return
  const p=g.players[me]
  if(g.road&&g.lit===7&&!hero.finds.includes(g.site.index)){
    const i=g.site.index
    notify(vaults[i][1]+' · '+vaults[i][2]);speak('find'+i)
  }
  retain(p)
}
