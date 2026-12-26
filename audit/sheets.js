// Canvas previews use the same offline ESM and default pigments as the studio.
// Keep the panels fixed in drawing coordinates so changes of pose are visible.
const light='#f5f1e8',night='#141824';

function panel(w,h,paper=light){
  const ctx=Paper.canvas(w,h).getContext('2d');
  ctx.imageSmoothingQuality='high';
  if(paper){
    ctx.fillStyle=paper;
    ctx.fillRect(0,0,w,h);
  }
  return ctx;
}
function caption(ctx,x,y,title,dark=false){
  ctx.fillStyle=dark?'#e0dede':'#353e35';
  ctx.font='19px Georgia,serif';
  ctx.textAlign='center';
  ctx.fillText(title,x,y);
}

function collection(ids,dark,refresh){
  const order=LivingInk.listSubjects(),out={};
  const w=276,h=291;
  const sheet=panel(6*w,Math.ceil(order.length/6)*h,dark?night:light);
  for(const id of ids){
    const ctx=panel(506,506,null);
    for(const {source} of LivingInk.paint(id,{dark})){
      ctx.drawImage(source,0,0,506,506);
      source.width=0;
    }
    if(!dark)out[id]=ctx.canvas;
    if(!refresh)continue;
    const index=order.findIndex(s=>s.id===id);
    const x=index%6*w,y=Math.floor(index/6)*h;
    sheet.drawImage(ctx.canvas,x+9,y+3,w-18,w-18);
    caption(sheet,x+w/2,y+h-14,order[index].name,dark);
    sheet.strokeStyle=dark?'#252d3e':'#e3ded1';
    sheet.strokeRect(x+.5,y+.5,w-1,h-1);
  }
  if(refresh)out[dark?'nocturne':'menagerie']=sheet.canvas;
  return out;
}

function landscapes(){
  const w=810,h=473,band=50;
  const ctx=panel(2*w,Math.ceil(Habitats.PRESETS.length/2)*(h+band));
  const moments=[2.55,1.16,1.36,1.1,.84,1.14,1.08,.98];
  for(const [index,{id,name,preferredDark:dark}] of Habitats.PRESETS.entries()){
    const x=index%2*w,y=Math.floor(index/2)*(h+band);
    const canvas=Paper.canvas(960,560);
    const scene=Habitats.createPreset(id,{canvas,dark,forceCPU:true});
    for(let step=0;step<Math.round(60*moments[index]);step++)scene.step(1/60);
    scene.draw();
    ctx.fillStyle=dark?night:light;
    ctx.fillRect(x,y,w,h+band);
    ctx.drawImage(canvas,x,y,w,h);
    caption(ctx,x+w/2,y+h+25,name,dark);
    ctx.strokeStyle=dark?'#252d3e':'#dedbce';
    ctx.strokeRect(x+.5,y+.5,w-1,h+band-1);
    scene.dispose();
    canvas.width=0;
  }
  return ctx.canvas;
}

function movements(){
  const ids=['frog','cat','kingfisher','butterfly','moth','plum-blossom'];
  const frames=[['ambient',.21],['ambient',.43],['ambient',2.17],['turn',3.3],['dart',.08],['perch',2.1]];
  const size=298,h=size+38,ctx=panel(size*frames.length,h*ids.length);
  const canvas=Paper.canvas(506),rig=new MeshRig.Renderer(canvas,true);
  for(const [row,id] of ids.entries()){
    rig.set(id,LivingInk.paint(id));
    const {spec,name}=LivingInk.getSubject(id);
    const y=row*h;
    for(const [i,[mode,t]] of frames.entries()){
      const x=i*size,steer=mode==='turn'?-.72:0;
      const pose=LivingInk.pose(id,t,mode,steer,mode==='dart'?.35:0,.1,[steer,steer],{
        wingPhase:spec.aero?t*spec.aero.omega*(mode==='dart'?1.34:1):undefined,
        perch:mode==='perch'?1:0
      });
      rig.draw(pose,{center:[253,253],x:253,y:253,c:.92,s:0,dpr:1});
      ctx.drawImage(canvas,x,y+38,size,size);
      ctx.fillStyle='#e8e5db';
      ctx.fillRect(x,y,size,38);
      caption(ctx,x+size/2,y+25,i===0?name+'  ·  '+t+' s':mode+'  ·  '+t+' s');
    }
  }
  rig.dispose();
  return ctx.canvas;
}

function examples(proofs){
  const rows=[...document.querySelectorAll('[data-example]')];
  const size=402,band=44,ctx=panel(3*size,(size+band)*rows.length);
  for(const [i,row] of rows.entries()){
    const id=row.dataset.example,y=i*(size+band);
    const reference=row.querySelector('img'),baseline=row.querySelector('img:last-child');
    const labels=[reference.alt,'Earlier drawing','Updated drawing'];
    ctx.fillStyle='#e8e5db';
    ctx.fillRect(0,y,ctx.canvas.width,band);
    [reference,baseline,proofs[id]].forEach((img,j)=>{
      const k=Math.min(size/img.width,size/img.height),x=j*size;
      if(!Number.isFinite(k))throw Error('Missing comparison image for '+id);
      caption(ctx,x+size/2,y+29,labels[j]);
      ctx.drawImage(img,x+(size-k*img.width)/2,y+band+(size-k*img.height)/2,k*img.width,k*img.height);
    });
  }
  return ctx.canvas;
}
