'use client';

import Link from 'next/link';
import {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {flushSync} from 'react-dom';
import type {Studio} from '@/lib/studios';
import {Art} from './Art';

const lines: Record<string, [string,string]> = {
  rift: ['İç kıvrımı parlattım. Pencere metalde belirdi.', 'I polished the inner curve. A window appeared in the metal.'],
  rest: ['Çekici her indirdiğimde ışık biraz daha dağıldı.', 'With each strike of the hammer, the light scattered further.'],
  folio: ['Sonunda ışığa yer açmak için iki yaprağı araladım.', 'At last I parted two leaves to let the light through.'],
};
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function NoirStage({studio,base,en}:{studio:Studio; base:string; en:boolean}) {
  const [index,setIndex] = useState(0);
  const stage = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{id:number;x:number;y:number;distance?:number;axis?:'x'|'y'} | null>(null);
  const moved = useRef(false);
  const sliding = useRef<Animation | null>(null);
  const finishSlide = useRef<(()=>void)|null>(null);
  const count = studio.works.length;
  const current = studio.works[index];

  useLayoutEffect(()=>{
    const site = stage.current!.parentElement!;
    const logo = site.querySelector<HTMLElement>('.brand')!;
    const veil = site.querySelector<HTMLElement>('.vn-veil')!;
    if(reduced()) return;
    const rect = logo.getBoundingClientRect();
    const x = (innerWidth-rect.width)/2-rect.left;
    const y = (innerHeight-rect.height)/2-rect.top;
    const start = 'translate('+x+'px,'+y+'px) scale('+Math.min(innerWidth*.76/rect.width,innerHeight*.38/rect.height)+')';
    const timing = {duration:1450,easing:'cubic-bezier(.65,0,.18,1)'};
    const intro = logo.animate([{transform:start},{transform:start,offset:.18},{transform:'none'}],timing);
    const fade = veil.animate([{opacity:1},{opacity:1,offset:.25},{opacity:0}],timing);
    const finish = () => {intro.cancel();fade.cancel()};
    const events = ['pointerdown','wheel','keydown','resize'];
    events.forEach(name=>window.addEventListener(name,finish,{once:true}));
    return ()=>{
      finish();
      events.forEach(name=>window.removeEventListener(name,finish));
      sliding.current?.cancel();
    };
  },[]);

  // Three slots keep the next and previous work ready even across the loop seam.
  const settle = useCallback((step:number)=>{
    const el = track.current;
    if(!el || sliding.current || drag.current) return;
    const commit = ()=>{
      el.style.transform = '';
      sliding.current = null;
      finishSlide.current=null;
      if(step) flushSync(()=>setIndex(i=>(i+step+count)%count));
    };
    if(reduced()) return commit();
    const animation = el.animate([
      {transform:el.style.transform || 'translateX(0)'},
      {transform:'translateX('+(-step*100)+'%)'},
    ],{duration:step?490:220,easing:'cubic-bezier(.22,.7,.22,1)',fill:'forwards'});
    sliding.current = animation;
    const finish=()=>{
      if(sliding.current!==animation) return;
      animation.cancel();
      commit();
    };
    finishSlide.current=finish;
    animation.onfinish=finish;
  },[count]);

  useEffect(()=>{
    const el = stage.current!;
    let last=0, sum=0, consumed=false;
    function wheel(e:WheelEvent){
      if(e.ctrlKey || e.metaKey || document.documentElement.scrollHeight>innerHeight+2) return;
      e.preventDefault();
      const now=performance.now();
      if(now-last>170){sum=0;consumed=false}
      last=now;
      if(consumed) return;
      sum+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode?40:1);
      if(Math.abs(sum)>=32){consumed=true;settle(Math.sign(sum))}
    }
    function key(e:KeyboardEvent){
      if(e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const step = ['ArrowDown','ArrowRight'].includes(e.key)?1:['ArrowUp','ArrowLeft'].includes(e.key)?-1:0;
      if(step){e.preventDefault();settle(step)}
    }
    el.addEventListener('wheel',wheel,{passive:false});
    window.addEventListener('keydown',key);
    return ()=>{el.removeEventListener('wheel',wheel);window.removeEventListener('keydown',key)};
  },[settle]);

  function release(id:number, cancel=false){
    const d=drag.current;
    if(!d || d.id!==id) return;
    drag.current=null;
    if(!d.axis) return;
    const offset=d.distance ?? 0;
    settle(cancel || Math.abs(offset)<Math.min(58,innerWidth*.12)?0:-Math.sign(offset));
  }

  return <section className="metal-stage" ref={stage}
    aria-label={en?'Selected works':'Seçili eserler'}
    onPointerDown={e=>{
      if(!e.isPrimary){
        if(drag.current) release(drag.current.id,true);
        return;
      }
      if(e.button!==0) return;
      moved.current=false;
      finishSlide.current?.();
      drag.current={id:e.pointerId,x:e.clientX,y:e.clientY};
    }}
    onPointerMove={e=>{
      const d=drag.current;
      if(!d || d.id!==e.pointerId) return;
      const dx=e.clientX-d.x, dy=e.clientY-d.y;
      if(!d.axis){
        if(Math.max(Math.abs(dx),Math.abs(dy))<8) return;
        d.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';
        moved.current=true;
        e.currentTarget.setPointerCapture(d.id);
      }
      const distance=d.axis==='x'?dx:dy;
      const el=track.current!;
      d.distance=distance;
      if(!reduced()) el.style.transform='translateX('+Math.max(-100,Math.min(100,distance/el.clientWidth*100))+'%)';
    }}
    onPointerUp={e=>release(e.pointerId)}
    onPointerCancel={e=>release(e.pointerId,true)}
    onLostPointerCapture={e=>{if(e.target===e.currentTarget) release(e.pointerId,true)}}
    onDragStart={e=>e.preventDefault()}
    onClickCapture={e=>{if(moved.current && e.detail){e.preventDefault();e.stopPropagation()}}}>
    <div className="vn-veil" aria-hidden="true"/>
    <h1 lang="en">{studio.name}</h1>
    <div className="vn-track" ref={track}>
      {[-1,0,1].map(slot=>{
        const i=(index+slot+count)%count;
        const work=studio.works[i];
        return <div className="vn-slide" key={slot} inert={slot!==0} style={{left:slot*100+'%'}}>
          <Link className="selected-art" href={base+'/shop/'+work.slug} draggable={false}><Art studio={studio} index={i}/></Link>
          <p>{(lines[work.slug]??work.note)[en?1:0]}</p>
        </div>;
      })}
    </div>
    <Link className="vn-side label" href={base+'/archive'}>← {en?'Archive':'Arşiv'}</Link>
    <Link className="vn-side label" href={base+'/journal'} lang="en">Material Memory →</Link>
    <div className="stage-line">
      <div className="cycle label">
        <button aria-label={en?'Previous work':'Önceki eser'} onClick={()=>settle(-1)}>←</button>
        <span aria-live="polite" aria-atomic="true">0{index+1} / 0{count}　<span lang="en">{current.title}</span>
          <span className="sr-only"> {(lines[current.slug]??current.note)[en?1:0]}</span>
        </span>
        <button aria-label={en?'Next work':'Sonraki eser'} onClick={()=>settle(1)}>→</button>
      </div>
      <Link className="label action" href={base+'/shop'}>{en?'Works':'Eserler'} ↗</Link>
    </div>
  </section>;
}
