'use client';

import {useEffect,useRef} from 'react';
import {readStoredConsent} from '@/lib/consent';

function count(id?:number){
  const choice=readStoredConsent();
  if(!choice?.analytics||(id&&!choice.ads))return;
  const headers=new Headers({'x-lvr-analytics':'yes','x-lvr-event':id?'visible':'wa_service'});
  if(id){
    headers.set('x-lvr-ads','yes');
    headers.set('x-lvr-banner',String(id));
  }
  void fetch('/api/interaction',{headers,method:'POST',referrerPolicy:'no-referrer',
    credentials:'omit',keepalive:true}).catch(()=>null);
}

export function AlertLink({href}:{href:string}){
  return <a href={href} rel="noreferrer" onClick={()=>count()}>Elegí recibir avisos de servicios en el canal de WhatsApp</a>;
}

export function VisibleAd({id}:{id:number}){
  const marker=useRef<HTMLSpanElement>(null);
  useEffect(()=>{
    const image=marker.current?.parentElement?.querySelector('img');
    if(!image||!('IntersectionObserver' in window))return;
    let visible=false;
    let done=false;
    let timer:number|undefined;
    function check(){
      window.clearTimeout(timer);
      if(!done&&visible&&image?.complete&&image.naturalWidth&&document.visibilityState==='visible'){
        timer=window.setTimeout(()=>{
          if(document.visibilityState==='visible'&&visible&&!done){
            done=true;
            count(id);
          }
        },1000);
      }
    }
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        visible=entry.isIntersecting&&entry.intersectionRatio>=0.5;
        check();
      }
    },{threshold:[0,0.5]});
    observer.observe(image);
    image.addEventListener('load',check);
    document.addEventListener('visibilitychange',check);
    return ()=>{
      observer.disconnect();
      window.clearTimeout(timer);
      image.removeEventListener('load',check);
      document.removeEventListener('visibilitychange',check);
    };
  },[id]);
  return <span hidden ref={marker}/>;
}
