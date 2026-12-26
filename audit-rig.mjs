// Offline measurements of the reference rigs. Uses the built library without file writes.
// Run with node audit-rig.mjs. Counts are diagnostics, not gates.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {inflateSync} from 'node:zlib'
import vm from 'node:vm'
import { Rig as R, MeshRig as M, Paper } from './dist/living-ink.esm.js'

const read = path => readFileSync(new URL(path, import.meta.url))
const {cos, sin, hypot, PI} = Math
const rad = PI / 180
const range = values => [Math.min(...values), Math.max(...values)].map(x => +x.toFixed(2))
const dist = (a,b) => hypot(a[0]-b[0], a[1]-b[1])
const arc = pts => pts.slice(1).reduce((v,p,i) => v + dist(p,pts[i]), 0)
const sample = (n,fn) => Array.from({length:n}, (_,i) => fn(i))
const crossings = a => a.filter((v,i) => i && a[i-1]*v < 0).length

// Proposed joint targets only. No new skinning or rendering happens here.
function projectedTip(swallow, side, phase) {
  const lengths = swallow ? [54,68,144] : [78,84,114]
  const sweep = swallow ? [-6,-14,-41] : [-6,12,-5]
  const fold = swallow ? [-22,42,-30] : [-14,28,-14]
  const yaw = (swallow ? 4 : 35)*rad, elevation = (swallow ? 23 : 9)*rad
  let X=0, Y=0, Z=0
  for (const [j,L] of lengths.entries()) {
    const q = phase - [0,.30,swallow ? .72 : .52][j]
    const h = q + .16*(1-cos(q)), recovery = R.smooth(0,.85,-sin(h))
    const a = ((swallow ? 6 : 11) + (swallow ? 64 : 63)*cos(h))*rad
    const b = (sweep[j] + fold[j]*recovery + 7*sin(h))*rad
    X += L*sin(b)
    Y += L*cos(b)*sin(a)
    Z += side*L*cos(b)*cos(a)
  }
  const d = X*sin(yaw)+Z*cos(yaw)
  return Y*cos(elevation)-d*sin(elevation)
}

for (const id of ['swallow','crane']) {
  const heading = R.specs[id].heading, sign = Math.sign(cos(heading))
  for (const mode of ['ambient','dart','turn']) {
    const poses = sample(1200,i => R.pose(id,i/60,mode))
    for (const k of [0,1]) {
      const up = poses.map(p => {
        const [r,,,t] = p.lines[k]
        return sign*((t[0]-r[0])*sin(heading)-(t[1]-r[1])*cos(heading))
      })
      console.log(id,mode,k,'up',range(up),'crossings',crossings(up))
    }
  }
  for (const k of [0,1]) {
    const up = sample(361,i => projectedTip(id==='swallow',2*k-1,i*rad))
    console.log(id,'proposed full stroke',k,'up',range(up),'crossings',crossings(up))
  }
}
for (const id of ['sumi','ochre']) {
  const turns = sample(1200,i => {
    const pts = R.pose(id,i/60,'ambient').lines[0]
    return pts.slice(2).reduce((sum,c,j) => {
      const [a,b] = [pts[j],pts[j+1]]
      const x=b[0]-a[0], y=b[1]-a[1], u=c[0]-b[0], v=c[1]-b[1]
      return sum + Math.atan2(x*v-y*u,x*u+y*v)/rad
    },0)
  })
  console.log(id,'rest bend',R.specs[id].restBend.reduce((a,b)=>a+b)/rad,
    'ambient bend',range(turns),'mean',turns.reduce((a,b)=>a+b)/turns.length)
}

// Reuse the studio's strike envelope. Start the event at global t = 0.
const app = read('src/app.js').toString()
const strikeAt = vm.runInNewContext(app.slice(app.indexOf('function heronStrikeAmount'),
  app.indexOf('function draw(){'))+'\nheronStrikeAmount', {Rig:R})
function poseAt(id,mode,t,lag) {
  const strike = mode==='pearl' ? strikeAt({age:t,catchTime:.82}) : 0
  return R.pose(id,t,mode,0,Math.max(0,strike)*.55,lag,[0,0],{strike})
}
const catchPose = poseAt('heron','pearl',.82,0)
const targetPose = R.pose('heron',.82,'pearl',0,.55,0,[0,0],{strike:1.12})
const tip = (pose,x,y) => R.deform(pose,R.bind('heron',x,y,'neck'))
console.log('heron neck rest/catch',arc(R.specs.heron.neck),arc(catchPose.lines[0]),
  'bill error',dist(tip(catchPose,113,123),tip(targetPose,144,103)))
for (const [i,leg] of R.specs.heron.legs.entries()) {
  const errors = sample(1200,j => {
    const [,k,f] = R.pose('heron',j/60,'ambient').lines[i+1]
    return dist(k,f)-dist(leg[1],leg[2])
  })
  console.log('heron leg',i,'ambient lower link error',range(errors))
}

// Narrow decoder for these five non-interlaced RGB8 scans. No browser colour management.
function rgbScan(name) {
  const buf = read('references/nb-'+name+'.png'), chunks = []
  assert.deepEqual([buf.readUInt32BE(16),buf.readUInt32BE(20),buf[24],buf[25],buf[28]],
    [506,506,8,2,0])
  for (let i=8; i<buf.length;) {
    const len=buf.readUInt32BE(i)
    if (buf.toString('ascii',i+4,i+8)==='IDAT') chunks.push(buf.subarray(i+8,i+8+len))
    i += len+12
  }
  const raw=inflateSync(Buffer.concat(chunks)), stride=506*3
  const rgb=new Uint8Array(506*stride), rgba=new Uint8ClampedArray(506*506*4)
  let pos=0
  for (let y=0; y<506; y++) {
    const f=raw[pos++]
    assert.ok(f<=4)
    for (let x=0; x<stride; x++) {
      const i=y*stride+x, a=x>=3 ? rgb[i-3] : 0, b=rgb[i-stride]||0
      const c=x>=3 ? rgb[i-stride-3]||0 : 0
      const p=a+b-c, A=Math.abs(p-a), B=Math.abs(p-b), C=Math.abs(p-c)
      const paeth=A<=B && A<=C ? a : B<=C ? b : c
      rgb[i]=raw[pos++]+[0,a,b,Math.floor((a+b)/2),paeth][f]
      rgba[4*Math.floor(i/3)+i%3]=rgb[i]
    }
  }
  for (let i=3;i<rgba.length;i+=4) rgba[i]=255
  return rgba
}
function makeCanvas() {
  let pixels
  const ctx={drawImage(im){pixels=im},getImageData(){return {data:pixels}},putImageData(){}}
  return {width:506,getContext:()=>ctx}
}
Paper.canvas=makeCanvas
const files={swallow:'dawn-swallow',crane:'dawn-crane',heron:'style-nihonga-heron',
  sumi:'dawn-koi-sumi',ochre:'dawn-koi-ochre'}
for (const [id,name] of Object.entries(files)) {
  const source=M.pigment(rgbScan(name)), pixels=source.getContext().getImageData().data
  const renderer={layers:[]}
  M.Renderer.prototype.set.call(renderer,id,[{part:'scan',source}])
  const {mesh}=renderer.layers[0], {indices:I,vertices:V}=mesh, ink=[]
  for (let i=0; i<I.length; i+=3) {
    const a=V[I[i]], b=V[I[i+1]], c=V[I[i+2]]
    const x=Math.floor((a.x+b.x+c.x)/3), y=Math.floor((a.y+b.y+c.y)/3)
    if (pixels[4*(506*y+x)+3]>=32) ink.push(i)
  }
  console.log(id,'scan triangles',I.length/3,'pigmented centroids',ink.length)
  const auditModes = R.specs[id].wings
    ? ['ambient','glide','dart','turn','breathe','pearl']
    : id==='heron' ? ['ambient','turn','pearl'] : ['ambient','turn']
  for (const mode of auditModes) {
    for (const flex of R.specs[id].wings ? [.35, 1, 1.5] : [1]) {
      const spring=new R.Spring()
      let minRatio=Infinity
      const counts=sample(mode==='pearl' ? 120 : 300, j => {
        const t=j/60, isWing=Boolean(R.specs[id].wings)
        const steer=isWing ? (mode==='turn'?sin(t*1.38):mode==='pearl'?.55:0) : 0
        const burst=isWing ? (mode==='dart'?(j%45<8?1:0):mode==='pearl'?.65:0) : 0
        const lag=spring.update(.65*sin(5.15*t)+steer,1/60)
        const p=isWing
          ? R.pose(id,t,mode,steer,burst,lag,[steer,cos(t)],mode==='pearl'
              ? {flex,flare:Math.pow(Math.max(0,sin(t*3)),2),bank:steer,head:id==='crane'?.10:.16,catchSnap:.16,beakOpen:.6}
              : {flex})
          : poseAt(id,mode,t,lag)
        const xy=R.update(mesh,p)
        let n=0
        for (const i of ink) {
          const a=2*I[i], b=2*I[i+1], c=2*I[i+2]
          const det=(xy[b]-xy[a])*(xy[c+1]-xy[a+1])-(xy[c]-xy[a])*(xy[b+1]-xy[a+1])
          const rA=mesh.restArea[i/3]
          if (rA>1e-6) minRatio=Math.min(minRatio,det/rA)
          if (det<=0) n++
        }
        return n
      })
      const invFrames=counts.filter(Boolean).length
      console.log(mode,'flex='+flex,'frames with inversions',invFrames,'/',counts.length,
        'max inverted',Math.max(...counts),'minAreaRatio',minRatio.toFixed(3))
      if (R.specs[id].wings || id==='heron') {
        assert.equal(invFrames,0,`${id} ${mode} flex=${flex} had ${invFrames} inverted frames`)
      }
    }
  }
}
