import { LivingInk } from '../../core/registry.js';
import { strokes, bloom } from '../marks.js';
import { axis, dew, lance, point, stations } from './botanical.js';

const bough=[[35,119],[91,81],[164,63],[233,68],[304,94],[372,102],[452,143]];
const drops=[
  [91,81,136,184,59,246,97,341],
  [164,63,131,203,206,327,167,444],
  [233,68,276,151,206,224,247,307],
  [304,94,279,201,357,337,297,455],
  [372,102,427,177,358,293,402,370]
];
const strands=drops.map(c=>stations(c));

function branch(b){
  const path='M31 102 Q71 64 123 55 L168 45 L190 51 L231 57 Q275 72 310 87 L372 98 Q424 115 456 145 Q398 113 370 107 L301 101 Q209 66 164 76 Q96 76 43 140Z';
  b.wash(path,'bark',.87,1.2);
  b.clip(path,()=>{
    strokes(b,[
      [27,'coal',.89,29,137,92,59,143,67,213,65],
      [11,'warm',.89,28,117,77,83,102,48,200,54],
      [9,'ink',.78,71,108,164,37,240,77,310,105],
      [7,'mist',.52,42,116,113,55,186,50,252,72],
      [11,'coal',.94,228,69,288,77,314,119,416,111]
    ]);
    bloom(b,87,84,32,15,-.53,'ink',.88);
    bloom(b,226,63,25,11,.25,'warm',.8);
    b.group('Comb the fissures in the bark',.43,()=>{
      for(let i=0;i<22;i++){
        const x=38+b.r()*119,y=109-(x-38)*.49+b.r()*32;
        b.stroke([x,y,x+12,y-15,x+16,y-11,x+31+b.r()*23,y-27],1+b.r()*3,i%3?'ink':'buff',.72,.82);
      }
    });
  });
  strokes(b,[
    [5,'coal',.87,34,139,79,86,119,74,181,72],
    [4,'coal',.9,243,70,344,117,365,75,457,147],
    [3,'warm',.95,306,96,357,96,372,72,414,88],
    [2,'ink',.83,365,84,384,82,395,68,399,60]
  ]);
  for(const [x,y] of bough.slice(1,-1)){
    b.group('Paint a hollow and its mossy lip',.19,()=>{
      b.lobe(x,y,8,5,.31,'coal',.89);
      b.lobe(x,y,5,2,.31,'ink',.95);
      for(let j=0;j<9;j++){
        b.dot(x+18*b.r()-9,y-7*b.r(),1+1.9*b.r(),.71+b.r(),j%3?'moss':'sage',.89,-.5);
      }
    });
  }
  lance(b,[393,72],[439,48],9,-6,'sage',.87);
  lance(b,[403,85],[458,94],11,-9,'moss',.87);
  lance(b,[401,85],[447,119],8,-11,'jade',.93);
}
function catkin(b,root,tip,w){
  const p=axis(root,tip);
  b.group('Touch pollen to a willow catkin',.28,()=>{
    b.stroke([...root,...p(.32,-3),...p(.48,-3),...tip],w,'moss',.92,.77);
    for(let i=0;i<19;i++){
      const t=.11+i*.045,side=i%2?1:-1,h=(.32+.31*b.r())*w*side;
      b.stroke([...p(t),...p(t,h*.72),...p(t+.04,h*.7),...p(t+.09,h)],1.74,'buff',.93);
      b.dot(...p(t+.09,h),1.35,1.07,i%3?'amber':'mist',.91);
    }
  });
}
function shoot(b,c,dir,length){
  const start=point(c,.13);
  const p=(a,h)=>[start[0]+a*dir,start[1]+h*length];
  const side=[...start,...p(44,.18),...p(32,.61),...p(51,1)];
  b.stem(side,2.76,'moss',.91);
  for(let j=0;j<6;j++){
    const root=point(side,.17+j*.138),s=j%2?dir:-dir;
    lance(b,root,[root[0]+s*(11+b.r()*12),root[1]+27+b.r()*18],7,-s*7,'sage',.73);
  }
  catkin(b,point(side,.29),p(49,.52),8);
  catkin(b,point(side,.57),p(27,.78),6);
}
function curtain(b,i,count,col,alpha){
  const c=drops[i];
  b.wash('M'+c.slice(0,2)+' C'+c.slice(2)+' C'+[c[4]+1,c[5],c[2]+3,c[3],c[0]+3,c[1]]+'Z','moss',alpha);
  b.stroke(c,2.5,'coal',alpha*.81,.56);
  if(i===0)shoot(b,c,-1,132);
  if(i===2)shoot(b,c,-1,178);
  if(i===4)shoot(b,c,1,155);
  for(let j=0;j<count;j++){
    const t=.047+j*.85/count,side=(i+j)%2?1:-1;
    const size=(.7+.36*b.r())*(1-.36*t**4);
    for(const sign of [side,-side]){
      const [x,y]=point(c,t+(sign===side?0:.021+.018*b.r()));
      const tip=[x+sign*(11+34*b.r())*size,y+(35+46*b.r())*size];
      const bend=-sign*(5+13*b.r()),pigment=sign===side?col:(j%3?'sage':'moss');
      const width=(7+6*b.r())*size;
      b.group('Curl a leaf away from the shoot',.21,()=>{
        b.dot(x,y,1.9,2.71,'gold',alpha,-sign*.4);
        lance(b,[x,y],tip,width,bend,pigment,alpha*(.73+.27*b.r()));
        if(j%4===0&&sign===side){
          const p=axis([x,y],tip);
          b.stroke([x,y,...p(.41,bend*1.31),...p(.54,bend*.76),...tip],1.8,'ice',.75,.44);
        }
      });
    }
  }
  const root=point(c,.9);
  lance(b,root,c.slice(-2),6,-4,col,alpha);
  if(i===3||i===1)dew(b,c.slice(-2),3.75);
}

LivingInk.registerSubject({
  id:'willow',name:'Weeping Willow',kind:'flora',archetype:'pendulumStrand',group:'Hanging Canopy',
  summary:'Slender green whips, silver leaf undersides and pollen-tipped catkins',
  spec:{center:[247,245],bough,strands,anchors:{perch:[331,90,'bough']}},
  labels:{bough:'Arch of weathered wood',strand0:'A silver thread',strand1:'Long jade rain',
    strand2:'Leaves in the distance',strand3:'The low green curtain',strand4:'Last light on the tips'},
  layers:{bough:branch,strand2:b=>curtain(b,2,7,'sage',.66),strand0:b=>curtain(b,0,8,'moss',.79),
    strand4:b=>curtain(b,4,8,'jade',.74),strand1:b=>curtain(b,1,10,'jade',.93),strand3:b=>curtain(b,3,10,'moss',.94)}
});
