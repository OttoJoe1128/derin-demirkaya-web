import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {mkdtemp} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
const {chromium}=createRequire(import.meta.url)('playwright-core');
const output=await mkdtemp(join(tmpdir(),'vn34-'));
console.log(output);
const browser=await chromium.launch({channel:'chrome',chromiumSandbox:true,timeout:100000,args:['--disable-dev-shm-usage']});
try{
 for(const width of [390,1350,320]){
  const mobile=width<760;
  const p=await browser.newPage({viewport:{width,height:width===320?640:844},isMobile:mobile,hasTouch:mobile,reducedMotion:width===320?'reduce':'no-preference'});
  const errors=[];
  p.on('pageerror',e=>errors.push(String(e)));
  p.setDefaultTimeout(30000);
  const base='http://127.0.0.1:3100/'+(width===320?'en':'tr')+'/studio/vera-noir';
  const q=s=>p.locator(s);
  const click=async s=>mobile?q(s).tap():q(s).click();
  async function shot(name,fullPage=false){
   await p.waitForTimeout(850);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await p.screenshot({path:join(output,width+'-'+name+'.png'),fullPage});
  }
  async function verify(id){
   await q('#'+id+':not([inert])').waitFor({timeout:8000});
   await shot(id);
   const box=await q('#'+id).boundingBox();
   assert(Math.abs(box.x+box.width/2-width/2)<2,id);
   assert(await q('#'+id).evaluate(el=>el.scrollWidth<=el.clientWidth+1),id+' overflow');
   assert(await q('.vn-reader').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight+1));
  }
  await p.goto(base+'/about',{waitUntil:'networkidle',timeout:100000});
  await shot('artist',true);
  assert.equal(await q('#interview section').count(),3);
  await click('#interview a[href$="#story"]');
  await verify('story');
  await click('.vn-tabs button:first-child');
  await verify('cover');
  await click('a[href="#contents"]');
  await verify('contents');
  await click('#contents a[href="#bench"]');
  await verify('bench');
  if(mobile){
   const session=await p.context().newCDPSession(p);
   const y=250;
   for(const [type,x] of [['touchStart',240],['touchMove',200],['touchMove',150],['touchMove',70],['touchEnd',0]]){
    await session.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]});
   }
  } else {
   await p.mouse.move(400,320);
   await p.mouse.wheel(0,120);
  }
  await verify('story');
  await p.keyboard.press('ArrowRight');
  await verify('surface');
  await click('#surface a.action');
  await p.waitForURL('**/shop/folio');
  await p.goto(base+'/journal#bench',{waitUntil:'networkidle'});
  await verify('bench');
  await click('.vn-prev');
  await verify('contents');
  await click('#contents a[href="#surface"]');
  await verify('surface');
  await click('.vn-next');
  await verify('cover');
  assert.deepEqual(errors,[]);
  console.log('PASS',width);
  await p.close();
 }
} finally {await browser.close()}
