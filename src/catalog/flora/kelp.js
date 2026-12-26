import { LivingInk } from '../../core/registry.js';
import { bloom } from '../marks.js';
import { axis, point, stations } from './botanical.js';

const stipes=[
  [231,429,86,339,207,198,101,119],
  [232,431,328,328,158,218,276,96],
  [242,428,334,364,314,245,416,195],
  [228,431,109,376,111,332,47,293]
];
const stems=stipes.map(c=>stations(c));
const clusters=[
  {stem:0,root:[101,119],tip:[125,42]},
  {stem:1,root:[276,96],tip:[374,48]},
  {stem:2,root:[416,195],tip:[386,93]}
];
// The undulation travels farther along one edge than the other.
// Layer pigment in the hollows to suggest the blade turning over.
function ribbon(b,root,tip,w,bow,color,phase){
  const p=axis(root,tip);
  const q=(t,h=0)=>{
    const roll=Math.sin(phase+t*14),k=Math.sin(Math.PI*t)**.73;
    return p(t,k*(bow+roll*w*.26+h*w*(.83+.27*Math.cos(t*13+phase))));
  };
  let path='M'+root;
  for(let i=1;i<=14;i++)path+=' Q'+[...q((i-.5)/14,-.55),...q(i/14,-.47)];
  for(let i=13;i>=0;i--)path+=' Q'+[...q((i+.5)/14,.62),...q(i/14,.51)];
  path+='Z';
  b.group('Ripple the translucent margin',.34,()=>{
    b.wash(path,color,.79,1.14);
    b.clip(path,()=>{
      for(const start of [0,.33,.66]){
        const c=h=>[...q(start,h),...q(start+.11,h),...q(start+.22,h),...q(start+.34,h)];
        b.stroke(c(-.3),w*.47,'coal',.54,.83);
        b.stroke(c(.22),w*.29,'sage',.63,.78);
        b.stroke(c(0),1.44,'buff',.76);
      }
      for(let j=0;j<7;j++)b.dot(...q(.24+b.r()*.47,b.r()-.5),1.8,1,'amber',.66);
    });
  });
}
function bladder(b,[x,y],angle,r){
  b.group('Float a single blade',.17,()=>{
    b.lobe(x,y,r,r*1.43,angle,'moss',.98,.07);
    b.dot(x+1,y+1,r*.73,r*1.12,'gold',.76,angle);
    b.dot(x-r*.25,y-r*.31,r*.22,r*.54,'buff',.96,angle);
    b.dot(x-r*.36,y-r*.66,r*.11,r*.18,b.opts.dark?'ink':'snow',.93);
  });
}
function stipe(b,i,blades){
  const c=stipes[i];
  b.group('Thread the stipe',.34,()=>{
    b.wash('M'+c.slice(0,2)+' C'+c.slice(2)+' L'+[c[6]+3,c[7]]+' C'+[c[4]+4,c[5],c[2]+9,c[3],c[0]+7,c[1]]+'Z','moss',.94);
    b.stroke(c,4,'coal',.73,.78);
    b.stroke(c,1.3,'sage',.83);
  });
  for(const [t,u,v,w,bow,color] of blades){
    const root=point(c,t),p=axis(root,[u,v]);
    b.stroke([...root,...p(.04,0),...p(.09,1),...p(.14)],3.4,'moss',.91);
    ribbon(b,p(.12),[u,v],w,bow,color,t*7);
    bladder(b,p(.105),Math.atan2(u-root[0],root[1]-v),i===3?4.2:5.8);
  }
}
function crown(b,i,w,color){
  const {root,tip}=clusters[i];
  ribbon(b,root,tip,w,i===1?-14:11,color,1);
  bladder(b,root,.22,6);
}
function holdfast(b){
  const rock='M136 449 Q148 417 198 416 L244 401 Q305 396 347 448 Q256 470 134 453Z';
  b.wash(rock,'slate',.87,1.09);
  b.clip(rock,()=>{
    bloom(b,176,445,58,25,.1,'coal',.89);
    bloom(b,287,414,47,28,.32,'ice',.89);
    b.stroke([132,452,212,439,214,469,354,444],21,'blue',.91,.93);
  });
  b.group('Clasp the stone with branching haptera',.48,()=>{
    for(let i=0;i<15;i++){
      const x=142+12*i,y=438+b.r()*14;
      b.stroke([231,419,225,437,x,425,x,y],3.8+b.r()*5,i%2?'bark':'moss',.96,.82);
      b.stroke([234,422,231,434,x+10,429,x+24,y-2],2.6,'gold',.79,.62);
    }
    for(let j=0;j<29;j++)b.dot(178+b.r()*138,427+21*b.r(),2.1,1.2,j%3?'teal':'buff',.75);
  });
}
LivingInk.registerSubject({
  id:'kelp',name:'Giant Kelp',kind:'flora',archetype:'cantileverSway',group:'Water Flora',
  summary:'Folded ribbons held aloft by golden gas bladders above a rocky holdfast',
  spec:{center:[251,255],stems,clusters,flexibility:.57,anchors:{
    perch:[231,420,'stem0'],perch0:[101,119,'cluster0'],perch1:[416,195,'cluster2']
  }},
  labels:{stem0:'Western stipe',stem1:'Tall stipe and holdfast',stem2:'Blades in the current',
    stem3:'New shoot',cluster0:'Jade tip',cluster1:'Reaching the surface',cluster2:'A rippled margin'},
  layers:{
    stem0:b=>stipe(b,0,[[.32,54,213,33,-27,'jade'],[.54,201,111,29,8,'moss'],[.77,44,107,27,-11,'teal']]),
    stem2:b=>stipe(b,2,[[.19,448,333,34,9,'teal'],[.44,312,206,23,-10,'jade'],
      [.62,462,222,29,-8,'moss'],[.81,325,149,28,14,'jade']]),
    stem3:b=>stipe(b,3,[[.35,45,393,22,16,'moss'],[.61,101,271,20,8,'teal']]),
    stem1(b){
      stipe(b,1,[[.24,144,239,35,-14,'moss'],[.38,338,164,38,34,'jade'],[.62,175,90,29,-24,'teal'],
        [.73,359,99,41,17,'moss'],[.88,217,43,29,9,'jade']]);
      holdfast(b);
    },
    cluster0:b=>crown(b,0,29,'jade'),cluster1:b=>crown(b,1,36,'teal'),cluster2:b=>crown(b,2,31,'moss')
  }
});
