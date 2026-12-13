import {z} from 'zod';
import {sourceLink} from '@/lib/editorial-output';

const line=z.string().trim().min(3).max(180).regex(/^[^<>]+$/);
export const guideSchema=z.object({
  version:z.literal(1),kind:z.enum(['service','followup']),impact:line,contribution:line,
  url:z.string().max(500).refine(x=>x.startsWith('https://')&&sourceLink(x)),
  items:z.array(line).min(1).max(6)
}).strict();
