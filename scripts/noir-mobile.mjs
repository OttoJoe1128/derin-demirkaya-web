import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {mkdtemp} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
const {chromium}=createRequire(import.meta.url)('playwright-core');
const folder=await mkdtemp(join(tmpdir(),'vn35-'));
console.log(folder);
const browser=await chromium.launch({channel:'chrome',chromiumSandbox:true,timeout:100000,args:['--disable-dev-shm-usage']});
try {
 for (const [width,height] of [[390,844],[320,568],[844,390],[667,375]]) {
  const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
  const cdp=await p.context().newCDPSession(p);
  const errors=[];
  p.on('pageerror',e=>errors.push(String(e)));
  p.setDefaultTimeout(30000);
  const q=s=>p.locator(s);
  const base='http://127.0.0.1:3100/tr/studio/vera-noir';
  const wait=ms=>p.waitForTimeout(ms);
  const touch=async(type,...touchPoints)=>{await cdp.send('Input.dispatchTouchEvent',{type,touchPoints});await wait(45)};
  async function swipe(x,y,dx,dy){
    await touch('touchStart',{x,y});
    for(let i=1;i<=3;i++)await touch('touchMove',{x:x+dx*i/3,y:y+dy*i/3});
    await touch('touchEnd');
  }
  async function shot(name,fullPage=false){
    await wait(550);
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' wide');
    await p.screenshot({path:join(folder,width+'-'+name+'.png'),fullPage});
  }
  async function fits(sel){
    const b=await q(sel).boundingBox();
    assert(b && b.x>=-1 && b.x+b.width<=width+1 && b.y>=-1 && b.y+b.height<=height+1,sel+' '+JSON.stringify(b));
  }
  await p.goto(base,{waitUntil:'networkidle',timeout:90000});
  await wait(1400);
  await shot('home');
  await fits('.stage-line');
  await swipe(width/2,height/2,-92,0);
  await swipe(width/2,height/2,-92,0);
  await wait(700);
  assert.match(await q('.vn-slide:not([inert]) a').getAttribute('href'),/folio$/);
  await q('.vn-slide:not([inert]) a').tap();
  await q('.vn-open').waitFor();
  await shot('detail',true);
  await q('.vn-open').tap();
  const lens=q('.vn-lens');
  await lens.waitFor();
  await fits('.vn-lightbox');
  await shot('lens');
  const box=await lens.boundingBox();
  const x=Math.round(box.x+box.width*.61),y=Math.round(box.y+box.height*.42);
  const zoom=q('.vn-lightbox [aria-label="Sıfırla"]');
  const pair=r=>[{x:x-r,y,id:1},{x:x+r,y,id:2}];
  await touch('touchStart',...pair(30));
  await touch('touchMove',...pair(60));
  await wait(150);
  assert.equal(await zoom.textContent(),'200%');
  const before=await lens.evaluate(el=>[el.scrollLeft,el.scrollTop]);
  assert(Math.abs(before[0]-(x-box.x))<4 && Math.abs(before[1]-(y-box.y))<4,JSON.stringify([before,box]));
  await touch('touchMove',...pair(94));
  await touch('touchEnd');
  assert.equal(await zoom.textContent(),'300%');
  await swipe(x,y,42,30);
  await shot('zoom');
  await zoom.tap();
  await p.touchscreen.tap(x,y);
  await p.touchscreen.tap(x,y);
  await wait(180);
  assert.equal(await zoom.textContent(),'200%');
  await touch('touchStart',...pair(60));
  await touch('touchMove',...pair(24));
  await touch('touchCancel');
  assert.equal(await zoom.textContent(),'100%');
  await q('.vn-lightbox button').first().tap();
  await q('.vn-piece>.vn-tools button').last().tap();
  await shot('certificate');
  await q('.vn-document button').first().tap();
  await q('.detail button.action').tap();
  await p.waitForFunction(()=>{const b=document.querySelector(".draft button")?.getBoundingClientRect();return b && b.bottom<=innerHeight+1},{},{timeout:5000});
  assert.match(await q('.draft textarea').inputValue(),/Folio/);
  await shot("draft");
  await fits(".draft button");
  await q('nav a[href$="/archive"]').tap();
  await q('.vn-map').waitFor();
  await shot('archive');
  await fits('.vn-archive .vn-tools:last-child');
  await q('nav a[href$="/journal"]').tap();
  await q('.vn-cover').waitFor();
  await shot('journal');
  await fits('.vn-reader');
  await q('.vn-tabs button').nth(3).tap();
  await wait(650);
  const story=q('#story');
  const panel=await story.boundingBox();
  const pos=[panel.x+panel.width*.7,panel.y+panel.height*.75];
  if(await story.evaluate(el=>el.scrollHeight>el.clientHeight+2)){
    await swipe(...pos,0,-72);
    await wait(800);
    assert(p.url().endsWith('#story'));
    await story.evaluate(el=>el.scrollTop=el.scrollHeight);
    await wait(300);
  }
  await swipe(...pos,0,-80);
  await wait(750);
  assert(p.url().endsWith('#surface'),p.url());
  assert.deepEqual(errors,[]);
  console.log('PASS',width);
  await p.close();
 }
} finally {await browser.close()}
