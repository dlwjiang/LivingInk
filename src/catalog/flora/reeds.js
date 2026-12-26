import { LivingInk } from '../../core/registry.js';
import { spline } from '../../core/math.js';
import { ribbon } from '../ribbons.js';
import { flow, stain } from '../watercolor.js';
import { axis, blade, stations } from './botanical.js';

const stems=[
  stations([134,459,140,365,141,294,171,180]),
  stations([150,472,156,366,195,260,237,136]),
  spline([[174,456],[187,312],[173,243],[138,209],[84,253],[61,306],[56,355]],18),
  stations([141,480,191,253,291,29,451,201],18),
  stations([158,465,225,298,392,190,476,262],16),
  stations([151,472,201,230,340,-15,448,105],18),
  stations([110,469,90,357,108,300,142,249],12),
  stations([168,477,189,356,290,301,399,452],16),
  stations([122,463,126,356,247,253,357,244],14),
  stations([146,485,173,325,328,211,435,365],16)
];
const clusters=[
  {stem:0,root:stems[0].at(-1),tip:[224,51]},
  {stem:1,root:stems[1].at(-1),tip:[294,18]}
];

function stalk(b,i){
  const line=stems[i],cane=ribbon(line,t=>2.85-.84*t);
  const paint=flow(...line[0],...line.at(-1),['buff',0],['warm',.72,.34],['bark',.87]);
  b.group('Pull up a supple rush',.4,()=>{
    b.wash(cane.shape(),paint,.79,.42);
    b.wash(cane.shape(-.89,-.25),paint,.64,.63);
    for(let j=1;j<line.length;j++){
      const [x,y]=line[j];
      b.lobe(x-1,y,1.8,3+5*b.r(),.23,j%3?'olive':'gold',.25,.46);
    }
  },'stagger',t=>line[Math.round(t*(line.length-1))]);
}

function spike(b,i){
  const {root,tip}=clusters[i],p=axis(root,tip),w=i?11:10.4;
  const a=Math.atan2(tip[1]-root[1],tip[0]-root[0]);
  const shape='M'+root+' C'+[...p(-.031,-w*.67),...p(.089,-w*.97),...p(.15,-w)]+
    ' Q'+[...p(.4,-w*1.17),...p(.627,-w*.85)]+' C'+[...p(.763,-w*.63),...p(.726,w*.71),...p(.63,w*.85)]+
    ' Q'+[...p(.55,w),...p(.2,w)]+' C'+[...p(.07,w*.97),...p(.009,w*.75),...root]+'Z';
  b.group('Lift the last dry spear',.26,()=>{
    b.wash('M'+p(.59,-1)+' Q'+[...p(.81,-3),...tip]+' Q'+[...p(.78,3),...p(.62,3)]+'Z',
      flow(...p(.6),...tip,'sepia','clay'),.88,.72);
    b.stroke([...p(.59),...p(.8,.4),...p(.94),...tip],2.61,'bark',.85);
  });
  b.group('Fill the velvet cattail',.38,()=>{
    b.wash(shape,flow(...p(0),...p(.78),i?'bark':'umber','clay','buff'),i?.84:.72,.62);
    b.clip(shape,()=>{
      b.stroke([...p(.02),...p(.17,7.3),...p(.53,6.2),...p(.71,3)],9,'sepia',.45,.63);
      b.stroke([...p(.07),...p(.19,-6.4),...p(.61,-4.6),...p(.75)],7,'wheat',.43,.7);
      for(const [t,h] of [[.05,0],[.26,-1],[.41,3],[.68,4]]){
        stain(b,...p(t,h),w*1.44,w*.8,a,['sepia','gold','chestnut'],.48);
      }
    });
  });
  b.group('Stipple the seed coats',.31,()=>{
    for(let j=0;j<98;j++){
      const t=.034+.64*b.r(),h=w*(2*b.r()-1)*(.82+.13*Math.sin(9*t));
      const pigment=j%6===1?'wheat':j%3?'sepia':'clay';
      b.lobe(...p(t,h),.67+1.9*b.r(),.49+.91*b.r(),a+b.r()-.53,pigment,.09+b.r()*.26,.45);
    }
    b.lobe(...p(.035),6.4,3.4,a,'coal',.52,.42);
    b.stroke([...p(-.05,2),...p(.05,4),...p(.07,-3),...p(.16,0)],2.55,'bark',.8,.53);
    b.lobe(...p(.68,-1),5,2.2,a,'bark',.56,.43);
  });
}

LivingInk.registerSubject({
  id:'reeds',name:'Waterside Reeds',kind:'flora',archetype:'cantileverSway',group:'Sway Stems',
  summary:'Two velvet cattails rise through a wind-combed fan of olive and straw blades',
  spec:{center:[249,258],stems,clusters,flexibility:.34,anchors:{
    perch:[56,355,'stem2'],perch0:[224,51,'cluster0'],perch1:[294,18,'cluster1']
  }},
  labels:{stem0:'West rush',stem1:'Tall rush',stem2:'Bent leaf',stem3:'Distant bow',
    stem4:'A blade in the sun',stem5:'High arc',stem6:'Dry grass',stem7:'Low blade',
    stem8:'Crossing leaves',stem9:'Deep olive fold',cluster0:'Chestnut velvet',cluster1:'The taller cattail'},
  layers:{
    stem2:b=>blade(b,stems[2],9,'lichen',.64,'warm',.56),
    stem6(b){
      blade(b,stems[6],11,'sage',.48,'olive');
      blade(b,stations([126,475,111,354,152,248,227,146]),12,'straw',.45,'warm');
      blade(b,stations([143,465,127,392,137,307,122,250]),7.5,'buff',.48,'buff');
    },
    stem3:b=>blade(b,stems[3],16,'lichen',.58,'warm'),
    stem1:b=>stalk(b,1),
    stem4(b){
      blade(b,stations([149,472,184,314,283,199,392,214]),10,'buff',.51,'buff');
      blade(b,stems[4],12,'lichen',.49,'olive',.51);
    },
    stem7(b){
      blade(b,stations([209,473,225,408,271,333,332,321]),8,'buff',.43,'buff');
      blade(b,stems[7],9.5,'lichen',.54,'warm',.44);
    },
    stem0:b=>stalk(b,0),
    stem5:b=>blade(b,stems[5],16.4,'moss',.59,'cedar',.45),
    stem8:b=>blade(b,stems[8],13.6,'olive',.56,'cedar',.81),
    stem9(b){
      blade(b,stems[9],17,'cedar',.53,'warm',.43);
      b.group('Fray the dry ends at the waterline',.3,()=>{
        for(let i=0;i<24;i++){
          const x=124+43*b.r(),y=382+b.r()*55;
          b.stroke([x+17,y,x+9,y+15,x-3,454,x-3,463+25*b.r()],1.8*b.r()+.5,
            i%3?'warm':'straw',.15+.19*b.r(),.94);
        }
      });
    },
    cluster0:b=>spike(b,0),cluster1:b=>spike(b,1)
  }
});
