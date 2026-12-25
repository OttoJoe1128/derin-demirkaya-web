'use client';

import {useLayoutEffect,useRef,useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type {NoirProps} from './NoirArchive';

const ids=['cover','contents','bench','story','surface'];
const times=['07:10','12:40','18:25'];

function canScroll(el:HTMLElement,delta:number){
  return delta>0?el.scrollTop+el.clientHeight<el.scrollHeight-2:el.scrollTop>2;
}

export function NoirJournal({studio,base,en}:NoirProps) {
  const l=en?1:0;
  const chapters=[
    {
      id:'bench', title:en?'Before the first strike':'İlk vuruştan önce',
      text:en?'I leave three pieces of metal on the bench overnight. In the morning, the window casts one long shadow across them. I move each piece until the shadows touch. That is where Rest begins.':'Gece tezgâhta üç metal parçası bırakıyorum. Sabah pencerenin uzun gölgesi üçünün üzerinden geçiyor. Gölgeleri birbirine değene kadar parçaları oynatıyorum. Rest böyle başlıyor.',
      work:studio.works[1], alt:en?'Morning light on the workshop bench':'Atölye tezgâhında sabah ışığı',
    },
    {id:'story',title:studio.headline[l],text:studio.story[l],work:studio.works[0],alt:en?'Polishing the inside of a cast band':'Döküm halkanın iç yüzeyinin cilalanması'},
    {
      id:'surface',title:en?'A line of light':'Bir çizgi ışık',
      text:en?'In the polished strip I see the window twice. Once in the metal and once along its edge. I cut a thin sheet, then a second one, and turn them a few degrees apart. In Folio that sliver of daylight becomes a whole fan.':'Cilalı şeritte pencereyi iki kez görüyorum. Bir kez metalin içinde, bir kez de kenarında. İnce bir levha kesiyorum, sonra bir tane daha. Aralarında birkaç derecelik açı bırakıyorum. Folio’da o ince gün ışığı çizgisi bir yelpazeye dönüşüyor.',
      work:studio.works[2],alt:en?'A window reflected in polished silver':'Parlatılmış gümüşte pencere yansıması',
    },
  ];
  const [page,setPage]=useState(0);
  const book=useRef<HTMLElement>(null);
  const touch=useRef<{x:number;y:number}|null>(null);
  const scrollRoom=useRef({up:false,down:false});
  const t=(tr:string,english:string)=>en?english:tr;
  const titles=[t('Kapak','Cover'),t('İçindekiler','Contents'),...chapters.map(c=>c.title)];

  function turn(next:number){
    if(next<0 || next>=ids.length || next===page) return;
    setPage(next);
    history.replaceState(history.state,'','#'+ids[next]);
    const reader=book.current!;
    if(reader.querySelector('.vn-pages')?.contains(document.activeElement)) reader.focus({preventScroll:true});
    reader.querySelectorAll('.vn-page')[next].scrollTop=0;
  }
  useLayoutEffect(()=>{
    const reader=book.current!;
    const sync=()=>{
      const i=ids.indexOf(location.hash.slice(1));
      setPage(Math.max(i,0));
    };
    sync();
    window.addEventListener('hashchange',sync);
    window.addEventListener('popstate',sync);
    let last=0,delta=0,used=false;
    function wheel(e:WheelEvent){
      if(e.ctrlKey || e.metaKey) return;
      const panel=reader.querySelector<HTMLElement>('.vn-page:not([inert])');
      if(!panel) return;
      const vertical=Math.abs(e.deltaY)>=Math.abs(e.deltaX);
      const amount=vertical?e.deltaY:e.deltaX;
      const now=performance.now();
      if(now-last>190){used=false;delta=0}
      last=now;
      if(vertical && canScroll(panel,amount)){used=true;return}
      e.preventDefault();
      if(used) return;
      delta+=amount*(e.deltaMode?40:1);
      if(Math.abs(delta)>32){
        used=true;
        reader.querySelector<HTMLButtonElement>(delta>0?'.vn-next':'.vn-prev')?.click();
      }
    }
    function key(e:KeyboardEvent){
      if(e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if(document.activeElement!==document.body && !reader.contains(document.activeElement)) return;
      const step=['ArrowRight','PageDown','ArrowDown'].includes(e.key)?1:['ArrowLeft','PageUp','ArrowUp'].includes(e.key)?-1:0;
      if(!step) return;
      e.preventDefault();
      const panel=reader.querySelector<HTMLElement>('.vn-page:not([inert])');
      if(panel && (e.key==='ArrowUp'||e.key==='ArrowDown') && canScroll(panel,step)){
        panel.scrollBy({top:step*80});
        return;
      }
      reader.querySelector<HTMLButtonElement>(step>0?'.vn-next':'.vn-prev')?.click();
    }
    window.addEventListener('keydown',key);
    reader.addEventListener('wheel',wheel,{passive:false});
    return ()=>{
      window.removeEventListener('keydown',key);
      reader.removeEventListener('wheel',wheel);
      window.removeEventListener('hashchange',sync);
      window.removeEventListener('popstate',sync);
    };
  },[]);
  return <article className="vn-journal" ref={book} tabIndex={-1} aria-label={studio.issue}
    onClick={e=>{
      const a=(e.target as Element).closest('a[href^="#"]');
      if(!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      turn(ids.indexOf(a.getAttribute('href')!.slice(1)));
    }}>
    <div className="vn-pages"
      onTouchStart={e=>{
        const p=e.touches[0];
        touch.current=e.touches.length===1?{x:p.clientX,y:p.clientY}:null;
        const el=e.currentTarget.querySelectorAll<HTMLElement>('.vn-page')[page];
        scrollRoom.current={up:canScroll(el,-1),down:canScroll(el,1)};
      }}
      onTouchCancel={()=>{touch.current=null}}
      onTouchEnd={e=>{
        if(!touch.current) return;
        const p=e.changedTouches[0];
        const dx=touch.current.x-p.clientX,dy=touch.current.y-p.clientY;
        touch.current=null;
        if(Math.abs(dx)>Math.abs(dy) && Math.abs(dx)>42) turn(page+Math.sign(dx));
        else if(Math.abs(dy)>52 && !(dy>0?scrollRoom.current.down:scrollRoom.current.up)) turn(page+Math.sign(dy));
      }}>
      <div className="vn-roll" style={{transform:'translateX('+(-page*100)+'%)'}}>
        <div id="cover" className="vn-page vn-cover" inert={page!==0}>
          <div className="label" lang="en">{studio.name}　/　VOL. 01</div>
          <h1 lang="en">{studio.issue==='Material Memory'?<>Material<br/>Memory</>:studio.issue}</h1>
          <div className="vn-prologue">
            <p>{t('Bir pencere, üç heykel. Metalin üzerinde bir günün izi.','One window, three sculptures. A day traced across metal.')}</p>
            <a className="label action" href="#contents">{titles[1]} →</a>
          </div>
        </div>
        <div id="contents" className="vn-page vn-index" inert={page!==1}>
          <div className="label">{studio.issue}　/　01</div>
          <h2>{titles[1]}</h2>
          {chapters.map((c,i)=><a key={c.id} href={'#'+c.id}>
            <Image src={'/studios/vera-'+c.id+'.webp'} unoptimized alt="" width={1122} height={1402}/>
            <span><small className="label">{times[i]}　/　{c.work.title}</small>{c.title}</span>
            <span>↗</span>
          </a>)}
          <Link className="label" href={base+'/about#interview'}>{t('Vera ile söyleşi','Interview with Vera')} ↗</Link>
        </div>
        {chapters.map((c,i)=><section id={c.id} className="vn-page vn-spread" key={c.id} inert={page!==i+2}>
          <figure>
            <Image src={'/studios/vera-'+c.id+'.webp'} width={1122} height={1402} unoptimized alt={c.alt}/>
            <figcaption className="label">{times[i]}　/　{c.work.title}</figcaption>
          </figure>
          <div>
            <span className="label">{t('Atölye notu','Studio note')}　/　0{i+1}</span>
            <h2>{c.title}</h2>
            <p>{c.text}</p>
            <Link className="action label" href={base+'/shop/'+c.work.slug}>{t('Esere git','View work')} · <span lang="en">{c.work.title}</span> ↗</Link>
            {i===2 && <Link className="label vn-archive-link" href={base+'/archive'}>{t('Arşiv','Archive')} ↗</Link>}
          </div>
        </section>)}
      </div>
    </div>
    <div className="vn-reader label">
      <button className="vn-prev" aria-label={t('Önceki sayfa','Previous page')} disabled={!page} onClick={()=>turn(page-1)}>←</button>
      <div aria-live="polite" aria-atomic="true">0{page+1} / 05　<span>{titles[page]}</span></div>
      <div className="vn-tabs">{ids.map((id,i)=><button key={id} aria-label={titles[i]} aria-current={i===page?'page':undefined} onClick={()=>turn(i)}/>)}</div>
      <button className="vn-next" aria-label={page===4?titles[0]:t('Sonraki sayfa','Next page')} onClick={()=>turn((page+1)%5)}>{page===4?'↺':'→'}</button>
    </div>
  </article>;
}
