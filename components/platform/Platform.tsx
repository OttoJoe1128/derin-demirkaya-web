'use client';

import {Business,Summary,titles,type View} from './Business';
import {NewStore} from './NewStore';
import Link from 'next/link';
import {useCallback,useEffect,useState,type FormEvent} from 'react';
import {ArrowUpRight,Inbox,RefreshCw,LogOut,Plus,ChevronRight,LockKeyhole} from 'lucide-react';
import {studios,type Piece,type Studio} from '@/lib/studios';
import type {Store,Command,Dashboard,Inquiry} from '@/lib/platform/types';
import {submit} from './api';
import './platform.css';

const pages=['Eserler','Talepler','Sanatçı','Dergi'];
const labels={new:'Yeni',reserved:'Ayrıldı',sold:'Satıldı',closed:'Kapandı'};
const money=new Intl.NumberFormat('tr-TR',{style:'currency',currency:'TRY',maximumFractionDigits:0});
const empty:Piece={slug:'',title:'',size:'',material:['',''],note:['',''],price:0,stock:1};
const message=(e:unknown)=>e instanceof Error?e.message:'İstek başarısız.';
const field=(f:FormData,k:string)=>String(f.get(k)??'').trim();
const pair=(f:FormData,k:string):[string,string]=>[field(f,k+'0'),field(f,k+'1')];
function Pair({name,label,value,long=false}:{name:string;label:string;value:[string,string];long?:boolean}){
  return <div className="bs-pair">{value.map((v,i)=><label key={i}>{label} · {i?'EN':'TR'}
    {long?<textarea name={name+i} defaultValue={v} required rows={5}/>:<input name={name+i} defaultValue={v} required/>}
  </label>)}</div>;
}
function Thumb({studio:s,index:i}:{studio:Studio;index:number}){
  if(!s.works[i]) return <span className="bs-thumb bs-initial">{s.name.slice(0,1)}</span>;
  const image=s.works[i].image;
  return <span className="bs-thumb" style={image?{backgroundImage:'url('+image+')'}:{backgroundImage:'url(/studios/'+s.assets+'.webp)',backgroundSize:'300% 100%',backgroundPosition:i*50+'% center'}}/>;
}
async function photo(form:FormData,original?:string){
  const file=form.get('photo');
  if(!(file instanceof File)||!file.size) return form.has('remove')?undefined:original;
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>8000000) throw new Error('En fazla 8 MB PNG, JPEG veya WebP seçin.');
  const img=await createImageBitmap(file);
  const canvas=document.createElement('canvas');
  const scale=Math.min(1,960/Math.max(img.width,img.height));
  canvas.width=Math.max(1,Math.round(img.width*scale));
  canvas.height=Math.max(1,Math.round(img.height*scale));
  canvas.getContext('2d')!.drawImage(img,0,0,canvas.width,canvas.height);
  img.close();
  for(const quality of [.88,.72,.56,.4]){
    const url=canvas.toDataURL('image/webp',quality);
    if(url.length<=200000 && url.startsWith('data:image/webp;')) return url;
  }
  throw new Error('Görseli küçültüp yeniden deneyin.');
}

export function Platform(){
  const [view,setView]=useState<View>('stores');
  const [sectionKey,setSectionKey]=useState(0);
  const [client,setClient]=useState('');
  const [cloud,setCloud]=useState(false);
  const [emailLogin,setEmailLogin]=useState(false);
  const [activation,setActivation]=useState<{code:string;token:string}|null>(null);
  const [link,setLink]=useState('');
  const [creating,setCreating]=useState(false);
  const [secret,setSecret]=useState('');
  const [customLogin,setCustomLogin]=useState(false);
  const [dash,setDash]=useState<Dashboard|null>(null);
  const [loading,setLoading]=useState(true);
  const [offline,setOffline]=useState(false);
  const [notice,setNotice]=useState('');
  const [busy,setBusy]=useState(false);
  const [selected,setSelected]=useState('');
  const [tab,setTab]=useState(0);
  const [edit,setEdit]=useState<number|null>(null);
  const [query,setQuery]=useState('');
  const reset=useCallback(()=>{
    setCreating(false);setSecret('');setLink('');setCustomLogin(false);setEmailLogin(false);
    setView('stores');setClient('');setDash(null);setSelected('');setTab(0);setEdit(null);setQuery('');setNotice('');
  },[]);
  const refresh=useCallback(async()=>{
    const response=await fetch('/api/platform',{cache:'no-store'});
    const body=await response.json();
    setCloud(!!body.cloud);
    if(response.status===401){reset();return}
    if(!response.ok) throw new Error(body.error);
    if(body.offline){
      setOffline(true);
      setDash({account:'owner',stores:studios.map(studio=>({studio,version:0,requests:[]}))});
      setSelected(studios[0].slug);
      return;
    }
    setDash(body);
    setSelected(id=>body.stores.some((r:Store)=>r.studio.slug===id)?id:body.stores[0].studio.slug);
    setEdit(null);
  },[reset]);
  useEffect(()=>{
    const load=async()=>{
      try{
        const params=new URLSearchParams(window.location.hash.slice(1));
        const token=params.get('invite'),code=params.get('store');
        if(token && code){
          history.replaceState(null,'',window.location.pathname);
          setActivation({token,code});
        }else await refresh();
      }catch(e){setNotice(message(e))}finally{setLoading(false)}
    };
    void load();
  },[refresh]);
  async function run(job:()=>Promise<void>){
    if(busy)return;
    setBusy(true);setNotice('');
    try{await job()}catch(e){setNotice(message(e))}finally{setBusy(false)}
  }
  const row=dash?.stores.find(r=>r.studio.slug===selected);
  function select(id:string,page=0){
    setCreating(false);setSecret('');setLink('');
    setTab(page);setSelected(id);setEdit(null);setQuery('');setNotice('');
  }
  function login(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    const form=new FormData(e.currentTarget);
    void run(async()=>{
      if(activation||emailLogin){
        const password=String(form.get('password')??'');
        if(activation&&password!==form.get('again'))throw Error('Parolalar eşleşmiyor.');
        if(new TextEncoder().encode(password).length>72)throw Error('Parola 72 baytı aşamaz.');
        await submit({action:activation?'activate':'password',password,email:field(form,'email'),
          account:activation?.code??field(form,'code'),token:activation?.token});
        setActivation(null);setEmailLogin(false);
      }else await submit({action:'login',account:customLogin?field(form,'code'):field(form,'account'),key:field(form,'key')});
      await refresh();
    });
  }
  const brand=<strong className="bs-brand"><b>✳</b> BRUTAL STUDIO</strong>;
  if(!row || !dash) return <main className="bs-panel bs-login">
    <form onSubmit={login}>{brand}<h1>{activation?'Davetini kabul et':'Stüdyo girişi'}</h1>
      {loading?<p>Oturum kontrol ediliyor…</p>:offline?<p>Bu dağıtımda yönetim bağlantısı kapalı. Yerel paneli kullanın.</p>:<>
        {activation||emailLogin?<>{activation?<p>Mağaza · {activation.code}</p>:<>
          <label>Mağaza kodu<input name="code" required autoCapitalize="none"/></label>
          <label>E-posta<input required name="email" type="email" autoComplete="username"/></label></>}
          <label>Parola · en az 12 karakter<input required minLength={12} type="password" name="password" autoComplete={activation?'new-password':'current-password'}/></label>
          {activation&&<label>Parola tekrarı<input required name="again" type="password" autoComplete="new-password"/></label>}
        </>:<><label>Hesap<select name="account" onChange={e=>setCustomLogin(e.target.value==="custom")}><option value="owner">Merkez yönetimi</option>
          {studios.map(s=><option key={s.slug} value={s.slug}>{s.name}</option>)}<option value="custom">Mağaza koduyla giriş</option></select></label>
        {customLogin && <label>Mağaza kodu<input name="code" autoCapitalize="none" autoComplete="username" required/></label>}
        <label>Erişim anahtarı<input name="key" type="password" autoComplete="current-password" required/></label></>}
        <button className="bs-primary" disabled={busy}><LockKeyhole size={16}/> {activation?'Parolamı oluştur':'Panele gir'}</button>
        {cloud&&!activation&&<button type="button" disabled={busy} onClick={()=>{setEmailLogin(!emailLogin);setCustomLogin(false);setNotice('')}}>{emailLogin?'Anahtarla giriş':'E-posta ve parolayla giriş'}</button>}
        {activation&&<button type="button" disabled={busy} onClick={()=>{setActivation(null);void run(refresh)}}>Girişe dön</button>}
      </>}
      <p role="status">{notice}</p><Link href="/tr">← Portfolyo</Link>
    </form></main>;
  const s=row.studio;
  const work=edit===-1?empty:edit!==null?s.works[edit]:null;
  const owner=dash.account==='owner';
  const pending=row.requests.filter(r=>r.status==='new').length;
  async function save(cmd:Command){
    await submit({...cmd,studio:selected,version:row!.version});
    await refresh();setNotice('Kaydedildi.');
  }
  function update(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(offline) return;
    const f=new FormData(e.currentTarget);
    void run(async()=>{
      if(work) return save({action:'work',data:{slug:work.slug,title:field(f,'title'),size:field(f,'size'),
        price:Number(field(f,'price')),stock:Number(field(f,'stock')),hidden:f.has('hidden'),material:pair(f,'material'),
        note:pair(f,'note'),image:await photo(f,work.image)}});
      if(tab===2) return save({action:'profile',data:{name:field(f,'name'),discipline:pair(f,'discipline'),bio:pair(f,'bio'),logo:await photo(f,s.logo)}});
      if(tab===3) return save({action:'journal',data:{issue:field(f,'issue'),headline:pair(f,'headline'),story:pair(f,'story')}});
    });
  }
  function create(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    const form=new FormData(e.currentTarget);
    void run(async()=>{
      const studio=field(form,'studio');
      const data=await submit({action:'create',studio,name:field(form,'name'),discipline:field(form,'discipline'),layout:field(form,'layout')});
      await refresh();
      select(studio);
      setSecret(data.key);
    });
  }
  function open(view:View,slug=''){
    setLink('');setSecret('');setNotice('');setView(view);setClient(slug);setSectionKey(v=>v+1);
    setEdit(null);setQuery('');setCreating(false);
  }
  function start(){open('stores');setCreating(true)}
  function invitation(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    const email=field(new FormData(e.currentTarget),'email');
    setLink('');setSecret('');
    void run(async()=>{
      const result=await submit({action:'invite',studio:selected,version:row!.version,email});
      setLink(location.origin+'/admin/platform#'+new URLSearchParams({store:selected,invite:result.token}));
      await refresh();
    });
  }
  function manage(action:'rotate'|'publish'){
    if(action==='rotate'&&!confirm('Eski anahtar, davet, bağlı e-posta erişimi ve sanatçı oturumları iptal edilsin mi?'))return;
    setLink('');
    if(action==='publish'&&!confirm(row!.published?'Mağaza bağlantıları ziyarete kapatılsın mı?':'Mağaza her iki dilde ziyarete açılsın mı?'))return;
    void run(async()=>{
      const result=await submit({action,studio:selected,version:row!.version,published:!row!.published});
      if(result.key) setSecret(result.key);
      await refresh();
    });
  }
  function status(r:Inquiry,next:Inquiry['status']){
    void run(()=>save({action:'request',id:r.id,status:next}));
  }
  return <main className="bs-panel"><header>{brand}<span>{owner?'Merkez yönetimi':'Sanatçı hesabı'}</span>
    {offline?<Link href="/tr">Portfolyo ↗</Link>:<button disabled={busy} onClick={()=>void run(async()=>{await submit({action:'logout'});reset()})}><LogOut size={16}/>Çıkış</button>}
  </header>
  <div className="bs-wrap">
    {offline && <p className="bs-status">Salt okunur tanıtım · Örnek eserler gösteriliyor. Hesap ve kayıt bağlantısı bu ortamda kapalı.</p>}
    {owner&&!offline&&!creating&&<div className="biz-tabs" role="group" aria-label="Merkez bölümleri">
      {(Object.keys(titles) as View[]).map(v=><button disabled={busy} key={v} aria-pressed={v===view} onClick={()=>open(v)}>{titles[v]}</button>)}
    </div>}
    {creating?<NewStore busy={busy} notice={notice} submit={create} cancel={()=>select(selected)}/>:<>
    <div className="bs-heading"><h1>{owner?view==='stores'?'Mağazalarım':titles[view]:s.name}</h1>
      {owner && view==='stores' && <small>{dash.stores.length} mağaza　/　{dash.stores.reduce((n,r)=>n+r.studio.works.length,0)} eser</small>}
      <button disabled={busy} onClick={()=>void run(refresh)}><RefreshCw size={15}/> Yenile</button>
      {owner && !offline && <button className="bs-primary" disabled={busy} onClick={start}><Plus size={16}/>Mağaza aç</button>}</div>
    {owner&&!offline&&<Summary stores={dash.stores} open={open}/>}
    {view!=='stores'&&owner?<><div role="status">{notice}</div>
    <Business key={sectionKey} view={view} stores={dash.stores} initial={client} refresh={refresh} create={start}
      visit={slug=>{open('stores');select(slug)}}/></>:<>
    {owner && <div className="bs-stores">{dash.stores.map(({studio,requests,published},i)=>
      <button key={studio.slug} disabled={busy} aria-pressed={selected===studio.slug} onClick={()=>select(studio.slug)}>
        <div><small>{String(i+1).padStart(2,'0')} / {studio.custom?(published?'Yayında':'Taslak'):studio.discipline[0]}</small><h2>{studio.name}</h2>
          <span>{studio.works.length} eser · {requests.filter(r=>r.status==='new').length} yeni talep</span></div>
        <Thumb studio={studio} index={0}/>
      </button>)}</div>}
    {s.custom && <div className="bs-controls">
      <div><small>{row.published?'Yayında':'Taslak'} · Mağaza kodu</small><h3>{s.slug}</h3></div>
      {owner && <>
        <button disabled={busy} onClick={()=>open('clients',s.slug)}>{row.customer?'Müşteri kartı':'Müşteri kartı oluştur'}</button>
        <button disabled={busy} onClick={()=>manage('rotate')}>Anahtarı yenile</button>
        <button className="bs-primary" disabled={busy || (!row.published && !s.works.some(w=>!w.hidden))} onClick={()=>manage('publish')}>{row.published?'Yayından kaldır':'Yayımla'}</button>
      </>}
    </div>}
    {owner&&dash.cloud&&s.custom&&<div className="bs-invite">
      <strong>{row.linked?'Sanatçı hesabı bağlı':'Sanatçıyı davet et'}</strong>
      {!row.linked&&<form onSubmit={invitation}>
        <label>Sanatçının e-postası<input type="email" name="email" required placeholder="sanatci@example.com"/></label>
        <button disabled={busy}>Davet bağlantısı oluştur</button>
      </form>}
      {link&&<><p>Bağlantıyı yalnızca bu e-postanın sahibine ilet. Otomatik e-posta gönderilmez. Tek kullanımlık bağlantı bir saat geçerlidir. Kabul edildiğinde eski anahtar iptal edilir.</p>
        <input readOnly aria-label="Davet bağlantısı" value={link} onFocus={e=>e.target.select()}/>
        <button onClick={()=>setLink('')}>Bağlantıyı gizle</button></>}
    </div>}
    {secret && owner && <div className="bs-secret">
      <strong>Sanatçı erişim anahtarı</strong>
      <p>Bu anahtar yalnız şimdi gösterilir. Güvenli bir yere kaydedin. Girişte “Mağaza koduyla giriş” seçeneğini ve {s.slug} kodunu kullanın.</p>
      <input aria-label="Yeni erişim anahtarı" readOnly value={secret} onFocus={e=>e.target.select()}/>
      <button onClick={()=>setSecret('')}>Kaydettim, gizle</button>
    </div>}
    <nav>{pages.map((p,i)=><button key={p} disabled={busy} aria-pressed={tab===i} onClick={()=>select(selected,i)}>{p}{i===1 && pending>0?' ('+pending+')':''}</button>)}
      {(!s.custom||row.published)&&<a href={'/tr/studio/'+selected+(tab===3&&s.story[0]?'/journal':tab===2?'/about':s.custom?'':'/shop')} target="_blank" rel="noreferrer">Siteyi aç <ArrowUpRight size={16}/></a>}</nav>
    <div className="bs-status" role="status">{!work && tab<2?notice:null}</div>
    <section key={selected+'-'+tab+'-'+edit+'-'+row.version}>
      {tab===0 && !work && <>
        <div className="bs-heading"><h2>{s.name} · {s.works.length} eser</h2>
          <input type="search" placeholder="Eser ara" aria-label="Eser ara" value={query} onChange={e=>setQuery(e.target.value)}/>
          <button className="bs-primary" disabled={busy || offline} onClick={()=>setEdit(-1)}><Plus size={17}/>Eser ekle</button></div>
        {!s.works.length && <p className="bs-empty">İlk eseri ekleyin. Sanatçı ve Dergi bölümlerini hazır olduğunuzda doldurabilirsiniz.</p>}
        {s.works.map((w,i)=>w.title.toLocaleLowerCase('tr').includes(query.toLocaleLowerCase('tr'))&&
          <button disabled={busy} className="bs-row" key={w.slug} onClick={()=>setEdit(i)}>
            <Thumb studio={s} index={i}/><div><h3>{w.title}</h3><small>{w.material[0]}</small></div>
            <span>{money.format(w.price)}</span><small>{w.hidden?'Gizli':w.stock===0?'Tükendi':(w.stock??1)+' adet'}</small><ChevronRight size={18}/>
          </button>)}
      </>}
      {tab===1 && <><h2>{s.name} · Talepler</h2>
        {!row.requests.length && <p className="bs-empty"><Inbox/> Bu mağazaya henüz talep gelmedi.</p>}
        {row.requests.map(r=><div className="bs-request" key={r.id}>
          <small>{labels[r.status]} · {new Date(r.date).toLocaleString('tr-TR')}</small>
          <h3>{s.works.find(w=>w.slug===r.work)?.title} · {r.email}</h3>
          <p>{r.message}</p>
          {r.status==='new' && <button disabled={busy} className="bs-primary" onClick={()=>status(r,'reserved')}>Ayır · Stok −1</button>}
          {r.status==='reserved' && <button disabled={busy} className="bs-primary" onClick={()=>status(r,'sold')}>Satıldı olarak işaretle</button>}
          {['new','reserved'].includes(r.status) && <button disabled={busy} onClick={()=>status(r,'closed')}>{r.status==='new'?'Talebi kapat':'Rezervasyonu kaldır · Stok +1'}</button>}
        </div>)}</>}
      {(work || tab>1) && <form onSubmit={update}>
        <fieldset disabled={offline || busy}>
        <h2>{work?(work.title||'Yeni eser'):s.name+' · '+pages[tab]}</h2>
        {work && <>
          <label>Eser adı<input required name="title" maxLength={60} defaultValue={work.title}/></label>
          <div className="bs-pair">{(['price','stock'] as const).map((key,i)=><label key={key}>{i?'Satılabilir stok':'Fiyat (TL)'}<input name={key} type="number" required min="0" max={i?99999:999999999} defaultValue={work[key]??1}/></label>)}</div>
          <label>Ölçüler (cm)<input name="size" required defaultValue={work.size}/></label>
          <Pair name="material" label="Malzeme" value={work.material}/>
          <Pair name="note" label="Eser notu" long value={work.note}/>
          {edit!==null && (s.custom || edit===-1 || edit>=3) && <label className="bs-toggle"><input type="checkbox" name="hidden" defaultChecked={work.hidden}/> Vitrinden gizle</label>}
          <label>Eser görseli · PNG, JPEG, WebP<input name="photo" type="file" accept="image/png,image/jpeg,image/webp" required={!work.slug}/></label>
          {!s.custom && work.image && edit!==null && edit<3 && <label><input type="checkbox" name="remove"/> İlk görsele dön</label>}
        </>}
        {tab===2 && <>
          <label>Sanatçı adı<input required name="name" maxLength={32} defaultValue={s.name}/></label>
          <Pair name="discipline" label="Disiplin" value={s.discipline}/>
          <Pair name="bio" label="Biyografi" long value={s.bio}/>
          <label>Logo · PNG, JPEG, WebP<input type="file" name="photo" accept="image/png,image/jpeg,image/webp"/></label>
          {s.logo && <label><input type="checkbox" name="remove"/> Logoyu kaldır</label>}
        </>}
        {tab===3 && <>
          <label>Dergi adı<input name="issue" required maxLength={38} defaultValue={s.issue}/></label>
          <Pair name="headline" label="Yazı başlığı" value={s.headline}/>
          <Pair name="story" label="Yazı" long value={s.story}/>
        </>}
        </fieldset>
        {notice && <span className="bs-status">{notice}</span>}
        <div><button className="bs-primary" disabled={busy || offline}>{busy?'Kaydediliyor…':'Kaydet'}</button>
        {work && <button type="button" disabled={busy} onClick={()=>setEdit(null)}>Vazgeç</button>}</div>
      </form>}
    </section>
    </>}</>}
  </div></main>;
}
