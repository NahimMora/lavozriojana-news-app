import { week, limitWeeklyReads } from '@/lib/week';
import { PostStatus } from '@prisma/client';
import { hasScope, requireApiKey } from '@/lib/auth';
import { getPagination, jsonError, jsonOk } from '@/lib/http';
import { publicPostInclude } from '@/lib/posts';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';

const allowed = limitWeeklyReads();

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  if (searchParams.has('aggregate')) {
    if (process.env.WEB_STATS_V1 !== 'true') return jsonError('Deshabilitado', 404);
    if (!hasScope(request,'metrics')) return jsonError('Acceso denegado',403);
    const v2=searchParams.get('aggregate')==='week2';
    const createdAt = week(searchParams, Date.now());
    if (!createdAt || (!v2&&searchParams.get('aggregate') !== 'week') || searchParams.getAll('aggregate').length!==1 || Array.from(searchParams.keys()).some(k=>!['from','to','aggregate'].includes(k)))
      return jsonError('Ventana inválida');
    if (!allowed(Date.now())) return jsonError('Límite de consultas',429);
    try {
      const count = await prisma.pageView.count({ where: { createdAt } });
      return jsonOk({v:1,...(v2?{contract:'C3.2',unit:'rows',interval:'[from,to)',coverage:'unknown',denominator:'observed_rows',
        missing:{sessions:'unavailable',waClicks:'unavailable'}}:{}), from:searchParams.get('from'), to:searchParams.get('to'),
        zone:'America/Argentina/La_Rioja', generatedAt:new Date().toISOString(),
        source:'PageView', method:'rows_v1', eligible:null, observed:null,
        views:count >= 10 ? count : null, sessions:null, waClicks:null,
        quality:'partial', reason:count >= 10 ? null : 'insufficient', rows:[]},
        {headers:{'Cache-Control':'private, no-store'}});
    } catch {
      return jsonError('Medición no disponible', 503);
    }
  }
  const unauthorized = requireApiKey(request);
  if (unauthorized) return unauthorized;
  const postId = Number(searchParams.get('id') || 0);

  if (postId) {
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [post, recentViews, totalEvents] = await Promise.all([
      prisma.post.findUnique({ where: { id: postId }, include: publicPostInclude }),
      prisma.pageView.count({ where: { postId, createdAt: { gte: since } } }),
      prisma.pageView.count({ where: { postId } })
    ]);
    if (!post) return jsonError('Noticia inexistente.', 404);
    return jsonOk({ post, recentViews, totalEvents });
  }

  const { page, perPage, skip } = getPagination(request.url, { page: 1, perPage: 20 });
  const [items, total] = await Promise.all([
    prisma.post.findMany({
      where: { status: PostStatus.PUBLISHED },
      include: publicPostInclude,
      orderBy: [{ viewCount: 'desc' }, { publishedAt: 'desc' }],
      skip,
      take: perPage
    }),
    prisma.post.count({ where: { status: PostStatus.PUBLISHED } })
  ]);

  return jsonOk({ items, pagination: { page, perPage, total } });
}
