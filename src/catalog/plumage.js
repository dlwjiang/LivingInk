import { flow } from './watercolor.js';

// Each row fixes root, tip, signed width, bow, wash strength and roundness.
// Reflect the width to let the darker leading vane trade sides. The last
// feathers of the fan round off, the outer primaries end in thin points.
export function fan(b,style,rows){
  const {wash,edge,shade=.46,shaft=.36,round=.66,lift='rice',label='Flight feather'}=style;
  for(const [x,y,u,v,w,bend,alpha=1,end=round] of rows){
    const dx=u-x,dy=v-y,len=Math.hypot(dx,dy),r=Math.abs(w);
    const p=(t,h=0)=>{
      const d=(bend*4*t*(1-t)+h*w)/len;
      return [x+dx*t-dy*d,y+dy*t+dx*d];
    };
    const k=.16+.28*end,j=.48+b.r()*.18;
    const path='M'+p(0)+' C'+[...p(.12,-.34),...p(.54,-.5),...p(.86,-k)]
      +' Q'+[...p(1+.014*end,-.46*end),u,v]
      +' C'+[...p(1,.6*end),...p(.58,j+.21),...p(.24,.48)]
      +' Q'+[...p(.08,.32),x,y]+'Z';
    const strength=alpha*(.92+.08*b.r());
    b.group(label,.19+len/1800,()=>{
      b.wash(path,flow(x,y,u,v,...wash),strength,.64);
      b.clip(path,()=>{
        const a=.8+b.r()*.26;
        const leading='M'+p(.04,.07)+' Q'+[...p(.66,.04),...p(a,-.32)]
          +' L'+p(1.04,-.79)+' '+p(.45,-.81)+' '+p(0,-.41)+'Z';
        b.wash(leading,edge,shade*strength,.65);
        b.stroke([...p(.12,.13),...p(.31,.32),...p(.65,.22),...p(.98,.18)],
          .23*r,lift,strength*(.08+.28*b.r()),.72);
        b.lobe(...p(.79,-.23),len*.21,r*.21,Math.atan2(dy,dx),edge,shade*.48,.42);
        if(len>50){
          for(let i=0;i<3;i++){
            const t=.37+.49*b.r();
            b.stroke([...p(t,.1),...p(t+.03,.24),...p(t+.07,.31),...p(t+.13,.67)],
              .7+b.r(),i===2?edge:lift,.22*strength,.47);
          }
        }
        b.stroke([...p(.05,-.08),...p(.29,-.28),...p(.78,-k),u,v],
          r*.17,edge,strength*shade,.39);
        if(shaft)b.stroke([...p(.06),...p(.33,.04),...p(.72,.07),...p(.98,.04)],
          Math.max(.89,.066*r),lift,shaft*strength,.32);
      });
    },'feather',t=>p(t));
  }
}

export function gaze(b,x,y,r,iris='gold'){
  b.group('Iris and reflected sky',.24,()=>{
    const deep=b.opts?.dark?'paper':'ink',shine=b.opts?.dark?'ink':'snow';
    b.dot(x,y,r*1.44,r*1.28,'warm',.91);
    b.dot(x,y,r*1.25,r*1.15,shine,.85);
    b.dot(x,y,r*1.12,r*1.05,iris,.98);
    b.dot(x-.11*r,y-.04*r,r*.86,r*.91,deep);
    b.dot(x-.4*r,y-.43*r,.26*r,.21*r,shine,1,-.4);
    b.dot(x+.41*r,y+.38*r,.12*r,.095*r,shine,.88);
    b.stroke([x-r*1.64,y,x-r*.75,y-r*1.7,x+r*.64,y-r*1.7,x+r*1.76,y-r*.23],r*.29,deep,.93);
  });
}
