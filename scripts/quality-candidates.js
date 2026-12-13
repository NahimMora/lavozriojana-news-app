const {createHash}=require('node:crypto');

function candidates(posts,distance){
  const buckets=new Map(),pairs=[];
  let comparisons=0;
  for(const post of posts){
    const day=Math.floor(+new Date(post.publishedAt)/86400000);
    const text=(post.contentText||'').normalize('NFC').toLowerCase().replace(/\s+/g,' ').trim();
    const entities=(post.title||'').match(/\b[A-ZÁÉÍÓÚÑ][a-záéíóúñ]{4,}/gu)||[];
    const keys=['slug:'+post.slug.slice(0,10)];
    if(post.sourceUrl)keys.push('src:'+post.sourceUrl);
    if(text)keys.push('body:'+createHash('sha256').update(text).digest('hex'));
    for(const word of entities.slice(0,2))for(const delta of [-1,0,1])keys.push('topic:'+word+':'+(day+delta));
    const seen=new Set();
    for(const k of new Set(keys)){
      const bucket=buckets.get(k)||[];
      for(const other of bucket){
        if(seen.has(other.slug)||other.slug===post.slug)continue;
        comparisons++;
        if(k.startsWith('body:')||k.startsWith('src:')||
            (Math.abs(other.slug.length-post.slug.length)<=4&&distance(other.slug,post.slug)<=2)){
          seen.add(other.slug);
          pairs.push(other.slug+' ~ '+post.slug+' ('+k.split(':')[0]+')');
        }
      }
      bucket.push(post);
      if(bucket.length>12)bucket.shift();
      buckets.set(k,bucket);
    }
  }
  return {pairs,comparisons};
}
module.exports={candidates};
