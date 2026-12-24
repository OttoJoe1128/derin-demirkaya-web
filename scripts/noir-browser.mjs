import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Optional local QA dependency, separate from the application bundle.
const {chromium} = createRequire(import.meta.url)('playwright-core');
const output = await mkdtemp(join(tmpdir(), 'noir-'));
console.log(output);

const browser=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true,args:['--disable-dev-shm-usage','--disable-background-networking'],timeout:100000})
try{
for (const width of [390,1350]) {
 const mobile=width===390
 const p=await browser.newPage({viewport:{width,height:mobile?844:880},hasTouch:mobile,isMobile:mobile,reducedMotion:mobile?'reduce':'no-preference'})
 const errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push([r.status(),r.url()])})
 p.setDefaultTimeout(45000)
 const base='http://127.0.0.1:3100/tr/studio/vera-noir'
 const q=s=>p.locator(s)
 const click=async(s)=>{await (mobile?q(s).first().tap():q(s).first().click())}
 async function shoot(name,full=false){
  await p.waitForTimeout(620)
  await p.mouse.move(1,1)
  await p.waitForTimeout(180)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await p.screenshot({path:join(output,width+'-'+name+'.png'),fullPage:full,timeout:45000})
  console.log(width,name)
 }
 await p.goto(base,{waitUntil:'networkidle',timeout:120000})
 await p.waitForTimeout(1250)
 if(mobile)assert.equal(await q('.metal-stage h1').evaluate(el=>getComputedStyle(el).animationName),'none')
 await shoot('home')
 const active=q('.vn-slide:not([inert]) a')
 async function checkWork(slug){
  await p.waitForTimeout(720)
  assert.equal(p.url(),base)
  assert.equal(await active.getAttribute('href'),'/tr/studio/vera-noir/shop/'+slug)
  const art=await active.boundingBox()
  assert(Math.abs(art.x+art.width/2-width/2)<2)
  assert(await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+2))
 }
 await checkWork('rift')
 if(mobile){
  const cdp=await p.context().newCDPSession(p)
  async function swipe(dx,dy,expected,cancel=false){
   const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]})
   await touch('touchStart',195,410)
   for(let i=1;i<=6;i++)await touch('touchMove',195+dx*i/6,410+dy*i/6)
   await touch(cancel?'touchCancel':'touchEnd')
   await checkWork(expected)
  }
  await swipe(-20,0,'rift')
  await swipe(-120,0,'rest')
  await swipe(0,-140,'folio')
  await swipe(0,140,'rest')
  await swipe(120,0,'rift')
  await swipe(0,-120,'rift',true)
  await p.emulateMedia({reducedMotion:'no-preference'})
  await swipe(0,140,'folio')
  await swipe(-120,0,'rift')
  await p.emulateMedia({reducedMotion:'reduce'})
 }else{
  await p.mouse.move(660,430)
  await p.mouse.wheel(0,120)
  await p.mouse.wheel(0,90)
  await checkWork('rest')
  await p.mouse.wheel(-120,0)
  await checkWork('rift')
  await p.keyboard.press('ArrowUp')
  await checkWork('folio')
  await click('[aria-label="Sonraki eser"]')
  await checkWork('rift')
 }
 await click('.vn-slide:not([inert]) a')
 await p.waitForURL('**/shop/rift')
 await click('nav a[href$="/archive"]')
 const map=q('.vn-map')
 await map.waitFor()
 await shoot('archive')
 const box=await map.boundingBox()
 const pos=[box.x+box.width*.5,box.y+box.height*.5]
 const bounds = box
 const nodes = map.locator('a')
 const centre = await nodes.evaluateAll((links, area) => links.findIndex(link => {
   const box = link.getBoundingClientRect()
   return Math.abs(box.x + box.width/2 - area.x - area.width/2)<2 &&
          Math.abs(box.y + box.height/2 - area.y - area.height/2)<2
 }), bounds)
 assert(centre >= 0, 'Archive must display a central tile')
 const first=nodes.nth(centre)
 assert((await first.boundingBox()).height > 80, 'Archive tile collapsed')
 const old=await first.boundingBox()
 if(!mobile){
  await p.mouse.move(...pos)
  await p.mouse.down()
  await p.mouse.move(pos[0]+127,pos[1]+28,{steps:10})
  await p.mouse.up()
 }else{
  const session=await p.context().newCDPSession(p)
  for(const [type,dx] of [['touchStart',0],['touchMove',40],['touchMove',96],['touchEnd',0]]){
   await session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:pos[0]+dx,y:pos[1]}]})
  }
 }
 await p.waitForTimeout(350)
 assert(p.url().endsWith('/archive'))
 const shifted=await first.boundingBox()
 assert(shifted.x>old.x+40,JSON.stringify([old,shifted]))
 await map.focus()
 await p.keyboard.press('ArrowRight')
 await p.waitForTimeout(350)
 assert((await first.boundingBox()).x<shifted.x)
 await click('.vn-archive [aria-label="Yakınlaştır"]')
 await p.waitForTimeout(250)
 assert((await first.boundingBox()).width>old.width)
 await click('[aria-label="Sıfırla"]')
 await p.waitForTimeout(300)
 await (mobile ? first.tap() : first.click())
 await p.waitForURL("**/shop/rift")
 await click('nav a[href$="/archive"]')
 await map.waitFor()
 await click('.vn-tools button')
 assert.equal(await q('.vn-list a').count(),6)
 await click('.vn-list a')
 await q('.detail').waitFor()
 await click('.vn-open')
 await click('.vn-lightbox [aria-label="Yakınlaştır"]')
 await p.waitForTimeout(500)
 assert(await q('.vn-lens').evaluate(el=>el.scrollLeft>0))
 await shoot('lens')
 await p.keyboard.press('Escape')
 await click('.vn-piece > .vn-tools button:last-child')
 await q('.vn-document[open]').waitFor()
 assert((await q('.vn-document').innerText()).includes('DEMO'))
 await shoot('cert')
 if(!mobile)await p.pdf({path:join(output,'sample.pdf'),format:'A4',printBackground:true})
 await p.keyboard.press('Escape')
 await click('nav a[href$="/journal"]')
 await q('.vn-cover').waitFor()
 await shoot('journal',true)
 await click('a[href="#contents"]')
 await click('#contents a[href="#surface"]')
 await p.waitForURL('**/journal#surface')
 await click('#surface a.action')
 await p.waitForURL('**/shop/folio')
 assert.deepEqual(errors,[])
 console.log('PASS',width)
 await p.close()
}
}finally{await browser.close()}
