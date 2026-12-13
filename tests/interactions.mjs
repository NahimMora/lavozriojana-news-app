import {loadTs} from './helpers/load-ts.mjs';
import assert from 'node:assert/strict';
const db=new URL(process.env.DATABASE_URL);
assert.equal(db.host,'127.0.0.1:49389');
assert.equal(db.pathname,'/lvr_qa');
assert.equal(process.env.LVR_MYSQL_QA,'isolated');
const {prisma}=await loadTs('lib/prisma.ts');
const {POST}=await loadTs('app/api/interaction/route.ts');
const origin='https://example.org';
process.env.NEXT_PUBLIC_SITE_URL=origin;
process.env.INTERACTION_COUNTS='false';
const run=async (headers={})=>(await POST(new Request(origin+'/api/interaction',
 {method:'POST',headers:{origin,'user-agent':'QA navegador','x-lvr-analytics':'yes',
   'x-lvr-event':'wa_service',...headers}}))).status;
try{
 assert.equal(await run(),404);
 process.env.INTERACTION_COUNTS='true';
 assert.equal(await run({'x-lvr-analytics':'no'}),403);
 assert.equal(await run({origin:'https://example.net'}),403);
 assert.equal(await run({'user-agent':'bot'}),403);
 process.env.EDITORIAL_BLOCKS_ENABLED='true';
 process.env.WA_ALERT_CHANNEL='https://whatsapp.com/channel/qa';
 assert.equal(await run({'x-lvr-event':'otra'}),400);
 assert.equal(await run(),204);
 const banner=await prisma.banner.create({data:{name:'QA',slot:'HOME_TOP',imageUrl:origin+'/qa.jpg'}});
 const view={'x-lvr-event':'visible','x-lvr-banner':String(banner.id)};
 assert.equal(await run(view),400);
 view['x-lvr-ads']='yes';
 const batch=await Promise.all(Array.from({length:12},()=>run(view)));
 assert.ok(batch.every(n=>n===204));
 await prisma.banner.update({where:{id:banner.id},data:{isActive:false}});
 assert.equal(await run(view),404);
 const result=await prisma.interactionDay.aggregate({where:{bannerId:banner.id},_sum:{total:true}});
 assert.equal(result._sum.total,12);
 console.log('12/12 concurrentes, consentimiento, origen, bot, catálogo y vigencia OK');
}finally{
 await prisma.$disconnect();
}
