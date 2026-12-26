import { LivingInk } from '../../core/registry.js';
import { spline } from '../../core/math.js';
import { ribbon } from '../ribbons.js';
import { flow, stain } from '../watercolor.js';
import { axis, frame, point, stalk } from './botanical.js';

const stems=[
  spline([[247,456],[235,320],[208,206],[201,158],[209,112],[243,67],[285,37],[310,29]],36),
  spline([[250,453],[264,331],[281,273],[307,236],[344,173],[401,139],[455,115]],34),
  spline([[247,450],[224,356],[195,303],[168,284],[126,264],[85,268],[53,289],[44,315]],30),
  spline([[251,454],[270,396],[284,350],[298,315],[314,298]],14)
];
const clusters=[{stem:3,root:stems[3].at(-1),tip:[330,319]}];

// Turn each pinna around its station on the rachis. Even towards the
// narrow tips the inner and outer banks keep their distinct rhythms.
const fans=[
  [[20,124,223,268,213],[22,121,180,265,184],[24,137,135,266,151],[26,158,102,263,125],
    [28,177,73,269,103],[30,202,57,285,81],[31,224,44,289,67],[32,246,32,293,54],
    [33,265,28,299,43],[34,283,22,309,40]],
  [[16,237,266,305,279],[18,234,236,350,281],[20,262,213,375,254],[22,268,178,388,225],
    [24,297,158,393,201],[26,330,146,407,178],[28,356,122,417,156],[30,394,118,434,145],
    [32,422,112,444,133]],
  [[11,177,374,232,319],[13,158,353,225,301],[15,145,325,206,287],[17,127,299,177,262],
    [19,114,293,147,240],[21,101,289,124,237],[23,93,289,91,245],[25,68,291,74,252],
    [27,57,300,46,280]]
];
function pinna(b,root,tip,side,size,shade){
  const p=axis(root,tip),w=side*size;
  const c=[...root,...p(.29,-w*.35),...p(.62,-w*.32),...tip];
  const length=Math.hypot(root[0]-tip[0],root[1]-tip[1]);
  const n=Math.max(2,Math.floor(length/8.34));
  b.group('Divide one pinna into paired leaflets',.31,()=>{
    b.stroke(c,.96+.077*size,'olive',.86,.36);
    for(let i=0;i<n;i++){
      const t=(i+.43)/(n+.31);
      for(const s of [-1,1]){
        const start=point(c,t+s*.019);
        const v=Math.min(.99,t+.18);
        const [x,y]=start,[u,z]=point(c,v);
        const h=(1-.61*t*t)*(.8+.32*b.r())*size;
        const a=Math.atan2(z-y,u-x)+s*(.97-.42*t+b.r()*.29);
        const f=frame(x,y,a,h*.07);
        // A rounded, slightly toothed blade with a single shadow at its foot.
        const d=f.path('M0 0 Q3 -5 7 -4 L9 -5 Q13 -4 15 -3 Q20 -3 19 0 Q18 4 14 4 L12 5 Q8 4 6 4 Q2 3 0 0Z');
        const hue=i%4===3?'olive':s===side?'lichen':'moss';
        b.wash(d,flow(x,y,...f.at(19,0),'olive',hue,i%2?'willow':'lichen'),
          shade*(.76+.24*b.r()),.45);
        if(h>8){
          b.stroke(f.curve(0,0,4,1,9,-1,17,0),.96,'olive',.47*shade,.29);
          if(i===2||i===4){
            b.lobe(...f.at(13,2),1.46,.93,a,'gold',.52*shade,.26);
            b.dot(...f.at(9,2),.74,.65,'bark',shade*.48,a);
          }
        }
      }
    }
    const start=point(c,.81);
    b.lobe(...point(c,.917),length*.112,size*.227,Math.atan2(tip[1]-start[1],tip[0]-start[0]),'olive',shade*.83,.18);
  },'stagger',t=>point(c,t));
}
function frond(b,index,shade){
  const line=stems[index],last=line.length-1;
  stalk(b,line,2.89,1.04,'olive','bark',.83);
  for(const [j,x,y,u,v] of fans[index]){
    for(const [tip,s] of [[[x,y],-1],[[u,v],1]]){
      const root=line[j],length=Math.hypot(tip[0]-root[0],tip[1]-root[1]);
      const size=Math.min(12,.123*length+5.1);
      pinna(b,root,tip,s,size,shade);
    }
  }
  pinna(b,line[last-2],line[last],-1,6.2,shade);
}
function stem(b){
  const line=stems[3];
  stalk(b,line,3.21,2.79,'olive','bark',.91);
  b.group('Draw scales along the unfurling crook',.37,()=>{
    for(let i=1;i<line.length;i++){
      const [x,y]=line[i],s=i%2?1:-1;
      const f=frame(x,y,s*.7,1);
      b.stroke(f.curve(0,1,-2,-4,2,-9,1,-12),2.7,'warm',.73,.71);
      b.stroke(f.curve(0,0,1,-4,-1,-6,-6,-14),1.37,'buff',.96);
    }
    for(let i=0;i<34;i++){
      const x=238+23*b.r(),y=439+28*b.r(),d=(b.r()-.5)*36;
      b.stroke([x,y,x,y-3,x+d*.63,y-14,x+d,y-14-25*b.r()],.74+1.52*b.r(),
        i%3?'warm':'buff',.77,.81);
    }
  });
  stain(b,249,446,8,15,.13,['bark','warm'],.44);
}
function crozier(b){
  const a0=-2.01,r0=24,root=clusters[0].root;
  const x=root[0]-Math.cos(a0)*r0,y=root[1]-Math.sin(a0)*r0;
  const spiral=Array.from({length:45},(_,i)=>{
    const a=a0+i*.196,r=r0-i*.457;
    return [x+r*Math.cos(a),y+r*Math.sin(a)];
  });
  const coil=ribbon(spiral,t=>2.91+2.6*t);
  b.group('Unroll the fiddlehead',.62,()=>{
    b.wash(coil.shape(),flow(...root,x,y,'warm','olive','moss'),.91,.76);
    b.wash(coil.shape(-.29,.28),'straw',.61,.62);
  },'stagger',t=>spiral[Math.round(t*(spiral.length-1))]);
  b.group('Touch scales around the spiral',.41,()=>{
    for(let i=1;i<spiral.length-2;i++){
      const [u,v]=spiral[i],f=frame(u,v,a0+i*.196);
      const length=5+5*b.r();
      b.stroke(f.curve(1,0,4,1,5,-2,length,-3),1.29,i%3?'olive':'buff',.84,.51);
      b.lobe(...f.at(2.8,1),3,2.36,i*.19,'olive',.68,.22);
    }
    b.lobe(x,y,4.86,4.31,0,'warm',.82,.42);
    b.dot(x-1,y-1,1.54,1.5,'buff',.92);
  });
}

LivingInk.registerSubject({
  id:'fern',name:'Wood Fern',kind:'flora',archetype:'cantileverSway',group:'Sway Stems',
  summary:'Three divided fronds, copper spores and a tightly coiled fiddlehead',
  spec:{center:[249,254],stems,clusters,flexibility:.34,anchors:{
    perch:[...clusters[0].tip,'cluster0'],perch0:[...stems[0].at(-1),'stem0'],perch1:[...stems[1].at(-1),'stem1']
  }},
  labels:{stem0:'High frond',stem1:'Frond with spore clusters',stem2:'Opening left',
    stem3:'The scaly stem',cluster0:'Unrolling crozier'},
  layers:{stem2:b=>frond(b,2,.63),stem1:b=>frond(b,1,.68),stem0:b=>frond(b,0,.73),stem3:stem,cluster0:crozier}
});
