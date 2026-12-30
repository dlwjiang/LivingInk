import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {rollup} from 'rollup';
import vm from 'node:vm';

const source=name=>new URL('src/dragon/'+name,import.meta.url);
const asset=async name=>'data:image/webp;base64,'+await readFile(source('art/'+name+'.webp'),'base64');

// Keep the complete flight and its embedded paintings out of the main ESM.
export async function buildDragon(banner){
  const parts={};
  for(const name of ['head','forepaw','hindpaw','plume']){
    parts[name]=await asset(name);
    parts['ink-'+name]=await asset('ink-'+name);
  }
  async function bundle(input,format){
    const build=await rollup({
      input:fileURLToPath(source(input)),
      plugins:[{name:'dragon-art',
        resolveId:id=>id==='./art.js'?'\0art':null,
        load:id=>id==='\0art'?'export const dragonParts=__DRAGON_ART__':null}],
      onwarn(warning){throw Error(warning.message)}
    });
    const {output:[chunk]}=await build.generate({format,banner});
    await build.close();
    if(chunk.imports.length||chunk.dynamicImports.length)throw Error('Unbundled dragon import');
    return chunk.code;
  }
  const module=await bundle('player.js','es');
  const js=await bundle('studio.js','iife');
  new vm.Script(js,{filename:'dragon.html'});
  const style=(await readFile(source('style.css'),'utf8'))
    .replace('/* PAPER */','url("'+await asset('cotton')+'")')
    .replace('/* VALLEY */','url("'+await asset('valley')+'")');
  const html=(await readFile(source('index.html'),'utf8'))
    .replace('/* STYLE */',()=>style)
    .replace('/* STUDIO */',()=>js.replace(/<\/script/gi,'<\\/script'));
  // The two files share the same paintings. Keep one copy in demo.html.
  const art=JSON.stringify(parts);
  function complete(source){
    if(source.split('__DRAGON_ART__').length!==2)throw Error('Expected one art table');
    return source.replace('__DRAGON_ART__',()=>art);
  }
  await writeFile(new URL('dist/dragon.esm.js',import.meta.url),complete(module));
  await writeFile(new URL('dragon.html',import.meta.url),complete(html));
  const encode=s=>Buffer.from(s).toString('base64');
  return {art,study:encode(html),player:encode(module)};
}
