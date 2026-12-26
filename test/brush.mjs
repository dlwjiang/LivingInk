import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

// Seeded mark sequences of the five reference studies for the standalone edition.
const traces={
  crane:'d8847a59f6ba1577064c90d411a352f7d7f6326cb428e78a76b909967922df2f',
  heron:'a5affc321d2d5255b73414427408c26e40671a81ce0fb12c55e0422d60f694f4',
  ochre:'ab3c90775c084c248c7fb8602460cc988f4a8ff2163df5756b28791d1ebde6f1',
  sumi:'32a3512572bc4ddf068581790a539693eb24974e36b0929b788169f68828e742',
  swallow:'8807bab9e69b7be119c8c6f0845d0d568ff83913bdfe5ba9271f44031c16148d'
};

export function verifyBrush({Paper,LivingInk},catalog){
  const {Brush}=Paper;
  const ops=[];
  class Trace{
    constructor(opts,seed){this.opts=opts;this.r=Paper.random(seed);ops.push(seed)}
    group(label,dt,fn){ops.push([label,dt]);fn()}
    clip(path,fn){ops.push(path);fn()}
    finish(){}
  }
  for(const name of ['wash','lobe','dot','fin','stroke','feather','leaf','petal','stem','tendril']){
    Trace.prototype[name]=(...args)=>ops.push([name,...args]);
  }
  Paper.Brush=Trace;
  try{
    for(const [id,expected] of Object.entries(traces)){
      ops.length=0;
      const layers=LivingInk.paint(id);
      assert.deepEqual(layers.map(l=>l.part),LivingInk.partList(id));
      assert.equal(createHash('sha256').update(JSON.stringify(ops)).digest('hex'),expected,id+' brush trace');
    }
  }finally{Paper.Brush=Brush}

  const original=globalThis.Path2D;
  function check(...args){assert.ok(args.every(Number.isFinite),'non-finite path coordinate')}
  globalThis.Path2D=class {
    constructor(path){if(path)assert.doesNotMatch(path,/NaN|Infinity|undefined/)}
    moveTo=check; quadraticCurveTo=check; bezierCurveTo=check; lineTo=check; ellipse=check;
    closePath(){}
  };
  try{
    for(const dark of [false,true]){
      const settings={dark,wet:.68,dry:.55,grain:.46};
      const gradient=(...axis)=>{
        check(...axis);
        assert.ok(axis.length===4||axis.length===6);
        return {addColorStop(at,paint){
          assert.ok(at>=0&&at<=1,'invalid gradient stop');
          assert.match(paint,/^#[0-9a-f]{6}([0-9a-f]{2})?$/i);
        }};
      };
      const ctx=new Proxy({lineTo:check,moveTo:check,createLinearGradient:gradient,createRadialGradient:gradient},{get:(obj,key)=>obj[key]??(()=>{})});
      const canvas={getContext:()=>ctx};
      // Exercise the real brush and recorded closures without allocating a
      // full canvas or needing a browser. Pixel fidelity is reviewed separately.
      for(const {id,spec,layers,seed=127} of catalog){
        const pose=LivingInk.pose(id,.35);
        assert.ok(pose.lines.length,id+' missing rig guides');
        for(const [i,[part,draw]] of Object.entries(layers).entries()){
          const layer=new Brush(settings,seed+129*i,{canvas,record:true});
          const label=id+' '+part;
          draw(layer,spec);
          assert.ok(layer.steps.length,label+' blank layer');
          const target=new Brush(settings,layer.seed,{canvas});
          for(const step of layer.steps){
            assert.ok(step.duration>0&&step.bounds.every(Number.isFinite),label+' bounds');
            for(const t of [0,.5,1]){
              const tip=step.tip(t);
              assert.ok(tip.every(Number.isFinite),label+' tip');
              const bound=LivingInk.bind(id,...tip,part);
              assert.ok(LivingInk.deform(pose,bound).every(Number.isFinite),label+' moving tip');
              Paper.replayOp(target,step,t);
            }
          }
        }
      }
      const brush=new Brush(settings,42,{canvas,record:true});
      for(const key of ['moss','jade','sage','blossom','petal','bark','amber','teal']){
        assert.match(brush.p[key],/^#[0-9a-f]{6}$/i);
      }
      const cubic=[200,250,205,240,220,235,250,200];
      brush.leaf(200,250,250,200,12);
      brush.petal(200,210,16,9,.4);
      brush.stem(cubic,5);
      brush.tendril(cubic);
      assert.deepEqual(brush.steps.map(s=>s.label),['Leaf','Petal','Stem','Tendril']);
      const target=new Brush(settings,42,{canvas});
      for(const step of brush.steps){
        assert.ok(step.bounds.every(Number.isFinite));
        for(const t of [0,.5,1]){
          assert.ok(step.tip(t).every(Number.isFinite));
          Paper.replayOp(target,step,t);
        }
      }
    }
  }finally{
    if(original)globalThis.Path2D=original;
    else delete globalThis.Path2D;
  }
}
