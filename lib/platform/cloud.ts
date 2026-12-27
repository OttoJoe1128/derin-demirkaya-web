import 'server-only';
import {createClient} from '@supabase/supabase-js';
import {randomUUID} from 'node:crypto';

const config=process.env.PLATFORM_CLOUD;
const key=process.env.PLATFORM_SUPABASE_SECRET;
export const cloud=config && key?.startsWith('sb_secret_') && process.env.VERCEL_ENV==='preview'
  && (!process.env.VERCEL || process.env.VERCEL_GIT_COMMIT_REF==='feature/artist-platform')
  ? JSON.parse(config) as {session:string;accounts:Record<string,string>} : null;

export function service(){
  if(!cloud || !key) throw Error('Cloud disabled');
  return createClient('https://pzdoktkbqhthowmlfwsf.supabase.co',key,{
    auth:{autoRefreshToken:false,persistSession:false,detectSessionInUrl:false}
  });
}

export async function rpc<T>(name:string,args:Record<string,unknown>={}):Promise<T>{
  const {data,error}=await service().rpc('studio_'+name,args);
  if(error) throw Error('Store connection failed');
  return data as T;
}

const bucket='studio-media';
const storage=()=>service().storage.from(bucket);
export function mediaPath(id:string,file:string){
  return '/api/platform?studio='+id+'&media='+file;
}
export async function upload(id:string,url:string){
  const file=randomUUID()+'.webp';
  const data=Buffer.from(url.split(',')[1],'base64');
  if(data.toString('ascii',0,4)!=='RIFF'||data.toString('ascii',8,12)!=='WEBP')throw Error('WebP required');
  const {error}=await storage().upload(id+'/'+file,data,{contentType:'image/webp',upsert:false});
  if(error)throw Error('Upload failed');
  return mediaPath(id,file);
}
export async function remove(id:string,url:string){
  if(url.startsWith(mediaPath(id,''))) await storage().remove([id+'/'+url.slice(mediaPath(id,'').length)]);
}
export async function signedMedia(id:string,file:string){
  const {data,error}=await storage().createSignedUrl(id+'/'+file,90);
  if(error||!data)throw Error('Media missing');
  return data.signedUrl;
}
