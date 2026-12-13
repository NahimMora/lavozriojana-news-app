import { isLikelyBot } from '@/lib/request';
import { sourceLink } from '@/lib/editorial-output';
import { NextResponse } from 'next/server';
import { absoluteUrl } from '@/lib/site';
import { parseNumericId } from '@/lib/http';
import { isDatabaseConfigured, prisma } from '@/lib/prisma';

export const runtime = 'nodejs';

type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Context) {
  const id = parseNumericId((await params).id);
  const fallback = absoluteUrl('/');
  if (!id) return NextResponse.redirect(fallback);
  if (!isDatabaseConfigured()) return NextResponse.redirect(fallback);

  const banner = await prisma.banner.findUnique({ where: { id } }).catch(() => null);
  const now = new Date();
  if (!banner?.isActive || !sourceLink(banner.linkUrl) || (banner.startsAt && banner.startsAt > now) ||
      (banner.endsAt && banner.endsAt < now)) return NextResponse.redirect(fallback);
  const ua = request.headers.get('user-agent');
  if (!ua || isLikelyBot(ua) || request.headers.get('purpose') === 'prefetch')
    return NextResponse.redirect(banner.linkUrl);

  await prisma.banner
    .update({
      where: { id },
      data: { clickCount: { increment: 1 } }
    })
    .catch(() => null);

  return NextResponse.redirect(banner.linkUrl);
}
