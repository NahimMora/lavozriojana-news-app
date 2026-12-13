import {createHash} from 'node:crypto';
import {z} from 'zod';
import {prisma} from '@/lib/prisma';
import {insertPost} from '@/lib/post-mutations';
import {postCreateSchema, pilotSchema} from '@/lib/schemas';
import {sourceLink} from '@/lib/editorial-output';
import {publicPostInclude} from '@/lib/posts';

const digest = (s:string) => createHash('sha256').update(s).digest('hex');
const external = z.string().regex(/^[a-zA-Z0-9:_-]{1,128}$/);
const metadata = z.object({externalId:external, editorialV1:pilotSchema}).strict();
export const decisionSchema = z.object({
  externalId:external, fingerprint:z.string().regex(/^[a-f0-9]{64}$/),
  revision:z.number().int().positive(), decision:z.enum(['approved','rejected'])
}).strict();
export class Conflict extends Error {}

function identity(key:string) {
  return digest('lvr:analysis:1:' + external.parse(key));
}

export async function preview(key:string) {
  return prisma.editorialImport.findUnique({where:{identity:identity(key)},
    include:{post:{include:publicPostInclude}}});
}

export async function receive(raw:unknown) {
  const input = postCreateSchema.strict().parse(raw);
  const meta = metadata.parse(input.metadata);
  const key = identity(meta.externalId);
  const series = meta.editorialV1;
  if (input.status !== 'DRAFT' || input.publishedAt || input.isBreaking || input.isFeatured ||
      input.authorName || input.categoryName || !input.authorSlug || input.authorId ||
      !input.sources?.length || !input.sources.every(s => sourceLink(s.url) && s.url.startsWith('https://')) ||
      !input.sources.some(s => ['OFICIAL','DOCUMENTO','ORGANISMO_PUBLICO'].includes(s.type)) ||
      input.sourceUrl !== input.sources[0].url || input.sourceName !== input.sources[0].name ||
      !input.storyKey?.startsWith('event:') || !input.mainImage?.alt ||
      !sourceLink(input.mainImage.url) || !input.mainImage.url.startsWith('https://') ||
      Date.parse(series.accessedAt) > Date.now() || Buffer.byteLength(JSON.stringify(meta)) > 16384)
    throw new Error('Borrador sin evidencia suficiente');
  // Zod devuelve los campos en orden de esquema. No se aceptan claves libres.
  const fingerprint = digest(JSON.stringify({...input, metadata:meta}));
  const existing = await preview(meta.externalId);
  if (existing) {
    if (existing.fingerprint !== fingerprint) throw new Conflict();
    return {id:existing.postId, fingerprint, revision:existing.revision, status:existing.post.status, replay:true};
  }
  try {
    return await prisma.$transaction(async tx => {
      const author = await tx.author.findUnique({where:{slug:input.authorSlug},select:{id:true,isActive:true}});
      if (!author?.isActive) throw new Error('Autor no registrado');
      const historical = await tx.post.findFirst({where:{metadata:{path:'$.externalId',equals:meta.externalId}},select:{id:true}});
      if (historical) throw new Conflict();
      const post = await insertPost(tx,{...input,authorId:author.id,metadata:meta});
      await tx.editorialImport.create({data:{identity:key, fingerprint, postId:post.id}});
      return {id:post.id, fingerprint, revision:1, status:post.status, replay:false};
    });
  } catch(error) {
    const found = await preview(meta.externalId);
    if (!found) throw error;
    if (found.fingerprint !== fingerprint) throw new Conflict();
    return {id:found.postId, fingerprint, revision:found.revision, status:found.post.status, replay:true};
  }
}

export async function decide(raw:unknown, reviewer:string) {
  const {externalId,fingerprint,revision,decision} = decisionSchema.parse(raw);
  const key = identity(externalId);
  const actor = z.string().regex(/^[A-Za-z0-9_-]{2,80}$/).parse(reviewer);
  return prisma.$transaction(async tx => {
    const decidedAt = new Date();
    const result = await tx.editorialImport.updateMany({
      where:{identity:key, fingerprint, revision, decision:'pending'},
      data:{reviewer:actor,decision,decidedAt}
    });
    if (result.count !== 1) throw new Conflict();
    const {postId} = await tx.editorialImport.findUniqueOrThrow({where:{identity:key}});
    const post = await tx.post.findUniqueOrThrow({where:{id:postId}});
    if (post.status !== 'DRAFT' || post.publishedAt) throw new Conflict();
    if (decision === 'approved') {
      await tx.post.update({where:{id:postId,status:'DRAFT',updatedAt:post.updatedAt},
        data:{status:'PUBLISHED',publishedAt:decidedAt}});
    }
    return tx.post.findUniqueOrThrow({where:{id:postId},select:{id:true,slug:true,status:true,publishedAt:true}});
  });
}
