import { NextResponse } from 'next/server';
import { isDatabaseConfigured, prisma } from '@/lib/prisma';
import { jsonError, jsonOk } from '@/lib/http';
import { phoneLeadSchema } from '@/lib/schemas';
import { sanitizePlainText } from '@/lib/sanitize';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    if (!isDatabaseConfigured()) return jsonError('Base de datos no configurada.', 503);

    const body = await request.json();
    const input = phoneLeadSchema.parse(body);

    if (input.website) {
      return jsonOk({ status: 'ignored' });
    }

    const lead = await prisma.phoneLead.create({
      data: {
        name: input.name ? sanitizePlainText(input.name, 120) : null,
        phone: input.phone,
        consent: input.consent, consentAt:new Date(), consentVersion:'web-2026-12',
        source: input.source ? sanitizePlainText(input.source, 240) : null
      }
    });

    return jsonOk({ id: lead.id, status: 'active' }, { status: 201 });
  } catch {
    return jsonError('Datos inválidos.', 400);
  }
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204 });
}
