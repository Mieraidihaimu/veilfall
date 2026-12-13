let engine,disabled3D=false
const previewGame=newBattle(1)
previewGame.players[0].x=0
function startEngine(){
  if(engine||disabled3D)return
  try{engine=makeEngine()}catch(e){
    disabled3D=true
    console.warn('3D unavailable',e)
    notify('WebGL unavailable. Using tactical view.')
  }
}
function routeMap(g,me){
  const p=g.players[me],site=g.site
  const compact=W<720||H<540
  const s=Math.min(compact?.078:.122,W*.35/1700)
  const x=W-1700*s-W*.035,y=compact?67:H-1480*s-62
  const z0=y+(site.side===1?260:1120)*s
  c.save()
  c.translate(x,z0);c.scale(s,s)
  c.lineWidth=9;c.strokeStyle='#cead75'
  const region=(x,z,w,d)=>{
    c.fillStyle='#060e1bd9';c.fillRect(x,z,w,d);c.strokeRect(x,z,w,d)
  }
  region(0,-225,1700,450)
  region(site.x-125,site.side<0?-650:225,250,425)
  region(site.x-420,site.side<0?-1080:650,840,430)
  const dot=(point,color,r)=>oval(point.x,point.z,r,r,color,'#1d0f19')
  dot({x:shrineX-45,z:0},'#ffd880',61)
  site.seals.forEach((q,i)=>dot(q,g.lit&(1<<i)?'#84eec6':'#efa444',47))
  dot(site.altar,g.lit===7?'#83ffe0':'#fff4ad',50)
  for(const e of g.enemies)if(e.hp)dot(e,'#ff5252',47)
  g.players.forEach((q,i)=>dot(q,i===me?'#ffffff':'#67d9ff',60))
  c.restore()
  const near=Math.abs(p.z)>234
  const trial=['Light both seals','Stand still on each seal','Heavy attack on each seal',g.lit?'Next seal · '+Math.max(0,g.deadline-g.time).toFixed(1)+'s':'Light both within 4s'][g.boss.id]
  const tip=near?(g.lit===7?'Return to the causeway':g.lit===3?'Approach the reliquary':trial):(site.side<0?'↑ ':'↓ ')+vaults[site.index][0]
  textAt(tip,x+850*s,y+1380*s+12,compact?11:15,'#ffe5aa')
}
function combatEvents(g){
  for(const e of g.events){
    if(e.id<=lastEvent)continue
    lastEvent=e.id
    if(e.type==='rage')speak('rage'+g.boss.id)
    if(e.type!=='discovery')soundEffect(e.type)
  }
}
function tactical(g,me){
  const width=Math.min(W*.91,H*1.08),scale=width/1700
  const center=g.road?g.site.side*425:0
  c.save();c.translate(W/2-850*scale,H*.52-center*scale);c.scale(scale,scale)
  function slab(x,z,w,d){
    c.fillStyle='#273343';c.strokeStyle=brass;c.lineWidth=4
    c.fillRect(x,z,w,d);c.strokeRect(x,z,w,d)
  }
  if(g.road){
    const s=g.site
    slab(0,-245,1700,490);slab(s.x-150,s.side<0?-650:240,300,410)
    slab(s.x-440,s.side<0?-1100:615,880,485)
    for(const point of [...s.seals,s.altar,{x:shrineX,z:0}])oval(point.x,point.z,55,55,'#e6b978')
  }else slab(0,-420,1400,840)
  for(const b of (g.road?g.enemies:[g.boss]))if(b.hp){
    oval(b.x,b.z,70,70,'#a6432c')
    textAt(g.road?guards[b.kind].name:roster[b.id].name,b.x,b.z-91,36)
    bar(b.x-65,b.z-74,130,10,b.hp/b.max,'#f86')
    const wind=g.road?guards[b.kind].wind:b.wind
    if(b.a&&b.t<wind)oval(b.x,b.z,100,100,null,'#ffba67')
  }
  g.players.forEach((p,i)=>oval(p.x,p.z,46,46,i===me?'#ffdda3':'#80cbff'))
  c.restore()
}
function present(g,me,t){
  const preview=panel.open&&panel.classList.contains('sheetPanel')
  if(g||preview)startEngine()
  world.hidden=!g||!engine
  if(!g){
    paint(null,0,t)
    if(preview){
      const portrait=el('model'),ctx=portrait.getContext('2d')
      if(engine){
        engine.render(previewGame,0,t,true)
        ctx.clearRect(0,0,430,530);ctx.drawImage(world,0,0,430,530)
      }else{
        const original=c;c=ctx;ctx.setTransform(2.7,0,0,2.7,195,-1180)
        knight(previewGame.players[0],0,t);c=original
      }
    }
    return
  }
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H)
  if(engine)engine.render(g,me,t)
  else tactical(g,me)
  combatEvents(g)
  if(g.result&&curtain){
    const height=H*.105*clamp(1-(curtain-performance.now())/1300,0,1)
    c.fillStyle='#05090e'
    c.fillRect(0,0,W,height);c.fillRect(0,H-height,W,height)
    return
  }
  c.fillStyle=gradient(0,0,0,H,'#010515aa','#02051000','#0000','#0000','#020617ed')
  c.fillRect(0,0,W,H)
  drifting(t,g.boss.id)
  hud(g,me)
  if(g.road)routeMap(g,me)
}
