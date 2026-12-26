import { LivingInk } from '../../core/registry.js';
import { flow, stain } from '../watercolor.js';
import { axis, frame } from './botanical.js';
import { wood } from './wood.js';

const {at}=frame(8,29,0,1.19,1.22);
const stems=[
  [[400,18],[370,47],[358,73],[323,102],[288,133],[249,153],[216,181],[184,203],[162,209],[138,231],[117,263]],
  [[370,47],[347,56],[323,60],[294,54]],
  [[323,102],[298,116],[269,117],[246,116]]
].map(line=>line.map(p=>at(...p)));

// Distinct projections for each set of seven lobes. A tiny basal lobe can
// disappear almost entirely behind its neighbour when the leaf turns.
const leaves=[
  [0,10,112,280,11,'clay',.73,[[124,271],[143,291],[131,327],[76,346],[53,312],[82,284],[78,273]]],
  [0,7,166,238,14,'sienna',.85,[[198,227],[217,257],[202,302],[137,309],[103,268],[126,230],[148,223]]],
  [0,8,117,211,13,'poppy',.88,[[129,213],[140,231],[108,268],[43,280],[30,229],[66,183],[99,191]]],
  [0,5,261,167,13,'clay',.83,[[285,155],[308,176],[306,219],[258,244],[216,216],[211,169],[234,151]]],
  [0,2,340,105,10,'clay',.84,[[357,99],[377,106],[385,143],[340,163],[308,139],[320,109],[333,102]]],
  [1,1,317,70,9,'clay',.54,[[325,58],[342,82],[324,108],[272,115],[270,79],[298,60],[308,63]]],
  [1,2,282,52,11,'sienna',.85,[[289,34],[299,68],[265,96],[223,100],[186,78],[214,28],[272,15]]],
  [0,4,187,143,14,'poppy',.86,[[205,131],[230,158],[215,196],[166,207],[123,193],[110,144],[165,122]]],
  [2,3,222,121,11,'sienna',.84,[[255,142],[234,150],[222,165],[215,198],[156,139],[145,109],[199,90]]]
];
const clusters=leaves.map(([stem,j,,,,,,tips])=>({stem,root:stems[stem][j],tip:at(...tips[3])}));

function lobe(b,base,tip,w,bend){
  const p=axis(base,tip),r=b.r()*.14;
  const at=(t,h)=>p(t,h*w+bend*Math.sin(Math.PI*t));
  const side=s=>{
    const edge=[at(.117,s*.31)];
    for(let j=0;j<6;j++){
      const t=.18+j*.114+b.r()*.029;
      const h=s*(1-(t-.445-r)**2*3.7)*(1.15-.63*t)*(.91+.115*b.r());
      edge.push(at(t,h),at(t+.052,h*1.005),at(t+.037,h*.846));
    }
    edge.push(at(.925,.107*s));
    return edge;
  };
  const a=side(-1),z=side(1).reverse();
  return {at,tip,w,path:' L'+a.join(' ')+' Q'+[...at(.99,-.06),...tip]+
    ' Q'+[...at(.92,.11),...z[0]]+' L'+z.slice(1).join(' ')};
}

function leaf(b,i){
  const [,,x,y,w,col,alpha,tips]=leaves[i],base=at(x,y);
  const q=axis(clusters[i].root,base);
  const lobes=tips.map((t,j)=>lobe(b,base,at(...t),w*[1.23,1.17,.9,.52][Math.abs(j-3)],w*(b.r()-.5)*1.15));
  const d='M'+base+lobes.map(l=>l.path).join('')+'Z';
  b.group('Curl the thin red leaf stalk',.18,()=>{
    const shift=i%2?6:-5;
    b.stroke([...q(0),...q(.31,shift),...q(.74,shift),...base],1.97,'rust',.88,.4);
    b.lobe(...q(0),3.16,1.91,.45,'bark',.84);
  });
  b.group('Turn seven lobes in a single wash',.33,()=>{
    b.wash(d,flow(...base,...lobes[3].tip,'sienna',[col,.73],['apricot',.69]),alpha,.69);
    b.clip(d,()=>{
      stain(b,...base,2.23*w,1.63*w,.75,['rust','carmine',col],.38,13);
      for(const [j,l] of lobes.entries()){
        const color=i%4===3?'cinnamon':j%3===2?'rust':'poppy';
        stain(b,...l.at(.52,0),w*1.2,w*.86,b.r()*3,color,.31,5);
      }
    });
  },'bloom',()=>base);
  for(const [j,l] of lobes.entries()){
    const p=l.at;
    b.group('Separate a folded lobe',.14,()=>{
      b.clip(d,()=>{
        const wash=flow(...base,...l.tip,j<4?'rust':'red',['carmine',.56]);
        const h=j<3?-1:1;
        b.stroke([...base,...p(.33,h*.53),...p(.68,h*.67),...l.tip],l.w*1.28,wash,.34,.62);
        b.stroke([...base,...p(.28,-h*.44),...p(.68,-h*.32),...l.tip],l.w*.78,'straw',.25,.61);
        b.stroke([...base,...p(.27,0),...p(.64,0),...l.tip],1.28,'bark',.6,.29);
        if(j>0&&j<6){
          for(let k=0;k<4;k++){
            const s=k%2?1:-1,t=.24+k*.09;
            b.stroke([...p(t,0),...p(t+.05,s*.3),...p(t+.13,s*.53),...p(t+.17,s*.68)],
              .75,'rust',.47,.43);
          }
        }
      });
    },'parallel',t=>p(t,0));
  }
  b.lobe(...base,w*.27,w*.17,.19,'bark',.81,.29);
}
function fruit(b){
  const root=at(266,143),fork=at(250,132);
  b.stroke([...root,...at(247,136),...at(241,135),...fork],1.66,'warm',.79,.49);
  b.group('Pair of winged autumn seeds',.32,()=>{
    for(const tip of [at(288,139),at(280,109)]){
      const p=axis(fork,tip);
      const wing='M'+fork+' Q'+[...p(.49,-7),...p(.92,-6)]+
        ' C'+[...p(1.16,-1),...p(.88,9),...fork]+'Z';
      b.wash(wing,flow(...fork,...tip,'sienna','buff','flax'),.57,.76);
      b.stroke([...fork,...p(.47,-5),...p(.67,-5),...tip],1.34,'sienna',.84,.51);
      b.lobe(...p(.16),4,3.3,-.21,'rust',.79,.24);
      b.dot(...p(.13,-1),1.61,1.24,'buff',.86);
    }
  });
}

LivingInk.registerSubject({
  id:'maple',name:'Japanese Maple',kind:'flora',archetype:'cantileverSway',group:'Sway Stems',
  summary:'Serrated fans turning from apricot to russet above a pair of winged seeds',
  spec:{center:[251,243],stems,parents:{1:0,2:0},clusters,flexibility:.16,shedThreshold:.19,anchors:{
    perch:[...at(288,133),'stem0'],perch0:[...at(162,209),'stem0'],perch1:[...at(358,73),'stem0']
  }},
  labels:{stem0:'The tapering branch',stem1:'High fork',stem2:'Narrow spur',
    cluster0:'Last ochre',cluster1:'Hanging leaf',cluster2:'Westward flame',cluster3:'Golden fan',
    cluster4:'Eastern light',cluster5:'A leaf in the distance',cluster6:'Early gold',
    cluster7:'The near overlap',cluster8:'A turn on edge'},
  layers:{stem2:b=>wood(b,stems[2],[1.44,1.16,.81,.49],.59),
    stem1:b=>wood(b,stems[1],[2.22,1.53,1.09,.47],.73),
    stem0(b){wood(b,stems[0],[4.8,3.6,2.71,2.33,1.94,1.77,2.03,1.54,1.32,1.06,.41],.87,true);fruit(b)},
    cluster5:b=>leaf(b,5),cluster4:b=>leaf(b,4),cluster6:b=>leaf(b,6),
    cluster0:b=>leaf(b,0),cluster1:b=>leaf(b,1),cluster3:b=>leaf(b,3),
    cluster7:b=>leaf(b,7),cluster2:b=>leaf(b,2),cluster8:b=>leaf(b,8)}
});
