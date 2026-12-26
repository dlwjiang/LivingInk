import { LivingInk } from '../../core/registry.js';
import { spline } from '../../core/math.js';
import { flow, pool, lines, stains } from '../watercolor.js';

const tail=spline([[253,249],[250,291],[247,345],[224,409],[208,472]],12);
const ridges=[-1,1].map(d=>[[42,127],[81,136],[127,138],[178,143],[218,169]].map(([x,y])=>[253+d*x,y]));

function wing(b,d){
  const p=(u,v)=>[253+d*u,v];
  const path='M'+p(0,99)+' Q'+[...p(29,84),...p(55,83)]+' C'+[...p(100,131),...p(165,83),...p(218,169)]
    +' C'+[...p(151,132),...p(114,211),...p(61,239)]+' Q'+[...p(33,245),...p(20,270)]
    +' Q'+[...p(8,281),...p(0,255)]+'Z';
  // Each wing is a damp field. Lift the colour in small bays as it dries.
  b.wash(path,flow(...p(84,99),...p(142,207),'flint','slate','pewter','pearl'),.94,.69);
  b.clip(path,()=>{
    const dark='M'+p(3,115)+' Q'+[...p(58,88),...p(145,108)]+' L'+p(118,157)+' Q'+
      [...p(103,195),...p(88,177)]+' L'+[...p(90,192),...p(73,196),...p(70,210),...p(52,221),...p(45,239),...p(31,235),...p(24,268),...p(6,267)]+'Z';
    b.wash(dark,flow(...p(17,130),...p(89,217),'blue','shale',['slate',.08]),.81);
    b.wash('M'+p(10,268)+' Q'+[...p(-18,176),...p(55,115)]+' C'+[...p(140,134),...p(52,206),...p(32,275)]+'Z',
      pool(...p(12,157),97,'blue','flint',['shale',.05]),.87);
    stains(b,[[...p(65,140),52,25,-d*.25,['flint','slate','shale'],.79,20],
      [...p(145,132),35,11,d*.19,['slate','pewter','shale'],.55],
      [...p(30,188),23,48,d*.48,['flint','shale','slate'],.66],
      [...p(26,245),15,36,d*.38,['blue','slate','pewter'],.86],
      [...p(153,121),41,17,d*.25,['blue','slate','shale'],.55]]);
    b.group('Scallop the pale margin',.65,()=>{
      for(let j=0;j<58;j++){
        const u=25+b.r()*169,t=u/194;
        const y=153+158*(1-t)**2+(b.r()-.48)*36;
        b.lobe(...p(u,y),4+b.r()*12,5+b.r()*14,.61*d,j%3?'pearl':'silver',.17+.31*b.r(),.52);
      }
    });
    b.stroke([...p(53,83),...p(88,128),...p(181,88),...p(222,174)],12,'flint',.44);
    b.stroke([...p(0,112),...p(36,110),...p(73,74),...p(100,127)],13,'slate',.49);
  });
  lines(b,[[2.1,'flint',.84,...p(54,82),...p(102,132),...p(166,85),...p(218,169)],
    [1.6,'shale',.74,...p(218,169),...p(148,133),...p(114,215),...p(61,239)],
    [1.7,'shale',.67,...p(60,239),...p(26,248),...p(36,248),...p(17,273)]]);
}

function shoulder(b,d){
  const p=(u,v)=>[253+d*u,v];
  const pale='M'+p(3,188)+' Q'+[...p(1,108),...p(48,85)]+' L'+[...p(51,97),...p(54,103),...p(61,119)]
    +' Q'+[...p(19,126),...p(3,188)]+'Z';
  b.wash(pale,flow(...p(9,110),...p(59,128),'silver','paper','pearl'),.79,.61);
  stains(b,[[...p(49,107),14,14,-d*.71,['silver','pearl','frost'],.97],
    [...p(26,129),12,22,d*.61,['pearl','paper','silver'],.65]]);
  const hood='M'+p(0,82)+' Q'+[...p(51,87),...p(42,66)]+' L'+p(55,78)+' Q'+
    [...p(44,106),...p(28,108)]+' Q'+[...p(4,139),...p(0,177)]+'Z';
  b.wash(hood,flow(...p(28,82),...p(17,147),'blue','flint','pewter'),.93,.89);
  stains(b,[[...p(17,122),12,23,d*.43,['pewter','silver','shale'],.72],
    [...p(10,148),7,23,d*.39,['silver','pewter','slate'],.71],
    [...p(52,101),12,15,-d*.4,['silver','pewter','pearl'],.84],
    [...p(38,128),15,6,-d*.63,['shale','silver','pewter'],.53]]);
  const horn='M'+p(46,90)+' Q'+[...p(45,70),...p(40,65)]+' Q'+[...p(22,46),...p(24,34)]
    +' C'+[...p(39,37),...p(56,74),...p(56,86)]+'Z';
  b.wash(horn,flow(...p(26,51),...p(49,45),'flint','shale','silver'),.97);
  lines(b,[[3,'flint',.87,...p(23,34),...p(44,44),...p(48,65),...p(55,82)],
    [2.3,'pearl',.88,...p(25,32),...p(28,55),...p(45,53),...p(41,79)],
    [1.8,'silver',.87,...p(3,82),...p(13,79),...p(32,94),...p(45,68)]]);
  b.dot(...p(56,82),5,10,'silver',.94,-d*.38);
  b.dot(...p(56,82),3,7,'flint',.98,-d*.38);
  b.dot(...p(57,81),1.8,4,b.opts.dark?'paper':'ink',.92,-d*.38);
  b.dot(...p(57,79),.94,1.2,b.opts.dark?'ink':'rice',.91);
}

function body(b){
  b.wash('M246 271 Q249 218 225 129 L227 85 L277 85 L285 129 Q256 182 260 270Z',
    flow(250,87,254,256,'flint','pewter','silver','shale'),.97);
  shoulder(b,-1);shoulder(b,1);
  b.wash('M243 99 Q249 85 253 91 L263 101 L253 170Z',
    flow(253,90,253,161,'blue',['shale',.1]),.76);
  b.stroke([210,70,208,88,227,82,253,83],2.1,'blue',.82);
  b.stroke([296,70,298,88,279,82,253,83],2.1,'blue',.82);
  b.stroke([253,149,253,201,254,218,250,265],4.6,'silver',.52);
  b.wash('M247 244 Q252 259 257 241 L261 278 L249 309Z',
    flow(248,257,260,260,'blue','slate','shale'),.88);
}

function whip(b){
  b.wash('M246 249 Q254 318 236 379 Q210 439 208 475 Q214 438 239 379 Q257 321 261 252Z',
    flow(250,247,211,433,'flint','shale','warm'),.94);
  lines(b,[[1.9,'coal',.84,254,264,254,308,247,344,238,379],
    [1.5,'warm',.99,238,377,225,413,213,440,208,473]]);
}

LivingInk.registerSubject({
  id:'manta',name:'Reef Manta',kind:'fauna',group:'Swimmers',archetype:'rayGlide',
  summary:'Indigo wings fold in a travelling wave above a trailing whip tail',
  spec:{center:[253,234],heading:-Math.PI/2,nose:[253,83],tail,span:218,ridges},
  labels:{tail:'Whip tail',fin0:'Left pectoral disc',fin1:'Right pectoral disc',body:'Ivory shoulders and rolled horns'},
  layers:{tail:whip,fin0:b=>wing(b,-1),fin1:b=>wing(b,1),body}
});
