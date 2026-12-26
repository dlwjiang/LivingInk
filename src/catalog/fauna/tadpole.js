import { LivingInk } from '../../core/registry.js';
import { spline } from '../../core/math.js';
import { flow, pool, lines, stains } from '../watercolor.js';

const spine=spline([[425,96],[371,125],[307,177],[229,250],[139,305],[83,364],[78,407],[89,427]],12);

function body(b){
  // Both lobes are almost unpainted. The muscle that runs between them
  // fades from charcoal into the transparent whip at the tip.
  const membrane='M306 152 C279 180 201 196 146 257 C85 322 57 375 89 427 C55 367 129 332 205 306 Q267 290 296 222 L327 185Z';
  b.wash(membrane,flow(277,170,120,357,'stone','mist','pearl','dove'),.54,.64);
  b.clip(membrane,()=>{
    stains(b,[[246,226,67,21,-.71,['ash','mist','pearl'],.44],[191,289,72,22,-.4,['mist','flax','paper'],.51,18],
      [122,308,37,13,-.97,['dove','paper'],.39],[282,208,31,21,-.93,['smoke','ash'],.57]]);
    b.wash('M65 366 Q92 320 158 272 Q239 211 313 176 Q267 251 178 298 Q125 325 65 397Z',
      flow(297,205,122,322,['paper',.08],'rice','pearl'),.63);
    b.group('Dry flecks in the membrane',.36,()=>{
      for(let i=0;i<64;i++){
        const x=94+210*b.r(),y=355-.73*(x-90)+(b.r()-.5)*80;
        b.lobe(x,y,2+7*b.r(),1+4*b.r(),-.48,b.r()<.54?'rice':'ash',.09+.25*b.r(),.54);
      }
    });
  });
  lines(b,[[1.4,'smoke',.3,82,405,52,334,160,224,222,203],
    [1.7,'ash',.32,185,226,232,189,281,188,310,143],
    [1.5,'ash',.31,108,356,162,289,243,321,287,241],
    [2.1,'warm',.25,225,300,278,281,291,212,316,192]]);
  b.lobe(372,88,11,8,-.39,'warm',.82,.18);
  const mantle='M268 176 C267 132 344 72 403 82 Q445 83 420 130 Q397 192 332 201 L309 201 L277 231Z';
  b.wash(mantle,flow(310,106,379,191,'ash','warm','ash','flax'),.95,.75);
  b.clip(mantle,()=>{
    stains(b,[[353,120,69,19,-.59,['coal','ash','warm'],.91,24],
      [329,153,61,23,-.63,['ink','warm','coal'],.93,27],[391,106,37,21,-.34,['coal','bark','warm'],.86],
      [375,164,52,12,-.59,['warm','stone','mist'],.68,18],[337,191,34,13,-.35,['flax','pearl','mist'],.72],[371,174,18,12,-.5,['warm','buff','ash'],.47]]);
    b.wash('M279 196 Q292 147 313 147 L307 137 Q347 124 331 109 Q370 98 387 111 L401 126 Q364 140 362 159 L334 153 L300 185Z',
      pool(339,142,64,'ink','coal',['warm',.09]),.67);
    b.group('Granulation at the waterline',.47,()=>{
      for(let j=0;j<117;j++){
        const x=269+b.r()*161,y=85+b.r()*113;
        const light=(y-134)*.76+(x-352)*.57>24;
        b.lobe(x,y,1+6*b.r(),1+4*b.r(),-.63,light?j%3?'mist':'warm':j%2?'coal':'ash',.12+.37*b.r(),.51);
      }
    });
    lines(b,[[5,'mist',.25,275,159,299,117,366,86,391,84],
      [7,'paper',.34,306,185,325,211,380,173,406,144],[4,'coal',.49,307,180,352,164,367,153,380,128]]);
  });
  b.wash('M333 139 Q252 221 186 260 Q45 348 87 426 C64 386 106 326 190 273 Q250 232 305 191 Q328 169 347 156Z',
    flow(323,163,84,396,'coal','smoke','mist'),.81);
  lines(b,[[12,flow(328,156,186,267,'coal',['ash',.24]),.92,340,144,303,193,239,239,191,266],
    [2.7,'warm',.58,333,139,264,216,192,252,135,296],
    [2.8,'warm',.59,286,205,231,250,160,282,107,339],
    [2.4,'pearl',.61,320,138,300,162,272,192,232,217],
    [1.8,'ash',.66,187,262,94,322,58,364,89,427],
    [2.3,'warm',.69,325,202,392,204,431,120,431,103]]);
  stains(b,[[324,169,30,14,-.68,['coal','ink','warm'],.73],[287,193,17,9,-.57,['ash','stone','warm'],.62],
    [383,127,24,16,-.41,['warm','coal','ink'],.63],[342,178,14,8,-.32,['stone','warm'],.63]]);
  const black=b.opts.dark?'paper':'ink';
  b.dot(400,110,17,16,pool(401,109,17,black,b.opts.dark?'snow':'coal',['warm',.12]),.96);
  b.dot(400,110,9.8,9.1,'mist',.79,-.52);
  b.dot(400,110,8.1,7.6,black,1,-.48);
  b.dot(403,107,2.1,1.4,b.opts.dark?'ink':'snow',.93,.22);
}

LivingInk.registerSubject({
  id:'tadpole',name:'Ink Tadpole',kind:'fauna',archetype:'spineWave',group:'Swimmers',
  summary:'Mottled ink-drop swimmer with a translucent tail and a single dark axial stroke',
  spec:{center:[252,243],heading:-.57,spine,anchorIdx:4,eye:[400,110],anchors:{tail:[89,427,'body']}},
  labels:{body:'Ribbon fin, ink drop and eye'},layers:{body}
});
