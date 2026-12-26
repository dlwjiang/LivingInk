import { LivingInk } from '../../core/registry.js';
import { bloom, strokes } from '../marks.js';
import { locks, gaze } from '../pelt.js';

function ear(b,i){
  const blade=i?'M191 156 Q216 73 330 71 C311 127 265 173 191 156Z':
    'M110 151 C57 132 43 73 57 34 Q127 66 142 133Z';
  b.wash(blade,'bark',.98);
  b.clip(blade,()=>{
    b.wash(i?'M203 149 Q231 89 315 81 Q280 155 203 149Z':'M118 149 Q61 107 64 51 Q109 84 131 133Z','buff',.92);
    b.stroke(i?[205,144,225,100,291,82,322,79]:[121,135,112,99,67,83,60,46],20,'rust',.73);
    locks(b,'The pale inner fringe',i?[[216,146,276,123,34,-8,'snow',21,4],[270,133,316,78,27,-5,'mist']]:
      [[116,132,84,90,42,-7,'snow',19],[79,104,60,50,21,-8,'stone']]);
  });
  b.stroke(i?[192,156,244,187,319,109,330,71]:[52,34,55,77,54,117,105,148],4,'ink',.9);
}
function body(b){
  const saddle='M129 194 Q202 155 216 185 C225 255 254 264 330 245 C407 225 458 288 451 354 L465 347 Q456 378 432 384 C405 441 269 402 199 419 Q105 423 121 337 Q147 242 129 194Z';
  b.wash(saddle,'gold',.99,1.1);
  b.clip(saddle,()=>{
    b.wash('M125 184 Q192 179 171 260 Q138 373 250 399 Q339 419 435 373 L444 444 75 465Z','buff',.98);
    bloom(b,241,285,59,66,-.31,'rust',1);
    bloom(b,365,320,93,63,.44,'rust',.91);
    b.stroke([213,222,284,329,335,185,436,280],24,'bark',.86,.87);
    b.wash('M405 230 Q437 301 414 356 Q453 368 470 336 L480 249Z','snow',.96);
    locks(b,'The grain of the coat',[
      [149,221,143,301,34,-10,'snow',17,6],[211,229,226,314,52,8,'buff',22],
      [236,284,296,303,33,6,'bark'],[322,281,393,295,38,-11,'gold',18],
      [314,364,402,386,52,19,'buff',15,6],[148,305,170,392,35,14,'mist']
    ]);
    b.group('Paired rows of cream spots',.68,()=>{
      for(let row=0;row<4;row++)for(let j=0;j<9-row;j++){
        const x=230+22*j+row*8+b.r()*9;
        const y=272+row*23+11*Math.sin((x-210)*.031)+b.r()*10;
        const r=3+4*b.r();
        b.lobe(x,y,r*1.18,r*.72,.46,'buff',.92);
        b.stroke([x-r,y-1,x-2,y-r/2,x+1,y+r/2,x+r*1.6,y+3],r*1.42,'snow',.95,.69);
      }
    });
    b.wash('M411 379 Q370 286 281 362 Q276 401 307 411 L453 427Z','gold',.82);
    b.stroke([278,371,318,337,399,323,415,387],6,'bark',.81);
  });
  b.wash('M143 341 Q130 398 166 402 L260 426 Q278 430 274 443 L135 438 Q100 438 119 385Z','buff',1);
  b.wash('M226 321 Q199 394 245 407 L343 410 Q378 436 324 441 L206 436 Q174 421 204 359Z','gold',.98);
  b.wash('M259 423 L293 426 284 445 250 444Z M326 422 Q365 411 365 431 L331 442Z','coal',.96);
  strokes(b,[
    [5,'bark',.93,119,391,108,349,160,253,131,213],
    [6,'warm',.92,221,190,234,321,378,176,435,281],
    [8,'coal',.72,448,300,476,429,394,410,347,413],
    [6,'bark',.93,224,317,181,411,247,408,322,409],
    [6,'mist',.98,209,370,177,431,262,417,336,431],
    [4,'ink',.8,118,409,93,451,220,430,279,445]
  ]);
}
function head(b){
  const skull='M90 166 Q91 101 158 102 Q222 105 229 162 Q235 189 209 211 Q178 229 161 260 Q140 289 94 272 L76 253 Q72 237 91 201Z';
  b.wash(skull,'gold',1);
  b.clip(skull,()=>{
    bloom(b,162,128,47,49,-.28,'bark',.83);
    b.wash('M86 159 Q134 186 100 218 L78 239Z M135 213 Q172 203 189 156 Q212 171 230 168 L186 283 65 293 77 241Z','buff',1);
    bloom(b,134,253,47,24,-.34,'snow',1);
    b.stroke([126,211,144,183,148,152,197,158],14,'snow',.88);
    b.stroke([108,244,111,197,128,171,139,128],9,'rust',.72);
    locks(b,'Sable brows',[[128,159,164,111,28,-5,'buff'],[185,206,219,169,26,5,'snow']]);
  });
  strokes(b,[[4,'coal',.91,88,225,99,153,63,98,181,102],[5,'bark',.87,227,140,243,208,179,214,165,256],
    [3,'warm',.95,82,258,96,282,129,294,166,254],[4,'ink',.89,98,257,112,270,130,258,148,245]]);
  b.wash('M76 233 Q90 222 120 233 Q120 250 98 257 Q73 247 76 233Z','ink',.99);
  b.dot(93,233,11,3,'slate',.92);
  b.dot(88,232,5,1.5,'ice',1);
  for(let j=0;j<9;j++)b.dot(121+24*b.r(),230+19*b.r(),1,1,'warm',.85);
}
LivingInk.registerSubject({
  id:'fawn',name:'Sika Fawn',kind:'fauna',archetype:'seatedCompanion',group:'Woodland',
  summary:'A dappled summer coat, folded forelegs and large listening ears',seed:741,
  spec:{center:[253,246],head:[156,181],feet:[224,435],ears:[[115,133],[212,143]],earTips:[[57,34],[330,71]],
    eye:[167,179],eyes:[[97,174,.36],[167,179,-.35]],anchors:{eye:[167,179,'head']}},
  labels:{body:'Cinnamon saddle and folded legs',ear0:'Far velvet ear',ear1:'Listening ear',head:'Ivory muzzle',eye0:'Far eye',eye1:'Near eye'},
  layers:{body,ear0:b=>ear(b,0),ear1:b=>ear(b,1),head,eye0:b=>gaze(b,97,174,8,.36),eye1:b=>gaze(b,167,179,14,-.35)}
});
