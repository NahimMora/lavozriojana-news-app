import {prisma} from '@/lib/prisma';
import {isLikelyBot} from '@/lib/request';
import {jsonError} from '@/lib/http';

export async function POST(request:Request){
  if(process.env.INTERACTION_COUNTS!=='true')return jsonError('Deshabilitado',404);
  const h=request.headers;
  const ua=h.get('user-agent');
  if(!ua||isLikelyBot(ua)||!process.env.NEXT_PUBLIC_SITE_URL||
     h.get('origin')!==new URL(process.env.NEXT_PUBLIC_SITE_URL).origin||
     h.get('x-lvr-analytics')!=='yes')return jsonError('Solicitud rechazada',403);
  const metric=h.get('x-lvr-event');
  const raw=h.get('x-lvr-banner')||'';
  if(new URL(request.url).search||request.body)return jsonError('Formato inválido',400);
  const now=new Date();
  const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Argentina/La_Rioja'}).format(now);
  try{
    if(metric==='visible'){
      if(h.get('x-lvr-ads')!=='yes'||!/^[1-9]\d{0,8}$/.test(raw))return jsonError('Aviso inválido',400);
      const banner=await prisma.banner.findUnique({where:{id:Number(raw)},
        select:{isActive:true,imageUrl:true,startsAt:true,endsAt:true}});
      if(!banner?.isActive||!banner.imageUrl||(banner.startsAt&&banner.startsAt>now)||
         (banner.endsAt&&banner.endsAt<now))return jsonError('Sin campaña vigente',404);
    }else if(metric!=='wa_service'||raw||process.env.EDITORIAL_BLOCKS_ENABLED!=='true'||
        !/^https:\/\/whatsapp\.com\/channel\/[a-zA-Z0-9_-]+$/.test(process.env.WA_ALERT_CHANNEL||'')){
      return jsonError('Evento inválido',400);
    }
    await prisma.$executeRaw`INSERT INTO interaction_days (day,metric,bannerId,total)
      VALUES (${day},${metric},${Number(raw)},1) ON DUPLICATE KEY UPDATE total=total+1`;
    return new Response(null,{status:204});
  }catch{
    return jsonError('Conteo no disponible',503);
  }
}
