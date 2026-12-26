// Geometry only. These registrations exist exclusively inside the verifier process.
export function registerFixtures(L){
  const center=[250,250], axis=[[200,235],[225,238],center,[285,267],[310,295]];
  const pair=[[[225,238],[190,185]],[[225,238],[174,276]]];
  const four=[...pair,[[285,267],[336,182]],[[285,267],[325,335]]];
  const stems=[[[220,420],[230,320],center,[270,160]],[[295,405],[282,305],[264,205]]];
  const strands=[[[220,210],[208,243],[215,282]],[[270,200],[280,254],[268,294]]];
  function add(archetype,spec,parts,kind='fauna',id=archetype){
    const layers=Object.fromEntries(parts.split(' ').map(k=>[k,()=>{}]));
    L.registerSubject({id:'test-'+id,kind,archetype,spec:{center,...spec},layers});
  }
  add('spineWave',{spine:axis},'body');
  add('spineWave',{spine:axis.slice(0,2)},'body','fauna','short');
  const {wings,aero,heading,eye,beak,axial,anchorIdx}=L.getSubject('swallow').spec;
  add('wingedFlier',{wings,aero,heading,eye,beak,axial,anchorIdx,tailChain:axis,feet:[260,280]},
    'body tail wing0 wing1');
  add('seatedCompanion',{head:axis[0],feet:axis[4],ears:[axis[1]],tail:axis,hop:true},'body head ear0 tail');
  add('hingedFlitter',{axis,wings:four},'body wing0 wing1 wing2 wing3');
  add('hingedFlitter',{axis,wings:pair},'body wing0 wing1','fauna','pair');
  add('rayGlide',{nose:axis[0],tail:axis.slice(2),ridges:pair,span:110},'body fin0 fin1 tail');
  add('radialPulse',{rim:strands.map(q=>q[0]),tentacles:strands},'bell tentacle0 tentacle1');
  add('carapacePaddle',{head:pair[0],tail:four[2],flippers:four},'shell head tail flipper0 flipper1 flipper2 flipper3');
  add('segmentedFlick',{axis,legs:four,antennae:strands},'body leg0 leg1 leg2 leg3 antenna0 antenna1');
  add('cantileverSway',{stems,clusters:[{root:center,tip:[300,215]}]},'stem0 stem1 cluster0','flora');
  add('pendulumStrand',{bough:[[150,187],...strands.map(q=>q[0])],strands},'bough strand0 strand1','flora');
  add('buoyantPad',{pads:[{center,radius:70},{center:[340,285],radius:30}],petals:[{root:center,tip:[270,210]}]},
    'pad0 pad1 petal0','flora');
}
