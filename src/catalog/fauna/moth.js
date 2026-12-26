import { LivingInk } from '../../core/registry.js';
import { flow, pool, stains, lines, tufts } from '../watercolor.js';
import { wingSide } from '../wing-side.js';

function ocellus(b,right,hind){
  const {x,sign,stroke}=wingSide(b,right);
  const u=hind?205:149,v=hind?218:121,w=hind?13.7:10.4,h=hind?16:12.4;
  const angle=sign*(hind?.21:-.37);
  b.group('A window edged in mulberry and gold',.46,()=>{
    b.lobe(x(u),v,w+1.1,h+1.1,angle,flow(x(u),v-h,x(u),v+h,'wine','warm','straw'),.91,.09);
    b.dot(x(u-1),v+2,w*.84,h*.87,'straw',.97,angle);
    b.dot(x(u-1),v+3,w*.71,h*.7,'wheat',.94,angle);
    b.dot(x(u),v+4,w*.5,h*.6,'rice',.96,angle);
    b.dot(x(u-2),v+6,w*.41,h*.44,'vellum',.87,angle);
    stroke(4.7,'wine',.96,u-w*.9,v-4,u-w*.44,v-h-4,u+w*.88,v-h+3,u+w*.9,v-1);
    stroke(1.9,'rice',.91,u-w*.77,v+1,u-w*.57,v-h*.6,u+w*.56,v-h*.41,u+w*.57,v+1);
  },'bloom',()=>[x(u),v]);
}

function hindWing(b,right){
  const {path,x,lines,stroke,sign}=wingSide(b,right);
  const lower=path('M242 117 Q192 127 150 181 Q121 220 121 236 Q119 249 134 257 Q139 273 157 274 Q167 290 180 281 Q206 286 218 299 C237 316 226 355 207 382 C186 412 179 452 201 469 Q190 448 207 421 C203 404 222 400 228 382 C248 343 252 208 242 117Z');
  const along=flow(x(232),128,x(211),465,'celadon','mint','celadon','mint','vellum');
  b.wash(lower,along,.84,.64);
  b.clip(lower,()=>{
    b.wash(path('M116 254 Q209 211 235 125 L267 143 189 495 209 348 Q238 278 171 270Z'),
      flow(x(245),191,x(187),258,'sage',['mint',.32]),.59);
    stains(b,[[x(167),235,33,31,sign*.44,['celadon','mint','vellum'],.55],
      [x(224),241,14,61,sign*.11,['mint','ice','sage'],.48],[x(190),202,43,19,sign*(-.91),['sage','celadon','lichen'],.57],
      [x(208),380,8,28,sign*.41,['straw','mint','vellum'],.62]]);
    b.group('Veins through the hindwing',.53,()=>{
      for(const [u,y,a,v,z,h] of [[198,168,138,226,122,243],[195,177,155,238,143,269],
        [215,158,179,232,164,282],[218,159,186,239,183,283],[226,172,189,254,218,301],
        [235,191,222,259,229,333],[251,183,239,258,236,367]]){
        stroke(2.9,'rice',.41,241,132,u,y,a,v,z,h);
        stroke(1.66,'lichen',.39,240,132,u-3,y,a-3,v,z-2,h);
      }
    },'stagger');
    lines([[8,'vellum',.71,173,279,234,273,241,333,191,410],
      [2.3,'lichen',.71,242,187,258,323,211,390,191,427],
      [5.6,'straw',.48,135,264,152,281,181,267,214,298],
      [3.6,'rice',.71,230,244,221,312,261,312,199,399],
      [2,'buff',.6,205,389,209,425,179,430,202,469]]);
  });
  lines([[2.3,'straw',.93,122,233,115,253,139,260,143,270],
    [3.6,'straw',.83,140,267,157,274,167,290,187,281],
    [2.8,'straw',.82,180,281,231,287,241,320,216,372],
    [2.5,'buff',.67,214,374,190,417,181,431,201,469],
    [1.8,'lichen',.66,242,180,252,359,210,368,204,421]]);
  ocellus(b,right,true);
}

function foreWing(b,right){
  const {path,x,stroke,lines,sign}=wingSide(b,right);
  const blade=path('M242 98 C163 91 124 80 74 100 Q31 117 23 145 Q18 161 37 166 Q63 174 78 192 Q112 226 142 219 C179 211 221 142 242 107Z');
  b.wash(blade,flow(x(216),99,x(136),217,'sage','celadon','mint','mint','wheat'),.98,.75);
  b.clip(blade,()=>{
    stains(b,[[x(59),140,31,15,sign*(-.59),['mint','rice','celadon'],.65],
      [x(113),166,33,29,sign*.46,['mint','sage','vellum'],.57,19],
      [x(175),157,27,47,sign*.5,['mint','sage','celadon'],.67,16],
      [x(188),118,51,13,sign*(-.24),['sage','celadon','mint'],.57]]);
    const panels=[
      ['M232 106 Q78 86 24 145 Q83 105 232 106Z','sage',.64],
      ['M223 107 Q83 93 41 174 Q94 128 223 107Z','vellum',.53],
      ['M224 109 Q91 140 87 209 Q131 156 224 109Z','rice',.26],
      ['M226 108 Q140 171 120 219 Q164 154 226 108Z','sage',.39],
      ['M237 111 Q208 160 157 215 Q218 128 237 111Z','jade',.18],
      ['M86 211 Q147 244 214 134 C199 206 157 247 86 211Z','rice',.75]
    ];
    for(const [p,pigment,alpha] of panels)b.wash(path(p),pigment,alpha,.32);
    b.group('Branch the fine green veins',.66,()=>{
      for(const [a,y,u,v,z,h] of [[147,106,57,97,18,153],[114,114,81,123,37,168],
        [159,114,91,130,53,176],[140,121,100,169,69,186],[163,117,114,161,89,208],
        [190,126,126,184,109,218],[192,138,168,188,135,223],[223,126,180,194,158,222]]){
        stroke(2.9,'rice',.32,232,104,a,y,u,v,z,h);
        stroke(1.43,'lichen',.36,232,106,a,y+3,u,v+3,z+2,h+1);
      }
    },'stagger');
    b.wash(path('M12 148 Q32 64 154 76 L255 86 248 111 C157 99 70 77 12 148Z'),
      flow(x(28),128,x(216),93,'warm','mauve','mauve','wine'),.87);
    lines([[4.2,'straw',.92,20,151,47,179,62,161,102,212],
      [4.2,'vellum',.81,81,195,131,235,162,206,186,172],
      [1.86,'warm',.79,149,119,147,103,161,103,176,100]]);
  });
  lines([[2.1,'wine',.64,35,123,69,89,134,82,219,97],
    [2.2,'wine',.71,40,124,81,89,132,91,199,104],
    [2.8,'straw',.87,28,130,9,175,44,154,80,193],
    [3.9,'straw',.85,59,176,83,195,105,228,143,219],
    [2.4,'lichen',.83,126,219,176,225,213,146,238,116]]);
  ocellus(b,right,false);
}

function plume(b,right){
  const {x,stroke,path}=wingSide(b,right);
  b.group('Comb the antenna',.48,()=>{
    b.wash(path('M250 91 Q210 68 203 38 Q241 44 250 91Z'),'straw',.54,.35);
    for(let i=0;i<18;i++){
      const t=(i+.4)/18,u=205+44*t,v=40+41*t+6*t*t;
      const size=Math.sin(Math.PI*t)**.54;
      for(const d of [-1,1]){
        const z=u-10*size-6*d*size,h=v-7*size+8*d*size;
        stroke(.84+.52*b.r(),'buff',.81,u,v,u-4,v-1,z,h+2,z,h);
      }
    }
    stroke(1.83,'stone',.87,249,89,242,73,222,58,204,39);
    b.dot(x(247),86,1.9,3.8,'warm',.79);
  });
}

function body(b){
  plume(b,false);plume(b,true);
  b.wash('M238 106 Q228 151 248 211 L253 234 Q257 212 268 154 L268 107Z',
    flow(236,107,271,112,'dove','rice','frost','mist'),.99);
  b.group('Satin abdominal chevrons',.53,()=>{
    for(let j=0;j<10;j++){
      const y=129+j*11,r=14-j;
      b.stroke([253-r,y,253-r*.47,y+2,250,y+8,253,y+10],5-j*.34,'mist',.53);
      b.stroke([253,y+10,258,y+4,253+.6*r,y+3,253+r,y],4.8-j*.33,'stone',.42);
    }
  });
  b.lobe(253,107,19,25,-.11,'mist',.92,.2);
  b.lobe(252,115,14,20,0,'rice',.98,.16);
  b.lobe(253,87,10,6,0,'stone',.9);
  lines(b,[[6,'wine',.8,212,103,231,100,247,93,253,96],
    [6,'wine',.83,253,96,263,93,276,103,295,103]]);
  for(const d of [-1,1]){
    b.dot(253+d*19,95,3.5,5.1,b.opts.dark?'paper':'coal',.93,-d*.3);
    tufts(b,'Silken white collar',[
      [253,98,253+d*19,100,9*d,26,6,['rice','wheat','mist','pearl'],17,.96],
      [253+d*6,116,253+d*15,137,3*d,22,3,['rice','dove','pearl'],11,.86],
      [253+d*3,127,253+d*10,159,1*d,19,2.7,['rice','pearl'],19,.91]]);
    b.stroke([253+d*12,88,253+d*18,85,253+d*22,80,253+d*26,81],3,'warm',.88);
  }
}

LivingInk.registerSubject({
  id:'moth',name:'Luna Moth',kind:'fauna',archetype:'hingedFlitter',group:'Flitterers',
  summary:'Celadon wings, translucent windows, combed antennae and two long tapering streamers',
  spec:{center:[253,231],axis:[[253,89],[253,108],[253,132],[253,189],[253,254]],buzz:6.4,
    hinge:{sweep:.056,lag:.33,maxFold:1.24,trails:[
      [[243,133],[229,253],[233,315],[223,376],[199,416],[193,451],[201,469]],
      [[263,133],[277,253],[273,315],[283,376],[307,416],[313,451],[305,469]]
    ]},perchSweep:.055,
    wings:[[[237,104],[23,145]],[[269,104],[483,145]],[[243,133],[122,237]],[[263,133],[384,237]]]},
  labels:{wing0:'Left celadon forewing',wing1:'Right celadon forewing',wing2:'Left trailing ribbon',
    wing3:'Right trailing ribbon',body:'Silken mantle and plumes'},
  layers:{wing2:b=>hindWing(b,false),wing3:b=>hindWing(b,true),wing0:b=>foreWing(b,false),wing1:b=>foreWing(b,true),body}
});
