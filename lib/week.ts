export function week(params: URLSearchParams, now: number) {
  const parse = (name: string) => {
    const input = params.get(name) || '';
    if (params.getAll(name).length !== 1 || !/^20\d\d-\d\d-\d\dT00:00:00-03:00$/.test(input)) return null;
    const date = new Date(input);
    if (!Number.isFinite(+date) || !date.toISOString().startsWith(input.slice(0,10))) return null;
    return date;
  };
  const gte = parse('from'), lt = parse('to');
  return gte && lt && +lt <= now && +lt - +gte === 604800000 ? {gte,lt} : null;
}
