const witnesses=['Mara, the Ferrywoman','Cal, the Gatewright','Linn, beneath Lowtown','Nell, River Captain','Evren, Crown Engineer']
const prologue='Thirty years ago the Crown drowned Lowtown to save the capital. Tonight Mara brings you half a wedding seating plan, still wet. On the back, in Linn’s hand, a message from inside the flood.'
const letter='The third stair is under. There are twenty-three of us. Bring the old map.'
const chapters=[
  {
    number:'I',title:'The Last Crossing',faction:'The Crown',defiance:'I can still get the gates open.',
    hook:'Cross the king’s barricade and find out who sent the flood.',
    scenes:[
      [0,'I took that paper down there myself. Before I had grey hair. Linn was still moving the place cards when we saw the pears.',
       'What pears?','A little girl reached into her cup to pick one. Her mother ran her down to my boat, then went back for her boy.'],
      [1,'I shut the intake. Veyr dropped the gate at this end. We caught half the river between us.',
       'And the wedding guests?','Linn took them into the inspection passage. I could see her white sleeve through the bars when I turned the wheel.']
    ],
    relic:'The king’s order',reveal:'Veyr lays his sword across the page to keep it flat. “Lowtown. Empty.” Mara was still loading children when he signed. A blue line leads north to Iskra’s weir.'
  },
  {
    number:'II',title:'The Breath in the Ice',faction:'River Houses',defiance:'One warm breath will kill them all.',
    hook:'Read the frozen gauge without breaking Iskra’s seal.',
    scenes:[
      [1,'The breach between two gates is called the Veil. Shut them both and even time has trouble getting through.',
       'How long for Linn?','See the drip hanging off that pipe? I was an apprentice when it began to fall. She’s had a few hours.'],
      [0,'Iskra froze the leak. The ice keeps a record of every turn of the valve. Look at those little white lines.',
       'Who turns it?','Someone small. The handle is greasy except for the bottom two inches.']
    ],
    relic:'The gauge plate',reveal:'Three short breaths cloud the dial from within. The passage has air. Cal rubs the frost off a maker’s stamp. Torven of the Ember Vault.'
  },
  {
    number:'III',title:'The Spare Gate',faction:'River Houses',defiance:'Stand clear of the teeth.',
    hook:'Stop Torven from sealing the last opening into Lowtown.',
    scenes:[
      [1,'The big casting on the chains is a blind gate. No grille. No hatch. It’ll hold for another winter.',
       'Who ordered it?','Evren. Paid in grain from the royal stores. The smiths here have children too.'],
      [0,'Those dragons know the difference between a gatewright and a thief. Try carrying this apron.',
       'Will it work?','It’ll get you close enough to duck when she opens her mouth.']
    ],
    relic:'The casting plan',reveal:'There are two sockets for a return chain. The current map shows one. Cal traces the missing road into a city drawn upside down.'
  },
  {
    number:'IV',title:'The Road Under Glass',faction:'Orchard Wardens',defiance:'If you love her, let her go.',
    hook:'Find the lost boundary on the underside of Nyx’s road.',
    scenes:[
      [0,'Nyx has been walking the same stretch since the surveyors went missing. She still searches every face.',
       'How do we get past her?','Turn left at the shrine. You’ll be walking back along the underside of the bridge.'],
      [1,'Look up at the windows. A whole street, taxes paid to the last penny. On the flood map it’s an empty field.',
       'Who changed the map?','Nobody. That’s the trick. They built a town and kept the old map.']
    ],
    relic:'The violet boundary stone',reveal:'Nyx lifts the paving. An arrow underneath points to an orchard. The names of the missing surveyors are cut into the stone, each beside the outline of a house.'
  },
  {
    number:'V',title:'The Witness Tree',faction:'Orchard Wardens',defiance:'I will keep every name.',
    hook:'Recover the first survey from the living wood.',
    scenes:[
      [0,'When the first three towns faced the flood, one sent boats, one sent builders, one cut down an orchard to make room for the river.',
       'What grew back?','Come dawn every tree was still there in the water. Ripe pears in early spring. The orchard goes ahead of the flood now.'],
      [1,'Alder drove the survey pegs into this tree. Follow the grain back thirty years and you can see where the water used to go.',
       'Why does he stop us?','See that little roof between the roots? He built it for his wife.']
    ],
    relic:'The first survey',reveal:'Three basins could share the flood. Alder hands over his knife to pry the pegs free. On his way home he leaves a saucer of water on every doorstep.'
  },
  {
    number:'VI',title:'A Day Without End',faction:'The Crown',defiance:'I can buy them one more winter.',
    hook:'Reach the inspection hatch before Solenne closes it.',
    scenes:[
      [1,'Solenne cracked the hatch to take a sample. A little cork float popped out with a letter inside.',
       'Can we get them through?','The hatch barely takes my fist. We need the walkway underneath. The water follows close behind.'],
      [2,'Can you see my hand? Good. Pass the map through sideways. The boy’s asleep on my train and I can’t quite reach.',
       'Is everyone here?','Twenty-three, counting me. I’ve counted us every time we’ve moved up a stair.']
    ],
    relic:'The seating plan',reveal:'“Can you get the door?” Linn asks. “I can get it open.” Someone wedges a bench against the current with a wedding shoe. Linn looks down at the map. “Where does the water go?”'
  },
  {
    number:'VII',title:'The Living Roll',faction:'River Houses',defiance:'You’ve had their names once.',
    hook:'Bring Maelis proof of life and muster the ferries.',
    scenes:[
      [0,'The Crown used Maelis’s first list to send out death notices. She’d sooner drown the second than let another soldier touch it.',
       'Will she listen to you?','She’ll listen to a woman she buried. Linn’s written on the back of every place card.'],
      [3,'I’ve six boats. You can have five. I’m taking the first one through myself.',
       'Why the red mitten?','It came ashore with me. Sometimes when the fog comes down I find myself holding its hand.']
    ],
    relic:'The ferry muster',reveal:'Three seats at supper. One passenger on the ferry. “Nell, high chair.” The child who reached for a pear now commands six boats. Her mother and older brother are still below.'
  },
  {
    number:'VIII',title:'What the Anchor Holds',faction:'River Houses',defiance:'I’m waiting for the last farm.',
    hook:'Clear the basins and win Grusk’s release chain.',
    scenes:[
      [3,'Grusk won’t let us near the chain until there’s a white sheet on every roof. We’re short one.',
       'Which house?','Alder’s. The old fool is going door to door with those saucers.'],
      [1,'When the gates are set, look into the saucers. Wherever the orchard appears, water will follow when you pull.',
       'Can I change the setting?','As often as you like. Once you pull, the river takes over.']
    ],
    relic:'The release chain',reveal:'A white shirt climbs the last chimney. Grusk unhooks the chain from his waist. On the far bank, the doors of the Headgate swing inward.'
  },
  {
    number:'IX',title:'The Crown’s Measure',faction:'The Crown',defiance:'Eleven sacks. That was all.',
    hook:'Take control of the Headgate from the engineer who chose Lowtown.',
    scenes:[
      [1,'The capital had a basin of its own. They built the winter granaries in it. Evren signed the certificate that said Lowtown was empty.',
       'Did he know?','I carried the real count to him myself. He used the back of it to work out the rations.'],
      [4,'You want to know how long the grain lasted? Until the barley came in. We had eleven sacks left.',
       'Would you do it again?','I’ve spent thirty years wishing we’d had a thousand. You’d find it easier to hate me. So would I.']
    ],
    relic:'The Headgate wheel',reveal:'Evren steps aside. Six boats wait at the walkway. Down on the quays, people kneel beside their saucers. Linn’s question comes back to you. Where does the water go?'
  }
]
const basins=['Lowtown','Granaries','Quays','Farms']
const reunion='The boy wakes in Nell’s arms. “You’ll have to go back. My little sister’s down at the steps.” Nell unties the red mitten from the tiller. He holds up his left hand, still in its mate. “That’s mine.” “Mara said you gave it to me.” He looks to his mother for help. She’s staring at the captain. “I said you could borrow it.”'
const endings=[
  {choice:'Seal the road',title:'Another winter',action:'Lower the blind gate',floods:[],
   warning:'The saucers show only sky. The towns stay dry for another winter. All twenty-three remain inside.',
   text:'Before the hatch closes, Mara sends down a list of the children who made it onto her ferry. She’s added the names of their children underneath. Nell makes her squeeze in one more. She’s due in April.'},
  {choice:'Open Lowtown',title:'The second flood',action:'Release into Lowtown',floods:['Lowtown'],
   warning:'Pears appear in the streets below Lowtown. The boats can reach all twenty-three. The families who rebuilt downstream will lose their homes.',
   text:'The last boat clears the walkway as the flood pours down the streets. Nell takes her mother and brother up to the ridge. From there she can point out which roof was hers.'},
  {choice:'Open all three routes',title:'The first spring',action:'Divide the flood',floods:['Granaries','Quays','Farms'],
   warning:'Branches fill the saucers at the granaries, the lower quays and the farms. All twenty-three can escape. The winter grain, the docks and the orchards will go under.',
   text:'Linn is the last off the walkway. That winter the three powers eat from one storehouse again. In spring they argue over where to set the next high-water mark. Linn brings the list of people who will live below it.'}
]
const oathSteps=[1,3,6]
const oaths=[
  {title:'Room on the carts',pages:[
    'Your sister Linn needed another chair for the wedding. You borrowed a high chair from the inn next door.',
    'By supper you were riding uphill beside the Crown’s grain carts. People ran alongside until the horses broke into a trot.',
    'There was room on those carts. This time you unhitch the grain wagons yourself and take them down to the water.']},
  {title:'Winter wages',pages:[
    'Your clan grazed sheep where the king built his granaries. They paid your father to guard the door.',
    'The first winter your wages came in flour. Your mother baked the king’s seal into the bottom of every loaf.',
    'You send the keys home. By daylight your clan will have moved as many sacks as they can carry uphill.']},
  {title:'The people at the bridge',pages:[
    'Your first order as a Warden was to turn people back at the bridge. You wrote down every name.',
    'One man swore he saw Linn get the wedding party to shelter. You wrote “drunk” beside his name.',
    'You find him on the quay mending a net. He hands you the other end. It takes all afternoon to tell him.']},
  {title:'Signs of life',pages:[
    'You helped Iskra freeze the valve. For years you told the families the marks in the ice were too faint to read.',
    'Three short marks. When you were children, Linn used to scratch them in frost on your window to call you out.',
    'You light a candle at every window in the street. By morning the ice has an answer in every pane.']},
  {title:'Higher ground',pages:[
    'You learned to read the violet stones long before you learned your letters.',
    'You guided families into the old basin. You told them the ground would always be dry.',
    'You open the Wardens’ hunting lodge to the farmers. The first thing they carry up the hill is a table.']}
]
const oathKey='veilfall.oaths.v1'
const deeds=oaths.map(()=>[])
try{
  const saved=JSON.parse(localStorage.getItem(oathKey))
  if(Array.isArray(saved)&&saved.length===oaths.length&&saved.every(l=>Array.isArray(l)&&
    l.length<=chapters.length&&new Set(l).size===l.length&&l.every(i=>Number.isInteger(i)&&i>=0&&i<chapters.length)))deeds.splice(0,deeds.length,...saved)
}catch{}
function oathPages(id){return oathSteps.filter(n=>deeds[id].length>=n).length}
// Returns the newly opened page, if this victory opened one.
function swear(id,boss){
  if(deeds[id].includes(boss))return ''
  const before=oathPages(id)
  deeds[id].push(boss)
  try{localStorage.setItem(oathKey,JSON.stringify(deeds))}catch{}
  return oathPages(id)>before?oaths[id].pages[before]:''
}
const journalKey='veilfall.lowtown.v1'
const journal={pages:chapters.map(()=>0),ending:null}
let journalTemporary=false
try{
  const current=localStorage.getItem(journalKey)
  const saved=JSON.parse(current??localStorage.getItem('veilfall.toll.v1'))
  if(Array.isArray(saved?.pages)&&[4,6,chapters.length].includes(saved.pages.length)&&
    saved.pages.every(n=>[0,1,2,3].includes(n))){
    journal.pages.splice(0,saved.pages.length,...saved.pages)
    // Old victories count, but the new Headgate decision belongs to this campaign.
    if(current&&completeStory()&&[0,1,2].includes(saved.ending))journal.ending=saved.ending
  }
}catch{}
if(!deeds.some(l=>l.length))journal.pages.forEach((n,i)=>{if(n===3)deeds[0].push(i)})
function completeStory(){return journal.pages.every(n=>n===3)}
function remember(id,page){
  journal.pages[id]=Math.max(page,journal.pages[id])
  saveJournal()
}
function saveJournal(){
  try{localStorage.setItem(journalKey,JSON.stringify(journal));journalTemporary=false}
  catch{journalTemporary=true}
}
function relicCount(){return journal.pages.filter(n=>n===3).length}
function suggestedChapter(){
  const id=journal.pages.findIndex(n=>n<3)
  return id<0?0:id
}
function testimony(id,index){
  const [who,line,question,answer]=chapters[id].scenes[index]
  return '<article class="witness"><div class="portrait face'+who+'"></div><div><h3>'+witnesses[who]+'</h3><p>“'+line+'”</p>'+
    '<details><summary>'+question+'</summary><p>“'+answer+'”</p></details></div></article>'
}
function introduction(){
  return '<p>'+prologue+'</p><blockquote>“'+letter+'”</blockquote>'
}
function chronicle(id=suggestedChapter()){
  const n=journal.pages[id],chapter=chapters[id]
  const tabs=chapters.map((ch,i)=>'<button data-chapter="'+i+'" aria-pressed="'+(i===id)+'">'+ch.number+' · '+roster[i].name+(journal.pages[i]===3?' ◆':'')+'</button>').join('')
  const entries=chapter.scenes.map((_,i)=>n>i?testimony(id,i):'').join('')
  const reward=n===3?'<h3>'+chapter.relic+' · '+blessings[id]+'</h3><p>'+chapter.reveal+'</p>':'<small>'+['Reach the first shrine to meet a witness.','Reach the second shrine to hear more.','Defeat '+roster[id].name+' on the path to recover the relic.'][n]+'</small>'
  const ending=endings[journal.ending]
  const end=completeStory()?
    (ending?'<h3>'+ending.title+'</h3><p>'+ending.text+'</p>':'')+
    button(ending?'Revisit the Headgate':'Enter the Headgate','finale'):''
  const status=relicCount()+' / '+chapters.length+' chapters · '+(journalTemporary?'Progress lasts this session.':'Saved in this browser.')
  show('Chronicle',introduction()+'<div class="modes chapters">'+tabs+'</div><h3>'+chapter.number+' · '+chapter.title+'</h3><p>'+chapter.hook+'</p>'+entries+reward+'<small>'+status+'</small>'+end+
    '<button class="'+(end?'sub':'action')+'" id="walk">Walk to '+roster[id].name+'</button>'+button('Main menu','home',true))
  panel.classList.add('journal')
  for(const b of panel.querySelectorAll('[data-chapter]'))b.onclick=()=>{
    chronicle(+b.dataset.chapter)
    panel.querySelector('[aria-pressed=true]').focus()
  }
  el('walk').onclick=()=>begin('solo',0,id,true)
}
function finale(){
  if(!completeStory())return
  const back=game?checkSummary:()=>chronicle(8)
  const routes=endings.map((e,i)=>'<button data-route="'+i+'">'+e.choice+'</button>').join('')
  show('The Headgate','<p>“Where does the water go?”</p><div class="modes gates">'+routes+
    '</div><div id="reflection"></div><p id="warning" aria-live="polite"></p><button class="action" id="release"></button>',back)
  panel.classList.add('journal','headgate')
  const controls=panel.querySelectorAll('[data-route]')
  function setGate(id){
    controls.forEach((b,i)=>b.setAttribute('aria-pressed',i===id))
    el('reflection').className=['sky','lowtown','orchard'][id]
    el('reflection').innerHTML=basins.map(name=>{
      const flooded=endings[id].floods.includes(name)
      return '<span class="'+(flooded?'flooded':'')+'"><i aria-hidden="true"></i>'+name+'</span>'
    }).join('')
    el('warning').textContent=endings[id].warning
    el('release').textContent=endings[id].action
    el('release').onclick=()=>resolveGate(id)
  }
  controls.forEach((b,i)=>b.onclick=()=>setGate(i))
  const initial=journal.ending??0
  setGate(initial)
  controls[initial].focus({preventScroll:true})
  function resolveGate(id){
    journal.ending=id
    saveJournal()
    const e=endings[id]
    soundEffect(id===0?'slam':'surge')
    show(e.title,(id?'<p>'+reunion+'</p>':'')+'<p>'+e.text+'</p><small>'+
      (journalTemporary?'Remembered for this session.':'Recorded in your Chronicle.')+'</small>'+
      button('Revisit the Headgate','finale')+button('Return','close',true),back)
    panel.classList.add('journal','epilogue',['sky','lowtown','orchard'][id])
  }
}
