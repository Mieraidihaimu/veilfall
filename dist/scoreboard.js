// Keep a separate, bounded history for each boss, party size and route.
const sessionRecords=new Map()
function fightTime(seconds){
  const ticks=Math.round(seconds*100)
  const pad=n=>String(n).padStart(2,'0')
  return Math.floor(ticks/6000)+':'+pad(Math.floor(ticks/100)%60)+'.'+pad(ticks%100)
}
function recordKey(id,coop,path=false){
  return 'veilfall.scores.v1.'+(path?'path.':'')+(coop?'coop.':'solo.')+roster[id].name
}
function bossRecord(id,coop,path=false){
  const key=recordKey(id,coop,path)
  if(sessionRecords.has(key))return sessionRecords.get(key)
  try{
    const data=JSON.parse(localStorage.getItem(key))
    const count=n=>Number.isSafeInteger(n)&&n>=0
    if(data&&count(data.wins)&&count(data.losses)&&Array.isArray(data.top)&&
      data.top.length===Math.min(5,data.wins)&&data.top.every(run=>
        Number.isFinite(run.time)&&run.time>0&&count(run.hp)&&count(run.flasks)))return data
  }catch{}
  return {wins:0,losses:0,top:[]}
}
function recordFight(g){
  const id=g.boss.id,coop=g.players.length===2,path=g.path
  if(!validBoss(id)||!Number.isFinite(g.time)||g.time<=0||!['win','loss'].includes(g.result))return false
  const record=bossRecord(id,coop,path)
  let best=false
  if(g.result==='win'){
    const total=field=>g.players.reduce((sum,p)=>sum+p[field],0)
    const run={time:g.time,hp:total('hp'),flasks:total('flasks')}
    best=!record.wins||run.time<record.top[0].time
    record.wins++
    record.top.push(run)
    record.top.sort((a,b)=>a.time-b.time)
    if(record.top.length>5)record.top.pop()
  }else record.losses++
  const key=recordKey(id,coop,path)
  try{localStorage.setItem(key,JSON.stringify(record));sessionRecords.delete(key)}
  catch{sessionRecords.set(key,record)}
  return best
}

function scoreboard(coop=!!game&&mode!=='solo',focusBoss=null,path=game?.path??true){
  const records=roster.map((_,id)=>bossRecord(id,coop,path))
  const rows=records.map(({wins,losses,top},id)=>{
    const boss=roster[id]
    const label='<canvas width="380" height="430" aria-hidden="true"></canvas>'+
      '<span>'+boss.name+'<small>'+boss.title+'</small></span>'
    const name=wins?'<button data-boss="'+id+'" aria-label="'+boss.name+' fastest wins">'+label+'</button>':label
    const best=wins?fightTime(top[0].time):'—'
    return '<tr><th scope="row">'+name+'</th><td>'+wins+'</td><td>'+losses+'</td><td>'+best+'</td></tr>'
  }).join('')
  const modes='<div class="modes"><button aria-pressed="'+!coop+'"><svg><use href="#solo"/></svg>Solo</button>'+
    '<button aria-pressed="'+coop+'"><svg><use href="#host"/></svg>Co-op</button></div>'
  const routes='<div class="modes"><button aria-pressed="'+path+'">Path</button><button aria-pressed="'+!path+'">Boss only</button></div>'
  const hint=records.some(r=>r.wins)?'Select a defeated boss to see your five fastest wins.':'Defeat a boss to set your first time.'
  const local=sessionRecords.size?'Storage unavailable. New results may only last this session.':'Saved in this browser.'
  show('Scoreboard',modes+routes+'<table class="standings"><thead><tr><th>Boss</th><th>Wins</th><th>Losses</th><th>Best time</th></tr></thead><tbody>'+
    rows+'</tbody></table><small>'+hint+' '+local+'</small>'+button('Back','close'),game?checkSummary:home)
  panel.classList.add('scores')
  panel.querySelectorAll('canvas').forEach((node,id)=>portraitFor(node,id))
  panel.querySelectorAll('.modes button').forEach((node,i)=>{
    node.onclick=()=>{
      const party=i<2?!!i:coop,route=i>=2?i===2:path
      scoreboard(party,null,route)
      panel.querySelectorAll('.modes button')[i].focus()
    }
  })
  panel.querySelectorAll('[data-boss]').forEach(node=>{
    const id=Number(node.dataset.boss)
    node.onclick=()=>fastestWins(id,coop,records[id].top,path)
  })
  const active=panel.querySelector('[data-boss="'+focusBoss+'"]')||panel.querySelector('[aria-pressed=true]')
  active.focus()
}
function fastestWins(id,coop,top,path){
  const rows=top.map((run,i)=>'<tr><td>'+(i+1)+'</td><td>'+fightTime(run.time)+'</td><td>'+
    run.hp+'</td><td>'+run.flasks+'</td></tr>').join('')
  show(roster[id].name,'<p>'+(coop?'Co-op':'Solo')+(path?' · Path':' · Boss only')+' · Fastest wins</p>'+
    '<table class="rankings"><thead><tr><th>Rank</th><th>Time</th><th>HP left</th><th>Flasks left</th></tr></thead><tbody>'+
    rows+'</tbody></table>'+(coop?'<small>HP and flasks include both players.</small>':'')+
    button('Back to scoreboard','close'),()=>scoreboard(coop,id,path))
}
