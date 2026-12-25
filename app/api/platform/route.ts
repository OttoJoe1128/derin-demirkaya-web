import {NextRequest,NextResponse} from 'next/server';
import {createHash,timingSafeEqual} from 'node:crypto';
import {SignJWT,jwtVerify} from 'jose';
import {enabled,Problem,readStore,saveStore} from '@/lib/platform/data';
import {apply} from '@/lib/platform/commands';
import {studios} from '@/lib/studios';

const cookie='bs_panel';
const ids=studios.map(s=>s.slug);
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
const unauthorized=()=>new Problem(401,'Hesap veya erişim anahtarı geçersiz.');
function keys(){
  if(!enabled()) throw new Problem(503,'Bu ortamda panel kapalı. Yerel önizlemeyi kullanın.');
  const map:Record<string,string>=JSON.parse(process.env.PLATFORM_KEYS!);
  const values=['owner',...ids].map(k=>map[k]);
  if(values.some(x=>typeof x!=='string'||x.length<32)||new Set(values).size!==values.length) throw unauthorized();
  return map;
}
const digest=(v:string)=>createHash('sha256').update(v).digest();
function signer(){
  return digest(JSON.stringify(['platform',process.env.JWT_SECRET,keys()]));
}
async function account(req:NextRequest){
  const token=req.cookies.get(cookie)?.value;
  if(!token) throw unauthorized();
  try{
    const {payload}=await jwtVerify(token,signer(),{algorithms:['HS256'],issuer:'brutal-panel',audience:'platform'});
    if(payload.sub==='owner'||ids.includes(payload.sub??'')) return payload.sub!;
  }catch{}
  throw unauthorized();
}
function scope(id:string){return id==='owner'?ids:[id]}
function fail(error:unknown){
  if(error instanceof Problem) return reply({error:error.message},error.status);
  return reply({error:'İşlem tamamlanamadı. Bağlantıyı kontrol edin.'},500);
}
export async function GET(req:NextRequest){
  try{
    if(!enabled()) return reply({offline:true});
    const id=await account(req);
    const target=req.nextUrl.searchParams.get('studio');
    if(target && !scope(id).includes(target)) throw new Problem(403,'Mağaza yetkiniz yok.');
    return reply({account:id,stores:await Promise.all((target?[target]:scope(id)).map(readStore))});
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
    if(b.action==='login'){
      limit('login:'+ip,30);
      const id=String(b.account);
      if(!['owner',...ids].includes(id)||typeof b.key!=='string'||!timingSafeEqual(digest(b.key),digest(map[id]))) throw unauthorized();
      const jwt=await new SignJWT({}).setProtectedHeader({alg:'HS256'}).setSubject(id)
        .setIssuer('brutal-panel').setAudience('platform').setIssuedAt().setExpirationTime('4h').sign(signer());
      const response=reply({ok:true});
      response.cookies.set(cookie,jwt,{path:'/api/platform',maxAge:14400,httpOnly:true,sameSite:'strict',secure});
      return response;
    }
    const studio=String(b.studio);
    if(b.action==='inquire') limit('inquiry:'+ip,12);
    else if(!scope(await account(req)).includes(studio)) throw new Problem(403,'Mağaza yetkiniz yok.');
    const store=await readStore(studio);
    apply(store,b);
    await saveStore(store);
    return reply({ok:true,version:store.version+1});
  }catch(e){return fail(e)}
}
