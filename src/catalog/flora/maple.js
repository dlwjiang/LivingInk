import { LivingInk } from '../../core/registry.js';
import { strokes } from '../marks.js';
import { axis } from './botanical.js';

const branch=[[453,57],[386,107],[349,172],[269,199],[213,255],[143,272],[82,335]];
const clusters=[
  {root:branch[5],tip:[115,365]},
  {root:branch[4],tip:[252,369]},
  {root:branch[3],tip:[126,177]},
  {root:branch[2],tip:[397,260]},
  {root:branch[1],tip:[282,90]}
];
function wood(b){
  b.wash('M466 64 L401 114 Q384 130 354 178 L272 205 L216 259 L145 275 L79 341 L141 267 L210 250 L265 193 L342 165 L379 96 L444 41Z','bark',.91,1.16);
  strokes(b,[
    [15,'coal',.92,465,58,377,93,408,173,286,200],
    [8,'warm',.9,435,51,349,123,389,153,319,177],
    [7,'ink',.93,363,163,271,198,273,191,209,259],
    [5,'coal',.93,263,201,184,280,233,231,131,277],
    [4,'bark',.91,146,268,107,312,79,294,43,341],
    [4,'coal',.89,342,174,373,174,387,132,450,129],
    [2,'ink',.93,420,134,433,132,451,137,471,122]
  ]);
  b.group('Freckle the bark',.25,()=>{
    for(const [x,y] of branch.slice(1,-1)){
      b.lobe(x,y,7,4,-.66,'ink',.75);
      for(let i=0;i<8;i++)b.dot(x-8+15*b.r(),y-3+6*b.r(),1+2*b.r(),.9,i%3?'stone':'moss',.8,-.68);
    }
  });
}
// Notch the long central lobes more deeply than the short basal pair.
// A single wash unifies the blade, while the folded ribs retain dry edges.
function palmate(b,x,y,r,angle,color){
  const lobes=[];
  let path='M'+[x,y];
  for(let k=-3;k<=3;k++){
    const a=angle+k*.638+b.r()*.081,d=r*[1,.85,.68,.39][Math.abs(k)]*(.91+.18*b.r());
    const p=axis([x,y],[x+d*Math.cos(a),y+d*Math.sin(a)]);
    const w=r*(.142-Math.abs(k)*.012);
    lobes.push({p,w});
    // Valleys lie on common rays, so adjacent lobes share one contour.
    const gap=angle+(k+.5)*.638;
    path+=' L'+p(.34,-.77*w)+' L'+p(.47,-w)+' L'+p(.46,-.75*w)+
      ' L'+p(.64,-.81*w)+' L'+p(.6,-.53*w)+' Q'+p(.79,-.37*w)+' '+p(1)+
      ' Q'+p(.72,.21*w)+' '+p(.61,.67*w)+' L'+p(.63,.41*w)+
      ' L'+p(.46,.84*w)+' L'+p(.47,.66*w)+' L'+p(.32,.64*w);
    if(k<3)path+=' L'+[x+r*.19*Math.cos(gap),y+r*.19*Math.sin(gap)];
  }
  path+='Z';
  b.group('Flood seven serrated lobes',.28,()=>{
    b.wash(path,color,.89,1.21);
    b.clip(path,()=>{
      b.lobe(x,y,.53*r,.36*r,angle,'amber',.51,.32);
      for(const {p,w} of lobes){
        b.stroke([x,y,...p(.33,-w*.7),...p(.63,-w*.62),...p(1)],w,'rust',.76,.87);
        b.stroke([x,y,...p(.26,w*.04),...p(.62,-w*.18),...p(.98)],1.25,'buff',.86);
      }
      for(let j=0;j<9;j++)b.dot(x+(b.r()-.5)*r,y+(b.r()-.5)*r,1.8,.93,'bark',.54,angle);
    });
  });
}
function fan(b,i,leaves){
  const [x,y]=clusters[i].root;
  for(const [u,v,r,a,col] of leaves){
    const p=axis([x,y],[u,v]);
    b.group('Pull a scarlet petiole',.13,()=>{
      b.stroke([x,y,...p(.42,7),...p(.48,14),u,v],4,'bark',.93,.33);
      b.stroke([x,y,...p(.42,7),...p(.48,14),u,v],2.3,'red',.91);
      b.dot(u,v,2.9,2,'rust',.93);
    });
    palmate(b,u,v,r,a,col);
  }
}
function fruit(b){
  b.group('Paired samaras',.41,()=>{
    for(const [x,y] of [[302,267],[319,250]]){
      b.stroke([269,199,306,204,x-9,y-20,x,y],2.7,'rust',.89);
      for(const dir of [-1,1]){
        const p=axis([x,y],[x+dir*31,y+33+11*b.r()]);
        const wing='M'+[x,y]+' Q'+[...p(.32,-12),...p(.9,-6)]+' C'+[...p(1.2,0),...p(.92,13),x,y]+'Z';
        b.wash(wing,'amber',.56,.82);
        b.stroke([x,y,...p(.33,-8),...p(.62,-8),...p(.97,-5)],2.1,'rust',.96);
        b.lobe(...p(.05),4.6,6,dir*-.35,'rust',.91);
        b.dot(...p(.05,2),1.25,2,'buff',.92);
      }
    }
  });
}
LivingInk.registerSubject({
  id:'maple',name:'Japanese Maple',kind:'flora',archetype:'cantileverSway',group:'Sway Stems',
  summary:'Autumn fans in vermilion, amber and rust above paired winged seeds',
  spec:{center:[250,246],stems:[branch],clusters,flexibility:.16,shedThreshold:.19,anchors:{
    perch:[305,181,'stem0'],perch0:[181,258,'stem0'],perch1:[407,139,'stem0']
  }},
  labels:{stem0:'Fork in old wood',cluster0:'Leaves at the tip',cluster1:'Low flame',
    cluster2:'Winged seeds and ochre leaves',cluster3:'Eastward spray',cluster4:'Early gold'},
  layers:{
    cluster4:b=>fan(b,4,[[282,90,68,3.63,'amber'],[326,79,47,-1.34,'moss'],[262,99,60,2.84,'rust']]),
    stem0:wood,
    cluster2(b){
      fan(b,2,[[126,177,77,3.38,'amber'],[169,182,61,4.57,'red'],[173,205,50,2.99,'rust']]);fruit(b);
    },
    cluster0:b=>fan(b,0,[[87,326,57,2.36,'rust'],[115,365,84,1.44,'red'],[69,278,43,3.69,'amber']]),
    cluster3:b=>fan(b,3,[[420,199,51,.02,'rust'],[397,260,72,.95,'red'],[369,215,47,1.8,'amber']]),
    cluster1:b=>fan(b,1,[[252,369,78,1.19,'rust'],[198,319,52,1.72,'amber'],[247,311,61,.19,'red']])
  }
});
