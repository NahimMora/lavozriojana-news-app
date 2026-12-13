import {createHash} from 'node:crypto';
import {z} from 'zod';
import {prisma} from '@/lib/prisma';
import {insertPost,revisePost} from '@/lib/post-mutations';
import {Conflict} from '@/lib/editorial-review';
import {postCreateSchema,pilotSchema} from '@/lib/schemas';
import {guideSchema} from '@/lib/guide';
import {sourceLink} from '@/lib/editorial-output';

const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
const key=z.string().regex(/^[A-Za-z0-9:_-]{1,128}$/);
const version=z.number().int().min(1).max(2147483647);
const receipt=z.object({externalId:key,revision:version,digest:z.string().regex(/^[a-f0-9]{64}$/)}).strict();
const envelope=receipt.extend({version:z.literal(2), expectedRevision:z.number().int().nonnegative(),
  reason:z.enum(['initial','correction','update']),article:z.record(z.string(),z.unknown())});
const identity=(id:string)=>hash('lvr:import:2:'+key.parse(id));

// Solo enteros seguros y claves ASCII. Orden estable incluso con acentos en el valor.
function normal(x:unknown):string {
  if(Array.isArray(x))return '['+x.map(normal).join(',')+']';
  if(x && typeof x==='object'){
    const data=x as Record<string,unknown>;
    return '{'+Object.keys(data).sort().map(k=>{
      if(!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(k))throw new Conflict();
      return JSON.stringify(k)+':'+normal(data[k]);
    }).join(',')+'}';
  }
  if(typeof x==='number'&&!Number.isSafeInteger(x))throw new Conflict();
  return JSON.stringify(x);
}
export const fingerprint=(article:unknown)=>hash(normal(article));

export async function confirm(input:unknown){
  const q=receipt.parse(input);
  const item=await prisma.editorialImport.findUnique({where:{identity:identity(q.externalId)},
    select:{revision:true,fingerprint:true,decision:true,post:{select:{id:true,status:true,slug:true,publishedAt:true}}}});
  if(!item)return null;
  if(item.revision!==q.revision||item.fingerprint!==q.digest)throw new Conflict();
  const {id,status,slug,publishedAt}=item.post;
  if(status==='PUBLISHED'&&(!publishedAt||publishedAt>new Date()||item.decision!=='approved'))throw new Conflict();
  const origin=new URL(process.env.NEXT_PUBLIC_SITE_URL!);
  if(origin.protocol!=='https:'||!slug)throw new Conflict();
  return {...q,version:2,id,status,slug,publishedAt,decision:item.decision,url:origin.origin+'/noticias/'+slug};
}

export async function importArticle(raw:unknown,actor='import',note?:string){
  const body=envelope.parse(raw);
  const {article,externalId,revision,digest,expectedRevision,reason}=body;
  const id=identity(externalId);
  if(fingerprint(article)!==digest||expectedRevision!==revision-1||(reason==='initial')!==(revision===1))throw new Conflict();
  const meta=z.object({editorialV1:pilotSchema.optional(),guide:guideSchema.optional()}).strict().parse(article.metadata||{});
  const draft=!!meta.editorialV1;
  const input=postCreateSchema.strict().parse(article);
  if(meta.guide&&!input.sources?.some(s=>s.url===meta.guide?.url))throw new Conflict();
  if(input.publishedAt||input.slug||input.status!==(draft?'DRAFT':'PUBLISHED')||
     !input.sourceUrl||!sourceLink(input.sourceUrl)||!input.sourceUrl.startsWith('https://')||
     input.sources?.some(s=>!sourceLink(s.url)||!s.url.startsWith('https://'))||
     (draft&&(!input.sources?.some(s=>s.url===input.sourceUrl&&['OFICIAL','DOCUMENTO','ORGANISMO_PUBLICO'].includes(s.type))
       || Date.parse(meta.editorialV1!.accessedAt)>Date.now()||!input.storyKey?.startsWith('event:'))))
    throw new TypeError('Evidencia inválida');
  const data={...input,metadata:{...meta,externalId,importV2:true}};
  const result=async(replay:boolean)=>({replay,data:await confirm({externalId,revision,digest})});
  try{
    const replay=await prisma.$transaction(async tx=>{
      const current=await tx.editorialImport.findUnique({where:{identity:id},include:{post:true}});
      if(current?.revision===revision&&current.fingerprint===digest)return true;
      if(!current){
        if(expectedRevision||await tx.post.findFirst({where:{OR:[
          {metadata:{path:'$.externalId',equals:externalId}},{sourceUrl:input.sourceUrl}
        ]},select:{id:true}}))throw new Conflict();
        const source=new URL(input.sourceUrl!);
        source.hash='';
        await tx.importOrigin.create({data:{source:hash(source.toString()),identity:id}});
        const post=await insertPost(tx,data);
        await tx.editorialImport.create({data:{identity:id,fingerprint:digest,postId:post.id,decision:draft?'pending':'approved'}});
      }else{
        if(current.revision!==expectedRevision||current.post.status!==input.status||
           (current.post.status==='PUBLISHED' && draft)||
           current.post.sourceUrl!==input.sourceUrl||current.fingerprint===digest)throw new Conflict();
        const claim=await tx.editorialImport.updateMany({where:{identity:id,revision:expectedRevision,
          fingerprint:current.fingerprint,decision:current.decision},data:{revision,fingerprint:digest,
          decision:draft?'pending':'approved',reviewer:null,decidedAt:null}});
        if(claim.count!==1)throw new Conflict();
        await revisePost(tx,current.postId,{...data,publishedAt:current.post.publishedAt},true);
      }
      await tx.importRevision.create({data:{identity:id,revision,digest,actor,reason:note||reason,payload:JSON.parse(normal(article))}});
      return false;
    });
    return result(replay);
  }catch(error){
    const existing=await result(true);
    if(existing.data)return existing;
    if(error && typeof error==='object' && 'code' in error && error.code==='P2002')throw new Conflict();
    throw error;
  }
}

export async function vote(raw:unknown,reviewer:string){
  const {externalId,revision,digest,decision}=receipt.extend({decision:z.enum(['approved','rejected'])}).parse(raw);
  const id=identity(externalId);
  const now=new Date();
  await prisma.$transaction(async tx=>{
    const claim=await tx.editorialImport.updateMany({where:{identity:id,revision,fingerprint:digest,decision:'pending'},
      data:{decision,reviewer,decidedAt:now}});
    const item=await tx.editorialImport.findUniqueOrThrow({where:{identity:id}});
    if(!claim.count){
      if(item.revision===revision&&item.fingerprint===digest&&item.decision===decision&&item.reviewer===reviewer)return;
      throw new Conflict();
    }
    if(decision==='approved')await tx.post.update({where:{id:item.postId,status:'DRAFT',publishedAt:null},
      data:{status:'PUBLISHED',publishedAt:now}});
  });
  return confirm({externalId,revision,digest});
}
