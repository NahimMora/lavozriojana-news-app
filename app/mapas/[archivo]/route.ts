import {prisma} from '@/lib/prisma';
import {absoluteUrl} from '@/lib/site';
import {escapeXml} from '@/lib/xml';
export const dynamic='force-dynamic';
function xml(element:string,links:string[]){
  const doc='<?xml version="1.0" encoding="UTF-8"?><'+element+' xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+links.join('')+'</'+element+'>';
  if(links.length>50000||Buffer.byteLength(doc)>52428800)throw new RangeError();
  return new Response(doc,{headers:{'Content-Type':'application/xml; charset=utf-8'}});
}
import {bounds} from '@/lib/site-partitions';
export async function GET(_:Request,ctx:{params:Promise<{archivo:string}>}){
  const name=(await ctx.params).archivo;
  if(!/^(0|[1-9][0-9]{0,5})\.xml$/.test(name))return new Response(null,{status:404});
  try{
    const rows=await prisma.post.findMany({where:{id:bounds(parseInt(name,10)),status:'PUBLISHED',publishedAt:{lte:new Date()}},
      orderBy:[{publishedAt:'desc'},{id:'desc'}],select:{slug:true,publishedAt:true,editorialAt:true}});
    if(!rows.length)return new Response(null,{status:404});
    return xml('urlset',rows.map(r=>'<url><loc>'+escapeXml(absoluteUrl('/noticias/'+r.slug))+'</loc><lastmod>'+
      (r.editorialAt||r.publishedAt)!.toISOString()+'</lastmod></url>'));
  }catch{return new Response('No disponible',{status:503,headers:{'Retry-After':'300'}});}
}
