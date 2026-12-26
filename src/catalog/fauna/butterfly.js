import { LivingInk } from '../../core/registry.js';
import { flow, lines, stains, tufts } from '../watercolor.js';
import { wingSide } from '../wing-side.js';

function hindWing(b,right){
  const {x,path,stroke,lines,sign}=wingSide(b,right);
  const wing=path('M247 157 Q139 177 117 246 Q107 267 111 276 Q125 279 122 295 Q138 301 135 314 Q151 317 151 334 Q165 334 137 386 Q126 422 123 413 C118 397 144 365 144 350 Q158 340 166 351 Q175 343 184 355 Q194 346 199 358 C205 352 200 327 216 323 Q228 322 229 305 L236 223Z');
  const honey=flow(x(153),197,x(205),302,'straw','cream','vellum','wheat');
  b.wash(wing,honey,.93,.78);
  b.clip(wing,()=>{
    stains(b,[[x(187),226,28,58,sign*.31,['cream','buff','rice'],.55],
      [x(184),274,33,23,sign*.6,['straw','vellum','rice'],.69]]);
    b.group('Soft veins beneath the blue scales',.68,()=>{
      for(const [u,y,k,v,a,z] of [[185,204,166,213,116,245],[185,206,163,236,121,271],
        [196,203,175,243,142,292],[213,205,183,248,164,307],[225,212,205,278,186,308],
        [230,217,217,245,204,311],[229,209,221,258,224,290]]){
        stroke(6.2,'buff',.32,244,162,u,y,k,v,a,z);
        stroke(2.17,'stone',.74,244,162,u,y,k,v,a,z);
        stroke(1.8,'rice',.79,244,162,u+3,y,k+2,v,a+3,z);
      }
      stroke(2.7,'warm',.78,178,212,177,246,182,251,197,241);
    },'stagger');
    b.wash(path('M239 158 Q184 187 141 219 L164 238 137 240 Q145 251 139 255 Q157 248 159 268 Q172 263 174 280 Q182 275 187 290 Q198 282 205 301 L205 336 227 331 211 373 111 413 89 234Z'),
      flow(x(148),216,x(188),348,'warm','coal','flint','coal','warm'),.88,.84);
    b.wash(path('M229 277 C209 268 221 219 241 171 L248 234Z'),
      flow(x(234),195,x(223),275,'warm','ash',['dove',.17]),.86);
    b.group('Cobalt crescents',.63,()=>{
      const marks=[[138,245,.69],[145,265,.54],[161,280,.33],[178,295,.16],[194,305,-.22]];
      for(const [u,y,a] of marks){
        const z=-sign*a;
        b.lobe(x(u),y,7.4,13.6,z,'slate',.95,.22);
        b.lobe(x(u-2),y+1,5.9,8.1,z,'river',.61,.41);
        b.lobe(x(u-1),y-5,5.9,6.4,z,'periwinkle',.7,.22);
        for(let i=0;i<12;i++){
          b.dot(x(u-5+10*b.r()),y-7+17*b.r(),.6+b.r(),1,i%3?'haze':'blue',.58);
        }
      }
    },'stagger');
    b.group('Lemon windows at the scallops',.53,()=>{
      for(const [u,y,a,k] of [[120,249,-.49,.82],[118,272,-.42,.92],[130,292,-.63,.97],
        [144,309,-.39,.92],[157,325,-.39,.93],[167,341,-.21,1],[187,343,.27,1]]){
        const c=Math.cos(a),s=Math.sin(a);
        const p=(i,j)=>[x(u+k*(c*i-s*j)),y+k*(s*i+c*j)];
        b.wash('M'+p(-9,3)+' Q'+[...p(-2,-24),...p(10,1)]+' Q'+[...p(3,-5),...p(-9,3)]+'Z','cream',.99);
        b.stroke([...p(-9,3),...p(-2,-9),...p(7,-7),...p(10,2)],2,'straw',.81);
      }
    });
    b.lobe(x(214),305,11,17,.31*sign,'warm',.94,.17);
    b.lobe(x(214),305,9.7,12.4,.4*sign,'flint',.93,.17);
    b.lobe(x(214),301,7.7,6.8,.2*sign,'periwinkle',.99,.24);
    b.lobe(x(214),310,9.1,9.8,.33*sign,flow(x(208),305,x(222),317,'rust','poppy','sienna'),.99,.11);
    b.dot(x(217),317,4,2,'cream',.98,-.25);
  });
  // The long fork grows from a single scallop on the hindwing.
  const tail=path('M139 309 Q166 326 139 369 Q115 408 125 414 C136 414 129 365 169 345 L167 341 Q144 345 154 329Z');
  b.wash(tail,flow(x(153),332,x(124),411,'warm','coal','warm'),.91,.77);
  lines([[3.1,'coal',.89,159,346,138,355,135,399,123,414],
    [2.4,'straw',.83,177,346,148,337,143,375,127,399],
    [2.2,'warm',.64,240,180,223,239,238,293,224,318],
    [2.6,'warm',.84,119,245,108,267,112,274,121,284]]);
}

function foreWing(b,right){
  const {x,path,stroke,lines,sign}=wingSide(b,right);
  const shape=path('M248 153 C193 112 60 59 22 104 Q14 116 25 128 Q23 133 39 145 Q39 157 56 167 Q62 181 73 187 Q84 203 96 208 Q107 223 122 227 Q139 230 161 220 L242 178Z');
  b.wash(shape,flow(x(126),90,x(101),223,'straw','cream','cream','vellum','wheat'),.95,.67);
  b.clip(shape,()=>{
    stains(b,[[x(139),165,48,28,.37*sign,['cream','rice','straw'],.73,17],
      [x(187),188,38,13,.71*sign,['mist','straw','wheat'],.56],[x(105),121,29,13,.24*sign,['wheat','rice'],.52]]);
    b.wash(path('M243 144 Q198 105 179 118 L183 133 180 137 186 140 179 144 Q181 155 190 158 L186 165 192 167 187 171 194 181 196 193 239 176Z'),
      flow(x(180),152,x(238),165,'warm','ash','coal'),.91,.71);
    b.group('Veins narrowing into the thorax',.53,()=>{
      for(const [a,y,u,v,z,h,w] of [[205,128,132,103,40,98,3.4],[188,130,107,88,41,116,3.1],
        [192,142,126,97,55,141,3.7],[177,154,147,109,73,161,3.4],
        [151,152,131,119,95,183,3.8],[201,138,146,178,106,202,3.4],
        [202,176,180,180,130,222,2.7]]){
        stroke(w*1.77,'buff',.31,247,162,a,y,u,v,z,h);
        stroke(w,'warm',.84,247,162,a,y,u,v,z,h);
      }
      stroke(2.2,'warm',.83,107,136,141,129,166,163,249,154);
      stroke(2.48,'warm',.67,133,140,117,146,116,174,90,185);
    },'stagger');
    const edge=path('M7 83 L234 82 241 148 Q136 91 43 96 L49 107 Q64 105 65 120 Q76 119 81 136 Q94 137 92 151 Q105 153 105 170 Q119 171 115 187 Q129 191 130 207 Q148 206 155 220 L138 248 12 185Z');
    b.wash(edge,flow(x(69),83,x(87),219,'warm','coal','warm','coal','warm'),.87);
    for(const p of [
      'M59 86 Q87 91 80 112 Q71 119 54 111Z',
      'M92 91 L111 93 Q110 106 102 111 L97 123 84 122 Q75 114 94 112 L91 105Z',
      'M116 97 L135 101 Q134 110 124 115 L124 119 127 126 118 138 Q96 135 113 122 L111 115 Z',
      'M149 105 L164 110 160 118 163 124 154 126 152 143 144 147 137 138 140 122Z'
    ])b.wash(path(p),'coal',.79,.74);
    b.group('Pale spots inside the margin',.55,()=>{
      for(const [u,y,w,h,a] of [[34,111,4.5,6,.82],[50,123,5,7,.76],[63,139,5,7,.67],[77,156,5,7,.71],
        [89,173,5,7,.69],[102,189,5,7,.66],[115,205,5,7,.66],[126,217,5,7,.64]]){
        b.lobe(x(u),y,w,h,-a*sign,'cream',.96,.15);
        b.stroke([x(u-6),y+7,x(u-5),y+2,x(u+1),y-4,x(u+9),y-5],1.2,'wheat',.51);
        b.stroke([x(u-9),y+9,x(u-9),y-7,x(u+9),y-4,x(u+16),y-11],1.97,'coal',.74);
        b.stroke([x(u+3),y+4,x(u+18),y+7,x(u+13),y-5,x(u+28),y-7],1.9,'ink',.85);
      }
    });
    b.group('Dust the wing margins',.57,()=>{
      for(let j=0;j<130;j++){
        const u=26+174*b.r(),y=73+b.r()*155;
        b.lobe(x(u),y,1+1.6*b.r(),1+b.r(),b.r(),'ash',.14,.51);
      }
    });
  });
  lines([[4.1,'coal',.79,22,104,61,61,190,114,248,153],
    [2.2,'mist',.84,26,104,61,70,187,118,245,156],
    [2.5,'warm',.78,119,226,143,235,182,214,244,177]]);
}

function body(b){
  const shape='M244 121 Q253 114 263 121 C267 158 274 210 253 264 C235 225 236 173 244 121Z';
  b.wash(shape,flow(240,186,267,190,'warm','coal','warm','coal','ash'),.93);
  b.clip(shape,()=>{
    for(let j=0;j<8;j++){
      const y=185+j*9;
      b.stroke([236,y,245,y+10,253,y+20,268,y],4,'stone',.82);
      b.stroke([235,y,244,y+10,253,y+18,268,y-1],2.3,'ink',.67);
    }
    b.lobe(253,171,8.5,25,.06,'coal',.97,.32);
    b.stroke([253,128,252,151,258,170,253,198],3.2,'stone',.86);
  });
  for(const d of [-1,1]){
    const p=(n,v)=>[253+n*d,v];
    const angle=d*.57;
    b.stroke([...p(4,128),...p(12,104),...p(39,97),...p(51,67)],1.86,'coal',.98);
    b.lobe(...p(48,72),2.67,8.8,angle,'coal',.97,.21);
    b.dot(...p(8,130),4.1,5.3,b.opts.dark?'paper':'coal',1,angle);
    b.dot(...p(7,127),1.6,1.3,'dove',.95);
    b.stroke([...p(2,129),...p(9,146),...p(14,145),...p(12,201)],5.9,'buff',.94);
    b.stroke([...p(3,135),...p(7,139),...p(9,162),...p(11,177)],2.8,'cream',.94);
    tufts(b,'Silk following the body',[[...p(11,157),...p(13,192),7*d,31,2.3,['ash','warm','smoke'],19,.86],
      [...p(14,182),...p(17,205),5*d,27,1.58,['warm','dove'],14,.74]]);
  }
  lines(b,[[1.8,'chalk',.86,242,133,239,161,243,179,247,185],
    [1.8,'dove',.88,263,142,267,160,264,183,260,191]]);
}

LivingInk.registerSubject({
  id:'butterfly',name:'Swallowtail Butterfly',kind:'fauna',archetype:'hingedFlitter',group:'Flitterers',
  summary:'Ochre panes between ink veins, with blue crescents and two scarlet eyespots',
  spec:{center:[253,203],axis:[[253,127],[253,153],[253,170],[253,203],[253,259]],buzz:8.3,feet:[253,163],
    hinge:{sweep:.1,lag:.29,maxFold:1.27},perchSweep:.09,
    wings:[[[244,155],[19,115]],[[262,155],[487,115]],[[244,172],[111,273]],[[262,172],[395,273]]]},
  labels:{wing0:'Left forewing',wing1:'Right forewing',wing2:'Left tail and eyespot',wing3:'Right tail and eyespot',body:'Clubbed feelers and striped thorax'},
  layers:{wing2:b=>hindWing(b,false),wing3:b=>hindWing(b,true),wing0:b=>foreWing(b,false),wing1:b=>foreWing(b,true),body}
});
