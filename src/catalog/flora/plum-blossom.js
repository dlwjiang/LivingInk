import { LivingInk } from '../../core/registry.js';
import { flow, lines, pool, stain } from '../watercolor.js';
import { axis } from './botanical.js';
import { wood } from './wood.js';

const stems=[
  [[30,463],[63,425],[94,393],[137,380],[163,362],[180,318],[202,307],[232,315],
    [245,293],[263,277],[277,237],[322,190],[340,171],[376,150],[421,123],[468,73],[482,59]],
  [[180,318],[171,285],[142,253],[148,221],[138,167]],
  [[263,277],[305,261],[322,253],[355,261],[420,251]],
  [[336,176],[347,135],[354,94],[368,30]]
];
const clusters=[
  {stem:1,root:[171,285],tip:[169,276]},
  {stem:0,root:[277,237],tip:[268,203]},
  {stem:3,root:[349,130],tip:[337,112]},
  {stem:0,root:[356,162],tip:[368,153]}
];

function bud(b,x,y,r,angle){
  const q=[x+Math.cos(angle)*r,y+Math.sin(angle)*r],p=axis([x,y],q);
  const cup='M'+p(-.72,-.88*r)+' Q'+[...p(-1.9),...p(-.68,.86*r)]+
    ' Q'+[...p(-.29,.51*r),...p(-.21,.02*r)]+' Q'+[...p(-.81,-.19*r),...p(-.72,-.88*r)]+'Z';
  b.group('Cup a blush bud in its calyx',.21,()=>{
    b.lobe(x,y,r*1.09,r,angle,flow(...p(-1),...p(1),'wine','blossom','petal'),.89,.13);
    b.lobe(...p(.27,-r*.19),r*.64,r*.71,angle,'petal',.72,.21);
    b.lobe(...p(.59,-r*.42),r*.34,r*.23,angle,'rice',.41,.17);
    b.wash(cup,'sepia',.87,.74);
    b.lobe(...p(-.87),r*.42,r*.32,angle,'coal',.81,.31);
    b.stroke([...p(-.8),...p(-.14,-r*.39),...p(.04,r*.21),...p(.5)],r*.15,'blossom',.93,.6);
    b.dot(...p(-.58,r*.31),r*.15,r*.1,'gold',.98,angle);
  });
}

function flower(b,x,y,r,phase,tilt){
  b.lobe(x,y,r*.35,r*.31,phase,'blossom',.67);
  const small=r<31;
  for(const i of [4,0,1,3,2]){
    const a=phase+i*Math.PI*.4+.12*(b.r()-.5);
    const l=r*(.91+.16*b.r());
    const tip=[x+l*Math.cos(a),y+l*Math.sin(a)*tilt];
    const p=axis([x,y],tip),w=r*(.41+.069*b.r())*(1+.41*(tilt-1)*Math.abs(Math.cos(a)));
    const shape='M'+p(-.06)+' C'+[...p(.16,-.46*w),...p(.38,-.96*w),...p(.62,-.92*w)]+
      ' C'+[...p(.81,-w),...p(1.06,-.46*w),...p(.99,-.2*w)]+
      ' Q'+[...p(1,-.09*w),...p(.94,.015*w)]+
      ' Q'+[...p(1.03,.08*w),...p(1,.31*w)]+
      ' C'+[...p(.97,.89*w),...p(.67,1.09*w),...p(.44,.8*w)]+
      ' Q'+[...p(.27,.71*w),...p(-.06)]+'Z';
    b.group('Open a notched plum petal',.29,()=>{
      const col=flow(x,y,...tip,'blossom',['petal',.76,.42],['petal',.46,.73],['blossom',.98]);
      b.wash(shape,col,small?.95:.83,.85);
      b.clip(shape,()=>{
        b.lobe(...p(.68,.1*w),r*.32,w*.84,a,'petal',.49,.22);
        stain(b,...p(.2,-.11*w),r*.43,w*.52,a,['blossom','carmine','petal'],small?.69:.41,9);
        stain(b,...p(.8,-.36*w),r*.24,w*.5,a,['blossom','peach'],.38,7);
        for(let j=0;j<4;j++){
          const h=(b.r()-.5)*w*1.5,t=.59+.32*b.r();
          b.stroke([x,y,...p(.32,h*.87),...p(.51,h*.74),...p(t,h)],.58+1.43*b.r(),
            j%2?'blossom':'rice',.27,.66);
        }
      });
      b.stroke([...p(.31,-.72*w),...p(.53,-1.14*w),...p(.87,-w),...p(.99,-.31*w)],
        1.1,'blossom',.84,.53);
    },'bloom',()=>p(.52));
  }
  b.group('Pool carmine at the throat',.19,()=>{
    b.lobe(x,y,r*.26,r*.23,.37,pool(x,y,r*.35,'wine','blossom'),.89,.5);
    b.lobe(x,y,r*.13,r*.16,.4,'sepia',.91,.34);
  });
  b.group('Scatter pollen on fine filaments',.49,()=>{
    for(let i=0;i<(small?13:31);i++){
      const a=i*2.4+phase,d=r*(.19+.39*b.r());
      const u=x+d*Math.cos(a),v=y+d*Math.sin(a)*tilt-(small?.28*r:.04*r);
      const p=axis([x,y],[u,v]),h=r*(b.r()-.5)*.15;
      b.stroke([x,y,...p(.4,h),...p(.72,h),u,v],.55+.72*b.r(),i%4?'carmine':'cream',.94,.36);
      b.lobe(u,v,(1.38+b.r())*(small?.72:1),1.18,a,i%4?'carmine':'gold',.98,.2);
      if(i%2)b.dot(u-.55,v-.54,.73,.59,'pollen',.89);
    }
    b.lobe(x,y,r*.079,r*.065,.6,'olive',.92,.33);
    b.dot(x+1,y-1,r*.046,r*.039,'pollen',.92);
  });
}

function bough(b){
  wood(b,stems[0],[12,13,12,9,10,8,9,7,5.5,7.5,5.9,7,4.2,4.5,2.7,1.7,.39],.92,true);
  lines(b,[
    [7,'coal',.84,75,412,90,371,89,347,104,316],[3,'bark',.9,90,372,95,341,88,341,81,342],
    [5.7,'coal',.83,126,383,153,414,182,400,236,401],[2.9,'bark',.93,163,403,180,408,173,409,181,418],
    [3.1,'sepia',.89,173,404,193,406,193,392,200,391],[2.9,'bark',.91,183,403,211,398,217,405,225,407],
    [3.1,'bark',.82,386,143,401,131,391,129,403,121],[4,'coal',.87,418,123,428,133,427,130,436,132],
    [2.6,'coal',.84,438,106,445,93,449,99,448,87]
  ]);
  for(const args of [[82,346,8,-2.39],[101,332,5,-.81],[202,391,9,-.55],
    [179,417,8,.83],[226,405,6,.25],[402,121,9,-1.37],[435,131,10,.15],[449,85,6,-.81],[471,71,4,-.91]]){
    bud(b,...args);
  }
}
function rising(b){
  wood(b,stems[1],[5.5,4.3,3.6,3,1.47],.84);
  lines(b,[
    [4.3,'coal',.9,145,254,138,235,121,232,121,221],[3.1,'bark',.82,148,220,136,214,154,203,151,195],
    [3.9,'bark',.85,162,285,143,284,112,281,105,271]
  ]);
  bud(b,136,168,6,-1.89);bud(b,153,195,6,-1.35);
  bud(b,121,221,13,-2.3);bud(b,104,271,13,-2.69);
}
function spur(b){
  wood(b,stems[2],[5.4,4.2,3.7,2.4,.46],.89);
  lines(b,[
    [4.3,'coal',.83,315,257,316,254,325,229,332,235],[3,'coal',.81,333,256,357,274,348,273,360,272],
    [2,'bark',.79,367,260,377,253,375,247,384,248]
  ]);
  bud(b,330,234,14,-.78);bud(b,360,273,12,.38);
  bud(b,383,247,7,-.43);bud(b,413,253,4,.11);
}
function crown(b){
  wood(b,stems[3],[5.5,3.4,2.6,1.24],.91);
  lines(b,[
    [3.3,'coal',.92,346,148,344,118,320,112,326,109],
    [3.1,'bark',.91,353,97,357,89,357,83,370,81],
    [3,'bark',.91,354,88,356,68,351,69,350,60]
  ]);
  bud(b,350,60,6.7,-1.93);bud(b,369,81,7.6,-1.08);bud(b,368,46,4,-1.15);
}

LivingInk.registerSubject({
  id:'plum-blossom',name:'Plum Blossom',kind:'flora',archetype:'cantileverSway',group:'Sway Stems',
  summary:'Two open pink flowers, half-open cups and sealed buds on a weathered ume branch',
  spec:{center:[249,251],stems,parents:{1:0,2:0,3:0},clusters,flexibility:.12,shedThreshold:.23,anchors:{
    perch:[261,277,'stem0'],perch0:[439,105,'stem0'],perch1:[145,222,'stem1']
  }},
  labels:{stem0:'Old wood',stem1:'The rising fork',stem2:'Low spur',stem3:'Buds at the top',
    cluster0:'First crimson',cluster1:'Five petals at dawn',cluster2:'A half-open cup',cluster3:'The last flower'},
  layers:{stem1:rising,stem2:spur,stem0:bough,stem3:crown,
    cluster2:b=>flower(b,337,112,26,-1.64,.78),cluster3:b=>flower(b,368,153,21,-1.91,.83),
    cluster0:b=>flower(b,169,276,47,-1.27,.91),cluster1:b=>flower(b,268,203,54,-1.51,.97)}
});
