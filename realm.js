// World coordinates are metres. The simulation uses centimetres.
function buildRealm(g,scene){
  const {group,part,batch}=sculpture
  const id=g.boss.id,road=g.road,terrain=group(),skyline=group()
  const base=['#354051','#5986a1','#503631','#463758'][id]
  const tile=['#656675','#99c0d4','#855444','#766088'][id]
  const accent=['#d59950','#9de5ff','#ff9638','#d29efa'][id]
  const metal='#af8855',dark='#21202d',ember='!'+accent
  let seed=173+id*177+road
  const random=()=>((seed=(seed*16807)%2147483647)/2147483647)
  function floor(x,z,w,d){
    part(terrain,'box',dark,x,-.332,z,w,.59,d)
    const nx=Math.ceil(w/.98),nz=Math.ceil(d/.8),dx=w/nx,dz=d/nz
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const tone=new THREE.Color(tile).lerp(new THREE.Color(base),random()*.8)
      part(terrain,'box','#'+tone.getHexString(),x-w/2+(i+.5)*dx,-.052+random()*.008,z-d/2+(j+.5)*dz,dx-.016,.1,dz-.015)
    }
    for(const s of [-1,1]){
      part(terrain,'box',metal,x,.01,z+s*(d/2-.11),w,.018,.045)
      part(terrain,'box',metal,x+s*(w/2-.11),.01,z,.045,.018,d)
      for(let i=.35;i<w;i+=.68)part(terrain,'box',base,x-w/2+i,-.365,z+s*d/2,.641,.52,.15)
      for(let i=1;i<w;i+=3.2){
        part(terrain,'plate',base,x-w/2+i,-3.2,z+s*(d/2-.18),.52,6,.55)
        part(terrain,'spike',dark,x-w/2+i,-1.84,z+s*(d/2-.18),.91,2.83,.94,PI)
      }
    }
  }
  function inlay(x,z,r,col=metal){
    for(const f of [1,.89,.38])part(terrain,'ring',col,x,.027,z,r*f,r*f,.063,-PI/2)
    for(let i=0;i<12;i++){
      const a=i*PI/6
      part(terrain,'gem',col,x+sin(a)*r*.65,.022,z+cos(a)*r*.65,r*.049,.02,r*.237,0,a)
    }
  }
  function beacon(x,z,h){
    part(terrain,'plate',base,x,h*.45,z,.19,h,.19)
    for(let j=0;j<4;j++)part(terrain,'spike',metal,x+.139*sin(j*1.571),h+.067,z+.139*cos(j*1.571),.028,.346,.028)
    for(const y of [.11,h*.85])part(terrain,'plate',metal,x,y,z,.231,.132,.231)
    part(terrain,'gem',ember,x,h+.12,z,.119,.239,.119)
  }
  function column(x,z,h){
    part(skyline,'shaft',base,x,h/2-10,z,.46,h+20,.46)
    for(let j=0;j<6;j++)part(skyline,'shaft',j%2?dark:metal,x,h-j*.183,z,.72-j*.046,.14,.72-j*.046)
    for(let j=0;j<6;j++)part(skyline,'shaft',tile,x+.427*cos(j*PI/3),h/2-10,z+.427*sin(j*PI/3),.077,h+19,.077)
    part(skyline,'spike',base,x,h+1.57,z,.63,3.2,.63)
    part(skyline,'gem',ember,x,h+3.27,z,.093,.37,.093)
  }
  const center=road?8.5:7
  floor(center,0,road?17:14,road?5:8.6)
  if(road){
    const {x,side,seals,altar}=g.site,exit=x/100
    floor(exit,side*4.24,3.1,3.48)
    floor(exit,side*8.5,8.9,5.02)
    for(const p of seals)inlay(p.x/100,p.z/100,.72)
    inlay(exit,altar.z/100,.81)
    for(const sign of [-1,1]){
      for(const d of [2.58,5.84])beacon(exit+sign*1.45,d*side,.76)
      for(let x=1;x<17;x+=2.6)if(Math.abs(x-exit)>1.84||sign!==side)beacon(x,sign*2.36,.57)
      for(const j of [6.25,10.72])beacon(exit+sign*4.21,side*j,1.19)
      part(terrain,'spike',metal,16.46,.97,sign*.83,.172,1.96,.182,0,0,-.01)
    }
    for(const x of [2,8.5,15])inlay(x,0,1.17)
    for(let i=0;i<5;i++)part(terrain,'gem',ember,exit,.026,side*(2+i*.86),.088,.038,.23)
    inlay(16.34,0,.81)
  }else{
    inlay(7,0,3.76)
    for(const s of [-1,1])for(let i=0;i<6;i++)beacon(.48+i*2.61,s*4.13,.76)
  }
  // A broken ambulatory several metres below and behind the playable court.
  for(let i=-4;i<=5;i++){
    const x=center+i*5,z=-14-Math.abs(i)*.69
    const h=4.9+random()*2.5
    if(i!==0)column(x,z,h)
    if(i!==-1&&i!==0)for(let j=0;j<13;j++){
      const a=PI*j/12
      part(skyline,'box',base,x+2.5+2.48*cos(a),h-2.54+2.44*sin(a),z,.57,.704,.86,0,0,a)
    }
    if(id===1&&i!==0&&i!==-1)for(let j=0;j<4;j++){
      const height=4+random()*9
      part(skyline,'gem',j%2?tile:'#76cbea',x+j,-2,z-3,.97,height,1,.16,0,random()-.5)
    }
    if(id===2&&i!==0){
      part(skyline,'shaft','!#ff6526',x+.83,-1,z+1,.17,16,.145)
      for(let j=0;j<9;j++)part(skyline,'ring',metal,x-.8,h-j*.52,z,.19,.342,.19,0,j%2*PI/2)
    }
    if(id===3)for(let j=0;j<6;j++)part(skyline,'gem',j%2?ember:'#a465b8',x+random()*4,random()*9-2,z+random()*4,.118,.26,.118)
  }
  for(let i=0;i<14;i++){
    const x=center+(random()-.5)*77,z=-22-random()*18,h=random()*12+1
    if(Math.abs(x-center)<13)continue
    part(skyline,'rock',base,x,-6,z,4.3,h,4)
    part(skyline,'spike',dark,x,h-5,z,1.9,6,2)
  }
  for(const s of [-1,1]){
    const x=center+s*(road?9.6:8.6)
    for(let i=0;i<4;i++){
      const z=-2.6-i*3.2
      column(x,z,3+random()*3.5)
      if(id===0||id===3){
        part(skyline,'box',id===0?'#821c30':'#5e307f',x+.6*s,1.86,z+.23,1.02,4.27,.09)
        part(skyline,'gem',metal,x+.6*s,1.71,z+.29,.3,.73,.04)
      }
    }
  }
  const fixed=batch(terrain,scene),far=batch(skyline,scene)
  return ()=>{fixed.dispose();far.dispose()}
}
