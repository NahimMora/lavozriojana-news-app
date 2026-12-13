import {AlertLink} from './Interaction';
import React from 'react';
import {guideSchema} from '@/lib/guide';
import {pilotSchema} from '@/lib/schemas';
import {sourceLink} from '@/lib/editorial-output';

export function Evidence({metadata,sources}:{metadata:unknown;sources:{url?:string|null;name:string}[]}){
  if(!metadata||typeof metadata!=='object')return null;
  const raw=metadata as Record<string,unknown>;
  const guide=guideSchema.safeParse(raw.guide);
  const report=pilotSchema.safeParse(raw.editorialV1);
  const source=sources.find(s=>sourceLink(s.url)&&(guide.success?s.url===guide.data.url:true));
  if(!source?.url)return null;
  const cta=process.env.WA_ALERT_CHANNEL;
  if(report.success){
    const data=report.data;
    return <section className="local-evidence" aria-labelledby="local-report">
      <span>DATOS · CÁLCULO DE LA REDACCIÓN</span>
      <h2 id="local-report">{data.contribution}</h2>
      <strong>{data.numerator} de {data.denominator} {data.unit}</strong>
      <div aria-hidden="true" className="local-scale"><div style={{width:(100*data.numerator/data.denominator)+'%'}}/></div>
      <table><caption>{data.dataset}</caption><thead><tr><th scope="col">Medida</th><th scope="col">Cantidad</th></tr></thead>
        <tbody><tr><th scope="row">Cumplen el criterio</th><td>{data.numerator}</td></tr>
        <tr><th scope="row">Total analizado</th><td>{data.denominator}</td></tr></tbody></table>
      <p>{data.method}</p><p><b>Alcance</b> · {data.limits}</p>
      <a href={source.url} rel="noreferrer">{source.name} · consulta del {data.accessedAt.slice(0,10)}</a>
    </section>;
  }
  if(!guide.success)return null;
  const data=guide.data;
  return <section className="local-evidence" aria-labelledby="local-guide">
    <span>{data.kind==='service'?'GUÍA PRÁCTICA':'SEGUIMIENTO'}</span>
    <h2 id="local-guide">Qué cambia</h2><p>{data.impact}</p>
    <ol>{data.items.map((item,i)=><li key={i}>{item}</li>)}</ol>
    <p><a href={source.url} rel="noreferrer">{source.name}</a> · {data.contribution}</p>
    {data.kind==='service'&&cta&&/^https:\/\/whatsapp\.com\/channel\/[a-zA-Z0-9_-]+$/.test(cta)?
      process.env.INTERACTION_COUNTS==='true'?<AlertLink href={cta}/>:<a href={cta} rel="noreferrer">Elegí recibir avisos de servicios en el canal de WhatsApp</a>:null}
  </section>;
}
