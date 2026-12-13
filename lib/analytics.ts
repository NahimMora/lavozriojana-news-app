import { prisma } from '@/lib/prisma';
import { getRequestIp, hashValue, isLikelyBot } from '@/lib/request';

const VIEW_WINDOW_MS = 60_000;

export async function recordPostView(postId: number, headers: Headers) {
  const userAgent = headers.get('user-agent') || '';
  if (!userAgent || isLikelyBot(userAgent)) return false;

  const address = getRequestIp(headers);
  if (address === 'unknown' || !process.env.ANALYTICS_SALT) return false;
  const ipHash = hashValue(address);
  const userAgentHash = hashValue(userAgent);

  // Serializar sólo lectores de la misma nota. El contador no altera la fecha editorial.
  return prisma.$transaction(async tx => {
    const rows = await tx.$queryRaw<Array<{id:number}>>`SELECT id FROM posts
      WHERE id = ${postId} AND status = 'PUBLISHED' AND publishedAt <= UTC_TIMESTAMP(3) FOR UPDATE`;
    if (!rows.length) return false;
    const recent = await tx.pageView.findFirst({
      where:{postId,ipHash,createdAt:{gte:new Date(Date.now()-VIEW_WINDOW_MS)}},
      select:{id:true}
    });
    if (recent) return false;
    const source=headers.get('x-lvr-source')||'';
    const trafficSource=headers.get('x-lvr-analytics')==='yes'&&['instagram','facebook','whatsapp'].includes(source)?source:null;
    await tx.pageView.create({data:{postId,ipHash,userAgentHash,trafficSource}});
    await tx.$executeRaw`UPDATE posts SET viewCount = viewCount + 1 WHERE id = ${postId}`;
    return true;
  });
}
