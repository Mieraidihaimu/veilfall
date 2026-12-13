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
    tip:'Turn with the Reaper after each vanish. Save stamina for a second cut in the final phase.'}
]
function validBoss(id){return Number.isInteger(id)&&id>=0&&id<roster.length}
const attacks={
  frost:{reach:90,wind:1.1,recovery:1.19,damage:32,range:1400},
  quake:{reach:140,wind:1.25,recovery:1.7,damage:34,range:1400},
  blink:{reach:225,wind:.94,recovery:1.15,damage:29,range:1400},
  cleave:{reach:243,wind:.73,recovery:1.14,damage:25},
  echo:{reach:243,wind:.64,recovery:1.48,damage:23},
  reap:{reach:256,wind:.89,recovery:1.23,damage:27},
  crush:{reach:204,wind:1.17,recovery:1.64,damage:38},
  dash:{reach:176,wind:.85,recovery:1.28,damage:30}
}
// Each shrine offers one row. Players keep their two choices until the run ends.
const skills=[
  {name:'Frenzy',gain:'Strikes deal 56 damage instead of 39',cost:'Heavy damage falls from 87 to 65',hit:56,heavy:65},
  {name:'Sunder',gain:'Heavy damage rises from 87 to 120',cost:'Heavy attacks cost 40 stamina instead of 34',heavy:120,heavyCost:40},
  {name:'Blood Pact',gain:'Recover 5 HP per enemy hit',cost:'Carry 2 flasks instead of 3',drain:5,flasks:2},
  {name:'Fleetfoot',gain:'Rolls cost 12 stamina instead of 23',cost:'Flasks heal 32 HP instead of 48',rollCost:12,heal:32},
  {name:'Ironhide',gain:'Take 25% less damage',cost:'Recover 24 stamina per second instead of 31',incoming:.75,regen:24},
  {name:'Overdrive',gain:'Recover 46 stamina per second instead of 31',cost:'Take 20% more damage',regen:46,incoming:1.2}
]
const shrineX=1650
const guards=[
  {name:'Hollow',hp:78,speed:158,reach:123,wind:.78,damage:12},
  {name:'Warden',hp:150,speed:113,reach:157,wind:1.07,damage:21},
  {name:'Tide Witch',hp:105,speed:87,reach:96,wind:1.25,damage:20,cast:'hex',range:546},
  {name:'Bell Ghost',hp:95,speed:135,reach:215,wind:.94,damage:17,cast:'haunt',range:390},
  {name:'Ash Dragon',hp:285,speed:157,reach:425,wind:1.32,damage:29,cast:'breath',range:388}
]
// Enemy order is also checked by the receiving client.
const roads=[
  [[0],[0,1]], [[2],[0,2]], [[1],[0,4]], [[3],[2,3]]
]
function fighter(x){
  return {x,echo:false,skills:[],hp:100,st:100,flasks:3,dir:1,move:0,step:0,a:'',t:0,regen:0,flash:0,revive:0}
}
function newBattle(count,id=0,path=false){
  if(!validBoss(id))id=0
  const max=Math.round(roster[id].hp*(count===2?1480/900:1))
  const g={path,road:0,choosing:false,enemies:[],bossStart:0,time:0,reviveCooldown:0,waves:[],players:count===1?[fighter(345)]:[fighter(280),fighter(410)],
    boss:{...fighter(1040),id,marks:[],dir:-1,hp:max,max,index:0,phase:1,cool:1.2,poise:0},
    result:'',events:[],serial:0}
  if(path)startRoad(g,1)
  return g
}
function startRoad(g,road){
  g.road=road
  g.enemies=roads[g.boss.id][road-1].map((kind,i)=>{
    const x=i?1200:760
    const max=Math.round(guards[kind].hp*(g.players.length===2?1.6:1))
    return {...fighter(x),kind,max,hp:max,dir:-1,awake:false}
  })
  g.players.forEach((p,i)=>p.x=145+i*115)
}
function validSkill(id,row){
  return Number.isInteger(id)&&id>=row*3&&id<row*3+3
}
function takeSkill(g,index,id){
  const p=g.players[index]
  if(!g.choosing||!p||p.skills.length!==g.road-1||!validSkill(id,g.road-1))return
  p.skills.push(id)
  if(g.players.some(q=>q.skills.length<g.road))return
  const next=g.road===1?2:0
  const fresh=newBattle(g.players.length,g.boss.id)
  fresh.players.forEach((q,i)=>{
    q.skills=g.players[i].skills
    q.echo=g.players[i].echo
    q.flasks=skills[q.skills[0]].flasks??3
  })
  if(next)startRoad(fresh,next)
  Object.assign(g,fresh,{path:true,time:g.time,bossStart:g.time,serial:g.serial})
  for(const p of g.players)eventAt(g,'heal',p.x)
}
function closest(from,list){
  return list.reduce((a,p)=>Math.abs(p.x-from.x)<Math.abs(a.x-from.x)?p:a)
}
function guardStep(g,b,dt){
  if(!b.hp)return
  const alive=g.players.filter(p=>p.hp)
  if(!alive.length)return
  const target=closest(b,alive),dist=Math.abs(target.x-b.x),spec=guards[b.kind]
  b.t+=dt;b.move=0;b.flash=Math.max(0,b.flash-dt)
  if(!b.a){
    b.dir=Math.sign(target.x-b.x)||b.dir
    if(dist<Math.max(500,spec.range||0))b.awake=true
    if(!b.awake)return
    if(dist>(spec.range??spec.reach-25)){
      b.move=b.dir;b.step+=dt*10;b.x+=b.dir*spec.speed*dt
      return
    }
    b.a=spec.cast||'cut';b.t=0
    if(b.a==='hex')b.marks=alive.map(p=>p.x)
    if(b.a==='haunt'){
      eventAt(g,'vanish',b.x)
      const behind=target.x+b.dir*134
      b.x=behind<65||behind>shrineX-65?target.x-b.dir*134:behind
      b.dir=Math.sign(target.x-b.x)
    }
    eventAt(g,spec.cast||'wind',b.x)
  }else if(b.a==='hurt'){
    // Leave enough time to follow an interrupted haunt with a second swing.
    if(b.t>(b.kind===3?.94:.38))b.a=''
  }else{
    if(b.t>=spec.wind&&b.t-dt<spec.wind){
      if(b.a==='hex'){
        for(const x of b.marks)eventAt(g,'surge',x)
      }else eventAt(g,'slam',b.x+b.dir*80)
      for(const p of alive){
        const d=(p.x-b.x)*b.dir
        const hit=b.a==='hex'?b.marks.some(x=>Math.abs(x-p.x)<=spec.reach)
          :d>=(b.a==='breath'?0:-28)&&d<=spec.reach
        if(hit)hurt(g,p,spec.damage,b.dir)
      }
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
  const offense=skills[p.skills[0]],defense=skills[p.skills[1]]
  p.flash=Math.max(0,p.flash-dt)
  p.move=0
  if(!p.hp)return
  p.t+=dt
  p.regen-=dt
  if(p.regen<=0)p.st=Math.min(100,p.st+(defense?.regen??31)*dt)
  if(p.t>=actionTimes[p.a])p.a=''
  if(!p.a){
    p.dir=foes.length?Math.sign(closest(p,foes).x-p.x)||p.dir:input.move||p.dir
    const a=input.action
    const cost=(a==='heavy'?offense?.heavyCost:a==='roll'?defense?.rollCost:null)??costs[a]
    if(a && cost<=p.st && (a!=='heal'||(p.flasks&&p.hp<100))){
      p.a=a;p.t=0;p.st-=cost;p.regen=actionTimes[a]+.12
      if(a==='roll')p.dir=input.move||-p.dir
      if(a==='heal')p.flasks--
      if(a==='roll')eventAt(g,'roll',p.x)
    }else{
      p.move=input.move
      p.step+=dt*13*p.move*p.dir
      p.x+=dt*276*p.move
    }
  }
  if(p.a==='roll'){
    p.x+=p.dir*dt*665*Math.sin(Math.PI*p.t/.53)
  }else if(p.a==='heal'){
    if(p.t>=.76&&p.t-dt<.76){
      p.hp=Math.min(100,p.hp+(defense?.heal??48));eventAt(g,'heal',p.x)
    }
  }else if(p.a==='hit'||p.a==='heavy'){
    const heavy=p.a==='heavy',impact=heavy?.51:.205
    if(p.t<impact&&p.t>impact-.12)p.x+=dt*p.dir*215
    if(p.t>=impact&&p.t-dt<impact){
      eventAt(g,'swing',p.x)
      for(const b of foes){
        const dist=(b.x-p.x)*p.dir
        if(dist< -40||dist>(heavy?189:166))continue
        const dmg=(heavy?(offense?.heavy??87):(offense?.hit??39))+(p.echo?30:0)
        if(p.echo){p.echo=false;eventAt(g,'chime',b.x)}
        if(offense?.drain&&p.hp<100&&b.hp){
          const gain=Math.min(100-p.hp,offense.drain)
          p.hp+=gain
          eventAt(g,'drain',p.x,gain)
        }
        b.hp=Math.max(0,b.hp-dmg);b.flash=.135
        eventAt(g,'strike',b.x,dmg)
        if(g.road){
          if(!b.kind||(heavy&&b.kind!==4)){b.a='hurt';b.t=0;b.move=0}
          continue
        }
        b.poise+=heavy?32:9
        if(b.poise>=100&&b.a!=='rage'){
          b.poise=0;b.a='stun';b.t=0;b.move=0
          eventAt(g,'break',b.x)
        }
      }
    }
  }
  const b=foes.length&&closest(p,foes)
  if(b&&p.a!=='roll'&&Math.abs(b.x-p.x)<57){
    const side=Math.sign(p.x-b.x)||-p.dir
    p.x=b.x+side*57
  }
  p.x=clamp(p.x,55,g.road?shrineX:1345)
}
function hurt(g,p,damage,dir){
  if(!p.hp||p.a==='hurt')return
  if(p.a==='roll'&&p.t<.415){
    if(g.path&&p.t<=.15&&!p.echo){
      p.echo=true
      eventAt(g,'resonance',p.x)
    }else eventAt(g,'evade',p.x)
    return
  }
  damage=Math.round(damage*(skills[p.skills[1]]?.incoming??1))
  p.hp=Math.max(0,p.hp-damage)
  p.a='hurt';p.t=0;p.flash=.26;p.x=clamp(p.x+dir*68,55,g.road?shrineX:1345)
  eventAt(g,'wound',p.x,damage)
}
function waveStep(g,dt){
  for(const w of g.waves){
    w.delay-=dt
    if(w.delay>0)continue
    w.x+=w.dir*388*dt
    g.players.forEach((p,i)=>{
      if(!w.hits.includes(i)&&Math.abs(p.x-w.x)<31){
        w.hits.push(i)
        hurt(g,p,22,w.dir)
      }
    })
  }
  g.waves=g.waves.filter(w=>w.x>0&&w.x<1400)
}
function bossStep(g,dt){
  const b=g.boss,alive=g.players.filter(p=>p.hp)
  const target=closest(b,alive)
  const distance=Math.abs(target.x-b.x)
  b.move=0;b.t+=dt;b.cool-=dt;b.flash=Math.max(0,b.flash-dt)
  if(b.hp<=b.max*.5&&b.phase===1){
    b.phase=2;b.a='rage';b.t=0;b.poise=0;eventAt(g,'rage',b.x)
  }
  if(b.a==='rage'||b.a==='stun'){
    if(b.t>1.7){b.a='';b.cool=.22}
    return
  }
  if(!b.a){
    b.dir=Math.sign(target.x-b.x)||b.dir
    const profile=roster[b.id],pattern=profile.pattern
    let next=pattern[b.index%pattern.length]
    if(distance>355&&g.time-g.bossStart>5&&!attacks[next].range)next=b.id===1?'frost':b.id===3?'blink':'dash'
    if(b.cool<=0&&distance<=(attacks[next].range??(next==='dash'?560:attacks[next].reach-55))){
      b.a=next;b.t=0;b.index++
      b.wind=attacks[next].wind*(b.phase===2?.8:1)
      b.travel=next==='dash'?Math.min(430,Math.max(0,distance-76)):0
      if(next==='frost'){
        b.marks=alive.flatMap(p=>b.phase===1?[p.x]:[p.x,p.x-305,p.x+305]).filter(x=>x>0&&x<1400)
      }
      if(next==='blink'){
        eventAt(g,'vanish',b.x)
        let dest=target.x+b.dir*147
        if(dest<110||dest>1290)dest=target.x-b.dir*147
        b.x=dest;b.dir=Math.sign(target.x-dest)
      }
      eventAt(g,'wind',b.x)
    }else if(distance>133){
      b.move=b.dir;b.step+=dt*6;b.x+=b.dir*dt*(profile.speed+(b.phase===2?42:0))
    }
    return
  }
  const atk=attacks[b.a],t=b.t-b.wind
  if(b.a==='dash'&&t>=-.25&&t<0)b.x=clamp(b.x+b.dir*b.travel*dt*4,110,1290)
  if(t>=0&&t-dt<0){
    if(b.a==='frost'){
      for(const x of b.marks)eventAt(g,'ice',x)
    }else eventAt(g,'slam',b.x+b.dir*110)
    if(b.a==='quake'){
      for(let j=0;j<b.phase;j++)for(const dir of [-1,1]){
        g.waves.push({x:b.x,dir,delay:j*.85,hits:[]})
      }
    }
    for(const p of alive){
      const d=(p.x-b.x)*b.dir
      const hit=b.a==='frost'?b.marks.some(x=>Math.abs(x-p.x)<=atk.reach)
        :d<=atk.reach&&d>=-(b.a==='quake'?atk.reach:b.a==='crush'?112:40)
      if(hit)hurt(g,p,atk.damage,Math.sign(p.x-b.x))
    }
  }
  if(b.id===3&&b.phase===2&&['cleave','blink'].includes(b.a)&&t>.2){
    b.a='echo';b.t=0;b.wind=attacks.echo.wind;b.dir=Math.sign(target.x-b.x)||b.dir
    eventAt(g,'wind',b.x);return
  }
  if(t>atk.recovery*(b.phase===2?.77:1)){b.a='';b.cool=.13}
}
function tick(g,inputs,dt){
  if(g.result||g.choosing)return
  g.time+=dt
  g.players.forEach((p,i)=>playerStep(g,p,inputs[i],dt))
  if(g.road){
    for(const b of g.enemies)guardStep(g,b,dt)
    if(!g.enemies.some(b=>b.hp)&&g.players.some(p=>p.hp&&p.x>=shrineX-60))g.choosing=true
  }else{
    if(!g.boss.hp){g.result='win';return}
    if(g.time-g.bossStart>1)bossStep(g,dt)
    waveStep(g,dt)
  }
  if(!g.players.some(p=>p.hp)){g.result='loss';return}
  g.reviveCooldown=Math.max(0,g.reviveCooldown-dt)
  for(const p of g.players){
    if(p.hp||g.reviveCooldown>0)continue
    const ally=g.players.find(other=>other.hp)
    if(Math.abs(ally.x-p.x)<108&&!ally.a){
      p.revive+=dt
      if(p.revive>=1.5){p.hp=45;p.a='';p.revive=0;g.reviveCooldown=6;eventAt(g,'heal',p.x)}
    }else p.revive=0
  }
}
