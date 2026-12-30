<h1 align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="previews/living-ink.png">
    <img src="previews/living-ink.gif" alt="Living Ink Studio — a barn swallow flies below plum blossoms as a koi swims past a water lily" width="100%">
  </picture>
</h1>

<p align="center">
  <strong>25 animals · 12 plants · 13 motion rigs · 9 habitats</strong><br>
  <a href="https://github.com/dlwjiang/LivingInk">GitHub</a> · <a href="#install">Install</a> · <a href="demo.html">Offline gallery</a> · <a href="#cloud-dragon">Cloud dragon</a> · <a href="#use-a-drawing">Copy a drawing</a> · <a href="ARCHITECTURE.md">How it works</a>
</p>

A koi turns its tail. A fox blinks. A plum branch bends under a sparrow. Each study in **Living Ink** is painted in code, stroke by stroke, then animated with a rig you can inspect.

## Install

For a browser project with a bundler, install the prebuilt modules from [GitHub](https://github.com/dlwjiang/LivingInk). They have no runtime dependencies.

```sh
npm install github:dlwjiang/LivingInk
```

Append `#<commit>` to the GitHub specifier to pin a revision. For work in two sibling checkouts, use `npm install ../LivingInk` from your app instead. The package is marked private to prevent accidental publication to the npm registry.

```js
import { LivingInk } from 'living-ink';

const canvas = document.createElement('canvas');
canvas.width = canvas.height = 512;
canvas.style.cssText = 'width: 256px; max-width: 100%; height: auto';
canvas.setAttribute('role', 'img');
canvas.setAttribute('aria-label', 'Cloud dragon');
document.body.append(canvas);

const player = LivingInk.mount(canvas, 'dragon', { ink: 'sumi' });
// player.dispose();  // call before removing the canvas
```

**Using a plain browser module?** Open the gallery and choose **Library → Module file**. Pick a subject, save [living-ink.esm.js](dist/living-ink.esm.js) next to your script and choose **Copy JS**. In the example above, change the import path to `'./living-ink.esm.js'`. Use a page served by your project. For a file you can open directly from disk, use [Copy HTML](#use-a-drawing).

## Cloud dragon

The gallery, Studio, **Cloud Pass** habitat and `LivingInk.mount(canvas, 'dragon')` all use Yubai’s dragon. Its mane, antlers and whiskers flow independently as it coils within the frame. Choose **Sumi ink** (`ink: 'sumi'`, the default) for liquid ink or **Color** (`ink: 'color'`) for gold scales. Both work offline, including in **Copy HTML**.

For a pearl catch and the transition from ink to gold, use **Pearl flight**. The same dragon intercepts a single pearl or gathers a whole group into its mouth.

**Try the flight offline.** Download [dragon.html](dragon.html) as a raw file and open it. Append `#batch` to its file URL for seven pearls, `#compare` for the finishes or `#head` to inspect the flowing horns and whiskers. Press **T** to adjust the pearl count. The gallery also opens this study from the dragon card.

In **Archive**, one dragon inhales the group and keeps the last pearl in its mouth through the turn. It opens its jaws and tosses the pearl toward the lower left on wide screens or the upper left on compact screens. Use **Catch** (`C`) and **Toss** (`X`) to pause at either moment. The small Archive box is a preview of the destination. The transparent player leaves that space for your own interface.

```js
import { mountDragon } from 'living-ink/dragon';

const canvas = document.createElement('canvas');
canvas.width = 960;
canvas.height = 560;
canvas.style.cssText = 'width: 100%; height: auto';
canvas.setAttribute('role', 'img');
canvas.setAttribute('aria-label', 'Dragon catching pearls');
document.body.append(canvas);

const player = await mountDragon(canvas, {
  pearls: 7, finish: 'reveal', exit: 'archive'
});
```

For a direct module download choose **Library → Cloud Dragon · Pearl flight → Module file** and import from `'./dragon.esm.js'` ([download](dist/dragon.esm.js)). Each flight lasts 6.25 seconds at normal speed. On the Archive route, the dragon releases the pearl at 2.42 seconds and glides steadily off the canvas as the pearl lands. It plays once by default and starts on a still pose for reduced motion. Use `player.pause()`, `player.seek(1.1)` in seconds, `player.play()` to resume or replay and `player.dispose()` on removal.

| Option | Values |
| --- | --- |
| `pearls` | Positive integer, default `1`. The study slider shows 1–24. |
| `finish` | `'reveal'` changes ink to gold on contact. Use `'ink'` or `'gold'` for one palette. |
| `exit` | `'archive'` (default), `'sky'` or `'dive'` |
| `target` | Optional `{ x, y }` in canvas drawing buffer pixels, measured from the top left. The Archive toss lands here at 3.33 seconds. |
| Playback | `autoplay`, `loop`, `speed` and an optional `onFinish` callback after each flight |

## Use a drawing

**Download [demo.html](demo.html) and open it in a browser.** On GitHub, choose **Download raw file** on the file page. That single file contains the entire gallery and works offline.

The gallery opens in black-and-white **Sumi ink**. Visible studies move automatically unless your device requests reduced motion. Use **Play** or **Pause** to control the whole grid. Choose **Color** for the original watercolor pigments, or switch the paper for a night palette.

| Where you want to use it | What to do |
| --- | --- |
| A web page | Click **Copy HTML** on any card. Paste it into the body of a page that accepts inline scripts. The drawing, rig and player travel together. |
| A design file, document or slide | Open **⌄** beside **Copy HTML**, choose **PNG**, then **Copy PNG** or **Save PNG**. You get a transparent 1024 × 1024 still. |
| A JavaScript project | Choose **JavaScript**, save the library beside your module, then paste the example. One library works for the entire collection. |

Exports use the chosen inks and omit the paper and rig guides. Try two HTML snippets on the same page. They animate independently. If the browser blocks the clipboard, copy the selected code by hand or save the file.

## The collection

Search the gallery by name, group or rig. The original 36 subjects are shown below. Pass their labels or `'dragon'` to `LivingInk.mount` and use `LivingInk.listSubjects()` for the current collection.

![The original 36 ink paintings arranged in six rows, each labelled with its JavaScript ID](previews/sumi.png)

[Watercolor collection](previews/menagerie.png) · [Nocturne collection](previews/nocturne.png) · [Eight habitats](previews/habitats.png)

## Inside the studio

- **Show rigs** reveals the joints across the gallery. Open **Rig** on a single study to watch the mesh flex with the brushwork.
- **Stroke by stroke** begins on blank paper. Pause, scrub or step with the arrows. Pick a layer in **Painting order** to see how it was built. Fine marks such as fin rays sometimes share a step.
- **Live** restores the painting. Try **Follow pointer**, click for a burst of motion, or drop a pearl for a fish or bird to catch. **Filmstrips** lets you inspect a motion cycle frame by frame.
- **Habitats** puts the rigs together. Click the reeds in Lotus Pond to move a dragonfly between perches. Watch a bee follow a swaying flower in Poppy Meadow, or try the kelp forest on dark paper.
- **Living ink look** adjusts tint, opacity, density, wash and blend. **Copy config** copies the studio settings as JSON. **Use** opens the gallery export options.

After opening the local file, append `?species=fox&inspect=rig`, `?species=plum-blossom&inspect=strokes` or `?habitat=maple-grove` to jump straight to a study. Add `&ink=color` for watercolor or `#canvas2d` to force software rendering.

<details>
<summary><strong>Compare the paintings with their references</strong></summary>

The [fidelity review](audit/index.html) puts all 36 watercolor studies beside the earlier drawings and reference paintings. Select **Inspect** to enlarge a study, crossfade between versions or save the transparent drawing. The original Yubai paintings guide both koi, the barn swallow, crane and heron. Generated watercolor studies guide shape and pigment for the other 31 subjects.

In the studio, **Compare** shows the original watercolor, procedural painting, animated scan and earlier Yubai renderer for the five original subjects. **Scan rig** isolates the scan. The magnifier opens the six original paintings, including the night heron. **Yubai** keeps the original renderer and species controls.

[Before and after](audit/examples.png) · [Motion details](audit/motion.png) · [Findings and method](audit/README.md)

</details>

## JavaScript

The [browser module](dist/living-ink.esm.js) has no runtime packages or external asset requests. In a project with the repository layout, give it a canvas and a subject ID.

```html
<canvas id="fox" width="512" height="512" style="width: 260px; max-width: 100%; height: auto"
        role="img" aria-label="Red fox"></canvas>
<script type="module">
  import { LivingInk } from './dist/living-ink.esm.js';

  const player = LivingInk.mount(document.querySelector('#fox'), 'fox');

  // player.pause();
  // player.seek(1.5);    // seconds
  // player.play();
  // player.dispose();    // before removing the canvas
</script>
```

Pass `{ ink: 'color', dark: true, speed: 0.8 }` as a third argument for slower watercolor motion on a dark background. The canvas stays transparent. Use `{ autoplay: false }` for a still first frame. The player pauses offscreen and follows reduced-motion preferences until you choose playback explicitly.

Use `LivingInk.listSubjects()` for names and IDs. The lower-level `LivingInk.paint('fox', { ink: 'sumi' }, true)` returns ordered textures and replayable brushwork. Omitting `ink` from `paint` keeps the source watercolor pigments available for custom rendering.

<details>
<summary><strong>Animate a habitat</strong></summary>

Use a canvas with a 960 × 560 drawing buffer.

```js
import { Habitats } from './dist/living-ink.esm.js';

const canvas = document.querySelector('canvas');
const scene = Habitats.createPreset('poppy-meadow', { canvas });
let previous = performance.now();
function frame(time) {
  scene.step(Math.min((time - previous) / 1000, 0.05));
  previous = time;
  scene.draw({ monochrome: 1 });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
```

See [the architecture guide](ARCHITECTURE.md) for writing new subjects, posing individual layers, composing scenes and releasing resources. Geometry and simulation also run in Node. Painting needs browser canvas APIs.

</details>

## Work on Living Ink

Living Ink grew out of Yubai’s `sumie-engine`. This repository has its own source, assets and build. To run the studio locally from a fresh checkout, use Node 20 or later.

```sh
npm ci --ignore-scripts
npm run dev
```

The development command builds the studio, prints the [gallery URL](http://127.0.0.1:5190/) and opens it on macOS. It watches `src/` and `references/`. Use `npm run dev -- --no-open --port 5191` to change the port and skip opening a browser. Ctrl+C stops the server.

<details>
<summary><strong>Build, test and regenerate previews</strong></summary>

```sh
npm run build
npm test
npm run test:gallery
node test/review.mjs
```

The build writes `demo.html`, `dragon.html`, `dist/living-ink.esm.js`, `dist/dragon.esm.js` and the hosted site in `site/`. Use `npm run build:offline` for just the four portable files. The core checks cover offline packaging, source fingerprints, brush replay, mesh safety, pose reconstruction, anchors and habitat simulation.

Only the hosted studio loads [Vercel Web Analytics](https://vercel.com/docs/analytics/quickstart). In the Vercel project, open **Analytics** and select **Enable** before deploying. Visit the deployed studio to check that page views appear in the dashboard.

The two browser checks run offline with isolated Chrome profiles. They exercise the gallery, rigs, stroke controls, copied animations, PNG and library exports, and the review page with and without scripts. Set `CHROME_PATH` outside the default macOS installation. Run `node audit/readme.mjs` with local Chrome and FFmpeg to regenerate the animated cover, still cover and sumi collection.

Run `node test/performance.mjs` to measure the gallery in Chrome with and without WebGL. To compare an earlier build, run `node test/performance.mjs path/to/older-demo.html` on the same machine. The medians measure main-thread work to update every visible card during playback and after pausing and resuming. They exclude GPU completion and display refresh time.

`node audit-rig.mjs` reports measurements for the five scanned subjects. To bake cropped WebP textures, run `node bake.mjs manta fern kingfisher`. Omitting IDs selects the original two koi, swallow and crane. Each run writes both palettes and replaces `dist/atlases/manifest.json` with the selected set. Pass its entry and the loaded image to `MeshRig.prepareFromBaked(id, entry, image)`.

</details>
