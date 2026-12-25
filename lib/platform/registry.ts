import {createHash,randomBytes,randomUUID} from 'node:crypto';
import {studios,type Studio} from '../studios';
import {Problem,saveStore,validId} from './data';
import type {RecordStore} from './data';

export const digest=(key:string)=>createHash('sha256').update(key).digest('hex');
const themes=['noir','terra','flux'] as const;
function required(value:unknown,max:number){
  if(typeof value!=='string'||!value.trim()||value.length>max) throw new Problem(400,'Ad ve sanat dalı gerekli.');
  return value.trim();
}
function issue(row:RecordStore){
  const key=randomBytes(32).toString('base64url');
  row.access={hash:digest(key),revision:randomUUID()};
  return key;
}
export async function onboard(b:Record<string,unknown>){
  const slug=b.studio;
  if(typeof slug!=='string'||!validId(slug)||studios.some(s=>s.slug===slug))
    throw new Problem(400,'Geçerli ve benzersiz bir mağaza adresi seçin.');
  const layout=themes.find(t=>t===b.layout);
  if(!layout) throw new Problem(400,'Görünüm seçin.');
  const discipline=required(b.discipline,60);
  const studio:Studio={
    slug,name:required(b.name,32),layout,custom:true,assets:'',works:[],
    discipline:[discipline,discipline],bio:['',''],issue:'Studio Journal',headline:['',''],story:['','']
  };
  const row:RecordStore={version:0,studio,requests:[],published:false};
  const key=issue(row);
  await saveStore(row);
  return {key};
}
export async function manage(row:RecordStore,b:Record<string,unknown>){
  if(!row.studio.custom||!row.access) throw new Problem(400,'Bu işlem yalnız yeni mağazalar için geçerli.');
  if(b.version!==row.version) throw new Problem(409,'Önce mağazayı yenileyin.');
  if(b.action==='rotate'){
    const key=issue(row);
    await saveStore(row);
    return {key};
  }
  if(typeof b.published!=='boolean') throw new Problem(400,'Geçersiz yayın durumu.');
  if(b.published&&!row.studio.works.some(w=>!w.hidden)) throw new Problem(400,'Önce görünür bir eser ekleyin.');
  row.published=b.published;
  await saveStore(row);
  return {ok:true};
}
