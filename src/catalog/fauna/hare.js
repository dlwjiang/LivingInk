import { LivingInk } from '../../core/registry.js';
import { bloom, strokes } from '../marks.js';
import { locks, gaze, whiskers } from '../pelt.js';

function ear(b,near){
  const blade=near?'M184 206 C207 126 294 32 332 31 C349 88 259 172 213 215Z'
    :'M147 206 C130 156 108 45 148 24 C181 37 202 141 177 196Z';
  b.wash(blade,'mist',.96,1.2);
  b.clip(blade,()=>{
    const tip=near?[322,54]:[147,40];
    bloom(b,...tip,42,35,0,'ink',1);
    b.wash(near?'M196 197 Q255 81 316 57 Q300 136 208 199Z':
      'M158 191 Q123 84 150 49 Q183 105 169 185Z','petal',.91);
    const vein=near?[204,204,245,119,302,115,317,56]:[162,195,170,124,129,111,150,47];
    b.stroke(vein,15,'bark',.5,.89);
    b.stroke(vein,1.8,'blossom',.8);
    locks(b,'A fringe of winter white',near?[
      [225,179,271,111,38,-9,'snow',16],[274,122,319,57,28,7,'buff']
    ]:[[164,170,148,106,33,-6,'snow',16],[152,109,146,44,31,-7,'buff']]);
  });
  b.stroke(near?[189,201,241,82,300,43,331,31]:[151,204,119,119,120,47,148,24],4,'coal',.86,.93);
}
function body(b){
  const rump='M126 306 C131 241 206 230 265 232 C345 203 422 261 425 345 Q427 409 373 424 L294 423 310 413 Q234 424 198 405 Q176 442 97 432 Q69 417 139 404 Q117 367 126 306Z';
  b.wash('M391 355 Q423 306 457 333 Q481 359 456 380 Q432 391 397 376Z','mist',.92);
  bloom(b,438,349,28,21,-.35,'snow',1);
  locks(b,'Cotton tail',[[409,346,454,338,28,-11,'snow',15,6],[422,369,466,351,18,13,'stone']]);
  b.wash(rump,'snow',1,.96);
  b.clip(rump,()=>{
    bloom(b,352,301,84,74,.4,'mist',.87);
    bloom(b,211,259,49,69,.7,'warm',.73);
    bloom(b,354,397,80,29,-.22,'stone',.92);
    b.wash('M235 386 Q254 262 347 287 Q397 304 408 367 Q349 320 309 364 L270 410Z','snow',.82);
    locks(b,'Broken grey saddle',[
      [211,251,275,236,39,-8,'stone',18,4],[285,240,367,255,41,-15,'warm',18,4,.57],
      [341,261,410,331,55,-21,'snow',23,6],[375,302,409,378,45,-14,'stone',15,4,.53],
      [252,314,307,276,26,-13,'warm'],[265,333,352,295,63,-23,'snow',24,5],
      [213,307,185,382,42,4,'mist',15,5],[147,314,142,370,24,6,'stone']
    ]);
  });
  b.wash('M367 366 Q357 408 279 420 Q224 433 247 445 Q264 451 359 435 Q402 423 414 382Z','snow',.96);
  b.wash('M164 326 Q182 362 167 414 C111 414 110 448 144 447 L204 441 Q223 409 214 333Z','snow',.96);
  strokes(b,[
    [6,'warm',.75,228,239,377,181,440,276,422,363],
    [6,'stone',.82,131,299,102,363,158,394,129,411],
    [3,'coal',.77,94,417,60,441,138,430,154,430],
    [5,'stone',.82,260,368,261,284,352,247,389,322],
    [8,'warm',.86,399,356,381,441,305,384,264,427],
    [4,'coal',.87,410,387,410,437,291,449,248,445],
    [5,'warm',.72,214,352,236,438,192,453,132,445],
    [3,'stone',.99,159,363,206,428,131,399,130,443]
  ]);
  for(const x of [142,155,258,270]) b.stroke([x,447,x-3,442,x-1,437,x+9,433],2.4,'warm',.8);
}
function head(b){
  const cheek='M74 261 C93 220 122 173 176 170 Q244 165 244 242 L251 258 240 254 Q244 298 189 323 L193 315 Q147 342 100 314 Q79 319 64 291Z';
  b.wash(cheek,'snow',.99,.8);
  b.clip(cheek,()=>{
    bloom(b,154,185,59,48,-.43,'stone',.8);
    bloom(b,203,244,43,42,.33,'mist',.8);
    bloom(b,165,316,62,19,-.2,'stone',.71);
    b.lobe(145,230,36,21,-.56,'buff',.62);
    b.stroke([108,236,135,215,150,199,180,207],12,'snow',.96);
    locks(b,'Moult at the cheek',[
      [152,256,222,235,43,-6,'snow',19,6],[111,293,177,306,27,10,'mist'],
      [164,196,213,187,40,-14,'warm'],[189,283,235,258,24,8,'stone']
    ]);
  });
  strokes(b,[[5,'coal',.86,66,285,96,228,112,185,164,171],[3,'warm',.9,84,304,119,334,166,328,204,308],
    [2,'ink',.91,74,289,76,308,98,305,104,292],[4,'stone',.82,247,243,240,298,217,305,198,314]]);
  b.wash('M64 278 Q77 273 88 281 L72 292 Q62 290 64 278Z','blossom',.93);
  b.dot(70,281,5,2,'petal');
  whiskers(b,105,275,-1,81,6);
}

LivingInk.registerSubject({
  id:'hare',name:'Mountain Hare',kind:'fauna',archetype:'seatedCompanion',group:'Woodland',
  summary:'A winter coat with grey guard hairs, black ear tips and a springing crouch',
  seed:331,spec:{center:[249,248],head:[170,244],feet:[186,444],eye:[145,231],eyes:[[145,231,-.27]],hop:true,
    ears:[[161,180],[199,192]],earTips:[[148,24],[332,31]],anchors:{eye:[145,231,'head']}},
  labels:{body:'Folded haunch and snowy feet',ear0:'Upright ear',ear1:'Listening ear',head:'White cheek and muzzle',eye0:'Chestnut eye'},
  layers:{body,ear0:b=>ear(b,false),ear1:b=>ear(b,true),head,eye0:b=>gaze(b,145,231,13,-.27)}
});
