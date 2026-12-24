// Optional visual regression pass. Run after portable.mjs with playwright-core
// installed and CHROME_PATH set to a Chromium browser.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {join}=require('node:path')
async function verify(browser){
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  page.setDefaultTimeout(8000)
  const errors=[]
  page.on('pageerror',error=>{errors.push(error);console.error(error)})
  const shot=async name=>{
    if(process.env.SHOTS)await page.screenshot({path:join(process.env.SHOTS,name+'.png')})
  }
  await page.addInitScript(()=>{
    window.testPad={mapping:'standard',connected:false,index:0,axes:[0,0],buttons:Array.from({length:17},()=>({value:0}))}
    Object.defineProperty(navigator,'getGamepads',{value:()=>[window.testPad]})
  })
  await page.goto(process.argv[2]||pathToFileURL(join(__dirname,'dist/Veilfall.html')).href)
  await page.evaluate(()=>Promise.all([...arenas,faces,faces2,lowtownFaces].map(i=>i.decode())))
  await shot('title')
  await page.click('[data-act=solo]')
  await shot('departure')
  await page.setViewportSize({width:390,height:844})
  await shot('departure-phone')
  await page.setViewportSize({width:1280,height:720})
  await page.click('#browse')
  await shot('picker')
  await page.click('.routes button:nth-child(2)')
  await page.click('.boss[data-id="0"]')
  assert.equal(await page.locator('[data-skill]').count(),6)
  await page.click('[data-skill="4"]')
  const before=await page.evaluate(()=>JSON.stringify(hero))
  await page.evaluate(()=>{
    paused=true
    game.time=4
    game.players[0].x=610
    Object.assign(game.boss,{a:'crush',t:1,wind:1.33,travel:0,x:770})
    testPad.connected=true
  })
  await page.waitForFunction(()=>padActive)
  await page.waitForTimeout(80)
  await shot('crush')
  const metrics=await page.evaluate(()=>{
    const frame=display.getImageData(0,0,canvas.width,canvas.height).data
    const colors=new Set()
    for(let j=0;j<frame.length;j+=4){
      if(frame[j+3]!==255)throw Error('Unexpected transparency')
      colors.add((frame[j]<<16)|(frame[j+1]<<8)|frame[j+2])
    }
    // Sample the knight's chest, the sky beside it and the warning stripe.
    const floor=Math.round(H*.77)+2
    const at=x=>Math.round(W/2-focusX/unit)+2+Math.round(x/unit)
    const luma=(layer,x,y,w,h)=>{
      const data=layer.getImageData(x,y,w,h).data,values=[]
      for(let i=0;i<data.length;i+=4)if(data[i+3])values.push((54*data[i]+183*data[i+1]+19*data[i+2])/256)
      return values.sort((a,b)=>a-b)
    }
    const chest=luma(scene,at(610)-4,floor-29,9,20)
    const sky=luma(backdrop,backdrop.canvas.width/2-30,floor-27,10,20)
    const stripe=luma(scene,at(590),floor-9,65,10)
    const median=v=>v[Math.floor(v.length/2)]
    return {zoom,count:colors.size,indexed:[...colors].every(v=>palette.includes(v)),
      contrast:median(sky)-median(chest),stripe:stripe.at(-1)-stripe[0]}
  })
  console.log('Veyr frame',metrics)
  assert.equal(metrics.zoom,3)
  assert.ok(metrics.indexed&&metrics.count<=64)
  assert.ok(metrics.contrast>45&&metrics.stripe>125)
  await page.evaluate(()=>{testPad.connected=false})
  await page.waitForFunction(()=>!padActive&&panel.open)
  await page.click('[data-act=resume]')
  await page.evaluate(()=>{game.players[0].hp=0})
  const retry=page.locator('[data-act=retry]')
  await retry.waitFor()
  assert.ok(await retry.isDisabled())
  await page.keyboard.down('Space')
  await page.waitForTimeout(580)
  await page.keyboard.up('Space')
  assert.ok(await retry.isEnabled())
  await page.keyboard.press('Space')
  await page.waitForFunction(()=>!ended&&!game.choosing&&game.time>0)
  assert.deepEqual(await page.evaluate(()=>game.players[0].skills),[4])
  assert.equal(await page.evaluate(()=>JSON.stringify(hero)),before)
  for(const [width,height] of [[1280,720],[390,844],[844,390]]){
    await page.setViewportSize({width,height})
    await page.evaluate(()=>{
      begin('solo',0,0,true)
      game.solved=false
      paused=true
      game.enemies.forEach(b=>b.hp=0)
      game.players[0].x=poolX(game,game.fruit)+90
    })
    await page.waitForTimeout(90)
    await shot('pool-'+width)
    await page.evaluate(()=>{paused=false})
    await page.waitForFunction(()=>game.solved)
    await page.evaluate(()=>{game.players[0].x=game.end-100})
    await page.waitForSelector('.shrine [data-skill]')
    await shot('shrine-'+width)
  }
  // Review the whole roster at the reference resolution.
  await page.setViewportSize({width:1248,height:702})
  for(let id=0;id<9;id++){
    await page.evaluate(id=>{
      begin('solo',0,id,false)
      takeSkill(game,0,4)
      syncShrine()
      paused=true
      game.time=4
      game.boss.x=915
      game.players[0].x=515
      const move=roster[id].pattern[0],wind=attacks[move].wind
      Object.assign(game.boss,{a:move,t:wind*.72,wind,travel:0,marks:[515]})
      paint(game,0,4)
    },id)
    await shot('boss-'+id)
  }
  // Exercise the normal campaign, speeding through combat already covered by test.mjs.
  await page.evaluate(()=>home())
  await page.click('[data-act=solo]')
  await page.click('[data-hero="3"]')
  await page.click('#depart')
  for(let id=0;id<9;id++){
    assert.equal(await page.evaluate(()=>game.boss.id),id)
    for(const road of [1,2]){
      await page.evaluate(()=>{
        game.enemies.forEach(b=>b.hp=0)
        game.players[0].x=fromGate(game,game.end-100)
      })
      await page.waitForSelector('.shrine .witness')
      await page.click('.witness summary')
      assert.equal(await page.locator('.witness p').first().textContent(),
        await page.evaluate(()=> '“'+chapters[encounter].scenes[game.road-1][1]+'”'))
      await page.click('[data-skill="'+(road===1?1:4)+'"]')
    }
    await page.evaluate(()=>{game.boss.hp=0})
    await page.waitForSelector('[data-act=retry]')
    assert.equal(await page.evaluate(()=>relicCount()),id+1)
    if(id<8){
      assert.equal(await page.locator('[data-act=finale]').count(),0)
      await page.click('[data-act=next]')
    }
  }
  await page.click('[data-act=home]')
  await page.click('[data-act=chronicle]')
  await page.click('[data-act=finale]')
  for(let id=0;id<3;id++){
    await page.click('[data-route="'+id+'"]')
    assert.equal(await page.locator('#warning').textContent(),await page.evaluate(i=>endings[i].warning,id))
    assert.equal(await page.locator('#reflection .flooded').count(),[0,1,3][id])
    await shot('gate-'+id)
    await page.click('#release')
    assert.equal(await page.evaluate(()=>journal.ending),id)
    assert.equal(await page.evaluate(()=>panel.textContent.includes(reunion)),id!==0)
    await page.evaluate(()=>Promise.all(panel.getAnimations({subtree:true}).map(a=>a.finished)))
    await shot('ending-'+id)
    await page.click('[data-act=finale]')
  }
  await page.reload()
  assert.equal(await page.evaluate(()=>journal.ending),2)
  assert.deepEqual(errors,[])
  console.log('Verified the palette, grayscale separation, controller switching, death lock, retries, pools, shrines and all three outcomes.')
}
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true})
  try{await verify(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
