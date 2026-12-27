// Run with node --import tsx scripts/platform-cloud-test.mjs. No network or real accounts.
import assert from 'node:assert/strict';
import {registerHooks,createRequire} from 'node:module';
import {randomBytes} from 'node:crypto';
const require=createRequire(import.meta.url);
const {NextRequest}=require('next/server');
registerHooks({resolve(spec,ctx,next){
  if(spec==='server-only')return {shortCircuit:true,url:'node:assert'};
  return next(spec,ctx);
}});
const key=()=>randomBytes(32).toString('hex');
const accounts=Object.fromEntries(['owner','vera-noir','lina-aras','ece-akin'].map(id=>[id,key()]));
Object.assign(process.env,{VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'feature/artist-platform',
  PLATFORM_CLOUD:JSON.stringify({session:key(),accounts}),PLATFORM_SUPABASE_SECRET:'sb_secret_'+key()});
delete process.env.VERCEL;
const studio='test-artist';
const email='artist@example.com';
const user={id:'12cf578d-e8cf-455a-ad01-cff3818c4356',email};
const token=key();
const password=key();
let row,uploaded=false;
globalThis.fetch=async (input,init)=>{
  const url=new URL(input);
  assert.equal(url.host,'pzdoktkbqhthowmlfwsf.supabase.co');
  const path=url.pathname;
  const json=value=>Response.json(value);
  if(path.startsWith('/storage/v1/object/studio-media/')){
    uploaded=true;
    return json({Key:'upload'});
  }
  const body=init?.body?JSON.parse(init.body):{};
  if(path.endsWith('/studio_list'))return json(row?[studio]:[]);
  if(path.endsWith('/studio_read'))return json(body.store_id===studio?row??null:null);
  if(path.endsWith('/studio_save')){
    if((row?.version??0)!==body.prior)return json(false);
    row=body.doc;
    return json(true);
  }
  if(path.endsWith('/admin/generate_link'))return json({...user,hashed_token:token,verification_type:'invite'});
  if(path.endsWith('/verify')&&body.token_hash===token||path.endsWith('/token')&&body.password===password)
    return json({user,access_token:'token',refresh_token:'refresh',expires_in:3600,token_type:'bearer'});
  if(path.endsWith('/admin/users/12cf578d-e8cf-455a-ad01-cff3818c4356')&&body.password===password)return json(user);
  if(path.includes('/storage/v1/object/sign/'))return json({signedURL:'/object/sign/studio-media/test?token=fake'});
  throw Error('Unexpected simulated request '+path);
};
const {GET,POST}=require('../app/api/platform/route.ts');
const base='http://localhost:3100';
async function api(cookie,body,status=200,path='/api/platform'){
  const req=new NextRequest(base+path,{method:body?'POST':'GET',headers:{origin:base,host:'localhost:3100',cookie,'content-type':'application/json'},body:body?JSON.stringify(body):undefined});
  const res=await (body?POST:GET)(req);
  assert.equal(res.status,status,body?.action??path);
  return {cookie:res.headers.get('set-cookie')?.split(';')[0],data:status===302?null:await res.json()};
}
const owner=(await api('',{action:'login',account:'owner',key:accounts.owner})).cookie;
const created=await api(owner,{action:'create',studio,name:'Demo',discipline:'Test',layout:'terra'},201);
const login={action:'login',account:studio,key:created.data.key};
const initial=(await api('',login)).cookie;
const invitation={action:'invite',studio,email,version:1};
await api(initial,invitation,403);
assert.equal((await api(owner,invitation)).data.token,token);
const accept={action:'activate',account:studio,token,password};
await api('',{...accept,token:key()},401);
await api('',accept);
await api('',accept,401);
await api('',login,401);
await api(initial,undefined,401);
const artist=(await api('',{action:'password',account:studio,email,password})).cookie;
const panel=(await api(artist)).data;
assert.equal(panel.stores.length,1);
assert.equal(panel.stores[0].linked,true);
assert(!('access' in panel.stores[0]));
await api(artist,undefined,403,'/api/platform?studio=vera-noir');
await api(artist,{action:'work',studio,version:3,data:{slug:'',title:'One',size:'10',material:['A','A'],note:['a','b'],stock:1,price:20,image:'data:image/webp;base64,UklGRgAAAABXRUJQ'}});
assert(uploaded);
const path=row.studio.works[0].image;
assert(path.startsWith('/api/platform?'));
await api('',undefined,401,path);
await api(artist,undefined,302,path);
await api(owner,{action:'publish',published:true,studio,version:4});
await api('',undefined,302,path);
const details={name:'Example',email,phone:'',note:'owner-only',state:'active',plan:'Özel',cycle:'year',amount:120000,due:'2028-02-29',payments:[{amount:1}]};
await api(owner,{action:'customer',studio,version:5,data:details});
assert.equal(row.customer.payments.length,0);
assert(!JSON.stringify((await api(artist)).data).includes('owner-only'));
await api(artist,{action:'collect',studio,version:6},403);
await api(owner,{action:'collect',studio,version:6});
assert.equal(row.customer.due,'2029-02-28');
await api(owner,{action:'customer',studio,version:7,data:{...details,state:'paused'}});
assert.equal(row.customer.payments[0].amount,120000);
await api(owner,{action:'collect',studio,version:8},400);
await api(owner,{action:'rotate',studio,version:8});
assert.equal(row.customer.note,'owner-only');
await api(artist,undefined,401);
await api('',{action:'password',account:studio,email,password},401);
console.log('PASS simulated Auth, single-use invitation, scoped access, private media and revocation');
