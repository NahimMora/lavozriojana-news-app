import {randomBytes,createHmac,timingSafeEqual} from 'node:crypto';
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
const roles = ['moderator','reviewer'] as const;
type Role = (typeof roles)[number];

function same(left:string, right:string) {
  const a = Buffer.from(left), b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a,b);
}

function secret(role:Role) {
  const value = role === 'reviewer' ? process.env.ADMIN_REVIEW_SECRET : process.env.ADMIN_MODERATION_SECRET;
  const keys = [process.env.ADMIN_REVIEW_SECRET,process.env.ADMIN_MODERATION_SECRET,
    process.env.PRIVATE_API_KEY,process.env.EDITORIAL_REVIEW_KEY,process.env.EDITORIAL_IMPORT_KEY,
    process.env.WEB_STATS_READ_KEY,process.env.ADMIN_SESSION_SECRET];
  return value && value.length >= 32 && keys.filter(v=>v===value).length===1 ? value : null;
}

function signed(role:Role, until:string, nonce:string) {
  const body = [role,until,nonce].join('.');
  const mac = createHmac('sha256',process.env.ADMIN_SESSION_SECRET!).update(body).update(secret(role)!).digest('hex');
  return body+'.'+mac;
}

function session(request:Request):Role | null {
  const raw = request.headers.get('cookie')?.split(';').map(v=>v.trim()).find(v=>v.startsWith(cookie+'='))?.slice(cookie.length+1);
  if (!raw) return null;
  const [role,until,nonce] = raw.split('.');
  if ((role!=='moderator' && role!=='reviewer') || !secret(role) || !(Number(until)>Date.now())) return null;
  return same(raw,signed(role,until,nonce)) ? role : null;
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
        const role = z.enum(roles).parse(body.role);
        const expected = secret(role);
        if (!expected || typeof body.secret!=='string' || !same(body.secret,expected)) return jsonError('Acceso denegado',403);
        value = signed(role,String(Date.now()+900000),randomBytes(20).toString('hex'));
      }
      response.cookies.set(cookie,value,{secure:true,httpOnly:true,sameSite:'strict',path:'/',maxAge:value ? 900 : 0});
      return response;
    }
    const role = session(request);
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
    if (role==='reviewer' && process.env.WEB_EDITORIAL_V1==='true') {
      if (body.action==='preview') {
        const row = await preview(body.externalId);
        if (!row) return jsonError('Sin borrador',404);
        const {fingerprint,revision,decision,post} = row;
        return jsonOk({fingerprint,revision,decision,title:post.title,content:post.contentText,
          sources:post.sources.map(({name,url})=>({name,url})),metadata:post.metadata},{headers});
      }
      if (body.action==='vote')
        return jsonOk(await decide(body.vote,process.env.EDITORIAL_REVIEW_ACTOR || ''),{headers});
    }
    return jsonError('Permiso insuficiente',403);
  } catch(error) {
    return error instanceof Conflict ? jsonError('Revisión en conflicto',409) : jsonError('Operación rechazada');
  }
}
