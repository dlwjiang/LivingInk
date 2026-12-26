import { LivingInk } from '../../core/registry.js';
import { spline } from '../../core/math.js';
import { fan, gaze } from '../plumage.js';
import { flow, pool, lines, stains } from '../watercolor.js';

function heronLeg(b,i){
  const [a,k,f]=legs[i], [x,y]=f;
  const col=i?'smoke':'dove',shade=i?'coal':'ash';
  const stalk='M'+[a[0]-4,a[1]-11]+' L'+[a[0]+4,a[1]-6]+' Q'+[k[0]+1,k[1]-9,k[0]+4,k[1]-3]
    +' Q'+[k[0]+7,k[1]+1,k[0]+3,k[1]+9]+' L'+[x+3,y-5]+' Q'+[x+2,y,x+13,y+3]
    +' Q'+[x+4,y+2,x+2,y+5]+' L'+[x-16,y+4]+' Q'+[x-4,y+1,x-2,y-8]
    +' L'+[k[0]-4,k[1]+5,k[0]-3,k[1]-5]+'Z';
  b.wash(stalk,flow(...a,...f,'stone',col,i?'smoke':'mist',col),.92,.73);
  b.clip(stalk,()=>{
    b.lobe(...k,5,9,.11,i?'coal':'stone',.59);
    b.stroke([...a,a[0]+5,a[1]+15,k[0]-3,k[1]-12,...k],4.1,'buff',.48);
    b.stroke([k[0]+2,k[1],k[0]-1,k[1]+27,x+1,y-14,...f],3.1,'mist',.79);
    b.stroke([k[0]-4,k[1]-6,k[0]-3,k[1]+11,x-1,y-15,x-2,y],3.6,shade,.93);
  });
  b.group('Place the toes on the bank',.46,()=>{
    for(const [dx,dy,turn] of [[-48,6,2],[-29,17,4],[-28,-4,-2],[28,8,3]]){
      const d=i?1:.79,u=x+dx*d,v=y+dy*d;
      const a=[x,y-4,x-2,y+8,u+6,v-10+turn,u,v];
      b.stroke(a,4.1,col,.91,.22);
      b.stroke([x+3,y-2,x-7,y+10,u+2,v-7+turn,u,v],1.9,shade,.57,.35);
      b.stroke([u-2*Math.sign(dx),v-1,u,v-2,u+Math.sign(dx)*2,v,u+Math.sign(dx)*3,v+2],1.47,shade,.81);
    }
  });
}

function heronBody(b){
  const body='M199 177 Q213 198 228 177 C264 141 321 198 344 238 L366 281 362 288 384 336 347 317 Q319 326 291 314 L267 311 Q223 280 204 247Z';
  b.wash(body,flow(235,183,331,306,'frost','rice','pearl','frost'),.96,.44);
  b.clip(body,()=>{
    stains(b,[[269,248,37,40,-.66,['pearl','dove','silver'],.55],[301,244,30,13,.82,['pearl','mist','dove'],.61],
      [329,224,45,15,.96,['buff','mist','stone'],.81],[267,289,41,17,.74,['dove','smoke','silver'],.82]]);
    b.wash('M219 245 Q282 327 337 318 L316 329 Q254 319 219 245Z','smoke',.6);
  });
  b.wash('M248 285 Q252 308 266 323 Q270 325 274 315 L278 301Z',
    flow(250,307,272,300,'stone','buff','mist'),.92);
  b.stroke([250,293,256,303,257,315,268,324],2.1,'warm',.66);
  fan(b,{wash:['silver','shale','flint'],edge:'blue',shade:.44,shaft:.14,round:.26,label:'Folded flight feather'},[
    [299,286,364,359,14,4,.84],[303,280,373,360,15,0,.76,.49],
    [319,293,384,351,17,6,.75,.21],[329,271,382,340,18,-4,.79,.6]
  ]);
  fan(b,{wash:['pearl','silver','slate'],edge:'shale',shade:.54,shaft:.05,round:1,label:'Long grey mantle feather'},[
    [230,247,257,297,11,5,.74,.2],[231,234,265,285,12,2,.93,.62],
    [239,226,270,283,13,2,.83],[252,244,282,296,11,2,.53,.38],
    [257,235,289,299,10,4,.57,.42],[266,238,298,302,11,3,.54,.35],
    [276,235,308,304,12,4,.55,.4],[278,238,318,306,12,3,.49,.38],
    [288,245,331,308,14,5,.58,.44],[302,251,341,310,19,6,.75],
    [310,246,347,312,14,4,.65,.54],[335,254,358,288,16,-1,.97],
    [344,265,389,340,13,-4,.79,.83],[338,247,369,286,8,-3,.69,.64]
  ]);
  b.wash('M277 296 Q322 311 336 323 L350 338 Q316 318 300 315 Q285 312 275 295Z',
    flow(278,291,347,335,'shale','slate','blue'),.97);
  lines(b,[[4,'blue',.75,278,296,294,319,338,316,348,333],
    [3,'pearl',.9,292,298,303,306,321,309,331,318],
    [2.3,'slate',.81,326,214,349,247,382,320,391,341],
    [11,'frost',.81,302,216,331,247,325,266,346,292],
    [5.9,'rice',.75,326,250,340,281,332,270,351,299],
    [6,'paper',.83,340,263,351,297,353,283,372,306],
    [1.7,'warm',.46,207,244,245,300,256,301,319,328]]);
  // The joint is the only deep blue on the shoulder. The softer coverts
  // overlap it from below, leaving a crescent of dark pigment visible.
  b.wash('M222 219 C223 194 235 181 265 201 Q247 196 236 219 L234 234 Q228 233 222 219Z',
    pool(238,210,21,'blue','flint','slate'),.99);
  stains(b,[[234,209,9,16,.41,['flint','blue','ink'],.84]]);
  fan(b,{wash:['pewter','silver','cloud'],edge:'pewter',shade:.33,shaft:.05,round:1.1,label:'Pearl shoulder feather'},[
    [239,222,256,256,17,2,.98],[254,224,259,266,17,1,.97],
    [267,233,274,270,17,1,.99],[279,243,286,274,16,1,.98],
    [293,249,302,277,15,-1,.97],[259,196,283,248,22,-3,.94],
    [273,201,303,258,17,-2,.86,.4],[284,205,313,262,12,0,.78,.37],
    [293,205,323,268,10,-3,.87,.29]
  ]);
  for(const [x,y,w,h,a] of [[250,244,8.9,14,-.47],[260,253,7.2,11,-.01],[275,259,6.8,11,-.22],
    [288,263,7,12,-.33],[301,268,6.2,9.4,-.31]]){
    b.lobe(x,y,w,h,a,flow(x-w,y,x+w,y,'dove','cloud','silver'),.78,.17);
    b.lobe(x+2,y+.18*h,w*.62,h*.77,a,'pearl',.4,.24);
  }
  const cover='M240 206 Q254 194 266 207 Q276 222 269 232 Q253 239 244 225 Q239 221 240 206Z';
  b.wash(cover,flow(253,202,257,235,'shale','pewter','haze'),.96);
  b.clip(cover,()=>stains(b,[[254,217,13,16,-.69,['slate','dove','silver'],.57]]));
  b.wash('M208 178 Q214 195 227 181 C246 155 284 167 306 193 Q314 211 305 215 Q296 213 280 204 Q258 182 244 186 Q222 193 216 198 L207 195Z',
    flow(212,190,315,203,'pewter','dove','ice','dove'),.96);
  stains(b,[[265,182,17,9,.32,['slate','pewter','shale'],.55],[289,193,14,6,.6,['silver','dove','haze'],.53]]);
  lines(b,[[1.8,'warm',.71,218,190,248,142,294,180,312,198],
    [2,'pewter',.83,244,179,278,156,300,207,331,220],
    [2.1,'rice',.97,280,193,301,211,318,230,337,260],
    [4.2,'rice',.96,308,219,322,232,332,247,339,262],
    [2,'warm',.67,306,191,334,214,346,238,360,263]]);
}

function heronNeck(b){
  const neck='M170 99 C181 62 238 74 241 111 C247 155 217 149 211 164 Q204 184 222 200 L222 223 233 262 Q185 245 179 197 Q172 149 201 139 Q219 138 212 120 Q207 114 187 117 L172 116Z';
  const white=b.opts.dark?'mist':'rice';
  b.wash(neck,flow(218,91,212,255,white,'pearl','chalk',white,'frost'),.96,.45);
  b.clip(neck,()=>{
    b.wash('M241 96 Q239 137 221 145 Q194 160 214 216 L237 267 Q180 243 179 171 Q188 149 216 140 Q222 132 220 110Z',
      flow(236,108,177,215,'rice','pearl','mist','dove'),.81);
    stains(b,[[223,121,10,20,.19,['mist','pearl','flax'],.57],
      [194,188,9,29,-.08,['stone','mist','dove'],.79],[210,232,14,22,-.51,['mist','pearl','stone'],.57]]);
    b.wash('M171 113 Q226 99 215 134 Q219 112 185 117 L177 117Z','silver',.47);
    b.wash('M179 92 C202 71 219 84 239 95 L230 95 Q222 87 212 93 L207 92 202 95 193 92Z',
      flow(181,87,218,93,'pewter','slate','blue'),.98);
    b.stroke([186,89,202,79,230,90,234,94],4.1,'blue',.84);
  });
  // Separate pennants and chevrons. The crest sweeps away from the eye
  // on the rigid skull while the breast filaments follow the moving neck.
  lines(b,[[1.8,'warm',.6,167,103,181,68,217,71,239,99],
    [4.3,'blue',.9,200,87,229,77,232,105,272,109],
    [2.5,'slate',.85,209,87,240,87,255,116,266,128],
    [2,'warm',.54,237,102,248,135,224,154,214,157],
    [3.1,'pewter',.6,174,104,177,100,186,96,194,94],
    [2.4,'shale',.78,213,121,220,149,196,127,180,157],
    [2.5,'slate',.86,181,158,183,143,194,145,197,141],
    [2.6,'slate',.86,177,177,177,162,181,157,189,149],
    [3.2,'flint',.86,176,190,174,178,181,168,186,159],
    [4.3,'shale',.93,184,171,178,186,190,198,188,211],
    [2.4,'blue',.82,180,181,175,194,190,214,190,224],
    [6,'pewter',.72,210,155,193,187,217,200,231,185],
    [1.7,'warm',.59,193,116,207,115,213,116,213,126]]);
  b.wash('M190 203 Q216 208 222 242 Q216 239 228 267 L213 255 214 264 Q189 233 190 203Z',
    flow(198,209,220,264,'pearl','pearl',['dove',.3]),.63);
  b.group('Trail the white breast plumes',.67,()=>{
    for(const [x,y,u,v,w,bend] of [[180,199,191,255,1.6,5],[186,209,206,279,2.7,7],
      [194,205,216,296,2.9,8],[201,219,225,278,3.9,6],[208,216,232,274,2.9,2],
      [216,225,235,265,1.5,0]]){
      const d=u-x,h=v-y;
      b.stroke([x,y,x+d*.26+bend,y+h*.36,u+bend,v-h*.26,u,v],w*3.18,'frost',.54,.71);
      b.stroke([x-1,y,x+d*.26+bend,y+h*.36,u+bend,v-h*.23,u,v],w,flow(x,y,u,v,'mist','stone',['dove',.49]),.44,.49);
    }
  });
  b.wash('M113 123 Q140 106 181 98 L191 103 173 112Z',flow(149,104,154,118,'dove','mist','buff','flax'),.97);
  b.wash('M114 122 Q145 108 178 101 L186 103 170 105Z','pewter',.65);
  lines(b,[[2,'shale',.86,114,122,139,104,167,103,180,96],
    [1.35,'coal',.97,115,122,145,114,170,103,191,102],
    [1.46,'warm',.77,114,123,138,118,165,115,175,111]]);
  b.dot(170,103.8,3.9,.71,'coal',.86,-.23);
  gaze(b,191,97,3.12,'buff');
}

const neck=spline([[220,226],[198,194],[196,162],[222,141],[226,114],[204,99],[181,100]],12);
const legs=[[[284,307],[297,360],[292,436]],[[266,310],[274,365],[251,446]]];

const spec={center:[251,269],heading:Math.PI,neck,legs,chest:[272,290],eye:[191,97],meshStep:6,
  beak:{root:[178,105],tip:[113,123],grip:.68,jawLen:66}};

LivingInk.registerSubject({
  id:'heron', name:'Grey Heron', kind:'fauna', archetype:'sentinelIK', group:'Sentinels',
  summary:'Standing waterside sentinel with S-neck IK and patient strike',
  labels:{
    leg0:'Far wading leg', leg1:'Near wading leg', body:'Heron body & plumage', neck:'S-curved neck & crest'
  },
  spec,
  layers:{
    leg0:b=>heronLeg(b,0),leg1:b=>heronLeg(b,1),body:heronBody,neck:heronNeck
  }
});
