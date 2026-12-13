// Nunca serializar modelos completos de Prisma en la API pública.
type Row = Record<string, unknown>;
function pick(row: Row, keys: string) {
  return Object.fromEntries(keys.split(' ').filter(k => k in row).map(k => [k, row[k]]));
}
export function publicProjection(row: Row) {
  const result = pick(row, 'id slug title excerpt contentHtml contentText publishedAt updatedAt mainImageUrl mainImageWidth mainImageHeight mainImageAlt mainImageCaption mainImageCredit videoUrl videoPoster sourceName sourceUrl storyKey isFeatured isBreaking categoryId authorId status seoTitle seoDescription ogImageUrl');
  for (const k of ['author','category']) {
    if (row[k]) result[k] = pick(row[k] as Row, 'id name slug avatarUrl color');
  }
  for (const k of ['sources','comments','tags']) {
    const list = row[k];
    if (Array.isArray(list)) result[k] = list.map(item => k === 'tags'
      ? {tag: pick(item.tag || {}, 'id name slug')}
      : pick(item, k === 'sources' ? 'name url type order' : 'id content createdAt'));
  }
  return result;
}
