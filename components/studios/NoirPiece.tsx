'use client';

import {useNoirFlight} from './useNoirFlight';
import {useRef,useState} from 'react';
import {NoirLens} from './NoirLens';
import {Art} from './Art';
import type {Studio} from '@/lib/studios';

export function NoirPiece({studio,index,en}:{studio:Studio;index:number;en:boolean}) {
  const [session,setSession]=useState(0);
  const viewer=useRef<HTMLDialogElement>(null);
  const certificate=useRef<HTMLDialogElement>(null);
  const work=studio.works[index];
  const close=en?'Close':'Kapat';
  const examine=en?'Inspect work':'Eseri incele';
  const sample=en?'Sample certificate':'Örnek sertifika';
  const root=useNoirFlight('/'+(en?'en':'tr')+'/studio/'+studio.slug+'/shop',work.slug);
  return <section ref={root} className="vn-piece">
    <button className="vn-open" aria-label={examine} onClick={()=>viewer.current?.showModal()}>
      <Art studio={studio} index={index}/>
    </button>
    <div className="vn-tools label">
      <button onClick={()=>viewer.current?.showModal()}>{examine} ＋</button>
      <button onClick={()=>certificate.current?.showModal()}>{sample} ↗</button>
    </div>
    <dialog className="vn-lightbox" aria-label={examine} ref={viewer} onClose={()=>setSession(n=>n+1)}>
      <div className="vn-tools label">
        <strong lang="en">{work.title}</strong>
        <button onClick={()=>viewer.current?.close()}>{close} ×</button>
      </div>
      <NoirLens key={session} studio={studio} index={index} en={en}/>
    </dialog>
    <dialog className="vn-document" ref={certificate} aria-label={sample}>
      <div className="vn-tools label"><strong lang="en">⊕ {studio.name}</strong><button onClick={()=>certificate.current?.close()}>{close} ×</button></div>
      <div className="label">DEMO　/　VN–00{index+1}</div>
      <h2>{sample}</h2>
      <Art studio={studio} index={index}/>
      <h3 lang="en">{work.title}</h3>
      <p>{work.material[en?1:0]} · {work.size} cm</p>
      <p>{en?'Fictional work. This sample cannot verify authenticity or ownership.':'Kurgusal eser. Bu örnek belge özgünlük veya mülkiyet kanıtı değildir.'}</p>
      <button className="label" onClick={()=>window.print()}>{en?'Print sample':'Örneği yazdır'} ↗</button>
    </dialog>
  </section>;
}
