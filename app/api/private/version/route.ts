import {hasScope} from '@/lib/auth';
import {jsonOk,jsonError} from '@/lib/http';
export const dynamic='force-dynamic';
const release=process.env.RELEASE_SHA || '';
const sha=/^[a-f0-9]{40}$/.test(release)?release:null;
export function GET(request:Request){
  if(!hasScope(request,'confirm'))return jsonError('Acceso denegado',403);
  if(!sha)return jsonError('Versión desconocida',503);
  return jsonOk({sha,runtime:process.version,contract:process.env.IMPORT_V2_ENABLED==='true'?2:0},
    {headers:{'Cache-Control':'private, no-store'}});
}
