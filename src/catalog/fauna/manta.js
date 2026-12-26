import { LivingInk } from '../../core/registry.js';
import { spline } from '../../core/math.js';
import { bloom, strokes, eye } from '../marks.js';

const tail=spline([[253,274],[251,335],[246,384],[260,429],[289,464]],10);
const ridges=[-1,1].map(d=>[[42,189],[94,193],[142,207],[194,216],[227,212]].map(([x,y])=>[253+d*x,y]));

function wing(b,d){
  const p=(u,v)=>[253+d*u,v];
  const silk='M'+p(32,143)+' C'+p(95,173)+' '+p(145,167)+' '+p(227,212)
    +' Q'+p(190,213)+' '+p(143,249)+' Q'+p(72,303)+' '+p(32,285)
    +' L'+p(15,228)+'Z';
  b.wash(silk,'blue',.98,1.08);
  b.clip(silk,()=>{
    bloom(b,...p(108,199),71,33,d*.22,'ink',.97);
    bloom(b,...p(78,248),52,33,-.51*d,'teal',.74);
    b.wash('M'+p(54,164)+' Q'+p(120,180)+' '+p(218,210)+' Q'+p(113,192)+' '+p(65,182)+'Z','slate',.79);
    b.group('Trace rays through the pectoral disc',.4,()=>{
      for(let j=0;j<18;j++){
        const u=52+8.4*j,y=301-.0024*u*u;
        const curve=[...p(32+j*2,166+j*3),...p(.54*u,206),...p(.9*u,y-35),...p(u,y+2)];
        b.stroke(curve,2.2+b.r()*4,j%3?'slate':'ice',.19+b.r()*.16,.72);
      }
      b.stroke([...p(112,257),...p(158,240),...p(187,210),...p(226,212)],7,'ice',.66,.8);
      b.stroke([...p(36,269),...p(68,293),...p(117,258),...p(156,233)],8,'blue',.87,.62);
    });
    b.group('Scatter mineral flecks',.19,()=>{
      for(let j=0;j<42;j++){
        const x=57+118*b.r(),y=189+.16*(x-57)+26*b.r();
        b.dot(...p(x,y),1+b.r()*1.7,.61+b.r(),j%7?'slate':'ice',.2+b.r()*.43,-.25*d);
      }
    });
  });
  b.stroke([...p(35,144),...p(107,175),...p(163,172),...p(227,212)],4,'ink',.98,.6);
}

function body(b){
  const disc='M198 146 Q199 122 224 124 Q253 119 286 125 Q304 124 309 146 C356 202 334 270 288 290 L277 308 263 300 252 319 241 300 229 308 218 291 C169 261 153 203 198 146Z';
  b.wash(disc,'blue',.99);
  b.clip(disc,()=>{
    bloom(b,254,205,66,86,.08,'ink',1);
    bloom(b,226,239,32,64,-.21,'slate',.59);
    b.wash('M203 129 Q250 161 307 129 Q295 168 285 171 L268 172 Q255 196 253 229 Q250 189 235 169 L220 171Z','ink',.98);
    strokes(b,[[5,'slate',.87,210,132,247,137,268,130,303,134],
      [4,'ice',.7,252,171,242,238,252,270,249,297],[9,'ink',.84,258,185,260,240,253,273,253,312]]);
    for(const d of [-1,1]){
      const p=(u,v)=>[253+d*u,v];
      b.group('Reserve the white shoulder',.34,()=>{
        b.wash('M'+p(41,154)+' Q'+p(72,169)+' '+p(83,205)+' L'+p(62,189)+' '+p(69,210)
          +' Q'+p(52,187)+' '+p(14,176)+' Q'+p(48,177)+' '+p(41,154)+'Z','ice',.92);
        b.stroke([...p(17,176),...p(48,174),...p(59,187),...p(74,198)],6,'snow',.82,.71);
        b.stroke([...p(37,157),...p(23,158),...p(22,155),...p(21,147)],7,'slate',.8);
        b.lobe(...p(30,153),9,4,d*.33,'ink',1,.14);
        b.lobe(...p(42,230),14,28,d*.27,'blue',.53);
        for(let j=0;j<24;j++){
          const u=17+b.r()*36,v=206+b.r()*55;
          b.dot(...p(u,v),.8+1.6*b.r(),2,j%4?'ink':'ice',.6,-d*.27);
        }
      });
    }
  });
  // Rolled cephalic lobes curl inwards above the broad terminal mouth.
  for(const d of [-1,1]){
    const p=(u,v)=>[253+d*u,v];
    const horn='M'+p(43,146)+' C'+p(48,125)+' '+p(29,106)+' '+p(35,76)+' Q'+p(9,90)+' '+p(21,123)+' L'+p(28,136)+'Z';
    b.wash(horn,'blue',1);
    b.clip(horn,()=>{
      b.stroke([...p(34,76),...p(10,105),...p(39,119),...p(25,146)],10,'ice',.96);
      b.stroke([...p(36,76),...p(19,102),...p(48,125),...p(39,146)],5,'ink',.97);
    });
    eye(b,...p(51,143),5.3,d*.65);
  }
  strokes(b,[[3,'ink',.95,224,126,244,119,264,119,282,126],[1.9,'ice',.96,227,128,246,123,272,122,282,127]]);
  b.wash('M253 265 Q278 295 253 313 Q248 288 253 265Z','ink',.95);
  b.stroke([253,263,254,285,248,296,254,309],3,'slate',.92);
}

function whip(b){
  b.wash('M244 284 C255 326 227 410 284 461 C237 404 264 334 262 284Z','blue',.97);
  strokes(b,[[6,'ink',1,253,283,252,351,223,406,290,465],
    [2,'slate',.94,251,290,247,341,238,378,256,417]]);
}

LivingInk.registerSubject({
  id:'manta',name:'Reef Manta',kind:'fauna',group:'Swimmers',archetype:'rayGlide',
  summary:'Indigo wings fold in a travelling wave above a trailing whip tail',
  spec:{center:[253,244],heading:-Math.PI/2,nose:[253,123],tail,span:227,ridges},
  labels:{tail:'Whip tail',fin0:'Left pectoral disc',fin1:'Right pectoral disc',body:'Ivory shoulders and rolled horns'},
  layers:{tail:whip,fin0:b=>wing(b,-1),fin1:b=>wing(b,1),body}
});
