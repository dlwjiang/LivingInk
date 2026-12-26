// World coordinates, seconds. Sampling never advances the clock or consumes a random number.
export class Field {
  constructor(seed=0){
    if(seed && typeof seed==='object'){
      this.seed=Number.isFinite(seed.seed)?seed.seed:0;
      this.breeze=Array.isArray(seed.breeze)?seed.breeze:[0,0];
      this.drift=Array.isArray(seed.current)?seed.current:[0,0];
    }else{
      this.seed=Number.isFinite(seed)?seed:0;
      this.breeze=[0,0];
      this.drift=[0,0];
    }
    this.reset();
  }
  reset(){
    this.time=0;
    this.ripples=[];
    this.gusts=[];
  }
  wind(x,y,t=this.time){
    const a=t*1.14+this.seed+x*.007;
    let u=this.breeze[0]+.46*Math.sin(a)+.22*Math.sin(y*.021-t*.73);
    let v=this.breeze[1]+.13*Math.cos(.6*a+y*.016);
    for(const g of this.gusts){
      const age=t-g.start;
      if(age<0 || age>=4) continue;
      const dx=x-g.x-42*g.vx*age,dy=y-g.y-42*g.vy*age;
      const k=Math.exp(-(dx*dx+dy*dy)/32000-age*1.45);
      u+=g.vx*k;v+=g.vy*k;
    }
    return [u,v];
  }
  current(x,y,t=this.time){
    const [u,v]=this.sampleRipple(x,y,t);
    return [this.drift[0]+.19+.11*Math.cos(.47*t+y*.013+this.seed)+u,this.drift[1]+.09*Math.sin(.31*t+x*.012)+v];
  }
  addRipple(x,y,strength=1,maxRadius=140){
    this.ripples.push({x,y,strength,maxRadius,start:this.time});
  }
  radius(r,t=this.time){return (t-r.start)*85}
  sampleRipple(x,y,t=this.time){
    let u=0,v=0;
    for(const r of this.ripples){
      const radius=this.radius(r,t);
      if(radius<0 || radius>=r.maxRadius) continue;
      const dx=x-r.x,dy=y-r.y,d=Math.hypot(dx,dy);
      if(!d) continue;
      const k=r.strength*(1-radius/r.maxRadius)*Math.exp(-(((d-radius)/13)**2))/d;
      u+=dx*k;v+=dy*k;
    }
    return [u,v];
  }
  addGust(x,y,vx,vy){this.gusts.push({x,y,vx,vy,start:this.time})}
  step(dt){
    if(!Number.isFinite(dt)||dt<0) throw RangeError('Expected a nonnegative step in seconds');
    this.time+=dt;
    this.ripples=this.ripples.filter(r=>this.radius(r)<r.maxRadius);
    this.gusts=this.gusts.filter(g=>this.time-g.start<4);
  }
}
