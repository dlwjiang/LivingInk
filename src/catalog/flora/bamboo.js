import { LivingInk } from '../../core/registry.js';
import { bloom } from '../marks.js';
import { dew, lance, point } from './botanical.js';

const stems=[
  [[218,466],[213,365],[204,262],[192,169],[178,92],[167,46]],
  [[168,447],[195,357],[227,269],[263,192],[297,125],[325,78]],
  [[291,456],[301,372],[319,286],[341,210],[367,148]]
];
const clusters=[
  {stem:1,root:stems[1][5],tip:[443,117]},
  {stem:2,root:stems[2][2],tip:[457,316]},
  {stem:0,root:stems[0][3],tip:[41,205]},
  {stem:0,root:stems[0][2],tip:[90,348]}
];

function culm(b,index,r,color,alpha){
  const line=stems[index];
  for(let i=1;i<line.length;i++){
    const [x,y]=line[i-1],[u,v]=line[i],w=r*(1-.085*i);
    const p=(t,h)=>[x+(u-x)*t+w*h,y+(v-y)*t+w*h*(u-x)/(y-v)];
    const path='M'+p(0,-1)+' C'+[...p(.15,-.78),...p(.8,-.86),...p(1,-.96)]+
      ' Q'+[...p(1.035,0),...p(1,.96)]+' C'+[...p(.78,.71),...p(.24,.79),...p(0,1)]+
      ' Q'+[...p(-.024,0),...p(0,-1)]+'Z';
    b.group('Lift the brush between nodes',.43,()=>{
      b.wash(path,color,alpha,1.14);
      b.clip(path,()=>{
        b.stroke([...p(-.03,.65),...p(.29,.47),...p(.73,.56),...p(1.06,.7)],w*1.23,'ink',alpha*.78,.91);
        bloom(b,u,v,w*1.3,w*1.9,.2,'ink',alpha*.71);
        b.lobe(...p(.2,-.39),w*.87,w*1.72,.24,'moss',.45,.28);
        // Leave slivers of pale wax on the sunward face of the cane.
        for(let j=0;j<8;j++){
          const h=-.84+b.r()*1.65,t=b.r()*.39;
          b.stroke([...p(t,h),...p(.45,h+.04),...p(.66,h-.03),...p(.75+b.r()*.24,h)],
            .69+b.r()*1.51,h<-.23?'sage':'coal',alpha*(.26+.48*b.r()),.88);
        }
        b.stroke([...p(.02,-.46),...p(.3,-.53),...p(.6,-.4),...p(.98,-.61)],w*.31,'snow',.41,.81);
      });
    });
    b.group('Ring the joint and loosen the sheath',.27,()=>{
      const arc=(t,depth)=>[...p(t,-1.21),...p(t-depth,-.5),...p(t-depth,.88),...p(t,1.21)];
      b.stroke(arc(.962,.047),w*.54,'sage',alpha,.32);
      b.stroke(arc(.993,.053),w*.48,'ink',alpha+.09,.65);
      b.stroke(arc(1,-.03),1.7,'coal',alpha);
      const s=i%2?1:-1;
      b.stroke([...p(.97,s),u,v,...p(1.05,s),...p(1.13,s*1.81)],2.9,'ink',alpha,.81);
      if(i!==line.length-1&&(i+index)%2===0){
        const sheath='M'+p(1,-s)+' Q'+[...p(1.11,-s*1.15),...p(1.43,-s*2.29)]+
          ' Q'+[...p(1.08,-s*.31),...p(.99,.41*s)]+'Z';
        b.wash(sheath,index===0?'buff':'moss',alpha*.8,.9);
        b.stroke([...p(.98,-s),...p(1.09,-s*.79),...p(1.19,-s*1.34),...p(1.43,-s*2.29)],2,'warm',.87);
      }
    });
  }
}

function spray(b,i,dir,scale,lift){
  const [x,y]=clusters[i].root;
  const p=(a,h)=>[x+dir*a*scale,y+(h+lift*a)*scale];
  const branch=[x,y,...p(31,-22),...p(56,-24),...p(103,-12)];
  const fork=[...point(branch,.28),...p(43,-23),...p(44,-40),...p(68,-48)];
  const low=[...point(branch,.49),...p(64,-11),...p(61,10),...p(87,21)];
  b.stem(branch,5,'ink',.92);
  b.tendril(fork,3.1,'coal',.94);
  b.tendril(low,2.43,'bark',.89);
  // Change the balance of the three sprays where they cross other culms.
  const blades=[
    [fork,.33,32,-79,11,'moss'],[fork,.64,84,-68,14,'jade'],[fork,1,128,-52,9,'coal'],
    [branch,.26,6,38,9,'moss'],[branch,.39,42,62,15,'jade'],[branch,.57,74,41,10,'ink'],
    [branch,.71,124,8,14,'jade'],[branch,.96,145,-17,10,'coal'],
    [low,.56,99,64,15,'moss'],[low,1,142,49,11,'ink']
  ];
  if(i===0)blades.splice(3,2,[branch,.35,34,79,13,'jade']);
  if(i===1)blades.splice(0,3,[fork,.36,58,-96,11,'jade'],[fork,1,129,-82,15,'moss']);
  if(i===3)blades.splice(4,3,[branch,.51,49,68,16,'jade'],[branch,.64,121,18,9,'ink']);
  for(const [curve,t,u,v,w,col] of blades){
    const base=point(curve,t),tip=p(u,v),bend=dir*(b.r()*16-17)*scale;
    b.dot(...base,2.35,1.6,'ink',.82);
    lance(b,base,tip,w*scale,bend,col,.61+.33*b.r());
  }
  b.group('Split the last stroke',.26,()=>{
    for(const [curve,a,h] of [[fork,88,-54],[branch,128,-31],[low,110,28]]){
      const root=curve.slice(-2);
      b.stroke([...root,...root,...p(a-10,h+3),...p(a,h)],2.15,'coal',.91,.97);
    }
  });
  if(i===2)dew(b,p(42,60),3.8);
}

LivingInk.registerSubject({
  id:'bamboo',name:'Ink Bamboo',kind:'flora',archetype:'cantileverSway',group:'Sway Stems',
  summary:'Waxed green culms, peeling sheaths and sprays of ink-tipped leaves',
  spec:{center:[247,249],stems,clusters,flexibility:.24,anchors:{
    perch:[192,169,'stem0'],perch0:[178,92,'stem0'],perch1:[297,125,'stem1'],perch2:[341,210,'stem2']
  }},
  labels:{stem1:'Distant moss cane',stem2:'Jade in the mist',stem0:'Ink at the joints',
    cluster0:'High leaves catching light',cluster1:'Eastward flicks',cluster2:'The broad fan',cluster3:'Low leaves in shadow'},
  layers:{
    stem1:b=>culm(b,1,7,'moss',.48),stem2:b=>culm(b,2,9,'jade',.62),stem0:b=>culm(b,0,13,'jade',.87),
    cluster0:b=>spray(b,0,1,.88,.61),cluster1:b=>spray(b,1,1,.96,.28),
    cluster2:b=>spray(b,2,-1,1.06,.28),cluster3:b=>spray(b,3,-1,.87,.6)
  }
});
