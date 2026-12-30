import { Paper } from './paper-brush.js';
import { makeMesh, updateMesh, safePoint } from './geometry.js';

const archetypes=new Map(), subjects=new Map();
const specs=Object.create(null);
const labels={
  tail:'Tail',fin0:'Ventral fin',fin1:'Pectoral fin',fin2:'Pelvic fin',fin3:'Anal fin',fin4:'Dorsal fin',
  body:'Body',neck:'Neck & head',leg0:'Far leg',leg1:'Near leg',wing0:'Far wing',wing1:'Near wing'
};

function registerArchetype(name,create){
  if(!name || typeof create!=='function' || archetypes.has(name)) throw Error('Invalid or duplicate archetype '+name);
  archetypes.set(name,create);
}

function registerSubject(def){
  const {id,kind,archetype,spec,layers}=def;
  if(!id || subjects.has(id)) throw Error('Invalid or duplicate subject '+id);
  const create=archetypes.get(archetype);
  if(!create) throw Error('Unknown archetype '+archetype);
  if(!['fauna','flora'].includes(kind) || !spec?.center?.every(Number.isFinite) || spec.center.length!==2 || !layers || !Object.keys(layers).length ||
     !Object.values(layers).every(fn=>typeof fn==='function')) throw Error('Invalid subject '+id);
  const rig=create(spec);
  const points={center:spec.center,...rig.anchors,...spec.anchors};
  const bindings=Object.entries(points).map(([key,[x,y,part=rig.primary??'body']])=>
    [key,rig.bind(x,y,part)]);
  const subject={...def,rig,bindings};
  subjects.set(id,subject);
  specs[id]=spec;
  return subject;
}

function subjectFor(id){
  const item=subjects.get(id);
  if(!item) throw Error('Unknown subject '+id);
  return item;
}

function* paintLayers(id,options={},record=false){
  const subject=subjectFor(id);
  const opts={wet:.68,dry:.55,grain:.46,dark:false,...options};
  Paper.cotton();
  for(const [i,[part,draw]] of Object.entries(subject.layers).entries()){
    const seed=(subject.seed??127)+i*129;
    const b=new Paper.Brush(opts,seed,{record});
    draw(b,subject.spec);
    const finished=b.finish();
    yield {part,label:subject.labels?.[part]??labels[part]??part,seed,source:finished,finished,steps:b.steps,
      brush:subject.renderFrame?opts:undefined};
  }
}
function paint(id,options,record){return [...paintLayers(id,options,record)]}

function pose(id,t,mode='ambient',steer=0,boost=0,lag=0,gaze=[0,0],extra=null){
  const {spec:s,rig}=subjectFor(id);
  const rest=mode==='rest';
  const flex=extra?.flex??1,breathe=rest?0:Math.sin(2.05*t);
  const turn=rest?0:(mode==='turn'?1.06:.26)*Math.sin(1.38*t)+.66*steer;
  const dart=rest?0:boost+(mode==='dart'?Math.pow((1+Math.cos(t*2.5))*.5,4):0)+(extra?.flapBoost||0);
  const rawAmp=({ambient:1,glide:.34,dart:1.18,turn:1.05,breathe:.16,pearl:1.08}[mode]||1)+.56*dart;
  const amp=rest?0:1.46*Math.tanh(rawAmp/1.46);
  const p={id,t,s,rig,mode,rest,steer,boost,lag,gaze,turn,breathe,dart,amp,flex,lines:[],scanLambda:1};
  rig.pose(p,extra??{});
  return p;
}

function bind(id,x,y,part='scan'){return subjectFor(id).rig.bind(x,y,part)}
function deform(p,v){return p.rest?[v.x,v.y]:p.rig.deform(p,v)}
function anchors(p){
  return Object.fromEntries(subjectFor(p.id).bindings.map(([name,v])=>[name,deform(p,v)]));
}

export const LivingInk={
  registerArchetype,registerSubject,
  getArchetype:name=>archetypes.get(name),listArchetypes:()=>[...archetypes.keys()],
  getSubject:id=>subjects.get(id),listSubjects:kind=>[...subjects.values()].filter(s=>!kind||kind===s.kind),
  partList:id=>Object.keys(subjectFor(id).layers),
  paint,paintLayers,bind,pose,deform,anchors,
  mesh:(id,...args)=>makeMesh(subjectFor(id).rig.bind,...args),
  update:(mesh,p)=>updateMesh(mesh,p,deform),
  deformSafe:(p,v,lambda=1)=>safePoint(p,v,lambda,deform)
};
export { specs };
