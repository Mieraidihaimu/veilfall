// Standard Gamepad layout. Each browser drives its own knight.
let padActive=false,padMove=0,activeIndex=-1,lastKeys=[],repeatAt=0,heldDirection=''
function samplePad(pad){
  const keys=Array.from(pad.buttons,b=>b.pressed||b.value>.55)
  const axis=(n,minus,plus)=>keys[minus]?-1:keys[plus]?1:
    Math.abs(pad.axes[n])>.34?Math.sign(pad.axes[n]):0
  return {keys,x:axis(0,14,15),y:axis(1,12,13)}
}
function installKeypad(){
  const form=el('joinForm'),field=el('room')
  const grid=document.createElement('div')
  grid.id='keypad';grid.className='padHint'
  for(const char of alphabet){
    const key=document.createElement('button')
    key.type='button';key.textContent=char
    key.onclick=()=>{
      if(field.value.length<6)field.value+=char
      if(field.value.length===6)form.querySelector('.action').focus()
    }
    grid.append(key)
  }
  field.after(grid)
  grid.insertAdjacentHTML('afterend','<small class="padHint">Square to delete · Triangle to join</small>')
}
function stepFocus(dx,dy){
  const current=document.activeElement
  const list=[...panel.querySelectorAll('button:not(.close), a, input, textarea, summary')].filter(n=>n.getClientRects().length)
  if(!list.length)return
  let i=list.indexOf(current)
  if(current.closest('.routes')&&dy){
    panel.querySelector('.picked').focus()
    return
  }
  const grid=current.closest('#keypad,#roster,.duel #skills')
  if(grid){
    const columns=getComputedStyle(grid).gridTemplateColumns.split(' ').length
    if(grid.id==='roster'&&dy&&
      ((dy<0&&[...grid.children].indexOf(current)<columns)||(dy>0&&[...grid.children].indexOf(current)>=grid.children.length-columns))){
      panel.querySelector('.routes [aria-pressed=true]').focus()
      return
    }
    const delta=dx+dy*(columns===grid.children.length?1:columns)
    if(grid.id==='skills'&&dy){
      const items=[...grid.children],next=items.indexOf(current)+dy*columns
      if(items[next])items[next].focus()
      else panel.querySelector('[data-act=home]').focus()
      return
    }
    if(grid.id==='roster'||dx){
      const items=[...grid.children]
      items[(items.indexOf(current)+delta+items.length)%items.length].focus()
      return
    }
    i=Math.max(0,Math.min(i+delta,33))
  }else if(current.id==='room'&&(dy>0||dx>0))i=1
  else if(current.closest('#joinForm')&&dy<0)i=32
  else i=(i+(dy||dx)+list.length)%list.length
  list[i]?.focus()
}
function applyPad(pad,now){
  const {keys,x,y}=samplePad(pad)
  const fresh=i=>keys[i]&&!lastKeys[i]
  const direction=x||y?x+','+y:''
  const repeat=direction&&(direction!==heldDirection||now>=repeatAt)
  if(repeat)repeatAt=now+(direction===heldDirection?155:360)
  heldDirection=direction
  if(panel.open){
    if(fresh(1))closing?.()
    else if(fresh(9)&&paused)resume()
    else if(fresh(2)&&el('room')){el('room').value=el('room').value.slice(0,-1);el('keypad').firstChild.focus()}
    else if(fresh(3)&&el('room'))el('joinForm').requestSubmit()
    else if(fresh(0)){
      if(document.activeElement.id==='room')el('keypad').firstChild.focus()
      else if(panel.contains(document.activeElement))document.activeElement.click()
    }else if(repeat)stepFocus(x,y)
  }else if(!game){
    if(fresh(0))menu[selection].click()
    else if(repeat&&y)menu[(selection+y+menu.length)%menu.length].focus()
  }else if(!ended){
    if(fresh(9))pauseMenu()
    else{
      if(padMove!==x){padMove=x;sendControls()}
      if(fresh(1))down('roll')
      else if(fresh(5))down('hit')
      else if(fresh(7))down('heavy')
      else if(fresh(2))down('heal')
    }
  }
  lastKeys=keys
}
function pollPad(now){
  if(!navigator.getGamepads)return
  let pads
  try{pads=Array.from(navigator.getGamepads()).filter(p=>p&&p.connected&&p.mapping==='standard')}
  catch{return}
  const pad=pads.find(p=>p.index===activeIndex)||pads[0]
  if(!pad){
    if(!padActive)return
    padActive=false;activeIndex=-1;lastKeys=[];heldDirection=''
    document.body.classList.remove('controller')
    padMove=0;sendControls()
    if(game&&!ended&&!panel.open&&mode==='solo')pauseMenu()
    notify('Controller disconnected')
    return
  }
  if(activeIndex!==pad.index){
    activeIndex=pad.index;padActive=true
    document.body.classList.add('controller')
    lastKeys=samplePad(pad).keys
    notify('Controller connected')
  }
  if(document.hidden||!document.hasFocus()){
    if(padMove){padMove=0;sendControls()}
    lastKeys=samplePad(pad).keys
    return
  }
  applyPad(pad,now)
}
