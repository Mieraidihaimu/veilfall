// Each chapter stands alone. Its two conversations and recovered object are
// indexed separately so a failed run can still leave something in the journal.
const witnesses=['Mara, the Ferrywoman','Cal, the Bellfounder','Linn, the Bride']
const prologue='The sea took Lowtown at midnight. The bell rang thirteen times. This morning a wet wedding invitation slipped under your door. Your sister Linn wants you to walk her down the aisle. She drowned thirty years ago.'
const chapters=[
  {
    number:'I',title:'The Last Crossing',
    defiance:'I can still get the gates open.',
    hook:'Mara has kept a seat for you on the last ferry out of Lowtown.',
    scenes:[
      [0,'Your sister paid for two. Thirty years I’ve carried that spare fare in my ear. Go on. Look at the date.',
        'Why did you leave her?','I had a boat full of children and a king on the pier waving a torch. When I turned back, the water was higher than the church.'],
      [1,'Veyr ordered the floodgates shut. I saw his seal. Then I saw him down there, waist deep, trying to lift them with his hands.',
        'Who had the key?','The king swallowed it. Said if he opened the gates, the high streets would go under too.']
    ],
    relic:'The king’s key',reveal:'A little brass key falls from Veyr’s jaw. The teeth have been filed flat. Someone knew he would change his mind.'
  },
  {
    number:'II',title:'The Missing Verse',
    defiance:'One warm breath will kill them all.',
    hook:'In the ice beneath the choir, a mouth is still singing your name.',
    scenes:[
      [2,'I’ve nearly finished the first verse. Don’t laugh. Every time I get to your name the organ starts again.',
        'Can you see me?','Only in the silver tray we used for the rings. You’re taller. Where did you get all that armour?'],
      [0,'Iskra froze the choir’s last breath in those pipes. Put your ear to the blue one. That’s my boy whistling through his teeth.',
        'Did he make the boat?','He gave his seat to a little girl with a dog. She brings me bread on Sundays. I’ve never told her.']
    ],
    relic:'A sliver of ice',reveal:'It melts on your tongue. For one breath you are in the church again. Linn is cutting the bell rope with her wedding knife.'
  },
  {
    number:'III',title:'A Heart of Brass',
    defiance:'Give me back my bell.',
    hook:'An ash dragon broods over the mould of a bell cast from wedding rings.',
    scenes:[
      [1,'Torven taught me to read the metal through my palms. One tap for a flaw. Two for a hollow. That bell tapped back.',
        'What does the dragon guard?','A clutch of warm brass eggs. See her draw breath? Roll past her jaws. She can’t turn until the fire dies.'],
      [1,'After the flood, Torven brought me the clapper. Warm as skin. I hammered it into a breastplate and sold it to a knight.',
        'How much did I pay?','Three coppers and a promise to come back if you ever heard a second heartbeat. I was hoping you’d forgotten.']
    ],
    relic:'The founder’s mould',reveal:'Your breastplate fits the hollow exactly. A sound rises through your ribs. Somewhere, a congregation stands.'
  },
  {
    number:'IV',title:'Something Borrowed',
    defiance:'If you love her, let her go.',
    hook:'Above the clouds, a drowned church hangs upside down. The doors open.',
    scenes:[
      [0,'Nyx gave me one extra crossing that night. I spent it taking an invitation up to your door. I was young when I knocked.',
        'Who sent it?','Linn wrote it on the back of my ledger. Mind the ink. It’s still wet.'],
      [2,'You’re late. Help me with this knot, will you? I’ve been holding the ends of the rope together for such a long time.',
        'What happens if you let go?','We finish the song. Then I suppose I find out if there’s anything after the last verse.']
    ],
    relic:'A length of rope',reveal:'Beneath the Reaper’s hood you find a wedding veil. Nyx was the shadow Linn cast on the water as she pulled the two ends together.'
  },
  {
    number:'V',title:'The Witness Tree',defiance:'I will keep every name.',
    hook:'The orchard grew from the pews. Each branch bears the name of a guest.',
    scenes:[
      [1,'Alder comes here every spring to prune the tree. He only cuts the names of people who have been forgotten.',
        'Why is my branch bare?','He has been saving it. Every year he asks me if you’ve come.'],
      [0,'You’ll need a witness to get into that tower. I can put my mark next to Linn’s.',
        'What will you sign with?','A little sap. Hold still. You’ve got some in your hair.']
    ],
    relic:'A branch of green ink',reveal:'The oldest leaf unrolls. You find a child’s drawing of two figures holding hands. You remember promising to walk her down the aisle.'
  },
  {
    number:'VI',title:'A Day Without End',defiance:'Stay. It is still her wedding day.',
    hook:'A golden sentinel has held the sun above Lowtown for thirty years.',
    scenes:[
      [2,'Solenne promised me one perfect day. I thought she meant we’d have good weather.',
        'Can you tell her to stop?','I tried. She keeps pointing to the empty space beside me.'],
      [1,'The tower has no stairs. Stand in her light when the sky goes white. You’ll see them.',
        'Have you been up there?','Once. I counted twelve steps and came down an old man.']
    ],
    relic:'The thirteenth step',reveal:'Solenne folds her wings. A slab of sunlight settles under your foot. Mara signs the register and the belfry door swings open.'
  }
]
const endings=[
  {choice:'Ring the bell',title:'The last verse',text:'You step into the bell. For one bright note the drowned sing with you. Linn squeezes your hand on the last word and is gone. On Sunday, Mara gives the girl a second loaf to carry down to the water.'},
  {choice:'Take Linn’s place',title:'The long watch',text:'You knot the rope around your wrists. Linn walks out of the church into a city thirty years older. Each Sunday she comes to the pier with bread. Each Sunday you see her for the first time.'}
]
const journalKey='veilfall.toll.v1'
const journal={pages:chapters.map(()=>0),ending:null}
let journalTemporary=false
try{
  const saved=JSON.parse(localStorage.getItem(journalKey))
  if(Array.isArray(saved?.pages)&&[4,chapters.length].includes(saved.pages.length)&&saved.pages.every(n=>[0,1,2,3].includes(n))){
    journal.pages.splice(0,saved.pages.length,...saved.pages)
    if(saved.pages.every(n=>n===3)&&[0,1].includes(saved.ending))journal.ending=saved.ending
  }
}catch{}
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
    '<details data-reply="reply'+id+index+'"><summary>'+question+'</summary><p>“'+answer+'”</p></details></div></article>'
}
function chronicle(id=suggestedChapter()){
  const entering=!panel.open
  const n=journal.pages[id],chapter=chapters[id]
  const tabs=chapters.map((ch,i)=>'<button data-chapter="'+i+'" aria-pressed="'+(i===id)+'">'+ch.number+' · '+roster[i].name+(journal.pages[i]===3?' ◆':'')+'</button>').join('')
  const entries=chapter.scenes.map((_,i)=>n>i?testimony(id,i):'').join('')
  const reward=n===3?'<h3>'+chapter.relic+' · '+blessings[id]+'</h3><p>'+chapter.reveal+'</p>':'<small>'+['Walk the path to meet the first witness.','Reach the second shrine to hear more.','Defeat '+roster[id].name+' on the path to recover the relic.'][n]+'</small>'
  const ending=endings[journal.ending]
  const end=completeStory()?
    (ending?'<h3>'+ending.title+'</h3><p>'+ending.text+'</p>':'')+
    button(ending?'Revisit the belfry':'Enter the belfry','finale'):''
  const status=relicCount()+' / 6 relics · '+(journalTemporary?'Storage unavailable. Progress lasts this session.':'Progress saved in this browser.')
  show('The Thirteenth Toll','<p>'+prologue+'</p><div class="modes chapters">'+tabs+'</div><h3>'+chapter.title+'</h3><p>'+chapter.hook+'</p>'+entries+reward+'<small>'+status+'</small>'+end+
    '<button class="'+(end?'sub':'action')+'" id="walk">Walk to '+roster[id].name+'</button>'+button('Main menu','home',true))
  panel.classList.add('journal')
  if(entering)speak('intro')
  for(const b of panel.querySelectorAll('[data-chapter]'))b.onclick=()=>{
    chronicle(+b.dataset.chapter)
    panel.querySelector('[aria-pressed=true]').focus()
  }
  el('walk').onclick=()=>{audioOn();begin('solo',0,id,true)}
}
function finale(){
  if(!completeStory())return
  const back=game?checkSummary:()=>chronicle(5)
  const intro='The toothless key slips through a lock of ice. You fit your breastplate into the bell. Linn offers you the rope. You hear Linn counting under her breath. At twelve, the flood stopped. At thirteen, the last minute began again. For thirty years she has held it open for you.'
  show('The belfry','<p>'+intro+'</p><p>Ring once to let the drowned pass on, or keep the minute turning and give Linn your life on shore.</p>'+
    endings.map((e,i)=>'<button class="action" data-end="'+i+'">'+e.choice+'</button>').join(''),back)
  panel.classList.add('journal','belfry')
  for(const b of panel.querySelectorAll('[data-end]'))b.onclick=()=>{
    journal.ending=+b.dataset.end
    saveJournal()
    const e=endings[journal.ending]
    soundEffect(journal.ending?'haunt':'resonance')
    show(e.title,'<p>'+e.text+'</p><small>'+ (journalTemporary?'Remembered for this session.':'Recorded in your Chronicle.')+'</small>'+button('Return','close'),back)
    speak('end'+journal.ending)
    panel.classList.add('journal','belfry',journal.ending?'watch':'release')
  }
}
