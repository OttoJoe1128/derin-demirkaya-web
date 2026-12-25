import {useRef,useState,type PointerEvent} from 'react';
import {Art} from './Art';
import type {Studio} from '@/lib/studios';

type Point={x:number;y:number};
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
const middle=(a:Point,b:Point)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});

export function NoirLens({studio,index,en}:{studio:Studio;index:number;en:boolean}){
  const lens=useRef<HTMLDivElement>(null);
  const points=useRef(new Map<number,Point>());
  const tap=useRef<{start:Point;time:number}|null>(null);
  const last=useRef<{start:Point;time:number}|null>(null);
  const scale=useRef(1);
  const [percent,setPercent]=useState(100);

  // Resize and scroll together so the pixel between the fingers stays under them.
  function resize(value:number,from?:Point,to=from){
    const el=lens.current!;
    const rect=el.getBoundingClientRect();
    const x=from?from.x-rect.left:rect.width/2;
    const y=from?from.y-rect.top:rect.height/2;
    const next=Math.min(3,Math.max(1,value));
    const ratio=next/scale.current;
    const left=(el.scrollLeft+x)*ratio-(to?to.x-rect.left:x);
    const top=(el.scrollTop+y)*ratio-(to?to.y-rect.top:y);
    el.style.setProperty('--lens-width',next*100+'%');
    el.scrollTo({left,top,behavior:'instant'});
    scale.current=next;
    setPercent(Math.round(next*100));
  }
  function move(e:PointerEvent<HTMLDivElement>){
    const active=points.current;
    const origin=active.get(e.pointerId);
    if(!origin) return;
    const next={x:e.clientX,y:e.clientY};
    active.set(e.pointerId,next);
    if(tap.current && distance(tap.current.start,next)>7) tap.current=null;
    const other=Array.from(active.values()).find(point=>point!==next);
    if(!other){
      e.currentTarget.scrollBy({left:origin.x-next.x,top:origin.y-next.y,behavior:'instant'});
      return;
    }
    const d=distance(origin,other);
    if(d>2) resize(scale.current*distance(next,other)/d,middle(origin,other),middle(next,other));
  }
  function end(e:PointerEvent<HTMLDivElement>){
    if(!points.current.delete(e.pointerId)) return;
    const current=tap.current;
    tap.current=null;
    if(e.type!=='pointerup' || !current || performance.now()-current.time>300){
      last.current=null;
      return;
    }
    if(last.current && current.time-last.current.time<340 && distance(current.start,last.current.start)<28){
      resize(scale.current>1?1:2,current.start);
      last.current=null;
    }else last.current=current;
  }
  return <>
    <div ref={lens} className="vn-lens" tabIndex={0}
      aria-label={en?'Pinch or double tap to zoom':'İki parmakla veya çift dokunuşla büyüt'}
      onPointerDown={e=>{
        const active=points.current;
        if(e.button!==0 || active.size>=2) return;
        const start={x:e.clientX,y:e.clientY};
        active.set(e.pointerId,start);
        tap.current=active.size===1?{start,time:performance.now()}:null;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
      <div style={{width:'var(--lens-width,100%)'}}><Art studio={studio} index={index}/></div>
    </div>
    <div className="vn-tools label">
      <span>{percent===100?(en?'Pinch or double tap':'İki parmak veya çift dokunuş'):(en?'Drag to pan':'Sürükleyerek gez')}</span>
      <div>
        <button disabled={percent===100} aria-label={en?'Zoom out':'Uzaklaştır'} onClick={()=>resize(scale.current-.5)}>−</button>
        <button aria-label={en?'Reset':'Sıfırla'} onClick={()=>resize(1)}>{percent}%</button>
        <button disabled={percent===300} aria-label={en?'Zoom in':'Yakınlaştır'} onClick={()=>resize(scale.current+.5)}>+</button>
      </div>
    </div>
  </>;
}
