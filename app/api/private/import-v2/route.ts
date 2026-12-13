import {hasScope} from '@/lib/auth';
import {jsonOk,jsonError} from '@/lib/http';
import {Conflict} from '@/lib/editorial-review';
import {importArticle,confirm} from '@/lib/import-v2';
import {ZodError} from 'zod';

export const dynamic='force-dynamic';
const headers={'Cache-Control':'private, no-store'};
export async function POST(req:Request){
  if(process.env.IMPORT_V2_ENABLED!=='true')return jsonError('Deshabilitado',404);
  const read=hasScope(req,'confirm');
  if(!read&&!hasScope(req,'import'))return jsonError('Acceso denegado',403);
  try{
    if(!req.headers.get('content-type')?.startsWith('application/json'))return jsonError('Formato',415);
    const reader=req.body?.getReader();
    if(!reader)return jsonError('Falta cuerpo',400);
    let size=0;
    const parts=[];
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      if((size+=value.length)>262144){await reader.cancel();return jsonError('Límite',413);}
      parts.push(value);
    }
    const body=JSON.parse(Buffer.concat(parts).toString('utf8'));
    if(read){
      const proof=await confirm(body);
      return proof?jsonOk(proof,{headers}):jsonError('Sin evidencia',404);
    }
    const {data,replay}=await importArticle(body);
    return jsonOk(data,{headers,status:replay?200:201});
  }catch(error){
    if(error instanceof Conflict)return jsonError('revision_conflict',409);
    if(error instanceof ZodError||error instanceof SyntaxError||error instanceof TypeError)return jsonError('invalid_contract',400);
    return jsonError('unavailable',503);
  }
}
