const canvas=document.getElementById('screen')
let c=canvas.getContext('2d')
const arenas=['arena.jpg','choir.jpg','vault.jpg','hour.jpg'].map(src=>{
  const img=new Image()
  img.src=src
  return img
})
// Height of the walkable ledge in each painting.
const ledges=[.78,.81,.787,.797]
let W,H,dpr
function resize(){
  W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio,2)
  canvas.width=W*dpr;canvas.height=H*dpr
}
resize();addEventListener('resize',resize)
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
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
}
function glow(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent')
  oval(x,y,r,r,g)
}
function textAt(text,x,y,size,color='#ffedcc',align='center',font='Cinzel'){
  c.save();c.fillStyle=color;c.textAlign=align;c.font=size+'px '+font
  c.shadowColor='#05080c';c.shadowBlur=5;c.shadowOffsetY=2;c.fillText(text,x,y);c.restore()
}
const sparks=Array.from({length:85},()=>[Math.random(),Math.random(),Math.random()])
function drifting(t,id=0){
  c.save();c.globalCompositeOperation='lighter'
  for(const [x,y,z] of sparks){
    let px=((x+t*.011*z)%1)*W+sin(t*z+x*9)*15,py=H*(1.06-((y+t*(.02+.02*z))%1)*.83)
    c.globalAlpha=(.52+.46*sin(4*t*z+100*x))*z*Math.min(1,py/H*1.5)
    if(id===1){
      oval(px,H-py,1+z*1.6,1+z*1.6,'#e5ffff')
    }else if(id===3){
      glow(px,py,16,'#d08348')
      oval(px,py,2*z,4*z,'#fff4be')
    }else{
      glow(px,py,6,'#e34a07')
      path([px,py,px+1+z*2,py-z*4],null,'#ffb243',1+z)
    }
  }
  c.restore()
}
const black='#070a11',brass='#c4995c'
function metal(x,r){
  return gradient(x-r,0,x+r,0,'#15212c','#060c15','#354553','#1a2029','#97a7af','#273440')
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
function knight(p,index,t){
  const guard=index===-2,warden=guard&&p.kind===1
  const lord=index===-1,id=lord?p.id:0,scale=guard?(warden?1.02:.85):lord?[1.85,1.63,2.02,1.8][id]:1.12,roll=p.a==='roll',dead=!p.hp
  const fury=lord&&p.phase===2,lit=guard?'#ff9966':lord?roster[id].light:index?'#78faff':'#ffe4a6'
  const cloth=guard?['#0b0c10',warden?'#946733':'#42354b','#17131f']:lord?[['#080810','#311a30','#100a15'],['#072844','#55ccef','#122946'],['#2e0b08','#c04010','#2a120e'],['#120819','#73258f','#0c0913']][id]:index?['#041623','#198ba9','#09253d']:['#28070c','#ad1c24','#410812']
  let swing=0,charge=0,impact=0
  if(guard&&p.a==='cut')impact=guards[p.kind].wind
  else if(lord&&attacks[p.a])impact=p.wind
  else if(p.a==='hit'||p.a==='heavy')impact=p.a==='hit'?.205:.51
  if(impact){
    charge=clamp(p.t/(impact*.68),0,1)*(1-clamp((p.t-impact-.12)/.32,0,1))
    swing=clamp((p.t-impact+.11)/.2,0,1)*charge
  }
  c.save();c.translate(p.x,615);c.scale(scale*p.dir,scale)
  oval(0,1,54,6,'#02050bad')
  if(id===1)c.translate(0,-10+sin(t*3)*5)
  if(id===2)c.scale(1.22,1)
  if(id===3)c.scale(.94,1)
  if(p.a==='blink'&&p.t<.22)c.globalAlpha=.28+p.t*3
  if(dead){c.translate(-12,-19);c.rotate(-1.46);c.globalAlpha=.65}
  if(roll){
    c.translate(0,-46);c.rotate(2*PI*p.t/.53);c.scale(.83,.74);c.translate(0,60)
    c.globalAlpha=.78
  }
  const stagger=p.a==='stun'||p.a==='hurt',low=stagger?16:sin(t*2.9)*1.7+(p.move?Math.abs(sin(p.step))*4:0)+swing*6
  const walk=p.move?sin(p.step):0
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
  c.rotate(stagger?.52:roll?.46:.09+.12*p.move*p.dir-.29*charge+.57*swing)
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
  if(guard){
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
  if(p.a==='heal'){handY=-44;handX=19;glow(20,-40,32,'#ffbd32')}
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
  let angle=p.portrait?[-1.14,-1.17,-1.36,-1.64][id]:-.51-1.82*charge+2.57*swing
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
  const r=lord?8:4
  if(id){
    path([-34,-3,88,-3,88,3,-34,3],gradient(0,-3,0,3,brass,black,brass),black)
    if(id===1){
      path([50,0,85,-18,72,0,85,18],metal(68,15),lit)
      path([74,0,93,-9,114,0,93,9],gradient(75,0,109,0,'#117cba','#f7ffff',lit),lit)
      glow(93,0,28,'#72eeff96')
    }else if(id===2){
      path([64,-23,92,-23,100,-14,100,14,92,23,64,23,57,14,57,-14],metal(79,24),black,2)
      for(let j of [-1,1])path([58,12*j,99,12*j,103,24*j,54,24*j],gradient(53,0,104,0,brass,'#441b12',brass),black,2)
      path([62,0,72,-5,79,4,86,-6,97,0],null,lit,3)
    }else{
      path([88,-15,100,9,94,36,74,55,42,72,65,46,76,24,78,-6],gradient(99,0,55,14,'#ddbeff','#303247','#100817','#c079fe'),black,2)
      path([88,-14,100,9,94,36,74,55,42,72],null,lit,2)
    }
  }else{
  path([-17,-2,15,-2,15,2,-17,2],brass,black)
  path([12,-r,78,-r*.68,99,0,78,r*.68,12,r],gradient(0,-r,0,r,'#fff4ca','#737b89','#182128','#b7c5ca'),black)
  path([16,0,94,0],null,lord?lit:'#eee8d6',1.2)
  path([14,-2,6,-17,14,-14,20,0,14,14,6,17],brass,black)
  }
  oval(0,0,7,6,metal(0,7),black)
  if((lord||guard)&&impact&&p.t<impact){
    c.shadowBlur=13;c.shadowColor=lit
    path([16,-r,99,0,16,r],null,lit,2)
    glow(94,0,12+30*p.t/impact,lit+'dd')
  }
  c.restore()
  if(p.flash>0)glow(p.x,615-scale*77,scale*85,'#fff0c8bb')
}
let effects=[],lastEvent=0,shake=0,focusX=700,viewWidth=1400
function resetEffects(){effects=[];lastEvent=0;shake=0;focusX=700;viewWidth=1400}
function effectsAt(g,t){
  for(const e of g.events){
    if(e.id<=lastEvent)continue
    lastEvent=e.id
    soundEffect(e.type)
    const hurt=e.type==='wound',heal=e.type==='heal',slam=e.type==='slam'
    if(hurt||slam||e.type==='strike'||heal||e.type==='break'){
      const y=slam?614:508
      shake=heal?0:hurt?11:slam?7:4
      for(let i=0;i<32;i++)effects.push({x:e.x,y,start:t,vx:Math.random()*490-245,vy:-Math.random()*380,color:hurt?'#f44':heal?'#83ffca':'#ffcf72'})
    }
    if(e.type==='resonance'){
      effects.push({x:e.x,y:417,start:t,label:'Echo',color:'#ffe695'})
    }else if(e.type==='drain'){
      effects.push({x:e.x,y:456,start:t,label:'+'+e.n,color:'#94ffbe'})
    }else if(e.n||e.type==='evade'||e.type==='break')effects.push({x:e.x,y:hurt?450:g.road?375:307,start:t,label:e.n|| (e.type==='evade'?'Evaded':'Stagger'),color:hurt?'#ff9781':'#fff3c9'})
  }
  effects=effects.filter(e=>t-e.start<.7)
  for(const e of effects){
    let a=t-e.start
    c.globalAlpha=Math.min(1,(.7-a)*3)
    if(e.label)textAt(e.label,e.x,e.y-a*115,36,e.color)
    else{
      const x=e.x+e.vx*a,y=e.y+e.vy*a+410*a*a
      path([x,y,x+e.vx*.035,y+(e.vy+820*a)*.035],null,e.color,2)
    }
  }
  c.globalAlpha=1
}
function bar(x,y,w,h,value,color){
  c.fillStyle='#080910dc';c.fillRect(x-3,y-3,w+6,h+6)
  c.strokeStyle='#b99b67';c.lineWidth=1;c.strokeRect(x-3,y-3,w+6,h+6)
  c.fillStyle=gradient(0,y,0,y+h,color,'#11080a');c.fillRect(x,y,w*value,h)
  c.fillStyle=color;c.fillRect(x,y,w*value,2)
}
function drawRoad(g,t){
  const lit=!g.enemies.some(b=>b.hp),gold=lit?'#ffe5a1':'#938774'
  // Fixed landmarks make progress along the bridge visible.
  for(let x=30;x<shrineX;x+=460){
    const h=85+36*cos(x+g.road)
    if(g.road===2){
      const edge=roster[g.boss.id].light
      path([x-2,615,x-2,337,x+2,337,x+2,615],metal(x,3),brass)
      path([x,316,x+6,334,x,347,x-6,334],brass,black)
      const tip=x-103+7*sin(t*3+x)
      path([x,344,tip-12,365,tip+18,386,tip,421,x,397],gradient(x,344,tip,403,'#110f19',roster[g.boss.id].tint,'#17131b'),black)
      path([x,349,tip+6,366,tip+27,386,tip+11,412,x,392],null,brass)
      path([x-38,355,x-30,370,x-38,390,x-46,373],null,edge,2)
    }
    path([x-22,615,x-15,615-h,x+2,591-h,x+15,615-h,x+22,615],metal(x,20),black)
    path([x-12,630-h,x,638-h,x+12,630-h],null,brass,2)
    path([x-29,615,x-25,594,x+25,594,x+29,615],metal(x,32),black)
    glow(x,605-h,26,'#ffb85688')
  }
  c.save();c.translate(shrineX,615)
  if(lit){
    c.fillStyle=gradient(0,-380,0,0,'#ffe69900','#ffc86b66')
    c.fillRect(-40,-380,80,380)
    glow(0,-109,160,'#ffb429ae')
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
  path([0,y-58,21,y,0,y+58,-21,y],gradient(-21,0,21,0,gold,lit?'#fffceb':'#403a3b',gold),black)
  path([0,y-40,9,y,0,y+40,-9,y],lit?'#e6841d':black)
  if(lit)glow(0,y,57,'#ffea96df')
  textAt(lit?'Shrine':'Sealed',0,-210,25,gold)
  c.restore()
  for(const b of g.enemies){
    if(!b.hp)continue
    const spec=guards[b.kind]
    if(b.a==='cut'&&b.t<spec.wind){
      const start=b.x-28*b.dir,w=(spec.reach+28)*b.dir
      c.fillStyle=gradient(0,545,0,615,'#ff330000','#e52d0bdd')
      c.fillRect(start,545,w,74)
      path([start,613,start+w*b.t/spec.wind,613],null,'#fff1b7',5)
    }
    if(b.kind<2)knight(b,-2,t)
    else drawCreature(b,t)
    const y=[444,406,350,375,286][b.kind]
    textAt(spec.name,b.x,y-11,22)
    if(b.a===spec.cast&&b.t<spec.wind)textAt(b.a,b.x,y-42,20,'#fff4c1')
    bar(b.x-51,y,102,7,b.hp/b.max,'#ff623c')
  }
}
function hud(g,me){
  const b=g.boss,touch=!document.getElementById('touch').hidden&&getComputedStyle(document.getElementById('touch')).display!=='none'
  let pad=W*.036,small=W<700||H<530
  const w=Math.min(300,W*(W<380?.42:W<540?.49:.32)),y=small?31:45
  g.players.forEach((p,i)=>{
    const x=pad,top=y+(small?52:75)*i
    textAt((g.players.length===1?'Knight':(i?'Azure':'Crimson')+(i===me?'  ·  You':'')),x,top-11,small?12:17,'#fff1d4','left')
    if(p.echo)textAt('◆ Echo',x+w,top+(small?18:30),small?10:14,'#ffdf7f','right')
    textAt('Flasks  '+p.flasks,x+w,top-11,small?12:16,'#ffe5ab','right')
    bar(x,top,w,small?7:12,p.hp/100,'#ec5547')
    bar(x,top+(small?13:21),w*(p.echo?.66:.82),small?4:7,p.st/100,'#8dc76b')
  })
  const yBoss=touch?(W<H?H*.32:H*.24):H*.90,bw=touch?Math.min(W*(W<H?.81:.51),510):Math.min(W*.65,940)
  const center=touch&&W>600&&W>H?W*.62:W/2
  const profile=roster[b.id]
  const count=talents(g.players[me]).length,found=g.players[me].finds.length
  const active=g.path?count+' talent'+(count===1?'':'s')+'  ·  '+found+' relic'+(found===1?'':'s'):''
  if(active)textAt(active,pad,y+(small?52:75)*g.players.length-5,small?12:17,'#ffd491','left')
  if(g.road){
    const alive=g.enemies.filter(b=>b.hp)
    const foe=alive.length&&closest(g.players[me],alive)
    const hint=Math.abs(g.players[me].z)>235?vaults[g.site.index][0]:!foe?'Walk right to the shrine  ›':[
      'Strike to stagger the Hollow','Heavy hits interrupt the Warden','Leave the witch’s circle','Turn when the ghost vanishes','Roll past the dragon’s jaws'
    ][foe.kind]
    const chapter=chapters[b.id]
    textAt(chapter.number+' · '+chapter.title+'   ·   '+g.road+' / 2',center,yBoss-19,small?14:20,'#f6d392')
    textAt(hint,center,yBoss+7,small?18:26)
  }else{
    textAt(profile.name+', '+profile.title,center,yBoss-13,small?17:26,b.phase===2?'#ffc190':'#ffeac1')
    bar(center-bw*.5,yBoss,bw,small?8:14,b.hp/b.max,'#f14b32')
  }
  if(!touch)textAt(padActive?'Stick    Move       R1    Strike       R2    Heavy       Circle    Roll       Square    Heal       Options    Menu':'WASD    Move          J    Strike          K    Heavy          Space    Roll          F    Heal          Esc    Menu',W/2,H*.976,Math.min(18,W/54),'#ddd7c9','center','Garamond')
  const elapsed=g.time-g.bossStart
  if(!g.road&&(elapsed<2.3||b.a==='rage')){
    c.globalAlpha=b.a==='rage'?1:clamp(2.3-elapsed,0,1)
    const line=g.path&&b.a==='rage'?chapters[b.id].defiance:''
    const y=H*(W<H?.45:.395)
    c.fillStyle=gradient(0,0,W,0,'#06061600','#060616a6','#06061600')
    c.fillRect(0,y-Math.min(W*.08,54),W,Math.min(W*.08,54)+(line?42:16))
    textAt(b.a==='rage'?profile.rage:profile.arena,W/2,y,Math.min(W*.06,45),'#ffefd3')
    if(line)textAt('“'+line+'”',W/2,y+Math.min(W*.065,30),Math.min(W*.043,25),'#ffebba','center','Garamond')
    c.globalAlpha=1
  }
}
function paint(g,me,t){
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H)
  if(!g){drifting(t);return}
  let b=g.boss
  c.save()
  const portrait=W<H
  if(g.road){
    const positions=g.players.map(p=>p.x)
    const left=Math.min(...positions),right=Math.max(...positions)
    viewWidth=Math.max(portrait?830:1340,right-left+380)
    const ahead=Math.min(viewWidth*.21,(viewWidth-(right-left))/2-125)
    focusX=clamp((left+right)/2+ahead,viewWidth/2-80,Math.max(viewWidth/2-80,shrineX+170-viewWidth/2))
  }else if(portrait){
    const positions=g.players.map(p=>p.x).concat(b.x)
    const left=Math.min(...positions),right=Math.max(...positions)
    const span=Math.max(640,right-left+330)
    viewWidth+=(span-viewWidth)*.084
    focusX+=((right+left)/2-focusX)*.094
  }else{focusX=700;viewWidth=1400}
  const scale=Math.min(W/viewWidth,H/675),floor=H*(portrait?.70:.78)
  shake*=.81
  c.translate(W/2+shake*(Math.random()-.5),floor+shake*(Math.random()-.5))
  // Parallax follows the action in portrait. The bridge stays at the same height.
  const background=arenas[b.id].naturalWidth?b.id:0,arena=arenas[background]
  const bgH=(floor+2)/ledges[background]
  const bgW=Math.max(W+(g.road?240:20),bgH*1.778)
  const pan=clamp(((g.road?900:700)-focusX)*.16,(W-bgW)/2,(bgW-W)/2)
  if(arena.naturalWidth)c.drawImage(arena,-bgW/2+pan,-floor-2,bgW,bgH)
  c.scale(scale,scale);c.translate(-focusX,-615)
  if(b.phase===2||g.road===2){c.fillStyle=roster[b.id].tint+(b.phase===2?'43':'17');c.fillRect(-2000,-2000,6000,3000)}
  if(g.road)drawRoad(g,t)
  else drawBoss(g,t)
  drawParty(g,me,t)
  effectsAt(g,t);c.restore()
  c.fillStyle=gradient(0,0,0,H,'#000a','#0000','#0000','#0000','#000d')
  c.fillRect(0,0,W,H);drifting(t,b.id);hud(g,me)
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
  if(attacks[b.a]&&b.t<b.wind){
    let progress=b.t/b.wind,reach=attacks[b.a].reach
    let end=b.x+b.dir*(reach+b.travel*clamp((b.wind-b.t)/.25,0,1))
    let start=b.x-b.dir*(b.a==='crush'?112:b.a==='quake'?reach:40)
    if(b.a!=='frost'){
    c.fillStyle=gradient(0,545,0,615,'#ff330000','#e52d0bb5')
    c.fillRect(start,545,end-start,74)
    path([start,613,start+(end-start)*progress,613],null,'#fff1b7',5)
    }
    textAt(b.a.toUpperCase(),b.x,249,23,'#ffdc9a')
  }
  knight(b,-1,t)
}
function drawParty(g,me,t){
  g.players.forEach((p,i)=>{
    if(p.echo){
      glow(p.x,528,117,'#ffd35ea6')
      for(let k=0;k<3;k++)oval(p.x,496+sin(t*4+k)*25,52+k*5,11,null,'#ffe8a6')
    }
    knight(p,i,t)
    if(g.players.length>1){
      if(p.hp)textAt(i===me?'YOU':'ALLY',p.x,433,17,i?'#a6faff':'#ffcf9d')
      else{bar(p.x-55,525,110,9,p.revive/1.5,'#8debbc');textAt(g.reviveCooldown>0?'Revive in '+Math.ceil(g.reviveCooldown)+'s':'Stand near to revive',clamp(p.x,120,g.road?shrineX:1280),511,20)}
    }
  })
}
function drawHazards(g,t){
  const b=g.boss
  if(b.a==='frost'&&b.t<b.wind+.42){
    for(const x of b.marks){
      const age=b.t-b.wind,r=attacks.frost.reach
      glow(x,590,130,'#52f5ff98')
      if(age<0){
        c.fillStyle=gradient(0,510,0,615,'#45fcff00','#1385bbdd')
        c.fillRect(x-r,510,r*2,105)
        oval(x,608,r,11,null,'#bfffff')
        path([x-r,613,x-r+2*r*b.t/b.wind,613],null,'#ffe696',6)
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
    glow(w.x,568,95,'#ff4a0aca')
    for(let i=0;i<6;i++){
      const x=w.x-i*w.dir*8,h=98-i*10+14*sin(t*22+i)
      path([x-15,615,x-w.dir*8,590,x-w.dir*22,615-h,x+16,615],gradient(x,615,x,615-h,'#fff4a0','#ff7b16','#df2c0d80'))
    }
  }
}
function portraitFor(canvas,id){
  const main=c
  c=canvas.getContext('2d')
  c.setTransform(1,0,0,1,0,0)
  const profile=roster[id],arena=arenas[id]
  c.fillStyle=gradient(0,0,0,430,'#0c151e',profile.tint,'#0c151e')
  c.fillRect(0,0,380,430)
  if(arena.naturalWidth){
    c.globalAlpha=.37
    c.drawImage(arena,-295,-10,975,550)
    c.globalAlpha=1
  }
  glow(190,208,220,profile.light+'75')
  c.translate(181,-202);c.scale(1.06,1)
  knight({...fighter(0),id,phase:1,portrait:true},-1,.8)
  c.fillStyle=gradient(0,496,0,632,'#060d1500','#060d15')
  c.fillRect(-200,496,430,136)
  c=main
}
