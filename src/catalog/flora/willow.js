import { LivingInk } from '../../core/registry.js';
import { spline } from '../../core/math.js';
import { ribbon } from '../ribbons.js';
import { flow, lines } from '../watercolor.js';
import { lance } from './botanical.js';
import { wood } from './wood.js';

const bough=[[486,67],[462,79],[433,100],[419,98],[378,78],[331,68],[285,54],[230,47],[188,55],[159,67]];
// Alternate long whips and short shoots, each carried by a different fork.
const strands=[
  spline([[178,59],[109,87],[81,134],[52,200],[43,251],[48,300]],17),
  spline([[222,47],[175,64],[154,99],[144,156],[133,219]],13),
  spline([[278,52],[233,86],[217,151],[211,218],[205,286],[193,336],[197,391]],21),
  spline([[335,69],[278,87],[222,142],[189,194],[138,239],[122,294],[118,411],[142,470]],29),
  spline([[387,83],[332,72],[277,101],[249,161],[241,222],[255,314],[252,419],[263,468]],28),
  spline([[355,72],[329,143],[327,192],[308,230],[315,261]],14),
  spline([[438,99],[397,116],[374,162],[356,227],[350,307],[349,361]],20),
  spline([[380,79],[352,47],[309,34],[265,33],[237,48]],11)
];

function branch(b){
  wood(b,bough,[11,8,8.5,5.1,4.8,3.7,3.1,2.4,1.7,1],.72,true);
  lines(b,[
    [3.4,'ink',.76,441,97,437,108,433,110,418,101],
    [3.2,'warm',.77,392,85,368,65,386,48,358,38],
    [1.86,'warm',.88,349,74,331,44,338,35,314,19],
    [1.72,'warm',.72,224,47,205,53,203,36,180,37]
  ]);
  lance(b,[375,60],[336,33],7,7,'moss',.6);
  lance(b,[342,44],[290,55],8,12,'sage',.6);
  lance(b,[203,44],[134,72],9.5,16,'moss',.58);
}

// The tip changes direction with the tangent ahead of its leaf. The inside
// and outside of a bend get different lengths, intervals and bow.
function whip(b,i,count,alpha,col,width){
  const line=strands[i],n=line.length-1,cane=ribbon(line,t=>1.59-1.26*t);
  b.group('Sweep the flexible branch',.39,()=>{
    b.wash(cane.shape(),flow(...line[0],...line[n],'bark','warm','olive'),.73*alpha,.49);
    b.wash(cane.shape(-.68,.05),'coal',alpha*.43,.32);
  },'bloom',t=>line[Math.round(t*n)]);
  for(let j=0;j<count;j++){
    const k=Math.floor((j+.27+.57*b.r())/count*(n-2));
    const root=line[k],next=line[Math.min(k+3,n)];
    const sign=(i+j)%2?-1:1,twist=sign*(.09+.42*b.r())+.11*Math.sin(j*.87+i);
    const a=Math.atan2(next[1]-root[1],next[0]-root[0])+twist;
    const size=(.74+.52*b.r())*(1-.25*(k/n)**4);
    const length=(47+27*b.r())*size;
    const tip=[root[0]+length*Math.cos(a),root[1]+length*Math.sin(a)];
    const hue=(j%4===2||sign===-1&&b.r()<.53)?'lichen':col;
    const w=width*(.73+.52*b.r())*size,curve=sign*(2.5+9*b.r());
    if(j%3===1)b.lobe(...root,2.2,1.56,a,'warm',alpha*.69,.44);
    lance(b,root,tip,w,curve,hue,alpha*(.61+.31*b.r()),j%4?'cedar':'olive');
  }
  lance(b,line[n-3],line[n],width*.69,i%2?6:-6,col,alpha*.83,'olive');
}

LivingInk.registerSubject({
  id:'willow',name:'Weeping Willow',kind:'flora',archetype:'pendulumStrand',group:'Hanging Canopy',
  summary:'Eight trailing willow shoots, with pale leaf backs turning in the breeze',
  spec:{center:[252,238],bough,strands,anchors:{perch:[394,87,'bough']}},
  labels:{bough:'The broken bough',strand0:'Light at the far edge',strand1:'A silver thread',
    strand2:'Mist behind the canopy',strand3:'A long turn',strand4:'The green curtain',
    strand5:'Leaves in the distance',strand6:'A single low bow',strand7:'Young growth'},
  layers:{strand7:b=>whip(b,7,5,.43,'lichen',8),bough:branch,
    strand5:b=>whip(b,5,10,.4,'lichen',8.5),strand0:b=>whip(b,0,12,.57,'lichen',10),
    strand1:b=>whip(b,1,10,.42,'sage',9),strand2:b=>whip(b,2,18,.5,'moss',11),
    strand6:b=>whip(b,6,15,.57,'olive',9.5),strand3:b=>whip(b,3,24,.67,'moss',11.6),
    strand4:b=>whip(b,4,24,.67,'olive',10.7)}
});
