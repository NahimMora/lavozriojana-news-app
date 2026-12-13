import { NextResponse } from 'next/server';
import { recordPostView } from '@/lib/analytics';
import { parseNumericId } from '@/lib/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Context) {
  const id = parseNumericId((await params).id);
  if (!id) {
    return NextResponse.json({ ok: false, error: { message: 'ID invalido.' } }, { status: 400 });
  }

  try {
    if(request.headers.get('x-lvr-analytics')==='yes')await recordPostView(id, request.headers);
  } catch {
    return NextResponse.json({ok:false}, {status:503});
  }
  return new NextResponse(null, { status: 204 });
}
