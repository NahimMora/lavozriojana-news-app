// Carga Zod con los enums del schema local sin cliente generado ni acceso a DB.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import ts from 'typescript';
import { loadTs } from '../../../tests/helpers/load-ts.mjs';
const data = JSON.parse(readFileSync(new URL('contract.json', import.meta.url),'utf8').replace(/^\uFEFF/, ''));
const prisma = readFileSync('prisma/schema.prisma','utf8');
const enums = Object.fromEntries([...prisma.matchAll(/enum (\w+)\s*\{([^}]+)\}/g)]
  .map(([,k,v]) => [k,Object.fromEntries(v.trim().split(/\s+/).map(x=>[x,x]))]));
const code = ts.transpileModule(readFileSync('lib/schemas.ts','utf8'),{
  compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}
}).outputText;
const schema = {};
const req = createRequire(import.meta.url);
new Function('exports','require',code)(schema, name=>name==='@prisma/client'?enums:req(name));
assert.equal(schema.postCreateSchema.parse(data).status,'DRAFT');
for(const patch of [{sources:Array(11).fill(data.sources[0])},{storyKey:'mal formado'},{title:'corto'}])
  assert.equal(schema.postCreateSchema.safeParse({...data,...patch}).success,false);
const {sanitizeArticleHtml}=await loadTs('lib/sanitize.ts');
assert.match(sanitizeArticleHtml(data.contentHtml),/lr-context/);
assert.doesNotMatch(sanitizeArticleHtml('<table><tr><td>Dato</td></tr></table>'),/<table/);
console.log('6 comprobaciones OK');

const { publicProjection } = await loadTs('lib/public-projection.ts');
const projected = publicProjection({title:'visible', metadata:{private:'oculto'}, author:{name:'visible', email:'oculto'}, comments:[{ip:'oculto'}]});
assert.equal(projected.title,'visible');
assert.equal(JSON.stringify(projected).includes('oculto'), false);

const {week} = await loadTs('lib/week.ts');
const windowParams = new URLSearchParams({from:'2026-11-30T00:00:00-03:00',to:'2026-12-07T00:00:00-03:00'});
assert.equal(week(windowParams,Infinity).gte.toISOString(),'2026-11-30T03:00:00.000Z');
assert.equal(week(windowParams,0),null);
windowParams.set('from','2026-11-31T00:00:00-03:00');
assert.equal(week(windowParams,Infinity),null);
for (const patch of [{denominator:0},{numerator:3},{extra:'x'}])
  assert.equal(schema.pilotSchema.safeParse({...data.metadata.editorialV1,...patch}).success,false);
console.log('Proyección, semana y piloto OK');

const {structuredData, sourceLink} = await loadTs('lib/editorial-output.ts');
const label = {headline:'Clima < 10 °C'};
assert.deepEqual(JSON.parse(structuredData(label)),label);
assert.ok(!structuredData(label).includes('<'));
assert.ok(sourceLink(data.sourceUrl));
assert.ok(!sourceLink('file:///local'));
assert.ok(!sourceLink('https://user@example.org/'));
