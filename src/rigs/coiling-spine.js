import { LivingInk } from '../core/registry.js';
import { clamp, mix, smooth } from '../core/math.js';
import { poseSpine } from '../dragon/flight.js';
import { legPose } from '../dragon/dragon.js';
import { heading, muzzle } from '../dragon/grip.js';
import { headFlow } from '../dragon/head-flow.js';
import { sample } from './articulation.js';

const {sin,cos}=Math;

// A bounded flight for the square sheet. Trace two opposing turns by
// distance, as in Yubai's visitor study. Sampling a pose never advances
// a clock, so a seek reconstructs the wake behind the whiskers as well.
function portrait(time,amp,tilt,gaze,wind) {
  const step=.08;
  const tangent=(s,t)=>-.14-.63*sin(.52*s)*Math.exp(-s/21)
    -2.78*(smooth(12,22,s)-smooth(29,39,s))+.61*smooth(37,45,s)
    +amp*(.095*sin(1.27*t-.35*s)+.05*sin(1.67*t-.18*s)) + tilt*smooth(7,0,s);
  const look=t=>.085*sin(1.38*t+.65)+gaze[1]*.12;
  const head={x:6.38+amp*(.48*cos(time*1.19)+.31*gaze[0]),
    y:-5.96+amp*(.47*sin(time*1.46)+.36*gaze[1])};
  const points=[head];
  const trace={at(s){
    const end=Math.round(s/step);
    for(let i=points.length;i<=end;i++){
      const a=tangent((i-.5)*step,time),p=points[i-1];
      points.push({x:p.x-step*cos(a),y:p.y-step*sin(a)});
    }
    return {...points[end]};
  }};
  const flight={
    head,trace,time,length:1,wave:.78*amp,flow:1.15+.12*wind,
    yaw:tangent(0,time),gaze:look(time),bank:.23*sin(time*1.54)+tilt,
    distance:time*5,view:{rx:Infinity,ry:Infinity},
    past(seconds){
      const t=time-seconds;
      return {angle:heading({yaw:tangent(0,t),gaze:look(t),time:t}),distance:t*5};
    }
  };
  const bones=poseSpine(flight);
  flight.motion=headFlow(flight);
  return {flight,bones};
}

LivingInk.registerArchetype('coilingSpine',s=>{
  const sheet=({x,y})=>[s.center[0]+x*s.unit,s.center[1]+y*s.unit];
  function anatomy({bones,flight}){
    const base=bones[0],nose=muzzle(base,flight);
    const c=cos(nose.angle),d=sin(nose.angle);
    const local=({x,y})=>sheet({x:base.x+x*c*nose.sx-y*d*nose.sy,y:base.y+x*d*nose.sx+y*c*nose.sy});
    const [far,near]=flight.motion.sides;
    const end=bones.at(-1),angle=end.angle+.24*sin(flight.time*3.47)+.14*end.roll;
    const paths={
      body:bones.filter((_,i)=>i%4===0).map(sheet),
      plume:[sheet(end),sheet({x:end.x-4.55*cos(angle),y:end.y-4.55*sin(angle)})],
      face:[sheet(base),local({x:1.85,y:.51}),sheet(nose)],
      antlers:far.horn.map(local),other:near.horn.map(local),
      far:far.whisker.map(local),near:near.whisker.map(local),
      mane:near.locks[0].map(local),
    };
    for(const i of [75,22])for(const side of [-1,1]){
      const b=bones[i],{size,sy,root,elbow,wrist,angle}=legPose(b,flight.time,flight.bank,i===75,side);
      const tip=[wrist[0]+1.38*cos(angle),wrist[1]+1.38*sin(angle)];
      paths['paw'+i*side]=[root,elbow,wrist,tip].map(([x,y])=>sheet({
        x:b.x+x*size*cos(b.angle)-y*sy*sin(b.angle),
        y:b.y+x*size*sin(b.angle)+y*sy*cos(b.angle)
      }));
    }
    return {paths,local};
  }
  const rest=portrait(0,1,0,[0,0],0),{paths,local}=anatomy(rest);
  const anchors={mouth:[...paths.face[2],'face'],eye:[...paths.face[1],'face'],tail:[...paths.plume[0],'plume']};

  // The ink itself follows the full 3D bones. Mesh consumers and the
  // replay cursor bind to the closest segment of the corresponding guide.
  function bind(x,y,part){
    const keys=part==='paws'?['paw75','paw-75','paw22','paw-22']:
      part==='antlers'?['antlers','other']:[Object.hasOwn(paths,part)?part:'body'];
    let best=Infinity,index=0,f=0,key;
    for(const k of keys){
      const line=paths[k];
      for(let j=1;j<line.length;j++){
        const [a,b]=line[j-1],dx=line[j][0]-a,dy=line[j][1]-b;
        const t=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1));
        const dist=(a+t*dx-x)**2+(b+t*dy-y)**2;
        if(dist<best){best=dist;key=k;index=j-1;f=t}
      }
    }
    return {x,y,part,key,index,f};
  }
  function deform(p,{x,y,key,index:i,f}){
    const a=paths[key],b=p.paths[key];
    return [x+mix(b[i][0]-a[i][0],b[i+1][0]-a[i+1][0],f),
      y+mix(b[i][1]-a[i][1],b[i+1][1]-a[i+1][1],f)];
  }
  function pose(p,extra){
    const wind=clamp(sample(p,extra,'wind',paths.face[0])[0],-1,1);
    const amp=clamp(p.amp*p.flex/.87,0,1.32);
    const tilt=clamp(amp*(p.turn*.14+wind*.07),-.27,.27);
    p.dragon=p.rest?rest:portrait(p.t,amp,tilt,p.gaze,wind);
    p.paths=p.rest?paths:anatomy(p.dragon).paths;
    p.lines=Object.entries(p.paths).map(([key,line])=>key==='body'||line.length<6?line:
      line.filter((_,i)=>i%5===0||i===line.length-1));
  }
  return {primary:'body',anchors,bind,pose,deform,rest,paths,local};
});
