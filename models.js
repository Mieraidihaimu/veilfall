// Y up. The rest pose faces local +Z. Every limb rotates about its parent joint.
const sculpture=(()=>{
  const T=THREE
  const shapes={
    box:new T.BoxGeometry(),orb:new T.SphereGeometry(1,12,8),
    gem:new T.OctahedronGeometry(),rock:new T.DodecahedronGeometry(),
    shaft:new T.CylinderGeometry(1,1,1,12),plate:new T.CylinderGeometry(.72,1,1,10),
    spike:new T.ConeGeometry(1,1,8),ring:new T.TorusGeometry(1,.037,6,40),
    disk:new T.CircleGeometry(1,40)
  }
  const gold='#dbac63',ink='#10111f',iron='#42536a',silver='#a5b5c2'
  function group(parent,x=0,y=0,z=0){
    const o=new T.Group()
    o.position.set(x,y,z);parent?.add(o);return o
  }
  function part(parent,type,color,x,y,z,sx,sy=sx,sz=sx,rx=0,ry=0,rz=0){
    const o=group(parent,x,y,z)
    o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz)
    o.kind=type;o.pigment=color
    return o
  }
  // Instance repeating masonry and armour by shape and shading, even when animated.
  // Weathered stone with fine grain, veins, chipped borders and worn corners.
  const stone=(()=>{
    const size=256,board=document.createElement('canvas')
    board.width=board.height=size
    const ctx=board.getContext('2d'),pixels=ctx.createImageData(size,size)
    let seed=531
    const random=()=>((seed=(seed*16807)%2147483647)/2147483647)
    const source=Array.from({length:65536},random)
    const sample=(x,y)=>source[(Math.floor(x)&255)+256*(Math.floor(y)&255)]
    const noise=(x,y)=>{
      const u=x%1,v=y%1
      return (1-v)*((1-u)*sample(x,y)+u*sample(x+1,y))+v*((1-u)*sample(x,y+1)+u*sample(x+1,y+1))
    }
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const i=(x+y*size)*4
      const edge=Math.min(x,255-x,y,255-y)
      const vein=noise(x/42,y/39)+.41*noise(x/9,y/13)+.23*noise(x/4,y/3)
      const pit=Math.abs(vein-.693)<.013?47:0
      const v=151+60*vein+random()*42-pit-(edge<3+2*random()?49:edge<7? -22:0)
      pixels.data.set([v,v,v,255],i)
    }
    ctx.putImageData(pixels,0,0)
    const texture=new T.CanvasTexture(board)
    texture.anisotropy=4
    return texture
  })()
  function batch(root,scene,dynamic=false){
    const groups=new Map()
    root.traverse(o=>{
      if(!o.kind)return
      const bright=o.pigment.startsWith('!')
      const key=o.kind+bright
      if(!groups.has(key))groups.set(key,{items:[],bright,geometry:shapes[o.kind]})
      groups.get(key).items.push(o)
    })
    const lit=new T.MeshPhongMaterial({map:dynamic?null:stone,flatShading:!dynamic,shininess:dynamic?28:8,specular:dynamic?0x918778:0x353340,side:T.DoubleSide})
    const lamp=new T.MeshBasicMaterial({side:T.DoubleSide})
    for(const g of groups.values()){
      g.mesh=new T.InstancedMesh(g.geometry,g.bright?lamp:lit,g.items.length)
      g.mesh.frustumCulled=false
      g.mesh.castShadow=dynamic&&!g.bright
      g.mesh.receiveShadow=!g.bright
      if(dynamic)g.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      g.items.forEach((o,i)=>g.mesh.setColorAt(i,new T.Color(o.pigment.replace('!',''))))
      scene.add(g.mesh)
    }
    const update=()=>{
      root.updateMatrixWorld(true)
      for(const g of groups.values()){
        g.items.forEach((o,i)=>g.mesh.setMatrixAt(i,o.matrixWorld))
        g.mesh.instanceMatrix.needsUpdate=true
      }
    }
    update()
    return {update,dispose(){
      for(const {mesh} of groups.values()){scene.remove(mesh);mesh.dispose()}
      lit.dispose();lamp.dispose()
    }}
  }
  function knight(parent,role,kind,cloth){
    const boss=role==='boss',foe=role==='guard',hero=role==='player'
    const witch=foe&&kind===2,ghost=foe&&kind===3
    const light='!'+(hero?'#ffecb5':boss?roster[kind].light:witch?'#62ffe3':ghost?'#eddeff':'#ff7b50')
    const steel=hero?'#415778':ghost?'#9e93ca':witch?'#174953':boss?['#332e42','#457ca0','#5d3533','#442852'][kind]:iron
    const trim=hero||boss&&kind===0?gold:boss&&kind===2?'#d47634':silver
    const root=group(parent),pelvis=group(root,0,.88),chest=group(pelvis),head=group(chest,0,.79)
    const legs=[],arms=[],cape=[],wings=[]
    const giant=boss&&kind===2
    chest.scale.x=giant?1.34:1
    for(const side of [-1,1]){
      const hip=group(pelvis,side*.145),knee=group(hip,0,-.41),foot=group(knee,0,-.38)
      legs.push({hip,knee,foot,side})
      part(hip,'plate',ink,0,-.19,0,.138,.39,.14)
      part(hip,'plate',steel,0,-.15,0,.15,.23,.144)
      part(knee,'plate',steel,0,-.18,0,.102,.36,.111,Math.PI)
      part(knee,'rock',trim,0,0,.065,.125,.137,.09)
      part(foot,'rock',ink,0,-.012,.05,.127,.103,.205)
      part(foot,'plate',steel,0,.02,.12,.123,.092,.145)
      part(foot,'box',trim,0,-.023,.17,.222,.021,.1)
      const shoulder=group(chest,side*.332,.5,0),elbow=group(shoulder,0,-.32),hand=group(elbow,0,-.304)
      arms.push({side,shoulder,elbow,hand})
      part(shoulder,'shaft',ink,0,-.15,0,.096,.32,.097)
      for(let j=0;j<3;j++){
        part(shoulder,'plate',j===2?trim:steel,0,.067-j*.066,0,.17+j*.009,.13,.22)
        part(shoulder,'plate',j===2?steel:trim,0,.015-j*.066,0,.175+j*.009,.026,.224)
      }
      if(boss)for(let i=0;i<3;i++)part(shoulder,'spike',trim,.115*side,.198,i*.11-.1,.061,.37,.065,0,0,-side*.52)
      part(elbow,'orb',ink,0,0,0,.106)
      part(elbow,'plate',steel,0,-.148,0,.114,.27,.115,Math.PI)
      part(elbow,'shaft',trim,0,-.244,0,.093,.043,.096)
      part(hand,'rock',ink,0,0,0,.092,.12,.111)
    }
    part(chest,'plate',steel,0,.331,0,.341,.55,.218,Math.PI)
    for(let i=0;i<4;i++){
      part(chest,'plate',steel,0,.037+i*.085,0,.255+i*.012,.121,.18+i*.013)
      part(chest,'plate',trim,0,.001+i*.085,0,.256+i*.012,.019,.181+i*.013)
    }
    part(chest,'gem',trim,0,.405,.219,.094,.178,.045)
    part(chest,'gem',light,0,.415,.257,.034,.081,.018)
    part(chest,'plate',ink,0,-.06,0,.287,.14,.201)
    part(chest,'box',gold,0,-.064,.195,.115,.09,.041)
    part(chest,'box',cloth,0,-.246,.178,.207,.32,.031,-.15)
    part(chest,'gem',gold,0,-.29,.212,.052,.092,.007)
    part(chest,'orb',cloth,0,.602,-.02,.323,.119,.241)
    // Overlapping articulated strips keep the hem moving independently of the torso.
    for(let i=-3;i<=3;i++){
      let segment=group(chest,i*.078,.586,-.172)
      const strips=[]
      for(let j=0;j<4;j++){
        if(j)segment=group(segment,0,-.294,0)
        part(segment,'box',Math.abs(i)===3?trim:cloth,0,-.153,0,Math.abs(i)===3?.028:.101+j*.021,.328,.036)
        if(j===3)part(segment,'spike',cloth,0,-.375,0,.085,.155,.028,Math.PI)
        strips.push(segment)
      }
      cape.push(strips)
    }
    part(head,'orb',steel,0,.032,0,.188,.219,.197)
    part(head,'plate',ink,0,-.014,.055,.189,.153,.171)
    part(head,'plate',steel,0,-.09,.077,.159,.132,.158,Math.PI)
    part(head,'box',light,0,.005,.224,.231,.023,.023)
    part(head,'box',trim,0,.036,.222,.328,.024,.037)
    part(head,'gem',trim,0,.039,.227,.029,.202,.025)
    for(const side of [-1,1]){
      part(head,'plate',trim,.174*side,0,0,.056,.078,.056,0,0,Math.PI/2)
      for(let i=1;i<4;i++)part(head,'box',ink,i*side*.032,-.084,.224-i*.008,.013,.061,.012)
      if(hero)for(let i=0;i<3;i++)part(head,'spike',trim,.177*side,.113+i*.04,-.064-i*.035,.04,.21,.045,-.78,0,-side*.21)
    }
    if(hero){
      part(head,'rock',cloth,0,.26,-.041,.067,.063,.165)
      part(head,'spike',cloth,0,.208,-.215,.081,.33,.08,-2.34)
    }
    if(boss||ghost||foe&&kind===1){
      if(giant){
        for(const s of [-1,1])part(head,'spike',gold,.251*s,.224,0,.099,.52,.097,0,0,-s*.63)
      }else{
        part(head,'shaft',trim,0,.127,0,.205,.078,.206)
        for(let i=0;i<9;i++)part(head,'spike',kind===1&&boss?light:trim,.166*sin(i*.698),.252,.166*cos(i*.698),.058,.214+.15*(i%2),.058)
      }
      if(boss)part(chest,'ring',light,0,.85,-.28,.414,.414,.414)
    }
    if(witch){
      part(head,'shaft',ink,0,.115,0,.47,.047,.47)
      part(head,'spike',cloth,-.09,.368,0,.27,.57,.27,0,0,.35)
      part(head,'shaft',gold,0,.176,0,.231,.034,.231)
    }
    if(ghost||witch||boss&&kind%2){
      part(pelvis,'plate',cloth,0,-.345,0,.41,.94,.353)
      for(let i=0;i<8;i++)part(pelvis,'spike',steel,.32*cos(.785*i),-.72,.3*sin(.785*i),.128,.44,.133,Math.PI)
    }
    if(boss&&kind%2)for(const s of [-1,1])for(let i=0;i<5;i++){
      const w=group(chest,s*.22,.42,-.23)
      part(w,'gem',kind===1?'#99d7f4':'#7b4fa7',0,.65,0,.13,.747,.075)
      part(w,'gem',light,0,.85,.034,.033,.48,.03)
      wings.push({w,s,i})
    }
    const blade=group(arms[0].hand)
    if(giant||witch||boss&&kind>0){
      part(blade,'shaft',gold,0,0,.42,.035,1.5,.035,Math.PI/2)
      if(giant){
        part(blade,'box',ink,0,0,1,.44,.78,.362)
        for(const s of [-1,1])part(blade,'box',trim,0,s*.31,1,.488,.118,.41)
        part(blade,'gem',light,-.23,0,1,.042,.26,.133)
      }else if(boss&&kind===3){
        part(blade,'spike',silver,0,.34,1.06,.142,.94,.085,-.35)
        part(blade,'spike',light,0,.69,.724,.08,.584,.047,-1.11)
      }else{
        part(blade,'ring',gold,0,0,1.15,.21,.21,.21,0,Math.PI/2)
        part(blade,'gem',light,0,0,1.15,.11,.11,.31)
      }
    }else{
      part(blade,'shaft',trim,0,0,0,.037,.44,.037,Math.PI/2)
      part(blade,'box',trim,0,0,.168,.073,.427,.065)
      part(blade,'box',silver,0,0,.642,.043,.112,.952)
      part(blade,'spike',silver,0,0,1.2,.058,.186,.056,Math.PI/2)
      part(blade,'box',light,-.023,0,.665,.006,.016,.934)
    }
    return {root,pose(p,t,wind,fall){
      const roll=p.a==='roll'?p.t/.53:0,walking=!!p.move&&!p.a
      const hurt=p.a==='hurt'||p.a==='stun',healing=p.a==='heal',dead=!p.hp
      const rage=p.a==='rage'?sin(Math.PI*p.t/1.7):0
      const load=wind?smooth(p.t/(wind*.65)):0
      const slash=wind?smooth((p.t-wind+.115)/.218):0
      const settle=wind?1-smooth((p.t-wind-.105)/(wind<.3?.125:.34)):0
      const draw=load*settle,sweep=slash*settle
      const tuck=sin(roll*Math.PI)
      pelvis.position.y=.88+.02*sin(t*2.7)+(walking?.04*Math.abs(sin(p.step)):0)-.31*tuck-.17*Number(hurt)-.56*fall+rage*.11
      if(ghost||witch)pelvis.position.y+=.21+.087*sin(t*3)
      pelvis.rotation.x=dead?-1.38*fall:roll*2*Math.PI
      if(roll)pelvis.position.y=.88+.15*tuck
      chest.rotation.set(.08+.12*Number(walking)+.49*Number(hurt)-.24*draw+.53*sweep-.38*rage+.62*tuck,.62*draw-1.22*sweep+.1*sin(p.step),.14*sweep)
      head.rotation.set(.061*sin(t*2.5)-rage*.46-.38*Number(healing),-.56*chest.rotation.y,0)
      for(const {hip,knee,foot,side} of legs){
        const stride=walking?side*sin(p.step):0,lift=walking?Math.max(0,side*cos(p.step)):0
        hip.rotation.set(-.18-.53*stride-.34*lift-1.32*tuck-.26*Number(hurt)+side*(.155+.26*sweep),0,side*.126)
        knee.rotation.x=.32+.77*lift+.98*tuck+.44*Number(hurt)
        foot.rotation.x=-hip.rotation.x-knee.rotation.x
      }
      for(const {shoulder,elbow,side} of arms){
        const right=side<0
        const attack=right?draw*1.36-sweep*1.96:-.35*draw+.78*sweep
        shoulder.rotation.set(-.18+(walking?.45*side*sin(p.step):0)-attack-.45*tuck-1.62*rage-(healing&&!right?1.21:0),right?-.43*draw+.86*sweep:0,side*(.18+.35*draw+.76*rage))
        elbow.rotation.x=-.48-.55*draw+.37*sweep-.77*tuck-(healing&&!right?1.07:0)
      }
      blade.rotation.x=.28+.12*sin(t*2)+.51*draw-.124*sweep-.93*tuck
      cape.forEach((chain,i)=>chain.forEach((o,j)=>{
        o.rotation.x=(j===0?.31+.52*Number(walking)+tuck*.5:.025)+sin(t*4-i*.5-j)*.085
        o.rotation.z=j===0?(i-3)*.081:sin(t*4+j)*.025
      }))
      for(const {w,s,i} of wings)w.rotation.set(-.49+.11*sin(t*2+i),0,-s*(.23+i*.31+.3*rage))
    }}
  }
  function smooth(n){n=clamp(n,0,1);return n*n*(3-2*n)}
  function dragon(parent){
    const root=group(parent),body=group(root,0,1.07),neck=group(body,0,.29,.52)
    const hide='#602738',edge='#da7940'
    part(body,'rock',hide,0,0,0,.65,.57,1.12)
    part(neck,'orb',hide,0,.27,.35,.36,.62,.35,.72)
    part(neck,'rock',hide,0,.65,.8,.39,.346,.49)
    part(neck,'rock',iron,0,.606,1.17,.292,.157,.41)
    const jaw=group(neck,0,.511,.876)
    part(jaw,'box',hide,0,-.062,.31,.453,.095,.655)
    part(jaw,'box','!#ff8734',0,.01,.31,.32,.03,.52)
    const wings=[],tail=[],feet=[]
    for(const s of [-1,1]){
      part(neck,'spike',gold,s*.268,.984,.59,.111,.73,.108,-.81,0,-s*.31)
      part(neck,'gem','!#ff9426',s*.27,.733,1.01,.062,.056,.163)
      for(let j=0;j<6;j++)part(neck,'spike',gold,s*.19,.49,.97+j*.09,.042,.155,.04,Math.PI)
      const wing=group(body,s*.4,.25,0)
      wings.push({wing,s})
      for(let j=0;j<7;j++){
        const ray=group(wing,0,0,0)
        ray.rotation.set(-.28-j*.232,0,-s*(.54+.12*j))
        part(ray,'spike',j%2?hide:'#a3392a',0,1.15,0,.534,2.07-j*.055,.15)
        part(ray,'shaft',ink,0,1,0,.042,2.23-j*.06,.042)
        part(ray,'spike',edge,0,2.12-j*.032,0,.077,.32,.072)
      }
      for(const f of [-1,1]){
        const leg=group(body,s*.39,0,f*.51)
        feet.push({leg,f,s})
        part(leg,'plate',hide,0,-.41,0,.254,.94,.215,Math.PI)
        part(leg,'rock',ink,0,-.91,.06,.241,.16,.334)
      }
    }
    let joint=body
    for(let i=0;i<12;i++){
      joint=group(joint,0,0,i?-.217:-.81)
      tail.push(joint)
      part(joint,'rock',hide,0,0,0,.301-i*.02,.318-i*.021,.245)
      part(joint,'spike',edge,0,.295-i*.019,0,.084,.32,.12,-.56)
    }
    return {root,pose(p,t,wind){
      const inhale=wind?smooth(p.t/wind)*(1-smooth((p.t-wind)/.52)):0
      body.position.y=1.08+sin(t*3)*.043
      neck.rotation.x=sin(t*2)*.071+inhale*.34
      jaw.rotation.x=.12+inhale*.77
      for(const {wing,s} of wings)wing.rotation.z=s*(.271*sin(t*3)+inhale*.48)
      for(const {leg,f,s} of feet)leg.rotation.x=p.move?.39*s*f*sin(p.step):0
      tail.forEach((part,i)=>{part.rotation.y=.115*sin(t*3-i*.38);part.rotation.x=i<4?-.071:.057})
    }}
  }
  return {group,part,batch,knight,dragon,smooth}
})()
