// Fixed-step simulation. Only the host (or solo player) advances a battle.
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
const actionTimes={hit:.43,heavy:.82,roll:.53,heal:1.08,hurt:.32}
const costs={hit:18,heavy:34,roll:23,heal:0}
const roster=[
  {name:'Veyr',title:'The Hollow King',arena:'The Shattered Span',rage:'Wrath of the Eclipse',hp:900,speed:135,
    tint:'#ae310b',light:'#ff9448',pattern:['reap','crush','reap','dash','crush'],
    tip:'Roll through the sweeping blade, then strike during his long recovery.'},
  {name:'Iskra',title:'The Frost Seer',arena:'The Frozen Choir',rage:'Winter’s Mirror',hp:800,speed:160,
    tint:'#025b92',light:'#80f7ff',pattern:['frost','reap','blink','frost','dash'],
    tip:'Leave the glowing ice marks before they erupt. Watch where she reappears.'},
  {name:'Torven',title:'The Ash Titan',arena:'The Ember Vault',rage:'Heart of the Forge',hp:1100,speed:112,
    tint:'#b33c0a',light:'#ff8535',pattern:['quake','crush','dash','quake','crush'],
    tip:'Get clear of the hammer and roll through the waves of fire. A second wave follows at half health.'},
  {name:'Nyx',title:'The Veil Reaper',arena:'The Violet Hour',rage:'Echo of Dusk',hp:970,speed:198,
    tint:'#5e2184',light:'#de9dff',pattern:['blink','cleave','dash','blink','reap'],
    tip:'Turn with the Reaper after each vanish. Save stamina for a second cut in the final phase.'},
  {name:'Alder',title:'The Briar Lord',arena:'Orchard of Vows',rage:'The Wild Hunt',hp:1320,speed:153,
    tint:'#145736',light:'#aafd89',pattern:['roots','dash','cleave','roots','crush'],
    tip:'Escape the thorns. In the hunt, the ground on either side of you blooms too.'},
  {name:'Solenne',title:'The Last Seraph',arena:'Crown of Dawn',rage:'Noon Eternal',hp:1580,speed:183,
    tint:'#ac421c',light:'#ffe99d',pattern:['dawn','blink','reap','quake','dawn','dash'],
    tip:'Shelter inside the halo during Dawn. Roll through the fire that follows in phase two.'},
  {name:'Maelis',title:'The Drowned Abbess',arena:'The Sunken Cloister',rage:'Vespers Below',hp:1400,speed:142,
    tint:'#0b5a5c',light:'#7cf0d2',pattern:['tide','reap','frost','tide','crush'],
    tip:'The tide closes from both edges and breaks in the middle. Roll into the wave on your side.'},
  {name:'Grusk',title:'The Anchor Saint',arena:'The Chain Foundry',rage:'Every Link Remembers',hp:1720,speed:120,
    tint:'#7a3b16',light:'#ffb35c',pattern:['hook','crush','quake','hook','cleave'],
    tip:'Roll as the anchor lands or it drags you in. Keep stamina for the blow that follows.'},
  {name:'Evren',title:'The Unrung Bell',arena:'The Fourteenth Hour',rage:'All Five at Once',hp:1880,speed:188,
    tint:'#4c2a6e',light:'#ffd9f2',pattern:['riposte','blink','cleave','riposte','dawn','dash'],
    tip:'Hold your blade while Evren waits in riposte. Strike once the counter has passed.'}
]
function validBoss(id){return Number.isInteger(id)&&id>=0&&id<roster.length}
const attacks={
  tide:{reach:130,wind:1.2,recovery:2.35,damage:24,range:1400},
  hook:{reach:560,wind:1.12,recovery:1.05,damage:16,range:540},
  riposte:{reach:236,wind:1.35,recovery:1.4,damage:27,range:260},
  roots:{reach:82,wind:1.08,recovery:1.26,damage:29,range:1400},
  dawn:{reach:202,wind:1.54,recovery:1.28,damage:38,range:1400},
  frost:{reach:90,wind:1.1,recovery:1.19,damage:32,range:1400},
  quake:{reach:140,wind:1.25,recovery:1.7,damage:34,range:1400},
  blink:{reach:225,wind:.94,recovery:1.15,damage:29,range:1400},
  cleave:{reach:243,wind:.73,recovery:1.14,damage:25},
  echo:{reach:243,wind:.64,recovery:1.48,damage:23},
  reap:{reach:256,wind:.89,recovery:1.23,damage:27},
  crush:{reach:204,wind:1.17,recovery:1.64,damage:38},
  dash:{reach:176,wind:.85,recovery:1.28,damage:30}
}
// The two shrine rows grant permanent, non-duplicating talents on the path.
const skills=[
  {name:'Frenzy',gain:'Strike damage +17',cost:'Heavy damage −22'},
  {name:'Sunder',gain:'Heavy damage +33',cost:'Heavy stamina cost +6'},
  {name:'Blood Pact',gain:'Recover 5 HP per enemy hit',cost:'One fewer flask'},
  {name:'Fleetfoot',gain:'Roll stamina cost −11',cost:'Flask healing −16 HP'},
  {name:'Ironhide',gain:'Damage taken −25% of base',cost:'Stamina recovery −7/s'},
  {name:'Overdrive',gain:'Stamina recovery +15/s',cost:'Damage taken +20% of base'}
]
const guards=[
  {name:'Hollow',hp:78,speed:158,reach:123,wind:.78,damage:12},
  {name:'Warden',hp:150,speed:113,reach:157,wind:1.07,damage:21},
  {name:'Tide Witch',hp:105,speed:87,reach:96,wind:1.25,damage:20,cast:'hex',range:546},
  {name:'Bell Ghost',hp:95,speed:135,reach:215,wind:.94,damage:17,cast:'haunt',range:390},
  {name:'Ash Dragon',hp:285,speed:157,reach:425,wind:1.32,damage:29,cast:'breath',range:388},
  {name:'Griffin',hp:133,speed:229,reach:334,wind:.84,damage:18,cast:'dive',range:328},
  {name:'Minotaur',hp:240,speed:128,reach:194,wind:1.12,damage:27,cast:'gore',range:168},
  {name:'Basilisk',hp:173,speed:109,reach:460,wind:1.14,damage:21,cast:'gaze',range:432},
  {name:'Gargoyle',hp:210,speed:96,reach:92,wind:1.18,damage:24,cast:'drop',range:470},
  {name:'Lantern Wisp',hp:62,speed:182,reach:176,wind:1.05,damage:26,cast:'burst',range:118},
  {name:'Pikeman',hp:165,speed:124,reach:304,wind:.98,damage:20,cast:'lunge',range:276},
  {name:'Crypt Archer',hp:112,speed:104,reach:610,wind:1.16,damage:14,cast:'volley',range:570}
]
// Multipliers and offsets from the Bell Knight's base numbers.
const heroes=[
  {name:'Bell Knight',tag:'Knight',weapon:'Longsword',passive:'Steady. No strengths traded away.'},
  {name:'Barbarian',tag:'Barbarian',weapon:'Great axe',passive:'Below 40 HP, all damage rises by 30%.',
    hit:1.05,heavy:1.28,heavyCost:5,speed:.94},
  {name:'Mace-bearer',tag:'Mace',weapon:'Flanged mace',passive:'Breaks a boss’s poise 60% faster.',
    hit:.95,heavy:1.1,incoming:-15,rollCost:5,speed:.95,poise:1.6},
  {name:'Witch',tag:'Witch',weapon:'Thorn staff',passive:'Long reach. Each enemy hit restores 7 stamina.',
    hit:.9,heavy:1.05,incoming:15,reach:62,focus:7},
  {name:'Ranger',tag:'Ranger',weapon:'Ash spear',passive:'Fast. The Echo window lasts 0.24 seconds.',
    hit:.92,heavy:.86,rollCost:-6,speed:1.13,reach:26,echoWindow:.24}
]
function validHero(id){return Number.isInteger(id)&&id>=0&&id<heroes.length}
// Each pair gives the guard type and its starting position on the bridge.
const roads=[
  [[[0,760],[0,1510],[1,2350]], [[0,760],[1,1440],[5,2300],[9,2820]]],
  [[[2,760],[0,1640],[5,2440],[2,3090]], [[0,760],[2,1430],[11,2310],[2,2960]]],
  [[[1,760],[6,1650],[0,2560],[4,3380]], [[0,760],[4,1200],[6,2280],[8,3170],[0,3770]]],
  [[[3,760],[2,1630],[3,2280],[5,3210]], [[2,760],[3,1360],[5,2130],[3,2800],[3,3490]]],
  [[[7,760],[5,1520],[6,2320],[7,3230],[10,3840]], [[6,760],[7,1690],[5,2510],[7,3110],[6,3950]]],
  [[[5,760],[3,1460],[4,2320],[6,3220],[2,3820],[5,4480]], [[6,760],[7,1530],[3,2390],[4,3170],[5,4100],[6,4750]]],
  [[[9,760],[10,1480],[2,2340],[9,3050],[8,3720]], [[11,860],[9,1560],[10,2280],[3,3010],[8,3790]]],
  [[[10,760],[8,1600],[11,2600],[6,3400],[9,4050]], [[8,760],[10,1580],[4,2480],[11,3560],[10,4250]]],
  [[[11,860],[7,1700],[8,2560],[10,3380],[9,4000],[5,4620]], [[10,760],[9,1420],[4,2250],[11,3300],[8,4100],[3,4800]]]
]
const blessings=[
  'Strike +5','Stamina recovery +6/s','Heavy +18','Damage taken −10%',
  'One extra flask','Strike +12 · Heavy +24 · Echo +30',
  'Flask healing +10','Damage taken −8%','Strike +10 · Heavy +20'
]
function award(g){
  for(const p of g.players)if(!p.crowns.includes(g.boss.id))p.crowns.push(g.boss.id)
}
function talents(p){return [...new Set([...p.known,...p.skills])]}
function attributes(p){
  const has=id=>p.known.includes(id)||p.skills.includes(id),found=id=>p.finds.includes(id),won=id=>p.crowns.includes(id)
  const h=heroes[p.hero||0],scaled=(base,by=1)=>Math.round(base*by)
  return {
    hit:scaled(39+17*has(0)+4*found(0)+5*found(12)+5*won(0)+12*won(5)+10*won(8),h.hit),
    heavy:scaled(87-22*has(0)+33*has(1)+8*found(4)+18*won(2)+24*won(5)+20*won(8),h.heavy),
    heavyCost:34+6*has(1)-4*found(5)-4*found(14)+(h.heavyCost||0),
    rollCost:Math.max(5,23-11*has(3)-3*found(6)-2*found(13)+(h.rollCost||0)),
    flasks:3-has(2)+Number(won(4)),heal:48-16*has(3)+6*found(3)+8*found(9)+10*won(6),drain:5*has(2)+2*found(11)+2*found(17),
    regen:31-7*has(4)+15*has(5)+3*found(2)+6*won(1)+4*found(8)+3*found(15),
    incoming:(100-25*has(4)+20*has(5)-4*found(1)-10*won(3)-5*found(10)-8*won(7)+(h.incoming||0))/100,
    echo:30+15*found(7)+30*won(5)+20*found(16),
    reach:h.reach||0,speed:276*(h.speed||1),poise:h.poise||1,focus:h.focus||0,echoWindow:h.echoWindow||.15
  }
}
// The Barbarian's passive depends on health, so it stays out of the sheet.
function fury(p){return p.hero===1&&p.hp<40?1.3:1}
function gap(a,b){return Math.abs(a.x-b.x)}
function face(p,target){p.dir=Math.sign(target.x-p.x)||p.dir}
function forward(p,length){p.x+=length*p.dir}
function insideStrike(b,p,start,end){
  const along=(p.x-b.x)*b.dir
  return along>=start&&along<=end
}
function bounds(g,p){
  if(p.a==='roll'&&(p.x<0||p.x>g.end)){
    p.hp=0;p.a='fall';p.t=0
    eventAt(g,'fall',p.x)
  }
  p.x=clamp(p.x,0,g.end)
}
// A road ends with three bells. The player can walk past without solving them.
// A–C use a strike, a–c use a heavy. Clues use the symbols on the bells.
const trials=[
  ['Sun before Moon. Star last.','ABC'],['Star first. Sun last.','CBA'],
  ['Moon between two Stars.','CBC'],['Sun twice, then its opposite.','AAB'],
  ['Heavy on Moon, then strike both ends from left.','bAC'],['Heavy on all three. Star first, Sun last.','cba'],
  ['Moon, both ends from right, then Moon.','BCAB',10],['Mirror Sun, Star, Moon back to Sun.','ACBCA',13],
  ['Strike the ends from left. Heavy on the heart.','ACb'],['Heavy on each end from right. Strike between them.','cBa'],
  ['Each light twice, from right to left.','CCBBAA'],['Sun, Moon, Star, Moon, Sun. Heavy on the way back.','ABCba'],
  ['Moon twice. Then both ends from left.','BBAC'],['Heavy on Star. Strike Moon, then Sun.','cBA'],
  ['Walk Sun to Star, then back to Sun.','ABCBA'],['Heavy on both ends from left. Strike Moon last.','acB'],
  ['Star, Sun, Star, Sun. Moon for the bride.','CACAB',16],['Sun to Star. Star again, then back to Sun. Heavy on Moon.','AbCCbA']
]
const bells=['Sun','Moon','Star'],bellRadius=146
// The inverted city's second procession runs back toward the left edge.
function reversed(g){return g.boss.id===3&&g.road===2}
function fromGate(g,x){return reversed(g)?g.end-x:x}
function bellX(g,i){return (reversed(g)?490:g.end-1130)+i*320}
function nearbyBell(g,p){
  const i=Math.round((p.x-bellX(g,0))/320)
  return p.hp&&i>=0&&i<3&&Math.abs(p.x-bellX(g,i))<=bellRadius?i:-1
}
function ringBell(g,p,heavy){
  if(g.enemies.some(b=>b.hp)||g.solved)return
  const i=nearbyBell(g,p)
  if(i<0)return
  const code=trials[g.trial][1],note='ABC'[i]
  if(code[g.notes]!== (heavy?note.toLowerCase():note)){
    g.notes=0;g.missed=g.time+1;eventAt(g,'miss',p.x);return
  }
  if(!g.notes&&trials[g.trial][2])g.deadline=g.time+trials[g.trial][2]
  g.missed=0;g.notes++
  eventAt(g,'bell'+i,p.x)
  if(g.notes===code.length){
    g.solved=true
    for(const q of g.players)if(!q.finds.includes(g.trial))q.finds.push(g.trial)
    eventAt(g,'discovery',p.x)
  }
}
function roadHazards(g,dt){
  const id=g.boss.id
  if(!g.enemies.some(b=>b.hp)){g.traps=[];return}
  for(const trap of g.traps){
    trap.t+=dt
    if(trap.t>=trap.wind&&trap.t-dt<trap.wind){
      eventAt(g,'slam',trap.x)
      for(const p of g.players)if(gap(p,trap)<trap.r)hurt(g,p,trap.damage,Math.sign(p.x-trap.x))
    }
  }
  g.traps=g.traps.filter(trap=>trap.t<trap.wind+.36)
  if(g.time<g.nextTrap)return
  const active=g.players.filter(p=>p.hp&&g.enemies.some(b=>b.hp&&gap(p,b)<565))
  if(!active.length)return
  const mark=(x,r,wind,damage)=>g.traps.push({x,r,wind,damage,t:0})
  g.nextTrap=g.time+4.6
  if(id===1)for(const p of active)mark(p.x,84,1.45,12)
  if(id===2)for(const b of g.enemies)if(b.hp&&active.some(p=>gap(p,b)<560))mark(b.x,175,1.6,16)
  if(id===4)for(const p of active)if(!p.move)mark(p.x,115,1.35,15)
  if(id===6)for(const p of active)mark(p.x,104,1.35,14)
  if(id===7)for(const p of active)for(let j=0;j<3;j++)mark(p.x-p.dir*j*190,70,1.3+j*.2,15)
  if(id===8)for(const p of active)for(const x of [p.x,g.end-p.x])mark(x,96,1.3,17)
  if(id===5)for(const p of active)for(let j=-1;j<=1;j++)mark(p.x+j*310,74,1.25+j*.22,16)
}
function fighter(x){
  return {x,hero:0,crowns:[],known:[],finds:[],echo:false,skills:[],hp:100,st:100,flasks:3,dir:1,move:0,step:0,a:'',t:0,regen:0,flash:0,revive:0}
}
function newBattle(count,id=0,path=false){
  if(!validBoss(id))id=0
  const max=Math.round(roster[id].hp*(count===2?1480/900:1))
  const g={path,end:1400,road:0,choosing:false,enemies:[],bossStart:0,time:0,reviveCooldown:0,waves:[],players:count===1?[fighter(345)]:[fighter(280),fighter(410)],
    boss:{...fighter(1040),id,marks:[],dir:-1,hp:max,max,index:0,phase:1,cool:1.2,poise:0},
    result:'',events:[],serial:0}
  if(path)startRoad(g,1)
  return g
}
function startRoad(g,road){
  g.road=road
  g.trial=g.boss.id*2+road-1
  g.notes=0;g.missed=0;g.deadline=0;g.solved=g.players.every(p=>p.finds.includes(g.trial))
  g.traps=[];g.nextTrap=g.time+3.8
  const line=roads[g.boss.id][road-1]
  g.end=line.at(-1)[1]+1650
  g.enemies=line.map(([kind,x])=>{
    const max=Math.round(guards[kind].hp*(g.players.length===2?1.6:1))
    return {...fighter(fromGate(g,x)),kind,max,hp:max,dir:reversed(g)?1:-1,awake:false}
  })
  g.players.forEach((p,i)=>{p.x=fromGate(g,145+i*115);p.dir=reversed(g)?-1:1})
}
function validSkill(id,row){
  return Number.isInteger(id)&&id>=row*3&&id<row*3+3
}
function allowedTalent(g,id,row){
  return g.path?validSkill(id,row):Number.isInteger(id)&&id>=0&&id<skills.length
}
function takeSkill(g,index,id){
  const p=g.players[index]
  if(!g.choosing||!p||p.skills.length!==(g.path?g.road-1:0)||!allowedTalent(g,id,g.road-1))return
  p.skills.push(id)
  if(g.players.some(q=>q.skills.length<(g.road||1)))return
  restartAt(g,g.road===1?2:0)
}
function restartAt(g,road=g.road){
  const fresh=newBattle(g.players.length,g.boss.id)
  fresh.players.forEach((q,i)=>{
    const p=g.players[i]
    for(const key of ['known','finds','skills','crowns'])q[key]=p[key].slice()
    q.echo=p.echo;q.hero=p.hero
    q.flasks=attributes(q).flasks
  })
  fresh.time=g.path?g.time:0
  if(road)startRoad(fresh,road)
  Object.assign(g,fresh,{path:g.path,bossStart:fresh.time,serial:g.serial})
  for(const p of g.players)eventAt(g,'heal',p.x)
}
function closest(from,list){
  return list.reduce((a,p)=>gap(p,from)<gap(a,from)?p:a)
}
// Leave more room to learn the dodge timing on the first crossing.
function guardStats(g,kind){
  const spec=guards[kind]
  if(g.boss.id!==0||g.road!==1)return spec
  return {...spec,damage:kind===0?8:15,wind:spec.wind+.18}
}
const secondArrow=.62
function guardStrike(g,b,spec,alive){
  for(const p of alive){
    const hit=['hex','drop'].includes(b.a)?b.marks.some(x=>Math.abs(x-p.x)<=spec.reach)
      :b.a==='burst'?gap(b,p)<=spec.reach
      :insideStrike(b,p,b.a==='breath'?0:-28,spec.reach)
    if(!hit)continue
    hurt(g,p,spec.damage,b.a==='burst'?Math.sign(p.x-b.x)||1:b.dir)
    if(b.a==='gaze'&&p.a==='hurt')p.st=Math.max(0,p.st-25)
  }
}
function guardStep(g,b,dt){
  if(!b.hp)return
  const alive=g.players.filter(p=>p.hp)
  if(!alive.length)return
  const target=closest(b,alive),dist=gap(b,target),spec=guardStats(g,b.kind)
  b.t+=dt;b.move=0;b.flash=Math.max(0,b.flash-dt)
  if(!b.a){
    face(b,target)
    if(dist<Math.max(500,spec.range||0))b.awake=true
    if(!b.awake)return
    if(dist>(spec.range??spec.reach-25)){
      b.move=b.dir;b.step+=dt*10;forward(b,spec.speed*dt)
      return
    }
    b.a=spec.cast||'cut';b.t=0
    if(b.a==='hex')b.marks=alive.map(p=>p.x)
    if(b.a==='drop')b.marks=[target.x]
    if(b.a==='haunt'){
      eventAt(g,'vanish',b.x)
      const behind=target.x+b.dir*134
      b.x=behind<65||behind>g.end-65?target.x-b.dir*134:behind
      face(b,target)
    }
    eventAt(g,spec.cast||'wind',b.x)
  }else if(b.a==='hurt'){
    // Leave enough time to follow an interrupted haunt with a second swing.
    if(b.t>(b.kind===3?.94:.38))b.a=''
  }else{
    if(b.t>=spec.wind&&b.t-dt<spec.wind){
      if(b.a==='hex'||b.a==='drop'){
        for(const x of b.marks)eventAt(g,b.a==='hex'?'surge':'slam',x)
      }else eventAt(g,'slam',b.x+(b.a==='burst'?0:b.dir*80))
      guardStrike(g,b,spec,alive)
      if(b.a==='drop')b.x=clamp(b.marks[0],70,g.end-70)
      if(b.a==='lunge')b.x=clamp(b.x+b.dir*150,70,g.end-70)
      if(b.a==='burst'){b.hp=0;return}
      if(b.a==='dive')b.x=clamp(b.x+b.dir*274,70,g.end-70)
    }
    const second=spec.wind+secondArrow
    if(b.a==='volley'&&b.t>=second&&b.t-dt<second){
      eventAt(g,'slam',b.x+b.dir*80);guardStrike(g,b,spec,alive)
    }
    if(b.t>spec.wind+(b.a==='breath'?1.55:1.08))b.a=''
  }
}
function eventAt(g,type,x,n=0){
  g.events.push({id:++g.serial,type,x,n})
  if(g.events.length>10)g.events.shift()
}
function playerStep(g,p,input,dt){
  const foes=g.road?g.enemies.filter(b=>b.hp):[g.boss]
  const stats=attributes(p)
  const dx=input.move
  p.flash=Math.max(0,p.flash-dt)
  p.move=0
  if(!p.hp)return
  p.t+=dt
  p.regen-=dt
  if(p.regen<=0)p.st=Math.min(100,p.st+stats.regen*dt)
  if(p.t>=actionTimes[p.a])p.a=''
  if(!p.a){
    const target=foes.length&&closest(p,foes)
    if(target&&(!g.road||gap(p,target)<355||input.action))face(p,target)
    else if(dx)p.dir=dx
    const a=input.action
    const cost=(a==='heavy'?stats.heavyCost:a==='roll'?stats.rollCost:null)??costs[a]
    if(a && cost<=p.st && (a!=='heal'||(p.flasks&&p.hp<100))){
      p.a=a;p.t=0;p.st-=cost;p.regen=actionTimes[a]+.12
      if(a==='roll'){p.dir=dx||-p.dir}
      if(a==='roll')eventAt(g,'roll',p.x)
    }else{
      p.move=dx
      p.step+=p.move?dt*10:0
      p.x+=dt*stats.speed*dx
    }
  }
  if(p.a==='roll'){
    forward(p,dt*665*Math.sin(Math.PI*p.t/.53))
  }else if(p.a==='heal'){
    if(p.t>=.76&&p.t-dt<.76){
      p.flasks--;p.hp=Math.min(100,p.hp+stats.heal);eventAt(g,'heal',p.x)
    }
  }else if(p.a==='hit'||p.a==='heavy'){
    const heavy=p.a==='heavy',impact=heavy?.51:.205
    if(foes.length&&p.t<impact&&p.t>impact-.12)forward(p,dt*215)
    if(p.t>=impact&&p.t-dt<impact){
      eventAt(g,'swing',p.x)
      if(g.road)ringBell(g,p,heavy)
      for(const b of foes){
        if(!insideStrike(p,b,-40,(heavy?189:166)+stats.reach))continue
        const parried=b.a==='riposte'&&b.t<b.wind
        const dmg=Math.round(((heavy?stats.heavy:stats.hit)+(p.echo?stats.echo:0))*fury(p)*(parried?.5:1))
        if(b.hp)p.st=Math.min(100,p.st+stats.focus)
        if(p.echo){p.echo=false;eventAt(g,'chime',b.x)}
        if(stats.drain&&p.hp<100&&b.hp){
          const gain=Math.min(100-p.hp,stats.drain)
          p.hp+=gain
          eventAt(g,'drain',p.x,gain)
        }
        b.hp=Math.max(0,b.hp-dmg);b.flash=.135
        eventAt(g,'strike',b.x,dmg)
        if(g.road){
          if(!b.kind||(heavy&&![4,6,8].includes(b.kind))){b.a='hurt';b.t=0;b.move=0}
          continue
        }
        if(parried){
          if(b.t<b.wind-.24)b.t=b.wind-.24
          eventAt(g,'wind',b.x);continue
        }
        b.poise+=(heavy?32:9)*stats.poise
        if(b.poise>=100&&b.a!=='rage'){
          b.poise=0;b.a='stun';b.t=0;b.move=0
          eventAt(g,'break',b.x)
        }
      }
    }
  }
  const b=foes.length&&closest(p,foes)
  if(b&&p.a!=='roll'&&gap(b,p)<57){
    const d=gap(b,p)
    p.x=b.x+57*(d?(p.x-b.x)/d:-p.dir)
  }
  bounds(g,p)
}
function hurt(g,p,damage,dir){
  if(!p.hp||p.a==='hurt')return
  if(p.a==='roll'&&p.t<.415){
    if(g.path&&p.t<=attributes(p).echoWindow&&!p.echo){
      p.echo=true
      eventAt(g,'resonance',p.x)
    }else eventAt(g,'evade',p.x)
    return
  }
  damage=Math.round(damage*attributes(p).incoming)
  p.hp=Math.max(0,p.hp-damage)
  p.a='hurt';p.t=0;p.flash=.26;p.x+=dir*68;bounds(g,p)
  eventAt(g,'wound',p.x,damage)
}
function waveStep(g,dt){
  for(const w of g.waves){
    w.delay-=dt
    if(w.delay>0)continue
    w.x+=w.dir*388*dt
    g.players.forEach((p,i)=>{
      if(w.end&&(w.end-p.x)*w.dir<0)return
      if(!w.hits.includes(i)&&Math.abs(p.x-w.x)<31){
        w.hits.push(i)
        hurt(g,p,w.damage??22,w.dir)
      }
    })
  }
  g.waves=g.waves.filter(w=>w.x>0&&w.x<1400&&(!w.end||(w.end-w.x)*w.dir>0))
}
function bossStep(g,dt){
  const b=g.boss,alive=g.players.filter(p=>p.hp)
  const target=closest(b,alive)
  const distance=gap(b,target)
  b.move=0;b.t+=dt;b.cool-=dt;b.flash=Math.max(0,b.flash-dt)
  if(b.hp<=b.max*.5&&b.phase===1){
    b.phase=2;b.a='rage';b.t=0;b.poise=0;eventAt(g,'rage',b.x)
  }
  if(b.a==='rage'||b.a==='stun'){
    if(b.t>1.7){b.a='';b.cool=.22}
    return
  }
  if(!b.a){
    face(b,target)
    const profile=roster[b.id],pattern=profile.pattern
    let next=pattern[b.index%pattern.length]
    if(distance>355&&g.time-g.bossStart>5&&!attacks[next].range)next=b.id===1?'frost':b.id===3?'blink':'dash'
    if(b.cool<=0&&distance<=(attacks[next].range??(next==='dash'?560:attacks[next].reach-55))){
      b.a=next;b.t=0;b.index++
      b.wind=(attacks[next].wind+(b.id===0?.16:0))*(b.phase===2?.8:1)
      b.travel=next==='dash'?Math.min(430,Math.max(0,distance-76)):0
      if(next==='roots'){
        const spread=b.phase===2?[0,-220,220]:[0]
        b.marks=alive.flatMap(p=>spread.map(dx=>p.x+dx))
      }
      if(next==='frost'){
        const marks=alive.flatMap(p=>(b.phase===1?[0]:[0,-305,305]).map(dx=>p.x+dx)).filter(x=>x>0&&x<1400)
        b.marks=marks
      }
      if(next==='blink'){
        eventAt(g,'vanish',b.x)
        let dest=target.x+b.dir*147
        if(dest<110||dest>1290)dest=target.x-b.dir*147
        b.x=dest;face(b,target)
      }
      eventAt(g,'wind',b.x)
    }else if(distance>133){
      b.move=b.dir;b.step+=dt*6;forward(b,dt*(profile.speed+(b.phase===2?42:0)))
    }
    return
  }
  const atk=attacks[b.a],t=b.t-b.wind
  if(b.a==='dash'&&t>=-.25&&t<0){forward(b,b.travel*dt*4);b.x=clamp(b.x,110,1290)}
  if(t>=0&&t-dt<0){
    if(b.a==='frost'){
      for(const x of b.marks)eventAt(g,'ice',x)
    }else eventAt(g,'slam',b.x+b.dir*110)
    if(b.a==='dawn'&&b.phase===2){
      for(const dir of [-1,1])g.waves.push({x:b.x,dir,delay:.38,hits:[]})
    }
    if(b.a==='tide'){
      for(let j=0;j<b.phase;j++)for(const dir of [-1,1]){
        g.waves.push({x:dir===1?1:1399,dir,delay:.15+j*.9,hits:[],end:700,damage:14})
      }
    }
    if(b.a==='quake'){
      for(let j=0;j<b.phase;j++)for(const dir of [-1,1]){
        g.waves.push({x:b.x,dir,delay:j*.85,hits:[]})
      }
    }
    for(const p of alive){
      const hit=b.a==='dawn'?gap(b,p)>atk.reach:
        ['frost','roots'].includes(b.a)?b.marks.some(x=>Math.abs(x-p.x)<=atk.reach)
        :['quake','tide'].includes(b.a)?gap(b,p)<=atk.reach:insideStrike(b,p,b.a==='crush'?-112:-40,atk.reach)
      if(hit)hurt(g,p,b.id===0?Math.round(atk.damage*.75):atk.damage,Math.sign(p.x-b.x))
      if(hit&&b.a==='hook'&&p.a==='hurt'&&p.t===0)p.x=clamp(b.x+b.dir*105,0,g.end)
    }
  }
  if(b.id===3&&b.phase===2&&['cleave','blink'].includes(b.a)&&t>.2){
    b.a='echo';b.t=0;b.wind=attacks.echo.wind;face(b,target)
    eventAt(g,'wind',b.x);return
  }
  if(t>(atk.recovery+(b.id===0?.2:0))*(b.phase===2?.77:1)){b.a='';b.cool=.13}
}
function tick(g,inputs,dt){
  if(g.result||g.choosing)return
  g.time+=dt
  g.players.forEach((p,i)=>playerStep(g,p,inputs[i],dt))
  if(g.road){
    if(!g.solved&&g.notes&&g.deadline&&g.time>g.deadline){
      g.notes=0;g.missed=g.time+1;eventAt(g,'miss',bellX(g,1))
    }
    roadHazards(g,dt)
    for(const b of g.enemies)guardStep(g,b,dt)
    if(!g.enemies.some(b=>b.hp)&&g.players.some(p=>p.hp&&fromGate(g,p.x)>=g.end-140&&p.a!=='roll'))g.choosing=true
  }else{
    if(!g.boss.hp){g.result='win';if(g.path)award(g);return}
    if(g.time-g.bossStart>1&&g.players.some(p=>p.hp))bossStep(g,dt)
    waveStep(g,dt)
  }
  if(!g.players.some(p=>p.hp)){g.result='loss';return}
  g.reviveCooldown=Math.max(0,g.reviveCooldown-dt)
  for(const p of g.players){
    if(p.hp||p.a==='fall'||g.reviveCooldown>0)continue
    const ally=g.players.find(other=>other.hp)
    if(gap(ally,p)<108&&!ally.a){
      p.revive+=dt
      if(p.revive>=1.5){p.hp=45;p.a='';p.revive=0;g.reviveCooldown=6;eventAt(g,'heal',p.x)}
    }else p.revive=0
  }
}
