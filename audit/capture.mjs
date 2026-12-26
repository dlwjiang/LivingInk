// With no arguments, write only the 36 proofs to a fresh temporary directory.
// --refresh replaces current/ and the preview boards, preserving baseline/.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const url=name=>new URL(name,import.meta.url);
const read=name=>readFileSync(url(name),'utf8');
const chrome=process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ids=Object.values(JSON.parse(read('./catalog.json'))).flat();
const refresh=process.argv.includes('--refresh');
const png=name=>'data:image/png;base64,'+readFileSync(url(name)).toString('base64');
const comparisons=()=>[
  ['swallow','Yubai original','../references/nb-dawn-swallow.png'],
  ['fawn','Generated study','references/garden/fawn.png'],
  ['betta','Generated study','references/water/betta.png'],
  ['poppy','Generated study','references/flora/poppy.png']
].map(([id,label,source])=>`<div hidden data-example="${id}">
  <img alt="${label}" src="${png(source)}"><img src="${png('baseline/'+id+'.png')}"></div>`).join('');

function render(tmp,commands,assets=''){
  const path=join(tmp,'capture.html');
  writeFileSync(path,`<!doctype html><meta charset="utf-8"><body><pre></pre>${assets}
<script type="module">
${read('../dist/living-ink.esm.js')}
window.addEventListener('load',()=>{
  ${read('sheets.js')}
  const ids=${JSON.stringify(ids)},refresh=${refresh};
  try{
    ${commands}
    const result=Object.fromEntries(Object.entries(output).map(([key,c])=>[key,c.toDataURL('image/png').split(',')[1]]));
    document.querySelector('pre').textContent=JSON.stringify(result);
  }catch(e){document.querySelector('pre').textContent=JSON.stringify({error:e.stack})}
});
</script>`);
  const doc=execFileSync(chrome,[
    '--headless','--no-first-run','--disable-background-networking','--disable-sync',
    '--disable-component-update','--disable-extensions','--disable-gpu',
    '--user-data-dir='+join(tmp,'profile'),'--dump-dom',pathToFileURL(path).href
  ],{maxBuffer:128*1024*1024,timeout:180000,encoding:'utf8',stdio:['ignore','pipe','pipe']});
  const match=doc.match(/<pre>([^<]+)<\/pre>/);
  if(!match)throw Error('The page did not return any drawings.');
  const data=JSON.parse(match[1]);
  if(data.error)throw Error(data.error);
  return data;
}

const tmp=mkdtempSync(join(tmpdir(),'living-ink-proof-'));
try{
  const day=render(tmp,`const output=collection(ids,false,refresh);
    if(refresh)output.examples=examples(output);`,refresh?comparisons():'');
  let charts;
  if(refresh){
    const dark=render(tmp,'const output=collection(ids,true,true);');
    const poses=render(tmp,'const output={motion:movements(),habitats:landscapes()};');
    charts={...dark,...poses,menagerie:day.menagerie,examples:day.examples};
  }
  const directory=refresh?url('current/'):pathToFileURL(mkdtempSync(join(tmpdir(),'living-ink-drawings-'))+'/');
  mkdirSync(directory,{recursive:true});
  for(const id of ids)writeFileSync(new URL(id+'.png',directory),Buffer.from(day[id],'base64'));
  if(refresh){
    for(const key of ['motion','examples','nocturne','menagerie','habitats']){
      const prefix=key==='motion'||key==='examples'?'':'../previews/';
      writeFileSync(url(prefix+key+'.png'),Buffer.from(charts[key],'base64'));
    }
  }
  console.log(directory.pathname);
}finally{
  rmSync(tmp,{recursive:true,force:true,maxRetries:3});
}
