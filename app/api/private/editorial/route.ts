import {hasScope} from '@/lib/auth';
import {jsonOk,jsonError} from '@/lib/http';
import {Conflict,preview,receive,decide} from '@/lib/editorial-review';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const headers = {'Cache-Control':'private, no-store'};

async function handle(request:Request, method:'GET'|'POST'|'PATCH') {
  if (process.env.WEB_EDITORIAL_V1 !== 'true') return jsonError('Deshabilitado',404);
  if (!hasScope(request, method === 'POST' ? 'import' : 'review')) return jsonError('Acceso denegado',403);
  try {
    if (method === 'GET') {
      const data = await preview(new URL(request.url).searchParams.get('externalId') || '');
      return data ? jsonOk(data,{headers}) : jsonError('No encontrado',404);
    }
    if (!request.headers.get('content-type')?.startsWith('application/json')) return jsonError('Formato inválido',415);
    const reader = request.body?.getReader();
    if (!reader) return jsonError('Falta cuerpo');
    const chunks = [];
    let size = 0;
    for (;;) {
      const {done,value} = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 262144) {
        await reader.cancel();
        return jsonError('Cuerpo demasiado grande',413);
      }
      chunks.push(value);
    }
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (method === 'PATCH') return jsonOk(await decide(body,process.env.EDITORIAL_REVIEW_ACTOR || ''),{headers});
    const data = await receive(body);
    return jsonOk(data,{status:data.replay ? 200 : 201,headers});
  } catch (error) {
    if (error instanceof Conflict) return jsonError('Revisión en conflicto',409);
    return jsonError('No se pudo procesar la solicitud',400);
  }
}

export const GET = (request:Request) => handle(request,'GET');
export const POST = (request:Request) => handle(request,'POST');
export const PATCH = (request:Request) => handle(request,'PATCH');
