# Living Ink Studio

Open [demo.html](demo.html) in a browser. The file contains the complete studio, including its paintings, rigs and controls. It works offline. The independent JavaScript library is [dist/living-ink.esm.js](dist/living-ink.esm.js).

**Browse all** opens a searchable plate of 36 animated subjects. Try `manta`, `pine`, `woodland` or a rig name such as `wingedFlier`. Enter selects the first match. Switch the paper in the top bar to see the [Nocturne palette](previews/nocturne.png).

![Daylight studies of all 24 animals and 12 plants](previews/menagerie.png)

## Explore the studio

- **Procedural** shows the new paintings. Turn on **Stroke by stroke** to step through the brushwork or scrub with the slider. **Rig & wireframe** reveals the joints and mesh. Pause with Space when a control has no focus.
- **Follow pointer** steers the animal or directs its gaze. Click or press P for a burst of motion. For fish and birds with a catch sequence, drop a pearl. Touch or drag across plants to create gusts and ripples.
- **Compare** brings together the original watercolor, procedural painting, animated scan and earlier Yubai renderer. **Mesh rig** isolates the scan. These views are available for the two koi, barn swallow, red-crowned crane and grey heron. The magnifier opens all six original paintings, including the night heron study. The **Yubai** tab keeps the original comparison renderer and its own species controls.
- **Habitat** opens eight scenes. Click a poppy meadow to send the bee away from the flower and watch it return to the swaying bloom. Click the iris bank for a kingfisher dive. Try the kelp forest on dark paper.
- **Filmstrips** samples a motion cycle in 24 frames. Pick a frame to inspect it. Dive and catch strips are available for the flying birds and spine-driven swimmers.
- **Living ink look** controls opacity, tint, density, wash and blend. **Copy config** copies the current settings as JSON.

[See all eight habitat studies](previews/habitats.png)

You can open a study directly by appending a query to the file address, for example `?species=kingfisher`, `?species=crane&view=compare&strip=both` or `?habitat=maple-grove`. Add `#canvas2d` at the end to force software rendering.

## Use the library

This project was extracted from Yubai's `sumie-engine`. It has its own source, assets and build. The build writes only local artifacts. There are no runtime packages, app services or external asset requests. The module can be imported in Node for geometry and simulation. Painting and display require browser canvas APIs.

A minimal browser loop for a canvas with a drawing buffer of 960 × 560 pixels follows.

```js
import { Habitats } from './dist/living-ink.esm.js';

const canvas = document.querySelector('canvas');
const scene = Habitats.createPreset('poppy-meadow', { canvas });
let previous = performance.now();
function frame(time) {
  scene.step(Math.min((time - previous) / 1000, .05));
  previous = time;
  scene.draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
```

Use `LivingInk.listSubjects()` for IDs and metadata. `LivingInk.paint(id, { dark: false }, true)` returns ordered textures and replayable strokes. See [ARCHITECTURE.md](ARCHITECTURE.md) for writing new subjects, posing individual layers, composing scenes and releasing resources.

## Build and verify

Use Node 20 or later. The checked-in demo and module are ready to use. From a fresh checkout, run the following to rebuild after source changes.

```sh
npm ci --ignore-scripts
npm run build
npm test
```

The builder discovers the rigs and paintings, then produces a single HTML file and an ESM bundle. Tests check the offline packaging, source fingerprint, recorded brushwork in both palettes, mesh safety, pose reconstruction, anchor continuity, renderer behavior and habitat simulation. `node audit-rig.mjs` reports additional measurements for the five scanned subjects.

To export cropped, rig-ready WebP texture atlases, run `node bake.mjs manta fern kingfisher`. Omitting the IDs exports the original two koi, swallow and crane. The exporter uses headless Chrome with an isolated temporary profile. Set `CHROME_PATH` if needed. Each run writes both palettes and replaces `dist/atlases/manifest.json` with the selected set. Load the indicated image and pass its manifest entry and the image to `MeshRig.prepareFromBaked(id, entry, image)`.
