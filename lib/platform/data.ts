import 'server-only';
import {randomUUID} from 'node:crypto';
import {readFileSync,writeFileSync,renameSync,openSync,closeSync,unlinkSync} from 'node:fs';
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
  return Boolean((local||url) && process.env.PLATFORM_KEYS && process.env.JWT_SECRET);
}
function seed(id:string):Store{
  const base=studios.find(s=>s.slug===id);
  if(!base) throw new Problem(404,'Mağaza bulunamadı.');
  return {version:0,studio:structuredClone(base),requests:[]};
}
export async function readStore(id:string):Promise<Store>{
  const initial=seed(id);
  if(!enabled()) return initial;
  if(local){
    try{return JSON.parse(readFileSync(local+'/'+id+'.json','utf8'))}
    catch(error){if((error as NodeJS.ErrnoException).code==='ENOENT') return initial;throw error}
  }
  const [row]=await sql()`select document from studio_platform.stores where id=${id}`;
  return row?.document??initial;
}
export async function publicStudio(id:string){
  const {studio}=await readStore(id);
  return {...studio,works:studio.works.filter(w=>!w.hidden),inquiries:enabled()};
}

// Optimistic compare-and-swap covers both the request and its stock movement.
export async function saveStore(row:Store){
  const id=row.studio.slug;
  seed(id);
  const old=row.version;
  const json=JSON.stringify({...row,version:old+1});
  const conflict=new Problem(409,'Mağaza güncellendi. Yenileyip tekrar deneyin.');
  if(!enabled()) throw new Problem(503,'Panel kapalı.');
  if(local){
    const file=local+'/'+id+'.json';
    const lock=file+'.lock';
    let fd:number;
    try{fd=openSync(lock,'wx',0o600)}catch(e){
      if((e as NodeJS.ErrnoException).code==='EEXIST') throw conflict;
      throw e;
    }
    try{
      if((await readStore(id)).version!==old) throw conflict;
      const tmp=file+'.'+randomUUID();
      writeFileSync(tmp,json,{mode:0o600,flag:'wx'});
      renameSync(tmp,file);
    }finally{closeSync(fd);unlinkSync(lock)}
  }else{
    const result=old===0
      ? await sql()`insert into studio_platform.stores(id,document) values(${id},${json}::jsonb) on conflict do nothing returning id`
      : await sql()`update studio_platform.stores set document=${json}::jsonb where id=${id} and (document->>'version')::bigint=${old} returning id`;
    if(!result.length) throw conflict;
  }
}
