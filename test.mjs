import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const saves=new Map()
const localStorage={getItem:key=>saves.get(key)??null,setItem:(key,value)=>saves.set(key,value)}
const {newBattle,tick,roster,attacks,validBoss,takeSkill,hurt,guards,attributes,restartAt,bellX,trials,reversed,guardStats,nearbyBell,heroes}=vm.runInNewContext(readFileSync('dist/battle.js','utf8')+'\n;({newBattle,tick,roster,attacks,validBoss,takeSkill,hurt,guards,attributes,restartAt,bellX,trials,reversed,guardStats,nearbyBell,heroes})')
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
assert.equal(ally.hp,25)
// Second-act bosses are tuned for the six blessings earned before them.
for(let id=0;id<roster.length;id++)for(let champion=0;champion<(id>5?heroes.length:1);champion++){
g=newBattle(1,id)
g.players[0].hero=champion
if(id>5)g.players[0].crowns=[0,1,2,3,4,5]
let secondPhase=false
// Approach, dodge into committed attacks, retaliate during recovery.
for(let i=0;!g.result&&i<60*180;i++){
  const p=g.players[0],b=g.boss
  const dist=Math.abs(b.x-p.x)
  const warning=attacks[b.a]&&b.wind>b.t
  let move=dist>112?Math.sign(b.x-p.x):0,action=''
  const wave=id>5&&g.waves.find(w=>w.delay<=0&&(p.x-w.x)*w.dir>0&&(p.x-w.x)*w.dir<82)
  if(!p.a){
    if(wave){move=-wave.dir;action='roll'}
    else if(id>5&&b.a==='riposte'&&warning&&b.wind-b.t>=.18)move=0
    else if(id>5&&!warning&&p.hp<=62&&p.flasks&&!g.waves.length)action='heal'
    else if(b.a==='dawn'&&b.phase===2&&b.t-b.wind>.3&&b.t-b.wind<.35){
      move=Math.sign(b.x-p.x);action='roll'
    }else if(warning&&b.a!=='dawn'&&b.wind-b.t<.18){move=Math.sign(b.x-p.x);action='roll'}
    else if(id===5&&!warning&&p.hp<=55&&p.flasks)action='heal'
    else if(!warning&&dist<168&&p.st>=57&&!(b.a==='dawn'&&b.phase===2&&b.t-b.wind<.5))action='heavy'
    else if(id===3&&!warning&&dist<150&&p.st>=41&&b.a!=='blink'&&b.a!=='cleave')action='hit'
  }
  tick(g,[{move,action}],1/60)
  if(g.boss.phase===2)secondPhase=true
}
assert.ok(secondPhase)
console.log(roster[id].name,heroes[champion].tag,g.result,g.time.toFixed(1)+'s',g.boss.hp,'HP remaining',g.players[0].hp,'HP left')
assert.equal(g.result,'win')
recordFight(g)
assert.equal(bossRecord(id,false).wins,champion+1)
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
  if(id>6)c.x=b.x-200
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
  }else if(id===4){
    assert.equal(b.marks.length,6)
    steps(battle,53)
    assert.deepEqual([a.hp,c.hp],[71,71])
  }else if(id===6){
    steps(battle,68)
    assert.equal(battle.waves.length,4)
    assert.deepEqual(Array.from(battle.waves,w=>w.dir),[-1,1,-1,1])
    steps(battle,200)
    assert.equal(battle.waves.length,0)
  }else if(id===7||id===8){
    // Covered with their own fixtures below.
  }else if(id===5){
    a.x=b.x-120
    steps(battle,75)
    assert.deepEqual([a.hp,c.hp],[100,62])
    assert.equal(battle.waves.length,2)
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
  for(let j=0;j<5000&&!g.result&&!g.choosing;j++){
    const foes=g.enemies.filter(b=>b.hp)
    tick(g,g.players.map(p=>{
      const target=foes.slice().sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0]
      const d=target?target.x-p.x:reversed(g)?-Infinity:Infinity
      const wait=target&&guardStats(g,target.kind).wind-target.t
      const warning=target?.a&&target.a!=='hurt'&&wait>0
      let move=Math.sign(d),action=Math.abs(d)<180?'heavy':''
      if(p.hp<58&&p.flasks&&Math.abs(d)>550)action='heal'
      if(warning&&wait<.54&&wait>.18)action=''
      if(warning&&wait<=.18)action='roll'
      if(target?.kind===3&&Math.abs(d)<158&&target.hp<40)action='hit'
      if(p.hp<50&&p.flasks&&!warning)action='heal'
      return {move,action}
    }),1/60)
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

// The new paths are playable with normal inputs in both party sizes.
for(const count of [1,2])for(let id=0;id<roster.length;id++){
  const g=newBattle(count,id,true)
  for(const row of [0,1]){
    clearRoad(g)
    assert.ok(g.choosing,'Party '+count+', chapter '+id+', shrine '+row)
    g.players.forEach((_,i)=>takeSkill(g,i,1+row*3))
  }
  assert.equal(g.road,0)
  assert.equal(g.boss.id,id)
}

// Witches mark both living players once. Moving out avoids the eruption.
g=newBattle(2,1,true)
steps(g,1)
const witch=g.enemies[0]
assert.equal(witch.a,'hex')
assert.deepEqual(Array.from(witch.marks),[145,260])
g.players[0].x=500
steps(g,76)
assert.deepEqual(Array.from(g.players,p=>p.hp),[100,80])

// The ghost changes sides before committing, and a dragon breathes only forward.
g=newBattle(1,3,true)
g.players[0].x=470
steps(g,1)
assert.equal(g.enemies[0].a,'haunt')
assert.ok(g.enemies[0].x<470)
steps(g,57)
assert.equal(g.players[0].hp,83)
g=newBattle(2,2,true)
clearRoad(g)
takeSkill(g,0,1);takeSkill(g,1,2)
g.enemies[0].hp=0
g.players[0].x=900
steps(g,1)
assert.equal(g.enemies[1].a,'breath')
g.players[1].x=1300
steps(g,80)
assert.deepEqual(Array.from(g.players,p=>p.hp),[71,100])

// A perfect roll charges one hit. Ordinary rolls and boss-only fights stay unchanged.
g=newBattle(1,0,true)
const knight=g.players[0]
Object.assign(knight,{a:'roll',t:.25})
hurt(g,knight,20,1)
assert.equal(knight.echo,false)
knight.t=.1
hurt(g,knight,20,1)
assert.ok(knight.echo)
knight.a=''
knight.x=630
g.enemies[0].hp=150
steps(g,20,'hit')
assert.equal(g.enemies[0].hp,81)
assert.equal(knight.echo,false)
steps(g,10)
steps(g,20,'hit')
assert.equal(g.enemies[0].hp,42)
g=newBattle(1)
g.players[0].a='roll'
hurt(g,g.players[0],20,1)
assert.equal(g.players[0].echo,false)

const loadStory=()=>vm.runInNewContext(readFileSync('dist/story.js','utf8')+
  '\n;({remember,completeStory,suggestedChapter,saveJournal,journal})',
  {localStorage:{getItem:k=>saves.get(k)??null,setItem:(k,v)=>saves.set(k,v)}})
saves.set('veilfall.toll.v1','{"pages":[3,3,3,99]}')
let story=loadStory()
assert.equal(story.completeStory(),false)
story.remember(0,3)
story.remember(0,1)
story.remember(3,3)
story=loadStory()
assert.equal(story.suggestedChapter(),1)
story.remember(1,3)
story.remember(2,3)
assert.equal(story.completeStory(),false)
story.remember(4,3)
story.remember(5,3)
assert.ok(story.completeStory())
story.journal.ending=0
story.saveJournal()
assert.equal(loadStory().journal.ending,0)
console.log('Verified every approach, spell and breath targeting, Echo damage and campaign persistence.')

// Smoke-test rendering at shrine-to-boss transitions without a DOM dependency.
function fakeCanvas(){
  const canvas={}
  const context=new Proxy({canvas,getTransform:()=>({a:1,d:1,e:0,f:0}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{
    get:(target,key)=>target[key]??(()=>({addColorStop(){}}))
  })
  canvas.getContext=()=>context
  return canvas
}
const render=vm.createContext({
  document:{getElementById:fakeCanvas,createElement:fakeCanvas},getComputedStyle:()=>({display:'none'}),
  innerWidth:1280,innerHeight:720,devicePixelRatio:1,Image:class{naturalWidth=1672;naturalHeight=940},
  addEventListener(){},speak(){},soundEffect(){},padActive:false,localStorage,assert
})
for(const script of ['battle','story','relics','pixels','draw','creatures','champions']){
  vm.runInContext(readFileSync('dist/'+script+'.js','utf8'),render,{filename:script+'.js'})
}
vm.runInContext(`
  assert.equal(new Set(palette).size,64)
  assert.equal(grid.width,416)
  assert.equal(grid.height,234)
  assert.equal(zoom,3)
  assert.equal(display.imageSmoothingEnabled,false)
  for(const value of [...trials.map(t=>t[0]),...advice,...roster.map(r=>r.title),'○ □ × ◆']){
    for(const ch of lettering(value))assert.ok(glyphs[ch],ch)
  }
  for(const [width,height] of [[1280,720],[390,844]]){

    innerWidth=width;innerHeight=height;resize()
    for(let id=0;id<roster.length;id++){
      const g=newBattle(1,id,true)
      for(const row of [0,1]){
        for(const b of g.enemies){
          b.a=guards[b.kind].cast||'cut'
          b.marks=[145];b.t=.3
        }
        paint(g,0,1)
        g.choosing=true
        takeSkill(g,0,1+row*3)
      }
      paint(g,0,2)
      Object.assign(g.boss,{a:'rage',phase:2,t:.8})
      paint(g,0,3)
    }
  }
`,render)
console.log('Rendered all paths, boss arrivals and phase changes at two aspect ratios.')

// Solve each bell sequence using movement and combat input, including a reset.
assert.equal(roster.length,9)
assert.equal(guards.length,12)
assert.equal(trials.length,18)
for(let id=0;id<roster.length;id++){
  const g=newBattle(2,id,true)
  for(const road of [1,2]){
    const p=g.players[0]
    assert.ok(g.end>3200)
    g.enemies.forEach(b=>b.hp=0)
    function playNote(note){
      const x=bellX(g,'ABC'.indexOf(note.toUpperCase()))
      for(let i=0;i<1800&&Math.abs(x-p.x)>4;i++){
        tick(g,[{move:Math.sign(x-p.x)},idle],1/60)
      }
      assert.ok(Math.abs(x-p.x)<5)
      steps(g,60,note===note.toUpperCase()?'hit':'heavy')
    }
    const code=trials[g.trial][1]
    playNote(code[0])
    assert.equal(g.notes,1)
    if(id===3){
      steps(g,800)
      assert.equal(g.notes,0)
      playNote(code[0])
    }
    playNote(code[1]==='C'?'A':'C')
    assert.equal(g.notes,0)
    for(const note of code)playNote(note)
    assert.ok(g.solved)
    assert.ok(g.players.every(q=>q.finds.includes(g.trial)))
    for(let i=0;i<300&&!g.choosing;i++)tick(g,[{move:reversed(g)?-1:1},idle],1/60)
    assert.ok(g.choosing)
    takeSkill(g,0,road===1?1:3);takeSkill(g,1,road===1?0:4)
    // Walking into the edge stops. Both players rolling over it costs the run.
    for(const p of g.players)p.x=1
    tick(g,[{move:-1},{move:-1}],1/60)
    assert.equal(g.players[0].hp,100)
    tick(g,[{move:-1,action:'roll'},{move:-1,action:'roll'}],1/60)
    steps(g,35)
    assert.equal(g.result,'loss')
    assert.equal(g.players[0].a,'fall')
    const time=g.time
    restartAt(g)
    assert.equal(g.time,time)
    assert.equal(g.road,road===1?2:0)
    assert.equal(g.players[0].hp,100)
    assert.equal(g.players[0].skills.length,road)
    assert.equal(g.players[0].finds.length,road)
  }
  const before=attributes(g.players[0])
  g.boss.hp=0;steps(g,1)
  assert.equal(g.result,'win')
  assert.ok(g.players.every(p=>p.crowns.includes(id)))
  assert.notDeepEqual(attributes(g.players[0]),before)
}
const cliff=newBattle(1)
cliff.players[0].x=1390
tick(cliff,[{move:1,action:'roll'}],1/60)
steps(cliff,40)
assert.equal(cliff.result,'loss')
console.log('Verified all bell puzzles, both edges, shrine retries and six boss blessings.')

const profileStore=new Map()
function loadHero(){
  return vm.runInNewContext(['battle','story','character'].map(n=>readFileSync('dist/'+n+'.js','utf8')).join('\n')+
    '\n;({retain,equip,hero,newBattle,attributes,talents,takeSkill})',{
      document:{addEventListener(){}},Audio:class{},
      localStorage:{getItem:k=>profileStore.get(k),setItem:(k,v)=>profileStore.set(k,v)}
    })
}
let campaign=loadHero()
g=campaign.newBattle(1,0,true)
g.players[0].finds.push(0)
g.choosing=true
campaign.takeSkill(g,0,0)
campaign.retain(g.players[0])
campaign=loadHero()
g=campaign.newBattle(1,2,true)
campaign.equip(g.players[0],campaign.hero)
assert.equal(campaign.attributes(g.players[0]).hit,60)
g.choosing=true
campaign.takeSkill(g,0,0)
assert.equal(campaign.attributes(g.players[0]).hit,60)
g.choosing=true
campaign.takeSkill(g,0,4)
campaign.retain(g.players[0])
assert.equal(campaign.attributes(g.players[0]).incoming,.75)
assert.equal(campaign.attributes(campaign.newBattle(1).players[0]).hit,39)
assert.deepEqual(Array.from(loadHero().hero.known),[0,4])
profileStore.set('veilfall.toll.v1',JSON.stringify({pages:[3,2,3,0],ending:null}))
profileStore.set('veilfall.knight.v1',JSON.stringify({known:[1],finds:[0,2]}))
campaign=loadHero()
assert.deepEqual(Array.from(campaign.hero.crowns),[0,2])
assert.deepEqual(Array.from(campaign.hero.finds),[0,2])
const savedKnight=campaign.newBattle(1,5,true).players[0]
campaign.equip(savedKnight,campaign.hero)
savedKnight.crowns.push(5)
campaign.retain(savedKnight)
assert.deepEqual(Array.from(loadHero().hero.crowns),[0,2,5])
console.log('Verified character progression, legacy saves, reload and stacking.')

const lines=vm.runInNewContext(readFileSync('dist/lines.js','utf8')+';voiceFiles')
assert.equal(Object.keys(lines).length,51)
for(const file of Object.values(lines))assert.ok(readFileSync('dist/'+file).length>1000)
console.log('Verified 51 voice assets.')

// Intro damage and timing are local to chapter one.
g=newBattle(1,0,true)
assert.equal(guardStats(g,0).damage,8)
assert.equal(guardStats(g,1).damage,15)
assert.equal(guardStats(newBattle(1,1,true),0).damage,12)
g.players[0].x=690
steps(g,55)
assert.equal(g.players[0].hp,100)
steps(g,6)
assert.equal(g.players[0].hp,92)
g=newBattle(1)
g.time=3
Object.assign(g.boss,{index:1,cool:0,x:460})
steps(g,76)
assert.equal(g.boss.a,'crush')
assert.equal(g.players[0].hp,100)
steps(g,7)
assert.equal(g.players[0].hp,71)

// Both co-op players choose once. Practice retries reset the timer and
// preserve the temporary choice without granting path progress.
g=newBattle(2)
g.choosing=true
takeSkill(g,1,7)
assert.equal(g.players[1].skills.length,0)
takeSkill(g,1,2)
takeSkill(g,1,4)
steps(g,40)
assert.equal(g.time,0)
takeSkill(g,0,4)
assert.equal(g.choosing,false)
steps(g,20)
restartAt(g)
assert.equal(g.path,false)
assert.equal(g.time,0)
assert.equal(g.players[1].flasks,2)
assert.equal(attributes(g.players[0]).incoming,.75)
assert.ok(g.players.every(p=>!p.known.length&&!p.crowns.length&&!p.finds.length))

g=newBattle(1,0,true)
const patient=g.players[0]
patient.hp=50
steps(g,46,'heal')
assert.deepEqual([patient.hp,patient.flasks],[50,3])
hurt(g,patient,8,1)
steps(g,50)
assert.deepEqual([patient.hp,patient.flasks],[42,3])
steps(g,47,'heal')
assert.deepEqual([patient.hp,patient.flasks],[90,2])
g.enemies.forEach(b=>b.hp=0)
g.notes=2
patient.x=bellX(g,2)+147
assert.equal(nearbyBell(g,patient),-1)
patient.x--
assert.equal(nearbyBell(g,patient),2)
steps(g,30)
steps(g,18,'hit')
assert.ok(g.solved)
console.log('Verified opening balance, duel picks, interruption-safe flasks and the Star bell boundary.')

// Heroes change the numbers without touching the Bell Knight's.
const sheet=(id,build={})=>{const p=newBattle(1).players[0];Object.assign(p,{hero:id},build);return attributes(p)}
assert.deepEqual([sheet(0).hit,sheet(0).heavy,sheet(0).reach,sheet(0).incoming],[39,87,0,1])
assert.equal(sheet(1).heavy,111)
assert.equal(sheet(2).incoming,.85)
assert.ok(sheet(3).reach>50&&sheet(4).rollCost<sheet(0).rollCost)
for(let id=0;id<heroes.length;id++){
  const a=sheet(id,{known:[3],finds:[6,13]})
  assert.ok(a.rollCost>=5&&Number.isInteger(a.hit)&&Number.isInteger(a.heavy))
}
function strike(id,setup={},foe={}){
  const g=newBattle(1),p=g.players[0]
  p.hero=id;Object.assign(p,setup);g.boss.x=p.x+120;Object.assign(g.boss,foe)
  steps(g,14,'hit')
  return g
}
assert.equal(900-strike(1).boss.hp,41)
assert.equal(900-strike(1,{hp:30}).boss.hp,53)
assert.ok(strike(2).boss.poise>strike(0).boss.poise)
const far=newBattle(1);far.players[0].hero=3;far.boss.x=far.players[0].x+215
steps(far,14,'hit');assert.ok(far.boss.hp<900)
assert.ok(strike(3).players[0].st>strike(0).players[0].st)
const dodge=(hero,t)=>{const g=newBattle(1,0,true),p=g.players[0];Object.assign(p,{hero,a:'roll',t});hurt(g,p,20,1);return p.echo}
assert.deepEqual([dodge(0,.2),dodge(4,.2),dodge(4,.25)],[false,true,false])
g=newBattle(1,0,true);g.players[0].hero=4;restartAt(g);assert.equal(g.players[0].hero,4)

// Striking a riposte halves the blow and brings the counter forward.
g=strike(0,{},{id:8,a:'riposte',t:.2,wind:1.35})
assert.equal(900-g.boss.hp,20)
assert.ok(g.boss.t>=1.1)
// Each tide breaks at the middle without reaching the far half.
for(const [x,hp] of [[690,100],[710,86]]){
  g=newBattle(1,6);g.players[0].x=x
  g.waves=[{x:760,dir:-1,delay:0,hits:[],end:700,damage:14}]
  steps(g,20)
  assert.equal(g.waves.length,0)
  assert.equal(g.players[0].hp,hp)
}
// The anchor drags in anyone it catches, and a roll slips it.
for(const rolling of [false,true]){
  g=newBattle(1,7);g.time=4
  Object.assign(g.boss,{a:'hook',t:1.11,wind:1.12,travel:0,x:800})
  if(rolling)Object.assign(g.players[0],{a:'roll',t:.1,dir:-1})
  steps(g,2)
  assert.equal(g.players[0].hp,rolling?100:84)
  assert.equal(Math.abs(g.boss.x-g.players[0].x)<110,!rolling)
}
// One guard of each new kind, alone with a stationary hero.
function meet(kind,distance){
  const g=newBattle(1,6,true),b=g.enemies[0],p=g.players[0]
  g.enemies.splice(1);g.nextTrap=1e9
  Object.assign(b,{kind,x:900,hp:guards[kind].hp,max:guards[kind].hp});p.x=900-distance
  steps(g,1);assert.equal(b.a,guards[kind].cast)
  return [g,b,p]
}
let [duel,foe,mark]=meet(8,400)
steps(duel,72);assert.equal(mark.hp,76);assert.equal(foe.x,500)
;[duel,foe,mark]=meet(9,100)
steps(duel,66);assert.equal(mark.hp,74);assert.equal(foe.hp,0)
;[duel,foe,mark]=meet(10,260)
steps(duel,60);assert.equal(mark.hp,80);assert.equal(foe.x,750)
;[duel,foe,mark]=meet(11,500)
steps(duel,72);assert.equal(mark.hp,86)
steps(duel,40);assert.equal(mark.hp,72)
console.log('Verified five heroes, riposte, anchor and four new guards.')

// The second act extends old journals. Its last ending needs every relic and
// one hero's whole memory.
function loadAct(store){
  return vm.runInNewContext(['battle','story'].map(n=>readFileSync('dist/'+n+'.js','utf8')).join('\n')+
    '\n;({journal,remember,swear,oathPages,oaths,deeds,chapters,roads,roster,blessings,endings,completeStory,everyRelic,trueEnding,suggestedChapter,heroes})',
    {localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}})
}
const act=new Map([['veilfall.toll.v1',JSON.stringify({pages:[3,3,3,3,3,3],ending:1})]])
let tale=loadAct(act)
assert.equal(tale.journal.ending,1)
assert.ok(tale.completeStory()&&!tale.everyRelic()&&!tale.trueEnding())
assert.equal(tale.suggestedChapter(),6)
assert.equal(tale.oathPages(0),3)
for(const list of [tale.chapters,tale.roads,tale.blessings])assert.equal(list.length,tale.roster.length)
assert.equal(tale.oaths.length,tale.heroes.length)
for(const id of [6,7,8])tale.remember(id,3)
assert.ok(tale.trueEnding())
tale=loadAct(act);assert.ok(tale.trueEnding())
const fresh=loadAct(new Map())
assert.equal(fresh.swear(3,0),fresh.oaths[3].pages[0])
assert.equal(fresh.swear(3,0),'')
assert.equal(fresh.swear(3,1),'')
assert.equal(fresh.swear(3,2),fresh.oaths[3].pages[1])
assert.equal(fresh.oathPages(0),0)
console.log('Verified the second act, hero stories, old saves and the last ending.')
