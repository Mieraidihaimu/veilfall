const heroKey='veilfall.knight.v1'
function validList(ids,n){
  return Array.isArray(ids)&&ids.length<=n&&new Set(ids).size===ids.length&&ids.every(i=>Number.isInteger(i)&&i>=0&&i<n)
}
function validBuild(p){return p&&validList(p.known,skills.length)&&validList(p.finds,roster.length*2)&&validList(p.crowns,roster.length)}
let hero={known:[],finds:[],crowns:[]},temporaryHero=false
try{
  const saved=JSON.parse(localStorage.getItem(heroKey))
  if(saved&&saved.crowns===undefined)saved.crowns=[]
  if(validBuild(saved))hero=saved
}catch{}
// Also honour victories from before boss blessings were introduced.
journal.pages.forEach((page,i)=>{if(page===3&&!hero.crowns.includes(i))hero.crowns.push(i)})
const championKey='veilfall.champion.v1'
let champion=0
try{
  const saved=Number(localStorage.getItem(championKey)??0)
  if(validHero(saved))champion=saved
}catch{}
const motives=[
  'Linn is your sister. You escorted the grain carts uphill that night.',
  'Your clan guards the grain that Lowtown drowned to save.',
  'You turned people back at the bridge. You still carry their names.',
  'You told the families the marks in the ice were too faint to read.',
  'You led families into the old basin. You promised the ground would stay dry.'
]
function heroPicker(){
  return '<div class="heroes" role="group" aria-label="Choose your hero">'+heroes.map((h,i)=>'<button data-hero="'+i+'">'+faceIcon(heroFace(i))+'<b>'+h.name+'</b></button>').join('')+
    '</div><p class="heroInfo" aria-live="polite"></p>'
}
function wireHeroes(changed=()=>{}){
  const list=[...panel.querySelectorAll('[data-hero]')]
  const mark=()=>{
    list.forEach((b,i)=>b.setAttribute('aria-pressed',i===champion))
    const h=heroes[champion]
    panel.querySelector('.heroInfo').innerHTML='<strong>'+h.weapon+'</strong> · '+h.passive+
      (panel.classList.contains('departure')?'<small>'+motives[champion]+'</small>':'')
  }
  list.forEach((b,i)=>b.onclick=()=>{
    champion=i
    try{localStorage.setItem(championKey,i)}catch{}
    mark();changed()
  })
  mark()
}
function profile(){return {hero:champion,known:hero.known,finds:hero.finds,crowns:hero.crowns}}
function equip(p,build){
  p.hero=build.hero||0
  p.crowns=build.crowns.slice()
  p.known=build.known.slice();p.finds=build.finds.slice()
  p.flasks=attributes(p).flasks
}
function retain(p){
  const known=talents(p),finds=p.finds,crowns=p.crowns
  if(known.every(i=>hero.known.includes(i))&&finds.every(i=>hero.finds.includes(i))&&crowns.every(i=>hero.crowns.includes(i)))return
  hero.crowns=[...new Set([...hero.crowns,...crowns])]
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
    ['Flasks',a.flasks+' × '+a.heal],['Echo','+'+a.echo],['Heal per hit',a.drain],['Blessings',p.crowns.length+'/'+roster.length]
  ].map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl>'
}
function faceIcon(index){
  if(index===bossFace(8))return '<i class="avatar engineer"></i>'
  const second=index>15
  if(second)index-=16
  return '<i class="avatar'+(second?' second':'')+'" style="background-position:'+index%4*100/3+'% '+Math.floor(index/4)*100/3+'%"></i>'
}
function spoils(p){
  return '<section class="spoils">'+roster.map((boss,i)=>'<div class="'+(p.crowns.includes(i)?'won':'')+'">'+faceIcon(bossFace(i))+
    '<div><b>'+boss.name+(p.crowns.includes(i)?' ◆':'')+'</b><small>'+blessings[i]+'</small></div></div>').join('')+'</section>'
}
function character(){
  const p=fighter(0),h=heroes[champion],oath=oaths[champion],read=oathPages(champion)
  equip(p,profile())
  const list=skills.map((s,i)=>'<li class="'+(p.known.includes(i)?'earned':'')+'"><details><summary>'+s.name+'</summary><small>'+s.gain+'<br>'+s.cost+'</small></details></li>').join('')
  const treasures=vaults.map(([name,item,buff,line],i)=>p.finds.includes(i)?
    '<details><summary>'+item+' · '+buff+'</summary><p>'+line+'</p></details>':
    '<small>'+chapters[i>>1].number+' · '+name+' — undiscovered</small>').join('')
  const story=oath.pages.map((line,i)=>i<read?'<p>'+line+'</p>':
    '<small>Defeat '+(oathSteps[i]>1?oathSteps[i]+' different path bosses':'any path boss')+' as the '+h.name+' · '+deeds[champion].length+' / '+oathSteps[i]+'</small>').join('')
  show('The '+h.name,heroPicker()+'<div class="sheet"><div class="heroArt">'+faceIcon(heroFace(champion))+'<h3>'+h.weapon+'</h3></div><section><h3>Path attributes</h3>'+stats(p)+
    '<h3>Talents · '+p.known.length+' / 6</h3><ul>'+list+'</ul></section></div><small>Select a talent to see its effects. Gold marks what you’ve earned.</small>'+
    '<h3>'+oath.title+'</h3><section class="oath">'+story+'</section>'+
    '<h3>Boss blessings</h3>'+spoils(p)+
    '<h3>Road memories · '+p.finds.length+' / '+vaults.length+'</h3><section class="keepsakes">'+treasures+'</section>'+
    '<small>'+(temporaryHero?'Storage unavailable. Progress lasts this session.':'Saved on this device. Boss only grants one temporary talent.')+'</small>'+button('Back','close'))
  panel.classList.add('sheetPanel')
  wireHeroes(()=>{character();panel.querySelector('[data-hero="'+champion+'"]').focus()})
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
function milestones(g,me){
  if(!g.path)return
  const p=g.players[me]
  if(g.road&&g.solved&&!hero.finds.includes(g.trial)){
    const i=g.trial
    notify(vaults[i][1]+' · '+vaults[i][2])
  }
  retain(p)
}
