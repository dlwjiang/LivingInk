import { LivingInk } from '../../core/registry.js';
import { bloom, strokes } from '../marks.js';

const trunk=[[117,447],[187,413],[216,359],[182,304],[205,251],[274,219],[285,168],[263,127],[294,88]];
const clusters=[
  {root:trunk[3],tip:[75,247]},
  {root:trunk[5],tip:[420,189]},
  {root:trunk[6],tip:[159,147]},
  {root:trunk[7],tip:[354,97]},
  {root:trunk[8],tip:[280,65]}
];
function bole(b){
  const tree='M48 460 Q96 420 145 410 L173 385 L186 361 L160 312 L158 299 L189 241 L253 213 L273 177 L251 127 L294 81 L300 94 L273 129 L298 166 L289 230 L211 268 L202 297 L237 349 Q244 377 207 426 L259 449 L203 443 Q171 434 150 455 L158 439Z';
  b.wash(tree,'bark',.92,1.24);
  b.clip(tree,()=>{
    bloom(b,180,385,44,65,.36,'ink',.94);
    bloom(b,186,286,31,53,.2,'warm',.79);
    strokes(b,[
      [26,'ink',.85,49,462,159,426,223,391,168,313],
      [14,'coal',.93,180,452,303,304,157,367,220,253],
      [10,'ink',.91,177,308,196,201,305,281,280,150],
      [8,'buff',.69,49,443,144,403,176,420,195,344],
      [7,'stone',.67,175,304,179,221,243,244,274,191],
      [6,'coal',.94,276,207,320,146,228,139,303,80]
    ]);
    // Armour plates buckle across each bend.
    for(let i=1;i<trunk.length-1;i++){
      const [x,y]=trunk[i],r=26-2.3*i;
      b.group('Break the bark into scales',.24,()=>{
        for(let j=0;j<17;j++){
          const u=x+(b.r()*2-1)*r,v=y+(b.r()-.5)*61,w=2+b.r()*r*.6;
          b.stroke([u-w,v-8,u-w*.6,v+5,u+1,v+3,u+w*.8,v+7],1.2+2*b.r(),j%4?'ink':'buff',.68,.82);
        }
      });
    }
  });
  strokes(b,[[8,'coal',.88,244,436,195,419,167,426,113,473],
    [5,'ink',.87,211,398,243,378,239,364,286,345],
    [6,'ink',.9,47,457,137,423,104,459,158,448],
    [6,'coal',.96,187,354,146,301,145,278,208,222],
    [4,'ink',.93,261,235,306,215,274,179,322,157]]);
  for(const [x,y] of [[177,304],[202,375],[275,219],[205,253]]){
    b.group('Dab lichen at a knot',.17,()=>{
      b.lobe(x,y,9,5,-.34,'ink',.92);
      for(let j=0;j<13;j++)b.dot(x+b.r()*24-11,y-b.r()*8,1+b.r()*3,1+b.r(),j%3?'moss':'sage',.89,-.33);
    });
  }
}
function needles(b,x,y,r,angle,color){
  b.group('Fan out paired needles',.31,()=>{
    b.lobe(x,y-r*.21,r*.62,r*.32,angle,color,.41,.4);
    for(let j=0;j<19;j++){
      const a=angle-3.38+j*.198+b.r()*.09,l=r*(.58+.54*b.r());
      const p=(t,h)=>[x+l*t*Math.cos(a)-h*Math.sin(a),y+l*t*Math.sin(a)+h*Math.cos(a)];
      b.stroke([x,y,...p(.32,-2),...p(.69,-2),...p(1,0)],1.3+b.r()*1.8,j%4?color:'ink',.91,.53);
      b.stroke([x,y,...p(.41,0),...p(.6,1),...p(.91,3)],1.06,j%3?'jade':'sage',.81);
    }
    b.lobe(x,y,4,2,angle,'rust',.93);
  });
}
function spray(b,i,tufts){
  const [x,y]=clusters[i].root;
  for(const [u,v,r,angle,color] of tufts){
    b.group('Angle a new pine shoot',.19,()=>{
      b.stroke([x,y,x+(u-x)*.33,y-20,u-(u-x)*.21,v+26,u,v],i<2?10:6,'coal',.93,.84);
      b.stroke([x,y,x+(u-x)*.36,y-24,u-(u-x)*.21,v+20,u,v],2,'warm',.95);
    });
    needles(b,u,v,r,angle,color);
  }
}
function cones(b){
  b.stroke([358,193,369,197,374,195,388,192],4,'bark',.96);
  for(const [x,y] of [[365,202],[385,201]]){
    b.group('Overlap the cone scales',.34,()=>{
      b.stroke([x-5,y-8,x-6,y-2,x,y-2,x,y+7],3,'bark',.93);
      b.lobe(x,y+16,9,17,-.25,'bark',.96);
      for(let i=0;i<5;i++)for(let j=-1;j<2;j++){
        const u=x+(i-2)*1.8+j*(i===4?4:6),v=y+5+5.5*i+j;
        b.dot(u,v,3.8,4.6,'coal',.84,-.34);
        b.dot(u,v+2,3.3,1.4,'buff',.88,-.16);
      }
    });
  }
}
LivingInk.registerSubject({
  id:'pine',name:'Black Pine',kind:'flora',archetype:'cantileverSway',group:'Sway Stems',
  summary:'Wind-trained trunk, paired needles and overlapping cone scales',
  spec:{center:[250,250],stems:[trunk],clusters,flexibility:.105,anchors:{
    perch:[234,228,'stem0'],perch0:[339,197,'cluster1'],perch1:[130,271,'cluster0']
  }},
  labels:{stem0:'Twisted bole and exposed roots',cluster0:'Low west branch',cluster1:'Ripening cones',
    cluster2:'Distant needles',cluster3:'Sunlit shelf',cluster4:'Windswept crown'},
  layers:{
    cluster2:b=>spray(b,2,[[219,159,45,-.3,'moss'],[159,147,49,.14,'jade'],[182,128,32,-.22,'moss']]),
    stem0:bole,
    cluster0:b=>spray(b,0,[[119,267,42,.27,'moss'],[75,247,41,.17,'jade'],[143,244,34,-.23,'coal']]),
    cluster1(b){spray(b,1,[[420,189,48,.22,'jade'],[358,193,57,-.23,'coal'],[391,161,36,.18,'moss']]);cones(b)},
    cluster3:b=>spray(b,3,[[354,97,46,.3,'jade'],[322,118,34,.07,'coal']]),
    cluster4:b=>spray(b,4,[[238,87,41,.12,'moss'],[280,65,39,-.14,'jade'],[309,88,30,.33,'coal']])
  }
});
