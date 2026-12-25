'use client';

import {returningToPrices,useNoirFlight} from './useNoirFlight';
import Link from 'next/link';
import {useState} from 'react';
import {Art} from './Art';
import type {NoirProps} from './NoirArchive';

export function NoirShop({studio,base,en}:NoirProps) {
  const shop=base+'/shop';
  const root=useNoirFlight(shop);
  const [list,setList]=useState(()=>returningToPrices(shop));
  const prices=new Intl.NumberFormat(en?'en-US':'tr-TR',{
    style:'currency',currency:'TRY',maximumFractionDigits:0,
  });
  return <section ref={root} className="vn-shop">
    <h1 className="sr-only">{en?'Shop':'Mağaza'} · {studio.name}</h1>
    <div className="vn-switch label" role="group" aria-label={en?'View':'Görünüm'}>
      <button aria-pressed={!list} onClick={()=>setList(false)}>
        <span aria-hidden="true">⠿</span> {en?'Exhibition':'Sergi'}
      </button>
      <button aria-pressed={list} onClick={()=>setList(true)}>
        <span aria-hidden="true">☰</span> {en?'Price list':'Fiyat listesi'}
      </button>
    </div>
    <div className={list?'vn-prices':'vn-room'}>
      {studio.works.map((work,i)=>
        <Link key={work.slug} href={base+'/shop/'+work.slug}
          aria-label={list?undefined:(en?'View ':'İncele · ')+work.title}>
          <span className="vn-object" aria-hidden="true"><Art studio={studio} index={i}/></span>
          {list && <>
            <h2 lang="en">{work.title}</h2>
            <span className="vn-spec label">{work.material[en?1:0]}<br/>{work.size} cm</span>
            <span className="vn-cost">{work.stock===0?(en?'Sold out':'Tükendi'):prices.format(work.price)}</span>
            <span className="vn-go" aria-hidden="true">↗</span>
          </>}
        </Link>)}
    </div>
  </section>;
}
