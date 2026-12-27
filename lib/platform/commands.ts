import {cloud,remove,upload} from './cloud';
import {saveStore,type RecordStore} from './data';
import {randomUUID} from 'node:crypto';
import {Problem} from './data';
import type {Store} from './types';

const bad=()=>new Problem(400,'Eksik veya geçersiz alan.');
function text(value:unknown,max=100){
  if(typeof value!=='string'||!value.trim()||value.length>max) throw bad();
  return value.trim();
}
function pair(value:unknown,max=100):[string,string]{
  if(!Array.isArray(value)||value.length!==2) throw bad();
  return [text(value[0],max),text(value[1],max)];
}
function amount(value:unknown,max:number){
  if(typeof value!=='number'||!Number.isSafeInteger(value)||value<0||value>max) throw bad();
  return value;
}
function image(value:unknown,original?:string){
  if(original && value===original) return original;
  if(!value) return undefined;
  const url=text(value,200000);
  if(!/^data:image\/webp;base64,UklGR[A-Za-z0-9+/]+=*$/.test(url)) throw bad();
  return url;
}
export function apply(store:Store,body:Record<string,unknown>){
  const s=store.studio;
  const d=body.data as Record<string,unknown>;
  if(body.action==='inquire'){
    if(s.custom && !store.published) throw new Problem(404,'Mağaza yayında değil.');
    const work=s.works.find(w=>w.slug===body.work);
    if(!work || work.hidden || !(work.stock??1)) throw new Problem(409,'Eser şu an mevcut değil.');
    const email=text(body.email,200).toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw bad();
    const message=text(body.message,800);
    if(store.requests.some(r=>r.email===email && r.work===work.slug && ['new','reserved'].includes(r.status)))
      throw new Problem(409,'Açık talep mevcut.');
    if(store.requests.length>=500) throw new Problem(429,'Talep kapasitesi doldu.');
    store.requests.unshift({id:randomUUID(),date:new Date().toISOString(),work:work.slug,email,message,status:'new'});
    return;
  }
  if(body.version!==store.version) throw new Problem(409,'Yeni değişiklikler var. Önce yenileyin.');
  if(body.action==='request'){
    const r=store.requests.find(r=>r.id===body.id);
    const work=s.works.find(w=>w.slug===r?.work);
    if(!r||!work) throw new Problem(404,'Talep bulunamadı.');
    const stock=work.stock??1;
    if(body.status==='reserved' && r.status==='new'){
      if(!stock) throw new Problem(409,'Stok kalmadı.');
      work.stock=stock-1;
    }else if(body.status==='closed' && (r.status==='new'||r.status==='reserved')){
      if(r.status==='reserved') work.stock=stock+1;
    }else if(body.status!=='sold'||r.status!=='reserved') throw bad();
    r.status=body.status;
    return;
  }
  if(!d||typeof d!=='object') throw bad();
  if(body.action==='profile'){
    s.name=text(d.name,32);s.discipline=pair(d.discipline,60);s.bio=pair(d.bio,1200);s.logo=image(d.logo,s.logo);
  }else if(body.action==='journal'){
    s.issue=text(d.issue,38);s.headline=pair(d.headline,100);s.story=pair(d.story,2500);
  }else if(body.action==='work'){
    const existing=s.works.find(w=>w.slug===d.slug);
    if(!existing && d.slug!=='') throw new Problem(404,'Eser bulunamadı.');
    const work={slug:existing?.slug??randomUUID(),hidden:d.hidden===true && (s.custom===true || !existing || s.works.indexOf(existing)>=3),title:text(d.title,60),material:pair(d.material),
      price:amount(d.price,999999999),stock:amount(d.stock,99999),note:pair(d.note,800),
      size:text(d.size,60),image:image(d.image,existing?.image)};
    if(!work.image && (s.custom===true || !existing || s.works.indexOf(existing)>=3)) throw bad();
    if(s.custom && store.published && work.hidden && !s.works.some(w=>w!==existing&&!w.hidden))
      throw new Problem(409,'Son görünür eseri gizlemek için önce mağazayı yayından kaldırın.');
    if(existing) Object.assign(existing,work);
    else{
      if(s.works.length>=20) throw new Problem(400,'Bu sürümde en fazla 20 eser eklenebilir.');
      s.works.push(work);
    }
  }else throw bad();
}


// Authorize and validate before any upload. A stale write only removes its own new file.
export async function commit(store:RecordStore,body:Record<string,unknown>){
  const studio=store.studio;
  const collect=()=>[studio.logo,...studio.works.map(w=>w.image)].filter((v):v is string=>!!v);
  const old=collect();
  apply(store,body);
  if(!cloud) return saveStore(store);
  const added:string[]=[];
  async function persist(value:string|undefined){
    if(!value?.startsWith('data:'))return value;
    const url=await upload(studio.slug,value);
    added.push(url);
    return url;
  }
  try{
    studio.logo=await persist(studio.logo);
    for(const work of studio.works) work.image=await persist(work.image);
  }catch(error){
    await Promise.allSettled(added.map(url=>remove(studio.slug,url)));
    throw error;
  }
  try{await saveStore(store)}catch(error){
    if(error instanceof Problem && error.status===409)
      await Promise.allSettled(added.map(url=>remove(studio.slug,url)));
    throw error;
  }
  const current=collect();
  await Promise.allSettled(old.filter(url=>!current.includes(url)).map(url=>remove(studio.slug,url)));
}
