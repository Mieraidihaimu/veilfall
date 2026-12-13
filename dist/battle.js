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
function fighter(x){
  return {x,hp:100,st:100,flasks:3,dir:1,move:0,step:0,a:'',t:0,regen:0,flash:0,revive:0}
}
function newBattle(count,id=0){
  if(!validBoss(id))id=0
  const max=Math.round(roster[id].hp*(count===2?1480/900:1))
  return {time:0,reviveCooldown:0,waves:[],players:count===1?[fighter(345)]:[fighter(280),fighter(410)],
    boss:{...fighter(1040),id,marks:[],dir:-1,hp:max,max,index:0,phase:1,cool:1.2,poise:0},
    result:'',events:[],serial:0}
}
function eventAt(g,type,x,n=0){
  g.events.push({id:++g.serial,type,x,n})
  if(g.events.length>10)g.events.shift()
}
function playerStep(g,p,input,dt){
  const b=g.boss
  p.flash=Math.max(0,p.flash-dt)
  p.move=0
  if(!p.hp)return
  p.t+=dt
  p.regen-=dt
  if(p.regen<=0)p.st=Math.min(100,p.st+31*dt)
  if(p.t>=actionTimes[p.a])p.a=''
  if(!p.a){
    p.dir=Math.sign(b.x-p.x)||p.dir
    const a=input.action
    if(a && costs[a]<=p.st && (a!=='heal'||(p.flasks&&p.hp<100))){
      p.a=a;p.t=0;p.st-=costs[a];p.regen=actionTimes[a]+.12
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
      p.hp=Math.min(100,p.hp+48);eventAt(g,'heal',p.x)
    }
  }else if(p.a==='hit'||p.a==='heavy'){
    const heavy=p.a==='heavy',impact=heavy?.51:.205
    if(p.t<impact&&p.t>impact-.12)p.x+=dt*p.dir*215
    if(p.t>=impact&&p.t-dt<impact){
      const dist=(b.x-p.x)*p.dir
      eventAt(g,'swing',p.x)
      if(dist>=-40&&dist<=(heavy?189:166)){
        const dmg=heavy?87:39
        b.hp=Math.max(0,b.hp-dmg);b.flash=.135
        eventAt(g,'strike',b.x,dmg)
        b.poise+=heavy?32:9
        if(b.poise>=100&&b.a!=='rage'){
          b.poise=0;b.a='stun';b.t=0;b.move=0
          eventAt(g,'break',b.x)
        }
      }
    }
  }
  p.x=clamp(p.x,55,1345)
  if(p.a!=='roll'&&Math.abs(b.x-p.x)<57){
    const side=Math.sign(p.x-b.x)||-p.dir
    p.x=clamp(b.x+side*57,55,1345)
  }
}
function hurt(g,p,damage,dir){
  if(!p.hp||p.a==='hurt')return
  if(p.a==='roll'&&p.t<.415){eventAt(g,'evade',p.x);return}
  p.hp=Math.max(0,p.hp-damage)
  p.a='hurt';p.t=0;p.flash=.26;p.x=clamp(p.x+dir*68,55,1345)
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
  const target=alive.reduce((a,p)=>Math.abs(p.x-b.x)<Math.abs(a.x-b.x)?p:a)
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
    if(distance>355&&g.time>5&&!attacks[next].range)next=b.id===1?'frost':b.id===3?'blink':'dash'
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
  if(g.result)return
  g.time+=dt
  g.players.forEach((p,i)=>playerStep(g,p,inputs[i],dt))
  if(!g.boss.hp){g.result='win';return}
  if(g.time>1)bossStep(g,dt)
  waveStep(g,dt)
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
