// Mantener los datos estructurados dentro del elemento script.
export function structuredData(value: object) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

export function sourceLink(value?: string | null): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password;
  } catch {
    return false;
  }
}
