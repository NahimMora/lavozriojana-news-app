import {loadTs} from './helpers/load-ts.mjs';
import {randomUUID} from 'node:crypto';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const db=new URL(process.env.DATABASE_URL);
assert.equal(db.host,'127.0.0.1:49389');
assert.equal(db.pathname,'/lvr_qa');
assert.equal(process.env.LVR_MYSQL_QA,'isolated');
const {prisma}=await loadTs('lib/prisma.ts');
const {importArticle,confirm,fingerprint,vote}=await loadTs('lib/import-v2.ts');
const {valid,invalid}=JSON.parse(readFileSync('docs/refactor/evidence/high-final/contract-v2.json'));
const proof=({externalId,revision,digest})=>({externalId,revision,digest});
const unique=(obj,id=randomUUID())=>{
  const article={...obj.article,title:obj.article.title+' '+id,sourceUrl:'https://example.org/'+id};
  return {...obj,externalId:id,article,digest:fingerprint(article)};
};
if(process.argv[2]==='views'){
 const {recordPostView}=await loadTs('lib/analytics.ts');
 const headers=new Headers({'user-agent':'QA navegador','x-real-ip':'192.0.2.5',
    'x-lvr-analytics':'yes','x-lvr-source':'instagram'});
 const start=performance.now();
 const result=await Promise.all(Array.from({length:4},()=>recordPostView(Number(process.argv[3]),headers)));
 console.log(JSON.stringify({count:result.filter(Boolean).length,ms:Math.round(performance.now()-start)}));
}else if(process.argv[2]==='c3'){
 const {GET}=await loadTs('app/api/private/stats/posts/route.ts');
 const {params}=JSON.parse(readFileSync(0,'utf8'));
 const res=await GET(new Request('https://example.org/api/private/stats/posts?'+new URLSearchParams(params),
    {headers:{'x-api-key':process.env.WEB_STATS_READ_KEY}}));
 console.log(JSON.stringify([res.status,await res.json()]));
}else if(process.argv[2]==='request'){
 const {POST}=await loadTs('app/api/private/import-v2/route.ts');
 const json=JSON.parse(readFileSync(0,'utf8'));
 const key=json.article?process.env.EDITORIAL_IMPORT_KEY:process.env.EDITORIAL_CONFIRM_KEY;
 const res=await POST(new Request('https://example.org/api/private/import-v2',{method:'POST',
   headers:{'content-type':'application/json','x-api-key':key},body:JSON.stringify(json)}));
 console.log(JSON.stringify([res.status,await res.json()]));
}else if(process.argv[2]){
 const row=await importArticle(unique(valid,process.argv[2]));
 console.log(JSON.stringify(row));
}else{
 await prisma.author.upsert({where:{slug:'qa'},create:{slug:'qa',name:'QA'},update:{}});
 await prisma.category.upsert({where:{slug:'sociedad'},create:{slug:'sociedad',name:'Sociedad'},update:{}});
 assert.equal(fingerprint(valid.article),valid.digest);
 for(const bad of invalid)await assert.rejects(importArticle(bad));
 process.env.EDITORIAL_CONFIRM_KEY=randomUUID();
 process.env.EDITORIAL_IMPORT_KEY=randomUUID();
 process.env.RELEASE_SHA='a'.repeat(40);
 const version=await loadTs('app/api/private/version/route.ts');
 const checkVersion=key=>version.GET(new Request('https://example.org/api/private/version',
     {headers:{'x-api-key':key}}));
 assert.equal(checkVersion(process.env.EDITORIAL_IMPORT_KEY).status,403);
 const response=checkVersion(process.env.EDITORIAL_CONFIRM_KEY);
 assert.equal(response.status,200);
 assert.match(response.headers.get('cache-control'),/no-store/);
 assert.equal((await response.json()).data.sha,process.env.RELEASE_SHA);
 const clash=unique(valid);
 const contenders=await Promise.allSettled([clash,{...clash,externalId:randomUUID()}].map(x=>importArticle(x)));
 assert.equal(contenders.filter(x=>x.status==='fulfilled').length,1);
 assert.equal(await prisma.post.count({where:{sourceUrl:clash.article.sourceUrl}}),1);
 const a=unique(valid);
 const workers=await Promise.all([1,2].map(()=>promisify(execFile)(process.execPath,[process.argv[1],a.externalId])));
 const pair=workers.map(r=>JSON.parse(r.stdout.trim().split('\n').at(-1)));
 assert.deepEqual(pair.map(x=>x.replay).sort(),[false,true]);
 assert.equal(pair[0].data.id,pair[1].data.id);
 assert.equal(await prisma.post.count({where:{sourceUrl:a.article.sourceUrl}}),1);
 await assert.rejects(importArticle({...a,externalId:randomUUID()}));
 const item=await confirm(proof(a));
 assert.equal(item.id,pair[0].data.id);
 process.env.ANALYTICS_SALT=randomUUID();
 const batch=await Promise.all(Array.from({length:3},()=>promisify(execFile)(process.execPath,
   [process.argv[1],'views',String(item.id)])));
 const counts=batch.map(r=>JSON.parse(r.stdout.trim().split('\n').at(-1)));
 assert.equal(counts.reduce((n,b)=>n+b.count,0),1);
 assert.equal(await prisma.pageView.count({where:{postId:item.id,trafficSource:'instagram'}}),1);
 assert.equal((await prisma.post.findUniqueOrThrow({where:{id:item.id}})).viewCount,1);
 console.log('3 procesos, 12 eventos, 1 vista. Duración por lote (ms)',counts.map(b=>b.ms));
 const article={...a.article,title:'La actividad se postergó'};
 const change={...a,article,digest:fingerprint(article)};
 await assert.rejects(importArticle(change));
 const next={...change,revision:2,expectedRevision:1,reason:'correction'};
 assert.equal((await importArticle(next)).data.slug,item.slug);
 await assert.rejects(importArticle(a));
 await assert.rejects(confirm(proof(a)));
 const broken=unique(valid);
 broken.article.sources=[{url:'https://example.org',name:'x'.repeat(301),type:'DOCUMENTO'}];
 broken.digest=fingerprint(broken.article);
 await assert.rejects(importArticle(broken));
 assert.equal(await prisma.post.count({where:{sourceUrl:broken.article.sourceUrl}}),0);
 const pilot=JSON.parse(readFileSync('docs/refactor/evidence/pilot.synthetic.json'));
 delete pilot.metadata.externalId;
 const draft=unique({...valid,article:pilot});
 draft.article.sources[0].url=draft.article.sourceUrl;
 draft.digest=fingerprint(draft.article);
 assert.equal((await importArticle(draft)).data.status,'DRAFT');
 const review={...proof(draft),decision:'rejected'};
 await vote(review,'qa');
 await assert.rejects(vote({...review,decision:'approved'},'other'));
 draft.article.title+=' editado';
 const edited={...draft,digest:fingerprint(draft.article),revision:2,expectedRevision:1,reason:'correction'};
 await importArticle(edited);
 await assert.rejects(vote(review,'qa'));
 const results=await Promise.allSettled(['first','second'].map(actor=>vote({...proof(edited),decision:'approved'},actor)));
 assert.equal(results.filter(x=>x.status==='fulfilled').length,1);
 console.log('OK concurrencia, confirmación, CAS, rechazo, edición, voto y rollback');
}
await prisma.$disconnect();
