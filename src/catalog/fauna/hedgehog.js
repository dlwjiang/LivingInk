import { LivingInk } from '../../core/registry.js';
import { bloom, strokes } from '../marks.js';
import { locks, gaze, whiskers } from '../pelt.js';

function body(b){
  for(const x of [151,218,344,389]){
    const y=x===218||x===389?384:375;
    b.wash('M'+[x,y]+' q-17 1 -16 11 q28 12 42 0 l4 -32 -25 -9Z','bark',1);
    for(let i=0;i<3;i++)b.stroke([x+i*7,y+6,x+i*6,y+7,x-10+i*7,y+9,x-18+i*7,y+6],2,'stone',.99);
  }
  const dome='M118 271 C131 134 288 85 395 174 Q478 249 441 345 Q410 407 265 382 L144 357Z';
  b.wash(dome,'warm',1);
  b.clip(dome,()=>{
    bloom(b,297,221,142,103,0,'coal',.96);
    b.wash('M118 266 Q240 340 324 362 L445 323 414 406 131 389Z','buff',.78);
    locks(b,'Turn under the belly',[[201,310,268,369,52,12,'mist',24,6],[281,326,381,368,47,18,'bark',13,6]]);
  });
  // Fan successive rows away from the brow. A light base, brown bar
  // and unpainted point distinguish guard spines from the undercoat.
  for(let row=0;row<9;row++){
    b.group('Banded quills',.22,()=>{
      for(let j=0;j<25;j++){
        const a=-2.86+(j+b.r())*.132;
        const r=1-row*.073+b.r()*.1;
        const x=284+148*r*Math.cos(a),y=282+127*r*Math.sin(a);
        const tilt=.66*a+.2+b.r()*.32;
        const len=28+b.r()*35,dx=len*Math.cos(tilt),dy=len*Math.sin(tilt);
        function bar(start,end,width,col){
          const p=t=>[x+dx*t,y+dy*t-9*t*(1-t)];
          b.stroke([...p(start),...p(.67*start+.33*end),...p(.33*start+.67*end),...p(end)],width,col,.91,.75);
        }
        bar(-.32,.98,6+b.r()*5,b.r()>.48?'ink':'bark');
        bar(-.18,.31,3.4,'stone');
        bar(.56,1.08,3.1,b.r()>.32?'buff':'snow');
      }
    });
  }
}
function head(b){
  const c='M57 329 Q109 308 131 240 C163 193 237 235 244 292 Q250 356 170 375 Q91 376 57 329Z';
  b.wash(c,'buff',1);
  b.clip(c,()=>{
    bloom(b,133,298,55,35,-.73,'bark',.97);
    bloom(b,198,257,42,28,.6,'warm',.88);
    b.wash('M46 327 Q143 364 193 286 Q221 308 261 304 L233 395 57 382Z','mist',.92);
    locks(b,'Soft underfur',[[101,347,161,357,20,6,'snow'],[157,341,220,316,49,11,'snow',17,5],
      [128,266,185,238,34,-9,'bark'],[75,330,126,305,19,3,'coal',11,2]]);
  });
  strokes(b,[[5,'coal',.85,57,327,129,299,119,226,183,221],[4,'bark',.75,76,342,104,365,143,392,209,367],
    [3,'ink',.92,65,337,91,347,111,346,133,333]]);
  b.lobe(58,327,16,13,.3,'ink',1,.08);
  b.dot(53,322,6,2,'ice',.98,-.33);
  whiskers(b,99,321,-1,65,4);
}
function ear(b){
  b.wash('M180 279 C164 239 186 217 211 237 Q238 266 193 287Z','bark',.99);
  b.lobe(199,258,14,18,-.12,'petal',.82);
  b.stroke([183,277,179,239,209,229,212,253],7,'buff',.94);
  b.stroke([188,273,180,255,206,242,206,274],9,'warm',.83);
}
LivingInk.registerSubject({
  id:'hedgehog',name:'Woodland Hedgehog',kind:'fauna',archetype:'seatedCompanion',group:'Woodland',
  summary:'Overlapping chestnut quills and a low, inquisitive snout',seed:461,
  spec:{center:[250,255],feet:[216,395],head:[161,299],eye:[141,296],eyes:[[141,296,-.2]],blinkRate:1.72,
    ears:[[194,279]],earTips:[[199,233]],anchors:{eye:[141,296,'head']}},
  labels:{body:'Banded spines and paws',head:'Tapered muzzle',ear0:'Shell ear',eye0:'Jet eye'},
  layers:{body,head,ear0:ear,eye0:b=>gaze(b,141,296,11,-.2)}
});
