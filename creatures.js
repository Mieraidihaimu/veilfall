// Local coordinates face right, with the ground at y = 0. The simulation
// locks facing and spell positions at the start of each warning.
function apparition(b,t,charge){
  const witch=b.kind===2,light=witch?'#8aa0a0':'#b0a8b4',rim=witch?'#4a6870':'#7a7080'
  const dark=witch?'#051423':'#200f38'
  const bob=sin(t*3+b.x*.01)*6-(b.a==='hurt'?-18:charge*12)
  c.translate(0,bob)
  if(!witch){
    c.globalAlpha=b.a==='haunt'&&b.t<.32?.27+2*b.t:.86
    glow(0,-92,108,'#6a6070af')
  }
  for(let j=0;j<11;j++){
    const x=(j-5)*10,tip=x*1.12-23+13*sin(t*4+j*.91)
    const h=-17+13*sin(j*7+t*4)
    path([x*.32,-121,x*.63-7,-69,tip-11,h-21,tip,h,tip+10,h-25,x*.68+10,-65,9,-105],
      gradient(0,-118,0,-5,dark,witch?'#143548':'#56397e',witch?'#040d1b':rim+'24'),dark+'8a')
    path([x*.42,-100,tip-5,h-26,tip,h],null,rim+'88')
  }
  // Mantle, cowl and mask.
  path([-42,-91,-28,-117,2,-131,28,-117,43,-91,5,-61],gradient(-33,0,31,0,dark,rim,dark),dark,2)
  path([-40,-94,-13,-90,4,-71,25,-91,41,-98],null,light,1.5)
  for(let i=0;i<4;i++)oval(5,-78+i*8,2,3,light)
  path([-28,-101,-19,-142,0,-158,18,-145,29,-103,9,-88],gradient(-15,-130,25,-106,rim,dark,black),dark,2)
  path([-8,-129,10,-145,19,-130,18,-110,8,-103,-4,-111],witch?black:'#e7daee',rim)
  for(const x of [3,15])oval(x,-124,3,4,witch?light:dark)
  if(witch){
    path([-63,-127,-31,-140,-22,-164,-45,-198,-9,-180,16,-151,56,-145,22,-136,-21,-127],
      gradient(-35,-187,-7,-128,'#547280','#09192a','#213d47',black),dark,2)
    path([-30,-144,-4,-146,16,-152,-2,-154,-30,-149],brass)
    path([-62,-127,-15,-132,56,-145],null,light,1.5)
    path([-31,-134,-30,-110],null,brass);oval(-30,-107,3,5,light)
    // Crescent staff and a growing pearl.
    const x=52+charge*13,y=-137-charge*41
    path([31,-5,x,y],null,black,7);path([33,-5,x+2,y],null,brass,2)
    path([x+8,y-28,x-11,y-18,x-10,y,x+10,y+4,x-6,y+9,x-22,y-4,x-22,y-18],brass,black)
    glow(x,y-10,31+charge*30,'#6a8888cc')
    oval(x,y-10,5+charge*6,5+charge*6,'#c4d0d4')
    path([16,-110,25,-73,x-6,-89-charge*9],null,dark,15)
    oval(x-7,-89-charge*9,7,5,brass)
  }else{
    oval(0,-134,37,37,null,light)
    for(let i=-2;i<=2;i++){
      const x=i*14
      path([x-5,-148,x*1.3,-187+Math.abs(i)*10,x+6,-146],gradient(0,-184,0,-145,light,rim,dark),rim)
    }
    for(const side of [-1,1]){
      const swipe=b.a==='haunt'?clamp((b.t-.8)*6,0,1)*clamp((1.5-b.t)*3,0,1):0
      const x=side*45+charge*34+swipe*80,y=-63-57*charge+side*12
      path([side*22,-111,side*39,-69,x,y],null,dark,13)
      path([side*22,-114,side*39,-72,x,y],null,rim,3)
      for(let j=-1;j<=2;j++)path([x-6,y+6,x+j*6,y-5,x+17+j*9,y-31,x+3,y+7],light)
    }
  }
  glow(8,-124,23,light+'88')
}

function ashDragon(b,t,charge){
  const hide='#210f18',edge='#7a4a38',fire='#b09060'
  const walk=b.move?gait(b.step*.71):0
  const lift=sin(t*3)*4+charge*11
  // Tapered tail, back leg and the far wing.
  for(let j=17;j>=0;j--){
    const x=-68-j*12,y=-62+sin(j*.245)*39+sin(t*4-j*.3)*j*.65
    oval(x,y,23-j,24-j*1.22,hide,edge)
    path([x-9,y-13+j*.6,x-17,y-37+j,x+6,y-14+j*.6],hide,edge)
  }
  for(let i=-1;i<=1;i+=2){
    const x=i*53-18,foot=x+i*walk*21
    path([x-22,-88,x+24,-63,foot+9,-13,foot+32,-2,foot-16,-3,x-13,-43],gradient(x,-80,x,-2,edge,hide,black),hide,2)
    for(let j=0;j<3;j++)path([foot+j*9,-15,foot+15+j*9,-2,foot+j*9,-3],brass,hide)
  }
  oval(-25,-83,88,47,gradient(0,-135,0,-37,'#b94e2a',hide,'#4d241d'),hide)
  // Wing spars fan out from a flexing wrist.
  for(const far of [1,0]){
    c.save();c.translate(-18,-99)
    c.rotate(sin(t*3+far)*.09+.22*charge+far*.38)
    c.scale(far?.78:1,far?.94:1)
    const wrist=-158-lift
    path([25,8,-69,wrist,-173,wrist+9,-253,-60,-191,-82,-159,-29,-105,-56,-85,-4,-38,-28],
      gradient(-165,wrist,-108,-30,hide,far?'#4c1c24':'#a43d27',hide),hide,4)
    for(const [x,y] of [[-251,-61],[-158,-28],[-85,-4]]){
      path([-69,wrist,x+21,y-35,x,y,x+8,y-34],hide,edge,2)
    }
    path([24,5,-69,wrist,-175,wrist+9,-252,-60,-176,wrist-5,-87,wrist-14,-69,wrist-38,-65,wrist-11,18,-45],hide,edge,2)
    path([8,-10,-67,wrist,-168,wrist+6],null,fire,1.5)
    c.restore()
  }
  for(let j=0;j<9;j++){
    const x=4+7*j,y=-93-j*6-lift
    oval(x,y,40-j*1.7,37-j,gradient(x-33,0,x+30,0,hide,'#603335',hide,'#ed7230'),hide)
    path([x-26,y-10,x-51,y-31,x-31,y+4],hide,edge)
  }
  c.save();c.translate(62,-151-lift)
  c.rotate(.24-.33*charge)
  for(let i=0;i<3;i++){
    const x=-i*12,y=-24+i*17
    path([x+20,y+13,x-40,y-12,x-85,y-43,x-47,y-4,x-7,y+24],gradient(x,y-42,x,y+19,'#c8b48a',edge,hide),hide,2)
  }
  path([-24,-17,4,-35,35,-19,43,-7,78,-10,93,7,74,14,16,12,-11,25],gradient(0,-33,0,18,edge,hide,'#552021'),hide,3)
  path([0,-25,29,-11,13,-11,-2,-2,-25,0],hide,edge)
  path([6,-15,30,-10,17,-6],fire)
  glow(20,-11,16,'#8a5030cc')
  oval(76,0,5,3,black)
  for(let i=0;i<6;i++)path([25+i*10,10,29+i*10,20+i%2*6,33+i*10,11],'#f3d4a4')
  c.save();c.translate(4,13);c.rotate(.09+charge*.5)
  path([-13,0,76,3,73,14,19,22],hide,edge,2)
  c.restore()
  if(charge)glow(64,24,26+56*charge,'#8a6030ef')
  c.restore()
}

function drawCreature(b,t){
  const spec=guards[b.kind],age=b.t-spec.wind,casting=b.a===spec.cast
  t=Math.floor(t*8)/8
  const charge=casting?attackPose(b.t,spec.wind)[0]:0
  const dragon=b.kind===4,hex=b.kind===2
  c.save();c.translate(snap(b.x),615);c.scale(b.dir,1)
  oval(0,0,dragon?142:67,8,'#080515aa')
  if(casting&&age<.42){
    const marks=hex||b.a==='drop'?b.marks.map(x=>(x-b.x)*b.dir):[0]
      const color=['','','#6a8888','#7a7080','#8a5030','#b09060','#8a5040','#6a7864','#788088','#b89a68'][b.kind]
    for(const x of marks){
      const left=hex||b.kind>7?x-spec.reach:dragon?0:-28,right=x+spec.reach
      if(age<0){
        c.fillStyle=gradient(0,-118,0,0,color+'00',color+'de')
        c.fillRect(left,-118,right-left,122)
        oval((left+right)*.5,-6,(right-left)*.5,12,null,'#d4c09a')
        if(hex)for(let i=0;i<4;i++)oval(x,-12-i*26-6*sin(t*7+i),spec.reach-i*18,10,null,'#deffffbc')
      }else{
        c.save();c.globalAlpha=1-age/.42
        for(let i=0;i<14;i++){
          const u=left+(right-left)*(i+.5)/14,h=60+88*(.5+.5*sin(i*21+t*24))
          path([u-20,0,dragon?90:u+20,-h,dragon?109:u,-h-60,u+17,-4],gradient(0,0,0,-h,'#d4c09a',color,color+'35'))
        }
        c.restore()
      }
    }
  }
  if(dragon)ashDragon(b,t,charge)
  else if(b.kind===5)griffin(b,t,charge)
  else if(b.kind===6)minotaur(b,t,charge)
  else if(b.kind===7)basilisk(b,t,charge)
  else if(b.kind===8)gargoyle(b,t,charge)
  else if(b.kind===9)wisp(b,t,charge)
  else apparition(b,t,charge)
  if(b.flash>0)glow(0,-96,110,'#8a3030aa')
  c.restore()
}

// Feather fans are shared by the diving griffin and the seraph.
function pinions(t,charge,scale){
  for(let j=1;j>=0;j--){
    c.save()
    c.rotate(.13*sin(t*3)+.28*charge+j*.58)
    c.scale(scale*(1-j*.2),scale)
    for(let i=0;i<13;i++){
      const u=i/12,x=-134+76*u,y=-118+166*u+7*sin(t*4-i*.3)
      const fill=gradient(x,y,-8,0,j?'#8a7450':'#c8c0a8','#8a7450','#3a3030')
      path([0,0,-60,-66,x+21,y+27,x,y,x+4,y+26,-55+39*u,-6+i*2],fill,'#5e463c')
      path([x,y,x+25,y+29,-16,-12],null,'#c8b48aac',1.3)
    }
    path([0,0,-54,-65,-98,-68,-53,-75,-12,-46],metal(-56,50),brass,3)
    c.restore()
  }
}
function griffin(b,t,q){
  const step=b.move?gait(b.step)*19:0
  c.translate(0,-32-10*sin(t*4)-44*q)
  path([-30,-41,-93,-19,-145,-64,-134,-37,-96,-14,-59,-16],brass,black)
  for(const i of [-1,1]){
    const d=i*(37+step)
    segment(37*i,-41,d,-8,10)
    path([d-8,-14,d+8,-16,d+27,-4,d+33,8,d+18,0,d+13,9,d+5,2,d,8],brass,black)
  }
  oval(-9,-53,65,35,gradient(0,-87,0,-19,'#a08050','#6a4020','#281214'),black)
  c.save();c.translate(-4,-66);pinions(t*1.7,q,1.22);c.restore()
  c.translate(56+q*16,-95+q*20)
  for(let i=5;i>=0;i--){
    path([-39,-26+i*13,-7,-41+i*12,29,-19+i*11,12,23+i*8,-1,7+i*8,-31,24+i*8],
      gradient(-40,0,24,0,'#5a4638','#c8c0a8','#a09070'),black)
  }
  path([10,-9,37,-5,49,5,45,23,34,9,7,8],gradient(0,-9,0,19,'#c8b48a','#8a6030','#442007'),black,2)
  path([-22,-22,19,-14,9,-4,-2,-7],black)
  oval(6,-9,4,3,'#b09060')
}
function minotaur(b,t,q){
  const walk=b.move?gait(b.step):0
  c.scale(1.32,1.32)
  leg(1,walk,0);leg(-1,-walk,0)
  c.translate(0,-62);c.rotate(-q*.28+clamp((b.t-1)*7,0,1)*q*.84)
  const hide=gradient(-48,0,45,0,'#321a14','#aa5f32','#4a2319','#170e10')
  path([-21,12,-48,-44,-34,-76,22,-77,51,-55,24,10],hide,black,3)
  for(let i=0;i<4;i++)path([-28,i*7-16,0,i*7-9,31,i*7-19],null,brass,3)
  for(const i of [-1,1]){
    const x=47*i+q*45,y=-21+13*i-q*40
    segment(i*35,-50,x,y,18)
    oval(x,y,17,16,hide,black)
  }
  c.translate(13,-79)
  for(const i of [-1,1]){
    c.save();c.scale(i,1)
    path([9,-19,39,-33,48,-61,50,-31,34,-10,14,-1],gradient(26,-54,22,-4,'#c8c0a8','#a08050','#4a2814'),black,2)
    c.restore()
  }
  path([-33,-23,-19,-36,18,-32,32,-17,22,8,29,25,5,35,-22,12],hide,black,2)
  path([-26,-22,10,-11,28,-20,14,-1,0,-4],black)
  path([-14,-15,6,-9,0,-6],'#b09060')
  oval(15,16,19,10,'#1f1413',brass)
  oval(19,27,7,8,null,'#b89a68')
}
function basilisk(b,t,q){
  const scales=gradient(0,-112,0,0,'#6a7864','#243028','#0c100e')
  for(let i=19;i>=0;i--){
    const x=28-i*12,y=-25-12*sin(t*3-i*.44)
    oval(x,y,33-i,26-i,scales,'#121814')
    path([x-8,y-16,x-24,y-48+i*2,x+7,y-16],scales,brass)
  }
  for(let i=0;i<12;i++){
    const x=15-28*sin(i*.39)+q*i*1.5,y=-32-i*9+8*sin(t*3)
    oval(x,y,36-i,25,scales,'#4c5c4a')
    path([x-19,y+4,x-54,y-22,x-21,y-13],scales,'#6a7864')
    if(i===11)c.translate(x,y)
  }
  for(let j=0;j<5;j++)path([-18,-9,-78+j*20,-57-22*sin(j*.75),15,-20],scales,'#8a9a78',2)
  path([-28,-23,10,-37,55,-11,70,11,32,5,8,29,-25,13],scales,black,2)
  path([9,-19,44,-9,14,-4],black)
  oval(22,-12,5,5,'#8a9a68')
  glow(22,-12,19+q*62,'#6a7864ca')
  path([34,6,43,24,52,8],'#d4c09a')
}
