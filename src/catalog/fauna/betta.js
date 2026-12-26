import { LivingInk } from '../../core/registry.js';
import { spline } from '../../core/math.js';
import { flow, pool, lines, stains } from '../watercolor.js';
import { scales } from '../fish-marks.js';

const spine=spline([[37,230],[86,224],[146,219],[215,210],[280,211],[376,226],[454,258]],14);
const fins=[
  [[109,249],[[107,244],[164,273],[207,370],[141,316]]],
  [[110,234],[[104,222],[145,207],[178,247],[127,257]]],
  [[160,240],[[150,248],[226,223],[355,446],[289,431],[194,342]]],
  [[168,187],[[155,194],[230,89],[342,56],[418,69],[286,129],[227,184]]]
];

// Paint each fold on its own curve. A broad wet face, narrow shadow
// and a broken thread of reflected light share the same swept path.
const scarlet=['flint','rust','poppy','peach'],blue=['blue','shale','lake','silver'];
const blush=['coal','chestnut','clay','peach'],deep=['ink','blue','shale','ice'];
function folds(b,rows){
  for(const [w,colors,alpha,...p] of rows){
    const [x,y]=p,[u,v]=p.slice(-2);
    const dx=u-x,dy=v-y,len=Math.hypot(dx,dy);
    const offset=k=>p.map((val,i)=>val+(i>=2&&i<6?w*k*(i%2?dx:-dy)/len:0));
    b.group('Draw a fold through wet silk',.23,()=>{
      const shade=flow(x,y,u,v,colors[0],colors[1],colors[2],[colors[3],.39]);
      b.stroke(p,w,shade,alpha*.83,.41);
      b.stroke(offset(.24+.23*b.r()),w*(.14+.11*b.r()),flow(x,y,u,v,colors[0],colors[1],colors[1],[colors[2],.2]),alpha,.47);
      b.stroke(offset(-.32-.35*b.r()),w*(.12+.15*b.r()),flow(x,y,u,v,['rice',.07],'paper','rice'),alpha*.47,.25);
      // Light breaks at different depths in adjacent folds.
      for(let j=0;j<4;j++){
        const t=.48+.48*b.r(),s=1-t,q=offset(.94*b.r()-.47);
        const point=i=>s*s*s*q[i]+3*s*s*t*q[i+2]+3*s*t*t*q[i+4]+t*t*t*q[i+6];
        const tangent=i=>s*s*(q[i+2]-q[i])+2*t*s*(q[i+4]-q[i+2])+t*t*(q[i+6]-q[i+4]);
        b.lobe(point(0),point(1),w*(.46+.59*b.r()),w*(.16+.32*b.r()),Math.atan2(tangent(1),tangent(0)),
          j===3?'pearl':colors[j+1],alpha*(.13+.24*b.r()),.46);
      }
    });
  }
}

function tail(b){
  const upper='M209 201 C271 194 282 96 379 91 Q404 89 417 105 L408 109 Q396 127 418 128 Q366 174 306 196 L217 214Z';
  b.wash(upper,flow(235,195,389,105,'blue','chestnut','clay','peach'),.86,.86);
  b.clip(upper,()=>{
    stains(b,[[347,144,44,17,-.49,['rust','poppy','clay'],.64],[394,113,30,10,-.24,['flax','clay','peach'],.59]]);
    folds(b,[[24,scarlet,.93,223,207,307,158,332,90,411,98],
      [21,blush,.91,220,205,312,206,326,97,413,122],[25,scarlet,.74,232,209,335,178,313,143,409,120]]);
    lines(b,[[4.7,'wheat',.84,278,168,320,132,338,108,389,97],
      [2,'chestnut',.92,317,144,367,114,383,97,414,102]]);
  });

  const fan='M219 205 C315 207 353 125 449 127 L455 136 Q439 148 457 156 L470 171 Q471 182 456 185 L448 187 Q449 194 446 206 Q439 220 412 222 Q438 233 417 235 C429 253 468 258 454 287 Q462 305 440 317 Q437 330 426 338 Q431 342 420 346 Q418 361 407 363 L411 378 Q397 380 397 372 Q380 368 378 379 Q362 374 360 383 L343 384 Q334 402 323 390 Q294 387 258 272 L216 221Z';
  b.wash(fan,flow(239,199,413,338,'flint','shale','poppy','peach',['rice',.77]),.81,.82);
  b.clip(fan,()=>{
    b.wash('M204 198 L363 106 L505 112 L473 278 Q436 197 331 205 Q269 204 227 221Z',
      flow(231,213,426,166,'blue','lake','silver','pearl'),.98);
    b.wash('M177 202 Q362 182 441 231 L487 319 Q380 235 265 233Z',
      flow(260,216,430,244,'blue','sepia','rust','peach'),.8);
    stains(b,[[378,181,39,16,-.25,['pewter','slate','silver'],.69],
      [407,268,47,29,.43,['rust','poppy','peach'],.56],[318,318,34,68,-.61,['clay','peach','rust'],.51]]);
    folds(b,[[24,deep,.98,219,204,317,215,327,141,456,125],
      [16,blue,.84,221,207,342,211,345,129,463,154],[28,blue,.86,217,206,379,211,323,171,475,172],
      [15,deep,.73,224,207,343,205,385,188,454,188],[16,blue,.68,232,208,319,223,406,197,447,211],
      [16,blush,.78,221,207,307,203,382,209,427,241],
      [25,scarlet,.82,222,208,315,211,398,216,464,290],[31,scarlet,.87,217,209,344,216,405,282,460,313],
      [20,blush,.77,226,212,320,219,400,306,441,333],[31,scarlet,.86,214,213,301,221,375,294,412,390],
      [26,blush,.66,224,217,282,243,346,270,385,386],[24,scarlet,.83,225,217,303,257,319,312,358,400],
      [28,deep,.72,217,215,288,254,307,335,332,407]]);
    stains(b,[[365,186,44,14,-.37,['shale','lake','silver'],.78],
      [289,235,35,14,.54,['blue','flint','ash'],.68],[325,332,53,19,1.08,['carmine','rust','peach'],.57],
      [396,301,45,24,.61,['chestnut','carmine','peach'],.65],[340,233,55,9,.21,['shale','bark','rust'],.56]]);
    b.wash('M225 206 C327 188 384 203 432 215 Q339 209 292 224 Q249 228 225 217Z',
      flow(234,206,403,209,'ink',['blue',.47],['shale',.02]),.88);
    lines(b,[[8,'wheat',.59,355,273,400,309,408,339,433,355],
      [2.7,'rust',.82,343,241,384,253,424,279,454,301],
      [3.5,'flint',.86,227,203,334,206,347,198,411,208],
      [2.5,'slate',.74,310,196,347,175,397,161,475,171]]);
  });
  lines(b,[[2,'slate',.78,297,190,337,165,396,127,452,127],
    [1.6,'chestnut',.72,414,238,430,253,457,259,455,287],
    [1.3,'rust',.67,406,359,425,354,414,345,438,329],
    [2,'peach',.91,326,391,343,410,338,376,353,384],
    [1.5,'clay',.82,378,378,382,371,399,375,407,379]]);
}

function dorsal(b){
  const sail='M153 199 Q180 182 184 152 Q199 111 238 92 L237 100 L264 98 Q312 61 341 56 L337 63 Q393 45 427 71 L399 69 377 82 L383 92 Q311 87 282 151 Q253 187 185 189Z';
  b.wash(sail,flow(197,183,384,64,'blue','lake','shale','dove'),.79,.65);
  b.clip(sail,()=>{
    b.wash('M189 189 Q235 143 273 81 L365 36 Q310 78 249 188Z',
      flow(295,65,223,168,'poppy','clay','bark'),.86);
    folds(b,[[11,deep,.97,160,197,184,156,178,137,215,118],
      [15,blue,.87,163,195,198,150,207,105,243,90],
      [13,blue,.92,162,196,213,158,206,128,264,94],
      [22,scarlet,.88,169,193,247,136,294,59,344,54],
      [24,deep,.85,194,189,289,141,301,59,426,70],
      [17,blue,.75,169,196,272,181,279,77,383,86]]);
    b.stroke([151,202,237,147,267,91,319,65],2.5,'ink',.79);
  });
  lines(b,[[2.5,'flint',.8,160,194,195,164,168,148,233,96],[2,'ash',.85,239,120,280,85,315,59,343,56]]);
}

function anal(b){
  const train='M139 247 Q210 207 228 221 C309 269 294 395 354 421 L338 426 Q343 434 363 446 L348 443 341 445 316 438 308 443 Q286 441 275 428 L268 423 265 418 Q213 392 195 330 Q180 272 139 247Z';
  b.wash(train,flow(208,245,288,441,'bark','clay','peach','wheat'),.91,.86);
  b.clip(train,()=>{
    b.wash('M187 280 Q222 323 254 342 Q259 347 313 457 L170 408Z',
      flow(216,299,293,434,'slate','lake','silver'),.92);
    folds(b,[[23,deep,.77,216,224,298,260,280,392,365,428],
      [20,scarlet,.95,196,226,263,278,265,372,341,443],
      [29,scarlet,.87,180,233,246,282,241,352,312,451],
      [17,blush,.84,161,238,233,301,202,352,311,446],
      [24,blue,.87,138,243,201,280,205,373,284,440]]);
    stains(b,[[250,319,19,50,-.47,['peach','clay','rust'],.67],[240,375,19,38,-.56,['lake','shale','silver'],.78]]);
    lines(b,[[4,'poppy',.69,223,248,280,296,279,408,346,430],[3,'rust',.75,189,238,258,314,233,372,311,424],
      [3,'shale',.86,184,299,229,364,209,380,273,425]]);
  });
}

function ventral(b){
  b.wash('M100 247 Q134 253 169 287 L154 285 Q184 319 196 324 L177 317 L191 348 Q139 318 100 247Z',
    flow(103,255,187,335,'coal','rust','peach'),.95);
  lines(b,[[4,'chestnut',.92,98,250,123,291,156,335,189,355],
    [4,'rust',.85,108,247,151,281,126,286,201,366],
    [6,'wheat',.91,109,255,160,301,223,341,265,359],
    [2,'rust',.76,107,258,157,302,219,342,281,370]]);
}

function body(b){
  const path='M37 228 Q48 227 65 213 C129 163 162 194 226 195 Q244 195 241 221 C173 225 128 283 59 249 Q39 240 37 228Z';
  b.wash(path,flow(124,184,132,260,'pewter','slate','flint','coal'),.97,.69);
  b.clip(path,()=>{
    stains(b,[[133,204,36,11,-.23,['lake','ice','pewter'],.69],[198,212,23,8,-.04,['blue','teal','slate'],.82],
      [156,239,37,11,-.2,['ink','flint','coal'],.83]]);
    scales(b,[[104,216],[149,214],[199,213],[237,208]],9.5,23);
    b.wash('M15 215 L80 193 Q116 212 108 229 Q109 249 127 265 L57 262Z',
      flow(79,199,91,253,'flint','ash','peach','wheat'),.99);
    b.wash('M49 249 Q72 252 88 221 Q106 217 103 249 L75 260Z',
      flow(92,229,101,246,'flax','peach','cinnamon'),.83);
    stains(b,[[90,212,16,11,.34,['shale','silver','warm'],.6],[69,239,22,8,-.19,['rice','pearl'],.7]]);
    lines(b,[[4.3,'warm',.73,83,216,100,213,89,242,75,252],[4.6,'bark',.85,92,204,115,223,114,239,90,258],
      [6,'pearl',.73,93,218,107,230,101,246,84,249],[7,'blue',.84,232,212,206,219,183,229,167,245]]);
  });
  lines(b,[[2.8,'coal',.76,36,228,41,246,92,275,137,244],
    [2.1,'blue',.92,43,227,130,157,162,200,234,194],[2.6,'bark',.91,97,211,114,233,95,257,81,254],
    [3,'coal',.95,33,227,40,223,46,232,52,238],[2,'coal',.83,42,229,46,230,55,235,55,240]]);
  const black=b.opts.dark?'paper':'soot';
  b.dot(65,227,11,10,'flint',.89,-.13);
  b.dot(65,227,9.1,8.8,'flax',.96);
  b.dot(65,227,7.7,7.4,pool(66,223,11,black,black,'warm'),1);
  b.dot(68,224,1.6,1.34,b.opts.dark?'ink':'paper',.92);
}

function pectoral(b){
  b.wash('M105 242 Q134 207 144 215 L140 220 L149 223 Q135 246 118 250Z',
    flow(106,245,150,220,'warm',['silver',.04]),.75);
  lines(b,[[2,'flint',.93,104,243,115,230,131,218,139,212],
    [3,'mist',.89,109,245,117,234,129,222,140,219],
    [3,'dove',.69,106,242,125,238,136,228,151,225],[2,'wheat',.77,109,246,118,248,139,234,146,231]]);
}

LivingInk.registerSubject({
  id:'betta',name:'Veiltail Betta',kind:'fauna',archetype:'spineWave',group:'Swimmers',
  summary:'Jade scales and a torn silk veil with vermilion streamers',
  spec:{center:[249,247],heading:3.05,eye:[65,227],spine,fins,train:2,finTypes:['pelvic','pecNear','anal','dorsal'],
    tailSpec:{root:[227,208],lobeA:[454,151],lobeB:[413,379],len:238,longSide:1}},
  labels:{tail:'Peacock veil',fin0:'Paired streamers',fin1:'Sheer pectoral fan',fin2:'Crimson train',fin3:'Dorsal sail',body:'Jade scales and gill cover'},
  layers:{tail,fin3:dorsal,fin2:anal,fin0:ventral,body,fin1:pectoral}
});
