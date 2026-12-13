// Desde la raíz de la web, con el JSON generado por contract.py. Sin DB ni transporte.
import {loadTs} from "../../../../../tests/helpers/load-ts.mjs";
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
const {fingerprint}=await loadTs("lib/import-v2.ts");
const {postCreateSchema}=await loadTs("lib/schemas.ts");
const {articlePartsForDisplay}=await loadTs("lib/article-html.ts");
const data=JSON.parse(readFileSync(process.argv[2],"utf8"));
assert.equal(Object.keys(data).length,11);
// Contrafactuales de la misma noticia, nunca un lote para importar.
for(const [base,long] of [[1,31],[3,32],[11,33]]){
  assert.equal(data[base].externalId,data[long].externalId);
  assert.equal(data[base].revision,data[long].revision);
  assert.notEqual(data[base].digest,data[long].digest);
}
for(const [id, record] of Object.entries(data)){
  const {digest, article}=record;
  assert.equal(fingerprint(article),digest);
  assert.notEqual(fingerprint({...article,title:article.title+"!"}),digest);
  const parsed=postCreateSchema.strict().parse(article);
  const contentText=parsed.contentHtml.replace(/<[^>]*>/g," ");
  const post={...parsed,contentText,metadata:{importV2:true}};
  const display=articlePartsForDisplay(post,true);
  assert.match(post.contentHtml,/class="lr-lead"/);
  assert.ok(display.restHtml || display.firstParagraphHtml);
  if(!display.firstParagraphHtml)assert.equal(display.restHtml,post.contentHtml);
  else assert.ok(display.firstParagraphHtml.includes("lr-lead"));
  console.log(id,digest,contentText.trim().split(/\s+/).length);
}
