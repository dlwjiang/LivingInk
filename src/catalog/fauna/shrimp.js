import { LivingInk } from '../../core/registry.js';
import { bloom, strokes } from '../marks.js';

const axis=[[164,193],[211,181],[265,177],[309,185],[350,204],[381,232],[400,266],[406,301],[399,333],[370,386]];
const feelers=[
  [[169,193,99,161,39,81,129,55],[129,55,209,31,297,85,354,46]],
  [[163,200,70,202,31,260,48,342],[48,342,60,407,118,417,155,463]]
];
const joints=[
  [[247,192],[277,242],[258,287],[269,317]],
  [[222,194],[238,243],[205,277],[198,310]],
  [[204,198],[182,258],[124,300],[110,346]],
  [[182,200],[141,233],[79,220],[36,247]]
];

function antenna(b,i){
  for(const c of feelers[i]){
    b.tendril(c,2.3,'coal',.9);
    b.tendril(c.map((v,j)=>j===3||j===5?v+6:v),.93,'warm',.62);
  }
  b.group('Comb the antennal scale',.28,()=>{
    const [x,y,u,v]=feelers[i][0],angle=Math.atan2(v-y,u-x);
    const p=(t,h)=>[x+t*Math.cos(angle)-h*Math.sin(angle),y+t*Math.sin(angle)+h*Math.cos(angle)];
    b.wash('M'+p(0,-4)+' Q'+p(37,-18)+' '+p(58,-1)+' Q'+p(32,8)+' '+p(0,4)+'Z','ice',.57);
    for(let j=0;j<12;j++){
      const t=7+j*3.5;
      b.stroke([...p(t,1),...p(t+5,-2),...p(t+8,-4),...p(t+12,-7)],1.4,'slate',.86);
    }
    b.stroke([...p(0,-4),...p(19,-11),...p(32,-13),...p(58,-1)],2.5,'blue',.91);
  });
  const [x,y,u,v]=feelers[i][0];
  b.stroke([x,y,x-12,y-3,u+18,v,u,v],4,'ink',.84,.68);
}

function leg(b,i){
  const line=joints[i];
  for(let k=1;k<line.length;k++){
    const [x,y]=line[k-1],[u,v]=line[k],w=(i<2?5:8)-k;
    b.stroke([x,y,x-2,y+7,u+4,v-6,u,v],w+2,'ice',.62);
    b.stroke([x,y,x-2,y+7,u+4,v-6,u,v],w,'coal',.83,.65);
    b.stroke([x+2,y,x+1,y+7,u+6,v-6,u+1,v],w*.36,'buff',.83,.44);
    b.dot(x,y,w*.68,w*.72,'ink',.78);
    b.dot(x+1,y-1,w*.36,w*.38,'ice',.92);
    if(k===2)b.group('Setae on the wrists',.24,()=>{
      for(let j=0;j<7;j++){
        const t=.1+.11*j,a=x+t*(u-x),c=y+t*(v-y);
        b.stroke([a,c,a-3,c+1,a-6,c+2,a-7,c+5],.9,'warm',.86);
      }
    });
  }
  if(i>=2){
    const [x,y]=line[2],d=i===2?1:-1;
    b.stroke([x,y,x+17*d,y+17,x+8*d,y+28,x-4,y+39],5,'coal',.87);
    b.lobe(x,y,9,6,-.4,'slate',.78);
    b.stroke([x+3,y+2,x+9*d,y+11,x+5*d,y+23,x-3,y+31],1.7,'ink',.91);
  }
}

function segment(b,i){
  const [x,y]=axis[i], [u,v]=axis[i+1],a=Math.atan2(v-y,u-x);
  const w=36-(i-2)*3.6;
  const pt=(t,h)=>[x+t*(u-x)-w*h*Math.sin(a),y+t*(v-y)+w*h*Math.cos(a)];
  const plate='M'+pt(-.16,-.93)+' Q'+pt(.61,-1.15)+' '+pt(1.18,-.8)
    +' Q'+pt(.94,.12)+' '+pt(1.12,.93)+' Q'+pt(.05,1.35)+' '+pt(-.22,.67)
    +' Q'+pt(.07,.18)+' '+pt(-.16,-.93)+'Z';
  b.wash(plate,'ice',.31,1.1);
  b.clip(plate,()=>{
    b.lobe(...pt(.49,-.56),33,w*.46,a,'slate',.38);
    b.lobe(...pt(.6,.53),21,w*.34,a,'warm',.27);
    b.group('Glaze the translucent saddle',.36,()=>{
      b.wash('M'+pt(-.25,-.4)+' Q'+pt(.57,-.69)+' '+pt(1.2,-.42)
        +' L'+pt(.89,-.1)+' Q'+pt(.54,-.54)+' '+pt(-.25,-.11)+'Z','teal',.34,.89);
      b.wash('M'+pt(-.2,.53)+' Q'+pt(.42,.06)+' '+pt(1.2,.37)
        +' L'+pt(.94,.52)+' Q'+pt(.68,.32)+' '+pt(.34,.64)+'Z','buff',.41);
      b.stroke([...pt(-.2,-.53),...pt(.16,-.76),...pt(.56,-.87),...pt(1,-.51)],5,'snow',.95);
      b.stroke([...pt(.74,-.94),...pt(.66,-.45),...pt(.51,.2),...pt(.85,.89)],6,'snow',.74,.37);
      b.stroke([...pt(.78,-.91),...pt(.57,-.56),...pt(.49,.43),...pt(.85,.89)],2,'blue',.78,.45);
      for(let j=0;j<17;j++){
        const u=.12+.74*b.r(),v=(b.r()-.5)*1.5;
        b.dot(...pt(u,v),.51+b.r()*1.3,.5+b.r()*.75,j%4===0?'rust':'blue',.35+.3*b.r(),a);
      }
    });
  });
  b.stroke([...pt(.96,-.82),...pt(.71,-.19),...pt(.84,.76),...pt(1.07,.9)],4,'coal',.67,.77);
  b.stroke([...pt(-.1,-.96),...pt(.42,-1.08),...pt(.82,-.99),...pt(1.21,-.77)],3,'ink',.68);
  if(i<7)b.group('Feather a swimming leg',.26,()=>{
    const leaf='M'+pt(.26,.75)+' Q'+pt(.12,1.6)+' '+pt(1.17,1.84)
      +' Q'+pt(.59,1.41)+' '+pt(.53,.74)+'Z';
    b.wash(leaf,'buff',.32);
    for(const t of [.26,.52]){
      b.tendril([...pt(t,.75),...pt(t,1.33),...pt(t+.4,1.63),...pt(t+.83,1.84)],2.6,'warm',.82);
    }
    for(let j=0;j<6;j++){
      const u=.33+.065*j,v=1.06+.1*j;
      b.stroke([...pt(u,v),...pt(u+.1,v+.1),...pt(u+.31,v+.15),...pt(u+.42,v+.16)],1.3,'warm',.77);
    }
  });
}

function body(b){
  for(const [x,y,k] of [[333,373,15],[349,402,8],[372,409,0],[403,407,-7],[423,387,-14]]){
    const path='M400 324 Q'+[x+k-18,y-12,x,y]+' Q'+[x+k+19,y+4,400,324]+'Z';
    b.wash(path,'slate',.32,.94);
    b.stroke([400,328,393,346,x+k,y-11,x,y],5,'coal',.68,.78);
    b.stroke([401,330,396,351,x+k+7,y-6,x+4,y],1.7,'snow',.9);
    b.group('Spread the tail fan',.22,()=>{
      b.clip(path,()=>{
        for(let j=-2;j<=2;j++){
          b.stroke([401,328,395+j*3,353,x+k+5*j,y-12,x+2*j,y],1.7,'teal',.68,.32);
        }
        b.lobe(x,y-3,12,10,.3,'rust',.62);
      });
      for(let j=0;j<6;j++){
        const u=(b.r()-.5)*10;
        b.stroke([x+u,y-3,x+u,y,x+u-k*.22,y+3,x+u-k*.41,y+7],.99,'coal',.84);
      }
    });
  }
  for(let i=7;i>=2;i--) segment(b,i);
  const shield='M119 182 L165 178 Q211 124 274 146 Q264 174 278 207 Q224 235 168 201Z';
  b.wash(shield,'mist',.43,1.25);
  b.clip(shield,()=>{
    b.wash('M145 180 Q205 115 279 145 L267 172 Q222 150 145 180Z','slate',.43);
    bloom(b,222,181,28,13,-.24,'coal',.88);
    b.lobe(214,178,18,7,-.34,'ink',.86);
    b.stroke([186,172,208,151,251,150,270,157],7,'snow',.88);
    for(let j=0;j<7;j++){
      const x=208+j*8;
      b.stroke([x,189,x+6,193,x+12,207,x+10,215],2.3,'warm',.58);
    }
  });
  strokes(b,[
    [4,'ink',.94,116,181,170,185,211,130,272,146],
    [3,'ink',.83,263,144,250,169,268,193,277,207],
    [2,'snow',.87,266,146,253,169,273,193,281,205],
    [3,'rust',.84,181,190,197,179,228,187,246,200],
    [4,'warm',.83,164,199,196,224,247,222,278,205],
    [3,'coal',.83,245,176,321,176,402,208,405,296],
    [2,'ink',.79,181,202,151,217,120,198,83,207],
    [2,'coal',.88,186,200,132,216,103,257,87,290],
    [2,'warm',.82,170,186,127,170,85,133,67,94]
  ]);
  b.group('Serrate the rostrum',.27,()=>{
    for(let j=0;j<9;j++){
      const x=124+j*8,y=181-.0029*(x-124)**2;
      b.wash('M'+[x,y]+' L'+[x+4,y-2,x-4,y-5-4*b.r()]+'Z','coal',.88);
    }
    for(let j=0;j<6;j++){
      b.stroke([185,198,163,216+j*2,154,226+j*4,134-j*4,223+j*4],1.1,'bark',.84,.23);
    }
  });
  for(const [x,y] of [[167,162],[155,207]]){
    b.stroke([194,187,183,185,x+9,y+1,x,y],5,'ink',.94);
    b.dot(x,y,8.4,6.6,'rust',.89,-.45);
    b.lobe(x,y,7.1,5.4,-.45,'ink',1,.12);
    b.dot(x-2,y-2,1.7,1.2,'snow',.98);
  }
}

// Sample the painted cubics so the long feelers keep their curvature in a flick.
const antennae=feelers.map(curves=>[curves[0].slice(0,2),...curves.flatMap(c=>
  Array.from({length:6},(_,i)=>{
    const t=(i+1)/6,s=1-t;
    return [0,1].map(j=>s**3*c[j]+3*s*s*t*c[j+2]+3*s*t*t*c[j+4]+t**3*c[j+6]);
  }))]);

LivingInk.registerSubject({
  id:'shrimp', name:'Ink Shrimp', kind:'fauna', archetype:'segmentedFlick', group:'Swimmers',
  summary:'Qi Baishi translucent prawn with sweeping calligraphy antennae',
  spec:{center:[265,177],axis,legs:joints.map(line=>[line[0],line.at(-1)]),antennae},
  labels:{leg0:'Rear walking leg',leg1:'Front walking leg',leg2:'Near pincer',leg3:'Far pincer',
    antenna0:'Upper whisker',antenna1:'Lower whisker',body:'Tail fan, glass plates and eyes'},
  layers:{antenna0:b=>antenna(b,0),antenna1:b=>antenna(b,1),
    leg0:b=>leg(b,0),leg1:b=>leg(b,1),leg2:b=>leg(b,2),leg3:b=>leg(b,3),body}
});
