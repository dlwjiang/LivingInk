# Living Ink

Import from `dist/living-ink.esm.js`. Only the studio
bundle includes the comparison UI, legacy reference renderer and six PNGs.
Import, bind, pose, mesh and simulation run without a DOM. Painting needs
Canvas2D and Path2D. All times are seconds, points are `[x,y]` in a 506 × 506
square with y down, and angles are radians unless marked otherwise.

## Cloud dragon

The gallery dragon and the pearl flight share the spine, head currents and
paint passes in `src/dragon/`. The coiling spine rig in `src/rigs/coiling-spine.js`
samples a bounded trail from time alone. A seek reconstructs the delayed
motion of the whiskers, horns and mane as well as the spine and paws.

`src/catalog/fauna/dragon.js` records the still pose in eight layers for
stroke playback, thumbnails and PNG export. Its `renderFrame` draws the moving
bones into one reusable transparent sheet. The normal scene compositor places
that sheet in depth order and applies the ink controls on WebGL2 and Canvas2D.
The `cloud-pass` preset uses the same drawing.

The larger pearl flight has its own entry point, `living-ink/dragon`.
`src/dragon/player.js` mounts it on a transparent canvas. The interactive study
in `src/dragon/studio.js` adds its own paper, controls and comparison views.
`encounter.js` drives the head and spine. `intake.js` bends each throw into the
moving mouth on a staggered schedule shared with `timing.js`. The Archive
flight samples the muzzle at `TOSS_AT` and carries the last visible pearl
along a separate arc to the target at `LAND_AT`.

After changing the head, paws or plume in `src/dragon/art/`, run
`node bake-dragon.mjs` and rebuild. The baker uses local Chrome (or
`CHROME_PATH`) to derive `stamps.js` from the eight WebPs. It keeps coverage,
luminance and gold highlights so workers and embedded players can paint
synchronously. Normal builds use the checked-in stamps and need no browser.

`build-dragon.mjs` supplies the virtual `./art.js` module at build time.
The offline gallery embeds one shared art table and reconstructs the standalone
study or the module when requested. The hosted gallery loads the separate
files on demand. The main drawing library includes the compact stamps. The
full-resolution WebPs and pearl choreography belong to the flight entry point.

## Where to work

- `src/core/` owns math, paper and recorded brush operations, Field, registration,
  grid construction and area protection (`geometry.js`), and rendering (`mesh-rig.js`).
- `src/rigs/` registers factories. Each factory prepares one spec. The spec and
  bind results are shared across actors. Keep motion state on the actor.
- `src/catalog/{fauna,flora}/` owns art and rest geometry. Shared drawing routines
  include `src/catalog/watercolor.js`, `ribbons.js`, `plumage.js`, `pelt.js` and
  `flora/wood.js`. Each subject has its own registration file.
- `src/core/player.js` implements `LivingInk.mount(canvas, id, options)`.
  It prepares the layers once and poses them on a transparent canvas. Keep
  animation time in seconds. Call `dispose()` when removing the canvas.
- `src/painter.js` paints nearby gallery cards and habitat actors in up to two
  local workers. Each job returns cropped RGBA buffers in layer order. Without
  worker canvas support, the studio advances `LivingInk.paintLayers` a few
  layers per task. `LivingInk.paint` still returns all layers synchronously.
- `src/gallery.js` shares a `MeshRig.SceneRenderer` among visible portraits.
  `drawOne` presents one actor. `suspend(actor, 12)` keeps the twelve most
  recently suspended actors ready for scrolling or resuming. Use `remove`
  for immediate release and `clear` when changing palettes.
  `MeshRig.portraitView` leaves room for a moving tip outside the rest square.
- `portable.mjs` splits the player, rigs and drawings into local chunks at
  build time. `src/export.js` walks that dependency list when the user copies
  an animated card. Each snippet contains one rig, one subject and their
  dependencies. It mounts on the preceding canvas and defines no globals.
- `src/habitats/` owns simulation, attachment order and atmospheric passes.
  `src/compat.js` exposes the studio's original Paper, Rig, Creatures and MeshRig
  alongside LivingInk, Field, Habitats and Atmosphere.

## Add one subject

1. Create `src/catalog/fauna/<id>.js` or `src/catalog/flora/<id>.js`. Use a
   unique lowercase ID. Import the registry and author the spec and layers in
   that file. The following geometry illustrates the contract.
2. Use the part names in the table. Declare layers back to front. Each function
   receives `(brush,spec)`. The engine calls `finish()` once per layer. The
   seed is `(subject.seed ?? 127) + 129 * layerIndex`. Use `b.r()` for variation.
3. Bind interaction points with `spec.anchors`. Values are `[x,y,part]`. Omit
   part for the primary layer. Named points override rig defaults.
4. Run `node build.mjs` and `node verify.mjs` from
   the repo root. The builder imports rigs first, then each catalog directory
   in sorted filename order. The verifier discovers subjects automatically.
   Include the new subject in a scene in `src/habitats/presets.js` for the
   habitat coverage test. The studio appends new IDs to its catalog automatically.
   No reference painting is required. Regenerate the bundles after merge.

```js
import { LivingInk } from '../../core/registry.js';

LivingInk.registerSubject({
  id: 'example', name: 'Leaf study', kind: 'flora', archetype: 'cantileverSway',
  group: 'Sway Stems', summary: 'A single stem carries a leaf in the breeze',
  labels: { stem0: 'Stem', cluster0: 'Leaf' },
  spec: {
    center: [250,250],
    stems: [[[250,430],[250,270],[265,100]]],
    clusters: [{stem:0, root:[265,100], tip:[310,80]}],
    anchors: {perch:[265,100,'stem0']}
  },
  layers: {
    stem0(b) { b.stem([250,430,250,310,250,205,265,100], 6); },
    cluster0(b) { b.leaf(265,100,310,80,12,'jade'); }
  }
});
```

For fauna use `kind:'fauna'` and a matching rig. See `fauna/sumi.js` and
`fauna/swallow.js` for complete authored examples. Brush helpers accept
`leaf(x,y,u,v,width,color,opacity,bend)`, `petal(x,y,rx,ry,angle,color,opacity)`,
and `stem` or `tendril(cubic,width,color,opacity)` with a flat eight-number cubic.
Use `LivingInk.paint(id,{dark:false},true)` to record replayable steps.

### Painting a wash

Use pigment names from both palettes in `src/core/paper-brush.js`. The helpers
in `src/catalog/watercolor.js` build linear (`flow`) and radial (`pool`) gradients
in the same 506 px space as the drawing. Give them at least two stops. A stop
can be a name, `[name, alpha]` or `[name, alpha, position]` with alpha and
position between 0 and 1. The brush resolves each stop on the target canvas
when painting or replaying a mark.

```js
import { flow, stain } from '../watercolor.js';

// Inside a layer function in src/catalog/flora/
const blade = 'M153 365 Q138 246 318 112 Q263 288 153 365Z';
b.wash(blade, flow(153,365,318,112,'cedar','olive',['sage',.22]), .85);
b.clip(blade, () => {
  stain(b,189,282,37,16,-.62,['sage','olive'],.56);
});
```

Use `b.group(label,seconds,callback)` for related marks such as a tuft of fur
or a single webbed toe. Keep separate structures on separate replay steps.
`ribbon(axis, width)` sweeps a wash along rig knots. The width function
receives the fraction along the knot list, station index and signed side.
Its `shape()` gives a closed path for a wash, and `edge(side)` returns the
points along one edge. Keep the axis and rig chain in the same coordinate
system. A mark drawn directly on the canvas bypasses recording.

## Rig inputs and parts

All specs require `center`. Chains run root to tip, have at least two distinct
stations and use nonzero link lengths. Indexed parts start at zero. A pair
means `[root,tip]`. See `test/fixtures.mjs` for minimal geometry for each new rig.

| Archetype | Spec and painted parts |
| --- | --- |
| spineWave | `spine` for body, optional `eye`, `anchorIdx`, `fins: [[root,polygon],…]`, `finRoots`, `finTypes` for fin0… and `tailSpec: {root,lobeA,lobeB,len}` for a forked tail. An unbranched tail follows the spine. Set `train` to the index of a long fin that follows the tail wake, as in betta. |
| wingedFlier | body uses `axial` from occiput to rump, interior `anchorIdx`, `heading`, `eye`, `beak: {root,tip,grip}`, optional `feet`. Supply two four-station `wings` for wing0/1 and the three-link `aero` record shown in swallow.js (sweeps, elevation, excursion, yaw and camera pitch in degrees). Use one `tailChain` or two `streamers` for tail. The long-neck profile uses `torso`, `neckChain`, `tailChain`, two three-link `legChains` and leg0/1. Optional `foldAngle` pair for perch. Omit legacy scanProfile on new art. |
| sentinelIK | body, neck, leg0/1 use `chest`, `neck`, `eye`, `beak`, `legs` (two hip/knee/foot triples). Scan masks are calibrated to the standing heron. |
| seatedCompanion | body, head use `feet`, `head`. Optional `ears` pivots and `earTips` for ear0…, `eyes` triples [x,y,angle] for blinking eye0…, `throat` pivot, `tail` chain, `tailSweep` multiplier, `lookRange` multiplier and `hop:true`. Use `farSocket:true` and paint farSocket and eye1 before the head for an occluded eye. Drive with local `extra.pointer`, `hop` impulse and `crouch`. |
| hingedFlitter | body uses `axis`, wing0… use two or four `wings` pairs, optional `buzz` in rad/s and `feet`. `perchSweep` sets the resting angle. Optional `hinge: {maxFold,sweep,lag,trails}` folds along the body. Two trail chains on the hindwings drive lagging streamers. |
| rayGlide | body and fin0/1 use a continuous surface driven by `nose`, `center`, `span` and two `ridges`. A separate `tail` chain starts on the disc and emits a wake. |
| radialPulse | bell uses `rim` points, tentacle0… use `tentacles` chains starting on the rim. Optional pulse `rate`. |
| carapacePaddle | shell, head, tail, flipper0…3 use `head`, `tail` pairs and four `flippers` pairs. Drive with `extra.angle` and `retract`. |
| segmentedFlick | body uses `axis`, leg0… use `legs` chains with two or more stations, antenna0/1 use two `antennae` chains. Drive with `extra.flick` or dart. |
| cantileverSway | stem0… use `stems` chains, cluster0… use `clusters: [{stem,root,tip}]`. Optional `parents: {1:0}` attaches stem1 to stem0. Parents must precede children. Use `submerged:true` to sample currents. Exports root, perch, perch0…, shed0… and triggered names in `pose.shed`. |
| pendulumStrand | bough uses `bough` chain, strand0… use `strands` chains starting on the bough. Exports root, perch and tip0… |
| buoyantPad | pad0… use `pads: [{center,radius,slit}]`. Draw the slit in the wash. Supply `rim` points per pad for a custom outline guide. Optional petal0… use `petals: [{pad,root,tip}]`. Exports seat, perch and seat0… |

## A single drawing

The gallery, copied HTML and `LivingInk.mount` default to `ink: 'sumi'`.
The brush converts pigment to neutral ink as each wash dries, preserving the
alpha, grain and pooling. Pass `ink: 'color'` for watercolor. The low-level
`LivingInk.paint` keeps color as its default so the studio can change its
monochrome slider and the review can reproduce the original reference set.

The player accepts `dark` for light marks on dark paper, `speed` as a
multiplier, `autoplay` to override the system motion preference and
`forceCPU` for a Canvas2D surface. It returns `play()`, `pause()`,
`seek(seconds)` and `dispose()`. Calling `mount` again on the same canvas
releases the previous player.

When adding a rig, keep the registration name and filename paired, for
example `wingedFlier` in `winged-flier.js`. The offline copy test in
`npm run test:gallery` exercises every card in a fresh document.

## Runtime contracts

`LivingInk.registerArchetype(name, spec => rig)` returns control to the registry
after module registration. A rig provides `bind(x,y,part)` returning at least
`{x,y,part}`, `pose(p,extra)` filling `p.lines`, `deform(p,bound)` returning
a point, and rest-space `anchors`. Optional `base(p,x,y,part)` supplies a
positive affine fallback. `articulation.js` implements this interface for
chain and hinge rigs. Add a geometry fixture when adding an archetype.

Call `LivingInk.pose(id,t,mode,steer,boost,lag,gaze,extra)`. All arguments after
time are optional. Modes include ambient, glide, dart, turn, breathe, pearl, flit,
perch and rest. Rest returns the original coordinates even with active controls.
`anchors(pose)` returns local live points. `mesh(id,part,bounds,step,visible)`
binds once. `update(mesh,pose)` writes local Float32 positions and limits
deformation if a face would collapse. Use `deformSafe(pose,v,mesh.lambda)`
for matching overlays. `MeshRig.move` adds view scale, rotation and optional
reflection. A reflected view reverses the entire winding after local checks.

```js
import { Habitats, Field } from './dist/living-ink.esm.js';
const habitat = new Habitats.Habitat({canvas, field:new Field(7), stones:[[70,170,26]]});
const fish = habitat.add('sumi', {x:110,y:130,z:1,scale:.25,vx:12,wake:.6});
habitat.step(1/60);
habitat.draw();
```

Call step and draw each frame, then `dispose()` on teardown. Omit canvas for
simulation alone. Field samples return two-component vectors. Events use
world coordinates. Habitat supplies each actor with its own spring state and
the shared clock. `habitat.perch(rider,host,'perch','feet',1)` attaches on
the next step, applies a landing impulse and follows live world anchors.
Use `'seat'` or `'seat1'` for pads. One rider occupies each host. Reattaching
releases the previous occupant. `habitat.release(rider)` resumes its mode.
Draw order follows ascending z independently of attachment order.
