'use client';

import {useRef, useState, type PointerEvent} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {Art} from './Art';
import type {Studio} from '@/lib/studios';

export interface NoirProps {studio:Studio; base:string; en:boolean}

const wrap = (value:number, period:number) =>
  value - period * Math.floor(value / period + 0.5);

export function NoirArchive({studio,base,en}:NoirProps) {
  const [list,setList] = useState(false);
  const [zoom,setZoom] = useState(1);
  const [offset,setOffset] = useState({x:0,y:0});
  const drag = useRef<{id:number;x:number;y:number}|null>(null);
  const moved = useRef(false);
  const entries = [
    {title:'Rift', path:'/shop/rift', art:0},
    {title:en?'The bench':'Tezgâh',path:'/journal#bench',image:'bench'},
    {title:'Rest',path:'/shop/rest',art:1},
    {title:en?'Surface':'Yüzey',path:'/journal#surface',image:'surface'},
    {title:'Folio',path:'/shop/folio',art:2},
    {title:en?'Polishing':'Cila',path:'/journal#story',image:'story'},
  ];
  const pan = (dx:number,dy:number) => setOffset(o=>({
    x:wrap(o.x+dx/zoom,3), y:wrap(o.y+dy/zoom,2)
  }));
  function move(e:PointerEvent<HTMLDivElement>) {
    const start=drag.current;
    if (!start || start.id!==e.pointerId) return;
    const dx=e.clientX-start.x, dy=e.clientY-start.y;
    if (!moved.current && Math.hypot(dx,dy)<5) return;
    moved.current=true;
    const tile=e.currentTarget.firstElementChild as HTMLElement;
    if (!tile.offsetWidth || !tile.offsetHeight) return;
    pan(dx/tile.offsetWidth,dy/tile.offsetHeight);
    start.x=e.clientX; start.y=e.clientY;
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
      <button className="label" onClick={()=>setList(!list)}>{list?(en?'Canvas':'Tuval'):(en?'List view':'Liste görünümü')} ↗</button>
    </div>
    {list ? <div className="vn-list">{entries.map((entry,i)=>
      <Link key={entry.path} href={base+entry.path}>{render(i)}</Link>)}</div> : <>
      <div className="vn-map" role="group" aria-label={en?'Drag or use arrow keys. For keyboard links choose List view.':'Sürükleyin veya ok tuşlarını kullanın. Bağlantılar için liste görünümünü seçin.'}
        tabIndex={0}
        onPointerDown={e=>{
          if(!e.isPrimary || e.button!==0) return;
          moved.current=false;
          drag.current={id:e.pointerId,x:e.clientX,y:e.clientY};
          (e.target as Element).setPointerCapture(e.pointerId);
        }}
        onPointerMove={move}
        onLostPointerCapture={()=>{drag.current=null}}
        onClickCapture={e=>{if(moved.current && e.detail) e.preventDefault()}}
        onKeyDown={e=>{
          const delta:Record<string,number[]>={ArrowUp:[0,0.5],ArrowDown:[0,-0.5],ArrowLeft:[0.5,0],ArrowRight:[-0.5,0]};
          if(delta[e.key]){e.preventDefault();pan(delta[e.key][0],delta[e.key][1])}
        }}>
        {/* A repeating 3 × 2 field. Wrap the coordinates instead of growing the DOM. */}
        {Array.from({length:63},(_,k)=>{
          const x=k%9-4, y=Math.floor(k/9)-3;
          const i=((x%3+3)%3)+Math.abs(y%2)*3;
          return <Link key={k} href={base+entries[i].path} draggable={false} tabIndex={-1}
            prefetch={false} aria-hidden="true"
            style={{transform:`translate(-50%,-50%) scale(${zoom}) translate(${(x+offset.x)*100}%,${(y+offset.y)*100}%)`}}>
            {render(i)}
          </Link>;
        })}
      </div>
      <div className="vn-tools label">
        <span>{en?'Drag to explore':'Sürükle ve keşfet'} ↔</span>
        <div>
          <button aria-label={en?'Zoom out':'Uzaklaştır'} disabled={zoom<=0.75} onClick={()=>setZoom(zoom-0.25)}>−</button>
          <button aria-label={en?'Reset':'Sıfırla'} onClick={()=>{setZoom(1);setOffset({x:0,y:0})}}>{zoom*100}%</button>
          <button aria-label={en?'Zoom in':'Yakınlaştır'} disabled={zoom>=2} onClick={()=>setZoom(zoom+0.25)}>+</button>
        </div>
      </div>
    </>}
  </section>;
}
