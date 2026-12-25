'use client';

import {useRef, useState, type PointerEvent} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {Art} from './Art';
import type {Studio} from '@/lib/studios';

export interface NoirProps {studio:Studio; base:string; en:boolean}

const clamp=(z:number)=>Math.min(2,Math.max(.75,z));
const wrap = (value:number, period:number) =>
  value - period * Math.floor(value / period + 0.5);

export function NoirArchive({studio,base,en}:NoirProps) {
  const [list,setList] = useState(false);
  const [{zoom,x,y},setView]=useState({zoom:1,x:0,y:0});
  const touches=useRef(new Map<number,{x:number;y:number}>());
  const moved=useRef(false);
  const entries = [
    {title:studio.works[0].title, path:'/shop/rift', art:0},
    {title:en?'The bench':'Tezgâh',path:'/journal#bench',image:'bench'},
    {title:studio.works[1].title,path:'/shop/rest',art:1},
    {title:en?'Surface':'Yüzey',path:'/journal#surface',image:'surface'},
    {title:studio.works[2].title,path:'/shop/folio',art:2},
    {title:en?'Polishing':'Cila',path:'/journal#story',image:'story'},
  ];
  const pan=(dx:number,dy:number)=>setView(v=>({
    zoom:v.zoom,x:wrap(v.x+dx/v.zoom,3),y:wrap(v.y+dy/v.zoom,2),
  }));
  function move(e:PointerEvent<HTMLDivElement>) {
    const points=touches.current;
    const prev=points.get(e.pointerId);
    if(!prev) return;
    const next={x:e.clientX,y:e.clientY};
    const dx=next.x-prev.x, dy=next.y-prev.y;
    if(!moved.current && Math.hypot(dx,dy)<5) return;
    moved.current=true;
    const map=e.currentTarget;
    const tile=map.querySelector('a');
    if(!tile) return;
    const w=tile.offsetWidth, h=tile.offsetHeight;
    if(!w || !h) return;
    points.set(e.pointerId,next);
    const other=Array.from(points.values()).find(point=>point!==next);
    if(!other) return pan(dx/w,dy/h);

    const before=Math.hypot(prev.x-other.x,prev.y-other.y);
    const after=Math.hypot(next.x-other.x,next.y-other.y);
    if(before<2 || after<2) return;
    const rect=map.getBoundingClientRect();
    const mx=(prev.x+other.x-rect.width)/2-rect.left;
    const my=(prev.y+other.y-rect.height)/2-rect.top;
    // Preserve the world point under the midpoint as both fingers move.
    setView(v=>{
      const scale=clamp(v.zoom*after/before);
      return {
        zoom:scale,
        x:wrap(v.x+((mx+dx/2)/scale-mx/v.zoom)/w,3),
        y:wrap(v.y+((my+dy/2)/scale-my/v.zoom)/h,2),
      };
    });
  }
  function end(e:PointerEvent<HTMLDivElement>){
    touches.current.delete(e.pointerId);
  }
  const render=(index:number)=>{
    const item=entries[index];
    return <>
      {'art' in item && item.art!==undefined
        ? <Art studio={studio} index={item.art}/>
        : <Image width={1122} height={1402} src={'/studios/vera-'+item.image+'.webp'} unoptimized alt="" draggable={false}/>}
      <span className="label"><b>0{index+1}</b>　{item.title} ↗</span>
    </>;
  };
  return <section className="vn-archive">
    <div className="vn-tools">
      <h1>{en?'Archive':'Arşiv'} <sup>06</sup></h1>
      <button className="label" onClick={()=>{touches.current.clear();setList(!list)}}>{list?(en?'Canvas':'Tuval'):(en?'List view':'Liste görünümü')} ↗</button>
    </div>
    {list ? <div className="vn-list">{entries.map((entry,i)=>
      <Link key={entry.path} href={base+entry.path}>{render(i)}</Link>)}</div> : <>
      <div className="vn-map" role="group" aria-label={en?'Drag, pinch to zoom or use arrow keys. For keyboard links choose List view.':'Sürükleyin, iki parmakla yakınlaştırın veya ok tuşlarını kullanın. Bağlantılar için liste görünümünü seçin.'}
        tabIndex={0}
        onPointerDown={e=>{
          const points=touches.current;
          if(e.button!==0 || points.size>=2) return;
          moved.current=points.size>0;
          points.set(e.pointerId,{x:e.clientX,y:e.clientY});
          (e.target as Element).setPointerCapture(e.pointerId);
        }}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onLostPointerCapture={end}
        onClickCapture={e=>{if(moved.current && e.detail){e.preventDefault();e.stopPropagation()}}}
        onKeyDown={e=>{
          const delta:Record<string,number[]>={ArrowUp:[0,0.5],ArrowDown:[0,-0.5],ArrowLeft:[0.5,0],ArrowRight:[-0.5,0]};
          if(delta[e.key]){e.preventDefault();pan(delta[e.key][0],delta[e.key][1])}
        }}>
        {/* A repeating 3 × 2 field. Wrap the coordinates instead of growing the DOM. */}
        <div className="vn-field" style={{transform:`scale(${zoom}) translate(${x*100}%,${y*100}%)`}}>
        {Array.from({length:63},(_,k)=>{
          const x=k%9-4, y=Math.floor(k/9)-3;
          const i=((x%3+3)%3)+Math.abs(y%2)*3;
          return <Link key={k} href={base+entries[i].path} draggable={false} tabIndex={-1}
            prefetch={false} aria-hidden="true"
            style={{transform:`translate(${x*100-50}%,${y*100-50}%)`}}>
            {render(i)}
          </Link>;
        })}
        </div>
      </div>
      <div className="vn-tools label">
        <span>{en?'Drag · Pinch to zoom':'Sürükle · İki parmakla büyüt'}</span>
        <div>
          <button aria-label={en?'Zoom out':'Uzaklaştır'} disabled={zoom<=0.75} onClick={()=>setView(v=>({...v,zoom:clamp(v.zoom-.25)}))}>−</button>
          <button aria-label={en?'Reset':'Sıfırla'} onClick={()=>{setView({zoom:1,x:0,y:0})}}>{Math.round(zoom*100)}%</button>
          <button aria-label={en?'Zoom in':'Yakınlaştır'} disabled={zoom>=2} onClick={()=>setView(v=>({...v,zoom:clamp(v.zoom+.25)}))}>+</button>
        </div>
      </div>
    </>}
  </section>;
}
