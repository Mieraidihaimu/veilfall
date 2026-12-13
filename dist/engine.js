const world=document.getElementById('world')
function makeEngine(){
  const T=THREE,{part,group,knight,dragon,batch,smooth}=sculpture
  const renderer=new T.WebGLRenderer({canvas:world,alpha:true,antialias:true,powerPreference:'high-performance'})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1,.13,88)
  const sun=new T.DirectionalLight(0xffe7cc,2.25),rim=new T.DirectionalLight(0x88c8ff,2.6)
  sun.position.set(12,9,4);rim.position.set(-5,4,-5)
  sun.target.position.set(7,0,0);scene.add(sun.target)
  sun.castShadow=true
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  Object.assign(sun.shadow.camera,{left:-13,right:13,bottom:-14,top:14,near:.1,far:33})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1024,1024)
  sun.shadow.bias=-.00065;sun.shadow.normalBias=.023
  const light=new T.PointLight(0xffc484,6,6)
  scene.add(sun,rim,light,new T.HemisphereLight(0xd6e7ff,0x927685,1.35))
  let bursts=[],numbers=[],eventIndex=0
  let key='',dispose,rigs,people,moving,sites,stage
  let lastTime=0,width,height,trackX,trackZ,zoom,start,screenTime=0
  const floorFx=[],translucent=new Map()
  function area(type,color,x,z,w,d,rotation=0,opacity=.48){
    const index=area.used++
    if(!floorFx[index]){
      const mesh=new T.Mesh()
      scene.add(mesh)
      floorFx.push(mesh)
    }
    const mesh=floorFx[index],id=color+opacity
    if(!translucent.has(id))translucent.set(id,new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}))
    mesh.material=translucent.get(id)
    mesh.geometry=type==='disk'?circle:plane
    mesh.position.set(x,.049+.001*index,z)
    mesh.rotation.set(-PI/2,rotation,0,'YXZ')
    mesh.scale.set(w,d,1)
    mesh.visible=true
  }
  const plane=new T.PlaneGeometry(),circle=new T.CircleGeometry(1,40)
  function warning(b,boss){
    const atk=boss?attacks[b.a]:guards[b.kind]
    if(!atk||!boss&&b.a!==(atk.cast||'cut'))return
    const wind=boss?b.wind:atk.wind,age=b.t-wind
    if(age>.23)return
    const size=clamp(b.t/wind,0,1),r=atk.reach/100
    if(['frost','hex','quake'].includes(b.a)){
      const quake=b.a==='quake'
      for(const [i,m] of (quake?[b.x]:b.marks).entries()){
        const x=m/100,z=(quake?b.z:b.depths[i])/100
        area('disk',quake?'#ff5421':'#1adbef',x,z,r,r)
        area('disk','#f9eeaa',x,z,size*r,size*r,0,age>=0?.88:.34)
      }
      return
    }
    const from=b.a==='breath'?0:boss?b.a==='crush'?-1.12:-.4:-.28
    const length=r-from+(b.a==='dash'?b.travel*.01*clamp(-age/.25,0,1):0)
    const angle=Math.atan2(b.dir,b.dz),wide=boss||b.kind===4?2.5:1.66
    const band=(offset,d,color,opacity)=>area('box',color,b.x/100+offset*b.dir,b.z/100+offset*b.dz,wide,d,angle,opacity)
    band(from+length/2,length,'#f12e13',.52)
    band(from+length*size,.085,'#ffefa4',.94)
    if(age>=0)band(from+length/2,length,b.a==='breath'?'#ff9018':'#ffdb8a',.61)
  }
  function setup(g,preview,t){
    const id=g.boss.id
    key=[id,g.road,g.players.length,preview].join()
    start=t;trackX=null
    bursts=[];numbers=[];eventIndex=0
    dispose?.();moving?.dispose()
    dispose=preview?null:buildRealm(g,scene)
    scene.fog=new T.Fog(['#778fb1','#84cef4','#a34a2c','#8464ac'][id],10,36)
    rim.color.set(roster[id].light)
    world.style.backgroundImage=preview?'none':'linear-gradient(transparent 6%, '+scene.fog.color.getStyle()+' 54%, #0b0f21 98%),url("'+arenas[id].src+'")'
    const root=group()
    rigs=[]
    function add(role,kind,cloth,scale){
      const model=role==='guard'&&kind===4?dragon(root):knight(root,role,kind,cloth)
      const echo=part(root,'ring','!#ffda80',0,0,0,.7)
      const sparks=Array.from({length:10},(_,i)=>part(root,'gem',i%2?'!#ff9d47':'!#fff2ab',0,0,0,.1))
      rigs.push({model,role,kind,scale,echo,sparks})
    }
    g.players.forEach((p,i)=>add('player',i,i?'#1163ae':'#a9102c',1))
    if(!preview){
      if(g.road)g.enemies.forEach(b=>add('guard',b.kind,['#4b394a','#805439','#116363','#9486d2','#823321'][b.kind],[.86,1.05,1.04,.94,1.13][b.kind]))
      else add('boss',id,['#562944','#3a92bf','#9c3213','#763697'][id],[1.54,1.45,1.73,1.61][id])
    }
    sites=[]
    if(!preview&&g.road){
      for(const point of [...g.site.seals,g.site.altar,{x:shrineX,z:0}]){
        const node=group(root,point.x/100,0,point.z/100)
        const ring=part(node,'ring','!#efc167',0,.7,0,.467)
        const jewel=part(node,'gem','!#fff0ad',0,.71,0,.153,.377,.153)
        const halo=part(node,'ring','!#9cfff4',0,.064,0,.692,.692,.33,PI/2)
        sites.push({node,ring,jewel,halo})
      }
    }
    stage=[]
    for(let i=0;i<64;i++)stage.push(part(root,i%2?'gem':'spike','!'+(id===1?'#affaff':id===3?'#e9bcff':id===2?'#ffbb48':'#ffe194'),0,-100,0,.091))
    moving=batch(root,scene,true)
  }
  function project(x,y,z){
    const p=new T.Vector3(x,y,z).project(camera)
    return [(1+p.x)*W/2,(1-p.y)*H/2]
  }
  function render(g,me,t,preview=false){
    const id=g.boss.id
    if(key!==[id,g.road,g.players.length,preview].join()||(!preview&&g.time<lastTime))setup(g,preview,t)
    lastTime=g.time
    const w=preview?430:W,h=preview?530:H
    if(w!==width||h!==height){
      width=w;height=h
      renderer.setPixelRatio(Math.min(1.65,dpr,1800/Math.max(w,h)))
      renderer.setSize(w,h,false)
      camera.aspect=w/h;camera.updateProjectionMatrix()
    }
    const dt=clamp(t-screenTime,0,.1)
    screenTime=t
    const p=g.players[me],b=g.boss
    const solo=g.players.length===1
    people=preview?[p]:g.players.concat(g.road?g.enemies:[b])
    const finish=g.result?smooth(1-(curtain-t*1000)/1350):0
    const intro=preview||g.result?0:1-smooth((t-start)/1.68)
    const fury=!g.road&&b.a==='rage'?sin(PI*b.t/1.7):0
    const view=preview?0:Math.min(1,1.5/camera.aspect)
    const front=g.enemies.filter(e=>e.hp&&e.x>p.x)
    const lead=front.length?clamp((closest(p,front).x-p.x)/200,1.05,W<H?3.08:1.78):1.22
    const targetX=g.road?p.x/100+(Math.abs(p.z)<230?lead:0):(p.x+b.x)/200
    const targetZ=g.road?p.z/100:(p.z+b.z)/200
    const wide=g.road?10.9:Math.max(9.8,Math.abs(p.x-b.x)/100+5.25)
    const distance=preview?4.28:Math.max(g.road?10.1:10.9,wide/(.61*Math.max(g.road?.66:.46,camera.aspect)))
    const blend=trackX===null?1:1-Math.exp(-dt*7.5)
    trackX=trackX===null?targetX:trackX+(targetX-trackX)*blend
    trackZ=blend===1?targetZ:trackZ+(targetZ-trackZ)*blend
    zoom=blend===1?distance:zoom+(distance-zoom)*blend
    const x=trackX*(1-fury*.44)+b.x/100*fury*.44
    const exploring=g.road?smooth((Math.abs(p.z)-60)/300):0
    const angle=.286-.211*finish+.113*view+.24*exploring-.16*intro-.147*fury
    const radius=zoom*(1-.18*intro-.18*fury-.29*finish)
    const spin=finish*.49+intro*(g.road?-.44:.42)
    const y=.85+(g.road?0:.26)
    camera.position.set(x+radius*cos(angle)*sin(spin),y+radius*sin(angle),trackZ+radius*cos(angle)*cos(spin))
    camera.lookAt(x,y,trackZ)
    if(preview){camera.position.set(0,1.22,4.26);camera.lookAt(0,1.02,0)}
    scene.fog.near=Math.max(9,radius+1)
    scene.fog.far=scene.fog.near+24
    camera.updateMatrixWorld()
    area.used=0
    let shardCount=0
    function shard(x,y,z,r,h,angle=0){
      const o=stage[shardCount++]
      if(!o)return
      o.position.set(x,y,z);o.scale.set(r,h,r);o.rotation.set(angle,0,angle*.32)
    }
    for(const e of g.events){
      if(e.id<=eventIndex)continue
      eventIndex=e.id
      if(!['strike','wound','break','evade','drain','heal','resonance','chime'].includes(e.type))continue
      const victim=people.reduce((a,q)=>Math.abs(q.x-e.x)<Math.abs(a.x-e.x)?q:a)
      const color=e.type==='wound'?'#ff8573':['drain','heal'].includes(e.type)?'#abffba':'#ffdf93'
      const label=e.n?((e.type==='drain'?'+':'')+e.n):({evade:'Evaded',break:'Stagger',resonance:'Echo'})[e.type]
      if(label)numbers.push({x:e.x*.01,z:victim.z*.01,t,label,color})
      if(e.type==='strike'||e.type==='break')bursts.push({x:e.x*.01,z:victim.z*.01,t})
    }
    numbers=numbers.filter(q=>t-q.t<.79)
    bursts=bursts.filter(q=>t-q.t<.42)
    for(const wave of g.waves)if(wave.delay<=0){
      for(let j=0;j<15;j++){
        const h=.39+.22*sin(t*14+j*6.5)
        shard(wave.x/100,h*.45,j*.58-4,.194,h*1.7,-.29)
      }
    }
    for(const actor of people){
      if(!actor.hp)continue
      const age=actor.t-(actor.wind||guards[actor.kind]?.wind)
      if(age<0||age>.43)continue
      if(actor.a==='frost'||actor.a==='hex')actor.marks.forEach((m,i)=>{
        for(let j=0;j<8;j++){
          const h=(1.26+.63*sin(j*24))*sin(age/.43*PI)
          shard(m*.01+.56*sin(j*1.54),h*.54,actor.depths[i]*.01+.56*cos(j*1.54),.138,h*1.74,.34*cos(j))
        }
      })
      if(actor.a==='breath')for(let j=0;j<38;j++){
        const d=j*.11,v=sin(j*13+t*16)*.94
        const h=(1.35+v*.68)*sin(age/.43*PI)
        shard(actor.x/100+actor.dir*d-actor.dz*v,.38,actor.z/100+actor.dz*d+actor.dir*v,.24,h,.43*sin(j))
      }
    }
    for(const q of bursts)for(let j=0;j<11;j++){
      const a=t-q.t,r=a*3.37
      shard(q.x+r*sin(j*2.4),.94+a*(j%4+1)-a*a*8,q.z+r*cos(j*2.4),.034,.19,j*5+a*6)
    }
    for(let n=shardCount;n<stage.length;n++)stage[n].position.y=-100
    for(let i=0;i<rigs.length;i++){
      const actor=people[i],{model,role,kind,scale,echo,sparks}=rigs[i]
      const boss=role==='boss',guard=role==='guard'
      const wind=boss&&attacks[actor.a]?actor.wind:guard&&actor.a&&actor.a!=='hurt'?guards[kind].wind:actor.a==='hit'?.205:actor.a==='heavy'?.51:0
      const x=actor.x/100,z=actor.z/100
      const show=actor.hp||role==='player'||boss
      model.root.position.set(x,show?0:-100,z)
      model.root.scale.setScalar(scale*(actor.a==='blink'&&actor.t<.2?.23+actor.t*3.85:1))
      const facing=preview?previewYaw-.36+sin(t*.6)*.31:Math.atan2(actor.dir,actor.dz)
      const turn=facing-model.root.rotation.y
      model.root.rotation.y+=Math.atan2(sin(turn),cos(turn))*(blend===1?1:1-Math.exp(-dt*24))
      if(actor.hp)rigs[i].fell=null
      else rigs[i].fell??=t
      model.pose(actor,t,wind,smooth((t-(rigs[i].fell??t))/.93))
      echo.position.set(x,actor.echo||boss&&fury?1.65*scale:-100,z)
      echo.rotation.set(0,t*2,.4)
      const breath=actor.a==='breath'&&wind&&actor.t>wind&&actor.t<wind+.39
      const fire=boss&&!actor.hp||actor.flash>0||breath||actor.a==='heal'||boss&&fury||wind&&Math.abs(actor.t-wind)<.115
      sparks.forEach((o,j)=>{
        const a=j*.628+t*7,d=breath?j*.4:scale*.67
        o.position.set(x+(breath?actor.dir:sin(a))*d,fire&&show?.82*scale+.59*sin(j*39+t*9):-100,z+(breath?actor.dz:cos(a))*d)
        o.scale.setScalar(breath?.28:.048);o.scale.y*=breath?2.37:3
      })
      if(!show)continue
      if(!preview){
        area('disk','#070919',x,z,.52*scale,.34*scale,0,.49)
        area('disk','#070919',x-.15,z-.04,.81*scale,.46*scale,0,.19)
        if(actor.hp&&(guard||boss))warning(actor,boss)
      }
    }
    sites.forEach(({node,ring,jewel,halo},i)=>{
      const active=i===3?!g.enemies.some(b=>b.hp):i===2?g.lit===3:!(g.lit&(1<<i))
      const taken=i<3&&(i===2?g.lit===7:g.lit&(1<<i))
      node.scale.setScalar(i===3?1.42:1)
      jewel.rotation.y=t*1.8
      jewel.position.y=active?.82+.118*sin(t*2):-10
      ring.position.y=active?jewel.position.y:.13
      ring.rotation.set(active?0:PI/2,active?t*.93:0,0)
      halo.position.y=taken?.11:-10
    })
    for(const wave of g.waves)if(wave.delay<=0)area('box','#ff8019',wave.x*.01,0,.64,8.6,0,.93)
    for(let i=area.used;i<floorFx.length;i++)floorFx[i].visible=false
    light.position.set(p.x/100,2.36,p.z/100+.52)
    light.intensity=p.flash?12:4
    moving.update()
    renderer.render(scene,camera)
    if(preview||g.result)return
    c.save()
    c.globalCompositeOperation='lighter'
    const lampColor=['#ff9320','#57f7ff','#ff5900','#d99afc'][id]
    const shine=(x,y,z,r,color)=>{
      const [u,v]=project(x,y,z)
      if(u>0&&u<W&&v>0&&v<H)glow(u,v,r,color)
    }
    if(g.road){
      const {side,x}=g.site
      for(const sign of [-1,1]){
        for(const d of [2.58,5.84])shine(x/100+sign*1.45,.88,d*side,32,lampColor+'ab')
        for(let i=1;i<17;i+=2.6)if(Math.abs(i-x/100)>1.84||sign!==side)shine(i,.69,sign*2.36,28,lampColor+'af')
      }
      for(const {node,jewel} of sites)if(jewel.position.y>0)shine(node.position.x,.84*node.scale.y,node.position.z,56,'#ffbc38aa')
    }else{
      for(const s of [-1,1])for(let i=0;i<6;i++)shine(.48+i*2.61,.88,s*4.13,33,lampColor+'c0')
      shine(b.x/100,2.36,b.z/100,fury?330:90,lampColor+(fury?'bc':'4d'))
    }
    for(const q of people)if(q.hp&&q.flash)shine(q.x/100,1,q.z/100,115,'#fff5c9ab')
    c.restore()
    for(const q of people){
      const wind=q.a==='hit'?.205:q.a==='heavy'?.51:attacks[q.a]?q.wind:0
      if(!wind||q.t<wind-.09||q.t>wind+.14)continue
      const phase=clamp((q.t-wind+.09)/.23,0,1)
      const r=q===b?2.26:1.69
      const arc=[]
      for(let k=0;k<14;k++){
        const angle=Math.atan2(q.dir,q.dz)-.86+1.7*phase-k*.082
        arc.push(...project(q.x/100+r*sin(angle),.92+.42*(1-phase)+k*.014,q.z/100+r*cos(angle)))
      }
      c.globalAlpha=sin(PI*phase)
      path(arc,null,'#ffcc7770',10);path(arc,null,'#ffffd6',2)
      c.globalAlpha=1
    }
    for(const q of numbers){
      const age=t-q.t
      const [u,v]=project(q.x,2.12+age*1.94,q.z)
      c.globalAlpha=clamp((.79-age)*5,0,1)
      textAt(q.label,u+14,v,clamp(W*.024,19,33),q.color)
      c.globalAlpha=1
    }
    const size=Math.max(12,Math.min(18,W/70))
    people.forEach((actor,i)=>{
      const rig=rigs[i]
      const [x,y]=project(actor.x/100,rig.scale*(rig.kind===4?3.12:2.37),actor.z/100)
      if(rig.role==='guard'&&actor.hp){
        const spec=guards[actor.kind]
        const top=Math.max(y,size+14)
        textAt(spec.name,x,top-8,size)
        bar(x-38,top,76,4,actor.hp/actor.max,'#ef7054')
      }
      if(rig.role==='boss'&&attacks[actor.a]&&actor.t<actor.wind)textAt(actor.a,x,y,size+3,'#ffdb93')
      if(rig.role==='player'&&!solo)textAt(actor.hp?(me===i?'YOU':'ALLY'):'Revive '+Math.round(actor.revive/1.5*100)+'%',x,y,size)
    })
    sites.forEach(({node},i)=>{
      const [x,y]=project(node.position.x,i===3?2.3:1.65,node.position.z)
      if(i===3||Math.abs(p.z)>320)textAt(i===3?(g.enemies.some(b=>b.hp)?'Sealed':'Shrine'):i===2?(g.lit===7?'Recovered':'Reliquary'):(g.lit&(1<<i)?'Lit':g.boss.id===1&&g.hold[i]?Math.floor(g.hold[i]*100)+'%':'Seal'),x,y,size,'#ffe7ac')
    })
  }
  return {render,dispose(){dispose?.();moving?.dispose();renderer.dispose()}}
}
