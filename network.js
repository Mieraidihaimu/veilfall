// PeerJS handles room discovery only. Both paths use an RTC data channel.
const rtcConfig={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]}
let session=null
function disconnect(){
  const s=session
  session=null
  if(!s)return
  clearTimeout(s.timer)
  s.peer?.destroy();s.pc?.close()
}
function sessionFor(host){
  disconnect()
  const s={host,send:null}
  session=s
  s.fail=message=>{
    if(session!==s)return
    disconnect()
    if(game){connectionLost();return}
    show(host?'Host Game':'Join Game','<p>'+message+'</p>'+button('Try again',host?'host':'join')+button('Manual connection',host?'manualHost':'manualJoin',true))
  }
  s.timeout=(ms,message)=>{
    clearTimeout(s.timer)
    s.timer=setTimeout(()=>s.fail(message),ms)
  }
  s.open=send=>{
    if(session!==s||s.send)return
    clearTimeout(s.timer)
    s.send=send
    if(host){
      s.timeout(12000,'Could not sync your ally’s hero. Check that both players have the new version.')
      send({type:'ready'})
    }else{
      show('Connected',introduction()+'<p>You wear blue. Choose a hero while the host picks a chapter.</p>'+heroPicker())
      wireHeroes(()=>session?.send?.({type:'profile',...profile()}))
      send({type:'profile',...profile()})
    }
  }
  s.receive=data=>{
    if(session!==s||!s.send||!data)return
    if(!host&&data.type==='ready'){s.send({type:'profile',...profile()});return}
    if(host&&data.type==='profile'&&!game&&validBuild(data)&&validHero(data.hero)){
      const joined=!!s.build
      clearTimeout(s.timer)
      s.build={hero:data.hero,known:data.known,finds:data.finds,crowns:data.crowns}
      if(!joined)hostLobby()
      return
    }
    if(!host&&data.type==='start'&&validBoss(data.id))begin('guest',data.round,data.id,data.path===true,!!(data.restart&&game?.result==='loss'&&game.boss.id===data.id&&game.path===data.path))
    else if(game)receive(data)
  }
  return s
}
const statusText=msg=>{if(document.getElementById('status'))document.getElementById('status').textContent=msg}
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
function randomCode(){
  return Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>alphabet[v%32]).join('')
}
function joinDialog(){
  show('Join Game','<p>Enter the host’s six-character room code.</p><form id="joinForm"><input id="room" aria-label="Room code" placeholder="ABC123" maxlength="6" autocomplete="off" spellcheck="false" autofocus><button class="action">Join room</button></form><small id="status">Two players · Peer-to-peer</small>'+button('Manual connection','manualJoin',true))
  el('joinForm').onsubmit=e=>{
    e.preventDefault()
    const code=el('room').value.trim().toUpperCase()
    if(!/^[A-Z0-9]{6}$/.test(code)){statusText('Enter six letters or numbers.');return}
    room(false,code)
  }
}
function room(host,code=randomCode()){
  let s=sessionFor(host)
  const manual=button('Manual connection',host?'manualHost':'manualJoin',true)+(host&&location.protocol!=='file:'?'<a class="portable" href="Veilfall.html" download>Download a copy for your friend</a>':'')
  show(host?'Host Game':'Join Game','<p id="status">'+(host?'Creating a room…':'Finding your host…')+'</p>'+manual)
  if(!window.RTCPeerConnection){s.fail('This browser does not support WebRTC. Try Chrome or Safari.');return}
  const error='Room service unavailable. Try a manual connection to exchange invitations directly.'
  s.timeout(12000,error)
  try{
    const peer=s.peer=new Peer('veilfall-v8-'+(host?code:'guest-'+randomCode()),{config:rtcConfig,secure:true})
    const attach=link=>{
      if(session!==s||s.link){link.close();return}
      s.link=link
      s.timeout(20000,'Could not reach your ally. Try a different network.')
      statusText('Connecting to your ally…')
      link.on('open',()=>s.open(msg=>{if(link.open&&link.dataChannel.bufferedAmount<65536)link.send(msg)}))
      link.on('data',s.receive)
      link.on('close',()=>s.fail('Your ally left the room.'))
      link.on('error',()=>s.fail('The peer connection failed.'))
    }
    peer.on('open',()=>{
      if(session!==s)return
      clearTimeout(s.timer)
      if(host){
        show('Host Game','<p>Ask one friend to choose Join Game and enter this code.</p><div id="roomCode" class="code">'+code+'</div>'+button('Copy code','copy')+'<small id="status">Waiting for a player… &nbsp; 1 / 2</small>'+manual)
      }else attach(peer.connect('veilfall-v8-'+code,{reliable:true,serialization:'json'}))
    })
    peer.on('connection',link=>host?attach(link):link.close())
    peer.on('error',e=>{
      if(s.send)return
      s.fail(e.type==='peer-unavailable'?'Room not found. Check the code and ask your host to keep the room open.':error)
    })
    peer.on('disconnected',()=>{if(!s.send)s.fail(error)})
  }catch{s.fail(error)}
}
function manualJoin(){
  disconnect()
  show('Join manually','<p>Paste the invitation from your host. Only exchange these details with a trusted friend.</p><textarea rows="3" id="remote" placeholder="Invitation" aria-label="Invitation"></textarea>'+button('Create reply','answer')+'<small id="status"></small>')
}
function readSignal(type){
  try{
    const sdp=atob(el('remote').value.trim())
    if(sdp.length<32000&&sdp.startsWith('v=0')&&sdp.includes('m=application')&&!/m=(audio|video)/.test(sdp))return {type,sdp}
  }catch{}
  statusText('Paste the complete connection text and try again.')
}
async function manual(host){
  const offer=host?null:readSignal('offer')
  if(!host&&!offer)return
  const s=sessionFor(host)
  show(host?'Host manually':'Join manually','<p>Preparing connection details…</p>')
  try{
    const pc=s.pc=new RTCPeerConnection(rtcConfig)
    function attach(ch){
      ch.onopen=()=>s.open(msg=>{if(ch.readyState==='open'&&ch.bufferedAmount<65536)ch.send(JSON.stringify(msg))})
      ch.onmessage=e=>{if(e.data.length<32768){try{s.receive(JSON.parse(e.data))}catch{}}}
      ch.onclose=()=>s.fail('Your ally disconnected.')
    }
    pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed')s.fail('No direct route to your ally. Try another network.')}
    if(host)attach(pc.createDataChannel('veilfall'))
    else{
      pc.ondatachannel=e=>attach(e.channel)
      await pc.setRemoteDescription(offer)
    }
    const gathered=new Promise(resolve=>{
      pc.onicecandidate=e=>{if(!e.candidate)resolve()}
      setTimeout(resolve,4500)
    })
    await pc.setLocalDescription(host?await pc.createOffer():await pc.createAnswer())
    await gathered
    if(session!==s||s.send)return
    show(host?'Host manually':'Join manually','<p>'+(host?'Send this invitation to a trusted friend, then paste their reply below.':'Send this reply to your host and keep this window open.')+'</p><textarea id="roomCode" rows="2" readonly aria-label="Connection details"></textarea>'+button(host?'Copy invitation':'Copy reply','copy')+(host?'<textarea style="margin-top:18px" rows="2" id="remote" placeholder="Paste reply" aria-label="Paste reply"></textarea>'+button('Connect','finish'):'')+'<small id="status">Connection details may contain your IP address.</small>')
    el('roomCode').value=btoa(pc.localDescription.sdp)
  }catch{s.fail('Cannot create a direct connection. Check the invitation and browser support.')}
}
async function finishManual(){
  const answer=readSignal('answer'),s=session
  if(!answer)return
  try{
    statusText('Connecting…')
    await s.pc.setRemoteDescription(answer)
    if(!s.send)s.timeout(20000,'No direct route to your ally. Try another network.')
  }catch{statusText('Invalid reply. Check that it belongs to this invitation.')}
}
