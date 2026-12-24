// Heads and weapons for the playable heroes, the last three bosses and the
// armoured guards. All shapes are posed by knight() in draw.js.
const heroCloth=[
  ['#28070c','#ad1c24','#410812'],['#2b160c','#a8622b','#3b1d10'],['#17202b','#c8a23f','#2b2f3a'],
  ['#160d24','#6f46a0','#23133a'],['#0e2417','#4f8a42','#17301f']
]
const bossCloth=[
  ['#05211f','#2f9c8d','#0b2d33'],['#26140a','#8a4a1f','#1a0f0a'],['#1c1030','#f0d8ee','#4a2a63']
]
const guardCloth={10:['#0b1a24','#2f6f86','#112833'],11:['#1a1420','#7d6a94','#241b2e']}
function heroFace(id,ally=false){return id?22+id:ally?7:0}
function bossFace(id){return id<6?id+1:10+id}
function guardFace(kind){return kind<8?kind+8:kind+11}
function heroHead(id,cloth,lit){
  if(id===1){
    // Bare face, braided beard and a fur-trimmed iron cap.
    path([-11,-3,-8,-14,4,-18,13,-9,14,4,8,13,-6,12],gradient(-10,0,14,0,'#7a4a34','#c58a64','#e0ab82'),black,1.6)
    path([-2,4,14,3,15,12,9,27,5,20,1,30,-3,17,-9,14],gradient(0,4,4,28,'#b4541f','#7a3213'),black,1.4)
    path([-14,-5,-11,-18,3,-24,15,-14,17,-6,3,-10],metal(1,15),black,1.7)
    for(let i=0;i<5;i++)path([-15+i*7,-3,-12+i*7,-13,-7+i*7,-4],'#8f7a62',black)
    path([5,-4,12,-3],null,lit,2.4)
  }else if(id===2){
    // Flat great helm with a barred cross.
    path([-14,11,-14,-17,14,-17,16,-3,14,13,2,18],metal(0,17),black,2)
    path([-14,-17,14,-17,14,-12,-14,-12],brass,black)
    path([-3,-3,16,-3],null,black,5);path([0,-3,15,-3],null,lit,2)
    path([7,-12,7,15],null,brass,3)
    for(let i=0;i<3;i++)oval(1,5+i*4,1.3,1.3,black)
  }else if(id===3){
    // Loose dark hair under a hood of woven thorns.
    path([-19,25,-20,-8,-6,-23,12,-19,20,-3,13,6,-2,2,-7,26],gradient(-18,0,18,0,...cloth),black,2)
    path([-3,-9,11,-11,15,0,10,11,1,9],gradient(0,0,14,0,'#a9775f','#e8bf9f'),black,1.2)
    path([-6,-11,-10,18,-1,24,-1,-7],'#2c1d41',black)
    for(let i=0;i<5;i++){const x=-15+i*7,y=-14-7*sin(i*.8);path([x-4,y+4,x-2,y-10,x+5,y+3],'#53a975',black)}
    path([7,-3,13,-3],null,lit,2.4)
  }else{
    // Peaked travelling hood and a scarf across the mouth.
    path([-20,18,-17,-10,-4,-25,17,-13,14,-6,4,-6,-2,14],gradient(-18,0,14,0,...cloth),black,2)
    path([1,-7,13,-8,15,2,3,4],'#c58a64',black)
    path([-4,2,16,1,13,13,1,17],cloth[1],black,1.4)
    path([-13,-14,-28,-34,-21,-13],'#e3edf1',black)
    path([6,-4,13,-4],null,lit,2.4)
  }
}
function heroWeapon(id,lit){
  path([-30,-2.5,78,-2.5,78,2.5,-30,2.5],gradient(0,-3,0,3,brass,'#573731','#312128'),black)
  if(id===1){
    for(const side of [-1,1])path([58,0,52,side*13,50,side*31,70,side*37,90,side*30,86,side*12,78,0],metal(70,30),black,2)
    for(const side of [-1,1])path([50,side*31,70,side*37,90,side*30],null,'#ebffff',2.5)
    path([78,-4,96,0,78,4],metal(86,6),black)
  }else if(id===2){
    for(let i=-2;i<=2;i++)path([60,i*3,70,i*9-2,87,i*9,97,i*3],metal(78,18),black,1.6)
    oval(79,0,11,9,brass,black);path([90,-4,107,0,90,4],metal(97,6),black)
  }else if(id===3){
    path([72,0,80,-14,95,-17,104,-7,98,2,92,-6,84,-5,82,3],'#34775a',black,1.6)
    for(let i=0;i<4;i++)path([i*17,-2,i*17+5,-9,i*17+8,-2],'#53a975',black)
    glow(93,-3,22,lit+'bb');oval(93,-3,5,5,'#fffbee')
  }else{
    path([78,-2,96,-2,96,2,78,2],'#81533c',black)
    path([90,-8,124,0,90,8,96,0],metal(105,10),black,1.6)
    path([82,-3,74,-15,86,-6],'#b42d32',black);path([82,3,74,17,88,6],'#b42d32',black)
  }
}
function lateHead(id,lit){
  if(id===6){
    // Wimple, coral crown and beads of water.
    path([-24,30,-22,-8,-9,-25,10,-23,20,-4,17,22,6,29,4,8,-6,10,-9,31],gradient(-22,0,20,0,'#a1eff5','#ebffff','#4595b6','#13342f'),black,2)
    path([-5,-10,13,-12,16,3,8,14,-2,9],'#a4b5c1',black,1.4)
    for(let i=-2;i<=2;i++){
      const x=i*8+1,h=-24+Math.abs(i)*4
      path([x-3,h,x-6,h-13,x-1,h-8,x+2,h-22,x+4,h-7,x+9,h-13,x+4,h+1],'#c57b72',black)
    }
    path([2,-4,14,-4],null,lit,3);glow(8,-4,17,lit+'99')
    path([10,2,9,12],null,'#ebffff',2)
  }else if(id===7){
    // A diver's riveted bell helm with one round window.
    path([-20,15,-22,-6,-12,-23,6,-26,20,-14,22,8,14,18],gradient(-20,0,20,0,'#312128','#81533c','#dca557','#573731'),black,2)
    for(let i=0;i<7;i++)oval(-17+i*6,13+i%2*2,1.7,1.7,'#f8d383',black)
    oval(7,-4,11,11,'#101321',brass);oval(7,-4,7,7,lit,black)
    path([7,-13,7,5],null,black,2);path([-1,-4,15,-4],null,black,2);glow(7,-4,20,lit+'88')
    path([-16,-20,-24,-36,-15,-35,-8,-24],'#573731',black)
  }else{
    // Five half-masks set around a single empty face.
    const inks=['#b42d32','#c57b72','#dca557','#9863ad','#53a975']
    for(let i=0;i<5;i++){
      c.save();c.rotate(-1.35+i*.62)
      path([-7,-12,-8,-31,0,-41,8,-31,7,-12],gradient(-8,0,8,0,inks[i],'#fffbee',inks[i]),black,1.5)
      path([-4,-26,-1,-24],null,black,2);path([2,-24,5,-26],null,black,2);c.restore()
    }
    path([-12,-8,0,-17,13,-9,14,6,3,18,-9,9],'#130f24',lit,1.8)
    oval(3,0,4,4,lit);glow(3,0,24,lit+'aa')
  }
}
function lateWeapon(id,lit){
  if(id===6){
    path([-34,-3,84,-3,84,3,-34,3],gradient(0,-3,0,3,'#a1eff5','#215346'),black)
    path([82,-3,100,-14,119,-6,118,12,102,17,94,8,103,8,110,3,107,-4,99,-5,88,4],'#c57b72',black,2)
    oval(101,2,5,5,'#ebffff');glow(101,2,24,lit+'aa')
  }else if(id===7){
    path([-34,-4,96,-4,96,4,-34,4],metal(30,8),black,1.6)
    path([84,-4,92,-29,78,-45,71,-26,58,-35,66,-52,92,-52,113,-28,117,0,113,28,92,52,66,52,58,35,71,26,78,45,92,29,84,4],metal(92,40),black,2)
    oval(-34,0,9,9,null,brass)
    for(let i=0;i<5;i++)oval(-46-i*9,i*3,6,4,null,'#dca557')
  }else{
    path([-17,-3,15,-3,15,3,-17,3],brass,black)
    path([12,-10,88,-8,112,0,88,8,12,10],gradient(0,-9,0,9,'#fffbee','#be92d5','#4b3061'),black,1.8)
    path([18,0,102,0],null,lit,3)
    path([13,-3,3,-23,18,-14,23,0,18,14,3,23],brass,black)
  }
}
function guardHead(kind,lit,cloth){
  if(kind===10){
    path([-13,8,-14,-9,1,-22,15,-9,16,4,4,14],metal(0,15),black,1.7)
    path([-25,-6,1,-18,27,-5,2,-9],metal(0,22),black,1.6)
    path([4,-3,15,-3],null,lit,2.6);path([-2,-18,-6,-37,5,-31,3,-18],cloth[1],black)
  }else{
    path([-21,19,-16,-12,-1,-24,16,-14,17,4,5,-7,-1,14],gradient(-18,0,16,0,...cloth),black,2)
    path([2,-9,14,-9,14,5,8,12,2,6],'#e3edf1',black);oval(10,-4,2.7,2.7,lit)
    path([6,5,13,4],null,black,2)
  }
}
function guardWeapon(kind,charge){
  if(kind===10){
    path([-52,-2,122,-2,122,2,-52,2],'#81533c',black)
    path([112,-7,146,0,112,7],metal(128,8),black);path([106,3,99,23,117,17,116,3],metal(108,12),black)
  }else{
    c.rotate(-.05)
    path([8,-46,22,-30,28,0,22,30,8,46],null,'#dca557',5)
    path([8,-46,8-charge*24,0,8,46],null,'#e3edf1',1.6)
    path([-20*charge,0,48,0],null,'#fff1c2',2.4);path([44,-5,56,0,44,5],metal(50,6),black)
  }
}
function gargoyle(b,t,q){
  const stone=gradient(-44,0,44,0,'#25283d','#5a607b','#94aaca','#3e425b')
  c.translate(0,-10-q*96)
  for(const side of [-1,1]){
    c.save();c.translate(-6,-84);c.scale(side,1);c.rotate(-.35*q+.06*sin(t*3))
    path([0,0,42,-58,96,-70,78,-34,86,-10,58,-18,47,10,28,-6],stone,black,2)
    path([0,0,42,-58,96,-70],null,'#b4cce0',2);path([42,-58,58,-18],null,black,2)
    c.restore()
  }
  for(const x of [-20,18]){
    path([x-13,-46,x+13,-46,x+17,-14,x+24,0,x-13,0,x-9,-20],stone,black,2)
    for(let j=0;j<3;j++)path([x-8+j*10,-3,x-3+j*10,7,x+1+j*10,-3],'#e3edf1',black)
  }
  path([-33,-46,-38,-86,-12,-108,21,-103,38,-78,30,-42],stone,black,2)
  for(let i=0;i<3;i++)path([-20,-86+i*13,3,-80+i*13,26,-88+i*13],null,black,2)
  path([32,-88,54,-68+q*22,46,-46+q*28,30,-62],stone,black,2)
  path([-3,-106,4,-134,28,-132,44,-114,36,-98,14,-94],stone,black,2)
  path([6,-130,-8,-154,17,-137],'#b4cce0',black);path([24,-132,29,-158,35,-129],'#b4cce0',black)
  path([26,-104,44,-108,38,-99],black);oval(28,-118,4,4,'#ff9f71');glow(28,-118,18,'#ff6946aa')
}
function wisp(b,t,q){
  const r=22+q*16,bob=sin(t*4)*8
  c.translate(0,-88+bob)
  glow(0,0,64+q*80,'#f8d383cc')
  for(let i=0;i<7;i++){
    const x=(i-3)*8
    path([x-5,18,x+sin(t*5+i)*9,54+12*sin(i*2),x+5,18],'#dca557','#573731')
  }
  path([-r,r,-r*.8,-r,r*.8,-r,r,r],q>.7?'#ff9f71':'#573731',brass,3)
  path([-r*.55,r*.72,-r*.45,-r*.66,r*.45,-r*.66,r*.55,r*.72],'#fff1c2')
  path([-r*.9,-r,0,-r-19,r*.9,-r],'#81533c',black,2);oval(0,-r-25,7,7,null,brass)
  for(const x of [-6,7])oval(x,-2,3,5,black)
  path([-6,10,1,7,8,10],null,black,2.4)
}
// Portraits past the painted atlas are close-ups of the combat figures.
const plates=new Map()
function plate(n){
  if(plates.has(n))return plates.get(n)
  const layer=surface(),image=layer.canvas,size=96,held=c
  image.width=image.height=size
  c=layer
  const hue=['#112d48','#573731','#2c1d41','#25283d','#573731','#112d48','#2c1d41','#6f3b49','#312128','#2c1d41','#13342f'][n-16]
  c.fillStyle=gradient(0,0,size,size,'#070911',hue,'#101321');c.fillRect(0,0,size,size)
  const still={x:0,dir:1,hp:1,t:0,a:'',move:0,step:0,flash:0,phase:1,hero:0}
  const boss=n<19,kind=n-11,person=!boss&&n>22,height=boss?[1.72,1.95,1.8][n-16]:person?1.12:.92
  const beast=n===19||n===20
  // Focal point above the ground, and the world width that fits the frame.
  const [fx,fy,span]=beast?(n===19?[14,118,120]:[0,96,112]):[7*height,(boss?121:113)*height,(boss?96:66)*height]
  c.translate(size/2,size/2);c.scale(size/span,size/span);c.translate(-fx,fy-615)
  if(boss)knight({...still,id:n-10},-1,0)
  else if(person)knight({...still,hero:n-22},0,0)
  else if(n===19||n===20){c.translate(0,615);(n===19?gargoyle:wisp)(still,0,0)}
  else knight({...still,kind},-2,0,guards[kind])
  inkLayer(layer);c=held
  plates.set(n,image)
  return image
}
