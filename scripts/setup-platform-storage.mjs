import {readFileSync} from 'node:fs';
import {createClient} from '@supabase/supabase-js';

const secret=readFileSync('.studio-data/supabase-secret.txt','utf8').trim();
if(!/^sb_secret_[\w-]+$/.test(secret)) throw Error('Yeni projenin sunucu anahtarı gerekli.');
const client=createClient('https://pzdoktkbqhthowmlfwsf.supabase.co',secret,{
  auth:{autoRefreshToken:false,persistSession:false,detectSessionInUrl:false}
});
const check=await client.rpc('studio_list');
if(check.error||!Array.isArray(check.data)) throw Error('Yeni projenin mağaza bağlantısı doğrulanamadı.');
const name='studio-media';
const {data,error}=await client.storage.listBuckets();
if(error) throw Error('Depolama erişimi yok.');
if(!data.some(b=>b.id===name)){
  const created=await client.storage.createBucket(name,{public:false,fileSizeLimit:160000,allowedMimeTypes:['image/webp']});
  if(created.error)throw Error('Özel alan oluşturulamadı.');
}
const bucket=(await client.storage.getBucket(name)).data;
if(!bucket||bucket.public||bucket.file_size_limit!==160000||bucket.allowed_mime_types?.join()!=='image/webp')
  throw Error('Depolama kısıtları beklenenden farklı.');
console.log('PASS studio_list, private studio-media, WebP, 160000 bytes');
