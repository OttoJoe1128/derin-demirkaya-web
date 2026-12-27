export const states={trial:'Deneme',active:'Aktif',paused:'Donduruldu',cancelled:'İptal'};
export const plans=['Portfolyo','Stüdyo','Özel'] as const;
export type Payment={date:string;due:string;next:string;amount:number;plan:string;reversed?:string};
export type Customer={
  name:string;email:string;phone:string;note:string;
  plan:typeof plans[number];state:keyof typeof states;cycle:'month'|'year';
  amount:number;due:string;anchor:number;payments:Payment[];
};
export const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date());
export const formatDate=(iso:string)=>iso.split('-').reverse().join('.');
export const money=(amount:number)=>new Intl.NumberFormat('tr-TR',{style:'currency',currency:'TRY',minimumFractionDigits:amount%100?2:0}).format(amount/100);
export function nextDue(c:Customer){
  const [y,m]=c.due.split('-').map(Number);
  const month=m-1+(c.cycle==='year'?12:1);
  const day=Math.min(c.anchor,new Date(Date.UTC(y,month+1,0)).getUTCDate());
  return new Date(Date.UTC(y,month,day)).toISOString().slice(0,10);
}
export function timing(c:Customer,day:string){
  if(c.state!=='active'&&c.state!=='trial')return '';
  const delta=(Date.parse(c.due)-Date.parse(day))/86400000;
  return delta<0?'late':delta<=7?'soon':'';
}
