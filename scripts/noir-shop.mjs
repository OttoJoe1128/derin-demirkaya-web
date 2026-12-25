import {createRequire} from 'node:module';
import {mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const {chromium}=createRequire(import.meta.url)('playwright-core');
const folder=await mkdtemp(join(tmpdir(),'vnshop-'));
console.log(folder);
const browser=await chromium.launch({channel:'chrome',chromiumSandbox:true,args:['--disable-dev-shm-usage'],timeout:100000});
try {
  for(const width of [390,1350]){
    const mobile=width===390;
    const p=await browser.newPage({viewport:{width,height:mobile?844:880},isMobile:mobile,hasTouch:mobile});
    const errors=[];
    p.on('pageerror',err=>errors.push(String(err)));
    p.setDefaultTimeout(60000);
    const base='http://127.0.0.1:3100/'+(mobile?'tr':'en')+'/studio/vera-noir';
    const q=selector=>p.locator(selector);
    const click=loc=>mobile?loc.tap():loc.click();
    const shot=async name=>{
      await p.waitForTimeout(1100);
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      await p.screenshot({path:join(folder,width+'-'+name+'.png'),fullPage:true});
    };
    await p.goto(base+'/shop',{waitUntil:'networkidle'});
    await shot('shop');
    const art=q('.vn-room a');
    assert.equal(await art.count(),3);
    assert((await art.first().boundingBox()).height>180);
    await click(q('.vn-switch button').last());
    await shot('prices');
    assert.equal(await q('.vn-prices a').count(),3);
    assert.match(await q('.vn-cost').first().textContent(),/28[.,]500/);
    await click(q('.vn-prices a').last());
    await p.waitForURL('**/shop/folio');
    await click(q('.detail a[href$="/shop"]').first());
    await click(q(".vn-switch button").first());
    await click(art.nth(1));
    await p.waitForURL('**/shop/rest');
    console.log('Shop OK',width);
    if(mobile){
      await click(q('nav a[href$="/archive"]'));
      await q('.vn-map').waitFor();
      await p.waitForTimeout(800);
      const session=await p.context().newCDPSession(p);
      const touch=async(type,...touchPoints)=>{
        await session.send('Input.dispatchTouchEvent',{type,touchPoints});
        await p.waitForTimeout(120);
      };
      const tile=q('.vn-map a').nth(31);
      const original=await tile.boundingBox();
      const cx=original.x+original.width/2, cy=original.y+original.height/2;
      const pair=r=>[{id:1,x:cx+30-r,y:cy-35},{id:2,x:cx+30+r,y:cy-35}];
      const reset=q('[aria-label="Sıfırla"]');
      await touch('touchStart',...pair(40));
      await touch('touchMove',...pair(60));
      const scaled=await tile.boundingBox();
      assert(Math.abs(scaled.width/original.width-1.5)<.02);
      assert(Math.abs(scaled.x+scaled.width/2-cx+15)<2);
      assert(Math.abs(scaled.y+scaled.height/2-cy-17.5)<2);
      await touch('touchMove',...pair(102));
      assert.equal(await reset.textContent(),'200%');
      await shot('pinch');
      await touch('touchMove',...pair(22));
      assert.equal(await reset.textContent(),'75%');
      await touch('touchEnd');
      assert.equal(p.url(),base+'/archive');
      await click(reset);
      await touch('touchStart',...pair(40));
      await touch('touchMove',...pair(60));
      await touch('touchEnd',pair(60)[1]);
      const left=(await tile.boundingBox()).x;
      await touch('touchMove',{...pair(60)[0],x:cx+35});
      assert((await tile.boundingBox()).x>left+50);
      await touch('touchEnd');
      await click(reset);
      await touch('touchStart',...pair(40));
      await touch('touchCancel');
      await click(tile);
      await p.waitForURL('**/shop/rift');
      console.log('Pinch OK');
    }
    assert.deepEqual(errors,[]);
    await p.close();
  }
} finally {await browser.close()}
