import {nextDue,plans,states,today,type Customer} from './billing';
import {Problem,saveStore,type RecordStore} from './data';

function invalid():never{throw new Problem(400,'Müşteri bilgilerini, tutarı ve tarihi kontrol edin.')}
function field(value:unknown,max:number){
  if(typeof value!=='string'||value.length>max)invalid();
  return value.trim();
}
function customer(input:unknown,prev?:Customer):Customer{
  if(!input||typeof input!=='object')invalid();
  const d=input as Customer;
  const name=field(d.name,80),email=field(d.email,200),due=field(d.due,10);
  if(!name||!/^\S+@\S+\.\S+$/.test(email)||!plans.includes(d.plan)
    ||typeof d.state!=='string'||!Object.hasOwn(states,d.state)
    ||!['month','year'].includes(d.cycle)||!Number.isSafeInteger(d.amount)
    ||d.amount<0||d.amount>999999999||(d.state==='active'&&!d.amount)
    ||!/^20\d\d-\d\d-\d\d$/.test(due)||!Number.isFinite(Date.parse(due))
    ||new Date(due).toISOString().slice(0,10)!==due)invalid();
  return {name,email,phone:field(d.phone,32),note:field(d.note,1000),plan:d.plan,
    state:d.state,cycle:d.cycle,amount:d.amount,due,
    anchor:prev?.due===due?prev.anchor:Number(due.slice(-2)),payments:prev?.payments??[]};
}
export async function updateCustomer(row:RecordStore,b:Record<string,unknown>){
  if(!row.studio.custom)throw new Problem(400,'Demo mağazaya abonelik eklenemez.');
  if(b.version!==row.version)throw new Problem(409,'Kayıt değişti. Yenileyip tekrar deneyin.');
  const c=row.customer;
  if(b.action==='customer')row.customer=customer(b.data,c);
  else if(!c)invalid();
  else if(b.action==='collect'){
    if(c.state!=='active'||c.payments.length>=500)invalid();
    const next=nextDue(c);
    if(!next.startsWith('20'))invalid();
    c.payments.unshift({date:today(),due:c.due,next,amount:c.amount,plan:c.plan});
    c.due=next;
  }else if(b.action==='reverse'){
    const last=c.payments[0];
    if(!last||last.reversed||last.next!==c.due)throw new Problem(409,'Yalnız son ve vadesi değişmemiş kayıt geri alınabilir.');
    last.reversed=today();
    c.due=last.due;
  }else invalid();
  await saveStore(row);
  return {ok:true};
}
