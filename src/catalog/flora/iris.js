import { LivingInk } from '../../core/registry.js';
import { flow, pool, stain } from '../watercolor.js';
import { blade, frame, lance, stalk, stations } from './botanical.js';

const stems=[
  stations([206,466,198,369,171,324,171,204]),
  stations([271,469,284,343,323,215,329,122]),
  stations([194,471,167,393,106,315,36,271]),
  stations([265,463,290,321,270,281,263,189]),
  stations([288,472,309,344,393,221,478,172]),
  stations([213,474,215,386,240,329,268,277]),
  stations([283,457,309,334,411,264,465,340]),
  stations([249,470,251,414,238,367,219,321])
];
const clusters=[
  {stem:0,root:stems[0].at(-1),tip:[172,143]},
  {stem:1,root:stems[1].at(-1),tip:[330,47]}
];

function spathe(b,id){
  stalk(b,stems[id],3.4,4.35,'lichen','cedar',.83);
  if(id){
    lance(b,[306,250],[302,154],17,-6,'cedar',.83);
    lance(b,[308,251],[335,178],13,-3,'lichen',.83);
    lance(b,[319,198],[336,133],19,4,'olive',.91);
  }else{
    lance(b,[183,314],[154,240],14,-5,'moss',.8);
    lance(b,[181,307],[181,236],15,5,'lichen',.79);
    lance(b,[190,371],[202,277],14,5,'cedar',.84);
  }
}
// The two outer falls turn down at their rims. Paint the thin yellow signal
// over the fold and follow its direction with two broken capillary veins.
function fall(b,f,left){
  const {path,curve,at}=f;
  const shape=path(left?
    'M1 0 Q-9 -18 -39 -16 Q-60 -18 -74 1 Q-93 7 -99 21 Q-107 40 -91 51 Q-90 60 -83 56 Q-73 67 -68 56 Q-67 50 -58 49 Q-42 46 -40 25 Q-29 -6 -5 7Z':
    'M-1 1 Q-17 -21 -43 -13 C-57 -21 -63 -6 -75 -5 Q-84 -5 -90 6 Q-104 12 -97 32 Q-102 46 -91 49 Q-86 64 -75 53 Q-71 46 -67 50 Q-53 49 -46 31 C-42 20 -31 2 -16 5Z');
  const rim=path('M-4 -1 Q-33 -30 -74 2 C-91 24 -82 34 -92 55 C-73 45 -66 14 -50 9 Q-23 -7 -4 4Z');
  b.group('Let the heavy fall turn down',.35,()=>{
    b.wash(shape,flow(...at(-54,-16),...at(-62,54),'indigo',['iris',.96,.41],['periwinkle',.72,.76],'lilac'),.82,.76);
    b.clip(shape,()=>{
      b.wash(rim,flow(...at(-35,-10),...at(-82,56),'violet','iris','lilac'),.52,.68);
      stain(b,...at(-77,12),22,13,-.4,['violet','iris','indigo'],.41,8);
      stain(b,...at(-66,43),18,13,.48,['iris','lilac','haze'],.34,9);
      b.stroke(curve(-29,-3,-45,-6,-73,11,-80,49),2.41,'violet',.69,.32);
      b.stroke(curve(-93,50,-89,9,-83,12,-58,-6),1.6,'violet',.72,.31);
      b.stroke(curve(-57,49,-73,35,-37,6,-47,-1),1.16,'indigo',.56,.6);
      b.stroke(curve(-36,-6,-64,-1,-78,41,-79,46),4.7,'wisteria',.28,.51);
    });
  });
  b.group('Brush saffron over the white signal',.2,()=>{
    b.wash(path('M-10 -1 Q-30 -19 -51 -10 L-56 -6 L-58 1 L-49 -3 L-52 3 Q-31 -9 -14 2Z'),
      flow(...at(-15,-3),...at(-58,0),'wisteria','rice','haze'),.82,.24);
    b.stroke(curve(-21,-4,-32,-12,-44,-5,-53,.5),3.48,'pollen',.95,.42);
    b.stroke(curve(-27,-4,-29,-9,-45,-6,-50,-2),1.51,'gold',.85,.44);
  });
}
function standards(b,f){
  const {at,path,curve}=f;
  const upright=path('M-8 9 Q-22 -21 -21 -38 Q-18 -48 -13 -49 Q-14 -61 -6 -60 Q1 -77 7 -57 Q17 -57 16 -45 Q26 -35 14 -19 Q18 -9 8 5Z');
  b.group('Lift the upright standards',.28,()=>{
    b.wash(upright,flow(...at(0,-60),...at(0,-3),'iris','lilac','violet'),.83,.74);
    b.clip(upright,()=>{
      b.wash(path('M-4 -68 C-3 -53 3 -34 0 -18 Q-6 1 2 2 L19 -9 L24 -51Z'),
        flow(...at(-2,-64),...at(1,0),'iris','indigo','violet'),.79,.58);
      b.wash(path('M-18 -55 Q-13 -24 2 -35 L-3 -4 Q-19 -14 -23 -35Z'),'violet',.49,.62);
      stain(b,...at(-7,-43),12,9,-.81,['periwinkle','haze'],.74,7);
      b.stroke(curve(-2,1,0,-31,-4,-43,1,-66),1.86,'violet',.84,.37);
      b.stroke(curve(-11,-55,-9,-38,-16,-10,0,-4),1.91,'haze',.67,.45);
    });
  });
}
function ruffle(b,f){
  const {path,curve,at}=f;
  b.group('Tip a side petal back',.25,()=>{
    const d=path('M-5 1 Q-8 -24 -27 -31 Q-39 -53 -49 -45 Q-54 -49 -53 -40 Q-64 -28 -39 -20 Q-21 -18 -14 -2Z');
    b.wash(d,flow(...at(-5,-1),...at(-54,-44),'violet','iris','periwinkle'),.76,.87);
    b.clip(d,()=>{
      b.wash(path('M-8 -7 Q-38 -17 -41 -29 Q-25 -24 -36 -38 Q-14 -36 -8 -7Z'),'violet',.58,.68);
      b.stroke(curve(-12,1,-25,-33,-39,-11,-54,-46),1.59,'violet',.84,.61);
    });
  });
}
function front(b,f){
  const {at,curve,path}=f;
  const shape=path('M0 -1 Q-18 -2 -26 17 Q-40 28 -27 42 Q-14 45 -4 56 Q3 67 11 56 Q16 50 24 48 Q39 45 37 26 Q27 5 12 3Z');
  b.group('Fold the near fall over the stem',.35,()=>{
    b.wash(shape,pool(...at(-5,11),54,'rice','wisteria','iris'),.82,.86);
    b.clip(shape,()=>{
      b.wash(path('M8 5 Q25 43 12 61 L40 42 Q37 6 8 5Z'),'iris',.39,.63);
      b.wash(path('M-29 31 Q-14 11 -15 -3 L-41 -2 L-36 39 Q-22 36 -16 52Z'),'violet',.42,.57);
      stain(b,...at(0,49),21,16,.21,['periwinkle','iris','indigo'],.45,10);
      b.stroke(curve(2,6,3,20,9,27,7,64),2.52,'indigo',.76);
      b.stroke(curve(-1,4,-3,20,-20,18,-12,56),1.17,'iris',.68);
      b.stroke(curve(9,3,11,10,28,20,24,54),1.29,'iris',.6);
      b.stroke(curve(0,1,-2,14,-1,23,-8,39),3.91,'rice',.59,.62);
    });
  });
  b.group('Set the last golden mark',.16,()=>{
    b.lobe(...at(2,4),7,4.7,.31,'rice',.9);
    b.stroke(curve(0,0,4,5,8,11,7,20),3.83,'pollen',.97,.28);
    b.stroke(curve(5,1,6,4,11,9,11,15),2.3,'gold',.87,.38);
    b.stroke(curve(2,0,1,6,4,12,2,21),1.92,'pollen',.91,.32);
  });
}
function flower(b,x,y,s,a,low){
  const near=frame(x,y,a,s),far=frame(x,y,a+(low?.12:.04),-s*(low?1.06:.93),s);
  standards(b,near);
  ruffle(b,low?frame(x,y,.06,.79,.96):near);
  ruffle(b,frame(x,y,a+.05,-s*.74,s*1.04));
  fall(b,far,!low);fall(b,near,low);
  front(b,frame(x,y,a+(low?.16:-.04),s*(low?.91:1),s*(low?.85:1)));
}

LivingInk.registerSubject({
  id:'iris',name:'Japanese Iris',kind:'flora',archetype:'cantileverSway',group:'Sway Stems',
  summary:'Violet folds, white and saffron signals, and a fan of sword leaves',
  spec:{center:[250,254],stems,clusters,flexibility:.29,anchors:{
    perch:[171,204,'cluster0'],perch0:[172,143,'cluster0'],perch1:[329,122,'cluster1']
  }},
  labels:{stem0:'West stem and spathes',stem1:'Tall stem',stem2:'Pale blade',stem3:'Longest sword',
    stem4:'High blade',stem5:'The inner fan',stem6:'Bent blade',stem7:'Distant blade',
    cluster0:'The lower flower',cluster1:'The upper flower'},
  layers:{stem7:b=>blade(b,stems[7],13,'sage',.47,'warm'),stem6:b=>blade(b,stems[6],19,'lichen',.61,'warm'),
    stem1:b=>spathe(b,1),stem3:b=>blade(b,stems[3],26,'sage',.78,'cedar'),
    stem2:b=>blade(b,stems[2],21.5,'sage',.69,'cedar'),stem5:b=>blade(b,stems[5],22,'lichen',.7,'cedar',.47),
    stem0:b=>spathe(b,0),stem4:b=>blade(b,stems[4],25.8,'sage',.74,'cedar',.5),
    cluster1:b=>flower(b,329,120,1.05,-.04,false),cluster0:b=>flower(b,171,204,.96,-.07,true)}
});
