// Solo esquemas sintéticos aislados. Los dos lotes vienen del emisor Python.
import {loadTs} from './helpers/load-ts.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {randomUUID,createHash} from 'node:crypto';
const db=new URL(process.env.DATABASE_URL);
assert.equal(db.host,'127.0.0.1:49389');
assert.equal(db.pathname,'/lvr_qa');
assert.equal(process.env.LVR_MYSQL_QA,'isolated');
const folder=process.argv[2];
const read=name=>JSON.parse(readFileSync(folder+'/'+name+'.json','utf8'));
const before=read('control'), after=read('candidate');
const {prisma}=await loadTs('lib/prisma.ts');
const {fingerprint}=await loadTs('lib/import-v2.ts');
const {POST}=await loadTs('app/api/private/import-v2/route.ts');
const admin=await loadTs('app/api/admin-lite/route.ts');
const {GET}=await loadTs('app/api/public/posts/[slug]/route.ts');
const {createPost}=await loadTs('lib/post-mutations.ts');
const {postCreateSchema}=await loadTs('lib/schemas.ts');
const origin='https://example.org';
const reader=randomUUID(),writer=randomUUID(),secret=randomUUID();
Object.assign(process.env,{IMPORT_V2_ENABLED:'true',EDITORIAL_IMPORT_KEY:writer,EDITORIAL_CONFIRM_KEY:reader,
  ADMIN_SESSION_ENABLED:'true',ADMIN_SESSION_SECRET:randomUUID(),ADMIN_ORIGIN:origin,
  ADMIN_IDENTITIES_JSON:JSON.stringify([{id:'qa-rev',role:'reviewer',digest:createHash('sha256').update(secret).digest('hex')}])});
const submit=(body,key)=>POST(new Request(origin+'/api/private/import-v2',{method:'POST',
  headers:{'content-type':'application/json','x-api-key':key},body:JSON.stringify(body)}));
const panel=(data,cookie='')=>admin.POST(new Request(origin+'/api/admin-lite',{method:'POST',
  headers:{'content-type':'application/json',origin,cookie},body:JSON.stringify(data)}));
const api=slug=>GET(new Request(origin+'/api/public/posts/'+slug),{params:Promise.resolve({slug})});
const {articlePartsForDisplay}=await loadTs('lib/article-html.ts');
const fixture={title:'Titular',contentHtml:'<p>Texto de la nota.</p>',contentText:'Texto de la nota.',
               excerpt:'Bajada con un dato adicional.',metadata:{importV2:true}};
assert.equal(articlePartsForDisplay(fixture,true).restHtml,fixture.contentHtml);
assert.equal(articlePartsForDisplay({...fixture,excerpt:'Texto de la nota'},true).restHtml,'');
assert.equal(articlePartsForDisplay(fixture,false).restHtml,'');
assert.equal(articlePartsForDisplay({...fixture,metadata:null},true).restHtml,'');
const log=[];
try{
 for(let n=0;n<6;n++){
  const row=after[n], control=before[n], body=row.wire;
  const {externalId,revision,digest,article}=body;
  assert.equal(fingerprint(article),digest);
  const proof={externalId,revision,digest};
  const response=await submit(body,writer);
  assert.ok([200,201].includes(response.status),'Caso '+row.id+' HTTP '+response.status);
  const post=(await response.json()).data;
  assert.deepEqual((await (await submit(proof,reader)).json()).data,post);
  assert.equal((await submit({...proof,digest:'0'.repeat(64)},reader)).status,409);
  const saved=await prisma.post.findUniqueOrThrow({where:{id:post.id}});
  assert.equal(saved.metadata.externalId,externalId);
  if(n===2)assert.deepEqual(saved.metadata.guide,article.metadata.guide);
  if(n===5){
   assert.deepEqual(saved.metadata.editorialV1,article.metadata.editorialV1);
   if(post.status==='DRAFT'){
    assert.equal((await api(post.slug)).status,404);
    const auth=await panel({action:'login',id:'qa-rev',role:'reviewer',secret});
    const cookie=auth.headers.get('set-cookie').split(';')[0];
    const preview=(await (await panel({action:'preview',externalId},cookie)).json()).data;
    assert.equal(preview.fingerprint,digest);
    assert.equal(preview.content,saved.contentText);
    assert.equal(preview.metadata.editorialV1.denominator,4);
    const decide=r=>panel({action:'vote2',vote:{...proof,revision:r,decision:'approved'}},cookie);
    assert.equal((await decide(revision+1)).status,409);
    assert.equal((await decide(revision)).status,200);
    console.log('Borrador invisible, preview, voto obsoleto denegado y revisión exacta OK');
   }
  }
  const pub=await api(post.slug);
  assert.equal(pub.status,200);
  const data=(await pub.json()).data;
  assert.equal(data.title,article.title);
  assert.doesNotMatch(JSON.stringify(data),/externalId|editorial_card|revisionDigest|sourceRevision|factRefs|metadata/);
  const oldUrl='https://example.org/control/'+row.id+'/'+fingerprint([control.headline,control.html]).slice(0,12);
  const other=await prisma.post.findFirst({where:{sourceUrl:oldUrl}}) || await createPost(postCreateSchema.parse({
    title:control.headline,excerpt:control.excerpt,contentHtml:control.html,status:'published',
    sourceUrl:oldUrl,sourceName:'Fuente de prueba',categorySlug:article.categorySlug,
    publishedAt:new Date('2026-01-01T00:00:00Z')}));
  assert.equal(other.title,control.headline);
  log.push([other.slug,post.slug]);
 }
 console.log(JSON.stringify(log));
}finally{
 await prisma.$disconnect();
}
