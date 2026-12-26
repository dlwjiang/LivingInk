import { LivingInk } from '../../core/registry.js';
import { flow, pool, lines, stains, tufts } from '../watercolor.js';
import { gaze, whiskers, paw } from '../pelt.js';

function tail(b){
  const plume='M268 407 Q350 385 334 303 C316 210 350 203 409 169 Q398 187 413 245 Q461 378 360 422 L374 417 Q318 449 295 437Z';
  b.wash(plume,flow(403,188,359,426,'pearl','wheat','cinnamon','clay','flax'),.9);
  b.clip(plume,()=>{
    stains(b,[[363,349,36,61,.54,['clay','chestnut','gold'],.63,19],[328,384,28,62,.62,['bark','sepia','coal'],.83],
      [397,315,23,38,-.23,['wheat','clay','buff'],.68]]);
    b.wash('M320 240 Q330 257 352 289 L350 249 L379 302 L384 258 L400 308 L408 265 L431 296 L430 151 L318 186Z',
      flow(361,200,383,307,'rice','paper',['flax',.13]),.96);
    lines(b,[[11,'stone',.52,329,345,356,292,299,236,412,171],[7,'flax',.84,378,264,384,218,367,226,411,169],
      [13,'mist',.46,399,192,387,217,423,256,409,316],[16,'bark',.48,285,418,331,403,372,374,392,308]]);
    tufts(b,'Break the snow tip into the russet',[[349,236,389,206,11,-38,6,['flax','mist','rice'],19,.61,.13],
      [342,287,395,299,-4,-57,9,['rice','mist','flax','paper'],23,.69,-.08],
      [355,327,416,317,-3,-43,9,['clay','wheat','buff'],16,.63,.16],
      [329,386,393,361,9,-48,9,['bark','umber','clay'],21,.56,.13],
      [321,401,380,400,31,-37,6,['flax','gold','clay'],20,.72,.16]]);
  });
  lines(b,[[2.4,'ash',.64,340,327,321,239,328,209,412,166],[2.7,'ash',.61,411,168,384,208,439,235,422,325],
    [3.8,'chestnut',.68,416,316,404,407,363,416,331,431]]);
  tufts(b,'Flick out the tail',[[329,259,341,221,22,-28,2,['mist','flax','ash'],14,.77],
    [414,251,421,318,3,-34,4,['mist','flax','buff'],19,.77],
    [399,366,351,423,30,-18,6,['flax','buff','cinnamon'],21,.75,.18]]);
}

function body(b){
  b.wash('M168 282 Q172 353 152 445 Q150 457 131 446 Q151 404 130 284Z',
    flow(137,314,131,436,'ash','warm','coal','ink'),.91);
  tufts(b,'Far black stocking',[[143,350,155,358,-1,39,4,['coal','ink','warm'],15,.79],
    [134,310,152,324,6,32,4,['mist','clay','ash'],14,.71]]);
  paw(b,121,455,35,22,true);
  b.wash('M201 307 Q182 419 221 439 Q230 454 290 447 L284 341Z',flow(211,355,275,406,'warm','mist','ash'),.89);
  const mantle='M159 147 C197 215 306 171 323 386 Q326 435 308 439 Q267 444 222 374 Q211 360 181 334 Q135 262 159 147Z';
  b.wash(mantle,flow(199,189,277,389,'umber','cinnamon','clay','flax'),.84);
  b.clip(mantle,()=>{
    stains(b,[[212,220,43,31,.62,['chestnut','clay','buff'],.52],[283,262,24,65,-.57,['wheat','gold','clay'],.52],
      [220,301,19,40,-.28,['bark','clay','gold'],.63],[272,298,25,25,.42,['chestnut','sepia'],.64]]);
    tufts(b,'Brush the mantle',[[208,201,268,224,34,37,8,['cinnamon','buff','chestnut'],24,.69],
      [224,254,270,260,21,39,7,['clay','flax','cinnamon','umber'],24,.54],[212,298,260,300,8,26,7,['umber','bark'],16,.43]]);
  });
  b.stroke([197,193,269,207,300,242,317,343],3.5,'chestnut',.72,.6);
  b.wash('M231 345 Q265 277 308 335 Q331 353 324 410 L334 435 Q315 447 287 439 L231 453 L219 431 L263 429 Q217 397 231 345Z',
    flow(299,331,233,417,'clay','wheat','mist','warm'),.98);
  stains(b,[[262,357,19,30,.37,['rice','flax','wheat'],.58],
    [300,379,24,41,-.21,['clay','gold','chestnut'],.67],[271,413,17,28,-.65,['coal','bark','warm'],.71]]);
  tufts(b,'Turn at the hock',[[251,352,248,392,9,32,6,['mist','rice','wheat'],14,.8],
    [284,376,319,387,13,46,6,['flax','clay','umber'],20,.72],[262,394,277,415,15,27,6,['coal','warm'],14,.78],
    [290,421,318,407,11,23,4,['ash','cinnamon','mist'],16,.78]]);
  lines(b,[[3.3,'bark',.44,222,369,227,310,266,292,291,325],[4.8,'warm',.64,235,348,206,417,265,408,270,434],
    [12,'coal',.83,221,449,239,430,267,449,292,434]]);
  paw(b,206,454,42,22,true);

  const ruff='M113 128 Q96 149 106 155 C69 219 129 296 161 319 Q193 343 167 428 L157 446 Q161 460 190 452 Q199 370 228 316 Q220 292 195 236 L211 159Z';
  b.wash(ruff,flow(147,150,181,438,'mist','rice','pearl','stone','warm','coal','ink'),.98);
  b.clip(ruff,()=>{
    stains(b,[[165,200,42,23,-.6,['ash','mist','pearl'],.55],[123,262,14,32,-.51,['clay','flax'],.51],
      [206,297,20,43,-.53,['clay','buff','gold'],.63],[183,372,17,32,.19,['coal','ink'],.74]]);
    tufts(b,'Pull the chest fur into long locks',[[117,166,197,180,-23,44,6,['pearl','rice','ash','mist'],27,.53,.18],
      [119,205,168,197,-16,49,6,['mist','rice','ash'],24,.7,.15],
      [140,234,195,226,0,47,8,['rice','pearl','mist'],21,.88,.14],[124,259,184,265,14,54,7,['mist','ash','pearl','warm'],21,.7,.07],
      [146,281,194,300,7,32,5,['ash','warm','mist'],18,.61],[176,336,211,343,-6,55,7,['ink','warm','coal'],16,.83],
      [173,388,192,384,-7,49,5,['warm','ink'],14,.85]]);
  });
  tufts(b,'Feather the ruff',[[133,136,112,216,-18,27,5,['clay','gold','buff','rice'],28,.86],
    [110,186,109,238,-7,32,4,['clay','mist','rice'],18,.75],[110,238,144,290,4,33,5,['ash','flax','pearl'],19,.86],
    [190,173,192,253,11,33,6,['rice','pearl','flax'],22,.82],
    [221,347,214,406,4,30,5,['pearl','ash','mist'],14,.75],
    [197,259,211,298,11,29,4,['cinnamon','buff','clay'],15,.81]]);
  lines(b,[[2.6,'warm',.35,113,240,121,294,179,302,181,367],
    [2.6,'ink',.65,216,328,198,372,199,420,185,450]]);
  paw(b,155,463,36,23,true);
  tufts(b,'Lift the coat at the joints',[[179,298,197,294,-5,32,4,['flax','mist','ash'],17,.71],
    [238,324,269,311,11,14,5,['cinnamon','wheat','flax'],14,.76],
    [137,421,148,420,-9,18,4,['coal','warm','ash'],10,.81],
    [172,433,187,423,-4,14,4,['coal','warm','ash'],11,.74]]);
}

function ear(b,near){
  const shell=near?'M137 114 Q112 92 150 44 Q160 30 185 102Z':'M173 103 Q195 71 243 53 Q231 94 215 121Z';
  b.wash(shell,near?flow(137,69,172,96,'ink','warm','clay'):flow(212,68,232,94,'ink','ash','buff'),.99);
  b.wash(near?'M138 108 Q118 83 153 48 Q170 62 177 98Z':'M197 96 Q211 79 239 59 Q228 92 211 113Z',
    flow(131,92,148,65,'pearl','rice'),.92);
  if(near){
    b.wash('M152 103 Q137 80 151 63 Q157 80 171 96Z',flow(149,64,157,100,'ash','coal','bark'),.94);
    lines(b,[[3,'ink',.77,130,88,118,69,163,5,176,83],[3,'ink',.93,131,92,123,78,146,47,152,43]]);
    tufts(b,'Velvet ear',[[164,66,176,98,-15,-14,4,['pearl','mist','rice'],16,.95],
      [145,75,152,101,-5,-13,2,['coal','ink','warm'],12,.81]]);
  }else{
    b.stroke([183,87,198,77,218,62,243,53],4,'ink',.94);
    tufts(b,'Far ear',[[201,90,214,109,13,-27,3.3,['wheat','ash','mist'],19,.85]]);
  }
}

function head(b){
  const face='M101 167 Q111 103 165 84 Q209 66 216 143 Q215 150 227 171 Q222 188 199 184 Q153 147 101 191Z';
  b.wash(face,flow(171,85,174,183,'cinnamon','clay','flax','pearl'),.99);
  b.clip(face,()=>{
    stains(b,[[178,114,39,31,.22,['umber','clay','gold'],.72],
      [167,141,20,12,-.23,['sepia','bark','umber'],.8],[210,139,17,17,-.48,['bark','clay'],.71]]);
    b.wash('M178 84 Q199 94 207 128 L222 166 L200 164 Q197 130 178 84Z',
      flow(193,90,211,164,'cinnamon','flax','clay'),.86);
    b.wash('M98 170 Q142 123 183 153 L217 171 L221 194 L96 202Z',
      flow(164,147,172,185,'rice','pearl'),.98);
    tufts(b,'Brow and cheek',[[134,120,186,111,-22,-17,6,['clay','cinnamon','buff'],21,.88],
      [149,137,139,156,-26,7,5,['cinnamon','flax','wheat'],11,.78],
      [157,155,121,173,-15,17,5,['rice','pearl','ash'],16,.79,.13],
      [195,112,205,137,8,11,3,['clay','flax','umber'],14,.74]]);
    lines(b,[[5,'bark',.81,148,145,171,122,182,126,193,147],
      [5,'sepia',.88,180,130,195,131,185,145,207,161],[3,'coal',.92,186,135,191,145,189,144,196,152],
      [4,'sepia',.86,207,149,211,143,206,130,222,131],[5,'flax',.76,164,119,179,121,182,125,185,129]]);
  });
  tufts(b,'Rake the mask',[[137,105,190,96,-4,-15,6,['buff','umber','cinnamon'],23,.92],
    [118,125,136,97,-6,-12,5,['flax','cinnamon','clay'],17,.79],
    [123,104,130,148,-17,16,6,['clay','umber','flax'],17,.84],
    [176,151,127,158,-33,22,6,['rice','pearl','mist'],21,.95,.16]]);
  lines(b,[[2,'warm',.57,155,176,178,165,206,199,221,181],
    [1.8,'coal',.82,167,163,183,164,205,188,222,176],
    [2,'bark',.96,218,134,214,147,219,154,224,166]]);
  const black=b.opts.dark?'paper':'ink';
  b.wash('M212 167 Q222 161 228 168 Q232 174 220 180 Q212 176 212 167Z',pool(219,165,12,'stone',black,black),1);
  b.dot(221,171,4,2,black,.92,.38);
  b.dot(217,168,2,.9,b.opts.dark?'ink':'snow',.84);
  whiskers(b,208,165,-1,59,5);
}

LivingInk.registerSubject({
  id:'fox',name:'Red Fox',kind:'fauna',archetype:'seatedCompanion',group:'Sentinels',
  summary:'Alert seated fox with tall ears and a white-tipped brush tail',
  spec:{center:[252,251],head:[149,152],eye:[177,135],feet:[172,461],eyes:[[214,139,-.57],[177,135,.27]],
    anchors:{eye:[177,135,'head']},earTips:[[243,53],[154,43]],ears:[[210,93],[158,97]],
    tailSweep:.34,tail:[[295,414],[340,395],[369,360],[382,318],[377,270],[371,232],[382,196],[406,171]]},
  labels:{eye0:'Far amber eye',eye1:'Near amber eye',tail:'Russet brush and snow tip',body:'White ruff and dark stockings',ear0:'Far black tip',
    ear1:'Near black tip',head:'Pointed mask and amber eyes'},
  layers:{tail,body,ear0:b=>ear(b,false),ear1:b=>ear(b,true),head,
    eye0:b=>gaze(b,214,139,4,-.57,'bark',1.18,true),eye1:b=>gaze(b,177,135,7,.27,'gold',.71,true)}
});
