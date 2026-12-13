import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const {newBattle,tick,roster,attacks}=vm.runInNewContext(readFileSync('dist/battle.js','utf8')+'\n;({newBattle,tick,roster,attacks})')
const idle={move:0,action:''}
function steps(g,n,action=''){
  for(let i=0;i<n;i++)tick(g,[i?idle:{move:0,action},idle],1/60)
}
let g=newBattle(1)
steps(g,1800)
assert.equal(g.result,'loss')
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
}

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
