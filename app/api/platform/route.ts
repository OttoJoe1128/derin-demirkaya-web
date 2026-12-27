import {updateCustomer} from '@/lib/platform/customers';
import {NextRequest,NextResponse} from 'next/server';
import {createHash,timingSafeEqual} from 'node:crypto';
import {SignJWT,jwtVerify} from 'jose';
import {enabled,Problem,readStore,validId,allIds} from '@/lib/platform/data';
import {onboard,manage,digest as keyHash} from '@/lib/platform/registry';
import {cloud,mediaPath,signedMedia} from '@/lib/platform/cloud';
import {artistLogin,invite} from '@/lib/platform/artist-auth';
import {commit} from '@/lib/platform/commands';
import {studios} from '@/lib/studios';

const cookie='bs_panel';
const ids=studios.map(s=>s.slug);
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
const unauthorized=()=>new Problem(401,'Hesap veya erişim anahtarı geçersiz.');
function keys(){
  if(!enabled()) throw new Problem(503,'Bu ortamda panel kapalı. Yerel önizlemeyi kullanın.');
  const map:Record<string,string>=cloud?.accounts??JSON.parse(process.env.PLATFORM_KEYS!);
  const values=['owner',...ids].map(k=>map[k]);
  if(values.some(x=>typeof x!=='string'||x.length<32)||new Set(values).size!==values.length) throw unauthorized();
  return map;
}
const digest=(v:string)=>createHash('sha256').update(v).digest();
function signer(){
  return digest(JSON.stringify(['platform',cloud?.session??process.env.JWT_SECRET,keys()]));
}
async function account(req:NextRequest){
  const token=req.cookies.get(cookie)?.value;
  if(!token) throw unauthorized();
  try{
    const {payload}=await jwtVerify(token,signer(),{algorithms:['HS256'],issuer:'brutal-panel',audience:'platform'});
    const id=payload.sub;
    if(id==='owner'||(id&&ids.includes(id))) return id;
    if(id && validId(id) && typeof payload.rev==='string' && (await readStore(id)).access?.revision===payload.rev) return id;
  }catch{}
  throw unauthorized();
}
function allowed(id:string,target:string){return validId(target)&&(id==='owner'||id===target)}
function fail(error:unknown){
  if(error instanceof Problem) return reply({error:error.message},error.status);
  return reply({error:'İşlem tamamlanamadı. Bağlantıyı kontrol edin.'},500);
}
export async function GET(req:NextRequest){
  try{
    if(!enabled()) return reply({offline:true});
    const media=req.nextUrl.searchParams.get('media');
    if(cloud && media){
      const slug=req.nextUrl.searchParams.get('studio')??'';
      if(!validId(slug)||!/^[-a-f0-9]{36}\.webp$/.test(media))return reply(null,404);
      const {studio,published}=await readStore(slug);
      const path=mediaPath(slug,media);
      const piece=studio.works.find(w=>w.image===path);
      if(!piece && studio.logo!==path)return reply(null,404);
      if((studio.custom&&!published)||piece?.hidden){
        if(!allowed(await account(req),slug))return reply(null,403);
      }
      return new NextResponse(null,{status:302,headers:{Location:await signedMedia(slug,media),'Cache-Control':'private, no-store'}});
    }
    if(!req.cookies.get(cookie)?.value)return reply({cloud:!!cloud},401);
    const id=await account(req);
    const target=req.nextUrl.searchParams.get('studio');
    if(target && !allowed(id,target)) throw new Problem(403,'Mağaza yetkiniz yok.');
    const list=target?[target]:id==='owner'?await allIds():[id];
    const stores=await Promise.all(list.map(async slug=>{
      const {version,studio,requests,published,access,customer}=await readStore(slug);
      return {version,studio,requests,published,linked:!!access?.user,customer:id==='owner'?customer:undefined};
    }));
    return reply({account:id,stores,cloud:!!cloud});
  }catch(e){return fail(e)}
}
const attempts=new Map<string,{count:number;until:number}>();
function limit(key:string,max:number){
  const now=Date.now();
  if(attempts.size>2000) for(const [k,v] of attempts) if(v.until<now) attempts.delete(k);
  let rec=attempts.get(key);
  if(!rec||rec.until<now){rec={count:0,until:now+60000};attempts.set(key,rec)}
  if(++rec.count>max) throw new Problem(429,'Bir dakika sonra yeniden deneyin.');
}
async function input(req:NextRequest){
  if(!req.headers.get('content-type')?.startsWith('application/json') || !req.body)
    throw new Problem(400,'JSON gerekli.');
  const reader=req.body.getReader();
  const chunks:Uint8Array[]=[];
  let length=0;
  for(;;){
    const {value,done}=await reader.read();
    if(done) break;
    length+=value.byteLength;
    if(length>230000){await reader.cancel();throw new Problem(413,'Dosya çok büyük.')}
    chunks.push(value);
  }
  try{
    const body=JSON.parse(Buffer.concat(chunks).toString());
    if(body && typeof body==='object' && !Array.isArray(body)) return body as Record<string,unknown>;
  }catch{}
  throw new Problem(400,'Geçersiz istek.');
}
export async function POST(req:NextRequest){
  try{
    const origin=req.headers.get('origin');
    const secure=!!process.env.VERCEL||req.nextUrl.protocol==='https:';
    if(origin!==(secure?'https://':'http://')+req.headers.get('host')) throw new Problem(403,'Kaynak geçersiz.');
    const b=await input(req);
    const ip=process.env.VERCEL?req.headers.get('x-vercel-forwarded-for')||'unknown':'local';
    if(b.action==='logout'){
      const response=reply({ok:true});
      response.cookies.set(cookie,'',{path:'/api/platform',maxAge:0,httpOnly:true,sameSite:'strict',secure});
      return response;
    }
    const map=keys();
    if(b.action==='login'||b.action==='password'||b.action==='activate'){
      limit('login:'+ip,30);
      const id=String(b.account);

      let rev:string|undefined;
      if(b.action!=='login'){
        if(!cloud||!validId(id))throw unauthorized();
        const row=await readStore(id).catch(()=>null);
        if(!row)throw unauthorized();
        rev=await artistLogin(row,b);
      }else if(typeof b.key!=='string')throw unauthorized();
      else if(['owner',...ids].includes(id)){
        if(!timingSafeEqual(digest(b.key),digest(map[id]))) throw unauthorized();
      }else{
        if(!validId(id)) throw unauthorized();
        const access=await readStore(id).then(row=>row.access).catch(()=>undefined);
        if(!access?.hash || !timingSafeEqual(Buffer.from(keyHash(b.key)),Buffer.from(access.hash))) throw unauthorized();
        rev=access.revision;
      }
      const jwt=await new SignJWT({rev}).setProtectedHeader({alg:'HS256'}).setSubject(id)
        .setIssuer('brutal-panel').setAudience('platform').setIssuedAt().setExpirationTime('4h').sign(signer());
      const response=reply({ok:true});
      response.cookies.set(cookie,jwt,{path:'/api/platform',maxAge:14400,httpOnly:true,sameSite:'strict',secure});
      return response;
    }
    const studio=String(b.studio);
    if(b.action==='inquire') limit('inquiry:'+ip,12);
    else{
      const user=await account(req);
      if(['customer','collect','reverse'].includes(String(b.action))){
        if(user!=='owner')throw new Problem(403,'Merkez hesabı gerekli.');
        return reply(await updateCustomer(await readStore(studio),b));
      }
      if(['create','publish','rotate','invite'].includes(String(b.action))){
        if(user!=='owner') throw new Problem(403,'Merkez hesabı gerekli.');
        if(b.action==='invite')return reply(await invite(await readStore(studio),b));
        if(b.action==='create') return reply(await onboard(b),201);
        return reply(await manage(await readStore(studio),b));
      }
      if(!allowed(user,studio)) throw new Problem(403,'Mağaza yetkiniz yok.');
    }
    const store=await readStore(studio);
    await commit(store,b);
    return reply({ok:true,version:store.version+1});
  }catch(e){return fail(e)}
}
