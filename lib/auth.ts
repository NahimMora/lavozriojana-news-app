import crypto from 'node:crypto';
import { jsonError } from '@/lib/http';

export function isValidApiKey(request: Request) {
  return matchesKey(request, process.env.PRIVATE_API_KEY);
}

export function hasScope(request: Request, scope: 'import' | 'review' | 'metrics' | 'confirm') {
  const keys = {confirm:process.env.EDITORIAL_CONFIRM_KEY, import:process.env.EDITORIAL_IMPORT_KEY, review:process.env.EDITORIAL_REVIEW_KEY,
    metrics:process.env.WEB_STATS_READ_KEY};
  const key = keys[scope];
  return !!key && key.length >= 32 && key !== process.env.PRIVATE_API_KEY &&
    Object.values(keys).filter(k => k === key).length === 1 && matchesKey(request, key);
}

function matchesKey(request: Request, expected?: string) {
  const actual = request.headers.get('x-api-key') || '';

  if (!expected || !actual) return false;

  const expectedBuffer = Buffer.from(expected);
  const actualBuffer = Buffer.from(actual);

  if (expectedBuffer.length !== actualBuffer.length) return false;
  return crypto.timingSafeEqual(expectedBuffer, actualBuffer);
}

export function requireApiKey(request: Request) {
  if (isValidApiKey(request)) return null;
  return jsonError('API key inválida o ausente.', 401);
}
