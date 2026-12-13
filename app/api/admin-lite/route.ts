import {createHash,randomBytes,createHmac,timingSafeEqual} from 'node:crypto';
import {z} from 'zod';
import {jsonError,jsonOk} from '@/lib/http';
import {prisma} from '@/lib/prisma';
import {preview,decide,Conflict} from '@/lib/editorial-review';
import {limitWeeklyReads} from '@/lib/week';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const cookie = '__Host-lvr-admin';
const attempts = limitWeeklyReads(20);
const headers = {'Cache-Control':'private, no-store'};
import {vote,importArticle,fingerprint} from '@/lib/import-v2';
const roles = ['moderator','reviewer','editor','reader'] as const;
type Role = (typeof roles)[number];

function same(left:string, right:string) {
  const a = Buffer.from(left), b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a,b);
}

// Credenciales aleatorias individuales de 256 bits. Solo se configura su huella.
const accounts=z.array(z.object({id:z.string().regex(/^[a-z0-9_-]{3,48}$/),
  role:z.enum(roles),digest:z.string().regex(/^[a-f0-9]{64}$/)}).strict()).max(64);
const hash=(text:string)=>createHash('sha256').update(text).digest('hex');
const active=new Map<string,number>();
const sign=(id:string,role:Role,stamp:string)=>createHmac('sha256',process.env.ADMIN_SESSION_SECRET!)
  .update(JSON.stringify([id,role,stamp])).digest('hex');

function users(){
  const rows=accounts.parse(JSON.parse(process.env.ADMIN_IDENTITIES_JSON || '[]'));
  const reserved=[process.env.ADMIN_SESSION_SECRET,process.env.EDITORIAL_CONFIRM_KEY,
    process.env.PRIVATE_API_KEY,process.env.EDITORIAL_IMPORT_KEY,process.env.EDITORIAL_REVIEW_KEY,
    process.env.WEB_STATS_READ_KEY].filter(Boolean).map(x=>hash(x!));
  if(rows.some(u=>reserved.includes(u.digest))||new Set(rows.map(u=>u.id)).size!==rows.length||
    new Set(rows.map(u=>u.digest)).size!==rows.length)throw new Error('Configuración inválida');
  return rows;
}

function token(req:Request){
  return req.headers.get('cookie')?.split(';').map(x=>x.trim()).find(x=>x.startsWith(cookie+'='))?.slice(cookie.length+1)||'';
}

function session(req:Request){
  const raw=token(req);
  if((active.get(hash(raw))||0)<=Date.now())return null;
  const [id,nonce,mac]=raw.split('.');
  const user=users().find(u=>u.id===id);
  if(!user||!same(mac,sign(id,user.role,nonce+user.digest)))return null;
  return user;
}

export async function POST(request:Request) {
  const origin = process.env.ADMIN_ORIGIN;
  if (process.env.ADMIN_SESSION_ENABLED !== 'true' || !origin?.startsWith('https://') ||
      (process.env.ADMIN_SESSION_SECRET?.length || 0)<32) return jsonError('Panel deshabilitado',404);
  if (request.headers.get('origin')!==origin || request.headers.get('content-type')!=='application/json')
    return jsonError('Origen no permitido',403);
  try {
    const reader = request.body?.getReader();
    if (!reader) return jsonError('Solicitud vacía');
    const parts = [];
    let size=0;
    for (;;) {
      const {value,done} = await reader.read();
      if (done) break;
      size += value.length;
      if (size>4096) {await reader.cancel();return jsonError('Solicitud demasiado grande',413);}
      parts.push(value);
    }
    const body = JSON.parse(Buffer.concat(parts).toString('utf8'));
    if (body.action==='logout' || body.action==='login') {
      const response = jsonOk({ok:true},{headers});
      let value = '';
      if (body.action==='login') {
        if (!attempts(Date.now())) return jsonError('Demasiados intentos',429);
        const user=users().find(u=>u.id===body.id);
        if(!user||body.role!==user.role||typeof body.secret!=='string'||body.secret.length<32||
           !same(hash(body.secret),user.digest))return jsonError('Acceso denegado',403);
        const nonce=randomBytes(24).toString('hex');
        value=[user.id,nonce,sign(user.id,user.role,nonce+user.digest)].join('.');
        for(const [k,expiry] of active)if(expiry<=Date.now())active.delete(k);
        active.set(hash(value),Date.now()+900000);
      }
      active.delete(hash(token(request)));
      response.cookies.set(cookie,value,{secure:true,httpOnly:true,sameSite:'strict',path:'/',maxAge:value ? 900 : 0});
      return response;
    }
    const account = session(request);
    const role = account?.role;
    if (!role) return jsonError('Sesión vencida',401);
    if (role==='moderator' && body.action==='overview') {
      const [posts,comments,total,publishedPosts,pendingComments,views,activeBanners,phoneLeads,newContactMessages] = await Promise.all([
        prisma.post.findMany({take:8,orderBy:{createdAt:'desc'},select:{id:true,title:true,slug:true,status:true}}),
        prisma.comment.findMany({take:30,where:{status:'PENDING'},orderBy:{createdAt:'desc'},select:{id:true,authorName:true,body:true}}),
        prisma.post.count(),prisma.post.count({where:{status:'PUBLISHED'}}),prisma.comment.count({where:{status:'PENDING'}}),
        prisma.post.aggregate({_sum:{viewCount:true}}),prisma.banner.count({where:{isActive:true}}),
        prisma.phoneLead.count({where:{status:'ACTIVE',consent:true}}),prisma.contactMessage.count({where:{status:'NEW'}})]);
      return jsonOk({posts,comments,stats:{posts:total,publishedPosts,pendingComments,totalViews:views._sum.viewCount || 0,activeBanners,phoneLeads,newContactMessages}},{headers});
    }
    if (role==='moderator' && body.action==='moderate') {
      const id = z.number().int().positive().parse(body.id);
      const status = z.enum(['APPROVED','REJECTED']).parse(body.status);
      const {count} = await prisma.comment.updateMany({where:{id,status:'PENDING'},data:{status}});
      return count===1 ? jsonOk({ok:true},{headers}) : jsonError('El comentario ya cambió',409);
    }
    if (process.env.IMPORT_V2_ENABLED==='true' && account && role!=='moderator') {
      if(body.action==='list'){
        const rows=await prisma.editorialImport.findMany({where:{post:{status:'DRAFT'},decision:'pending'},
          take:50,orderBy:{createdAt:'asc'},select:{revision:true,post:{select:{title:true,metadata:true}}}});
        return jsonOk(rows.map(x=>({title:x.post.title,revision:x.revision,
          externalId:(x.post.metadata as {externalId:string}).externalId})),{headers});
      }
      if(body.action==='vote2' && role==='reviewer')
        return jsonOk(await vote(body.vote,account.id),{headers});
      if(body.action==='preview'||(body.action==='edit' && role==='editor')){
        const key=z.string().regex(/^[a-zA-Z0-9:_-]{1,128}$/).parse(body.externalId);
        const identity=hash('lvr:import:2:'+key);
        const item=await prisma.editorialImport.findUnique({where:{identity},include:{post:{include:{sources:true}}}});
        if(item && item.post.status==='DRAFT'){
          const {post,revision,fingerprint:digest,decision}=item;
          const metadata=post.metadata as {externalId:string;editorialV1:object};
          if(body.action==='edit'){
            if(revision!==body.revision||digest!==body.digest)throw new Conflict();
            const prev=await prisma.importRevision.findUniqueOrThrow({where:{identity_revision:{identity,revision}}});
            const article={...(prev.payload as object),title:z.string().trim().min(8).max(240).parse(body.title)};
            const reason=z.string().trim().min(5).max(160).parse(body.reason);
            const result=await importArticle({article,externalId:key,version:2,digest:fingerprint(article),
              revision:revision+1,expectedRevision:revision,reason:'correction'},account.id,reason);
            return jsonOk(result.data,{headers});
          }
          return jsonOk({v2:true,revision,fingerprint:digest,decision,title:post.title,content:post.contentText,
            sources:post.sources.map(({name,url})=>({name,url})),metadata:{externalId:key,editorialV1:metadata.editorialV1}},{headers});
        }
      }
    }
    if (role==='reviewer' && process.env.WEB_EDITORIAL_V1==='true') {
      if (body.action==='preview') {
        const row = await preview(body.externalId);
        if (!row) return jsonError('Sin borrador',404);
        const {fingerprint,revision,decision,post} = row;
        return jsonOk({fingerprint,revision,decision,title:post.title,content:post.contentText,
          sources:post.sources.map(({name,url})=>({name,url})),metadata:post.metadata},{headers});
      }
      if (body.action==='vote')
        return jsonOk(await decide(body.vote,account!.id),{headers});
    }
    return jsonError('Permiso insuficiente',403);
  } catch(error) {
    return error instanceof Conflict ? jsonError('Revisión en conflicto',409) : jsonError('Operación rechazada');
  }
}
