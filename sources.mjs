// All four artifacts carry the same source fingerprint so verification catches stale builds.
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';

export async function fingerprint(){
  const root=new URL('src/',import.meta.url), hash=createHash('sha256');
  const paths=await readdir(root,{recursive:true});
  for(const path of paths.sort()){
    if(!/\.(js|css|html|webp)$/.test(path))continue;
    hash.update(path).update(await readFile(new URL(path,root)));
  }
  return hash.digest('hex');
}
