import { LivingInk } from '../../core/registry.js';
import { bloom, coverts, strokes } from '../marks.js';
import { remiges, gaze, down } from '../plumage.js';

function wing(b,near){
  const shape=near
    ?'M252 233 Q308 221 350 277 Q397 306 415 369 L408 383 400 382 Q394 410 380 411 L373 408 Q358 432 335 421 L330 415 Q303 412 293 397 Q256 366 245 308 Q230 263 252 233Z'
    :'M223 229 Q179 167 191 91 L201 84 201 75 Q226 41 250 52 Q264 40 277 57 L283 69 Q305 74 304 93 Q314 111 297 145 L295 180 282 227Z';
  b.wash(shape,'blue',.98,1.1);
  b.clip(shape,()=>{
    bloom(b,...near?[304,317,71,112,-.64]:[239,139,62,89,.42],'teal',.86);
    if(near){
      remiges(b,[274,346],[354,289],[[288,404],[312,415],[337,426],[362,421],[382,410],[400,400],[411,382],[416,364],[411,338]],'slate',25,.91,-8,'blue');
    }else{
      remiges(b,[196,149],[284,175],[[189,94],[204,72],[223,54],[240,49],[260,47],[280,55],[298,73],[306,91],[307,119]],'slate',28,.87,8,'blue');
    }
    b.wash(near?'M222 194 L409 222 386 319 Q344 373 258 370Z'
      :'M165 131 Q231 163 311 134 L313 252 169 250Z','blue',.81);
    // Each upperwing covert carries a pale turquoise terminal spot.
    for(let row=0;row<4;row++){
      b.group('Turquoise tips',.29,()=>{
        for(let col=0;col<9-row;col++){
          const t=col/(8-row);
          const u=near?265+113*t-row*6:195+98*t+row*8;
          const v=(near?366-25*row-50*t*t:129+24*row+21*Math.sin(t*Math.PI))+b.r()*8;
          const x=u+(near?-25:5),y=v+(near?-31:36);
          coverts(b,[[col%3?'teal':'slate',.83,19,[x,y,u,v]]]);
          b.stroke([x,y,x+6,y,u-7,v-2,u,v],6,'blue',.66,.7);
          b.lobe(u,v,3+b.r()*2,2+b.r(),near?-.48:.36,b.r()>.4?'ice':'jade',.96);
          b.dot(u-1,v-1,1.76,.84,'snow',.87);
        }
      });
    }
    if(near) bloom(b,277,258,47,25,.37,'jade',.79);
    else bloom(b,237,214,31,24,.53,'slate',.71);
  });
  if(near){
    down(b,[[12,'teal','ice',254,242,297,244,24,17,4],[11,'blue','jade',247,249,254,311,20,26,6]]);
    strokes(b,[[5,'blue',.93,242,249,233,297,263,381,305,403],[4,'jade',.86,248,256,249,291,265,333,280,351]]);
  }else{
    strokes(b,[[4,'ink',.93,239,239,181,178,177,105,205,74],[3,'jade',.97,220,214,203,179,194,146,196,112]]);
  }
}

function tail(b){
  b.wash('M342 240 Q381 238 443 251 L438 261 442 263 431 271 430 279 417 281 418 288 Q370 286 334 270Z','blue',.91);
  remiges(b,[342,244],[338,267],[[444,251],[437,261],[431,272],[425,279],[419,287]],'teal',13,.97,2,'blue');
  b.stroke([345,242,371,238,405,243,439,250],3.7,'ice',.84,.78);
}

function body(b){
  for(const [x,y] of [[281,304],[298,313]]){
    b.stroke([x,y-21,x+11,y-4,x+5,y+10,x+19,y+14],7,'red',.98);
    for(const d of [-13,-5,6]){
      b.stroke([x+18,y+13,x+23,y+13,x+31,y+11+d,x+36,y+16+d],2.4,'rust',.97);
      b.stroke([x+33,y+13+d,x+36,y+14+d,x+37,y+17+d,x+35,y+18+d],1.6,'ink',1);
    }
  }
  const shape='M137 229 Q129 190 155 172 C185 149 222 149 261 179 L247 179 266 189 252 189 267 198 Q318 212 351 227 L390 240 373 252 386 254 361 267 Q327 316 277 321 C215 336 145 310 147 245Z';
  b.wash(shape,'buff',1);
  b.clip(shape,()=>{
    b.wash('M104 230 L191 230 Q225 266 275 259 L361 250 332 328 125 359Z','rust',.95);
    bloom(b,198,274,62,41,.2,'amber',.96);
    bloom(b,291,298,69,34,-.5,'gold',.83);
    down(b,[[19,'gold','buff',160,268,189,300,22,12,5],[22,'rust','buff',188,303,264,311,23,1,4.4]]);
    b.wash('M121 210 Q163 230 197 229 Q183 251 143 265Z','snow',1);
    b.wash('M115 202 L106 134 276 131 405 200 391 250 Q312 267 242 242 L204 215 Q169 225 115 207Z','teal',.99);
    bloom(b,187,179,56,30,0,'blue',.97);
    b.wash('M125 212 Q177 175 238 197 L217 200 251 204 Q206 223 188 231 L154 223 122 234Z','blue',.99);
    b.wash('M131 211 L144 189 159 187 152 203Z','amber',.97);
    b.wash('M156 213 Q172 201 191 204 L208 208 194 213 205 216 Q170 235 156 213Z','rust',.99);
    b.wash('M200 215 Q219 207 242 214 L235 218 249 221 Q220 232 200 232Z','snow',1);
    b.stroke([184,198,215,194,274,219,373,243],18,'jade',.92,.76);
    b.stroke([226,193,253,197,324,220,381,240],6,'ice',.93,.43);
    b.group('Bar the crown',.32,()=>{
      for(let row=0;row<3;row++) for(let i=0;i<11;i++){
        const t=i*.1,x=148+t*96+4*b.r(),y=180-23*Math.sin(t*2.77)+row*8+11*t;
        b.stroke([x,y,x+1,y+4,x+6,y+4,x+9,y+5],3+b.r()*3,i%3?'jade':'ice',.93,.62);
      }
    });
    down(b,[[12,'gold','buff',164,215,175,222,17,-4,2],[11,'mist','snow',150,247,169,238,6,17,3]]);
  });
  strokes(b,[[4,'ink',.91,140,213,132,159,201,130,261,179],[3,'bark',.96,147,239,143,310,217,340,269,321],
    [4,'blue',.94,288,282,331,270,341,272,384,254],[5,'ink',.87,127,216,142,208,168,197,197,198]]);
  gaze(b,156,203,8.7,'bark');
}

function upperBill(b){
  b.wash('M143 202 Q87 208 25 234 L144 220 Q151 208 143 202Z','ink',1);
  strokes(b,[[3.1,'slate',.88,28,233,67,220,105,207,140,208],[1.5,'ice',.95,42,229,82,216,116,212,132,212]]);
  b.dot(129,209,6,1.7,'ink',1,-.17);
}
function lowerBill(b){
  b.wash('M145 218 L25 234 Q91 236 142 230Z','blue',1);
  strokes(b,[[3.6,'slate',.94,35,234,67,234,126,225,143,222],[2.7,'ink',1,38,233,89,236,121,233,144,230]]);
}

LivingInk.registerSubject({
  id:'kingfisher',name:'Common Kingfisher',kind:'fauna',archetype:'wingedFlier',group:'Fliers',
  summary:'A river hunter with a dagger bill, turquoise coverts and a flash of cinnamon',
  seed:613,
  spec:{
    center:[235,246],heading:3.06,eye:[156,203],feet:[320,326],
    beak:{root:[138,218],tip:[25,234],hingeUpper:[141,209],hingeLower:[142,224],grip:.8,jawLen:114},
    axial:[[190,220],[215,230],[236,239],[257,246],[286,250],[325,253],[361,250]],anchorIdx:3,
    tailChain:[[349,254],[376,257],[403,264],[435,267]],
    wings:[[[242,222],[221,164],[233,111],[275,57]],[[252,251],[281,300],[323,370],[380,407]]],
    foldAngle:[1.52,-.92],
    aero:{lengths:[61,57,68],restSweep:[3,-7,-23],foldSweep:[-8,7,-11],delays:[0,.19,.48],
      meanElev:3,excursion:60,yaw:30,pitchCam:20,chordScale:1.1,omega:13.9,glideFreq:2.1,twoSidedWings:true}
  },
  labels:{wing0:'Far primaries',tail:'Teal rudder',body:'Barred crown and copper breast',jawLower:'Lower blade',jawUpper:'Upper blade',wing1:'Spotted coverts'},
  layers:{wing0:b=>wing(b,false),tail,body,jawLower:lowerBill,jawUpper:upperBill,wing1:b=>wing(b,true)}
});
