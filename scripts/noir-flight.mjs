import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright-core');
const browser=await chromium.launch({channel:'chrome',chromiumSandbox:true,timeout:100000,args:['--disable-dev-shm-usage']});
try {
  for(const width of [390,1350]){
    const mobile=width===390;
    const p=await browser.newPage({viewport:{width,height:844},isMobile:mobile,hasTouch:mobile});
    p.setDefaultTimeout(60000);
    const base='http://127.0.0.1:3100/tr/studio/vera-noir/shop';
    const click=loc=>mobile?loc.tap():loc.click();
    await p.addInitScript(()=>{
      window.flights=[];
      const animate=Element.prototype.animate;
      Element.prototype.animate=function(frames,options){
        if(this.matches('.sculpture')) window.flights.push(frames[0]);
        return animate.call(this,frames,options);
      };
    });
    await p.goto(base,{waitUntil:'networkidle'});
    const active=p.locator('.vn-room a[href$="/folio"] .sculpture');
    await active.scrollIntoViewIfNeeded();
    await p.waitForTimeout(1200);
    const start=await active.boundingBox();
    await click(active);
    await p.locator('.vn-open').waitFor();
    await p.waitForTimeout(950);
    await p.goBack();
    await active.waitFor();
    await p.waitForTimeout(950);
    if(!mobile){
      // Back leaves the mouse over Folio. Check the hover centre, then compare at rest.
      const hover=await active.boundingBox();
      assert(Math.abs(hover.y+hover.height/2-start.y-start.height/2)<3);
      assert(Math.abs(hover.x+hover.width/2-start.x-start.width/2)<3);
      await p.mouse.move(1,1);
      await p.waitForTimeout(950);
    }
    const end=await active.boundingBox();
    const frames=await p.evaluate(()=>window.flights);
    console.log(width,start.y,end.y,frames);
    assert(Math.abs(start.y-end.y)<3);
    assert.equal(frames.length,2);
    assert(+frames[0].scale<1 && +frames[1].scale>1);
    assert(Math.abs(start.x-end.x)<3);
    await click(p.locator('.vn-switch button').last());
    await click(p.locator('.vn-prices a').first());
    await p.locator('.vn-open').waitFor();
    await p.waitForTimeout(850);
    await click(p.locator('.detail a[href$="/shop"]').first());
    await p.locator('.vn-prices').waitFor({timeout:8000});
    await p.waitForTimeout(850);
    assert.equal(await p.evaluate(()=>window.flights.length),4);
    const prices=await p.evaluate(()=>window.flights.slice(2));
    assert(+prices[0].scale<1 && +prices[1].scale>1);
    for(const [path,selector,effect] of [
      ['about','.profile img','vn-unfold'],
      ['journal','.vn-cover','vn-unfold'],
      ['archive','.vn-map','vn-focus'],
    ]){
      await click(p.locator('nav a[href$="/'+path+'"]'));
      await p.locator(selector).waitFor();
      assert.equal(await p.locator(selector).evaluate(el=>getComputedStyle(el).animationName),effect);
    }
    await click(p.locator('nav a[href$="/shop"]'));
    await click(p.locator('.vn-switch button').last());
    await p.emulateMedia({reducedMotion:'reduce'});
    await click(p.locator('.vn-prices a').first());
    await p.locator('.vn-open').waitFor();
    await p.waitForTimeout(300);
    assert.equal(await p.evaluate(()=>window.flights.length),4);
    console.log('PASS',width);
    await p.close();
  }
} finally {await browser.close()}
