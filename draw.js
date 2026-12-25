const arenas=['arena.jpg','choir.jpg','gates.jpg','hour.jpg','orchard.jpg','realms.jpg','orchard.jpg','realms.jpg','gates.jpg'].map(src=>{
  const img=new Image()
  img.src=src
  return img
})
// Height of the walkable ledge in each painting.
const ledges=[.78,.81,.787,.797,.807,.807,.81,.787,.797]
// The second panorama of each atlas is used on the return journey.
const lowerPlate=[6,7,8]
const PI=Math.PI,sin=Math.sin,cos=Math.cos
function path(points,fill,edge,width=1){
  c.beginPath();c.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
}
function oval(x,y,rx,ry,col,edge){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,PI*2)
  if(col){c.fillStyle=col;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=1;c.stroke()}
}
function gradient(x,y,u,v,...colors){
  let g=c.createLinearGradient(x,y,u,v)
  colors.forEach((col,i)=>{
    g.addColorStop(i/colors.length,col)
    g.addColorStop((i+1)/colors.length,col)
  })
  return g
}
function glow(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  const ink=col.slice(0,7)
  for(const [stop,alpha] of [[0,'e0'],[.24,'e0'],[.24,'90'],[.51,'90'],[.51,'48'],[.78,'48'],[.78,'20'],[1,'20']]){
    g.addColorStop(stop,ink+alpha)
  }
  c.save()
  c.globalAlpha*=col.length===9?parseInt(col.slice(7),16)/255:1
  oval(x,y,r,r,g);c.restore()
}
const sparks=Array.from({length:110},()=>[Math.random(),Math.random(),Math.random()])
function drifting(t,id=0){
  c.save()
  for(const [x,y,z] of sparks){
    let px=((x+t*.006*z)%1)*W+sin(t*.4*z+x*9)*18,py=H*(1.08-((y+t*(.008+.01*z))%1)*.9)
    c.globalAlpha=(.18+.22*sin(2*t*z+100*x))*z*Math.min(1,py/H*1.4)
    const ash=id===1?'#9aa4aa':id===3?'#8a7060':'#8a8478'
    oval(px,py,0.7+z*1.1,0.7+z*1.1,ash)
  }
  c.restore()
}
function atmosphere(t){
  c=display
  const w=canvas.width,h=canvas.height
  c.save()
  const fog=c.createLinearGradient(0,h*.18,0,h*.78)
  fog.addColorStop(0,'#0c0d1088')
  fog.addColorStop(.45,'#1a1c2200')
  fog.addColorStop(1,'#090a0c88')
  c.fillStyle=fog
  c.fillRect(0,0,w,h)
  const vig=c.createRadialGradient(w*.5,h*.52,Math.min(w,h)*.28,w*.5,h*.52,Math.max(w,h)*.72)
  vig.addColorStop(0,'#00000000')
  vig.addColorStop(1,'#050608b0')
  c.fillStyle=vig
  c.fillRect(0,0,w,h)
  c.globalAlpha=.07+.03*sin(t*.35)
  c.fillStyle='#c8c2b4'
  for(let i=0;i<18;i++){
    const x=((i*97+t*12)%w),y=((i*53+t*7)%h)
    c.fillRect(x,y,2,2)
  }
  c.restore()
}
const black='#070a11',brass='#c4995c'
function metal(x,r){
  // Keep highlights on the upper left even when the actor turns.
  const sign=c.getTransform().a<0?-1:1
  return gradient(x-r*sign,-r,x+r*sign,r,'#a4b5c1','#728399','#475872','#2a3449','#101321')
}
// Each segment is posed between two joints so the plates move with the limb.
function segment(x,y,u,v,r){
  c.save();c.translate(x,y);c.rotate(Math.atan2(y-v,x-u)+PI/2)
  let h=Math.hypot(x-u,y-v)
  path([-r,-2,0,-r,r,-2,r*.62,h,-r*.65,h],metal(0,r),black,1.7)
  path([-r,0,0,r*.5,r,0],null,brass,1)
  path([-r*.7,h*.78,0,h*.88,r*.7,h*.78],null,'#a8a59c')
  oval(0,h,r*.78,r*.7,metal(0,r),black);c.restore()
}
function leg(side,step,low){
  let foot=side*19+step*21,knee=side*14+10+step*12
  let y= -Math.max(0,Math.abs(step)*8)
  segment(side*7,-59+low,knee,-33+y+low*.48,10)
  segment(knee,-33+y+low*.48,foot,-7+y,8)
  path([foot-7,y-12,foot+5,y-12,foot+16,y-5,foot+16,y,foot-7,y],metal(foot,10),black,2)
}
// Authored keys: windup, weapon arc, compression and torso lean. Impact is
// pinned to the simulation even when phase two shortens the preparation.
function attackPose(t,impact){
  if(!impact)return [0,0,0,0]
  if(t<impact*.28)return [.32,0,6,-.08]
  if(t<impact*.64)return [.75,0,2,-.18]
  if(t<impact-.05)return [1,0,-4,-.29]
  if(t<impact)return [1,.46,-2,-.04]
  if(t<impact+.10)return [1,1,9,.28]
  if(t<impact+.18)return [.72,.78,12,.33]
  if(t<impact+.31)return [.28,.34,5,.16]
  return [0,0,0,0]
}
const stride=[0,.68,1,.65,0,-.68,-1,-.65]
function gait(step){return stride[Math.floor(step*4/PI)%8]}
const tumble=[
  [0,34,.94,.65],[.64,44,.84,.73],[1.45,52,.78,.82],[2.4,53,.76,.76],
  [3.24,54,.75,.73],[4.12,51,.83,.73],[5.18,43,.82,.71],[6.08,35,1,.63]
]
function snap(x){return Math.round(x/unit)*unit}
function knight(p,index,t,stats){
  t=Math.floor(t*8)/8
  const guard=index===-2,warden=guard&&p.kind===1
  const lord=index===-1,id=lord?p.id:0,scale=guard?(warden?1.02:.85):lord?[1.85,1.63,2.02,1.8,1.87,1.84,1.72,1.95,1.8][id]:1.12,roll=p.a==='roll',dead=!p.hp
  const fury=lord&&p.phase===2,lit=guard?'#b07058':lord?roster[id].light:index?'#8aa0a8':'#c8b48a'
  const role=guard||lord?0:p.hero||0
  const cloth=guardCloth[guard&&p.kind]||(id>5?bossCloth[id-6]:null)||(guard?['#0b0c10',warden?'#946733':'#42354b','#17131f']:lord?[['#080810','#311a30','#100a15'],['#072844','#55ccef','#122946'],['#2e0b08','#c04010','#2a120e'],['#120819','#73258f','#0c0913'],['#061b13','#38803b','#152920'],['#533328','#fff5d2','#b58945']][id]:index?['#041623','#198ba9','#09253d']:heroCloth[role])
  let impact=0
  if(guard&&['cut','lunge','volley'].includes(p.a))impact=stats.wind
  else if(lord&&attacks[p.a])impact=p.wind
  else if(p.a==='hit'||p.a==='heavy')impact=p.a==='hit'?.205:.51
  const [charge,swing,compress,lean]=attackPose(p.t,impact)
  c.save();c.translate(snap(p.x),615);c.scale(scale*p.dir,scale)
  oval(0,1,54,6,'#02050bad')
  if(id===1||id===5)c.translate(0,-10+sin(t*3)*5)
  if(id===2||id===7)c.scale(1.22,1)
  if(role===1||role===2)c.scale(1.1,1)
  if(role>2)c.scale(.94,1)
  if(id===3)c.scale(.94,1)
  if(p.a==='blink'&&p.t<.22)c.globalAlpha=.28+p.t*3
  if(dead){c.translate(-12,-19);c.rotate(-1.46);c.globalAlpha=.65}
  if(roll){
    const [turn,lift,sx,sy]=tumble[Math.min(7,Math.floor(p.t*8/actionTimes.roll))]
    c.translate(0,-lift);c.rotate(turn);c.scale(sx,sy);c.translate(0,60)
  }
  const stagger=p.a==='stun'||p.a==='hurt',walk=p.move?gait(p.step):0
  const low=stagger?16:compress+Math.round(sin(t*2.9)*1.7)+Math.abs(walk)*4
  const fire=fury||p.a==='rage'
  if(lord){
    glow(0,-100,100,lit+(fire?'c0':'69'))
    if(id===1){
      for(let i=0;i<7;i++){
        c.save();c.translate(-8,-75);c.rotate(-.22-i*.31+sin(t*2)*.07)
        const length=77+sin(i*.8)*17
        path([-10,-9,-8,-55,0,-length,6,-51,9,0],gradient(0,-length,0,-10,'#e8ffff','#3bbad9','#112743'),lit)
        path([0,-length,0,-12,6,-51],'#124b74ab');c.restore()
      }
    }else if(id===3){
      for(let i=0;i<5;i++){
        const y=-110+i*22
        path([-9,y,-50,y-5,-109+sin(t*3+i)*12,y-41+sin(t*4+i)*16,-68,y+4,-27,y+22],gradient(-104,0,0,0,'#b965ff00','#361255','#10081a'))
      }
    }
    if(id===5){
      c.save();c.translate(-6,-91);pinions(t,charge,1);c.restore()
      for(let i=0;i<20;i++){
        const a=i*PI/10
        path([cos(a)*35,-115+sin(a)*35,cos(a)*49,-115+sin(a)*49],null,lit,1.3)
      }
    }
    if(id!==2){
    oval(0,-112,33,33,null,fire?'#ffd45b':'#77563b')
    oval(0,-112,30,30,null,id?lit:'#ffda80')
    }
  }
  leg(1,walk,low)
  // The trailing edge of the cloak follows the gait and the wind.
  const tail=-56-18*Math.abs(p.move)+sin(t*3)*7
  for(let i=0;i<8;i++){
    const x=tail+i*6,y=-13-5*(i%3)+sin(t*4+i)*5
    path([-14,-105+low,x+16,-58+sin(t*4+i)*4,x-11,y+4,x+4,y-5,x+1,y+4,6,-52,10,-96+low],
      gradient(-10,-90,x,y,...cloth),cloth[0])
  }
  leg(-1,-walk,low)
  if(id===1||id===3){
    for(let j=-3;j<=3;j++){
      let x=j*11+sin(t*3+j)*4
      path([-15,-63,x-10,-9,x,-1,x+9,-15,12,-62],gradient(x-5,-19,x+10,-9,...cloth),cloth[0])
    }
  }
  c.translate(0,-60+low)
  c.rotate(stagger?.52:roll?.46:.09+.12*p.move*p.dir+lean)
  segment(10,-36,22,-16,8);segment(22,-16,27,3,7)
  path([-19,-40,2,-51,21,-39,22,-26,12,-4,19,15,-4,28,-22,19,-15,-4],metal(0,23),black,2)
  for(let i=0;i<5;i++){
    let y=-25+9*i,r=17-Math.sin(i*.85)*4
    path([-r,y,5,y+6,r,y-2,r+2,y+6,5,y+14,-r-2,y+7],metal(0,r),black)
    path([-r,y,5,y+6,r,y-2],null,i===3?brass:'#77818a')
  }
  path([-10,-2,3,1,5,28,-9,39,-14,25],gradient(-11,0,4,0,...cloth),black)
  path([-18,-47,-2,-54,16,-48,19,-41,8,-33,-19,-40],cloth[1],cloth[0],2)
  path([-15,-44,7,-38,15,-44],null,brass)
  // Helm, visor and crown
  c.save();c.translate(5,-56)
  path([-13,-2,-10,-12,0,-18,11,-12,15,-3,12,10,5,17,-9,10],metal(0,16),black,1.7)
  path([-12,-10,2,-19,16,-6,8,-4],null,'#e3c588',1.2)
  path([-6,-4,16,-6,15,0,5,3],black)
  path([2,-1,15,-4],null,lit,2)
  path([0,3,14,0,11,11,6,15],metal(5,8),black)
  for(let i=4;i<12;i+=3)path([i,4,i-1,9],null,black)
  if(guard&&p.kind>9)guardHead(p.kind,lit,cloth)
  else if(id>5)lateHead(id,lit)
  else if(role)heroHead(role,cloth,lit)
  else if(guard){
    path([-23,12,-16,-14,-5,-23,11,-17,19,-4,9,18,-7,12],gradient(-18,-15,13,3,...cloth),black,2)
    path([-4,2,7,-11,18,-4,10,14,0,9],black,brass)
    path([2,-3,15,-4,8,1],lit);glow(8,-2,15,'#ff5929ad')
    if(warden)path([-19,-3,-19,-24,-8,-14,7,-31,3,-13,14,-18,14,-9],metal(-2,15),brass)
  }else if(id===1){
    for(let j=-2;j<=2;j++)path([j*6-6,-7,j*10,-38+Math.abs(j)*6,j*6+4,-6,0,4],gradient(0,-34,0,2,'#ecffff','#2798b7','#0b2141'),lit)
    path([-13,-10,16,-9,14,11,4,19,-12,4],'#092334',lit)
    path([-6,-6,15,-4,7,0],lit);glow(7,0,18,'#61faff8c')
  }else if(id===2){
    for(const side of [-1,1]){
      c.save();c.scale(side,1)
      path([4,-10,24,-20,33,-42,33,-15,14,1],gradient(18,-33,18,-1,'#fff1c1','#9c5229','#220e08'),black,2)
      c.restore()
    }
    path([-16,-7,4,-17,18,-8,14,8,4,17,-14,6],'#201611',brass)
    path([-11,-6,4,0,17,-6,12,2,5,3,3,14,0,3,-8,0],lit);glow(3,2,17,'#ff4900a6')
  }else if(id===3){
    path([-37,13,-19,-16,2,-25,15,-17,21,2,10,18,-10,13,-22,24],gradient(-19,0,16,0,'#0e091e','#522363','#140721'),black,2)
    path([-4,6,7,-15,16,-8,20,5,11,16],black,'#9c62a3')
    path([4,-4,11,0,17,-5,14,3,9,3],lit);glow(10,0,13,'#b30aff99')
  }else if(id===4){
    for(const side of [-1,1]){
      c.save();c.scale(side,1)
      for(let i=0;i<3;i++){
        const x=12+i*10,y=-12-i*14
        path([x-3,y+5,x+12,y-15,x+10,y-35,x+16,y-14,x+27,y-21,x+10,y-6,x,y+7],brass,black)
      }
      c.restore()
    }
    path([-21,-13,0,-22,22,-14,10,7,7,28,0,25,-10,7],gradient(-20,0,20,0,brass,black,'#ffcf7a'),black)
    path([-16,-9,0,-2,18,-11,5,4],lit);glow(6,0,16,'#68ff0088')
  }else if(id===5){
    path([-18,-3,-26,-32,-7,-16,0,-32,9,-15,21,-24,14,10,4,19,-9,11],gradient(-14,0,15,0,'#8f4411','#fff6d8','#c8801a'),black)
    path([-8,-7,4,-4,16,-9,9,0,5,9,1,0],black)
  }else if(!lord){
    path([-12,-12,-28,-23,-49,-14,-64,-17,-53,-8,-26,-13,-11,-6],cloth[1],cloth[0],2)
    path([-14,-7,1,-21,13,-9],null,brass,2)
  }else if(lord){
    glow(12,-2,17,'#ff4806ad')
    for(let i=-2;i<=2;i++){
      let x=i*6
      path([x-5,-8,x*1.4,-36+Math.abs(i)*5,x+5,-8,x,1],gradient(x-4,0,x+5,0,'#221510','#bd9052','#1a1212'),black)
    }
    path([-17,-8,-22,-25,-34,-38,-29,-19,-22,-3,-12,3],metal(-22,11),brass)
    oval(4,-9,2.7,4,lit,black)
  }
  c.restore()
  let handX=20-charge*19+swing*40,handY=-8-charge*46+swing*29
  if(p.a==='heal'){
    handY=p.t<.2?-22:p.t<.76?-44:-12;handX=20
    glow(handX,handY,32,'#ffbd32')
    path([14,handY-12,26,handY-12,30,handY+2,12,handY+3],'#ff6946',brass,3)
  }
  segment(-10,-34,handX*.5-7,handY+6,9)
  segment(handX*.5-7,handY+6,handX,handY,8)
  for(let i=0;i<3;i++){
    let y=-23-i*7,r=14+i*2
    path([-12-r,y+7,-13-r*.7,y-6,-10,y-11,-11+r,y-5,-10+r,y+7,-9,y+3],metal(-10,r),black,1.6)
    path([-12-r,y+7,-9,y+3,-10+r,y+7],null,brass)
  }
  if(lord)path([-26,-40,-38,-62,-22,-53,-21,-67,-12,-47],metal(-23,13),brass)
  if(id===2){
    path([-34,-46,-11,-59,9,-49,10,-22,-20,-14,-39,-21],metal(-14,24),black,2)
    path([-35,-42,-18,-37,0,-46,-12,-31,-6,-24,-15,-25,-22,-16,-21,-30],lit)
    glow(-19,-34,23,'#ff54007a')
  }
  c.translate(handX,handY)
  if(p.a!=='heal'){
  let angle=-.51-1.82*charge+2.57*swing
  if(stagger||roll||p.a==='heal')angle=.6
  if(swing>0&&p.t<impact+.14){
    c.save();c.rotate(angle)
    for(let i=1;i<=18;i++){
      c.globalAlpha=(18-i)*.044
      path([45,0,101,0,98,-10,62,-8],lit)
      c.rotate(-.094)
    }
    c.restore()
  }
  c.rotate(angle)
  const r=lord?8:6
  if(guard&&p.kind>9)guardWeapon(p.kind,charge)
  else if(id>5)lateWeapon(id,lit)
  else if(role)heroWeapon(role,lit)
  else if(id){
    path([-34,-3,88,-3,88,3,-34,3],gradient(0,-3,0,3,brass,black,brass),black)
    if(id===1){
      path([50,0,85,-18,72,0,85,18],metal(68,15),lit)
      path([74,0,93,-9,114,0,93,9],gradient(75,0,109,0,'#117cba','#f7ffff',lit),lit)
      glow(93,0,28,'#72eeff96')
    }else if(id===2){
      path([64,-23,92,-23,100,-14,100,14,92,23,64,23,57,14,57,-14],metal(79,24),black,2)
      for(let j of [-1,1])path([58,12*j,99,12*j,103,24*j,54,24*j],gradient(53,0,104,0,brass,'#441b12',brass),black,2)
      path([62,0,72,-5,79,4,86,-6,97,0],null,lit,3)
    }else if(id===4||id===5){
      const gold=gradient(60,-12,60,12,'#fffdec',brass,'#48361b',lit)
      path([55,0,83,-14,121,0,83,14],gold,black,1.6)
      for(const side of [-1,1])path([65,0,62,side*23,88,side*36,72,side*20,78,0],gold,black)
      glow(85,0,20,lit+'dc')
    }else{
      path([88,-15,100,9,94,36,74,55,42,72,65,46,76,24,78,-6],gradient(99,0,55,14,'#ddbeff','#303247','#100817','#c079fe'),black,2)
      path([88,-14,100,9,94,36,74,55,42,72],null,lit,2)
    }
  }else{
  path([-17,-2,15,-2,15,2,-17,2],brass,black)
  path([12,-r,78,-r*.68,99,0,78,r*.68,12,r],gradient(0,-r,0,r,'#fff4ca','#737b89','#182128','#b7c5ca'),black)
  path([16,-1,94,0],null,lord?lit:'#eee8d6',lord?3:4)
  path([14,-2,6,-17,14,-14,20,0,14,14,6,17],brass,black)
  }
  oval(0,0,7,6,metal(0,7),black)
  if((lord||guard)&&impact&&p.t<impact){
    path([16,-r,99,0,16,r],null,lit,4)
    glow(94,0,12+30*p.t/impact,lit+'dd')
  }
  }
  c.restore()
  if(p.flash>0)glow(p.x,615-scale*77,scale*70,'#8a3030aa')
}
let effects=[],lastEvent=0,shake=0,focusX=700,viewWidth=1400,cameraX=700
function resetEffects(){effects=[];lastEvent=0;shake=0;focusX=700;cameraX=700;viewWidth=1560}
function effectsAt(g,t){
  for(const e of g.events){
    if(e.id<=lastEvent)continue
    lastEvent=e.id
    if(e.type==='rage')speak('rage'+g.boss.id)
    soundEffect(e.type)
    const hurt=e.type==='wound',heal=e.type==='heal',slam=e.type==='slam'
    if(hurt||slam||e.type==='strike'||heal||e.type==='break'){
      const y=slam?614:508
      shake=heal?0:hurt?16:slam?11:7
      for(let i=0;i<22;i++)effects.push({x:e.x,y,start:t,vx:Math.random()*280-140,vy:-Math.random()*220,color:hurt?'#6e2422':heal?'#8a8478':'#8a7060'})
    }
    if(e.type==='resonance'){
      effects.push({x:e.x,y:417,start:t,label:'Echo',color:'#c8b48a'})
    }else if(e.type==='drain'){
      effects.push({x:e.x,y:456,start:t,label:'+'+e.n,color:'#9a8a78'})
    }else if(e.n||e.type==='evade'||e.type==='break')effects.push({x:e.x,y:hurt?450:g.road?375:307,start:t,label:e.n|| (e.type==='evade'?'Evaded':'Stagger'),color:hurt?'#a07068':'#d4c09a'})
  }
  effects=effects.filter(e=>t-e.start<1.05)
  for(const e of effects){
    let a=t-e.start
    c.globalAlpha=Math.min(1,(1.05-a)*2.1)
    if(e.label)textAt(e.label,e.x,e.y-a*62,7*unit,e.color)
    else{
      const x=e.x+e.vx*a,y=e.y+e.vy*a+520*a*a
      path([x,y,x+e.vx*.04,y+(e.vy+980*a)*.04],null,e.color,2)
    }
  }
  c.globalAlpha=1
}
function bar(x,y,w,h,value,color){
  c.fillStyle='#0a0b0edc';c.fillRect(x-3,y-3,w+6,h+6)
  c.strokeStyle='#7a6240';c.lineWidth=1;c.strokeRect(x-3,y-3,w+6,h+6)
  c.fillStyle=gradient(0,y,0,y+h,color,'#11080a');c.fillRect(x,y,w*value,h)
  c.fillStyle=color;c.fillRect(x,y,w*value,1)
}
const banners={
  'The Crown':['#4a1818','#b89a68'],
  'River Houses':['#1c2c38','#8aa0a8'],
  'Orchard Wardens':['#243028','#8e9a86']
}
function drawRoad(g,t,me){
  const [cloth,edge]=banners[chapters[g.boss.id].faction]
  const shrineX=fromGate(g,g.end-105)
  for(const trap of g.traps)eruption(trap.x,trap.r,trap.t,trap.wind,roster[g.boss.id].light)
  const lit=!g.enemies.some(b=>b.hp),gold=lit?'#c8b48a':'#6a645c'
  // Fixed landmarks make progress along the bridge visible.
  for(let x=30;x<g.end;x+=460){
    if(lit&&Math.abs(x-poolX(g,1))<480)continue
    if(Math.abs(x-shrineX)<130||Math.abs(x-focusX)>viewWidth*.6)continue
    const h=85+36*cos(x+g.road)
    if(g.road===2){
      path([x-2,615,x-2,337,x+2,337,x+2,615],metal(x,3),brass)
      path([x,316,x+6,334,x,347,x-6,334],brass,black)
      const tip=x-103+7*sin(t*3+x)
      path([x,344,tip-12,365,tip+18,386,tip,421,x,397],gradient(x,344,tip,403,'#110f19',cloth,'#17131b'),black)
      path([x,349,tip+6,366,tip+27,386,tip+11,412,x,392],null,brass)
      path([x-38,355,x-30,370,x-38,390,x-46,373],null,edge,2)
    }
    path([x-22,615,x-15,615-h,x+2,591-h,x+15,615-h,x+22,615],metal(x,20),black)
    path([x-12,630-h,x,638-h,x+12,630-h],null,brass,2)
    path([x-29,615,x-25,594,x+25,594,x+29,615],metal(x,32),black)
    glow(x,605-h,26,'#b89a6888')
  }
  if(lit)drawPools(g,t,me)
  c.save();c.translate(shrineX,615)
  if(lit){
    c.fillStyle=gradient(0,-380,0,0,'#c8b48a00','#b89a6866')
    c.fillRect(-40,-380,80,380)
    glow(0,-109,160,'#b89a68ae')
    for(let i=0;i<19;i++)oval(50*sin(i*7+t),-((i*33+70*t)%211),1.5,3,gold)
  }
  for(const sign of [-1,1]){
    c.save();c.scale(sign,1)
    path([20,-9,26,-100,59,-169,47,-94,58,-13],metal(40,25),black,2)
    path([28,-23,36,-97,59,-169],null,gold,2)
    c.restore()
  }
  for(let j=0;j<3;j++){
    const x=74-j*10,y=-j*13
    path([-x,y,-x+4,y-13,x-4,y-13,x,y],metal(0,x),gold)
  }
  const y=-129+sin(t*2.5)*6
  oval(0,y,39,39,null,gold)
  path([0,y-58,21,y,0,y+58,-21,y],gradient(-21,0,21,0,gold,lit?'#e8e0d0':'#403a3b',gold),black)
  path([0,y-40,9,y,0,y+40,-9,y],lit?'#9a7e52':black)
  if(lit)glow(0,y,57,'#c8b48adf')
  textAt(lit?'Shrine':'Sealed',0,-210,25,gold)
  c.restore()
  for(const b of g.enemies){
    if(!b.hp||Math.abs(focusX-b.x)>viewWidth/2+500)continue
    const spec=guardStats(g,b.kind)
    if(['cut','lunge','volley'].includes(b.a)&&b.t<spec.wind){
      const start=b.x-28*b.dir,w=(spec.reach+28)*b.dir
      c.fillStyle=gradient(0,545,0,615,'#ff330000','#e52d0bdd')
      c.fillRect(start,545,w,74)
    }
    if(b.kind<2||b.kind>9)knight(b,-2,t,spec)
    else drawCreature(b,t)
    const y=[454,421,355,391,290,273,312,365,360,420,430,440][b.kind]
    const warning=b.a&&b.a!=='hurt'&&b.t<spec.wind
    const half=Math.max(84,(measure(spec.name)+9)*unit/2)
    if(Math.abs(focusX-b.x)>viewWidth/2-half)continue
    c.fillStyle='#070c14ed';c.fillRect(b.x-half,y-46,half*2,48)
    textAt(warning?b.a.toUpperCase():spec.name,b.x,y-11,21,warning?'#a07068':'#d4c09a')
    if(warning)bar(b.x-51,y+13,102,3,b.t/spec.wind,'#b89a68')
    bar(b.x-51,y,102,7,b.hp/b.max,'#8e3430')
  }
}
// The masonry follows the world, independent of the painted skyline.
function paving(g){
  const top=615,step=16*unit
  const start=Math.max(0,Math.floor((focusX-viewWidth/2)/step)-1)
  const end=Math.min(Math.ceil(g.end/step),Math.ceil((focusX+viewWidth/2)/step)+1)
  for(let i=start;i<end;i++){
    const x=i*step
    c.fillStyle='#121418';c.fillRect(x,top,step,unit*6)
    c.fillStyle=['#3a3e44','#2a2e34','#32363c'][i%3];c.fillRect(x,top,step-unit,unit*4)
    c.fillStyle='#8a8478';c.fillRect(x,top,step-unit,unit)
    c.fillStyle='#5a5854';c.fillRect(x,top+unit,unit,unit*2)
    c.fillStyle='#1c1e22';c.fillRect(x+unit*(i%5+4),top+unit*3,unit*5,unit)
  }
}
function paint(g,me,t){
  display.clearRect(0,0,canvas.width,canvas.height)
  if(!g){
    c=display
    c.save()
    c.scale(zoom,zoom)
    for(const [x,y,z] of sparks){
      c.globalAlpha=z*.28*(.5+.5*sin(t*.7+x*27))
      oval((x+.01*sin(y*52+t*.2))*W,((y+1-t*.006*z%1)%1)*H,.6,.6,'#8a8478')
    }
    c.restore()
    atmosphere(t)
    return
  }
  const b=g.boss,portrait=W<H
  const touch=!padActive&&getComputedStyle(document.getElementById('touch')).display!=='none'
  const positions=g.players.filter(p=>p.a!=='fall'||g.result).map(p=>p.x)
  if(!g.road)positions.push(b.x)
  const left=Math.min(...positions),right=Math.max(...positions)
  // Only zoom out for constraints such as separated teammates.
  const base=portrait?2.75:Math.min(grid.unit,Math.max(grid.width*grid.unit/W,870/H))
  unit=Math.max(base,(right-left+320)/W)
  viewWidth=W*unit
  const ahead=g.road?Math.min(viewWidth*.19,(viewWidth-(right-left))/2-125):0
  const center=(left+right)/2+(reversed(g)?-ahead:ahead)
  const target=viewWidth>=g.end+160?g.end/2:clamp(center,viewWidth/2-80,g.end+80-viewWidth/2)
  cameraX+=(target-cameraX)*.1
  focusX=cameraX
  const floor=Math.round(H*(portrait?.69:touch?.71:.77))
  const offset=W/2-focusX/unit
  const whole=Math.round(offset)
  shake*=.9
  const dx=shake*(Math.random()-.5)/unit,dy=shake*(Math.random()-.5)/unit
  scenery(b.id,floor,(g.end/2-focusX)*.12/unit)
  c=scene;c.clearRect(0,0,W+4,H+4)
  drifting(Math.floor(t*12)/12,b.id)
  c.save()
  c.translate(whole+2,floor+2)
  c.scale(1/unit,1/unit);c.translate(0,-615)
  paving(g)
  drawEdges(g,t)
  if(g.road)drawRoad(g,t,me)
  else drawBoss(g,t)
  drawParty(g,me,t)
  drawCountdowns(g)
  effectsAt(g,t)
  c.restore()
  inkLayer(scene)
  present(scene,offset-whole-2+dx,-2+dy)
  atmosphere(t)
  c=overlay;c.clearRect(0,0,W+4,H+4)
  if(!g.choosing){
    drawStatus(g,me,touch,floor)
    const notice=document.getElementById('notice').textContent
    if(notice){
      const y=portrait?Math.round(H*.31):touch&&W<630?H-22:Math.round(H*.20)
      const width=measure(notice)+16
      c.fillStyle='#0c0d10ee';c.fillRect(Math.round((W-width)/2),y-12,width,18)
      textAt(notice,W/2,y,7,'#e0d2b4')
    }
    const elapsed=g.time-g.bossStart
    if(!g.road&&((elapsed<2.8&&!attacks[b.a])||b.a==='rage')){
      const rage=b.a==='rage',profile=roster[b.id]
      const line=g.path&&rage?chapters[b.id].defiance:''
      const title=rage?profile.rage:profile.arena
      const y=Math.round(H*(portrait?.37:.34))
      c.fillStyle='#0a0b0ee6';c.fillRect(0,y-20,W,line?40:28)
      textAt(title,W/2,y,14,'#e0d2b4')
      if(line)textAt('“'+line+'”',W/2,y+14,7,'#c8b48a')
    }
  }
  present(overlay,0,0,true)
  if(g.result){
    c=display
    c.fillStyle=g.result==='loss'?'#12080acc':'#0a0b0e99'
    c.fillRect(0,0,canvas.width,canvas.height)
  }
}
function dangerSpan(b){
  const reach=attacks[b.a].reach
  return [b.x-b.dir*(b.a==='crush'?112:['quake','tide'].includes(b.a)?reach:40),
    b.x+b.dir*(reach+b.travel*clamp((b.wind-b.t)/.25,0,1))]
}
// Draw over both knights' feet so even a stationary player can see the timer.
function drawCountdowns(g){
  if(g.road){
    for(const trap of g.traps)if(trap.t<trap.wind)warningLine(trap.x-trap.r,trap.x+trap.r,trap.t/trap.wind)
    for(const enemy of g.enemies){
      const spec=guardStats(g,enemy.kind)
      if(!enemy.hp||enemy.a!==(spec.cast||'cut'))continue
      const again=enemy.a==='volley'&&enemy.t>=spec.wind
      if(enemy.t>=spec.wind+(again?secondArrow:0))continue
      const progress=again?(enemy.t-spec.wind)/secondArrow:enemy.t/spec.wind
      if(enemy.a==='burst')warningLine(enemy.x-spec.reach,enemy.x+spec.reach,progress)
      else if(enemy.a==='hex'||enemy.a==='drop'){
        for(const x of enemy.marks)warningLine(x-spec.reach,x+spec.reach,progress)
      }else warningLine(enemy.x-(enemy.a==='breath'?0:28)*enemy.dir,enemy.x+spec.reach*enemy.dir,progress)
    }
    return
  }
  const b=g.boss,atk=attacks[b.a]
  if(!atk||b.t>=b.wind)return
  const r=atk.reach,progress=b.t/b.wind
  if(b.a==='dawn'){
    if(b.x>r)warningLine(0,b.x-r,progress)
    if(b.x+r<g.end)warningLine(b.x+r,g.end,progress)
  }else if(b.a==='frost'||b.a==='roots'){
    for(const x of b.marks)warningLine(x-r,x+r,progress)
  }else warningLine(...dangerSpan(b),progress)
}
function warningLine(start,end,progress){
  const x=snap(start),w=snap(end)-x
  c.fillStyle='#070911';c.fillRect(x,615-unit,w,4*unit)
  c.fillStyle='#6e2422';c.fillRect(x,615,w,2*unit)
  c.fillStyle='#c8b48a';c.fillRect(x,615,snap(w*progress),2*unit)
  for(const edge of [x,x+w]){
    c.fillStyle='#070911';c.fillRect(edge-unit,615-6*unit,3*unit,8*unit)
    c.fillStyle='#c8b48a';c.fillRect(edge,615-5*unit,unit,6*unit)
  }
}
function drawBoss(g,t){
  const b=g.boss
  if(b.a==='rage'){
    const color=roster[b.id].light
    c.save()
    c.globalCompositeOperation='lighter'
    c.globalAlpha=sin(PI*clamp(b.t/1.7,0,1))*.7
    glow(b.x,472,415,color+'b0')
    for(let i=0;i<3;i++){
      const r=Math.max(0,b.t-i*.31)*635
      if(r)oval(b.x,529,r,r,null,color)
    }
    for(let i=0;i<48;i++){
      const a=i*2.4
      const r=65+((i*817+380*b.t)%480)
      const x=b.x+r*cos(a),y=566-Math.abs(r*sin(a))
      path([x,y,x+14*cos(a),y-19*Math.abs(sin(a))],null,color,2+i%4)
    }
    c.restore()
  }
  drawHazards(g,t)
  if(attacks[b.a]&&b.t<b.wind&&!['frost','roots','dawn'].includes(b.a)){
    const [start,end]=dangerSpan(b)
    c.fillStyle=gradient(0,545,0,615,'#ff330000','#e52d0bb5')
    c.fillRect(start,545,end-start,74)
  }
  knight(b,-1,t)
  if(attacks[b.a]&&b.t<b.wind){
    const label=b.a==='dawn'?'Dawn · Shelter inside':b.a==='riposte'?'Riposte · Hold your blade':b.a.toUpperCase()
    const half=(measure(label)+12)*unit/2,x=clamp(b.x,half,1400-half)
    c.fillStyle='#0a0b14e0';c.fillRect(x-half,165,half*2,56)
    textAt(label,x,207,23,'#ffdc9a')
    bar(x-half+4,221,half*2-8,4,b.t/b.wind,'#b89a68')
  }
}
const fallTimes=[0,0]
function drawParty(g,me,t){
  g.players.forEach((p,i)=>{
    if(p.a==='fall'){
      const age=t-fallTimes[i]
      if(age<.66){
        c.save();c.translate(p.dir*age*185,age*age*1190);knight(p,i,t);c.restore()
      }
      return
    }
    fallTimes[i]=t
    if(p.echo){
      glow(p.x,528,117,'#c8b48aa6')
      for(let k=0;k<3;k++)oval(p.x,496+sin(t*4+k)*25,52+k*5,11,null,'#d4c09a')
    }
    knight(p,i,t)
    if(g.players.length>1){
      if(p.hp)textAt(i===me?'You':'Ally',p.x,433,17,i?'#8aa0a8':'#c8b48a')
      else{bar(p.x-55,525,110,9,p.revive/1.5,'#6a7864');textAt(g.reviveCooldown>0?'Revive in '+Math.ceil(g.reviveCooldown)+'s':'Stand near to raise them',clamp(p.x,120,g.road?g.end:1280),511,20)}
    }
  })
}
function drawHazards(g,t){
  const b=g.boss
  if(b.a==='roots')for(const x of b.marks)eruption(x,attacks.roots.reach,b.t,b.wind,'#6a7864')
  if(b.a==='dawn'&&b.t<b.wind+.38){
    const r=attacks.dawn.reach
    glow(b.x,554,r,'#c8b48a78')
    oval(b.x,607,r,24,null,'#d4c09a')
    for(const [left,right] of [[0,b.x-r],[b.x+r,1400]]){
      if(left>=right)continue
      const charging=b.t<b.wind
      c.fillStyle=charging?'#6e2422':'#c8b48a'
      c.fillRect(left,charging?587:0,right-left,charging?28:615)
      if(charging){
        for(let x=left+16;x<right-12;x+=33){
          const tip=560-24*sin(x*7+Math.floor(t*8)*.6)-b.t/b.wind*85
          path([x-14,588,x,tip,x+14,588],'#6e2422')
          path([x-7,611,x,tip+36,x+7,611],'#8e5040')
        }
        const side=left===0?right:left
        path([side,615,side,331],null,'#c8b48a',5)
      }
    }

  }
  if(b.a==='frost'&&b.t<b.wind+.42){
    for(const x of b.marks){
      const age=b.t-b.wind,r=attacks.frost.reach
      glow(x,590,130,'#52f5ff98')
      if(age<0){
        c.fillStyle=gradient(0,510,0,615,'#45fcff00','#1385bbdd')
        c.fillRect(x-r,510,r*2,105)
        oval(x,608,r,11,null,'#bfffff')
        for(const side of [-1,1]){
          const edge=x+side*(r-12)
          path([edge-14,615,edge,530,edge+14,615],'#70cbe0','#112d48',5)
          path([edge,535,edge,603],null,'#ebffff',5)
        }
        for(let j=-2;j<=2;j++)oval(x+34*j,592+sin(8*t+j)*9,2,6,'#d7ffff')
      }else{
        for(let j=-2;j<=2;j++){
          let h=(244-Math.abs(j)*52)*Math.min(1,.4+age*11,3-age*7)
          const a=x+j*32
          path([a-24,615,a-18,615-h*.76,a+j*14,615-h,a+22,615-h*.59,a+16,615],gradient(a-21,0,a+19,0,'#b9f6ff','#0f67a4','#92faff'),'#f0ffff')
          path([a,615,a+j*14,615-h,a+16,615-h*.56],'#bffaffaa')
        }
      }
    }
  }
  for(const w of g.waves){
    if(w.delay>0)continue
    const cold=b.id===6
    glow(w.x,568,95,cold?'#4595b6ca':'#ff4a0aca')
    for(let i=0;i<6;i++){
      const x=w.x-i*w.dir*8,h=98-i*10+14*sin(t*22+i)
      path([x-15,615,x-w.dir*8,590,x-w.dir*22,615-h,x+16,615],gradient(x,615,x,615-h,...(cold?['#ebffff','#70cbe0','#30688a80']:['#fff4a0','#ff7b16','#df2c0d80'])))
    }
  }
}
const faces=new Image(),faces2=new Image(),lowtownFaces=new Image()
lowtownFaces.src='lowtown.jpg'
faces.src='faces.jpg';faces2.src='faces2.jpg'
// Portraits 0-15 are on the first sheet and 16-31 on the second.
function portraitSheet(n){
  return n===bossFace(8)?lowtownFaces:n>15?faces2:faces
}
function drawFace(ctx,n,x,y,size){
  const sheet=portraitSheet(n)
  const s=sheet.naturalWidth/(sheet===lowtownFaces?3:4)
  const cell=sheet===lowtownFaces?2:n%16
  if(s)ctx.drawImage(sheet,cell%4*s+2,Math.floor(cell/4)*s+2,s-4,s-4,x,y,size,size)
  return !!s
}
function portraitFor(canvas,id){
  const n=bossFace(id),draw=()=>drawFace(canvas.getContext('2d'),n,0,0,canvas.width)
  if(!draw())portraitSheet(n).addEventListener('load',draw,{once:true})
}
function medallion(n,x,y,r){
  oval(x,y,r+3, r+3,'#0b1014',brass)
  c.save();c.beginPath();c.arc(x,y,r,0,PI*2);c.clip()
  drawFace(c,n,x-r,y-r,r*2)
  c.restore()
  oval(x,y,r,r,null,'#f4d497')
}
function drawEdges(g,t){
  for(const dir of [1,-1]){
    c.save();c.translate(dir===1?0:g.end,615);c.scale(dir,1)
    c.fillStyle=gradient(0,0,0,390,'#1c0d1e','#050610','#02040a')
    c.fillRect(-1800,-3,1800,1500)
    path([0,-4,14,29,-3,50,24,112,2,86,-6,231,-19,46,-7,-2],black,brass)
    c.fillStyle=gradient(0,0,225,0,'#ff2408dc','#db220800');c.fillRect(0,-4,225,11)
    for(let i=0;i<3;i++){
      const x=12+i*20
      path([x+8,17,x,26,x+8,35],null,'#ffab67',3)
    }
    glow(0,0,55+10*sin(5*t),'#f7421da6')
    c.restore()
  }
}
function eruption(x,r,t,wind,light){
  const age=t-wind
  if(age>=.36)return
  c.save();c.translate(x,615)
  c.fillStyle=gradient(0,-98,0,0,light+'00',light+'b8')
  c.fillRect(-r,-98,2*r,98)
  oval(0,-5,r,10,null,light)
  if(age>=0){
    c.globalAlpha=clamp(1-age*2.7,0,1)
    for(let i=-4;i<=4;i++){
      const u=i*r/5,h=(198+53*cos(i*12.5))*Math.min(1,.4+age*12)
      path([u-16,0,u+6,-h*.38,u-13,-h*.7,u+i*4,-h,u+20,-h*.5,u+12,-8],gradient(0,0,0,-h,'#123337',light,'#fff'),light)
    }
  }
  c.restore()
}
function drawPools(g,t,me){
  for(let i=0;i<3;i++){
    const fruit=i===g.fruit,near=inPool(g,g.players[me],i)
    const edge=fruit?(g.solved?'#8a9a86':'#b89a68'):'#6a7880'
    c.save()
    c.translate(poolX(g,i),614)
    oval(0,0,poolRadius,13,'#07182c',edge)
    for(let j=0;j<4;j++){
      const x=sin(t*1.6+j*7)*68,y=4*j-7
      path([x-25,y,x+25,y],null,'#4595b6',3)
    }
    // A branch grows down into the reflection, with gold fruit on one road marker.
    path([-100,-2,-67,-37,7,-60,48,-109,90,-122,52,-93,14,-44,-60,-24], '#312128',edge,3)
    for(const [x,y] of [[-57,-32],[3,-49],[54,-100]]){
      path([x,y,x-9,y-25,x-33,y-29,x-21,y-9], '#34775a','#8bda91',3)
      if(fruit&&!g.solved){
        const bob=y+6*sin(t*2+x)
        glow(x+8,bob,57,'#ffb42999')
        path([x,y-9,x+8,bob+9],null,brass,4)
        oval(x+8,bob+14,9,12,'#ffe09e')
        oval(x+8,bob+23,14,11,'#9a7e52','#d4c09a')
      }
    }
    if(near&&!g.solved){
      c.fillStyle='#0c0d10'
      c.fillRect(-104,-252,208,48)
      textAt(fruit?'Be still':'Empty',0,-216,25,edge)
    }
    if(fruit&&g.stillTime&&!g.solved)bar(-96,-187,192,12,g.stillTime/reflectionTime,edge)
    c.restore()
  }
}
const advice=[
  'Strike to stagger the Hollow','A heavy blow interrupts the Warden','Leave the witch’s circle',
  'Turn when the ghost vanishes','Roll past the dragon’s jaws','Roll into the dive, then turn',
  'Dodge the horns before striking','Avoid its gaze',
  'Leave the marked ground','Step back before the lantern bursts',
  'Roll past the pike, then strike','Two arrows. Roll once for each'
]
function meter(x,y,w,h,value,base,shine){
  c.fillStyle='#070911';c.fillRect(x-1,y-1,w+2,h+2)
  c.fillStyle='#312128';c.fillRect(x,y,w,h)
  const n=Math.round(w*value)
  c.fillStyle=base;c.fillRect(x,y,n,h)
  c.fillStyle=shine;c.fillRect(x,y,n,1)
}
function fitLabel(value,maxWidth){
  const label=lettering(value)
  if(measure(label)<=maxWidth)return label
  let cut=label
  while(cut.length>1&&measure(cut+'…')>maxWidth)cut=cut.slice(0,-1)
  return cut+'…'
}
function drawStatus(g,me,touch,floor){
  const p=g.players[me],b=g.boss,portrait=W<H
  const alive=g.enemies.filter(enemy=>enemy.hp)
  const foe=g.road?(alive.length?closest(p,alive):null):b
  const gold='#d4c09a',ivory='#e8e0d0',paper='#ddd4c4'
  const band=(x,y,w,h)=>{
    c.fillStyle='#08090cf2';c.fillRect(x,y,w,h)
    c.fillStyle='#7a6240';c.fillRect(x+2,y+h-1,w-4,1)
  }
  const nameX=38,gap=5
  const hpWidth=measure('100 HP')
  const echoWidth=measure('◆')
  const longest=Math.max(measure('Fallen'),...heroes.map(hero=>measure(hero.tag)))
  const hpRight=nameX+longest+gap+echoWidth+gap+hpWidth
  const cardRight=hpRight+5
  const echoLeft=hpRight-hpWidth-gap-echoWidth
  const nameMax=echoLeft-gap-nameX
  g.players.forEach((q,i)=>{
    const top=6+i*33
    band(6,top,cardRight-6,31)
    medallion(heroFace(q.hero||0,!!i),21,top+15,11)
    const label=q.a==='fall'?'Fallen':g.players.length===1?heroes[q.hero||0].tag:i===me?'You':'Ally'
    textAt(fitLabel(label,nameMax),nameX,top+10,7,ivory,'left')
    textAt(q.hp+' HP',hpRight,top+10,7,paper,'right')
    meter(nameX,top+13,hpRight-nameX,4,q.hp/100,'#6e2422','#8e3430')
    meter(nameX,top+21,55,3,q.st/100,'#364438','#6a7864')
    textAt(q.a==='heal'&&q.t<.76?'Flask':'Flask ×'+q.flasks,cardRight-4,top+27,7,gold,'right')
    if(q.echo)textAt('◆',echoLeft+echoWidth/2,top+10,7,gold)
  })
  const nearEdge=p.hp&&Math.min(p.x,g.end-p.x)<225
  const mid=Math.round(W/2)
  const controls=padActive?'Stick Move   R1 Strike   R2 Heavy   ○ Roll   □ Heal   Options Menu':
    'A/D Move   J Strike   K Heavy   Space Roll   F Heal   Esc Menu'
  const compact=padActive?'L Move  R1 Hit  R2 Heavy  ○ Roll  □ Heal  Options':
    'A/D Move  J Hit  K Heavy  Space Roll  F Heal  Esc'
  const narrow=touch&&!portrait&&W<630
  const y=touch?(portrait?Math.round(H*.22):narrow?43:13):H-42
  let x=narrow&&g.players.length===2?Math.round(W/2)+65:mid
  let span=touch&&!portrait?W-(narrow? (g.players.length===2?190:16) :316):W-8
  const cardsBottom=6+g.players.length*33-2
  if(touch&&!portrait){
    const bandTop=y-6,bandBottom=bandTop+33
    if(bandTop<cardsBottom&&bandBottom>6){
      const bandLeft=Math.max(x-span/2,cardRight+gap)
      const bandRight=Math.min(W-4,x+span/2)
      span=Math.max(48,bandRight-bandLeft)
      x=bandLeft+span/2
    }
  }
  const line=(s,dy,ink=ivory)=>{
    if(measure(s)>span-4){
      const words=s.split(' ')
      let first=words.shift()
      while(words.length>1&&measure(first+' '+words[0])<=span-4)first+=' '+words.shift()
      textAt(first,x,y+dy-2,7,ink)
      textAt(words.join(' '),x,y+dy+7,7,ink)
    }else textAt(s,x,y+dy,7,ink)
  }
  if(!touch){
    band(0,H-48,W,48)
    if(foe||g.solved||padActive)line(measure(controls)<W-10?controls:compact,36,'#b8b0a0')
  }else band(x-span/2,y-6,span,33)
  if(g.road){
    const chapter=chapters[b.id]
    const direction=reversed(g)?'Left':'Right'
    const brief='Road '+g.road+(reversed(g)?' ←':' →')
    const title=chapter.number+' · '+chapter.title+'   /   '+brief+(foe?'   /   '+alive.length+' left':'')
    let hint=foe?advice[foe.kind]:g.solved?vaults[g.trial][1]+' · Shrine to the '+direction:'Stand still at the gold fruit · '+direction+' to pass'
    if(foe&&fromGate(g,foe.x)<fromGate(g,p.x)-250)hint=reversed(g)?'Guard behind you  ›':'‹  Guard behind you'
    line(measure(title)>span-4?brief:title,6,gold)
    line(hint,19,paper)
    if(!foe&&!g.solved&&!padActive&&!touch)line('Optional · '+vaults[g.trial][2],36)
    if(foe&&!touch&&W>=400){
      const enemyW=101
      let ax=mid-40,ay=6
      if(ax<cardRight+gap||ax+enemyW>W-6){
        ax=6
        ay=cardsBottom+4
      }
      band(ax,ay,enemyW,27)
      medallion(guardFace(foe.kind),ax+14,ay+13,10)
      textAt(guards[foe.kind].name,ax+30,ay+11,7,ivory,'left')
      meter(ax+30,ay+15,65,4,foe.hp/foe.max,'#6e2422','#8e3430')
    }
  }else{
    const profile=roster[b.id],bw=Math.min(244,span-84),left=x-Math.floor(bw/2)
    medallion(bossFace(b.id),left-18,y+10,11)
    const phase=b.phase===2?' ◆ II':' ◆ I',label=profile.name+' · '+profile.title+phase
    line(measure(label)>bw+12?profile.name+phase:label,6,b.phase===2?'#a07068':ivory)
    meter(left,y+10,bw,5,b.hp/b.max,'#6e2422','#8e3430')
    meter(left,y+18,bw,2,b.poise/100,'#7a6240',gold)
    textAt(Math.ceil(b.hp/b.max*100)+'%',left+bw+6,y+16,7,ivory,'left')
  }
  if(nearEdge&&foe){
    const edgeX=p.x<225?70:W-70,edgeY=floor-Math.round(205/unit)-10
    band(edgeX-59,edgeY-10,118,14)
    textAt('Edge · Roll inward',edgeX,edgeY,7,'#a07068')
  }
}
