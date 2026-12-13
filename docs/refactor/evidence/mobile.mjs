import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {readFileSync, writeFileSync, mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {loadTs} from '../../../tests/helpers/load-ts.mjs';

const {Sources} = await loadTs('components/news/Sources.tsx');
const sources = [
  {id:1, name:'Registro de ejemplo', type:'DOCUMENTO', url:'https://example.org/serie'},
  {id:2, name:'ReferenciaDocumentalSintéticaSinEspaciosParaValidarElAncho', type:'REDES_SOCIALES', url:'file:///omitido'}
];
const html = renderToStaticMarkup(createElement(Sources,{sources}));
assert.ok(!html.includes('file:') && !html.includes('verificadas'));
const root = mkdtempSync(join(tmpdir(),'fuentes-'));
const file = join(root,'test.html');
const css = readFileSync('app/globals.css','utf8');
for (const mode of ['antes','despues']) {
  const styles = mode === 'antes' ? css.replace(/^\.sources-list (?:li > \*|a:focus-visible) .*$/gm,'') : css;
  writeFileSync(file, '<!doctype html><meta charset="utf-8"><style>'+styles+
    'body{padding:16px}html{font-size:20px}</style><body>'+html+
    '<script>document.querySelector("a").focus();document.body.dataset.width=document.documentElement.scrollWidth</script>');
  for (const width of [320,360,768]) {
    const args = ['--disable-gpu','--window-size='+width+',410','--dump-dom',pathToFileURL(file).href];
    if(width===320) args.unshift('--screenshot=docs/refactor/evidence/'+mode+'.png');
    const output = execFileSync(process.argv[2],args,{encoding:'utf8',timeout:20000});
    const actual = Number(output.match(/data-width="(\d+)"/)?.[1]);
    console.log(mode,width,actual);
    if(mode==='despues') assert.equal(actual,width);
  }
}
