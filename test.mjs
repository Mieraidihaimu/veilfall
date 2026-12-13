import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const saves=new Map()
const localStorage={getItem:key=>saves.get(key)??null,setItem:(key,value)=>saves.set(key,value)}
const {newBattle,tick,roster,attacks,validBoss,takeSkill,hurt}=vm.runInNewContext(readFileSync('dist/battle.js','utf8')+'\n;({newBattle,tick,roster,attacks,validBoss,takeSkill,hurt})')
const loadScores=()=>vm.runInNewContext(readFileSync('dist/scoreboard.js','utf8')+
  '\n;({recordFight,bossRecord,recordKey,fightTime})',{roster,validBoss,localStorage})
const {recordFight,bossRecord,recordKey,fightTime}=loadScores()
const idle={move:0,action:''}
function steps(g,n,action=''){
  for(let i=0;i<n;i++)tick(g,[i?idle:{move:0,action},idle],1/60)
}
let g=newBattle(1)
steps(g,1800)
assert.equal(g.result,'loss')
assert.equal(recordFight(g),false)
assert.equal(bossRecord(0,false).losses,1)
assert.equal(bossRecord(0,false).top.length,0)
g=newBattle(1)
g.boss.x=488
steps(g,20,'hit')
assert.equal(g.boss.hp,861)
assert.equal(g.players[0].st,82)
g.players[0].hp=40
steps(g,15)
steps(g,50,'heal')
assert.equal(g.players[0].hp,88)
assert.equal(g.players[0].flasks,2)
g=newBattle(2)
const [p,ally]=g.players
ally.hp=0
ally.x=p.x+30
steps(g,95)
assert.equal(ally.hp,45)
g.time=3
Object.assign(g.boss,{x:p.x+100,a:'reap',wind:.89,t:.84})
steps(g,6,'roll')
assert.equal(p.hp,100)
assert.equal(ally.hp,18)
for(let id=0;id<roster.length;id++){
g=newBattle(1,id)
let secondPhase=false
// Approach, dodge into committed attacks, retaliate during recovery.
for(let i=0;!g.result&&i<60*180;i++){
  const p=g.players[0],b=g.boss
  const dist=Math.abs(b.x-p.x)
  const warning=attacks[b.a]&&b.wind>b.t
  let move=dist>112?Math.sign(b.x-p.x):0,action=''
  if(!p.a){
    if(warning&&b.wind-b.t<.18){move=Math.sign(b.x-p.x);action='roll'}
    else if(!warning&&dist<168&&p.st>=57)action='heavy'
    else if(id===3&&!warning&&dist<150&&p.st>=41&&b.a!=='blink'&&b.a!=='cleave')action='hit'
  }
  tick(g,[{move,action}],1/60)
  if(g.boss.phase===2)secondPhase=true
}
assert.ok(secondPhase)
console.log(roster[id].name,g.result,g.time.toFixed(1)+'s',g.boss.hp,'HP remaining')
assert.equal(g.result,'win')
assert.equal(recordFight(g),true)
assert.equal(bossRecord(id,false).wins,1)
}

// Co-op ranks the whole team, independently of solo results.
const team=newBattle(2)
team.players[1].hp=36
team.players[0].flasks=1
assert.equal(recordFight(team),false)
team.result='win'
for(const [time,best] of [[63,true],[101,false],[55,true],[90,false],[72,false],[58,false],[55,false]]){
  team.time=time
  assert.equal(recordFight(team),best)
}
const saved=loadScores().bossRecord(0,true)
assert.equal(saved.wins,7)
assert.equal(saved.losses,0)
assert.deepEqual(Array.from(saved.top,r=>r.time),[55,55,58,63,72])
assert.equal(saved.top[0].hp,136)
assert.equal(saved.top[0].flasks,4)
assert.equal(bossRecord(0,false).wins,1)
assert.equal(fightTime(59.999),'1:00.00')
assert.equal(fightTime(62.035),'1:02.04')
saves.set(recordKey(1,true),'invalid')
assert.equal(bossRecord(1,true).wins,0)
localStorage.setItem=()=>{throw Error('Storage unavailable')}
team.time=51
assert.equal(recordFight(team),true)
assert.equal(bossRecord(0,true).wins,8)
assert.equal(bossRecord(0,true).top[0].time,51)
console.log('Verified scoreboard ranking, persistence, separate modes and session fallback.')

// Special attacks in a two-player fight.
for(let id=1;id<roster.length;id++){
  const battle=newBattle(2,id),b=battle.boss
  battle.time=4;b.cool=0;b.phase=2
  const [a,c]=battle.players
  steps(battle,1)
  assert.equal(b.a,roster[id].pattern[0])
  if(id===1){
    assert.equal(b.marks.length,5)
    steps(battle,55)
    assert.deepEqual([a.hp,c.hp],[68,68])
  }else if(id===2){
    steps(battle,62)
    assert.equal(battle.waves.length,4)
    steps(battle,160)
    assert.ok(a.hp<100&&c.hp<100)
  }else{
    assert.ok(b.x<c.x)
    steps(battle,59)
    assert.equal(b.a,'echo')
  }
}
// Exercise the actual controller polling path using standard-layout button samples.
const buttons=Array.from({length:17},()=>({pressed:false,value:0}))
const pad={buttons,axes:[0,0],connected:true,index:0,mapping:'standard'}
const actions=[]
let chosen=0,pauses=0,connected=true
const ctx=vm.createContext({
  game:null,ended:false,mode:'solo',panel:{open:false},selection:0,
  document:{body:{classList:{add(){},remove(){}}},hasFocus:()=>true},
  navigator:{getGamepads:()=>connected?[null,pad]:[]},
  notify(){},down:k=>actions.push(k),pauseMenu:()=>pauses++,sendControls(){},
  menu:Array.from({length:4},(_,i)=>({focus(){ctx.selection=i},click(){chosen=i}}))
})
const {pollPad,move}=vm.runInContext(readFileSync('dist/controller.js','utf8')+'\n;({pollPad,move:()=>padMove})',ctx)
let time=0
const poll=()=>pollPad(time+=17)
function press(i){
  buttons[i].value=1;poll();poll()
  buttons[i].value=0;poll()
}
poll();press(13);press(13);press(0)
assert.equal(chosen,2)
ctx.game={}
pad.axes[0]=.2;poll();assert.equal(move(),0)
pad.axes[0]=-.8;poll();assert.equal(move(),-1)
pad.axes[0]=0;buttons[15].pressed=true;poll();assert.equal(move(),1)
for(const n of [5,7,1,2,9])press(n)
assert.deepEqual(actions,['hit','heavy','roll','heal'])
assert.equal(pauses,1)
connected=false;poll()
assert.equal(move(),0);assert.equal(pauses,2)
console.log('Verified co-op hazards, controller menu selection, movement, buttons, triggers and disconnect.')
for(let id=0;id<roster.length;id++){
  const battle=newBattle(2,id)
  steps(battle,60*50)
  assert.equal(battle.result,'loss','Idle teammates should not revive indefinitely')
}

// Play the whole path with ordinary controls, including the walk after each fight.
function clearRoad(g){
  for(let i=0;!g.choosing&&i<60*20;i++){
    const inputs=g.players.map(p=>({
      move:1,action:g.enemies.some(b=>b.hp&&Math.abs(b.x-p.x)<185)?'heavy':''
    }))
    tick(g,inputs,1/60)
  }
  assert.ok(g.choosing)
  assert.ok(g.enemies.every(b=>!b.hp))
  const time=g.time
  steps(g,300)
  assert.equal(g.time,time)
}
const pathRun=newBattle(2,1,true)
takeSkill(pathRun,0,1)
assert.equal(pathRun.players[0].skills.length,0)
clearRoad(pathRun)
takeSkill(pathRun,1,5) // Wrong shrine
assert.equal(pathRun.players[1].skills.length,0)
takeSkill(pathRun,1,2)
takeSkill(pathRun,1,1) // Duplicate input
assert.ok(pathRun.choosing)
pathRun.players[1].hp=0
takeSkill(pathRun,0,1)
assert.equal(pathRun.road,2)
assert.equal(pathRun.players[1].hp,100)
assert.equal(pathRun.players[1].flasks,2)
clearRoad(pathRun)
takeSkill(pathRun,0,4)
takeSkill(pathRun,1,3)
assert.equal(pathRun.road,0)
assert.equal(pathRun.bossStart,pathRun.time)
assert.equal(pathRun.boss.id,1)
assert.deepEqual(Array.from(pathRun.players,p=>Array.from(p.skills)),[[1,4],[2,3]])
steps(pathRun,50)
assert.equal(pathRun.boss.a,'')
assert.equal(pathRun.boss.x,1040)
pathRun.boss.hp=1
pathRun.boss.x=415
steps(pathRun,20,'hit')
assert.equal(pathRun.result,'win')
assert.ok(recordFight(pathRun))
assert.equal(bossRecord(1,true,true).wins,1)
assert.equal(bossRecord(1,true).wins,0)
const fallen=newBattle(1,2,true)
fallen.players[0].x=680
steps(fallen,60*40)
assert.equal(fallen.result,'loss')
recordFight(fallen)
assert.equal(bossRecord(2,false,true).losses,1)
assert.equal(bossRecord(2,false).losses,0)

function build(offense,defense){
  const g=newBattle(1,0,true)
  clearRoad(g)
  takeSkill(g,0,offense)
  clearRoad(g)
  takeSkill(g,0,defense)
  g.boss.x=480
  return g
}
g=build(0,3)
steps(g,26,'hit')
assert.equal(g.boss.hp,900-56)
steps(g,34,'heavy')
assert.equal(g.boss.hp,900-56-65)
g=build(1,4)
steps(g,33,'heavy')
assert.equal(g.boss.hp,900-120)
assert.equal(g.players[0].st,60)
hurt(g,g.players[0],32,1)
assert.equal(g.players[0].hp,76)
Object.assign(g.players[0],{regen:0,st:0})
steps(g,30)
assert.ok(Math.abs(g.players[0].st-12)<1e-6)
g=build(2,3)
assert.equal(g.players[0].flasks,2)
g.players[0].hp=50
steps(g,27,'hit')
assert.equal(g.players[0].hp,55)
steps(g,48,'heal')
assert.equal(g.players[0].hp,87)
g=build(0,3)
steps(g,1,'roll')
assert.equal(g.players[0].st,88)
g=build(0,5)
hurt(g,g.players[0],30,1)
assert.equal(g.players[0].hp,64)
g.players[0].st=0
steps(g,30)
assert.ok(Math.abs(g.players[0].st-23)<1e-6)
console.log('Verified path combat, shrine choices, all skill trade-offs, co-op and route records.')
