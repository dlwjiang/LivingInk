import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

// Seeded mark sequences of the five reference studies for the standalone edition.
const traces={
  crane:'2e421e0d70bf2483ad96d4108d131a31590abac60fba9b954498b77fc8cc1279',
  heron:'3836782d6ec263a0a15af1967c4e51a03f28f7ab70ea92d8d85b33756ad0e58d',
  ochre:'bf9961c0012d6361acfa59feb8475affc96c620912c89d7c4bc0c37c57354696',
  sumi:'e124ac959005e320a9a156b993470654771f89d4565baa372163b958d7e72808',
  swallow:'0530277c700c791ff72074471bf49757929fc514812290df4162318a5694f29f'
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
      const ctx=new Proxy({lineTo:check,moveTo:check},{get:(obj,key)=>obj[key]??(()=>{})});
      const canvas={getContext:()=>ctx};
      // Exercise the real brush and recorded closures without allocating a
      // full canvas or needing a browser. Pixel fidelity is reviewed separately.
      for(const {id,spec,layers,seed=127} of catalog){
        for(const [i,[part,draw]] of Object.entries(layers).entries()){
          const layer=new Brush(settings,seed+129*i,{canvas,record:true});
          const label=id+' '+part;
          draw(layer,spec);
          assert.ok(layer.steps.length,label+' blank layer');
          const target=new Brush(settings,layer.seed,{canvas});
          for(const step of layer.steps){
            assert.ok(step.duration>0&&step.bounds.every(Number.isFinite),label+' bounds');
            for(const t of [0,.5,1]){
              assert.ok(step.tip(t).every(Number.isFinite),label+' tip');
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
