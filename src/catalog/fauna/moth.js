import { LivingInk } from '../../core/registry.js';
import { bloom } from '../marks.js';

function wing(b,right,hind){
  // Mirror the control points, leaving each side its own paper grain.
  const x=u=>right?506-u:u;
  const pts=(...a)=>a.map((n,i)=>i%2?n:x(n));
  const path=d=>d.replace(/(\d+) (\d+)/g,(_,u,v)=>x(+u)+' '+v);
  const stroke=(w,c,a,...p)=>b.stroke(pts(...p),w,c,a,.62);
  const shape=path(hind
    ?'M250 233 C188 186 100 201 90 261 Q87 283 104 296 Q101 309 119 319 C154 355 125 416 87 457 C125 444 149 421 154 390 C164 376 169 354 167 337 Q186 344 198 324 Q218 327 223 301 Q245 295 250 233Z'
    :'M249 224 C199 146 122 104 46 89 Q28 85 37 106 C46 131 40 144 49 155 Q46 165 55 174 Q48 192 69 206 Q68 224 91 232 Q103 253 132 250 C175 270 222 246 249 224Z');
  b.wash(shape,'sage',.87,1.12);
  b.clip(shape,()=>{
    b.wash(shape,'ice',.25,.8);
    bloom(b,x(207),229,56,44,0,'jade',.92);
    bloom(b,x(122),hind?288:165,69,44,0,'snow',.79);
    bloom(b,x(97),hind?311:132,36,21,0,'buff',.4);
    if(hind){
      stroke(33,'jade',.75,128,293,184,355,131,435,86,463);
      stroke(10,'blossom',.7,144,312,183,373,123,439,94,456);
      stroke(5,'snow',.9,136,304,170,348,143,419,90,455);
      // A twist exposes the pale underside of each trailing ribbon.
      b.wash(path('M131 310 C161 351 166 387 89 457 Q164 412 154 355Z'),'teal',.79);
      b.wash(path('M131 311 Q174 360 139 418 Q171 385 167 335Z'),'sage',.83);
      stroke(2.8,'buff',.96,127,311,164,336,175,390,87,458);
      stroke(2.2,'snow',.76,149,327,181,380,140,410,119,433);
      stroke(12,'moss',.43,100,258,140,276,198,324,225,276);
    }else{
      b.wash(path('M26 84 Q157 93 251 224 Q123 105 28 113Z'),'rust',.69);
      stroke(13,'blossom',.59,35,99,103,100,194,161,247,224);
      stroke(4,'buff',.94,43,107,125,114,196,177,249,224);
      stroke(9,'moss',.39,51,120,81,216,137,227,201,234);
      stroke(3,'teal',.86,66,98,96,125,106,170,143,184);
      stroke(1.8,'snow',.87,66,98,96,129,106,174,143,188);
    }
    const tips=hind?[[91,268],[103,296],[122,318],[161,337],[196,327],[221,304],[235,279]]
      :[[38,111],[49,153],[56,175],[69,206],[88,233],[132,253],[176,257]];
    for(const [u,v] of tips){
      const a=(u+240)*.5,h=hind?240:204;
      b.group('Draw a vein through the wash',.18,()=>{
        stroke(7,'jade',.19,246,226,a,h,u+25,v-6,u,v);
        stroke(1.7,'teal',.72,246,226,a,h,u+25,v-6,u,v);
        stroke(1.3,'snow',.83,238,226,a,h+3,u+21,v-2,u,v);
        b.lobe(x(u),v,13,9,0,'blossom',.39);
      });
    }
    // Arched submarginal lunules and small breaks in the fringe.
    b.group('Scallops and powder scales',.42,()=>{
      for(let i=1;i<tips.length;i++){
        const [ax,ay]=tips[i-1],[cx,cy]=tips[i],mx=(ax+cx)/2,my=(ay+cy)/2;
        stroke(4.8,'blossom',.57,ax+2,ay-4,mx+4,my+5,mx+4,my+5,cx+2,cy-4);
        stroke(2.4,'snow',.92,ax+4,ay-7,mx+6,my+2,mx+6,my+2,cx+4,cy-7);
        for(let j=0;j<8;j++){
          const t=b.r();
          const px=ax+(cx-ax)*t,py=ay+(cy-ay)*t;
          stroke(1.35,'teal',.77,px+13,py-9,px+16,py-6,px+17,py-10,px+24,py-11);
        }
      }
    });
    if(hind) stroke(5,'gold',.73,88,272,118,312,190,352,229,276);
    else stroke(6,'gold',.6,41,144,70,229,102,254,213,239);
    b.group('Powder along the fringe',.22,()=>{
      for(let i=0;i<54;i++){
        const [u,v]=tips[i%tips.length];
        b.dot(x(u+b.r()*24),v-b.r()*18,1+b.r(),.93,i%3?'snow':'rust',.54);
      }
    });
  });
  if(!hind) stroke(6,'bark',.95,246,220,199,146,122,104,43,89);
  else stroke(3,'jade',.96,168,335,175,376,146,437,87,457);
  const u=hind?166:142,v=hind?279:186,r=hind?18:15,a=(right?-1:1)*(hind?-.5:.52);
  b.group('A crescent of gold',.32,()=>{
    b.dot(x(u),v,r+3,r*.78,'rust',.92,a);
    b.dot(x(u),v-2,r,r*.74,'amber',1,a);
    b.dot(x(u),v-4,r*.86,r*.56,'coal',.99,a);
    b.dot(x(u+2),v-2,r*.58,r*.41,'ice',1,a);
    b.dot(x(u+3),v-3,r*.41,r*.31,'snow',1,a);
    b.dot(x(u-7),v-7,2,2,'snow');
    for(let j=0;j<25;j++){
      const q=b.r()*Math.PI*2;
      const dx=Math.cos(q)*(r+2),dy=Math.sin(q)*r*.82;
      const angle=right?-a:a;
      b.dot(x(u+dx*Math.cos(angle)-dy*Math.sin(angle)),v+dx*Math.sin(angle)+dy*Math.cos(angle),
        .58+1.2*b.r(),.82,j%3?'gold':'buff',.86);
    }
  });
}

function body(b){
  for(const s of [-1,1]){
    for(const d of [0,16,32]){
      b.stroke([253+s*9,187+d,253+s*(28+d*.25),189+d,253+s*11,210+d,253+s*26,232+d],2.8,'bark',.91);
    }
    b.group('Combed antenna',.33,()=>{
      for(let i=0;i<20;i++){
        const t=i/20,x=253+s*(5+58*t),y=178-105*t+31*t*t;
        const w=14*Math.sin(Math.PI*t);
        const l=w*(.84+b.r()*.23);
        b.stroke([x-s*l,y-l*.8,x,y,x+s*l*.5,y+4,x+s*l,y+l*1.6],2.6,'gold',.84,.72);
        b.stroke([x-s*l,y-l*.71,x,y,x+s*l*.5,y+4,x+s*l,y+l*1.43],1.1,'bark',.92,.47);
      }
      b.stroke([253+s*5,178,253+s*24,143,253+s*43,118,253+s*63,104],3,'bark',.97);
    });
  }
  b.wash('M236 217 Q229 284 253 319 Q276 281 270 217Z','buff',.94);
  for(let i=0;i<6;i++){
    const y=242+12*i,w=18-i*1.8;
    b.stroke([253-w,y,249,y+14,260,y+11,253+w,y],10,'snow',.88,.72);
    b.stroke([253-w,y,245,y+9,261,y+9,253+w,y],1.8,'warm',.74);
  }
  b.dot(253,182,15,16,'bark');
  for(const x of [240,266]){
    b.dot(x,180,6,8,'gold');
    b.dot(x,180,5,7,b.opts?.dark?'paper':'ink');
    b.dot(x-2,178,1.8,1.4,b.opts?.dark?'ink':'snow');
  }
  b.lobe(253,211,21,38,0,'snow',1,.09);
  bloom(b,247,208,14,27,0,'buff',.65);
  b.group('Comb the silken ruff',.42,()=>{
    for(let i=0;i<92;i++){
      const x=235+36*b.r(),y=182+b.r()*47;
      const end=x+(x-253)*(.12+b.r()*.48);
      b.stroke([x,y,x-3,y+6,end,y+13,end,y+16+10*b.r()],2+b.r()*4,i%5?'snow':'buff',.84,.94);
      if(i%3===0) b.stroke([x,y,x,y+5,end-2,y+11,end,y+13+10*b.r()],1.2,'warm',.68,.72);
    }
  });
}

LivingInk.registerSubject({
  id:'moth',name:'Luna Moth',kind:'fauna',archetype:'hingedFlitter',group:'Flitterers',
  summary:'Broad hinged watercolor wings drifting through dusk',
  spec:{center:[253,234],axis:[[253,177],[253,211],[253,235],[253,270],[253,316]],buzz:6.4,
    wings:[[[244,220],[42,93]],[[262,220],[464,93]],[[244,237],[100,292]],[[262,237],[406,292]]]},
  labels:{wing0:'Left jade forewing',wing1:'Right jade forewing',wing2:'Left trailing ribbon',
    wing3:'Right trailing ribbon',body:'Silken mantle and plumes'},
  layers:{wing2:b=>wing(b,false,true),wing3:b=>wing(b,true,true),wing0:b=>wing(b,false,false),wing1:b=>wing(b,true,false),body}
});
