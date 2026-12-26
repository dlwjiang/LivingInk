// Split the same source tree into reusable chunks once at build time. The
// gallery carries a single copy of each chunk, even for shared rigs/brushes.
import { rollup } from 'rollup';

export async function portable(files){
  const bundle=await rollup({
    input:files,
    onwarn(warning){throw Error(warning.message)}
  });
  try{
    const {output}=await bundle.generate({
      format:'cjs',exports:'named',esModule:false,entryFileNames:'[name].js',chunkFileNames:'[name]-[hash].js'
    });
    const chunks=Object.create(null);
    for(const chunk of output){
      if(chunk.type!=='chunk'||chunk.dynamicImports.length||chunk.fileName.includes('/'))throw Error('Unexpected player dependency');
      chunks['./'+chunk.fileName]={uses:chunk.imports.map(name=>'./'+name),code:chunk.code.trim()};
    }
    for(const {uses} of Object.values(chunks)){
      for(const name of uses)if(!chunks[name])throw Error('Missing player chunk '+name);
    }
    return chunks;
  }finally{
    await bundle.close();
  }
}
