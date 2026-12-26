import { LivingInk } from '../../core/registry.js';
import { flow, lines, stain } from '../watercolor.js';
import { axis, lance } from './botanical.js';

// Leave bare paper through the joints. Each segment has an ink-loaded
// underside and a separate vanishing line left by the edge of a dry brush.
const stems=[
  [[162,479],[180,334],[204,190],[217,110],[235,17]],
  [[202,480],[209,430],[228,331],[251,259],[281,206]]
];
const clusters=[
  {stem:0,root:[217,110],tip:[403,91]},
  {stem:0,root:[217,110],tip:[138,124]},
  {stem:0,root:[204,190],tip:[96,251]},
  {stem:1,root:[228,331],tip:[350,376]},
  {stem:1,root:[251,259],tip:[358,149]}
];

function culm(b,id,radii){
  const line=stems[id],tone=id?'cedar':'coal',a=id?.59:.69;
  for(let i=1;i<line.length;i++){
    const r=radii[i-1],q=axis(line[i-1],line[i]);
    const p=(t,h=0)=>q(t,h*r);
    const first=i===1,last=i===line.length-1;
    const s=first?0:.016,t=last?1:.982;
    const path='M'+p(s,-1)+' C'+[...p(.24,-.97),...p(.84,-.72),...p(t,-1.05)]+
      ' Q'+[...p(t-.025,-.18),...p(t,1)]+' C'+[...p(.71,.8),...p(.27,.89),...p(s,1)]+
      ' Q'+[...p(s+.026,.35),...p(s,-1)]+'Z';
    const streak=(h,s,t,d=0)=>[...p(s,h),...p(.23,h*.93),...p(.78,h*.83+d),...p(t,h+d)];
    b.group('Drag a hollow cane between joints',.47,()=>{
      b.wash(path,flow(...p(0),...p(1),[tone,first?0:.91],['warm',first?.34:.63,.27],
        ['warm',.68,.64],[tone,last?.26:1]),a,.63);
      b.clip(path,()=>{
        b.stroke(streak(-.65,0,1,.21),r*.97,tone,.2,.66);
        b.stroke(streak(.16,.05,1,-.07),r*.89,'mist',.45,.69);
        stain(b,...p(.68,-.49),r*2.43,r,-1.42,[tone,'stone','moss'],.33,14);
        if(!last)stain(b,...p(.92),r*2.35,r,-1.37,['ink','cedar'],.42,9);
        if(!first)stain(b,...p(.07),r*1.73,r*.87,-1.47,['ink','coal'],.49,11);
      });
      // Split hairs at the terminal ends, thinning almost to paper.
      for(let k=0;k<16;k++){
        const h=2*b.r()-1,offset=(b.r()-.5)*.17;
        const x=first?-.11+b.r()*.49:.02+.16*b.r(),y=last?.81+.29*b.r():.84+.14*b.r();
        b.stroke(streak(h,x,y,offset),(.04+.21*b.r())*r,k%4===1?'mist':tone,
          k<4?.26:.07+.16*b.r(),.89);
      }
    });
    if(last)continue;
    b.group('Break the ink at the node',.23,()=>{
      const s=i%2?1:-1;
      const arc=(depth,h)=>[...p(.991,-1.25),...p(.991+depth,-.65),...p(1+h,.17),...p(.995,1.21)];
      b.stroke(arc(.021,.015),r*.34,'paper',.92);
      b.stroke(arc(-.055,-.024),r*.34,tone,.95,.63);
      b.stroke(arc(.062,.032),r*.47,'ink',.89,.51);
      b.lobe(...p(.965,s),r*.19,r*.34,.18,'ink',.86,.43);
      b.lobe(...p(1.024,-s*.96),r*.33,r*.24,.6,'coal',.84);
      b.stroke([...p(.972,-s),...p(1.01,-1.28*s),...p(1.024,-s),...p(1.086,-1.31*s)],r*.24,'ink',.87);
      b.stroke([...p(1.015,s),...p(1.05,1.44*s),...p(1.085,1.3*s),...p(1.124,1.52*s)],r*.17,'coal',.81);
    });
  }
}

function fan(b,shoots,leaves){
  lines(b,shoots);
  for(const [x,y,u,v,w,h,a,c='cedar'] of leaves){
    b.lobe(x,y,w*.19,w*.1,Math.atan2(v-y,u-x),c,.76*a,.46);
    lance(b,[x,y],[u,v],w*1.16,h,c,.81*a,'coal');
  }
}
LivingInk.registerSubject({
  id:'bamboo',name:'Ink Bamboo',kind:'flora',archetype:'cantileverSway',group:'Sway Stems',
  summary:'A dry brush breaks over two jointed canes and opens into broad fans of ink',
  spec:{center:[245,248],stems,clusters,flexibility:.21,anchors:{
    perch:[204,190,'stem0'],perch0:[217,110,'stem0'],perch1:[228,331,'stem1'],perch2:[281,206,'stem1']
  }},
  labels:{stem1:'The young cane',stem0:'Ink at the joints',cluster0:'Overhead leaves',
    cluster1:'Leaves behind the cane',cluster2:'Fan to the west',cluster3:'Three strokes to the east',cluster4:'The new shoot'},
  layers:{
    stem1:b=>culm(b,1,[7.2,5.8,3.2,1.6]),
    cluster4:b=>fan(b,[
      [2.8,'coal',.71,251,259,263,229,280,232,286,189],
      [2,'coal',.72,282,219,295,201,297,185,297,179]
    ],[
      [284,192,225,224,11,11,.8],[285,193,255,233,6.4,4,.59],
      [282,218,358,149,8,-11,.62,'warm'],[282,218,357,184,13,-9,.79],
      [282,218,316,226,7,-2,.48,'warm'],[282,218,281,248,4,5,.57,'olive']
    ]),
    cluster1:b=>fan(b,[
      [2.9,'coal',.95,217,110,212,94,199,59,201,66],
      [1.9,'coal',.87,200,66,193,70,194,64,187,65]
    ],[
      [193,65,114,84,11,8,.86],[200,67,138,124,15,9,.81],[200,68,180,119,7,-6,.55,'warm']
    ]),
    stem0:b=>culm(b,0,[12.6,11.8,10.7,9.6]),
    cluster0:b=>fan(b,[
      [2.2,'coal',.94,221,102,219,69,247,42,264,34],
      [2,'coal',.93,262,34,263,31,276,33,291,36],
      [1.1,'warm',.61,275,35,281,25,293,21,306,15]
    ],[
      [262,34,251,104,13,8,.75],[265,35,312,145,19,-10,.83],
      [279,32,403,91,14,-16,.92],[269,34,305,55,6,-3,.51,'warm']
    ]),
    cluster2:b=>fan(b,[
      [2.4,'coal',.88,204,189,187,161,155,136,148,142],
      [1.85,'ink',.76,151,142,146,139,145,147,138,146],
      [1.64,'coal',.73,158,144,157,145,153,147,139,152]
    ],[
      [160,146,196,174,8,-5,.49,'moss'],[148,143,79,201,10,5,.42,'warm'],
      [141,145,31,188,14,15,.91],[149,146,96,251,18,8,.85],[151,146,177,225,11,-3,.8]
    ]),
    cluster3:b=>fan(b,[
      [4.2,'cedar',.88,228,331,238,305,276,261,304,256],
      [2.3,'coal',.88,263,288,291,263,304,252,314,249],
      [2.1,'coal',.9,303,251,330,243,341,254,365,249],
      [1.8,'ink',.75,310,252,336,255,341,256,349,259]
    ],[
      [302,249,282,299,9,6,.56,'moss'],[307,250,338,326,12,-5,.85],
      [320,252,350,274,7,-5,.47,'warm'],[351,255,460,323,13,-14,.84],
      [360,249,453,245,12,-10,.87],[350,258,417,355,16,-8,.81],[349,259,350,376,18,4,.92]
    ])
  }
});
