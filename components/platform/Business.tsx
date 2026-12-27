import {useState,type FormEvent} from 'react';
import {ArrowLeft,ArrowRight,CalendarDays,Check,ChevronRight,Search,Users,Wallet,Layers} from 'lucide-react';
import {formatDate,money,nextDue,plans,states,timing,today} from '@/lib/platform/billing';
import type {Store} from '@/lib/platform/types';
import {submit} from './api';
import './business.css';

export type View='stores'|'clients'|'billing';
export const titles={stores:'Mağazalar',clients:'Müşteriler',billing:'Abonelikler'};

export function Summary({stores,open}:{stores:Store[];open:(view:View)=>void}){
  const day=today();
  const clients=stores.flatMap(r=>r.customer?[r.customer]:[]);
  const active=clients.filter(c=>c.state==='active');
  const monthly=active.reduce((sum,c)=>sum+c.amount/(c.cycle==='year'?12:1),0);
  const total=clients.flatMap(c=>c.payments).filter(p=>!p.reversed&&p.date.startsWith(day.slice(0,7))).reduce((n,p)=>n+p.amount,0);
  const late=clients.filter(c=>timing(c,day)==='late').length;
  const soon=clients.filter(c=>timing(c,day)==='soon').length;
  return <div className="biz-summary">
    <button onClick={()=>open('clients')}><Users/>Müşteriler<strong>{clients.length}</strong><span>{active.length} aktif abonelik</span></button>
    <button onClick={()=>open('billing')}><Layers/>Aylık karşılık<strong>{money(Math.round(monthly))}</strong><span>Aktif planlar · yıllık ücret / 12</span></button>
    <button onClick={()=>open('billing')}><Wallet/>Bu ay tahsil edilen<strong>{money(total)}</strong><span>Manuel kayıtlar · {day.slice(5,7)} / {day.slice(0,4)}</span></button>
    <button onClick={()=>open('billing')}><CalendarDays/>Vade takibi<strong>{late+soon}</strong><span>{late} geciken · {soon} önümüzdeki 7 gün</span></button>
  </div>;
}
type Props={stores:Store[];view:View;refresh:()=>Promise<void>;visit:(slug:string)=>void;create:()=>void;initial:string};
const period={month:'Aylık',year:'Yıllık'};
const timingLabel={late:'Gecikti',soon:'7 gün içinde'};
export function Business({stores,view,refresh,visit,create,initial}:Props){
  const [selected,setSelected]=useState(initial);
  const [q,setQ]=useState('');
  const [filter,setFilter]=useState('all');
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState('');
  const [editing,setEditing]=useState(false);
  const day=today();
  const billing=view==='billing';
  const rows=stores.filter(r=>r.studio.custom);
  const result=rows.filter(({studio,customer:c})=>{
    const matches=[studio.slug,studio.name,c?.name,c?.email,c?.phone,c?.plan].join(' ').toLocaleLowerCase('tr').includes(q.trim().toLocaleLowerCase('tr'));
    return matches&&(filter==='all'||(c?filter===c.state||filter===timing(c,day):filter==='empty'));
  }).sort((a,b)=>billing?(a.customer?.due??'z').localeCompare(b.customer?.due??'z'):a.studio.name.localeCompare(b.studio.name,'tr'));
  const row=rows.find(r=>r.studio.slug===selected);
  if(!row)return <section className="biz-list">
    <div className="biz-tools"><label><Search size={18}/><input aria-label="Müşteri ara" type="search" placeholder="Ad, e-posta, mağaza veya plan" value={q} onChange={e=>setQ(e.target.value)}/></label>
      <select aria-label="Abonelik filtresi" value={filter} onChange={e=>setFilter(e.target.value)}>
        <option value="all">Tüm durumlar</option><option value="empty">Kartı eksik</option>
        {Object.entries({...timingLabel,...states}).map(([value,label])=><option key={value} value={value}>{label}</option>)}
      </select><small>{result.length} kayıt</small>
    </div>
    {!rows.length?<div className="biz-zero"><Users size={34}/><h2>İlk müşterini ekle</h2><p>Yeni bir mağaza açıp müşteri kartını doldur. Üç demo mağazası bu listeye ve gelire dahil edilmez.</p><button className="bs-primary" onClick={create}>Yeni mağaza aç <ArrowRight size={16}/></button></div>
    :!result.length?<p className="bs-empty">Bu arama ve filtreyle eşleşen kayıt yok.</p>:<>
    <div className="biz-grid biz-label"><span>Müşteri / Mağaza</span><span>{billing?'Dönem ücreti':'İletişim'}</span><span>Plan</span><span>Durum</span><span>Vade</span></div>
    {result.map(({studio,customer:c})=>{
      const flag=c&&timing(c,day);
      return <button className="biz-grid" key={studio.slug} onClick={()=>{setSelected(studio.slug);setNotice('');setEditing(false)}}>
        <span className="biz-person"><b>{(c?.name||studio.name).slice(0,1)}</b><span>{c?.name||studio.name}<small>{studio.slug}</small></span></span>
        <span>{c?(billing?money(c.amount):c.email):'Kart oluştur'}</span>
        <span>{c?.plan||'—'}<small>{c&&period[c.cycle]}</small></span>
        <span className={'biz-pill '+(c?.state||'')}>{c?states[c.state]:'Kartı eksik'}</span>
        <span className={flag||''}>{c?formatDate(c.due):'—'}<small>{flag&&timingLabel[flag]}</small></span>
        <ChevronRight size={16}/>
      </button>;
    })}</>}
    <p className="biz-hint">Tutarlar TL cinsindendir. Durum ve vade değişiklikleri mağazayı yayından kaldırmaz.</p>
  </section>;
  const c=row.customer;
  const last=c?.payments[0];
  const flag=c&&timing(c,day);
  async function action(kind:string,data?:object){
    if(busy)return;
    setBusy(true);setNotice('');
    try{
      await submit({action:kind,studio:selected,version:row!.version,data});
      await refresh();setEditing(false);setNotice('Kaydedildi.');
    }catch(e){setNotice(e instanceof Error?e.message:'Kayıt başarısız.')}
    finally{setBusy(false)}
  }
  function save(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    const data=Object.fromEntries(new FormData(e.currentTarget));
    void action('customer',{...data,amount:Math.round(Number(data.amount)*100)});
  }
  return <section className="biz-detail">
    <div className="biz-bar"><button disabled={busy} onClick={()=>setSelected('')}><ArrowLeft size={17}/>{titles[view]}</button>
      <button disabled={busy} onClick={()=>visit(selected)}>Mağazayı yönet <ArrowRight size={17}/></button></div>
    <div className="biz-columns">
    <article>
      <small>{row.studio.name}　/　{row.published?'Yayında':'Taslak'}</small>
      <h2>{c?.name||'Yeni müşteri kartı'}</h2>
      {notice&&<p role="status">{notice}</p>}
      {(!c||editing)?<form onSubmit={save} key={selected}>
        <fieldset disabled={busy}>
        <label>Ad veya şirket<input name="name" required maxLength={80} defaultValue={c?.name||row.studio.name}/></label>
        <div className="bs-pair"><label>E-posta<input name="email" required type="email" maxLength={200} defaultValue={c?.email}/></label>
          <label>Telefon<input name="phone" type="tel" maxLength={32} defaultValue={c?.phone}/></label></div>
        <div className="bs-pair">
          <label>Plan<select name="plan" defaultValue={c?.plan}>{plans.map(p=><option key={p}>{p}</option>)}</select></label>
          <label>Durum<select name="state" defaultValue={c?.state}>{Object.entries(states).map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label>
        </div>
        <div className="bs-pair">
          <label>Dönem<select name="cycle" defaultValue={c?.cycle}><option value="month">Aylık</option><option value="year">Yıllık</option></select></label>
          <label>Dönem ücreti (TL)<input required name="amount" type="number" min="0" max="9999999.99" step="0.01" defaultValue={c?c.amount/100:0}/></label>
        </div>
        <label>Sonraki vade veya deneme bitişi<input required type="date" name="due" min="2000-01-01" max="2099-12-31" defaultValue={c?.due||day}/></label>
        <label>Özel not · yalnız merkez<textarea rows={3} name="note" maxLength={1000} defaultValue={c?.note}/></label>
        <div><button className="bs-primary"><Check size={17}/>Kartı kaydet</button>{c&&<button type="button" onClick={()=>{setEditing(false);setNotice('')}}>Vazgeç</button>}</div>
        </fieldset>
      </form>:<>
        <p>{c.email}</p><p>{c.phone}</p>
        <p className="biz-note">{c.note||'Özel not eklenmedi.'}</p>
        <button className="bs-primary" disabled={busy} onClick={()=>{setEditing(true);setNotice('')}}>Kartı düzenle</button>
      </>}
    </article>
    <aside>
      <h3>Abonelik</h3>
      {c?<><p><span className={'biz-pill '+c.state}>{states[c.state]}</span>　{c.plan} · {period[c.cycle]}</p>
        <strong>{money(c.amount)}</strong>
        <p className={flag||''}>Vade · {formatDate(c.due)} {flag&&timingLabel[flag]}</p>
        {c.state==='active'&&<button disabled={busy||editing} className="bs-primary" onClick={()=>{
          if(confirm(money(c.amount)+' tahsil edildi olarak kaydedilsin mi? Yeni vade '+formatDate(nextDue(c))+'. Karttan para çekilmez.'))void action('collect');
        }}>Tahsilat kaydet</button>}
        <h3>Ödeme geçmişi</h3>
        {!last&&<p>Henüz tahsilat yok.</p>}
        {c.payments.map((p,i)=><div className="biz-entry" key={i}>
          <b>{money(p.amount)} · {p.plan}</b>
          <small>{formatDate(p.date)} tarihinde kaydedildi · {formatDate(p.due)} vadesi</small>
          {p.reversed?<small>Geri alındı · {formatDate(p.reversed)}</small>:i===0&&p.next===c.due&&<button disabled={busy||editing} onClick={()=>{if(confirm('Son kaydı geri alıp önceki vadeye dönmek istiyor musun?'))void action('reverse')}}>Son kaydı geri al</button>}
        </div>)}
      </>:<p>Kartı kaydettiğinde dönem ve vade burada görünecek.</p>}
      <p className="biz-hint">Tahsilatları elle kaydedersin. Otomatik ödeme veya e-posta gönderimi yapılmaz.</p>
    </aside>
    </div>
  </section>;
}
