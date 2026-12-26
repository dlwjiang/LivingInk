import { bindChain, chainMeta, frames, skin, Spring } from '../core/math.js';

// Compile one binding per vertex, then one transform per painted part per frame.
// Scans without a part mask follow the primary part.
export function articulated(primary,anchors,chains,solve){
  const meta=Object.fromEntries(Object.entries(chains).map(([key,line])=>[key,chainMeta(line)]));
  function bind(x,y,part){
    const key=part==='scan'?primary:part;
    const chain=meta[key];
    return {x,y,part,key,scan:part==='scan',station:chain&&bindChain(x,y,chain.pts)};
  }
  function pose(p,extra){
    // Run the same part traversal at rest so debug lines keep their indices.
    // Do not advance springs or consume pending impulses in a rest pose.
    if(p.rest) extra={};
    p.bases=Object.create(null);
    p.transforms=Object.create(null);
    function set(key,transform,line){
      p.transforms[key]=p.rest?(x,y)=>[x,y]:transform;
      if(line) p.lines.push(p.rest?line:line.map(q=>transform(...q)));
    }
    function chain(key,origin,bend){
      const {pts,restAng,segLen,u}=meta[key],live=[origin];
      if(p.rest){
        set(key,null,pts);
        return p.transforms[key];
      }
      for(let i=1;i<pts.length;i++){
        const angle=restAng[i]+bend(u[i],i);
        live.push([live[i-1][0]+segLen[i]*Math.cos(angle),live[i-1][1]+segLen[i]*Math.sin(angle)]);
      }
      const mat=frames(pts,live);
      p.bases[key]=pivot(pts[0],origin,mat[0][0]);
      set(key,(x,y,station)=>skin(x,y,mat,station??bindChain(x,y,pts)));
      p.lines.push(live);
      return p.transforms[key];
    }
    solve(p,extra,set,chain);
  }
  function deform(p,v){
    const transform=p.transforms[v.key]??p.transforms[primary];
    return transform(v.x,v.y,v.station);
  }
  function base(p,x,y,part){
    const fallback=p.bases[part==='scan'?primary:part];
    return fallback?fallback(x,y):[x,y];
  }
  return {primary,anchors,bind,pose,deform,base};
}

export function pivot(root,live,angle,sx=1,sy=1){
  const c=Math.cos(angle),s=Math.sin(angle);
  return (x,y)=>{
    const u=(x-root[0])*sx,v=(y-root[1])*sy;
    return [live[0]+c*u-s*v,live[1]+s*u+c*v];
  };
}

export function indexed(prefix,lines){
  return Object.fromEntries(lines.map((line,i)=>[prefix+i,line]));
}

// Only the caller owns simulation state. Direct time sampling remains seekable.
export function spring(extra,key,target,frequency,impulse=0){
  if(!extra.state) return target+impulse/frequency;
  const s=extra.state[key]??=new Spring();
  s.speed+=impulse;
  return s.update(target,Math.min(.5,extra.dt??0),frequency);
}

export function sample(p,extra,method,point=p.s.center){
  const world=extra.toWorld?.(...point)??point;
  const vector=extra.field?.[method](...world,p.t)??[0,0];
  return extra.toLocalVector?.(...vector)??vector;
}
