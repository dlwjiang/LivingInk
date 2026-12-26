import { LivingInk } from '../../core/registry.js';
import { bloom, strokes } from '../marks.js';

function freckles(b,x,y,w,h,count){
  b.group('Gold-edged mottling',.31,()=>{
    for(let i=0;i<count;i++){
      const u=b.r()*w,v=b.r()*h-.24*u,r=1+4*b.r();
      b.lobe(x+u,y+v,r*1.34,r,-.4,'warm',.78);
      b.dot(x+u+.7,y+v-.3,r*.91,r*.67,'coal',.83,-.32);
      b.dot(x+u-r*.54,y+v+r*.74,r*.64,r*.18,'buff',.94,-.24);
    }
  });
}

function foot(b,x,y,d,scale){
  const pt=(u,v)=>[x+d*u*scale,y+v*scale];
  const toes=[[66,4],[53,19],[24,22],[-13,16]];
  b.wash('M'+pt(-7,-10)+' Q'+pt(26,5)+' '+pt(66,4)+' Q'+pt(36,8)+' '+pt(53,19)
    +' Q'+pt(28,9)+' '+pt(24,22)+' Q'+pt(15,11)+' '+pt(-13,16)+'Z','sage',.77);
  for(const [u,v] of toes){
    b.stroke([...pt(0,-9),...pt(3,5),...pt(u-11,v-2),...pt(u,v)],6*scale,'coal',.93,.73);
    b.stroke([...pt(3,-5),...pt(7,6),...pt(u-8,v-4),...pt(u,v-1)],2*scale,'buff',.86,.5);
    b.dot(...pt(u,v),4*scale,3.2*scale,'warm',.96,-.18);
    b.dot(...pt(u-1,v-1),2*scale,1.2*scale,'sage');
  }
}

function body(b){
  // Far knee and forearm disappear behind the belly.
  b.wash('M166 244 Q66 164 53 263 Q50 306 141 338 L203 316Z','warm',.94);
  bloom(b,95,262,33,29,-.2,'moss',.82);
  b.stroke([55,265,63,221,90,211,119,227],9,'sage',.89);
  freckles(b,68,243,52,37,14);
  b.stroke([56,272,38,228,100,184,154,239],9,'coal',.88);
  b.wash('M327 242 Q399 249 393 308 L404 355 378 364 Q337 319 330 302Z','moss',.9);
  b.stroke([367,262,402,278,378,323,405,359],8,'coal',.92);
  foot(b,392,356,1,.88);

  const back='M85 314 C125 206 202 137 314 165 Q395 186 374 276 Q355 357 232 356 Q144 359 85 314Z';
  b.wash(back,'sage',1);
  b.clip(back,()=>{
    b.wash('M84 323 Q156 223 314 194 L326 139 122 155Z','moss',.94);
    bloom(b,181,229,66,34,-.52,'coal',.69);
    bloom(b,270,306,73,41,-.3,'warm',.72);
    b.stroke([99,288,141,223,204,179,299,165],10,'buff',.87);
    b.wash('M105 292 Q154 199 304 163 L240 237Z','jade',.81);
    b.stroke([116,290,165,221,211,200,275,178],8,'gold',.75);
    freckles(b,155,216,110,33,24);
    for(let j=0;j<21;j++){
      const x=120+b.r()*155,y=263-(x-120)*.53+b.r()*39;
      b.lobe(x,y,4+b.r()*10,2+b.r()*6,-.48,'coal',.3+b.r()*.48);
    }
  });
  b.stroke([98,285,141,213,206,149,302,164],8,'ink',.8,.84);

  const thigh='M92 332 Q68 295 129 249 C189 203 260 246 241 298 Q232 326 178 329 L121 352Z';
  b.wash(thigh,'moss',.99,1.14);
  b.clip(thigh,()=>{
    bloom(b,134,269,46,24,-.56,'sage',.95);
    bloom(b,201,303,49,21,-.4,'coal',.86);
    b.stroke([122,280,148,236,193,231,231,259],16,'jade',.97);
    freckles(b,116,276,111,46,32);
    for(let j=0;j<4;j++){
      const x=123+24*j;
      b.lobe(x,283-17*Math.sin(j),11,6,.62,'coal',.68);
      b.stroke([x-14,251,x-8,260,x+6,265,x+11,283],5,'warm',.78);
    }
  });
  b.wash('M89 309 Q141 342 233 299 Q209 349 125 365 Q92 360 89 309Z','sage',.93);
  strokes(b,[
    [9,'ink',.88,90,322,67,268,185,200,228,249],
    [6,'buff',.9,95,297,114,266,152,240,193,242],
    [10,'ink',.91,239,267,264,329,141,342,96,319],
    [7,'coal',.97,92,324,98,379,159,370,218,321],
    [5,'mist',.9,111,340,139,353,182,333,207,325]
  ]);
  foot(b,117,361,-1,1.11);

}

function throat(b){
  const throat='M246 219 Q329 184 395 211 C411 283 356 342 271 344 Q238 296 246 219Z';
  b.wash(throat,'snow',.98);
  b.clip(throat,()=>{
    bloom(b,334,242,72,27,-.13,'mist',.94);
    bloom(b,282,301,39,41,0,'warm',.52);
    b.stroke([308,317,352,314,382,276,389,246],11,'mist',.78);
    b.stroke([272,258,326,269,374,239,393,217],14,'warm',.54,.9);
    b.stroke([294,307,329,316,357,294,377,273],6,'snow',.91);
    for(let j=0;j<5;j++) b.stroke([312,270+j*10,341,277+j*10,365,267+j*10,383,248+j*10],2,'warm',.46);
  });
  b.stroke([392,239,388,304,325,330,288,337],4,'coal',.85);

}

function foreleg(b){
  b.wash('M247 235 Q297 235 284 298 Q279 334 312 364 L280 375 Q241 352 237 307 Q210 293 247 235Z','sage',.99);
  bloom(b,252,278,21,25,.17,'moss',.8);
  freckles(b,239,270,37,44,15);
  b.stroke([242,315,263,296,265,306,281,309],6,'warm',.8);
  strokes(b,[
    [9,'coal',.92,245,243,216,273,228,304,242,312],
    [8,'ink',.9,242,311,244,348,268,362,290,371],
    [6,'coal',.86,284,261,286,310,273,315,310,365],
    [7,'buff',.89,268,277,263,310,258,322,284,350]
  ]);
  foot(b,296,364,1,1);
}

function iris(b,x,y,r){
  b.lobe(x,y,r*1.27,r*1.23,0,'coal',1,.08);
  b.dot(x,y,r,r,'amber');
  b.dot(x+1,y+3,r*.85,r*.72,'buff',.85);
  b.group('A ring of bronze',.25,()=>{
    for(let i=0;i<33;i++){
      const a=i*6.28/33;
      const radial=d=>[x+r*d*Math.cos(a),y+r*d*Math.sin(a)];
      b.stroke([.44,.66,.72,.8+b.r()*.18].flatMap(radial),r*.096,i%3?'bark':'snow',.86);
    }
    b.dot(x+2,y,r*.85,r*.44,b.opts.dark?'paper':'ink',1,-.11);
    b.dot(x+9,y+3,1.7,1.2,b.opts.dark?'ink':'snow',.94);
  });
  b.dot(x-3,y-5,r*.22,r*.21,b.opts.dark?'ink':'snow');
  b.stroke([x-r,y,x-r,y-r,x+4,y-r*1.3,x+r,y-4],3,'gold',.9);
}

function head(b){
  b.lobe(383,143,33,38,-.14,'moss',1,.08);
  iris(b,389,138,18);
  const face='M222 207 Q235 166 267 152 C270 102 327 88 352 135 Q414 142 441 193 Q448 214 411 229 Q333 262 256 230Z';
  b.wash(face,'sage',1);
  b.clip(face,()=>{
    bloom(b,295,158,51,43,-.43,'moss',.95);
    bloom(b,277,199,44,24,-.25,'coal',.91);
    b.wash('M235 209 Q340 244 445 195 L429 254 247 257Z','mist',.98);
    b.stroke([239,199,293,141,374,202,418,188],16,'warm',.74);
    b.stroke([255,178,314,132,358,145,414,168],8,'buff',.83);
    b.wash('M222 214 Q262 149 310 161 L287 188 Q263 221 222 214Z','jade',.94);
    freckles(b,326,168,76,30,19);
    b.stroke([277,139,292,99,341,112,350,137],9,'gold',.89);
    b.stroke([287,177,329,166,351,174,379,186],8,'jade',.89);
    b.dot(269,195,18,17,'buff',.87);
    b.dot(271,195,16,15,'warm',.85);
    b.dot(271,195,12,11,'moss',.82);
    for(let j=0;j<15;j++) b.dot(296+b.r()*96,186+b.r()*24,2+b.r()*3,2,'coal',.59);
  });
  strokes(b,[
    [7,'coal',.97,252,171,278,81,337,105,353,137],
    [6,'ink',.94,352,135,400,142,430,166,442,199],
    [6,'ink',.99,277,208,309,234,412,222,441,198],
    [4,'snow',.95,301,224,354,239,412,220,435,208],
    [4,'warm',.85,325,246,378,245,427,229,439,207]
  ]);
  b.dot(411,181,5,3,'ink',.95,.44);
  b.stroke([395,169,422,167,417,181,429,186],3,'snow',.87);
  b.stroke([256,203,250,178,285,166,290,203],4,'ink',.85);
}

LivingInk.registerSubject({
  id:'frog', name:'Pond Frog', kind:'fauna', archetype:'seatedCompanion', group:'Sentinels',
  summary:'Crouched sumi-e frog with throat breath and spring leap',
  spec:{center:[244,264],feet:[239,386],head:[297,207],eye:[314,146],eyes:[[314,146,-.11]],throat:[325,221],anchors:{eye:[314,146,'head']},hop:true},
  labels:{body:'Folded hind legs',throat:'Pulsing throat',foreleg:'Forearm and webbed toes',head:'Raised muzzle',eye0:'Bronze iris'},
  layers:{body,throat,foreleg,head,eye0:b=>iris(b,314,146,24)}
});
