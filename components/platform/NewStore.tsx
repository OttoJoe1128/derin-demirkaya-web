import {useState,type FormEvent} from 'react';

function slugify(input:string){
  return input.toLowerCase().replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
}
export function NewStore({cancel,submit,busy,notice}:{cancel:()=>void;submit:(e:FormEvent<HTMLFormElement>)=>void;busy:boolean;notice:string}){
  const [name,setName]=useState('');
  const [address,setAddress]=useState<string|null>(null);
  const slug=address??slugify(name);
  return <form className="bs-new" onSubmit={submit}>
    <h2>Yeni mağaza</h2>
    <p>Boş bir vitrin ve sanatçı hesabı açılır. Yayın kararını daha sonra verebilirsiniz.</p>
    <div className="bs-pair">
      <label>Sanatçı veya marka<input required maxLength={32} name="name" value={name} onChange={e=>setName(e.target.value)} placeholder="Örn. Ada Işık"/></label>
      <label>Sanat dalı<input required maxLength={60} name="discipline" placeholder="Örn. Baskı sanatı"/></label>
    </div>
    <label>Mağaza kodu · Kalıcı adres<input name="studio" value={slug} onChange={e=>setAddress(e.target.value.toLowerCase())} required minLength={3} maxLength={48} pattern="[a-z0-9]+(-[a-z0-9]+)*" autoCapitalize="none" placeholder="ada-isik"/></label>
    <small>/tr/studio/{slug||'…'}　·　/en/studio/{slug||'…'}</small>
    <fieldset><legend>Vitrin görünümü</legend>
      <div className="bs-themes">{[['noir','Gece','Siyah ve neon'],['terra','Toprak','Krem ve kil'],['flux','Akım','Kobalt ve turuncu']].map(([key,label,note])=>
        <label key={key} className={'bs-theme bs-'+key}><input name="layout" type="radio" value={key} defaultChecked={key==='noir'}/><strong>{label}</strong>{note}</label>)}</div>
    </fieldset>
    <span role="status">{notice}</span>
    <div><button className="bs-primary" disabled={busy}>Taslağı oluştur</button>
      <button type="button" disabled={busy} onClick={cancel}>Vazgeç</button></div>
  </form>;
}
