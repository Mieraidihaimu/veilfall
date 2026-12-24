const el=id=>document.getElementById(id),panel=el('panel'),menu=[...document.querySelectorAll('nav button')]
let game=null,mode='',selection=0,paused=false,ended=false,closing=()=>{},noticeTimer
let ac,muted=false
const score = new BattleMusic()
const musicButton = el('music')
let musicEnabled = true
try { musicEnabled = localStorage.getItem('veilfall.music') !== 'off' } catch {}
musicButton.setAttribute('aria-pressed', musicEnabled)
musicButton.onclick = () => {
  musicEnabled = !musicEnabled
  musicButton.setAttribute('aria-pressed', musicEnabled)
  try { localStorage.setItem('veilfall.music', musicEnabled ? 'on' : 'off') } catch {}
  audioOn()
}
function audioOn(){
  if(muted||!window.AudioContext)return
  if(!ac)ac=new AudioContext()
  if(ac.state==='suspended')ac.resume().catch(()=>{})
}
function tone(f,to,len,volume,wave='sine'){
  if(muted||!ac)return
  let osc=ac.createOscillator(),gain=ac.createGain(),start=ac.currentTime
  osc.type=wave;osc.frequency.setValueAtTime(f,start)
  osc.frequency.exponentialRampToValueAtTime(to,start+len)
  gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(volume,start+.012)
  gain.gain.exponentialRampToValueAtTime(.0001,start+len)
  osc.connect(gain).connect(ac.destination);osc.start();osc.stop(start+len)
}
function soundEffect(type){
  if(type==='fall'){tone(186,37,.86,.13,'triangle');return}
  if(type==='resonance'||type==='chime'){
    const f=type==='resonance'?196:294
    for(const ratio of [1,2.01,2.43,3.02,4.17])tone(f*ratio,f*ratio*.998,3.6/Math.sqrt(ratio),.115/ratio)
    return
  }
  if(type==='breath'){tone(93,27,1.7,.18,'sawtooth');tone(112,45,1.45,.12,'triangle');return}
  if(type==='haunt'||type==='vanish'){tone(165,659,.9,.08);tone(330,322,1.6,.08);return}
  if(type==='hex'||type==='surge'){tone(622,311,1,.06);tone(930,468,1.2,.05);return}
  if(['strike','slam','wound','break'].includes(type)){
    tone(138,32,.44,.32,'triangle');tone(type==='strike'?1560:420,95,.24,.065,'sawtooth')
    tone(790,710,.68,.04)
  }else if(type==='heal'||type==='evade'){tone(490,660,.9,.08);tone(990,990,1,.04)}
  else if(type==='wind'||type==='rage'){tone(62,145,.98,.065,'sawtooth');tone(78,156,1,.1)}
  else tone(330,40,.21,.045,'triangle')
}
function notify(msg){
  el('notice').textContent=msg
  clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el('notice').textContent='',2400)
}
function choose(i){
  if(selection!==i)tone(400,285,.14,.05)
  selection=i
  menu.forEach((b,j)=>b.classList.toggle('chosen',j===i))
}
menu.forEach((b,i)=>{
  b.onpointerenter=b.onfocus=()=>choose(i)
})
const button=(label,act,sub=false)=>'<button class="'+(sub?'sub':'action')+'" data-act="'+act+'">'+label+'</button>'
function show(title,body,back=home){
  stopLine()
  panel.classList.remove('sheetPanel','picker','scores','shrine','journal','headgate','epilogue','sky','lowtown','orchard','departure','duel')
  closing=back
  panel.innerHTML=(back?'<button class="close" aria-label="Close" data-act="close"><svg><use href="#close"/></svg></button>':'')+'<h2 id="heading">'+title+'</h2><div class="ornament"><i></i></div>'+body
  if(!panel.open)panel.showModal()
  panel.scrollTop=0
  if(el('room'))installKeypad()
  const focus=panel.querySelector('input, .action, textarea')||panel.querySelector('button')
  focus?.focus({preventScroll:true})
}
panel.oncancel=e=>{e.preventDefault();closing?.()}
let encounter=suggestedChapter(),withPath=true
function hostLobby(){
  show('Ally joined','<p>Two heroes stand at the gate. Your ally wears blue.</p>'+button('Choose your path','start'))
}
function departure(next){
  const id=suggestedChapter(),chapter=chapters[id]
  const current=journal.pages.some(n=>n>0)&&!completeStory()
  const story=current?'<small>'+chapter.faction+' · '+roster[id].arena+'</small><p>'+chapter.hook+'</p>':introduction()
  show(current?chapter.number+' · '+chapter.title:'The ferry steps',story+heroPicker()+
    '<button class="action" id="depart">'+(current?'Continue':'Begin')+' · '+chapter.title+'</button>'+
    '<button class="sub" id="browse">Choose chapter or duel</button>',next==='host'?hostLobby:home)
  panel.classList.add('journal','departure')
  wireHeroes()
  el('depart').onclick=()=>begin(next,0,id,true)
  el('browse').onclick=()=>pickBoss(next)
}
function pickBoss(next){
  const cards=roster.map((boss,i)=>'<button class="boss" data-id="'+i+'"><canvas width="320" height="320" aria-hidden="true"></canvas><i>'+chapters[i].number+(hero.crowns.includes(i)?' ◆':'')+'</i><strong>'+boss.name+'</strong><span>'+boss.title+'</span></button>').join('')
  const routes='<div class="modes routes"><button>Walk the path</button><button>Boss only</button></div><small id="routeHint"></small>'
  show('The Flood Roads',heroPicker()+routes+'<div id="roster">'+cards+'</div><p id="tip" aria-live="polite"></p><small class="padHint">Up to change route · Cross to fight · Circle to return</small>',game?checkSummary:next==='host'?hostLobby:home)
  panel.classList.add('picker')
  wireHeroes()
  const routesList=panel.querySelectorAll('.routes button')
  let selectedPath=withPath
  function setRoute(path){
    selectedPath=path
    routesList.forEach((b,i)=>b.setAttribute('aria-pressed',path===(i===0)))
    el('routeHint').textContent=path?'Find Linn and the other survivors. Each road leads to a witness and a shrine.':'Choose one temporary talent. No campaign bonuses or Echo strikes.'
    updateTip()
  }
  routesList.forEach((b,i)=>b.onclick=()=>{setRoute(i===0);panel.querySelector('.picked').focus()})
  const choices=[...panel.querySelectorAll('.boss')]
  let highlighted=game?encounter:suggestedChapter()
  function updateTip(){
    const chapter=chapters[highlighted]
    el('tip').innerHTML=selectedPath?'<strong>'+chapter.number+' · '+chapter.title+' · '+chapter.faction+'</strong> '+chapter.hook+'<small>'+ (journal.pages[highlighted]===3?'Relic recovered · ':'')+relicCount()+' / '+chapters.length+' relics · '+roster[highlighted].name+' grants '+blessings[highlighted]+'</small>':roster[highlighted].tip
  }
  setRoute(withPath)
  choices.forEach((node,i)=>{
    portraitFor(node.querySelector('canvas'),i)
    node.onpointerenter=node.onfocus=()=>{
      highlighted=i;updateTip()
      choices.forEach(b=>b.classList.toggle('picked',node===b))
    }
    node.onclick=()=>{audioOn();begin(next,0,i,selectedPath)}
  })
  choices[highlighted].focus()
}
function help(){
  const enemies=guards.map((guard,i)=>'<div>'+faceIcon(guardFace(i))+'<div><h3>'+guard.name+'</h3>'+
    '<small>'+guard.hp+' HP solo · '+guard.damage+' base damage · '+guard.wind+'s windup</small>'+
    advice[i]+'</div></div>').join('')
  const guide='<details class="guide"><summary>Field guide · '+guards.length+' enemies</summary>'+enemies+'</details>'
  show('How to Play','<button class="action" data-act="dialogue" id="dialogue">Dialogue · '+(voicesOn?'On':'Off')+'</button>'+guide+'<p>Boss only gives you one temporary talent for the duel and its retries. The first road gives you more warning and guards deal less damage. On the path, defeat the guards and follow the arrow to each lit shrine. Nyx reverses the second road. Shrines refill supplies and save your place for retries in this run. A roll over either red edge kills you. Walking is safe.</p><p>Clear the road, then stand still in the pool with golden pears. The reflection reveals a memory and a permanent bonus for both heroes. Walk past to skip it.</p><p>Talents, memories and path boss blessings stay with you. Roll just before impact to charge a bonus Echo hit. Win all nine path duels to decide the fate of Lowtown at the Headgate in Chronicle. Pick a hero on the boss screen or under Character. Each hero has a story that opens after 1, 3 and 6 different path bosses.</p><table><thead><tr><th>Action</th><th>Keyboard</th><th>DualSense</th></tr></thead><tbody><tr><td>Move</td><td>A D / ← →</td><td>Stick / D-pad</td></tr><tr><td>Strike</td><td>J</td><td>R1</td></tr><tr><td>Heavy</td><td>K</td><td>R2</td></tr><tr><td>Roll</td><td>Space</td><td>Circle</td></tr><tr><td>Heal</td><td>F</td><td>Square</td></tr><tr><td>Menu</td><td>Esc</td><td>Options</td></tr></tbody></table><p>Connect a PS5 controller and press a button. Use Cross to select and Circle to go back.</p><p>You face the nearest enemy automatically. Roll as the gold line fills, then strike during recovery. Without movement input, you roll backwards.</p><p>In co-op the host chooses the route. Each hero picks their own skills. Stand beside a fallen ally for 1.5 seconds to revive them. Revives recharge in 6 seconds. An ally lost over an edge returns at the next shrine or retry.</p>'+button('Back','close'),game?pauseMenu:home)
}
function home(){
  curtain=0;stopLine();disconnect();game=null;mode='';paused=ended=false;resetInput()
  panel.close();el('pauseBtn').hidden=el('touch').hidden=true
  el('home').hidden=el('hints').hidden=el('art').hidden=false
  score.stop()
  document.activeElement.blur()
}
async function copyCode(){
  const field=el('roomCode'),value=field.value||field.textContent
  try{
    await navigator.clipboard.writeText(value)
    if(field.isConnected)panel.querySelector('[data-act=copy]').textContent='Copied'
  }catch{
    if(field.select)field.select()
    else window.getSelection().selectAllChildren(field)
    statusText('Selected. Use your browser’s Copy command.')
  }
}
const commands={
  character,dialogue,chronicle,finale,close:()=>closing?.(),host:()=>room(true),join:joinDialog,help,scoreboard,solo:()=>departure('solo'),
  manualHost:()=>manual(true),manualJoin,answer:()=>manual(false),finish:finishManual,copy:copyCode,
  start:()=>departure('host'),resume,home,retry:()=>begin(mode,0,encounter,game.path,game.result==='loss'),
  next:()=>begin(mode,0,nextChapter()),pick:()=>pickBoss(mode)
}
document.addEventListener('click',e=>{
  const action=e.target.closest('[data-act]')?.dataset.act
  if(!action)return
  audioOn();tone(294,220,.56,.09);tone(440,441,.8,.03)
  commands[action]()
})
el('sound').onclick=()=>{
  muted=!muted;if(muted)stopLine();audioOn();tone(440,440,.46,.07)
  el('sound').querySelector('use').setAttribute('href',muted?'#mute':'#audio')
  el('sound').setAttribute('aria-label',muted?'Enable audio':'Mute audio')
}
el('full').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }catch{notify('Fullscreen is unavailable in this browser.')}
}
el('pauseBtn').onclick=()=>{if(game&&!ended)pauseMenu()}
function skillDetails(id){
  const skill=skills[id]
  return '<strong>'+skill.name+'</strong><span>'+skill.gain+'</span><em>'+skill.cost+'</em>'
}
function pauseMenu(){
  resetInput();paused=mode==='solo'
  const echoHint=game.path?'<small>Time a roll just before impact to charge an Echo. Rolling over a red edge is fatal.</small>':''
  const knight=game.players[mode==='guest'?1:0]
  const active=faceIcon(heroFace(knight.hero,mode==='guest'))+stats(knight)+'<p>'+talents(knight).map(id=>skills[id].name).join(' · ')+'</p><small>'+knight.finds.map(i=>vaults[i][1]).join(' · ')+'</small>'
  show(paused?'Paused':'Game menu',(paused?'':'<p>The fight continues while this menu is open.</p>')+echoHint+active+button('Resume','resume')+button('How to play','help',true)+button('Leave battle','home',true),resume)
}
function resume(){panel.close();paused=false;document.activeElement.blur()}
function connectionLost(){
  home();show('Ally disconnected','<p>The peer connection closed. Create a new room to reunite.</p>'+button('Main menu','home'))
}
const keys={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyJ:'hit',KeyK:'heavy',KeyF:'heal',Space:'roll'}
const held=new Set()
let touchX=0,summaryUnlock=0
const blockedKeys=new Set()
let action='',expires=0,remote,remoteTime=0,sendTime=0,serial=0,round=0
function resetInput(){held.clear();padMove=touchX=0;action='';sendControls()}
function movement(){return padMove||touchX||Number(held.has('right'))-Number(held.has('left'))}
function sendControls(){
  if(mode!=='guest'||!session?.send||!game)return
  session.send({type:'input',round,move:movement(),action})
  action='';sendTime=performance.now()
}
function down(k){
  if(!game||panel.open||ended)return
  if(['left','right'].includes(k))held.add(k)
  else{action=k;expires=performance.now()+160}
  sendControls()
}
function up(k){held.delete(k);sendControls()}
addEventListener('keydown',e=>{
  if(ended&&['Enter','NumpadEnter','Space'].includes(e.code)&&(e.repeat||performance.now()<summaryUnlock)){
    blockedKeys.add(e.code);e.preventDefault();return
  }
  if(panel.open&&(el('roster')||panel.matches('.scores,.shrine,.journal,.sheetPanel'))&&e.code.startsWith('Arrow')){
    e.preventDefault();stepFocus(e.code==='ArrowLeft'?-1:e.code==='ArrowRight'?1:0,e.code==='ArrowUp'?-1:e.code==='ArrowDown'?1:0);return
  }
  if(panel.open||e.altKey||e.ctrlKey||e.metaKey)return
  if(!game){
    if(['ArrowDown','ArrowUp','KeyW','KeyS'].includes(e.code)){
      const step=['ArrowUp','KeyW'].includes(e.code)?-1:1
      e.preventDefault();choose((selection+step+menu.length)%menu.length);menu[selection].focus()
    }else if(e.code==='Enter'&&!e.repeat&&!document.activeElement.closest('#tools')){
      e.preventDefault();menu[selection].click()
    }
  }else if(e.code==='Escape'&&!ended){e.preventDefault();pauseMenu()}
  else if(keys[e.code]){e.preventDefault();if(!e.repeat)down(keys[e.code])}
})
addEventListener('keyup',e=>{if(blockedKeys.delete(e.code))e.preventDefault();if(keys[e.code])up(keys[e.code])})
addEventListener('blur',resetInput)
addEventListener('contextmenu',e=>{if(game&&!panel.open)e.preventDefault()})
addEventListener('pointerdown',e=>{
  const b=e.target.closest('[data-key]')
  if(e.target.closest('#stick'))return
  if(b){e.preventDefault();b.setPointerCapture(e.pointerId);down(b.dataset.key)}
  else if(e.pointerType==='mouse'&&!e.target.closest('button,dialog')&&e.button!==1)down(e.button===2?'heavy':'hit')
})
el('touch').addEventListener('lostpointercapture',e=>up(e.target.dataset.key))
const stick=el('stick')
function steer(e){
  if(!stick.hasPointerCapture(e.pointerId))return
  const box=stick.getBoundingClientRect()
  const x=(e.clientX-box.left)/box.width-.5
  touchX=Math.abs(x)>.105?Math.sign(x):0
  stick.firstChild.style.transform='translate('+touchX*65+'%,0)'
  sendControls()
}
stick.onpointerdown=e=>{e.preventDefault();stick.setPointerCapture(e.pointerId);steer(e)}
stick.onpointermove=steer
stick.onlostpointercapture=()=>{touchX=0;stick.firstChild.style.transform='';sendControls()}
function begin(next,nextRound=0,id=0,path=withPath,restart=false){
  curtain=0;stopLine()
  withPath=path
  pendingSkill=null
  encounter=id
  score.start(id)
  mode=next
  summaryUnlock=0
  el('notice').textContent=''
  if(restart)restartAt(game)
  else{
    game=newBattle(mode==='solo'?1:2,id,path)
    game.choosing=!path
  }
  if(path){
    equip(game.players[mode==='guest'?1:0],profile())
    if(mode==='host'&&session.build)equip(game.players[1],session.build)
  }else{
    game.players[mode==='guest'?1:0].hero=champion
    if(mode==='host'&&session.build)game.players[1].hero=session.build.hero
  }
  if(game.road)game.solved=game.players.every(p=>p.finds.includes(game.trial))
  if(mode==='guest')round=nextRound
  if(mode==='host'){round++;session.send({type:'start',round,id,path,restart})}
  remote={move:0,action:''};sendTime=serial=0
  resetInput();resetEffects();paused=ended=false
  panel.close();document.activeElement.blur()
  el('home').hidden=el('hints').hidden=el('art').hidden=true
  el('pauseBtn').hidden=el('touch').hidden=false
  if(game.choosing)syncShrine()
  tone(92,55,2,.21);tone(138,110,2.5,.09)
}
function receive(data){
  if(mode==='host'&&data.type==='skill'&&data.round===round&&game.choosing){
    takeSkill(game,1,data.id)
    if(game.path)session.build={hero:session.build.hero,known:talents(game.players[1]),finds:game.players[1].finds.slice(),crowns:game.players[1].crowns.slice()}
    syncShrine()
    return
  }
  if(mode==='host'&&data.type==='input'&&data.round===round&&!game.choosing){
    remoteTime=performance.now()
    remote.move=[-1,0,1].includes(data.move)?data.move:0
    if(['hit','heavy','roll','heal'].includes(data.action)){
      remote.action=data.action;remote.expiry=remoteTime+160
    }
  }
  if(mode==='guest'&&!ended&&data.type==='state'&&data.round===round&&data.seq>serial){
    const g=data.game
    if(!g||!Array.isArray(g.players)||g.players.length!==2||g.boss?.id!==encounter||!Array.isArray(g.boss.marks)||!Array.isArray(g.waves)||!Array.isArray(g.events)||g.events.length>10)return
    if(!Number.isFinite(g.time)||g.time<0||!['','win','loss'].includes(g.result))return
    if(g.path!==game.path||![0,1,2].includes(g.road)||!Array.isArray(g.enemies)||typeof g.choosing!=='boolean'||(g.choosing&&g.path&&!g.road)||(!g.path&&g.road))return
    const line=roads[encounter][g.road-1]||[]
    if(g.enemies.length!==line.length||g.enemies.some((b,i)=>b?.kind!==line[i][0]||
      (['hex','drop'].includes(b.a)&&(!Array.isArray(b.marks)||b.marks.length>2))))return
    if(g.players.some(p=>!validBuild(p)||!validHero(p.hero)||!Number.isFinite(p.x)))return
    if(g.road&&(g.trial!==encounter*2+g.road-1||!Array.isArray(g.traps)||g.end!==line.at(-1)[1]+1650))return
    const earned=g.road?g.road-1:g.path?2:g.choosing?0:1
    if(g.players.some(p=>!Array.isArray(p?.skills)||p.skills.length<earned||p.skills.length>earned+Number(g.choosing)||
      !p.skills.every((id,row)=>allowedTalent(g,id,row))||!Number.isInteger(p.hp)||p.hp<0||p.hp>100||
      !Number.isInteger(p.flasks)||p.flasks<0||p.flasks>4))return
    serial=data.seq;round=data.round;game=g
    milestones(g,1)
    checkResult()
  }
}
// The host freezes the simulation until both choices have arrived.
let pendingSkill=null
function syncShrine(){
  if(!game.choosing){
    if(panel.open&&panel.classList.contains('shrine')){
      pendingSkill=null
      stopLine();resume()
      resetInput()
      remote={move:0,action:''}
      resetEffects()
    }
    return
  }
  const player=game.players[mode==='guest'?1:0]
  if(player.skills.length===(game.road||1))pendingSkill=null
  if(panel.open&&panel.classList.contains('shrine'))return
  resetInput()
  const first=game.road===1
  if(game.path)remember(encounter,game.road)
  const choices=skills.map((_,id)=>id).filter(id=>allowedTalent(game,id,game.road-1)).map(id=>
    '<button class="skill" data-skill="'+id+'">'+skillDetails(id)+(player.known.includes(id)?'<small>Learned · keep existing bonuses</small>':'')+'</button>').join('')
  const learned=player.known.filter(id=>allowedTalent(game,id,game.road-1)).length
  const hint=learned===3?'All three talents are active. Choose any to continue.':first?'Learn a permanent attack talent.':'Learn a permanent survival talent.'
  const memory=game.path&&game.solved?vaults[game.trial]:null
  const find=memory?'<details class="memory"><summary>'+memory[1]+' · '+memory[2]+'</summary><p>'+memory[3]+'</p></details>':''
  const intro=game.path?'<h3>'+chapters[encounter].faction+' · '+roster[encounter].arena+'</h3>'+testimony(encounter,game.road-1)+find+'<p>'+hint+' Health and supplies refill. Retry from here if you fall.</p>':
    '<p>Choose one talent for this duel and its retries. Your path build stays unchanged.</p>'
  show(!game.path?'Duel with '+roster[encounter].name:first?'Shrine of Blades':'Shrine of Ash',intro+
    '<div id="skills">'+choices+'</div>'+button('Leave run','home',true),null)
  panel.classList.add('shrine')
  if(!game.path)panel.classList.add('duel')
  const buttons=panel.querySelectorAll('[data-skill]')
  buttons.forEach(b=>b.onclick=()=>{
    const id=Number(b.dataset.skill)
    if(mode==='guest'){
      pendingSkill=id
      session.send({type:'skill',round,id})
    }else{takeSkill(game,0,id);if(game.path)retain(game.players[0])}
    if(game.choosing){
      el('skills').innerHTML='<p>'+skills[id].name+' chosen. Waiting for your ally…</p>'
      document.activeElement.blur()
    }
    syncShrine()
  })
  const focus=!game.path?buttons[4]:[...buttons].find(b=>!player.known.includes(+b.dataset.skill))||buttons[0]
  focus.focus({preventScroll:true})
  tone(330,660,1.2,.08)
}
let newPage='',personalBest=false,curtain=0,hintIndex=0
function checkResult(){
  syncShrine()
  if(ended||!game.result)return
  ended=true
  personalBest=recordFight(game)
  score.stop()
  const win=game.result==='win'
  newPage=''
  if(win&&game.path){remember(encounter,3);newPage=swear(game.players[mode==='guest'?1:0].hero,encounter);soundEffect('resonance')}
  tone(win?196:124,win?392:31,2,.18)
  panel.close()
  curtain=performance.now()+(win?1350:680)
}
function nextChapter(){
  return game.path&&!completeStory()?suggestedChapter():encounter+1
}
function checkSummary(){
  const win=game.result==='win',next=roster[nextChapter()]
  const chapter=chapters[encounter]
  const relic=win&&game.path?'<h3>'+chapter.relic+' · '+relicCount()+' / '+chapters.length+'</h3><p class="blessing">Permanent blessing · '+blessings[encounter]+'</p><p>'+chapter.reveal+'</p>'+
    (newPage?'<h3>'+heroes[game.players[mode==='guest'?1:0].hero].name+' · '+oaths[game.players[mode==='guest'?1:0].hero].title+'</h3><p>'+newPage+'</p>':'')+
    (completeStory()?button('Enter the Headgate','finale'):'<small>'+chapters[nextChapter()].hook+'</small>'):''
  const checkpoint=game.road===2?'Blades':'Ash'
  const fallen=game.players[mode==='guest'?1:0].a==='fall'
  const retry=win?'Fight again':!game.path?'Retry':game.road===1?'Restart at trailhead':'Retry from '+checkpoint+' shrine'
  const summary=!win&&fallen?'Your roll carried you over the edge.':game.road?'You fell on the path to '+roster[encounter].name+'.':roster[encounter].name+(win?' yields.':' endures.')
  const actions=mode==='guest'?'<p>Waiting for the host to choose a fight…</p>':
    (win&&next?button(game.path?'Continue · '+chapters[nextChapter()].title:'Face '+next.name,'next'):'')+button(retry,'retry',!!(win&&next))+button('Choose boss','pick',true)
  const time=(game.path?'Path · ':'Boss only · ')+fightTime(game.time)+(personalBest?' · <strong class="best">New best!</strong>':'')
  const tips=[game.road?'Watch the gold line. Roll just before it fills.':roster[encounter].tip,
    'Roll through, then punish.', 'Keep enough stamina for a roll.', 'Drink during recovery. A hit interrupts healing.']
  const tip=win||fallen?'':'<p class="blessing">'+tips[hintIndex++%tips.length]+'</p>'
  show(win&&game.path?chapter.title:win?'Victory':'You fell','<p>'+summary+'<br>'+time+'</p>'+tip+relic+actions+
    button('Scoreboard','scoreboard',true)+button('Main menu','home',true),null)
  if(!win){
    // Only arm Retry after the result has actually been on screen for half a second.
    summaryUnlock=performance.now()+500
    const controls=[...panel.querySelectorAll('button')]
    for(const control of controls)control.disabled=true
    setTimeout(()=>{
      if(!controls[0]?.isConnected)return
      for(const control of controls)control.disabled=false
      controls[0].focus({preventScroll:true})
    },500)
  }
}
let last=performance.now(),acc=0
function advance(now){
  const dt=Math.min(.12,(now-last)/1000)
  last=now
  if(!game||paused||ended)return
  if(mode==='guest'){
    if(now-sendTime>180){
      if(pendingSkill!==null)session.send({type:'skill',round,id:pendingSkill})
      sendControls()
    }
    return
  }
  if(now>expires)action=''
  if(now-remoteTime>600)remote.move=0
  if(now>remote.expiry)remote.action=''
  acc+=dt
  while(acc>=1/60){
    tick(game,[{move:movement(),action},remote],1/60)
    if(game.players[0].t===0)action=''
    if(game.players[1]?.t===0)remote.action=''
    acc-=1/60
  }
  milestones(game,0)
  if(mode==='host'&&game.path&&(game.result||game.players[1].finds.length!==session.build?.finds.length)){
    const ally=game.players[1]
    session.build={hero:session.build.hero,known:talents(ally),finds:ally.finds.slice(),crowns:ally.crowns.slice()}
  }
  if(mode==='host'&&(now-sendTime>=32||game.result)){
    session.send({type:'state',game,round,seq:++serial});sendTime=now
  }
  checkResult()
}
function frame(){
  const now=performance.now()
  pollPad(now)
  advance(now)
  if(curtain&&now>=curtain){curtain=0;checkSummary()}
  score.update(ac, game, musicEnabled && !muted && !paused)
  paint(game,mode==='guest'?1:0,now/1000)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
setInterval(()=>{if(document.hidden&&mode==='host')advance(performance.now())},50)
// A physical key or pointer can unlock sound after a controller-only start.
addEventListener('pointerdown',audioOn,{passive:true})
addEventListener('keydown',audioOn)
addEventListener('pagehide',()=>{score.stop();disconnect()})
