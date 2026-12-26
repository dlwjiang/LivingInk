// Sweep a variable-width wash through the same knots as a bending rig.
// Interpolate both edges using the tangent through the neighbouring knots.
export function trace(points){
  return points.slice(1).map((q,j)=>{
    const p=points[j],a=points[j-1]??p,z=points[j+2]??q;
    const c=p.map((v,k)=>v+(q[k]-a[k])/6);
    const d=q.map((v,k)=>v-(z[k]-p[k])/6);
    return ' C'+[...c,...d,...q];
  }).join('');
}

export function ribbon(axis,width){
  const normal=axis.map(([x,y],i)=>{
    const a=axis[i-1]??[x,y],z=axis[i+1]??[x,y],dx=z[0]-a[0],dy=z[1]-a[1];
    const len=Math.hypot(dx,dy)||1;
    return [-dy/len,dx/len];
  });
  const t=i=>i/(axis.length-1);
  const at=(i,side)=>axis[i].map((v,k)=>v+normal[i][k]*side*width(t(i),i,side));
  const edge=f=>axis.map((_,i)=>at(i,typeof f==='function'?f(t(i),i):f));
  const shape=(l=-1,r=1)=>{
    const a=edge(l),b=edge(r).reverse();
    return 'M'+a[0]+trace(a)+' L'+b[0]+trace(b)+'Z';
  };
  return {at,edge,shape};
}
