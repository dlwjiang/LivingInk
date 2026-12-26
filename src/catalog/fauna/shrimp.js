import { LivingInk } from '../../core/registry.js';
import { flow, pool, lines, stains } from '../watercolor.js';

const axis=[[135,213],[186,227],[232,244],[278,238],[312,240],[348,255],[381,282],[403,307],[424,345],[449,408]];
const feelers=[
  [[102,218,27,195,68,104,238,72]],
  [[106,219,10,194,148,98,300,114]]
];
const joints=[
  [[236,250],[247,280],[234,326],[252,365],[279,388]],
  [[224,253],[223,282],[190,312],[202,366],[224,394]],
  [[209,252],[208,282],[168,299],[174,334],[194,357]],
  [[196,252],[185,277],[155,284],[139,311],[135,344]],
  [[186,241],[179,271],[144,270],[119,316],[112,356]],
  [[164,230],[167,260],[139,254],[102,291],[85,331]]
];

// These fine whiskers have their own chains. Sample the same cubic
// as the brush so the roots survive the snap of the abdomen.
const antennae=feelers.map(([p])=>Array.from({length:15},(_,i)=>{
  const t=i/14,s=1-t;
  return [0,1].map(j=>s**3*p[j]+3*s*s*t*p[j+2]+3*s*t*t*p[j+4]+t**3*p[j+6]);
}));

function antenna(b,i){
  b.stroke(feelers[i][0],i?2.1:1.73,flow(64,205,224,75,'warm',['ash',.58]),.91,.12);
}

function leg(b,i){
  const path=joints[i];
  for(let j=1;j<path.length;j++){
    const [x,y]=path[j-1],[u,v]=path[j];
    const dx=u-x,dy=v-y,w=[0,7,6.3,4.6,2][j],s=i<3?1:-1;
    const k=j<3?0:.065*s;
    const p=[x,y,x+dx*.26+dy*k,y+dy*.26-dx*k,x+dx*.75+dy*k,y+dy*.75-dx*k,u,v];
    b.group(j===4?'Taper the foot':'Hinge at a clear joint',.19,()=>{
      const r=(j<3?2.1:1.3)/Math.hypot(dx,dy);
      if(j<4)b.wash('M'+[x+dy*r,y-dx*r]+' L'+[u+dy*r*.87,v-dx*r*.87,u-dy*r*.87,v+dx*r*.87,x-dy*r,y+dx*r]+'Z','ash',.44);
      b.stroke(p,w,'warm',.52,.2);
      b.stroke(p,w*.63,j%2?'pearl':'mist',.93,.23);
      if(j<4){
        b.dot(u,v,w*.39,w*.49,'warm',.65);
        b.dot(u+1,v,w*.27,w*.41,'flax',.95);
      }
    });
  }
  if(i===5){
    b.stroke([102,290,99,301,99,305,103,312],1.6,'stone',.83);
    b.stroke([103,291,90,309,98,317,95,320],1.4,'warm',.79);
  }
}

function fan(b){
  for(const [x,y,w,k] of [[469,392,10,-4],[450,400,10,4],[443,414,13,7],[421,422,12,8]]){
    const dx=x-418,dy=y-338,len=Math.hypot(dx,dy);
    const p=(t,h)=>[418+t*dx-dy*h/len,338+t*dy+dx*h/len];
    const leaf='M'+p(0,0)+' C'+[...p(.4,k-w),...p(.99,k-w),x,y]+' Q'+[...p(1.07,k+w),...p(0,0)]+'Z';
    b.group('Fan the translucent tail',.24,()=>{
      b.wash(leaf,flow(417,334,x,y,'warm','mist','pearl'),.79,.79);
      b.stroke([418,338,...p(.12,k),...p(.6,k),x,y],2.5,'warm',.81);
      b.stroke([418,338,...p(.26,k-w),...p(.89,k-w),x,y],1.3,'warm',.82);
      b.dot(...p(.79,k),1.8,3,'ash',.58);
    });
  }
}

// Six overlapping sections, each with just one loaded hinge. The clear
// lower edges let the short swimmerets show through.
const plates=[
  [[252,210],[283,209],[293,257],[251,273],[253,221],[283,238]],
  [[283,209],[332,216],[326,269],[286,257],[293,212],[338,237]],
  [[332,216],[371,235],[353,281],[314,266],[330,220],[360,250]],
  [[371,235],[394,268],[376,293],[350,280],[366,237],[385,271]],
  [[394,268],[412,291],[388,306],[369,292],[391,271],[400,286]],
  [[412,291],[431,338],[415,348],[387,306],[409,295],[427,326]]
];

function plate(b,i){
  const [a,c,d,e,hinge,inside]=plates[i];
  const mid=(q,r,n,m)=>[(q[0]+r[0])/2+n,(q[1]+r[1])/2+m];
  const top=mid(a,c,4,-6),join=mid(c,d,i<2?11:1,0),lower=mid(d,e,-7,11);
  const line='M'+a+' Q'+[...top,...c]+' Q'+[...join,...d]+' Q'+[...lower,...e]+' Q'+[...mid(e,a,0,-9),...a]+'Z';
  b.wash(line,flow(...top,...lower,'smoke','pearl','mist',['paper',.53]),.76,.78);
  b.clip(line,()=>{
    b.lobe(...inside,13,8,i*.15,'ash',.33,.36);
    b.lobe(...hinge,10,15,i*.21,'stone',.45,.53);
    b.group('Mineral specks',.18,()=>{
      for(let j=0;j<22;j++){
        const x=inside[0]-39+41*b.r(),y=inside[1]-26+54*b.r();
        b.lobe(x,y,1+2*b.r(),1+3*b.r(),b.r(),'warm',b.r()*.29,.33);
      }
    });
    const v=[top[0],top[1]+10];
    lines(b,[[7,'rice',.81,a[0],a[1]+9,...v,...v,c[0],c[1]+9],
      [4,'warm',.73,...c,...join,...join,...d],[3.2,'rice',.78,c[0]-4,c[1],...join,...join,d[0]-4,d[1]]]);
  });
  lines(b,[[2.1,'warm',.73,...a,...mid(a,top,1,-1),...mid(top,c,0,-1),...c],
    [1.4,'warm',.61,...c,...join,...join,...d]]);
  b.lobe(...c,4,2.8,.84,'coal',.69);
  b.stroke([...e,...lower,...lower,...d],1.4,'stone',.72);
}

function body(b){
  fan(b);
  for(const [x,y,k] of [[289,252,32],[321,263,26],[355,274,24],[375,292,27]]){
    const p=(u,v)=>[x+u*k,y+v*k];
    b.wash('M'+p(0,-.2)+' Q'+[...p(0,.21),...p(-.4,.26)]+' Q'+[...p(-.83,.41),...p(-1,.95)]
      +' Q'+[...p(-.52,.44),...p(.51,.34)]+'Z','stone',.61);
    b.stroke([x,y,...p(.08,.32),...p(-.78,.19),...p(-1,.95)],2.3,'warm',.75);
  }
  for(let i=5;i>=0;i--)plate(b,i);
  const head='M96 202 L157 201 Q208 193 254 212 L270 262 Q217 302 157 244 Q138 240 150 229 L86 218 L167 223Z';
  b.wash(head,flow(172,195,181,277,'stone','dove','flax','pearl'),.81,.68);
  b.clip(head,()=>{
    stains(b,[[214,235,37,16,.12,['gold','clay','warm'],.66,21],[206,231,29,10,.06,['coal','warm'],.79],
      [197,253,32,12,.41,['mist','ash','buff'],.59]]);
    b.wash('M140 228 Q190 218 244 222 L230 247 Q186 218 172 234Z',pool(200,229,34,'coal',['ash',.13]),.81);
    lines(b,[[5,'rice',.85,151,207,187,206,217,210,251,220],
      [4,'coal',.61,183,206,198,214,260,216,259,233],[6,'rice',.76,129,229,210,226,174,256,239,274],
      [5,'smoke',.64,159,234,183,230,202,267,218,275],[3,'warm',.76,248,211,247,219,272,245,265,263]]);
  });
  lines(b,[[2.8,'coal',.92,96,202,154,203,202,189,255,211],[1.8,'warm',.86,147,226,196,288,251,288,271,257],
    [2.4,'warm',.86,79,214,120,230,157,210,199,236],
    [2.1,'warm',.91,132,232,98,224,67,218,53,202],
    [1.4,'ash',.81,103,218,62,214,35,190,45,138],
    [1.4,'warm',.78,117,218,53,217,46,144,70,104],
    [1.6,'ash',.87,123,224,87,224,52,223,26,238],[1.6,'warm',.79,146,236,125,225,118,234,111,238]]);
  b.group('Short teeth along the rostrum',.22,()=>{
    for(let i=0;i<7;i++){
      const x=109+i*15;
      b.stroke([x,201,x-1,198,x-3,199,x-9,196],1.9,'warm',.93);
    }
  });
  const black=b.opts.dark?'paper':'ink';
  b.stroke([177,230,166,216,158,219,140,209],6,'warm',.74);
  b.dot(140,209,11.4,9.8,'warm',.92,.26);
  b.dot(140,209,9.2,8.6,'mist',1,.24);
  b.dot(140,209,8.3,7.9,black,1);
  b.dot(143,206,2.4,2,b.opts.dark?'ink':'rice',.97);
}

LivingInk.registerSubject({
  id:'shrimp',name:'Ink Shrimp',kind:'fauna',archetype:'segmentedFlick',group:'Swimmers',
  summary:'Translucent prawn with six glassy segments and long calligraphic feelers',
  spec:{center:[253,236],axis,legs:joints,antennae},
  labels:{leg0:'Rear walking leg',leg1:'Near walking leg',leg2:'Middle walking leg',leg3:'Front walking leg',
    leg4:'Short feeler leg',leg5:'Fine pincer',antenna0:'Upper whisker',antenna1:'Lower whisker',body:'Tail fan, glass plates and eye'},
  layers:{antenna0:b=>antenna(b,0),antenna1:b=>antenna(b,1),leg5:b=>leg(b,5),leg4:b=>leg(b,4),
    leg0:b=>leg(b,0),leg1:b=>leg(b,1),leg2:b=>leg(b,2),leg3:b=>leg(b,3),body}
});
