'use client';

import {useNoirFlight} from './useNoirFlight';
import {useRef, useState, useLayoutEffect} from 'react';
import {Art} from './Art';
import type {Studio} from '@/lib/studios';

export function NoirPiece({studio,index,en}:{studio:Studio;index:number;en:boolean}) {
  const [zoom,setZoom]=useState(1);
  const viewer=useRef<HTMLDialogElement>(null);
  const certificate=useRef<HTMLDialogElement>(null);
  const pointer=useRef<{x:number;y:number}|null>(null);
  const lens=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const el=lens.current;
    if(el) el.scrollTo((el.scrollWidth-el.clientWidth)/2,(el.scrollHeight-el.clientHeight)/2);
  },[zoom]);
  const work=studio.works[index];
  const close=en?'Close':'Kapat';
  const examine=en?'Inspect work':'Eseri incele';
  const sample=en?'Sample certificate':'Örnek sertifika';
  const reset=()=>{setZoom(1);pointer.current=null};
  const root=useNoirFlight('/'+(en?'en':'tr')+'/studio/'+studio.slug+'/shop',work.slug);
  return <section ref={root} className="vn-piece">
    <button className="vn-open" aria-label={examine} onClick={()=>viewer.current?.showModal()}>
      <Art studio={studio} index={index}/>
    </button>
    <div className="vn-tools label">
      <button onClick={()=>viewer.current?.showModal()}>{examine} ＋</button>
      <button onClick={()=>certificate.current?.showModal()}>{sample} ↗</button>
    </div>
    <dialog className="vn-lightbox" aria-label={examine} ref={viewer} onClose={reset}>
      <div className="vn-tools label">
        <strong lang="en">{work.title}</strong>
        <button onClick={()=>viewer.current?.close()}>{close} ×</button>
      </div>
      <div ref={lens} className="vn-lens" tabIndex={0}
        onPointerDown={e=>{if(e.isPrimary){pointer.current={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId)}}}
        onPointerMove={e=>{
          if(!pointer.current || !e.isPrimary)return;
          e.currentTarget.scrollBy(pointer.current.x-e.clientX,pointer.current.y-e.clientY);
          pointer.current={x:e.clientX,y:e.clientY};
        }}
        onLostPointerCapture={()=>pointer.current=null}
        onDoubleClick={()=>setZoom(zoom===1?2:1)}>
        <div style={{width:zoom*100+'%'}}><Art studio={studio} index={index}/></div>
      </div>
      <div className="vn-tools label">
        <span>{en?'Drag to pan':'Sürükleyerek gez'}</span>
        <div>
          <button disabled={zoom===1} aria-label={en?'Zoom out':'Uzaklaştır'} onClick={()=>setZoom(zoom-.5)}>−</button>
          <button aria-label={en?'Reset':'Sıfırla'} onClick={reset}>{zoom*100}%</button>
          <button disabled={zoom===3} aria-label={en?'Zoom in':'Yakınlaştır'} onClick={()=>setZoom(zoom+.5)}>+</button>
        </div>
      </div>
    </dialog>
    <dialog className="vn-document" ref={certificate} aria-label={sample}>
      <div className="vn-tools label"><strong lang="en">⊕ Vera Noir</strong><button onClick={()=>certificate.current?.close()}>{close} ×</button></div>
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
