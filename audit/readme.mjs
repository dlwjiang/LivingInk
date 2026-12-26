// Repaint the README from the checked-in rigs. This is separate from the
// watercolor comparison plates. It requires local Chrome and FFmpeg.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

function cover(){
  const {sin,cos,PI}=Math;
  const width=1200,height=320,dpr=1.5;
  const sheet=Paper.canvas(width*dpr,height*dpr),ctx=sheet.getContext('2d');
  const art=Paper.canvas(sheet.width,sheet.height),rig=new MeshRig.SceneRenderer(art,true);
  const tile=ctx.createPattern(Paper.substrate(false),'repeat');
  const subjects={};
  ctx.scale(dpr,dpr);
  function study(id,x,y,size,angle,t,params={},flip=false){
    const actor=subjects[id]??={id,brush:{ink:'sumi',scale:1.5}};
    actor.pose=LivingInk.pose(id,t,'ambient',0,0,0,[0,0],params);
    const scale=size*dpr/506;
    actor.view={center:[253,253],x:x*dpr,y:y*dpr,c:scale*cos(angle),s:scale*sin(angle),flip,dpr};
    return actor;
  }
  function type(){
    ctx.fillStyle='#292823';
    ctx.font='104px Baskerville, Georgia, serif';
    ctx.textAlign='center';
    ctx.letterSpacing='-3px';
    ctx.fillText('Living Ink',584,181);
    ctx.fillStyle='#69665e';
    ctx.font='16px Georgia, serif';
    ctx.letterSpacing='3.4px';
    ctx.fillText('A MOVING MENAGERIE',594,239);
    ctx.letterSpacing='0px';
    ctx.save();
    ctx.translate(823,133);ctx.rotate(-.045);
    ctx.fillStyle='#b0442d';
    ctx.beginPath();ctx.roundRect(-19,-19,38,38,5);ctx.fill();
    ctx.strokeStyle='#f8f2df';ctx.lineWidth=.85;
    ctx.beginPath();ctx.roundRect(-16.5,-16.5,33,33,3);ctx.stroke();
    ctx.fillStyle='#fff8e9';ctx.font='bold 26px Songti SC, serif';
    ctx.fillText('墨',0,9);
    ctx.restore();
  }
  return phase=>{
    ctx.fillStyle=tile;ctx.fillRect(0,0,width,height);
    const x=970+sin(phase)*6,y=147+cos(phase)*6;
    for(let k=0;k<3;k++){
      ctx.beginPath();ctx.ellipse(x+27,y-80,61+k*16+sin(phase)*8,18+k*7,.07,.3+k*.1,5.4-k*.26);
      ctx.strokeStyle='rgba(72,71,65,'+(.19-.04*k)+')';ctx.lineWidth=1.4-k*.25;ctx.stroke();
    }
    const actors=[
      study('plum-blossom',76,43,410,.69,.8+.75*sin(phase-.6)),
      study('swallow',229+9*cos(phase),197+5*sin(phase),225,-.22,1.55+.72*cos(phase),{wingPhase:phase*4+1.25,flex:.86},true),
      study('sumi',x,y,309,-.065+.055*sin(phase),.5+.34*cos(phase-.18),{swimPhase:phase*2+1.6,flex:.98}),
      study('water-lily',1152,227,238,-.05,.2+1.1*sin(phase-.9))
    ];
    rig.draw(actors);
    ctx.drawImage(art,0,0,width,height);
    type();
    const result=Paper.canvas(width,height),out=result.getContext('2d');
    out.imageSmoothingQuality='high';
    out.drawImage(sheet,0,0,width,height);
    return result;
  };
}

function catalog(){
  const ids=['sumi','ochre','betta','manta','shrimp','turtle',
    'jellyfish','cuttlefish','tadpole','frog','dragonfly','bee',
    'crane','heron','swallow','kingfisher','sparrow','butterfly',
    'moth','cat','fox','hare','fawn','hedgehog',
    'pine','bamboo','maple','plum-blossom','willow','wisteria',
    'fern','poppy','iris','reeds','water-lily','kelp'];
  for(const {id} of LivingInk.listSubjects())if(!ids.includes(id))ids.push(id);
  const w=260,h=264,sheet=Paper.canvas(6*w,Math.ceil(ids.length/6)*h),ctx=sheet.getContext('2d');
  ctx.fillStyle='#f5f1e8';ctx.fillRect(0,0,sheet.width,sheet.height);
  ctx.imageSmoothingQuality='high';ctx.textAlign='center';
  for(const [i,id] of ids.entries()){
    const x=i%6*w,y=Math.floor(i/6)*h;
    const tile=Paper.canvas(506),p=tile.getContext('2d');
    for(const {source} of LivingInk.paint(id,{ink:'sumi'})){
      p.drawImage(source,0,0,506,506);source.width=0;
    }
    ctx.drawImage(tile,x+16,y+3,w-32,w-32);
    ctx.strokeStyle='#ddd8cc';ctx.strokeRect(x+.5,y+.5,w-1,h-1);
    ctx.fillStyle='#48463f';ctx.font='20px Menlo, monospace';
    ctx.fillText(id,x+w/2,y+h-16);tile.width=0;
  }
  return sheet;
}

const chrome=process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const path=fileURLToPath(new URL('../previews/',import.meta.url));
const tmp=mkdtempSync(join(tmpdir(),'living-ink-readme-'));
try{
  const file=join(tmp,'page.html');
  const bundle=readFileSync(new URL('../dist/living-ink.esm.js',import.meta.url),'utf8');
  const preview=process.argv.includes('--preview');
  const count=preview?11:80;
  writeFileSync(file,`<!doctype html><meta charset="utf-8"><body><pre></pre>
  <script type="module">
  ${bundle}
  try {
    Paper.cotton();
    const draw=(${cover})();
    const png=c=>c.toDataURL().split(',')[1];
    const frames=Array.from({length:${count}},(_,i)=>png(draw(i*2*Math.PI/${count})));
    document.querySelector('pre').textContent=JSON.stringify({frames,grid:png((${catalog})())});
  }catch(e){document.querySelector('pre').textContent=JSON.stringify({error:e.stack})}
  </script>`);
  const result=execFileSync(chrome,[
    '--headless','--no-first-run','--disable-background-networking','--disable-sync',
    '--disable-component-update','--disable-extensions','--disable-gpu',
    '--user-data-dir='+join(tmp,'profile'),'--dump-dom',pathToFileURL(file).href
  ],{maxBuffer:180*1024*1024,timeout:200000,encoding:'utf8',stdio:['ignore','pipe','pipe']});
  const {error,frames,grid}=JSON.parse(result.match(/<pre>([^<]+)<\/pre>/)[1]);
  if(error)throw Error(error);
  const save=(name,data)=>writeFileSync(join(tmp,name),Buffer.from(data,'base64'));
  frames.forEach((data,i)=>save('frame-'+i+'.png',data));
  save('sumi.png',grid);
  if(preview){
    console.log(tmp);
  }else{
    mkdirSync(path,{recursive:true});
    const gif=execFileSync('ffmpeg',['-v','error','-framerate','20','-i',join(tmp,'frame-%d.png'),
      '-filter_complex','split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=none',
      '-loop','0','-f','gif','-'],{maxBuffer:32*1024*1024});
    writeFileSync(join(path,'living-ink.gif'),gif);
    writeFileSync(join(path,'living-ink.png'),Buffer.from(frames[0],'base64'));
    writeFileSync(join(path,'sumi.png'),Buffer.from(grid,'base64'));
    console.log('Rendered '+count+' frames and the sumi catalog.');
  }
}finally{if(!process.argv.includes('--preview'))rmSync(tmp,{recursive:true,force:true,maxRetries:3})}
