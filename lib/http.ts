import { NextResponse } from 'next/server';

export function jsonOk<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ ok: true, data }, init);
}

export function jsonError(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    {
      ok: false,
      error: {
        message,
        details
      }
    },
    { status }
  );
}

export function getPagination(url: string, defaults = { page: 1, perPage: 12 }) {
  const searchParams = new URL(url).searchParams;
  const positive = (key:string, fallback:number, limit:number) => {
    const n = Number(searchParams.get(key));
    return Number.isSafeInteger(n) && n > 0 ? Math.min(limit,n) : fallback;
  };
  const page = positive('page',defaults.page,1000000);
  const perPage = positive('perPage',defaults.perPage,50);

  return {
    page,
    perPage,
    skip: (page - 1) * perPage
  };
}

export function parseNumericId(value: string) {
  const id = Number(value);
  return /^\d+$/.test(value) && Number.isSafeInteger(id) && id > 0 && id <= 2147483647 ? id : null;
}
