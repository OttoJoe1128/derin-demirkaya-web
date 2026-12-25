import {useLayoutEffect, useRef} from 'react';

type Flight = {to:string; slug:string; rect:DOMRect; time:number};
let flight:Flight|undefined;
let gallery={list:false,scroll:0,slug:''};

export function returningToPrices(shop:string){
  return flight?.to===shop && gallery.list && performance.now()-flight.time<10000;
}

// Keep geometry only for a direct shop ↔ work navigation in this tab.
export function useNoirFlight(shop:string,slug?:string) {
  const root=useRef<HTMLElement>(null);
  useLayoutEffect(()=>{
    const el=root.current!;
    const path=slug?shop+'/'+slug:shop;
    const art=(id:string)=>el.querySelector<HTMLElement>(
      slug?'.vn-open .sculpture':'a[href="'+shop+'/'+id+'"] .sculpture'
    );
    const incoming=flight;
    flight=undefined;
    let animation:Animation|undefined;
    let frame=0;
    if(incoming?.to===path && performance.now()-incoming.time<10000){
      const target=art(incoming.slug);
      if(target){
        el.dataset.arriving='true';
        const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
        if(motion) target.style.visibility='hidden';
        frame=requestAnimationFrame(()=>{
          window.scrollTo({top:slug?0:gallery.scroll,behavior:'instant'});
          if(!slug && gallery.slug!==incoming.slug){
            target.scrollIntoView({block:'nearest',behavior:'instant'});
          }
          target.style.visibility='';
          const a=incoming.rect,b=target.getBoundingClientRect();
          if(slug) visible=b;
          if(!motion || !a.width || !b.width || a.bottom<0 || a.top>innerHeight) return;
          const dx=a.left-b.left+(a.width-b.width)/2;
          const dy=a.top-b.top+(a.height-b.height)/2;
          animation=target.animate([
            {translate:dx+'px '+dy+'px',scale:String(a.width/b.width)},
            {translate:'0px 0px',scale:'1'}
          ],{duration:slug?710:590,easing:'cubic-bezier(.22,.76,.2,1)'});
          animation.onfinish=remember;
        });
      }
    }
    // Some routers commit a history traversal before the popstate listener runs.
    // Keep the last visible detail bounds for the layout cleanup in that case.
    let visible:DOMRect|undefined;
    function remember(){
      if(!slug || animation?.playState==='running') return;
      const bounds=art(slug)?.getBoundingClientRect();
      if(bounds?.width) visible=bounds;
    }
    remember();
    window.addEventListener('scroll',remember,{passive:true});
    window.addEventListener('resize',remember);
    function capture(to:string){
      if(slug ? to!==shop : !to.startsWith(shop+'/')) return;
      const id=slug || to.slice(shop.length+1);
      const source=art(id);
      if(!source) return;
      if(!slug) gallery={list:!!el.querySelector('.vn-prices'),scroll:window.scrollY,slug:id};
      const rect=source.getBoundingClientRect();
      flight={to,slug:id,rect:rect.width?rect:visible??rect,time:performance.now()};
    }
    function click(event:MouseEvent){
      if(event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link=(event.target as Element).closest('a');
      if(link && link.origin===location.origin) capture(link.pathname);
    }
    const back=()=>capture(location.pathname);
    document.addEventListener('click',click,true);
    window.addEventListener('popstate',back,true);
    return ()=>{
      if(slug && !flight && visible){
        flight={to:shop,slug,rect:visible,time:performance.now()};
      }
      window.removeEventListener('scroll',remember);
      window.removeEventListener('resize',remember);
      document.removeEventListener('click',click,true);
      window.removeEventListener('popstate',back,true);
      cancelAnimationFrame(frame);
      animation?.cancel();
      delete el.dataset.arriving;
      el.querySelectorAll<HTMLElement>('.sculpture').forEach(node=>node.style.visibility='');
    };
  },[shop,slug]);
  return root;
}
