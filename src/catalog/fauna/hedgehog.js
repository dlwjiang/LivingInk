import { LivingInk } from '../../core/registry.js';
import { flow, pool, lines, stains, tufts } from '../watercolor.js';
import { gaze, whiskers } from '../pelt.js';

function foot(b,x,y,near){
  const t=(u,v)=>[x+u,y+v];
  b.wash('M'+t(1,-13)+' Q'+[...t(18,-18),...t(23,-35)]+' L'+t(47,-24)+' Q'+
    [...t(42,3),...t(-1,-2)]+'Z',near?flow(...t(13,-21),...t(26,3),'warm','flax','ash'):'warm',.9);
  b.group('Tiny hooked claws',.26,()=>{
    for(let i=0;i<4;i++){
      const a=i*7+(i===0?4:0),h=i===0?-8:i===1?-3:0;
      b.stroke([...t(a+19,h-14),...t(a+14,h-7),...t(a+3,h-4),...t(a,h)],
        8,near?'stone':'bark',.88);
      b.stroke([...t(a+7,h-7),...t(a,h-6),...t(a-3,h-4),...t(a-4,h+2)],1.95,'coal',.98);
      b.dot(...t(a+6,h-7),5,1.1,'wheat',.82,-.58);
    }
  });
}

// The quills stand almost upright over the brow, then turn with the dome.
// Each guide carries the root position and the direction of growth.
const rows=[
  [[118,242,5,-36],[127,218,12,-32],[184,174,22,-30],[251,148,34,-27],[302,139,35,-15],[357,155,34,-4],[395,190,25,9],[413,215,26,17]],
  [[121,259,10,-38],[143,211,25,-36],[211,174,37,-29],[260,165,34,-24],[315,155,43,-10],[373,174,36,8],[414,207,29,20]],
  [[116,265,6,-37],[162,223,17,-30],[206,197,38,-27],[290,170,41,-15],[342,173,41,-4],[398,199,31,12],[421,231,30,25]],
  [[138,255,12,-29],[186,223,31,-23],[233,206,42,-17],[302,193,42,-14],[365,196,35,7],[409,223,30,19],[420,250,26,29]],
  [[166,246,16,-27],[194,238,40,-21],[267,216,40,-8],[321,210,41,-1],[385,222,36,16],[415,246,29,29],[418,272,21,29]],
  [[181,253,42,-12],[246,233,39,-5],[305,226,37,7],[359,235,41,11],[405,263,32,24],[421,291,19,29]],
  [[183,258,35,-7],[238,245,41,3],[295,244,42,11],[371,260,36,22],[411,289,22,27],[410,306,23,27]],
  [[194,263,36,2],[239,257,38,7],[285,260,36,12],[336,272,37,19],[393,302,28,23],[406,320,14,21]],
  [[249,261,27,13],[293,277,34,19],[343,295,29,19],[394,324,24,20]],
  [[287,285,34,19],[327,303,31,19],[355,321,33,18],[392,338,21,15]]
];

function mantle(b){
  for(const row of rows){
    b.group('Layer short banded quills',.52,()=>{
      for(let j=row.length-1;j>0;j--){
        const [x,y,dx,dy]=row[j],[u,v,du,dv]=row[j-1];
        const n=Math.ceil(Math.hypot(u-x,v-y)/9.7);
        for(let i=0;i<n;i++){
          const t=(i+b.r())/n,f=.54+.64*b.r();
          const a=x+t*(u-x)+b.r()*11-5,c=y+t*(v-y)+b.r()*11-5;
          const p=(dx+t*(du-dx))*f+10*b.r()-5,q=(dy+t*(dv-dy))*f+10*b.r()-5;
          const h=b.r()*.17-.12;
          const pt=(s,k=0)=>[a+s*p-q*k,c+s*q+p*k];
          const w=5.9+5.1*b.r(),tone=['bark','coal','warm','bark','stone'][Math.floor(5*b.r())];
          const path=[...pt(-.12),...pt(.44,h),...pt(.72,h),...pt(1.06)];
          b.stroke(path,w,flow(...pt(.1),...pt(1),'mist','wheat',['rice',.96,.78],tone),.85,.23);
          const p0=.02+b.r()*.29;
          b.stroke([...pt(p0,.015),...pt(.43,h+.04),...pt(.79,h+.05),...pt(1.08)],w*.89,tone,.8+.2*b.r(),.21);
          if(b.r()<.71)b.stroke([...pt(-.04),...pt(.14,h),...pt(.28,h),...pt(.56,-.05)],w*.46,'rice',.91);
        }
      }
    });
  }
}

function body(b){
  foot(b,164,364,false);foot(b,304,372,false);
  const shape='M112 271 C125 188 241 108 320 134 C455 149 479 315 406 356 Q341 377 248 348 L134 323Z';
  b.wash(shape,flow(277,128,245,355,'flax','warm','buff','mist'),.79);
  b.clip(shape,()=>{
    stains(b,[[163,238,77,38,-.68,['ash','bark','coal'],.67],[274,200,81,49,-.27,['warm','coal','mist'],.81],
      [375,270,81,61,.53,['ash','bark','warm'],.72]]);
  });
  mantle(b);
  b.wash('M126 267 C259 212 303 335 421 356 Q384 375 263 353 Q190 338 162 324Z',
    flow(227,246,211,353,'bark','wheat','flax','ash'),.91);
  tufts(b,'Underfur against the spines',[[178,273,243,275,38,16,7,['wheat','flax','mist','rice'],38,.89,-.15],
    [252,288,357,335,42,16,7,['mist','flax','buff','wheat'],34,.79],
    [234,301,306,322,25,28,7,['flax','wheat','rice'],25,.84],
    [209,328,349,353,21,15,4,['warm','ash','bark','mist'],31,.83],
    [353,333,387,344,21,12,5,['stone','flax','mist'],15,.86]]);
  foot(b,187,374,true);foot(b,319,374,true);
  tufts(b,'Lower fringe',[[213,334,243,337,8,14,3,['ash','flax','wheat'],14,.73],
    [336,336,372,350,15,12,3,['mist','flax','ash'],14,.72]]);
}

function head(b){
  tufts(b,'Short quills above the brow',[[86,271,119,243,-3,-23,5,['warm','bark','ash','mist'],25,.97],
    [96,269,142,234,10,-28,6,['coal','wheat','bark'],22,.95]]);
  const face='M60 340 C98 302 52 262 128 242 Q178 226 225 304 L190 330 Q158 326 116 337 Q85 350 63 347Z';
  b.wash(face,flow(127,245,118,348,'wheat','rice','flax','ash'),.97);
  b.clip(face,()=>{
    stains(b,[[138,295,19,14,-.73,['bark','flax','warm'],.76],[98,322,36,19,-.49,['bark','stone','flax'],.71],
      [165,318,34,9,.5,['mist','clay','flax'],.49]]);
    b.wash('M63 340 Q83 327 103 296 Q117 282 147 287 L152 316 Q106 313 73 351Z',
      pool(122,293,49,'warm','ash',['flax',.35]),.61);
    lines(b,[[4,'bark',.84,107,311,117,298,121,283,145,286],[3,'warm',.75,89,323,113,300,105,290,137,286],
      [4,'warm',.72,67,340,95,326,125,309,161,325],[9,'rice',.86,75,323,91,302,101,249,138,235]]);
  });
  tufts(b,'Soft cheek',[[82,286,115,253,7,-24,4,['mist','flax','rice'],21,.89],
    [107,267,150,272,15,-22,5,['wheat','mist','rice'],17,.92],
    [136,288,161,274,29,-7,5,['rice','wheat','flax'],25,.89],
    [124,303,188,273,33,17,6,['flax','wheat','rice'],21,.83,-.08],
    [150,320,206,307,19,21,5,['mist','wheat','flax'],21,.88]]);
  lines(b,[[1.7,'warm',.81,64,337,81,315,77,326,83,293],[2.1,'coal',.63,64,346,84,351,107,333,134,333]]);
  const nose=b.opts.dark?'paper':'ink';
  b.lobe(63,340,11,10,.48,pool(63,333,13,'ash','coal',nose),1,.1);
  b.dot(59,342,4,2,nose,.89,.97);
  b.dot(65,336,3,1.5,b.opts.dark?'ink':'snow',.9,.57);
  whiskers(b,95,326,1,50,5);
}

function ear(b){
  b.wash('M143 249 C148 206 189 206 190 244 Q188 268 165 275Z',
    flow(152,221,187,263,'mist','flax','stone'),.97);
  b.wash('M147 248 Q156 214 177 226 Q198 243 165 270Z',
    pool(159,254,33,'sepia','coal','bark'),.96);
  b.stroke([147,229,177,197,212,239,167,272],2.7,'warm',.89);
  tufts(b,'Tuft at the ear',[[141,248,166,269,6,-12,4,['wheat','rice','flax','buff'],25,.98]]);
}

LivingInk.registerSubject({
  id:'hedgehog',name:'Woodland Hedgehog',kind:'fauna',archetype:'seatedCompanion',group:'Woodland',
  summary:'Overlapping chestnut quills and a low, inquisitive snout',seed:461,
  spec:{center:[250,243],feet:[231,373],head:[163,280],eye:[122,294],eyes:[[122,294,-.19]],blinkRate:1.72,
    ears:[[167,256]],earTips:[[169,217]],anchors:{eye:[122,294,'head']}},
  labels:{body:'Banded spines and paws',head:'Tapered muzzle',ear0:'Shell ear',eye0:'Jet eye'},
  layers:{body,head,ear0:ear,eye0:b=>gaze(b,122,294,8.3,-.19,'coal',.98)}
});
