import {loadTs} from './helpers/load-ts.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const db=new URL(process.env.DATABASE_URL);
assert.equal(db.host,'127.0.0.1:49389');
assert.equal(db.pathname,'/lvr_qa');
assert.equal(process.env.LVR_MYSQL_QA,'isolated');
const {prisma}=await loadTs('lib/prisma.ts');
const {importArticle,fingerprint}=await loadTs('lib/import-v2.ts');
const input=JSON.parse(readFileSync(0,'utf8'));
const {externalId}=input.metadata;
delete input.metadata.externalId;
input.authorSlug='qa';
const {data}=await importArticle({version:2,externalId,expectedRevision:0,revision:1,
  digest:fingerprint(input),article:input,reason:'initial'});
assert.equal(data.status,'DRAFT');
const {Evidence}=await loadTs('components/news/Evidence.tsx');
const {renderToStaticMarkup}=await import('react-dom/server');
assert.match(renderToStaticMarkup(Evidence(input)),/Total analizado/);
const source='https://example.org/documento';
for(const [slug,title,guide] of [
 ['agenda','Cómo pedir turno en el centro barrial',{kind:'service',impact:'El registro abre este jueves. Podés hacer el trámite en una sola visita.',
  items:['Acercate de 9 a 13 al centro barrial.','Presentá tu documento.','Retirá la ficha en recepción.'],contribution:'El aviso detalla los requisitos y la franja de atención.'}],
 ['senda','El recorrido por la sierra todavía no tiene fecha de apertura',{kind:'followup',impact:'La reserva será obligatoria. Por ahora no se habilitaron turnos.',
  items:['Primera etapa · Se delimitó el sendero.','Segunda etapa · Queda pendiente la autorización de apertura.'],contribution:'El acta distingue el trazado de la habilitación.'}],
 ['datos','La biblioteca recuperó 18 de las 24 salas previstas',null]]){
 const metadata=guide?{guide:{...guide,url:source,version:1}}:{editorialV1:{...input.metadata.editorialV1,
  dataset:'Registro simulado de salas · 2026',numerator:18,denominator:24,unit:'salas',contribution:'Avance de la reapertura',
  method:'Contamos una sola vez cada sala habilitada en el registro municipal ficticio.',limits:'La habilitación no informa la capacidad ni los horarios.'}};
 const excerpt=guide?.impact||'La sede reabrió tres de cada cuatro salas. Seis permanecen cerradas.';
 const contentHtml='<p>'+excerpt+'</p><p>'+(guide?guide.items.join(' '):'La actividad vuelve por etapas. Antes de viajar, verificá los horarios de cada sala.')+'</p>';
 const record={title,excerpt,contentHtml,contentText:excerpt,metadata:{...metadata,internal:{marker:'QA_PRIVATE_SENTINEL'}},
  categoryId:(await prisma.category.findUniqueOrThrow({where:{slug:'sociedad'}})).id,
  authorId:(await prisma.author.findUniqueOrThrow({where:{slug:'qa'}})).id,status:'PUBLISHED',publishedAt:new Date('2026-01-10')};
 await prisma.post.upsert({where:{slug:'ejemplo-'+slug},update:record,create:{...record,slug:'ejemplo-'+slug,
  sources:{create:{name:'Documento de ejemplo',url:source,type:'DOCUMENTO',order:0}}}});
}
console.log('Borrador privado verificado. Tres páginas sintéticas locales.');
await prisma.$disconnect();
