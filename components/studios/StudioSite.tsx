'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useLayoutEffect, useRef, useState } from 'react';
import type { Studio } from '@/lib/studios';
import {StoreInquiry} from './StoreInquiry';
import {NoirStage} from './NoirStage';
import {NoirShop} from './NoirShop';
import {NoirArchive} from './NoirArchive';
import {NoirPiece} from './NoirPiece';
import {NoirJournal} from './NoirJournal';
import {NoirArtist} from './NoirArtist';
import './noir.css';
import { Art } from './Art';

interface Props {studio:Studio; lang:string; page:string; index:number}

export function StudioSite({studio:s,lang,page,index}:Props) {
  const en=lang==='en';
  const l=en?1:0;
  const t=(tr:string,english:string)=>en?english:tr;
  const [selected,select]=useState(0);
  const [copied,setCopied]=useState(false);
  const [draft,setDraft]=useState(false);
  const copyButton=useRef<HTMLButtonElement>(null);
  useLayoutEffect(()=>{
    if(!draft || s.layout!=='noir') return;
    const button=copyButton.current;
    if(button && button.getBoundingClientRect().bottom>window.innerHeight-12){
      button.scrollIntoView({block:'end',behavior:'instant'});
    }
  },[draft,s.layout]);
  const piece=s.works[index];
  const base='/'+lang+'/studio/'+s.slug;
  const shop=base+'/shop';
  const url=(i:number)=>shop+'/'+s.works[i].slug;
  const path=piece?url(index):page==='home'?base:base+'/'+page;
  const hero=page==='home';
  const glass=!s.custom&&s.layout==='flux';
  const metal=!s.custom&&s.layout==='noir';
  const noir={studio:s,base,en};
  const store=t('Mağaza','Shop');
  const money=(n:number)=>new Intl.NumberFormat(en?'en-US':'tr-TR',{style:'currency',currency:'TRY',maximumFractionDigits:0}).format(n);
  const message=piece?t(`Merhaba ${s.name}, “${piece.title}” adlı eserinizin satış durumu ve teslimat koşulları hakkında bilgi alabilir miyim?`,`Hello ${s.name}, could you share the availability and shipping details for “${piece.title}”?`):'';
  const controls=<div className="cycle label">
    <button aria-label={t('Önceki eser','Previous work')} onClick={()=>select((selected+s.works.length-1)%s.works.length)}>←</button>
    <span lang={metal?"en":lang} aria-live="polite">0{selected+1} / 0{s.works.length}　{s.works[selected].title}</span>
    <button aria-label={t('Sonraki eser','Next work')} onClick={()=>select((selected+1)%s.works.length)}>→</button>
  </div>;
  const object=<Link className="selected-art" href={url(selected)} key={selected}><Art studio={s} index={selected}/></Link>;

  return <main className={'site '+s.layout+(s.custom?' client-site':'')} lang={lang}>
    <header>
      <Link lang="en" className="brand" href={base}>{s.logo?<span aria-hidden="true" className="studio-mark" style={{backgroundImage:'url('+s.logo+')'}}/>:metal?'⊕':glass?'✷':'◎'} {s.name}</Link>
      <nav className="label" aria-label={s.name}>
        <Link href={shop} aria-current={page==='shop'?'page':undefined}>{store}</Link>
        {metal && <Link href={base+'/archive'} aria-current={page==='archive'?'page':undefined}>{t('Arşiv','Archive')}</Link>}
        <Link href={base+'/about'} aria-current={page==='about'?'page':undefined}>{t('Sanatçı','Artist')}</Link>
        {(!s.custom||s.story[l])&&<Link href={base+'/journal'} aria-current={page==='journal'?'page':undefined}>{t('Dergi','Journal')}</Link>}
      </nav>
      <Link className="label" href={path.replace('/'+lang+'/',en?'/tr/':'/en/')}>{en?'TR':'EN'} ↗</Link>
    </header>

    {page==='archive' && <NoirArchive {...noir}/>}
    {hero && metal && <NoirStage {...noir}/>}

    {hero && s.custom && <section className="client-cover">
      <div><span className="label">{s.discipline[l]}</span><h1>{s.name}</h1>
        <Link className="action" href={shop}>{t('Koleksiyonu keşfet','Explore collection')} ↗</Link>
      </div>
      <div>{object}{s.works.length>1&&controls}</div>
    </section>}
    {hero && !s.custom && s.layout==='terra' && <section className="clay-stage">
      <div><h1>{s.name==='Lina Aras'?<>Lina <i>Aras</i></>:s.name}</h1><p className="label">{s.discipline[l]}</p>
        <Link className="action" href={shop}>{t('Koleksiyonu gör','View collection')} ↗</Link>
      </div>
      <div><div className="sun">{object}</div>{controls}</div>
    </section>}

    {hero && glass && <section className="glass-stage">
      {s.works.slice(0,3).map((work,i)=><Link key={work.slug} href={url(i)}><Art studio={s} index={i}/><span className="label">0{i+1} / {work.title} ↗</span></Link>)}
      <h1>Playground</h1><Link className="action label" href={shop}>{t('Tümü','All works')} ↗</Link>
    </section>}

    {page==='shop' && !piece && metal && <NoirShop {...noir}/>}
    {page==='shop' && !piece && !metal && <section className="catalog">
      <h1>{store} <sup>0{s.works.length}</sup></h1>
      <div>{s.works.map((work,i)=><Link key={work.slug} href={url(i)}>
        <Art studio={s} index={i}/><h2>{work.title} ↗</h2>
        <div className="label"><span>{work.material[l]}</span><span>{work.stock===0?t("Tükendi","Sold out"):money(work.price)}</span></div>
      </Link>)}</div>
    </section>}

    {piece && <article className="split detail">
      {metal ? <NoirPiece studio={s} index={index} en={en}/> : <Art studio={s} index={index}/>}
      <div><Link className="label" href={shop}>← {store}</Link>
        <h1 lang={metal?"en":lang}>{piece.title}</h1><div className="label">{piece.material[l]} · {piece.size} cm</div>
        <p>{piece.note[l]}</p><strong>{money(piece.price)}</strong>
        {piece.stock===0?<span className="label">{t('Şu anda mevcut değil','Currently unavailable')}</span>:<button className="action" aria-expanded={draft} onClick={()=>setDraft(!draft)}>{t('Eser talebi hazırla','Prepare an inquiry')} {metal?<span aria-hidden="true">{draft?'−':'↗'}</span>:draft?'−':'↗'}</button>}
        {draft && <div className="draft">
          <p>{t('Demo mağaza. Mesaj gönderilmez, ödeme alınmaz.','Demo store. No messages or payments are sent.')}</p>
          <textarea aria-label={t('Talep taslağı','Inquiry draft')} readOnly value={message} onFocus={e=>e.target.select()}/>
          <button ref={copyButton} onClick={async e=>{
            const field=e.currentTarget.previousElementSibling as HTMLTextAreaElement;
            try {await navigator.clipboard.writeText(message);setCopied(true)}
            catch {field.focus();field.select()}
          }}>{copied?t('Kopyalandı ✓','Copied ✓'):t('Metni kopyala','Copy text')}</button>
          {s.inquiries && <StoreInquiry studio={s.slug} work={piece.slug} en={en}/>}
        </div>}
        {s.works.length>1 && <Link className="label more" href={url((index+1)%s.works.length)}>{t('Sonraki eser','Next work')} →</Link>}
      </div>
    </article>}

    {page==='about' && metal && <NoirArtist {...noir}/>}
    {page==='about' && !metal && <article className="split profile">
      <div><span className="label">{s.discipline[l]}</span><h1 lang="en">{s.name}</h1>
        <p>{s.bio[l]}</p>{s.story[l]?<Link className="action" href={base+'/journal'}>{s.issue} ↗</Link>:<Link className="action" href={shop}>{store} ↗</Link>}
      </div>
      {s.custom?<Art studio={s}/>:<Image src={'/studios/'+s.assets+'-story.webp'} alt={s.headline[l]} width={1122} height={1402} unoptimized />}
    </article>}

    {page==='journal' && metal && <NoirJournal {...noir}/>}
    {page==='journal' && !metal && <article className="issue">
      <div className="issue-cover">
        <div className="label" lang="en">{s.name}　 /　 VOL. 01</div><h1 lang="en">{s.issue}</h1>
        <Art studio={s} index={glass?2:0}/>
        <a className="label" href="#story">{t('Yazıyı oku','Read story')} ↓</a>
      </div>
      <div id="story">{s.custom?<Art studio={s}/>:<Image src={'/studios/'+s.assets+'-story.webp'} alt={s.headline[l]} width={1122} height={1402} unoptimized/>}
      <div><h2>{s.headline[l]}</h2><p>{s.story[l]}</p>
      <Link className="action" href={url(0)}>{s.works[0].title} ↗</Link></div></div>
    </article>}
    {s.custom?<footer className="label"><Link href={base}>{s.name}</Link><span>© {s.name}</span></footer>:<footer className="label"><Link href={'/'+lang}>← Brutal Studio</Link><span>{t('Kurgusal demo mağaza','Fictional demo store')}</span></footer>}
  </main>
}
