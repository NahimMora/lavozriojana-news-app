import {prisma} from '@/lib/prisma';
import {absoluteUrl} from '@/lib/site';
import {escapeXml} from '@/lib/xml';
export const dynamic='force-dynamic';
function xml(element:string,links:string[]){
  const doc='<?xml version="1.0" encoding="UTF-8"?><'+element+' xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+links.join('')+'</'+element+'>';
  if(links.length>50000||Buffer.byteLength(doc)>52428800)throw new RangeError();
  return new Response(doc,{headers:{'Content-Type':'application/xml; charset=utf-8'}});
}
import {width} from '@/lib/site-partitions';
export async function GET(){
  try{
    const now=new Date();
    const parts=await prisma.$queryRaw<Array<{part:bigint}>>`SELECT DISTINCT (id-1) DIV ${width} AS part
      FROM posts WHERE status='PUBLISHED' AND publishedAt<=${now} ORDER BY part LIMIT 50001`;
    return xml('sitemapindex',parts.map(row=>'<sitemap><loc>'+escapeXml(absoluteUrl('/mapas/'+Number(row.part)+'.xml'))+'</loc></sitemap>'));
  }catch{return new Response('No disponible',{status:503,headers:{'Retry-After':'300'}});}
}
