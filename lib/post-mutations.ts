import { PostStatus, type Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { ensureUniqueCategorySlug, ensureUniquePostSlug, slugify } from '@/lib/slug';
import { plainTextFromHtml, sanitizeArticleHtml } from '@/lib/sanitize';
import type { z } from 'zod';
import type { postCreateSchema, postPatchSchema } from '@/lib/schemas';
import { publicPostInclude } from '@/lib/posts';

type PostCreateInput = z.infer<typeof postCreateSchema>;
type PostPatchInput = z.infer<typeof postPatchSchema>;
type ImageInput = Partial<
  Pick<
    PostCreateInput,
    | 'mainImage'
    | 'mainImageUrl'
    | 'mainImageWidth'
    | 'mainImageHeight'
    | 'mainImageAlt'
    | 'mainImageCaption'
    | 'mainImageCredit'
  >
>;
type VideoInput = Partial<Pick<PostCreateInput, 'video' | 'videoUrl' | 'videoPoster'>>;

async function resolveCategory(prisma: Prisma.TransactionClient, input: Pick<PostCreateInput, 'categoryId' | 'categorySlug' | 'categoryName'>) {
  if (input.categoryId) {
    const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
    if (!category) throw new Error('Categoría inexistente.');
    return category;
  }

  const categorySlug = input.categorySlug
    ? slugify(input.categorySlug, 'categoria')
    : input.categoryName
      ? slugify(input.categoryName, 'categoria')
      : null;
  if (!categorySlug) throw new Error('La categoría es obligatoria.');

  const existing = await prisma.category.findUnique({ where: { slug: categorySlug } });
  if (existing) return existing;

  if (!input.categoryName) throw new Error('Categoría inexistente.');

  return prisma.category.create({
    data: {
      name: input.categoryName,
      slug: await ensureUniqueCategorySlug(input.categoryName, undefined, prisma),
      description: `Noticias de ${input.categoryName}.`
    }
  });
}

async function resolveAuthor(prisma: Prisma.TransactionClient, input: Pick<PostCreateInput, 'authorId' | 'authorSlug' | 'authorName'>) {
  if (input.authorId) {
    const author = await prisma.author.findUnique({ where: { id: input.authorId } });
    if (!author) throw new Error('Autor inexistente.');
    return author;
  }

  if (input.authorSlug) {
    const author = await prisma.author.findUnique({ where: { slug: slugify(input.authorSlug, 'autor') } });
    if (author) return author;
  }

  if (input.authorName) {
    return prisma.author.upsert({
      where: { slug: slugify(input.authorName, 'autor') },
      update: { name: input.authorName, isActive: true },
      create: {
        name: input.authorName,
        slug: slugify(input.authorName, 'autor')
      }
    });
  }

  /*
   * Sin autor explícito: Fernando Nahim Mora es el responsable editorial y firma
   * real de las notas de La Voz Riojana (ver /politica-editorial y /equipo).
   */
  return prisma.author.upsert({
    where: { slug: 'fernando-nahim-mora' },
    update: { name: 'Fernando Nahim Mora', isActive: true },
    create: {
      name: 'Fernando Nahim Mora',
      slug: 'fernando-nahim-mora',
      role: 'Director periodístico y responsable editorial',
      isInstitutional: false
    }
  });
}

async function replacePostSources(prisma: Prisma.TransactionClient, postId: number, sources?: PostCreateInput['sources']) {
  if (!sources) return;

  await prisma.postSource.deleteMany({ where: { postId } });

  if (!sources.length) return;

  await prisma.postSource.createMany({
    data: sources.map((source, index) => ({
      postId,
      name: source.name,
      url: source.url || null,
      type: source.type,
      order: index
    }))
  });
}

async function replacePostTags(prisma: Prisma.TransactionClient, postId: number, tags?: string[]) {
  if (!tags) return;

  const normalizedTags = Array.from(new Set(tags.map((tag) => tag.trim()).filter(Boolean))).slice(0, 20);

  await prisma.postTag.deleteMany({ where: { postId } });

  for (const tagName of normalizedTags) {
    const tag = await prisma.tag.upsert({
      where: { slug: slugify(tagName, 'tag') },
      update: { name: tagName },
      create: {
        name: tagName,
        slug: slugify(tagName, 'tag')
      }
    });

    await prisma.postTag.create({
      data: {
        postId,
        tagId: tag.id
      }
    });
  }
}

function imageFields(input: ImageInput) {
  const image = input.mainImage;
  return {
    mainImageUrl: image?.url ?? input.mainImageUrl ?? null,
    mainImageWidth: image?.width ?? input.mainImageWidth ?? null,
    mainImageHeight: image?.height ?? input.mainImageHeight ?? null,
    mainImageAlt: image?.alt ?? input.mainImageAlt ?? null,
    mainImageCaption: image?.caption ?? input.mainImageCaption ?? null,
    mainImageCredit: image?.credit ?? input.mainImageCredit ?? null
  };
}

function videoFields(input: VideoInput) {
  const video = input.video;
  return {
    videoUrl: video?.url ?? input.videoUrl ?? null,
    videoPoster: video?.poster ?? input.videoPoster ?? null
  };
}

function requireArticleBody(value: string) {
  const html = sanitizeArticleHtml(value);
  if (!plainTextFromHtml(html).replace(/&nbsp;|\s/g, '')) throw new Error('Falta texto de la noticia.');
  return html;
}

// El canal heredado nunca autoriza mutaciones del piloto.
function requireLegacy(metadata: unknown) {
  if (metadata && typeof metadata === 'object' && ('editorialV1' in metadata || 'importV2' in metadata))
    throw new Error('Usá el canal de revisión editorial.');
}

export async function createPost(input: PostCreateInput) {
  requireLegacy(input.metadata);
  return prisma.$transaction(tx => insertPost(tx, input));
}

export async function insertPost(tx: Prisma.TransactionClient, input: PostCreateInput) {
  const contentHtml = requireArticleBody(input.contentHtml);
  const category = await resolveCategory(tx, input);
  const author = await resolveAuthor(tx, input);
  const slug = await ensureUniquePostSlug(input.slug || input.title, undefined, tx);
  const publishedAt = input.status === PostStatus.PUBLISHED ? input.publishedAt || new Date() : input.publishedAt || null;
  const post = await tx.post.create({
    data: {
      title: input.title,
      slug,
      excerpt: input.excerpt,
      contentHtml,
      contentText: plainTextFromHtml(contentHtml),
      categoryId: category.id,
      authorId: author.id,
      sourceName: input.sourceName || null,
      sourceUrl: input.sourceUrl || null,
      ...imageFields(input),
      ...videoFields(input),
      status: input.status,
      publishedAt,
      seoTitle: input.seoTitle || null,
      seoDescription: input.seoDescription || null,
      ogTitle: input.ogTitle || null,
      ogDescription: input.ogDescription || null,
      ogImageUrl: input.ogImageUrl || null,
      isFeatured: input.isFeatured,
      isBreaking: input.isBreaking,
      editorialPriority: input.editorialPriority,
      metadata: input.metadata || undefined,
      storyKey: input.storyKey || null
    }
  });

  await replacePostTags(tx, post.id, input.tags);
  await replacePostSources(tx, post.id, input.sources);

  return tx.post.findUniqueOrThrow({
    where: { id: post.id },
    include: publicPostInclude
  });
}

export async function updatePost(id: number, input: PostPatchInput) {
  return prisma.$transaction(tx => revisePost(tx,id,input,false));
}

export async function revisePost(tx:Prisma.TransactionClient,id:number,input:PostPatchInput,managed:boolean) {
    const current = await tx.post.findUnique({ where: { id } });
    if (!current) throw new Error('Noticia inexistente.');
    if (!managed) { requireLegacy(current.metadata); requireLegacy(input.metadata); }

    const category = input.categoryId || input.categorySlug || input.categoryName ? await resolveCategory(tx, input) : null;
    const author = input.authorId || input.authorSlug || input.authorName ? await resolveAuthor(tx, input) : null;
    const contentHtml = input.contentHtml !== undefined ? requireArticleBody(input.contentHtml) : undefined;
    const nextSlugSource = input.slug;
    const nextSlug = nextSlugSource ? await ensureUniquePostSlug(nextSlugSource, id, tx) : undefined;
    const publishedAt =
      input.publishedAt === null
        ? null
        : input.publishedAt ||
          (input.status === PostStatus.PUBLISHED && !current.publishedAt ? new Date() : undefined);

    const flagsOnly = Object.keys(input).every(k => ['isBreaking','isFeatured','editorialPriority'].includes(k));
    const updated = await tx.post.update({
      where: { id, updatedAt: current.updatedAt },
      data: {
        ...(flagsOnly ? {updatedAt:current.updatedAt} : {}),
        ...((contentHtml && contentHtml !== current.contentHtml) ||
           (input.title && input.title !== current.title) ||
           (input.excerpt && input.excerpt !== current.excerpt) ? {editorialAt:new Date()} : {}),
        ...(input.title ? { title: input.title } : {}),
        ...(nextSlug ? { slug: nextSlug } : {}),
        ...(input.excerpt ? { excerpt: input.excerpt } : {}),
        ...(contentHtml
          ? {
              contentHtml,
              contentText: plainTextFromHtml(contentHtml)
            }
          : {}),
        ...(category ? { categoryId: category.id } : {}),
        ...(author ? { authorId: author.id } : {}),
        ...(input.sourceName !== undefined ? { sourceName: input.sourceName || null } : {}),
        ...(input.sourceUrl !== undefined ? { sourceUrl: input.sourceUrl || null } : {}),
        ...(input.mainImage ||
        input.mainImageUrl !== undefined ||
        input.mainImageWidth !== undefined ||
        input.mainImageHeight !== undefined ||
        input.mainImageAlt !== undefined ||
        input.mainImageCaption !== undefined ||
        input.mainImageCredit !== undefined
          ? imageFields(input)
          : {}),
        ...(input.video || input.videoUrl !== undefined || input.videoPoster !== undefined ? videoFields(input) : {}),
        ...(input.status ? { status: input.status } : {}),
        ...(publishedAt !== undefined ? { publishedAt } : {}),
        ...(input.seoTitle !== undefined ? { seoTitle: input.seoTitle || null } : {}),
        ...(input.seoDescription !== undefined ? { seoDescription: input.seoDescription || null } : {}),
        ...(input.ogTitle !== undefined ? { ogTitle: input.ogTitle || null } : {}),
        ...(input.ogDescription !== undefined ? { ogDescription: input.ogDescription || null } : {}),
        ...(input.ogImageUrl !== undefined ? { ogImageUrl: input.ogImageUrl || null } : {}),
        ...(input.isFeatured !== undefined ? { isFeatured: input.isFeatured } : {}),
        ...(input.isBreaking !== undefined ? { isBreaking: input.isBreaking } : {}),
        ...(input.editorialPriority !== undefined ? { editorialPriority: input.editorialPriority } : {}),
        ...(input.metadata !== undefined ? { metadata: input.metadata || undefined } : {}),
        ...(input.storyKey !== undefined ? { storyKey: input.storyKey || null } : {})
      }
    });

    if (nextSlug && nextSlug !== current.slug) {
      await tx.redirect.updateMany({where:{postId:id}, data:{toSlug:nextSlug}});
      await tx.redirect.upsert({
        where: { fromSlug: current.slug },
        update: { toSlug: nextSlug, postId: id },
        create: { fromSlug: current.slug, toSlug: nextSlug, postId: id }
      });
    }

    await replacePostTags(tx, id, input.tags);
    await replacePostSources(tx, id, input.sources);

    return tx.post.findUniqueOrThrow({
      where: { id: updated.id },
      include: publicPostInclude
    });
}
