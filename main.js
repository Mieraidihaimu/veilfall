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
  panel.classList.remove('picker','scores','shrine')
  closing=back
  panel.innerHTML=(back?'<button class="close" aria-label="Close" data-act="close"><svg><use href="#close"/></svg></button>':'')+'<h2 id="heading">'+title+'</h2><div class="ornament"><i></i></div>'+body
  if(!panel.open)panel.showModal()
  panel.scrollTop=0
  if(el('room'))installKeypad()
  const focus=panel.querySelector('input, .action, textarea')||panel.querySelector('button')
  focus?.focus({preventScroll:true})
}
panel.oncancel=e=>{e.preventDefault();closing?.()}
let encounter=0,withPath=true
function hostLobby(){
  show('Ally joined','<p>Two knights stand at the gate. You wear crimson. Your ally wears blue.</p>'+button('Choose boss','start'))
}
function pickBoss(next){
  const cards=roster.map((boss,i)=>'<button class="boss" data-id="'+i+'"><canvas width="380" height="430" aria-hidden="true"></canvas><strong>'+boss.name+'</strong><span>'+boss.title+'</span></button>').join('')
  const routes='<div class="modes routes"><button>Walk the path</button><button>Boss only</button></div><small id="routeHint"></small>'
  show('Choose your foe',routes+'<div id="roster">'+cards+'</div><p id="tip" aria-live="polite"></p><small class="padHint">Up to change route · Cross to fight · Circle to return</small>',game?checkSummary:next==='host'?hostLobby:home)
  panel.classList.add('picker')
  const routesList=panel.querySelectorAll('.routes button')
  let selectedPath=withPath
  function setRoute(path){
    selectedPath=path
    routesList.forEach((b,i)=>b.setAttribute('aria-pressed',path===(i===0)))
    el('routeHint').textContent=path?'Defeat three guards and choose two skills before the boss fight.':'Face the boss directly without shrine skills.'
  }
  routesList.forEach((b,i)=>b.onclick=()=>{setRoute(i===0);panel.querySelector('.picked').focus()})
  setRoute(withPath)
  const choices=[...panel.querySelectorAll('.boss')]
  choices.forEach((node,i)=>{
    portraitFor(node.querySelector('canvas'),i)
    node.onpointerenter=node.onfocus=()=>{
      el('tip').textContent=roster[i].tip
      choices.forEach(b=>b.classList.toggle('picked',node===b))
    }
    node.onclick=()=>{audioOn();begin(next,0,i,selectedPath)}
  })
  choices[encounter].focus()
}
function help(){
  show('How to Play','<p>Walk the path or face a boss directly. On the path, defeat the guards and walk right to each lit shrine. Choose one skill at each shrine and refill your health, stamina and flasks. Skills last for this run.</p><table><thead><tr><th>Action</th><th>Keyboard</th><th>DualSense</th></tr></thead><tbody><tr><td>Move</td><td>A / D</td><td>Stick / D-pad</td></tr><tr><td>Strike</td><td>J</td><td>R1</td></tr><tr><td>Heavy</td><td>K</td><td>R2</td></tr><tr><td>Roll</td><td>Space</td><td>Circle</td></tr><tr><td>Heal</td><td>F</td><td>Square</td></tr><tr><td>Menu</td><td>Esc</td><td>Options</td></tr></tbody></table><p>Connect a PS5 controller and press a button. Use Cross to select and Circle to go back.</p><p>You face the nearest enemy automatically. Roll as the gold line fills, then strike during recovery.</p><p>In co-op the host chooses the route. Each knight picks their own skills. Stand beside a fallen ally for 1.5 seconds to revive them. Revives recharge in 6 seconds.</p>'+button('Back','close'),game?pauseMenu:home)
}
function home(){
  disconnect();game=null;mode='';paused=ended=false;resetInput()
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
  close:()=>closing?.(),host:()=>room(true),join:joinDialog,help,scoreboard,solo:()=>pickBoss('solo'),
  manualHost:()=>manual(true),manualJoin,answer:()=>manual(false),finish:finishManual,copy:copyCode,
  start:()=>pickBoss('host'),resume,home,retry:()=>begin(mode,0,encounter),
  next:()=>begin(mode,0,encounter+1),pick:()=>pickBoss(mode)
}
document.addEventListener('click',e=>{
  const action=e.target.closest('[data-act]')?.dataset.act
  if(!action)return
  audioOn();tone(294,220,.56,.09);tone(440,441,.8,.03)
  commands[action]()
})
el('sound').onclick=()=>{
  muted=!muted;audioOn();tone(440,440,.46,.07)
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
  const active=game.players[mode==='guest'?1:0].skills.map(id=>'<p class="skill">'+skillDetails(id)+'</p>').join('')
  show(paused?'Paused':'Game menu',(paused?'':'<p>The fight continues while this menu is open.</p>')+active+button('Resume','resume')+button('How to play','help',true)+button('Leave battle','home',true),resume)
}
function resume(){panel.close();paused=false;document.activeElement.blur()}
function connectionLost(){
  home();show('Ally disconnected','<p>The peer connection closed. Create a new room to reunite.</p>'+button('Main menu','home'))
}
const keys={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyJ:'hit',KeyK:'heavy',KeyF:'heal',Space:'roll'}
const held=new Set()
let action='',expires=0,remote,remoteTime=0,sendTime=0,serial=0,round=0
function resetInput(){held.clear();padMove=0;action='';sendControls()}
function movement(){return padMove||Number(held.has('right'))-Number(held.has('left'))}
function sendControls(){
  if(mode!=='guest'||!session?.send||!game)return
  session.send({type:'input',round,move:movement(),action})
  action='';sendTime=performance.now()
}
function down(k){
  if(!game||panel.open||ended)return
  if(k==='left'||k==='right')held.add(k)
  else{action=k;expires=performance.now()+160}
  sendControls()
}
function up(k){held.delete(k);sendControls()}
addEventListener('keydown',e=>{
  if(panel.open&&(el('roster')||panel.matches('.scores,.shrine'))&&e.code.startsWith('Arrow')){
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
addEventListener('keyup',e=>{if(keys[e.code])up(keys[e.code])})
addEventListener('blur',resetInput)
addEventListener('contextmenu',e=>{if(game&&!panel.open)e.preventDefault()})
addEventListener('pointerdown',e=>{
  const b=e.target.closest('[data-key]')
  if(b){e.preventDefault();b.setPointerCapture(e.pointerId);down(b.dataset.key)}
  else if(e.pointerType==='mouse'&&!e.target.closest('button,dialog')&&e.button!==1)down(e.button===2?'heavy':'hit')
})
el('touch').addEventListener('lostpointercapture',e=>up(e.target.dataset.key))
function begin(next,nextRound=0,id=0,path=withPath){
  withPath=path
  pendingSkill=null
  encounter=id
  score.start(id)
  mode=next;game=newBattle(mode==='solo'?1:2,id,path)
  if(mode==='guest')round=nextRound
  if(mode==='host'){round++;session.send({type:'start',round,id,path})}
  remote={move:0,action:''};sendTime=serial=0
  resetInput();resetEffects();paused=ended=false
  panel.close();document.activeElement.blur()
  el('home').hidden=el('hints').hidden=el('art').hidden=true
  el('pauseBtn').hidden=el('touch').hidden=false
  tone(92,55,2,.21);tone(138,110,2.5,.09)
}
function receive(data){
  if(mode==='host'&&data.type==='skill'&&data.round===round&&game.choosing){
    takeSkill(game,1,data.id)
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
    if(g.path!==game.path||![0,1,2].includes(g.road)||!Array.isArray(g.enemies)||g.enemies.length!==g.road||
      g.enemies.some(b=>![0,1].includes(b?.kind))||typeof g.choosing!=='boolean'||(g.choosing&&!g.road))return
    const earned=g.road?g.road-1:g.path?2:0
    if(g.players.some(p=>!Array.isArray(p?.skills)||p.skills.length<earned||p.skills.length>earned+Number(g.choosing)||
      !p.skills.every(validSkill)||!Number.isInteger(p.hp)||p.hp<0||p.hp>100||
      !Number.isInteger(p.flasks)||p.flasks<0||p.flasks>3))return
    serial=data.seq;round=data.round;game=g
    checkResult()
  }
}
// The host freezes the simulation until both choices have arrived.
let pendingSkill=null
function syncShrine(){
  if(!game.choosing){
    if(panel.open&&panel.classList.contains('shrine')){
      pendingSkill=null
      resume()
      resetInput()
      remote={move:0,action:''}
      resetEffects()
    }
    return
  }
  const player=game.players[mode==='guest'?1:0]
  if(player.skills.length===game.road)pendingSkill=null
  if(panel.open&&panel.classList.contains('shrine'))return
  resetInput()
  const first=game.road===1
  const choices=skills.map((_,id)=>id).filter(id=>validSkill(id,game.road-1)).map(id=>
    '<button class="skill" data-skill="'+id+'">'+skillDetails(id)+'</button>').join('')
  const hint=first?'Choose an attack skill for this run.':'Keep '+skills[player.skills[0]].name+' and add a survival skill for '+roster[encounter].name+'.'
  show(first?'Shrine of Blades':'Shrine of Ash', '<p>'+hint+' Your supplies and health will refill.</p>'+
    '<div id="skills">'+choices+'</div>'+button('Leave run','home',true),null)
  panel.classList.add('shrine')
  const buttons=panel.querySelectorAll('[data-skill]')
  buttons.forEach(b=>b.onclick=()=>{
    const id=Number(b.dataset.skill)
    if(mode==='guest'){
      pendingSkill=id
      session.send({type:'skill',round,id})
    }else takeSkill(game,0,id)
    if(game.choosing){
      el('skills').innerHTML='<p>'+skills[id].name+' chosen. Waiting for your ally…</p>'
      document.activeElement.blur()
    }
    syncShrine()
  })
  buttons[0].focus()
  tone(330,660,1.2,.08)
}
let personalBest=false
function checkResult(){
  syncShrine()
  if(ended||!game.result)return
  ended=true
  personalBest=recordFight(game)
  score.stop()
  const win=game.result==='win'
  tone(win?196:124,win?392:31,2,.18)
  checkSummary()
}
function checkSummary(){
  const win=game.result==='win',next=roster[encounter+1]
  const summary=game.road?'You fell on the path to '+roster[encounter].name+'.':roster[encounter].name+(win?' has fallen.':' endures.')
  const actions=mode==='guest'?'<p>Waiting for the host to choose a fight…</p>':
    (win&&next?button('Face '+next.name,'next'):'')+button(win?'Fight again':'Retry','retry',!!(win&&next))+button('Choose boss','pick',true)
  const time=(game.path?'Path · ':'Boss only · ')+fightTime(game.time)+(personalBest?' · <strong class="best">New best!</strong>':'')
  show(win?'Veil broken':'You fell','<p>'+summary+'<br>'+time+'</p>'+actions+
    button('Scoreboard','scoreboard',true)+button('Main menu','home',true),null)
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
  if(mode==='host'&&(now-sendTime>=32||game.result)){
    session.send({type:'state',game,round,seq:++serial});sendTime=now
  }
  checkResult()
}
function frame(){
  const now=performance.now()
  pollPad(now)
  advance(now)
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
