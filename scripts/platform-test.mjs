import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {mkdtemp} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {setTimeout as wait} from 'node:timers/promises';

const require=createRequire(import.meta.url);
const folder=await mkdtemp(join(tmpdir(),'platform-'));
console.log(folder);
const ids=['owner','vera-noir','lina-aras','ece-akin'];
const keys=Object.fromEntries(ids.map(id=>[id,randomBytes(32).toString('hex')]));
const base='http://127.0.0.1:3184';
const child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','-H','127.0.0.1','-p','3184'],{
  env:{PATH:process.env.PATH,HOME:process.env.HOME,NEXT_TELEMETRY_DISABLED:'1',VERCEL_ENV:'preview',
    PLATFORM_LOCAL_DIR:folder,PLATFORM_KEYS:JSON.stringify(keys),JWT_SECRET:randomBytes(32).toString('hex')},stdio:'inherit',
});
let browser;
async function api(cookie='',body,expected=200,query=''){
  const r=await fetch(base+'/api/platform'+query,{method:body?'POST':'GET',
    headers:{cookie,origin:base,'Content-Type':'application/json'},body:JSON.stringify(body)});
  const data=await r.json();
  if(expected!==null) assert.equal(r.status,expected,JSON.stringify([body?.action,r.status,data.error]));
  return {data,status:r.status,cookie:r.headers.get('set-cookie')?.split(';')[0]};
}
try{
  for(let i=0;i<80;i++){
    if(child.exitCode!==null)throw Error('Test server stopped');
    try{await fetch(base+'/api/platform');break}catch{await wait(500)}
  }
  await api('',undefined,401);
  await api('',{action:'login',account:'owner',key:keys[ids[1]]},401);
  const sessions={};
  for(const id of ids){
    const {cookie}=await api('',{action:'login',account:id,key:keys[id]});
    sessions[id]=cookie;
    const {data}=await api(cookie);
    assert.deepEqual(data.stores.map(s=>s.studio.slug),id==='owner'?ids.slice(1):[id]);
  }
  const [,studio,other]=ids;
  const own=sessions[studio];
  const dashboard=async()=> (await api(own)).data.stores[0];
  await api(own,undefined,403,'?studio='+other);
  const initial=await dashboard();
  const work=initial.studio.works[0];
  const update={action:'work',studio,version:0,data:{...work,stock:1,price:30001}};
  await api('',update,401);
  await api(sessions[other],{...update,account:'owner'},403);
  await api(own,{...update,data:{...update.data,stock:-1}},400);
  await api(own,update);
  await api(own,update,409);
  assert.equal((await dashboard()).studio.works[0].price,30001);
  await api(own,{...update,version:1,data:{...update.data,slug:'delta'}},404);
  for(const email of ['demo1@example.com','demo2@example.com']){
    await api('',{studio,action:'inquire',work:'rift',email,message:'Test talebi',status:'sold'});
  }
  const before=await dashboard();
  assert.equal(before.requests.length,2);
  assert(before.requests.every(r=>r.status==='new'));
  assert.equal((await api(sessions[other])).data.stores[0].requests.length,0);
  const reserve=id=>({studio,action:'request',version:before.version,id,status:'reserved'});
  const results=await Promise.all(before.requests.map(r=>api(own,reserve(r.id),null)));
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
  const after=await dashboard();
  assert.equal(after.studio.works[0].stock,0);
  const reserved=after.requests.find(r=>r.status==='reserved');
  const pending=after.requests.find(r=>r.status==='new');
  await api(own,{...reserve(pending.id),version:after.version},409);
  await api('',{action:'inquire',studio,work:'rift',email:'test@example.com',message:'Demo'},409);
  const html=await (await fetch(base+'/tr/studio/vera-noir/shop/rift')).text();
  assert(html.includes('Şu anda mevcut değil') && !html.includes('demo1@example.com'));
  await api(sessions.owner,{...reserve(reserved.id),version:after.version,status:'closed'});
  assert.equal((await dashboard()).studio.works[0].stock,1);
  await api(own,{...reserve(pending.id),version:after.version+1});
  await api(own,{...reserve(pending.id),version:after.version+2,status:'sold'});
  assert.equal((await dashboard()).studio.works[0].stock,0);
  assert.equal((await api(sessions.owner)).data.stores[0].requests[0].work,'rift');
  console.log('PASS roles, isolation, versions, stock, inquiry privacy');
  if(process.argv.includes('--browser')){
    const {chromium}=require('playwright-core');
    browser=await chromium.launch({channel:'chrome',chromiumSandbox:true,timeout:100000,args:['--disable-dev-shm-usage']});
    for(const [width,id] of [[1350,'owner'],[390,other]]){
      const mobile=width===390;
      const p=await browser.newPage({viewport:{width,height:880},hasTouch:mobile,isMobile:mobile});
      p.setDefaultTimeout(45000);
      const q=s=>p.locator(s);
      const click=loc=>mobile?loc.tap():loc.click();
      const errors=[];
      p.on('pageerror',e=>errors.push(String(e)));
      await p.goto(base+'/admin',{waitUntil:'networkidle',timeout:100000});
      await q('select').selectOption(id);
      await q('input[name=key]').fill(keys[id]);
      await click(q('form button'));
      await q('.bs-row').first().waitFor();
      const shot=async name=>{
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        await p.screenshot({path:join(folder,width+'-'+name+'.png'),fullPage:true});
      };
      assert.equal(await q('.bs-stores button').count(),mobile?0:3);
      await shot('panel');
      if(!mobile){
        await click(q('.bs-panel nav button').nth(1));
        assert.equal(await q('.bs-request').count(),2);
        await shot('inbox');
        await click(q('.bs-stores button').nth(2));
        await q('.bs-row').first().waitFor();
      }
      await click(q('.bs-row').first());
      await q('input[name=price]').fill('32123');
      await click(q('form .bs-primary'));
      await p.getByText('Kaydedildi.').waitFor();
      await q('.bs-row').first().waitFor();
      assert((await q('.bs-row').first().textContent()).includes('32.123'));
      await click(q('.bs-panel nav button').last());
      await q('textarea[name=story0]').fill('Yeni atölye metni '+width);
      await click(q('form .bs-primary'));
      await p.getByText('Kaydedildi.').waitFor();
      const slug=mobile?other:ids[3];
      const journal=await (await fetch(base+'/tr/studio/'+slug+'/journal')).text();
      assert(journal.includes('Yeni atölye metni '+width));
      await click(q('.bs-panel nav button').first());
      await click(p.getByText('Eser ekle',{exact:true}));
      await q('input[name=title]').fill('Kıvrım');
      await q('input[name=size]').fill('20 × 10');
      for(const lang of [0,1]){
        await q('input[name=material'+lang+']').fill('Metal');
        await q('textarea[name=note'+lang+']').fill('Demo');
      }
      await q('input[type=file]').setInputFiles('public/studios/vera-portrait.webp');
      await click(q('form .bs-primary'));
      await q('.bs-row').nth(3).waitFor();
      const shop=await (await fetch(base+'/tr/studio/'+slug+'/shop')).text();
      assert(shop.includes('Kıvrım'));
      await click(q('.bs-row').nth(3));
      await q('input[name=hidden]').check();
      await click(q('form .bs-primary'));
      await q('.bs-row').nth(3).waitFor();
      assert(!(await (await fetch(base+'/tr/studio/'+slug+'/shop')).text()).includes('Kıvrım'));
      await click(q('.bs-row').nth(3));
      await q('input[name=hidden]').uncheck();
      await click(q('form .bs-primary'));
      await q('.bs-row').nth(3).waitFor();
      assert((await (await fetch(base+'/tr/studio/'+slug+'/shop')).text()).includes('Kıvrım'));
      await click(q('.bs-panel nav button').nth(2));
      await q('textarea[name=bio0]').fill('Yeni biyografi '+width);
      await click(q('form .bs-primary'));
      await p.getByText('Kaydedildi.').waitFor();
      assert((await (await fetch(base+'/tr/studio/'+slug+'/about')).text()).includes('Yeni biyografi '+width));
      const buyer=await browser.newPage({viewport:{width,height:880},isMobile:mobile,hasTouch:mobile});
      await buyer.goto(base+'/tr/studio/'+slug+'/shop/'+(mobile?'delta':'loop'));
      await buyer.locator('.detail button.action').click();
      await buyer.locator('[name=email]').fill('buyer@example.com');
      await buyer.locator('[name=message]').fill('Boyut bilgisi rica ederim.');
      await buyer.locator('.store-inquiry button').click();
      await buyer.getByText(/Talep mağaza paneline/).waitFor();
      await buyer.close();
      await click(q('.bs-heading button').first());
      await p.getByText('Yenile').isEnabled();
      await click(q('.bs-panel nav button').nth(1));
      await p.getByText('Boyut bilgisi rica ederim.').waitFor();
      await click(q('header button'));
      await q('input[name=key]').waitFor();
      assert.equal((await p.request.get(base+'/api/platform')).status(),401);
      assert.deepEqual(errors,[]);
      console.log('PASS panel',width);
      await p.close();
    }
    const p=await browser.newPage({viewport:{width:1280,height:880}});
    const artist=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    p.setDefaultTimeout(90000);
    artist.setDefaultTimeout(90000);
    const code='ada-isik';
    const address=base+'/tr/studio/'+code;
    const create={action:'create',studio:code,name:'Ada Işık',layout:'terra',discipline:'Gravür'};
    await api(own,create,403);
    await api(sessions.owner,{...create,studio:'accounts'},400);
    await api(sessions.owner,{...create,studio:'vera-noir'},400);
    await api(sessions.owner,{...create,studio:'../test'},400);
    await p.goto(base+'/admin');
    await p.locator('input[name=key]').fill(keys.owner);
    await p.locator('form button').click();
    await p.getByText('Mağaza aç',{exact:true}).click();
    await p.locator('[name=name]').fill(create.name);
    await p.locator('[name=discipline]').fill(create.discipline);
    await p.locator('[value=terra]').check();
    assert.equal(await p.locator('[name=studio]').inputValue(),code);
    await p.screenshot({path:join(folder,'create.png'),fullPage:true});
    await p.getByText('Taslağı oluştur').click();
    const generated=p.getByLabel('Yeni erişim anahtarı');
    const key=await generated.inputValue();
    assert(key.length>=32);
    await p.getByText('Kaydettim, gizle').click();
    await api(sessions.owner,create,409);
    assert.equal((await fetch(address)).status,404);
    await api(sessions.owner,{studio:code,action:'publish',published:true,version:1},400);
    const login={action:'login',account:code,key};
    const customer=(await api('',login)).cookie;
    const data=(await api(customer)).data;
    assert(!JSON.stringify(data).includes(key));
    assert.equal(data.stores.length,1);
    assert(!('access' in data.stores[0]));
    assert.equal(data.stores[0].studio.works.length,0);
    await api(customer,undefined,403,'?studio=vera-noir');
    await api(customer,{action:'rotate',studio:code,version:1},403);
    await api(customer,{action:'publish',studio:code,version:1,published:true},403);
    await artist.goto(base+'/admin');
    await artist.locator('select').selectOption('custom');
    await artist.locator('[name=code]').fill(code);
    await artist.locator('[name=key]').fill(key);
    await artist.locator('form button').tap();
    await artist.getByText('Eser ekle').tap();
    await artist.locator('input[name=title]').fill('Kıyıda');
    await artist.locator('input[name=price]').fill('12500');
    await artist.locator('input[name=size]').fill('24 × 30');
    for(const l of [0,1]){
      await artist.locator('[name=material'+l+']').fill(l?'Paper':'Kâğıt');
      await artist.locator('[name=note'+l+']').fill(l?'Coastal print':'Kıyı baskısı');
    }
    await artist.locator('input[type=file]').setInputFiles('public/studios/vera-bench.webp');
    await artist.locator('form .bs-primary').tap();
    await artist.locator('.bs-row').waitFor();
    await artist.screenshot({path:join(folder,'customer.png'),fullPage:true});
    assert(await artist.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    assert.equal((await fetch(address)).status,404);
    await p.getByText('Yenile',{exact:true}).click();
    p.on('dialog',d=>d.accept());
    await p.getByText('Yayımla',{exact:true}).click();
    await p.getByText('Yayından kaldır',{exact:true}).waitFor();
    await p.screenshot({path:join(folder,'owner.png'),fullPage:true});
    const view=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    await view.goto(address,{waitUntil:'networkidle'});
    await view.locator('.client-cover').waitFor();
    await view.screenshot({path:join(folder,'shop.png'),fullPage:true});
    assert(!/Vera Noir|Lina Aras|Rest|Rift/.test(await view.locator('body').innerText()));
    await view.locator('.client-cover .selected-art').tap();
    await view.locator('.detail').waitFor();
    assert((await view.locator('h1').textContent()).includes('Kıyıda'));
    assert.equal((await fetch(address.replace('/tr/','/en/'))).status,200);
    assert.equal((await fetch(address+'/journal')).status,404);
    const current=(await api(customer)).data.stores[0];
    await api(customer,{action:'work',studio:code,version:current.version,data:{...current.studio.works[0],hidden:true}},409);
    await p.getByText('Müşteri kartı oluştur',{exact:true}).click();
    await p.locator('.biz-detail input[name=email]').fill('ada@example.com');
    await p.locator('.biz-detail select[name=state]').selectOption('active');
    await p.locator('.biz-detail select[name=plan]').selectOption('Stüdyo');
    await p.locator('.biz-detail input[name=amount]').fill('1850.50');
    await p.locator('.biz-detail input[name=due]').fill('2028-01-31');
    await p.locator('.biz-detail textarea').fill('Yalnız merkez');
    await p.getByRole('button',{name:'Kartı kaydet',exact:true}).click();
    await p.getByText('Tahsilat kaydet').click();
    await p.getByText(/Vade · 29.02.2028/).waitFor();
    await p.screenshot({path:join(folder,'card.png'),fullPage:true});
    const read=async()=> (await api(sessions.owner,undefined,200,'?studio='+code)).data.stores[0];
    let record=await read();
    assert.equal(record.customer.amount,185050);
    assert.equal(record.customer.payments.length,1);
    const collect={studio:code,version:record.version,action:'collect'};
    for(const action of ['customer','collect','reverse'])await api(customer,{...collect,action},403);
    assert(!('customer' in (await api(customer)).data.stores[0]));
    assert(!(await (await fetch(address)).text()).includes('Yalnız merkez'));
    await api(sessions.owner,{...collect,action:'customer',data:{...record.customer,due:'2027-02-29'}},400);
    await api(sessions.owner,{...collect,action:'customer',data:{...record.customer,amount:-1}},400);
    await api(sessions.owner,{...collect,studio:'vera-noir'},400);
    const attempts=await Promise.all([api(sessions.owner,collect,null),api(sessions.owner,collect,null)]);
    assert.deepEqual(attempts.map(r=>r.status).sort(),[200,409]);
    assert.equal((await read()).customer.due,'2028-03-31');
    await p.getByText('Yenile',{exact:true}).click();
    await p.getByText(/Vade · 31.03.2028/).waitFor();
    await p.getByText('Son kaydı geri al').click();
    await p.getByText(/Geri alındı/).waitFor();
    record=await read();
    assert.equal(record.customer.due,'2028-02-29');
    await api(sessions.owner,{...collect,action:'reverse',version:record.version},409);
    for(const [slug,name,state,cycle,amount,due,plan] of [
      ['deniz-oz','Deniz Öz','trial','month',0,'2027-06-01','Portfolyo'],
      ['eren-kaya','Eren Kaya','active','year',2400000,'2026-03-01','Özel'],
      ['nil-ay','Nil Ay','paused','month',120000,'2027-01-05','Stüdyo']
    ]){
      await api(sessions.owner,{...create,studio:slug,name},201);
      await api(sessions.owner,{action:'customer',studio:slug,version:1,data:{name,state,cycle,amount,due,plan,phone:'',email:slug+'@example.com',note:''}});
      if(state!=='active')await api(sessions.owner,{action:'collect',studio:slug,version:2},400);
    }
    await p.getByText('Yenile',{exact:true}).click();
    await p.locator('.biz-summary').getByText(/3.850,50/).waitFor();
    await p.locator('.biz-tabs').getByText('Abonelikler').click();
    assert.equal(await p.locator('button.biz-grid').count(),4);
    await p.screenshot({path:join(folder,'subscriptions.png'),fullPage:true});
    await p.getByLabel('Abonelik filtresi').selectOption('active');
    assert.equal(await p.locator('button.biz-grid').count(),2);
    await p.getByLabel('Müşteri ara').fill('ada');
    assert.equal(await p.locator('button.biz-grid').count(),1);
    await p.setViewportSize({width:390,height:844});
    await p.locator('.biz-tabs').getByText('Müşteriler').click();
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await p.screenshot({path:join(folder,'clients-mobile.png'),fullPage:true});
    await p.locator('button.biz-grid').filter({hasText:'Ada Işık'}).click();
    await p.getByText('Kartı düzenle').click();
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await p.locator('.biz-detail select[name=state]').selectOption('cancelled');
    await p.getByRole('button',{name:'Kartı kaydet',exact:true}).click();
    await p.getByText('Kartı düzenle').waitFor();
    assert.equal((await read()).customer.state,'cancelled');
    await p.locator('.biz-bar').getByText('Mağazayı yönet').click();
    await p.getByText('Yayından kaldır',{exact:true}).waitFor();
    console.log('PASS customer privacy, plans, payment race, calendar, reversal, filtering, mobile');
    await p.getByText('Anahtarı yenile').click();
    const replacement=await generated.inputValue();
    assert(replacement!==key);
    await api('',login,401);
    await api(customer,undefined,401);
    await api('',{...login,key:replacement});
    await p.getByText('Kaydettim, gizle').click();
    await p.getByText('Yayından kaldır').click();
    await p.getByText('Yayımla',{exact:true}).waitFor();
    assert.equal((await fetch(address)).status,404);
    console.log('PASS owner onboarding, customer access, publication, isolation, rotation, withdrawal');
  }
}finally{
  await browser?.close();
  child.kill('SIGTERM');
}
