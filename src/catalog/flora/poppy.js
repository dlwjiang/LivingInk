import { LivingInk } from '../../core/registry.js';
import { axis, point, stations } from './botanical.js';

const curves=[
  [226,461,220,304,136,231,161,152],
  [249,455,279,322,335,376,369,252],
  [282,464,334,243,264,48,358,80],
  [172,456,194,392,74,380,64,299]
];
const stems=curves.map(c=>stations(c));
const clusters=[
  {root:stems[0].at(-1),tip:[169,57]},
  {stem:1,root:stems[1].at(-1),tip:[432,226]},
  {stem:2,root:stems[2].at(-1),tip:[365,129]},
  {stem:3,root:stems[3].at(-1),tip:[59,275]}
];
function leaf(b,root,tip,w){
  const p=axis(root,tip);
  b.group('Cut the basal leaf into teeth',.28,()=>{
    b.stroke([...root,...p(.31,-5),...p(.67,2),...tip],4,'moss',.92);
    for(const sign of [-1,1]){
      for(let j=0;j<5;j++){
        const t=.04+.14*j+(sign>0?.035:0),h=w*sign*(.54+.46*Math.sin(t*4));
        const shape='M'+p(t)+' Q'+[...p(t+.1,h*.33),...p(t+.086,h*.74)]+
          ' L'+p(t+.155,h*.61)+' L'+p(t+.24,h)+' Q'+[...p(t+.26,h*.45),...p(t+.13)]+'Z';
        b.wash(shape,sign<0?'jade':'moss',.8,.93);
        b.stroke([...p(t),...p(t+.04,h*.23),...p(t+.21,h*.38),...p(t+.24,h)],1.1,'sage',.87);
      }
    }
  });
}
function stem(b,i){
  const c=curves[i];
  b.group('Draw the bristled stalk',.38,()=>{
    b.wash('M'+c.slice(0,2)+' C'+c.slice(2)+' L'+[c[6]+3,c[7]]+' C'+[c[4]+4,c[5],c[2]+5,c[3],c[0]+5,c[1]]+'Z','moss',.92);
    b.stroke(c,2.3,'coal',.85);
    for(let j=0;j<32;j++){
      const t=.05+j*.029,[x,y]=point(c,t),s=j%2?1:-1;
      b.stroke([x+2,y,x+2+s,y,x+3+s*3,y-1,x+2+s*5,y-4],1.1,'sage',.81);
    }
  });
  if(i===0)leaf(b,point(c,.18),[143,269],24);
  if(i===1)leaf(b,point(c,.3),[406,342],23);
  if(i===2)leaf(b,point(c,.13),[247,295],18);
  if(i===3)leaf(b,point(c,.2),[71,393],17);
}
function petal(b,root,tip,w,light){
  const p=axis(root,tip);
  let path='M'+root+' C'+[...p(.4,-.61*w),...p(.58,-1.17*w),...p(.83,-.86*w)];
  for(let j=0;j<10;j++){
    const h=-.86+j*.172,t=.82+.18*(1-h*h);
    path+=' Q'+[...p(t+.08*b.r(),w*(h+.08)),...p(t-.055*b.r(),w*(h+.172))];
  }
  path+=' C'+[...p(.53,1.17*w),...p(.21,.4*w),...root]+'Z';
  b.group('Unfurl a crumpled silk petal',.48,()=>{
    b.wash(path,light?'blossom':'red',.86,1.19);
    b.clip(path,()=>{
      b.lobe(...p(.7,-.34*w),w*.68,w*.58,.45,'red',.68,.29);
      b.lobe(...p(.98,.48*w),w*.52,w*.43,0,'amber',.35);
      for(let j=-9;j<=9;j++){
        const h=j*w*.092;
        b.stroke([...root,...p(.37,h*.45),...p(.71,h*.91+w*(b.r()-.5)*.35),...p(1.07,h)],
          j%4?1.46:5.1,j%2?'rust':'petal',.17+.43*b.r(),.78);
      }
      b.lobe(...p(.07),w*.35,w*.32,0,'ink',.91,.22);
    });
  });
}
function flower(b,i,s,tilt){
  const {root:[x,y]}=clusters[i];
  const q=(u,v)=>[x+s*(u*Math.cos(tilt)-v*Math.sin(tilt)),y+s*(v*Math.cos(tilt)+u*Math.sin(tilt))];
  for(const [u,v,w,light] of [[-45,-88,61,true],[64,-62,77,false],[-80,26,65,false],[28,69,77,true]]){
    petal(b,[x,y],q(u,v),w*s,light);
  }
  b.group('Dust a ring of black anthers',.51,()=>{
    b.lobe(x,y,s*22,s*19,tilt,'ink',.93,.22);
    for(let j=0;j<42;j++){
      const a=j*2.4,r=21+19*b.r(),p=(t,h)=>q(t*r*Math.cos(a)-h,t*r*.82*Math.sin(a));
      b.stroke([x,y,...p(.44,4),...p(.7,2),...p(1,0)],1.55,'coal',.98);
      b.dot(...p(1,0),s*3.1,s*1.54,j%4?'ink':'buff',.99,a+1.38);
    }
    b.lobe(x,y,15*s,14*s,tilt,'sage',.98,.12);
    for(let j=0;j<11;j++){
      const a=j*2*Math.PI/11;
      b.stroke([x,y,...q(3*Math.cos(a),3*Math.sin(a)),...q(8*Math.cos(a),8*Math.sin(a)),
        ...q(15*Math.cos(a),14*Math.sin(a))],2,'moss',.97);
    }
    b.dot(x,y,s*4,s*3,'moss',.96);
  });
}
function bud(b){
  b.stroke([344,76,370,80,384,95,371,116],5,'moss',.94);
  b.wash('M373 92 Q396 113 361 138 Q345 109 373 92Z','jade',.98,1.2);
  b.stroke([374,94,380,119,362,123,361,137],9,'moss',.93);
  b.stroke([371,92,347,119,368,120,361,134],6,'red',.89);
  b.group('Trace hairs along the calyx',.24,()=>{
    for(let i=0;i<18;i++){
      const [x,y]=point(i%2?[373,92,387,106,380,121,361,138]:[373,92,348,109,356,117,361,138],i/18);
      const s=i%2?1:-1;
      b.stroke([x,y,x+s,y,x+s*3,y+2,x+s*5,y+4],1.1,'moss',.9);
    }
  });
}
function capsule(b){
  b.wash('M64 302 Q45 284 48 263 L75 260 Q80 287 64 302Z','moss',.91);
  b.lobe(61,262,16,5,-.15,'buff',.93);
  for(let i=-2;i<=2;i++){
    b.stroke([64,301,65+i*5,290,63+i*8,285,62+i*6,264],2,'sage',.93);
    b.dot(61+i*5.5,267-i,1.9,1.5,'bark',.96);
  }
}
LivingInk.registerSubject({
  id:'poppy',name:'Field Poppy',kind:'flora',archetype:'cantileverSway',group:'Sway Stems',
  summary:'Vermilion paper petals between a nodding bud and a spent capsule',
  spec:{center:[239,247],stems,clusters,flexibility:.47,shedThreshold:.17,anchors:{
    perch:[161,152,'cluster0'],perch0:[369,252,'cluster1'],perch1:[61,262,'cluster3']
  }},
  labels:{stem0:'Flowering stalk',stem1:'Low flowering stalk',stem2:'Shepherd’s crook',stem3:'Spent stem',
    cluster0:'Open corolla and stigmatic disc',cluster1:'Turned to the sun',cluster2:'Hairy bud',cluster3:'Seed capsule'},
  layers:{stem2:b=>stem(b,2),cluster2:bud,stem3:b=>stem(b,3),cluster3:capsule,stem1:b=>stem(b,1),
    stem0:b=>stem(b,0),cluster0:b=>flower(b,0,1,.15),cluster1:b=>flower(b,1,.76,.39)}
});
