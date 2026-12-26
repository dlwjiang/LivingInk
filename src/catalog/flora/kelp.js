import { LivingInk } from '../../core/registry.js';
import { spline } from '../../core/math.js';
import { ribbon } from '../ribbons.js';
import { flow, pool, stain } from '../watercolor.js';
import { axis, frame, stalk } from './botanical.js';

const hold=[171,423];
// The float straddles the end of a narrow stipe and the start of the blade.
// Each lamina is a continuation of the same joint chain. Give the folded
// edges enough stations to pass an undulation through the entire length.
const bases=[
  [hold,[134,369],[113,307],[119,243],[145,201]],
  [hold,[146,366],[130,310],[142,260],[181,213]],
  [hold,[163,391],[158,353],[168,318]],
  [hold,[132,381],[95,316]],
  [[145,201],[169,192],[193,196]]
];
const margins=[
  [[155,137],[181,104],[216,85],[257,52],[297,30],[346,22]],
  [[227,146],[284,116],[324,113],[375,109],[410,81],[421,32]],
  [[200,282],[252,249],[292,258],[337,281],[375,285],[418,265],[457,241]],
  [[75,284],[93,229],[123,176],[156,141]],
  [[225,205],[275,227],[324,242],[373,213],[406,165],[428,151]]
];
const joints=[14,13,8,8,4];
const stems=bases.map((line,i)=>{
  const axis=spline(line,joints[i]);
  return axis.concat(spline([axis.at(-1),...margins[i]],38).slice(1));
});

function float(b,x,y,u,v,w){
  const p=axis([x,y],[u,v]);
  const a=Math.atan2(v-y,u-x);
  const d='M'+p(-.08)+' C'+[...p(.11,-1.26*w),...p(.78,-1.41*w),...p(1.07)]+
    ' C'+[...p(.92,w*1.18),...p(.23,w*1.29),...p(-.08)]+'Z';
  b.group('Light an amber float',.31,()=>{
    b.wash(d,pool(...p(.57,-w*.42),w*1.54,'cream','amber','bark'),.95,.71);
    b.clip(d,()=>{
      b.stroke([...p(0),...p(.29,w*.82),...p(.7,w*.74),...p(1)],w*.48,'olive',.61,.32);
      b.stroke([...p(.29,-w*.33),...p(.42,-w*.53),...p(.57,-w*.51),...p(.81,-w*.24)],
        w*.48,'cream',.93,.37);
      b.dot(...p(.68,-w*.28),w*.22,w*.13,b.opts.dark?'ink':'snow',.93,a);
    });
    b.lobe(...p(-.04),w*.47,w*.29,a,'bark',.87,.22);
  });
}

function stipe(b,i){
  const line=stems[i].slice(0,joints[i]+1);
  stalk(b,line,3.79,3.3,'olive','bark',.92);
  b.stroke([...line[0],...line[1],...line[2],...line[3]],3.91,'bark',.88,.68);
  if(i===2)float(b,...line[2],...line[4],7.96);
  if(i!==4)float(b,...line.at(-3),...line.at(-1),[10.7,12.4,9.7,9.57][i]);
}
function blade(b,index,w,phase,a){
  const line=stems[index].slice(joints[index]);
  function width(t,i,side){
    const fold=.78+.28*Math.sin(12*t+phase)+.2*Math.sin(22*t+.5*phase+side);
    const wave=.92+.077*Math.cos(4.37*i+side)+.035*Math.sin(2.1*i);
    return w*wave*fold*(.09+Math.pow(Math.sin(t*Math.PI),.71))*(1-t**10);
  }
  const strip=ribbon(line,width);
  const {shape,at}=strip,start=line[0],end=line.at(-1);
  const d=shape();
  b.group('Draw out a long blade of kelp',.52,()=>{
    b.wash(d,flow(...start,...end,'olive',['olive',.83,.37],['willow',.81,.68],'straw'),a,.68);
    b.clip(d,()=>{
      const fold=t=>.71*Math.sin(t*8.2+.64*phase)-.17;
      b.wash(shape(-1,fold),flow(...start,...end,'cedar','olive','buff'),a*.6,.61);
      b.wash(shape(t=>fold(t)*.38,t=>.74-.49*Math.sin(t*13-phase)),
        flow(...start,...end,'willow','straw','buff'),a*.41,.51);
      b.wash(shape(t=>.09*Math.sin(t*18),t=>.17+.11*Math.cos(t*21)),
        flow(...start,...end,'cedar','olive','warm'),a*.43,.49);
      for(let j=0;j<7;j++){
        const i=3+5*j;
        const [x,y]=at(i,b.r()-.5),[u,v]=line[i+1];
        stain(b,x,y,w*.93,w*.6,Math.atan2(v-y,u-x),j%2?['olive','warm']:['lichen','buff','cedar'],a*.41,6);
      }
    });
  },'bloom',t=>line[Math.round(t*(line.length-1))]);
  b.group('Follow the ridges of the fold',.42,()=>{
    b.clip(d,()=>{
      for(let j=0;j<=30;j+=5){
        const s=j%2?-.91:.91;
        b.stroke([...at(j,s),...at(j+1,s),...at(j+4,s),...at(j+6,s)],1.89,'olive',a*.72,.42);
        b.stroke([...at(j,0),...at(j+2,0),...at(j+4,.03),...at(j+6,-.03)],1.32,'cedar',a*.59,.43);
        b.stroke([...at(j,-.07),...at(j+1,-.09),...at(j+4,-.05),...at(j+7,-.1)],2.3,'straw',a*.54,.48);
      }
    });
  },'stagger',t=>line[Math.round(t*(line.length-1))]);
}

function holdfast(b){
  b.lobe(...hold,14,10,.56,'bark',.79,.41);
  b.lobe(166,418,11,6.6,.71,'cedar',.87,.49);
  // Haptera branch outward and recurve as they meet the rock.
  for(let i=0;i<11;i++){
    const a=(i-5)*.267,f=frame(171,422,a,.93+.54*b.r(),.72+.48*b.r());
    b.group('Branch one finger of the holdfast',.2,()=>{
      const paint=flow(...hold,...f.at(0,47),'coal','warm','buff');
      const line=spline([[0,-3],[2,9],[-3,18],[3,32],[-2,40],[1,49]].map(([x,y])=>
        f.at(x+b.r()*7-3.5,y)),13);
      b.wash(ribbon(line,t=>(1-t)*3.7+.23).shape(),paint,.79,.69);
      for(let j=3;j<10;j+=3){
        const [x,y]=line[j],d=i%2?-1:1;
        b.lobe(x,y,2.7,1.98,a,'warm',.69,.53);
        b.stroke([x,y,...f.at(12*d,j*4),...f.at(8*d,j*4+9),...f.at(18*d,j*4+12)],
          2.53,paint,.81,.53);
      }
    });
  }
}

LivingInk.registerSubject({
  id:'kelp',name:'Giant Kelp',kind:'flora',archetype:'cantileverSway',group:'Water Flora',
  summary:'Golden floats and long olive blades turning in one current above a branching holdfast',
  spec:{center:[249,254],stems,parents:{4:0},submerged:true,flexibility:.36,anchors:{
    perch:[...hold,'stem0'],perch0:[346,22,'stem0'],perch1:[457,241,'stem2']
  }},
  labels:{stem0:'High blade',stem1:'Rising on an amber float',stem2:'Low rippling fold',
    stem3:'Narrow west blade',stem4:'Distant translucent blade'},
  layers:{stem3(b){stipe(b,3);blade(b,3,17,.8,.65)},
    stem4(b){stipe(b,4);blade(b,4,27,2.2,.61)},
    stem2(b){stipe(b,2);blade(b,2,24,2.59,.81)},
    stem0(b){stipe(b,0);blade(b,0,31.5,.12,.78);holdfast(b)},
    stem1(b){stipe(b,1);blade(b,1,33,.81,.81)}}
});
