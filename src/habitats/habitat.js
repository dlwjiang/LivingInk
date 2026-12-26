import { Field } from '../core/field.js';
import { LivingInk } from '../core/registry.js';
import { Paper } from '../core/paper-brush.js';
import { MeshRig } from '../core/mesh-rig.js';
import { Atmosphere } from './atmosphere.js';

export class Habitat {
  constructor({canvas,field=new Field(),forceCPU=false,dark=false,stones=[],particles=16,mist=true}={}){
    this.field=field;
    this.actors=[];
    this.fallen=[];
    this.dark=dark;
    this.stones=stones;
    this.particles=particles;
    this.mist=mist;
    if(canvas){
      this.canvas=canvas;
      this.ctx=canvas.getContext('2d');
      this.renderer=new MeshRig.SceneRenderer(Paper.canvas(canvas.width,canvas.height),forceCPU);
    }
  }
  add(id,options={}){
    const {spec}=LivingInk.getSubject(id);
    const {x=spec.center[0],y=spec.center[1],z=0,scale=1,angle=0,flip=false,mode='ambient',
      vx=0,vy=0,wake=false,layers,extra={},brush={},gaze=[0,0]}=options;
    const view={x,y,center:spec.center,c:scale*Math.cos(angle),s:scale*Math.sin(angle),flip,dpr:1};
    const actor={id,z,view,mode,vx,vy,wake,layers,extra,gaze,brush:{dark:this.dark,...brush},
      steer:0,boost:0,lag:0,state:Object.create(null),landing:0,nextWake:0};
    this.actors.push(actor);
    this.solve(actor,0);
    return actor;
  }
  perch(rider,host,anchor='perch',contact='feet',strength=1){
    if(!this.actors.includes(rider)||!this.actors.includes(host)||
       !host.anchors[anchor]||!rider.anchors[contact]) throw Error('Unknown actor or perch anchor');
    for(let a=host;a;a=a.attachment?.host) if(a===rider) throw Error('Circular perch');
    if(host.rider && host.rider!==rider) this.release(host.rider);
    this.release(rider);
    host.rider=rider;
    host.landing+=strength;
    host.seat=Number(anchor.match(/^seat(\d+)$/)?.[1]??0);
    rider.attachment={host,anchor,contact};
    if(LivingInk.getSubject(host.id).archetype==='buoyantPad')this.field.addRipple(...host.anchors[anchor],strength);
  }
  release(actor){
    if(!actor.attachment)return;
    actor.attachment.host.rider=null;
    actor.attachment=null;
  }
  remove(actor){
    if(actor.rider)this.release(actor.rider);
    this.release(actor);
    this.actors=this.actors.filter(a=>a!==actor);
    this.renderer?.remove(actor);
  }
  solve(a,dt){
    const v=a.view,field=this.field;
    const toWorld=(x,y)=>MeshRig.project(v,x,y);
    const length=Math.hypot(v.c,v.s)||1;
    const toLocalVector=(x,y)=>[(v.c*x+v.s*y)*(v.flip?-1:1)/length,(v.c*y-v.s*x)/length];
    const extra={...a.extra,field,dt,toWorld,toLocalVector,state:a.state,
      occupied:!!a.rider,seat:a.seat,landing:a.landing};
    a.pose=LivingInk.pose(a.id,field.time,a.attachment?'perch':a.mode,a.steer,a.boost,a.lag,a.gaze,extra);
    const local=LivingInk.anchors(a.pose);
    if(a.attachment){
      const {host,anchor,contact}=a.attachment;
      const [x,y]=toWorld(...local[contact]);
      v.x+=host.anchors[anchor][0]-x;v.y+=host.anchors[anchor][1]-y;
    }
    a.anchors=Object.fromEntries(Object.entries(local).map(([key,q])=>[key,toWorld(...q)]));
    for(const key of a.pose.shed??[]){
      if(a.shed?.includes(key))continue;
      const [x,y]=a.anchors[key];
      this.fallen.push({x,y,age:0});
    }
    a.shed=a.pose.shed;
    a.landing=0;
  }
  step(dt){
    this.field.step(dt);
    for(const a of this.actors){
      if(a.attachment)continue;
      a.view.x+=dt*a.vx;a.view.y+=dt*a.vy;
      if(a.wake && this.field.time>=a.nextWake){
        const point=a.anchors.wake??a.anchors.tail??a.anchors.center;
        this.field.addRipple(point[0]+dt*a.vx,point[1]+dt*a.vy,Number(a.wake));
        a.nextWake=this.field.time+.24;
      }
    }
    // Solve parents before riders, independently of painter order.
    const visit=a=>{
      this.solve(a,dt);
      if(a.rider)visit(a.rider);
    };
    for(const a of this.actors)if(!a.attachment)visit(a);
    for(const f of this.fallen){
      const [u,v]=this.field.wind(f.x,f.y);
      f.x+=dt*(9+u*24);f.y+=dt*(16+v*12);f.age+=dt;
    }
    this.fallen=this.fallen.filter(f=>f.age<5);
    return this.actors;
  }
  setBrush(brush={},dark=this.dark){
    this.dark=dark;
    for(const a of this.actors)a.brush={...a.brush,...brush,dark};
    this.renderer?.clear();
  }
  draw(style){
    const {ctx,renderer,canvas,field,dark}=this;
    const {width:w,height:h}=canvas;
    if(!w||!h)return;
    if(renderer.canvas.width!==w)renderer.canvas.width=w;
    if(renderer.canvas.height!==h)renderer.canvas.height=h;
    renderer.draw(this.actors,style);
    const palette=Atmosphere.palette(dark);
    ctx.clearRect(0,0,w,h);
    Atmosphere.stones(ctx,this.stones,palette);
    Atmosphere.ripples(ctx,field,palette);
    ctx.drawImage(renderer.canvas,0,0);
    if(this.mist)Atmosphere.mist(ctx,w,h,field.time,palette);
    Atmosphere.drift(ctx,w,h,field,palette,dark,this.particles,this.fallen);
  }
  debug(ctx){
    if(this.renderer)this.renderer.debug(ctx,this.actors,this.dark);
  }
  dispose(){
    this.renderer?.dispose();
    this.actors=[];this.fallen=[];
  }
}
export const Habitats={Habitat};
