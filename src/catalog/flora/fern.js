import { LivingInk } from '../../core/registry.js';
import { axis, dew, point, stations } from './botanical.js';

const fronds=[
  [244,455,241,228,159,72,53,90],
  [251,455,282,246,367,183,465,209],
  [234,456,182,319,97,289,44,337],
  [260,456,313,380,399,340,452,386],
  [250,452,272,342,211,232,289,126]
];
const stems=fronds.map(c=>stations(c,14));
const clusters=[{stem:4,root:[289,126],tip:[338,79]}];

function rachis(b,c,w){
  const [x,y,u,v,a,h,m,n]=c;
  b.group('Lay down the central rib',.35,()=>{
    b.wash('M'+[x-w,y]+' C'+[u-w,v,a-w*.37,h,m,n]+' C'+[a+w*.52,h,u+w,v,x+w,y]+'Z','moss',.89,1.05);
    b.stroke(c,w,'coal',.69,.69);
    b.stroke([x-2,y,u-3,v,a-2,h,m,n],1.5,'sage',.91,.21);
  });
}
// Cut a serrated pinna around its midrib, each lobe tapering as the rib narrows.
function pinna(b,root,tip,w,bow,color,alpha,fertile){
  const p=axis(root,tip);
  const q=(t,h=0)=>p(t,bow*Math.sin(t*Math.PI)+h*w*(1-t*t));
  let shape='M'+root;
  for(let i=0;i<6;i++){
    const t=i*.143;
    shape+=' Q'+[...q(t+.075,-.75),...q(t+.18,-.64)]+' L'+q(t+.143,-.36);
  }
  shape+=' L'+tip;
  for(let i=5;i>=0;i--){
    const t=i*.143;
    shape+=' L'+q(t+.18,.69)+' Q'+[...q(t+.066,.7),...q(t,i?.37:0)];
  }
  shape+='Z';
  b.wash(shape,color,alpha,.89);
  b.stroke([...root,...p(.34,bow*1.27),...p(.66,bow*1.28),...tip],w*.14,'sage',alpha,.14);
  b.stroke([...root,...p(.24,bow-w*.52),...p(.61,bow*1.3-w*.26),...tip],w*.42,'coal',alpha*.54,.59);
  if(fertile)for(let i=1;i<6;i++){
    const t=.109*i;
    b.dot(...q(t,.3),w*(1-t)*.1,w*.078,'rust',.83);
    b.dot(...q(t+.043,-.3),w*(1-t)*.12,w*.078,'amber',.91);
  }
}
function frond(b,i,n,length,color,alpha){
  const curve=fronds[i],dir=i%2?1:-1;
  rachis(b,curve,i<2?6:4);
  for(let j=0;j<n;j++){
    b.group('Work outwards in paired pinnae',.24,()=>{
      for(const sign of [-1,1]){
        const t=.17+.78*(j+(sign>0?.34:0))/n;
        const root=point(curve,t),ahead=point(curve,t+.01);
        const a=Math.atan2(ahead[1]-root[1],ahead[0]-root[0])+sign*(1.27-.67*t+.13*b.r());
        const l=length*(.84+.23*b.r())*(.21+.79*Math.sin((t*.99+.037)*Math.PI));
        const tip=[root[0]+Math.cos(a)*l,root[1]+Math.sin(a)*l];
        pinna(b,root,tip,length*.192*(1-.61*t*t),-sign*l*.108,
          sign===dir?color:(j%3?'moss':color),alpha*(.87+.13*b.r()),i===1&&sign>0&&j%3===0);
      }
    });
  }
  pinna(b,point(curve,.9),curve.slice(-2),length*.14,dir*4,color,alpha,false);
}
function stem(b){
  rachis(b,fronds[4],5);
  for(let j=0;j<7;j++){
    const root=point(fronds[4],.46+j*.073),s=j%2?-1:1;
    pinna(b,root,[root[0]+s*(18+b.r()*12)+5,root[1]-34],11,s*4,'moss',.94,false);
  }
}
function crozier(b){
  const whorl='M284 128 C300 82 347 63 373 93 C403 124 368 174 336 147 C318 131 336 105 352 116 Q366 126 350 134 Q346 121 342 132 C346 147 375 132 362 108 C340 80 307 109 293 132Z';
  b.wash(whorl,'moss',.94,1.23);
  b.clip(whorl,()=>{
    b.stroke([289,129,324,54,390,86,377,124],11,'jade',.96,.78);
    b.stroke([385,120,376,167,322,152,341,116],10,'coal',.67,.72);
    b.stroke([292,129,312,96,345,64,378,108],4,'sage',.98);
  });
  b.group('Unroll the young fiddlehead',.42,()=>{
    for(const c of [[289,128,320,66,365,80,375,108],[375,108,390,151,337,163,334,131]]){
      for(let j=0;j<11;j++){
        const root=point(c,j/11),d=point(c,j/11+.01);
        const a=Math.atan2(d[1]-root[1],d[0]-root[0]);
        const tip=[root[0]+19*Math.sin(a),root[1]-19*Math.cos(a)];
        b.leaf(...root,...tip,7,j%2?'jade':'sage',.87,7);
        b.dot(...root,2.8,1.34,'gold',.82,a);
      }
    }
    dew(b,[364,95],4);
  });
}
LivingInk.registerSubject({
  id:'fern',name:'Wood Fern',kind:'flora',archetype:'cantileverSway',group:'Sway Stems',
  summary:'A coiled fiddlehead above arching fronds with copper spore clusters',
  spec:{center:[249,254],stems,clusters,flexibility:.39,anchors:{
    perch:[336,79,'cluster0'],perch0:[...stems[0][12],'stem0'],perch1:[...stems[1][12],'stem1']
  }},
  labels:{stem0:'Arch in deep jade',stem1:'Frond with spore clusters',stem2:'Low left frond',
    stem3:'Lower leaflets',stem4:'Tender stem',cluster0:'Unrolling crozier'},
  layers:{stem0:b=>frond(b,0,16,79,'jade',.93),stem1:b=>frond(b,1,13,65,'moss',.87),
    stem4:stem,cluster0:crozier,stem2:b=>frond(b,2,10,48,'jade',.78),stem3:b=>frond(b,3,9,45,'jade',.91)}
});
