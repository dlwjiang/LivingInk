// Optional integration check for the built gallery using an isolated browser and no server.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

// Run inside an isolated copy of the demo closure to inspect the real drawing buffers.
export function runGalleryCheck(checks,flags=[],{forceCPU=true,source=new URL('../demo.html',import.meta.url)}={}){
  const chrome=process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const dir=mkdtempSync(join(tmpdir(),'living-ink-gallery-'));
  try {
    const file=join(dir,'gallery.html');
    const demo=readFileSync(source,'utf8');
    const page=demo.replace(/start\(\)\.catch\(err=>\{[^\n]*/,()=>`start().then(${checks}).then(summary=>{
      document.documentElement.innerHTML='<body>'+summary+'</body>';
    }).catch(error=>document.documentElement.innerHTML='<body>FAIL '+error.stack+'</body>');`);
    writeFileSync(file,page);
    const result=execFileSync(chrome,[
      '--headless','--disable-background-networking','--disable-sync','--no-first-run',
      '--disable-component-update','--disable-extensions','--user-data-dir='+join(dir,'profile'),
      ...(forceCPU?['--disable-gpu','--disable-webgl']:[]),
      '--window-size=1200,840',...flags,'--dump-dom',pathToFileURL(file).href+(forceCPU?'#canvas2d':'')
    ],{maxBuffer:32*1024*1024,timeout:240000,encoding:'utf8',stdio:['ignore','pipe','pipe']});
    const summary=result.match(/<body>(Passed [^<]+)<\/body>/);
    if(!summary)throw Error(result.slice(result.indexOf('<body'),result.indexOf('<body')+250));
    console.log(summary[1]);
  }finally{
    rmSync(dir,{recursive:true,force:true,maxRetries:3});
  }
}
