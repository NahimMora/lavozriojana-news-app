import assert from 'node:assert/strict';
import {loadTs} from './helpers/load-ts.mjs';
import {candidates} from '../scripts/quality-candidates.js';
const {shard,bounds}=await loadTs('lib/site-partitions.ts');
for(const n of [5001,10000,10001,50001]){
  const counts=new Map();
  for(let id=1;id<=n;id++){
    const part=shard(id);
    const {gt,lte}=bounds(part);
    assert.ok(gt<id&&id<=lte);
    counts.set(part,(counts.get(part)||0)+1);
  }
  assert.ok(Math.max(...counts.values())<=10000);
  assert.equal(Array.from(counts.values()).reduce((a,b)=>a+b),n);
}
const sample=Array.from({length:10001},(_,i)=>({slug:'story-same-'+i,contentText:'Text '+i}));
sample[2].contentText=sample[1].contentText;
const audit=candidates(sample,()=>10);
assert.equal(audit.pairs.length,1);
assert.ok(audit.comparisons<13*sample.length);
console.log('4 cortes y comparaciones',audit.comparisons);

const {postPatchSchema}=await loadTs('lib/schemas.ts');
assert.deepEqual(postPatchSchema.parse({isFeatured:true}),{isFeatured:true});
