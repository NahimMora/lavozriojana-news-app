'use client';

import Image from 'next/image';
import {useState} from 'react';

export function SideThumbnail({src}:{src:string}){
  const [failed,setFailed]=useState('');
  if(failed===src)return <span className="image-unavailable" aria-hidden="true">LVR</span>;
  return <Image src={src} alt="" fill sizes="62px" onError={()=>setFailed(src)}/>;
}
