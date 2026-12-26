import { LivingInk } from '../../core/registry.js';
import { bloom } from '../marks.js';
import { axis, dew, point, stations } from './botanical.js';

const curves=[
  [231,460,220,337,201,209,170,141],
  [274,457,279,344,305,246,349,180],
  [215,461,193,313,122,194,48,201],
  [260,467,323,302,409,238,459,268]
];
const stems=curves.map(c=>stations(c,8));
const clusters=[
  {stem:0,root:stems[0].at(-1),tip:[137,53]},
  {stem:1,root:stems[1].at(-1),tip:[386,111]}
];

function blade(b,c,w,col,sign=1){
  const [x,y,u,v,a,h,m,n]=c;
  // A fold changes which half of the blade is in shadow near the tip.
  const p=(t,k)=>{
    const [rx,ry]=point(c,t),[sx,sy]=point(c,t+.002),len=Math.hypot(sx-rx,sy-ry);
    const width=w*(1-t)*(.55+1.16*Math.sin(t*Math.PI));
    return [rx+(ry-sy)*width*k/len,ry+(sx-rx)*width*k/len];
  };
  let shape='M'+p(0,-.52),shade='M'+[x,y]+' C'+[u,v,a,h,m,n];
  for(let j=1;j<=22;j++)shape+=' L'+p(j/22,-.52);
  for(let j=21;j>=0;j--){
    shape+=' L'+p(j/22,.48);
    shade+=' L'+p(j/22,j>15?sign*-.51:sign*.48);
  }
  b.group('Twist a flat reed blade',.41,()=>{
    b.wash(shape+'Z',col,.87,1.18);
    b.wash(shade+'Z','coal',.53,.67);
    b.clip(shape+'Z',()=>{
      b.stroke(c,w*.36,'moss',.56,.92);
      b.stroke([x,y,u-w*.37,v,a-w*.25,h,m,n],w*.26,'sage',.97,.78);
      b.stroke(c,1.64,'buff',.84,.28);
    });
    b.stroke([...p(.68,-.4),...p(.84,-.58),...p(.95,-.74),...p(1,0)],1.55,'coal',.91,.91);
  });
}
function stalk(b,i,leaf){
  const c=curves[i];
  const path='M'+c.slice(0,2)+' C'+c.slice(2)+' L'+[c[6]+3,c[7]]+' C'+
    [c[4]+5,c[5],c[2]+6,c[3],c[0]+7,c[1]]+'Z';
  b.wash(path,'moss',.82,.82);
  b.clip(path,()=>b.stroke(c,6,'coal',.69,.8));
  b.stroke(c,1.5,'warm',.75,.65);
  blade(b,leaf,13,i?'sage':'moss');
  b.group('Wrap a dry leaf sheath',.25,()=>{
    const p=axis(point(c,.06),point(c,.5));
    b.wash('M'+p(0,-5)+' Q'+[...p(.4,-6),...p(1,-8)]+' Q'+[...p(.8,5),...p(0,8)]+'Z','buff',.71,.95);
    b.stroke([...p(0,-4),...p(.32,-2),...p(.66,-2),...p(1,-8)],3,'bark',.82,.94);
  });
}
function spike(b,i){
  const {root,tip}=clusters[i],p=axis(root,tip),w=i?9:12;
  const shape='M'+p(0)+' Q'+[...p(-.014,-w),...p(.12,-w)]+' L'+p(.86,-w*.89)+
    ' Q'+[...p(1.05,0),...p(.89,w*.87)]+' L'+p(.12,w)+' Q'+[...p(.002,w),...p(0)]+'Z';
  b.group('Load the velvet spike',.48,()=>{
    b.wash(shape,'bark',.96,1.17);
    b.clip(shape,()=>{
      bloom(b,...p(.24,3),w,31,Math.atan2(root[0]-tip[0],root[1]-tip[1]),'ink',.93);
      b.stroke([...p(0),...p(.2,6),...p(.73,4),...p(1)],w,'ink',.85,.76);
      b.stroke([...p(.03),...p(.21,-8),...p(.8,-7),...p(.96)],w*.56,'gold',.72,.85);
    });
    for(let row=0;row<23;row++){
      for(let j=0;j<7;j++){
        const h=w*(j+b.r()-3.5)/3.63,t=.07+row*.036+.019*b.r();
        b.dot(...p(t,h),.61+b.r(),.56+b.r()*.44,j<2?'buff':j<4?'rust':'coal',.24+.51*b.r(),i?.51:-.37);
      }
    }
  });
  b.group('Loosen the seed silk',.33,()=>{
    b.stroke([...p(.88),...p(1),...p(1.09),...p(1.25)],3.5,'warm',.93,.86);
    for(let j=0;j<29;j++){
      const h=(b.r()-.5)*(i?27:38),t=.7+.22*b.r();
      b.stroke([...p(t,h*.33),...p(t+.07,h*.74),...p(t+.14,h),...p(t+.21,h+3)],1.25,
        j%3?'buff':'mist',.91);
      if(j%4===0)b.dot(...p(t+.21,h+3),1.3,1.9,'gold',.83,.46);
    }
    if(i===0){
      for(let j=0;j<11;j++){
        const t=.37+b.r()*.3,h=-w*(1+b.r()*.44);
        b.lobe(...p(t,h),2.9,5.7,-.64,j%3?'mist':'buff',.91,.44);
      }
      for(let j=0;j<14;j++){
        const t=.33+b.r()*.34;
        b.stroke([...p(t,-7),...p(t+.06,-14),...p(t-.06,-23),...p(t+.21*b.r(),-32*b.r())],1.15,'buff',.89);
      }
    }
  });
}

LivingInk.registerSubject({
  id:'reeds',name:'Waterside Reeds',kind:'flora',archetype:'cantileverSway',group:'Sway Stems',
  summary:'Twisting grass blades and velvet spikes beginning to shed their silk',
  spec:{center:[251,266],stems,clusters,flexibility:.43,anchors:{
    perch:[48,201,'stem2'],perch0:[137,53,'cluster0'],perch1:[386,111,'cluster1']
  }},
  labels:{stem0:'Tall rush',stem1:'Rush leaning east',stem2:'Grass over still water',stem3:'A blade uncoils',
    cluster0:'Chestnut velvet',cluster1:'Silk on the breeze'},
  layers:{
    stem1(b){
      blade(b,[261,458,307,305,374,201,428,174],9,'moss',-1);
      stalk(b,1,[276,456,254,349,247,203,281,112]);
    },
    stem2(b){
      blade(b,[207,457,202,334,146,281,75,297],10,'buff');
      blade(b,curves[2],18,'sage',-1);
      dew(b,point(curves[2],.79),4.2);
    },
    stem0:b=>stalk(b,0,[232,457,246,333,205,291,117,268]),
    stem3(b){
      blade(b,curves[3],21,'moss');
      blade(b,[260,466,302,352,357,361,426,354],11,'warm',-1);
      blade(b,[254,462,286,348,283,343,240,246],10,'jade');
      dew(b,point(curves[3],.66),5);
    },
    cluster1:b=>spike(b,1),cluster0:b=>spike(b,0)
  }
});
