import 'server-only';
import {randomUUID} from 'node:crypto';
import {cloud,service} from './cloud';
import {Problem,saveStore,type RecordStore} from './data';
import {digest} from './registry';

function email(value:unknown){
  if(typeof value!=='string'||value.length>254||!/^\S+@\S+\.\S+$/.test(value)) throw new Problem(400,'E-posta adresini kontrol edin.');
  return value.toLowerCase();
}
const invalid=()=>new Problem(401,'Giriş bilgileri veya davet geçersiz.');
export async function invite(row:RecordStore,b:Record<string,unknown>){
  if(!cloud||!row.studio.custom||!row.access)throw new Problem(400,'Davet bu mağazada kullanılamıyor.');
  if(row.version!==b.version)throw new Problem(409,'Önce mağazayı yenileyin.');
  const {data,error}=await service().auth.admin.generateLink({type:'invite',email:email(b.email)});
  if(error||!data.properties?.hashed_token||!data.user)throw new Problem(409,'Davet oluşturulamadı. Adres kayıtlı olabilir.');
  const token=data.properties.hashed_token;
  row.access.invite={user:data.user.id,hash:digest(token),expires:Date.now()+3600000};
  await saveStore(row);
  return {token};
}
export async function artistLogin(row:RecordStore,b:Record<string,unknown>){
  const access=row.access;
  const password=b.password;
  if(!cloud||!access||typeof password!=='string'||password.length<12||Buffer.byteLength(password)>72)throw invalid();
  if(b.action==='activate'){
    const pending=access.invite;
    if(!pending||pending.expires<=Date.now()||typeof b.token!=='string'||pending.hash!==digest(b.token))throw invalid();
    const {data,error}=await service().auth.verifyOtp({type:'invite',token_hash:b.token});
    if(error||data.user?.id!==pending.user)throw invalid();
    const changed=await service().auth.admin.updateUserById(pending.user,{password});
    if(changed.error)throw new Problem(400,'Parola oluşturulamadı. Merkezden yeni erişim isteyin.');
    row.access={hash:'',revision:randomUUID(),user:pending.user};
    await saveStore(row);
  }else{
    if(!access.user)throw invalid();
    const {data,error}=await service().auth.signInWithPassword({email:email(b.email),password});
    if(error||data.user?.id!==access.user)throw invalid();
  }
  return row.access!.revision;
}
