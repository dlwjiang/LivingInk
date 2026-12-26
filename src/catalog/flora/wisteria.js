import { LivingInk } from '../../core/registry.js';
import { spline } from '../../core/math.js';
import { ribbon } from '../ribbons.js';
import { flow, lines, pool, stain } from '../watercolor.js';
import { axis, frame } from './botanical.js';
import { wood } from './wood.js';

const bough=[[478,42],[436,63],[415,85],[380,91],[342,94],[301,90],[266,84],
  [231,66],[199,64],[163,67],[134,79],[109,89]];
const strands=[
  spline([[219,64],[162,105],[120,155],[87,213],[82,272],[86,323]],19),
  spline([[265,84],[237,142],[224,219],[206,308],[205,399],[215,457]],30),
  spline([[344,94],[353,154],[364,222],[369,311],[374,391]],24),
  spline([[374,92],[360,108],[389,140],[417,192],[444,271]],13),
  spline([[157,68],[105,91],[69,128],[36,172]],10)
];

function leaflet(b,x,y,u,v,w,h,a){
  a*=.76;
  w*=1.13;
  const p=axis([x,y],[u,v]),angle=Math.atan2(v-y,u-x);
  const d='M'+[x,y]+' C'+[...p(.27,h-w*1.32),...p(.61,h-.82*w),...p(1,0)]+
    ' Q'+[...p(.83,h+w*.34),...p(.58,h+w*.62)]+
    ' Q'+[...p(.24,h+w),x,y]+'Z';
  b.group('Open a folded olive leaflet',.23,()=>{
    b.wash(d,flow(x,y,u,v,'cedar','lichen','willow'),a,.69);
    b.clip(d,()=>{
      stain(b,...p(.41,h),w*1.56,w,angle,['olive','moss','lichen'],.33*a,8);
      b.stroke([x,y,...p(.3,h-.62*w),...p(.72,h-.53*w),u,v],w*.82,'moss',.42*a,.63);
      b.stroke([x,y,...p(.25,h+.47*w),...p(.68,h+.31*w),u,v],w*.4,'willow',.46*a,.6);
    });
    b.stroke([x,y,...p(.26,h),...p(.69,h),u,v],1.28,'cedar',.66*a,.41);
  });
}
function vine(b){
  wood(b,bough,[9,8.3,7,5.9,4.3,3.1,2.3,1.89,1.38,1.3,1.2,.64],.6,true);
  lines(b,[
    [5.16,'warm',.89,379,91,363,67,305,48,266,84],
    [3.4,'olive',.81,371,88,355,72,301,50,265,83],
    [2.1,'bark',.92,354,76,347,82,313,42,299,61],
    [3.1,'warm',.85,230,66,204,53,197,72,180,63]
  ]);
  for(const args of [
    [299,89,361,81,9,-4,.51],[261,83,211,57,8,7,.69],[197,64,151,45,9,5,.51],
    [201,66,187,117,16,3,.62],[161,68,154,130,17,-4,.69],[151,71,69,74,11,13,.7],
    [131,80,150,149,16,-6,.91],[110,89,99,158,16,6,.84],[111,89,24,121,14,17,.7]
  ])leaflet(b,...args);
}
function shoot(b,i){
  const cane=ribbon(strands[i],t=>1.78-1.19*t);
  b.wash(cane.shape(),'warm',.82,.58);
  const leaves=i===3?[
    [357,108,432,110,13,-12,.53],[358,108,309,142,14,7,.58],[373,124,321,181,14,4,.64],
    [377,126,452,157,16,-15,.55],[388,139,350,207,18,8,.87],[397,151,474,203,16,-7,.81],
    [404,166,391,236,16,3,.77],[418,196,444,271,17,0,.84]
  ]:[[87,103,36,172,13,6,.84],[95,96,51,143,9,0,.44]];
  for(const args of leaves)leaflet(b,...args);
}

// One broad, pale standard behind the keel and a pair of smaller wings.
// The panels become narrow and twisted as each flower turns to the side.
function floret(b,x,y,r,a,squash,tone,rich){
  r*=1.14;
  const f=frame(x,y,a,r/28,r/28*squash),{path,at,curve}=f;
  const face=path('M0 6 C-21 15 -32 5 -29 -9 Q-30 -21 -18 -23 Q-11 -32 -3 -23 Q2 -28 10 -25 C26 -29 36 -5 26 3 Q18 14 0 6Z');
  const base=rich?'orchid':'lilac';
  b.group('Wash the standard in lavender',.28,()=>{
    b.wash(face,'rice',.49,.27);
    b.wash(face,pool(...at(0,-4),1.25*r,'rice',[rich?'lilac':'wisteria',.76],base),tone*.96,.82);
    b.clip(face,()=>{
      stain(b,...at(-18,-12),r*.68,r*.58,a,[base,'iris','wisteria'],.41*tone,6);
      b.stroke(curve(0,5,-6,-3,-12,-18,-4,-29),r*.071,'iris',.51*tone,.46);
      b.stroke(curve(-5,7,-33,6,-37,-27,-7,-24),r*.067,'violet',tone*.58,.43);
      b.stroke(curve(2,2,3,-3,12,-16,20,-23),r*.1,'rice',.73*tone,.43);
      b.lobe(...at(1,1),r*.14,r*.29,a,'pollen',.79*tone,.17);
    });
  });
  b.group('Fold the violet keel',.18,()=>{
    for(const s of [-1,1]){
      const {path,at}=frame(x,y,a,r*s/28,r*squash/28);
      b.wash(path('M2 -4 C0 9 23 12 13 25 Q2 29 -2 16 Q-4 10 2 -4Z'),
        flow(...at(0,0),...at(10,22),base,'amethyst'),tone*(s>0?.87:.7),.69);
    }
    b.stroke(curve(-1,4,0,13,-7,19,1,24),1.49,'wisteria',tone*.83,.58);
    b.stroke(curve(-2,-8,-1,4,-5,7,-11,10),1.82,'amber',tone*.75,.38);
  });
}

function spur(b,base,x,y){
  b.stroke([...base,x,y-18,x,y-6,x,y],1.92,'olive',.65,.37);
}
function buds(b,i,first,w,tone){
  const line=strands[i];
  for(let k=first;k<line.length-1;k++){
    const t=(k-first)/(line.length-1-first),s=(k+i)%2?1:-1;
    const u=w*(.84-.57*t)*s*(.51+.84*b.r()),v=w*(.01+.7*b.r());
    const [x,y]=line[k],r=w*(.63-.29*t)*(.7+.6*b.r());
    const f=frame(x+u,y+v,(-1.02+.41*t+.5*b.r())*s,r/16,r/14);
    b.group('Close a violet bud',.18,()=>{
      spur(b,[x,y],x+u,y+v);
      const d=f.path('M0 -6 C-1 3 -17 7 -12 18 Q-11 27 3 24 Q22 23 10 8 Q0 3 0 -6Z');
      b.wash(d,flow(...f.at(-11,12),...f.at(11,18),k%3?'amethyst':'iris','orchid','lilac'),tone*.89,.71);
      b.lobe(...f.at(1,1),r*.21,r*.37,-.52*s,'olive',.76,.34);
      b.stroke(f.curve(2,2,3,11,9,20,1,24),1.5,'wisteria',tone*.81,.46);
      b.stroke(f.curve(-2,1,-5,7,-20,18,-6,22),1.1,'amethyst',tone*.78,.26);
    });
  }
  const [x,y]=line.at(-1);
  b.lobe(x,y+4,4.31,8.42,-.24,'amethyst',.69,.24);
  b.lobe(x+1,y+5,3,4.28,-.34,'lilac',.79);
}
const flowers=[
  [[5,153,154,19,.26,.82],[7,101,167,21,.06,.87],[8,136,190,17,-.33,.94],
    [8,83,210,14,.48,.88],[10,105,213,13,-.48,1]],
  [[2,278,133,31,-.47,.88],[2,213,130,30,.36,.96],[6,177,186,29,.42,.98],
    [4,233,161,32,.08,1.04],[6,260,190,27,-.37,.83],[9,181,232,22,.49,.94],
    [10,253,233,25,-.55,.86],[8,219,218,29,.14,1.02],[10,212,250,18,.13,.96],
    [12,179,274,20,.51,1.11],[12,245,276,19,-.36,.9],[14,205,295,15,.16,.94]],
  [[6,336,208,21,.44,.83],[6,385,219,17,-.37,.79],[8,360,238,23,-.12,.91],
    [11,344,272,16,.46,.88],[11,388,269,16,-.69,.88],[10,368,255,16,.09,1]]
];

function spray(b,i,tone){
  const line=strands[i],stem=ribbon(line,t=>1.54-.91*t);
  b.group('Start the hanging raceme',.36,()=>{
    b.wash(stem.shape(),flow(...line[0],...line.at(-1),'bark','olive','warm'),.73,.61);
    for(const [k,x,y] of flowers[i])spur(b,line[k],x,y);
  },'stagger',t=>line[Math.round(t*(line.length-1))]);
  for(const [k,x,y,w,a,h] of flowers[i])floret(b,x,y,w,a,h,tone*(.86+.13*b.r()),k>9||k%3===0);
  buds(b,i,[10,16,13][i],[16,22,15][i],tone);
}
LivingInk.registerSubject({
  id:'wisteria',name:'Japanese Wisteria',kind:'flora',archetype:'pendulumStrand',group:'Hanging Canopy',
  summary:'Three tapering racemes, each opening from pale standards to folded violet buds',
  spec:{center:[249,239],bough,strands,anchors:{
    perch:[266,84,'bough'],perch0:[163,67,'bough'],perch1:[380,91,'bough']
  }},
  labels:{bough:'Twining vine',strand0:'West raceme',strand1:'Long cascade',strand2:'Distant lavender',
    strand3:'Open spray of leaves',strand4:'Last leaves'},
  layers:{strand2:b=>spray(b,2,.66),strand0:b=>spray(b,0,.72),bough:vine,
    strand4:b=>shoot(b,4),strand3:b=>shoot(b,3),strand1:b=>spray(b,1,.83)}
});
