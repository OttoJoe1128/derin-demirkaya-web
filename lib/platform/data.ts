import 'server-only';
import {cloud,rpc} from './cloud';
import {randomUUID} from 'node:crypto';
import {readdirSync,readFileSync,writeFileSync,renameSync,openSync,closeSync,unlinkSync} from 'node:fs';
import postgres from 'postgres';
import {studios} from '@/lib/studios';
import type {Store} from './types';

export class Problem extends Error {
  constructor(public status:number,message:string){super(message)}
}
const local=process.env.VERCEL?undefined:process.env.PLATFORM_LOCAL_DIR;
const url=process.env.PLATFORM_DATABASE_URL;
let db:ReturnType<typeof postgres>|undefined;
function sql(){
  if(!url) throw new Problem(503,'Panel bağlantısı yapılandırılmadı.');
  return db??=postgres(url,{max:2,prepare:false,connect_timeout:6,idle_timeout:10,ssl:'verify-full'});
}
export function enabled(){
  return Boolean(cloud || (local||url) && process.env.PLATFORM_KEYS && process.env.JWT_SECRET);
}
export function validId(id:string){
  return id.length>=3 && id.length<=48 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)
    && !['owner','admin','api','accounts','new','custom','studio','login','constructor','prototype'].includes(id);
}
export type RecordStore=Store & {access?:{hash:string;revision:string;user?:string;invite?:{user:string;hash:string;expires:number}}};
export async function allIds(){
  const ids=studios.map(s=>s.slug);
  if(!enabled()) return ids;
  const extra=cloud?await rpc<string[]>('list'):local?readdirSync(local).filter(name=>name.endsWith('.json')).map(name=>name.slice(0,-5)):
    (await sql()`select id from studio_platform.stores order by id`).map(r=>String(r.id));
  return [...new Set([...ids,...extra.filter(validId)])];
}
async function stored(id:string):Promise<RecordStore|undefined>{
  if(!validId(id)||!enabled()) return;
  if(cloud) return (await rpc<RecordStore|null>('read',{store_id:id}))??undefined;
  if(local){
    try{return JSON.parse(readFileSync(local+'/'+id+'.json','utf8'))}
    catch(error){if((error as NodeJS.ErrnoException).code==='ENOENT') return;throw error}
  }
  const [row]=await sql()`select document from studio_platform.stores where id=${id}`;
  return row?.document;
}
export async function readStore(id:string):Promise<RecordStore>{
  const row=await stored(id);
  if(row) return row;
  const base=studios.find(s=>s.slug===id);
  if(!base) throw new Problem(404,'Mağaza bulunamadı.');
  return {version:0,studio:structuredClone(base),requests:[]};
}
export async function publicStudio(id:string){
  const {studio,published}=await readStore(id);
  if(studio.custom && !published) throw new Problem(404,'Mağaza yayında değil.');
  return {...studio,works:studio.works.filter(w=>!w.hidden),inquiries:enabled()};
}

// Optimistic compare-and-swap covers both the request and its stock movement.
export async function saveStore(row:RecordStore){
  const id=row.studio.slug;
  if(!validId(id)) throw new Problem(400,'Geçersiz adres.');
  const old=row.version;
  const json=JSON.stringify({...row,version:old+1});
  const conflict=new Problem(409,row.studio.custom && old===0?'Bu mağaza adresi kullanımda.':'Mağaza güncellendi. Yenileyip tekrar deneyin.');
  if(!enabled()) throw new Problem(503,'Panel kapalı.');
  if(cloud){
    if(!await rpc<boolean>('save',{store_id:id,prior:old,doc:{...row,version:old+1}})) throw conflict;
    return;
  }
  if(local){
    const file=local+'/'+id+'.json';
    const lock=file+'.lock';
    let fd:number;
    try{fd=openSync(lock,'wx',0o600)}catch(e){
      if((e as NodeJS.ErrnoException).code==='EEXIST') throw conflict;
      throw e;
    }
    try{
      if(((await stored(id))?.version??0)!==old) throw conflict;
      const tmp=file+'.'+randomUUID();
      writeFileSync(tmp,json,{mode:0o600,flag:'wx'});
      renameSync(tmp,file);
    }finally{closeSync(fd);unlinkSync(lock)}
  }else{
    // The document is already serialized. Bind text so postgres.js does not encode it twice.
    const result=old===0
      ? await sql()`insert into studio_platform.stores(id,document) values(${id},${json}::text::jsonb) on conflict do nothing returning id`
      : await sql()`update studio_platform.stores set document=${json}::text::jsonb where id=${id} and (document->>'version')::bigint=${old} returning id`;
    if(!result.length) throw conflict;
  }
}
