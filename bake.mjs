#!/usr/bin/env node
// node bake.mjs [subject ...] exports shelf-packed WebP layers for both palettes.
// The occupancy bitsets and coordinates feed MeshRig.prepareFromBaked directly.
import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { LivingInk } from "./dist/living-ink.esm.js";

const execFileAsync = promisify(execFile);
const chrome = process.env.CHROME_PATH || (process.platform === "darwin"
  ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  : process.platform === "win32" ? "chrome.exe" : "google-chrome");

const args = process.argv.slice(2);
const species = args.length ? [...new Set(args)] : ["sumi", "ochre", "crane", "swallow"];
for (const id of species) {
  if (!/^[a-z0-9_-]+$/i.test(id) || !LivingInk.getSubject(id)) {
    throw Error("Unknown Living Ink subject " + JSON.stringify(id) + ". Available subjects include " +
      LivingInk.listSubjects().map(s => s.id).join(", "));
  }
}

// Embed the entire module to avoid fetching imports from a file URL. Only
// this temporary page and its isolated browser profile are needed to paint.
const coreSrc = await readFile(new URL("./dist/living-ink.esm.js", import.meta.url), "utf8");
const bakeHtml = `<!doctype html>
<html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'">
</head><body>
<pre id="out"></pre>
<script type="module">
${coreSrc}

try {
const SPECIES = ${JSON.stringify(species)};
const BRUSH = { wet: 0.68, dry: 0.55, grain: 0.46 };

function encodeBits(bits) {
  const bytes = new Uint8Array(Math.ceil(bits.length / 8));
  for (let i = 0; i < bits.length; i++) {
    if (bits[i]) bytes[i >> 3] |= (1 << (i & 7));
  }
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function packRects(items, pad = 4) {
  // Try candidate widths and pick the one minimizing atlas area (VRAM)
  const sorted = items.map((it, idx) => ({ idx, w: it.w, h: it.h }))
    .sort((a, b) => b.h - a.h || b.w - a.w);
  const maxItemW = Math.max(...items.map((it) => it.w)) + pad * 2;
  const totalArea = items.reduce((s, it) => s + (it.w + pad) * (it.h + pad), 0);
  const idealW = Math.ceil(Math.sqrt(totalArea * 1.15) / 16) * 16;
  const candidates = [];
  for (let w = Math.max(256, Math.ceil(maxItemW / 16) * 16); w <= 1536; w += 32) {
    candidates.push(w);
  }
  if (!candidates.includes(idealW) && idealW >= maxItemW) candidates.push(idealW);

  let best = null;
  for (const maxW of candidates) {
    let x = pad, y = pad, rowH = 0, usedW = 0;
    const placed = new Array(items.length);
    for (const r of sorted) {
      if (x + r.w + pad > maxW && x > pad) {
        x = pad;
        y += rowH + pad;
        rowH = 0;
      }
      placed[r.idx] = { ax: x, ay: y };
      x += r.w + pad;
      if (x > usedW) usedW = x;
      if (r.h > rowH) rowH = r.h;
    }
    const atlasW = Math.ceil(usedW / 4) * 4;
    const atlasH = Math.ceil((y + rowH + pad) / 4) * 4;
    const area = atlasW * atlasH;
    if (!best || area < best.area) {
      best = { atlasW, atlasH, area, placed };
    }
  }
  return best;
}

const tCotton0 = performance.now();
Paper.cotton();
const cottonMs = performance.now() - tCotton0;

const result = { cottonMs, entries: {}, images: {}, timings: {} };

for (const dark of [false, true]) {
  const theme = dark ? "dark" : "light";
  for (const id of SPECIES) {
    const key = id + "-" + theme;
    const t0 = performance.now();
    const painted = Creatures.paint(id, { ...BRUSH, dark }, false);
    const paintMs = performance.now() - t0;

    const step = 8;
    const nx = Math.ceil(506 / step), ny = Math.ceil(506 / step);
    const dx = 506 / nx, dy = 506 / ny;

    const crops = painted.map((raw) => {
      const crop = raw.source._crop;
      const fullW = crop.fullW || raw.source.width;
      const s = fullW / 506;
      const { x: cx, y: cy, w: cw, h: ch, pixels: pix } = crop;
      const bits = new Uint8Array(nx * ny);
      for (let j = 0; j < ny; j++) {
        for (let i = 0; i < nx; i++) {
          const x = i * dx, y = j * dy;
          const l = Math.max(cx, Math.floor(x * s) - 2);
          const t = Math.max(cy, Math.floor(y * s) - 2);
          const r = Math.min(cx + cw, Math.ceil((x + dx) * s) + 2);
          const b = Math.min(cy + ch, Math.ceil((y + dy) * s) + 2);
          let hit = false;
          if (l < r && t < b) {
            for (let py = t; py < b && !hit; py++) {
              const row = (py - cy) * cw;
              for (let px = l; px < r; px++) {
                if (pix[(row + (px - cx)) * 4 + 3] > 1) { hit = true; break; }
              }
            }
          }
          if (hit) bits[j * nx + i] = 1;
        }
      }
      return { part: raw.part, crop, fullW, occ: encodeBits(bits) };
    });

    const packed = packRects(crops.map((c) => ({ w: c.crop.w, h: c.crop.h })), 4);
    const atlas = document.createElement("canvas");
    atlas.width = packed.atlasW;
    atlas.height = packed.atlasH;
    const actx = atlas.getContext("2d");

    const layerDefs = [];
    for (let i = 0; i < crops.length; i++) {
      const c = crops[i];
      const pos = packed.placed[i];
      const im = new ImageData(new Uint8ClampedArray(c.crop.pixels), c.crop.w, c.crop.h);
      actx.putImageData(im, pos.ax, pos.ay);
      layerDefs.push({
        part: c.part,
        ax: pos.ax,
        ay: pos.ay,
        w: c.crop.w,
        h: c.crop.h,
        cropX: c.crop.x,
        cropY: c.crop.y,
        occ: c.occ,
      });
    }

    const dataUrl = atlas.toDataURL("image/webp", 0.88);
    if (!dataUrl.startsWith("data:image/webp;base64,")) throw Error("WebP encoding failed for " + key);
    result.images[key] = dataUrl.slice(dataUrl.indexOf(",") + 1);
    result.entries[key] = {
      atlasW: packed.atlasW,
      atlasH: packed.atlasH,
      fullW: crops[0].fullW,
      step,
      file: key + ".webp",
      layers: layerDefs,
    };
    result.timings[key] = Math.round(paintMs * 10) / 10;

    // Free canvases immediately
    atlas.width = 0; atlas.height = 0;
    for (const raw of painted) { raw.source.width = 0; raw.source.height = 0; }
  }
}

document.getElementById("out").textContent = JSON.stringify(result);
} catch (error) {
  document.getElementById("out").textContent = JSON.stringify({ error: String(error) });
}
</script>
</body></html>`;

async function bake() {
  const work = await mkdtemp(join(tmpdir(), "living-ink-bake-"));
  try {
    const page = join(work, "bake.html");
    await writeFile(page, bakeHtml, "utf8");
    const { stdout } = await execFileAsync(chrome, [
      "--headless=new",
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-background-networking",
      "--disable-component-update",
      "--disable-sync",
      "--disable-extensions",
      "--user-data-dir=" + join(work, "profile"),
      "--disk-cache-dir=" + join(work, "cache"),
      "--dump-dom",
      pathToFileURL(page).href,
    ], { maxBuffer: 128 * 1024 * 1024, timeout: 180000 });
    const match = stdout.match(/<pre id="out">([\s\S]*?)<\/pre>/);
    if (!match?.[1]) throw Error("Chrome did not return baked atlases");
    const payload = JSON.parse(match[1]);
    if (payload.error) throw Error(payload.error);
    return payload;
  } finally {
    await rm(work, { recursive: true, force: true, maxRetries: 3 });
  }
}

const payload = await bake();
const outDir = fileURLToPath(new URL("./dist/atlases/", import.meta.url));
await mkdir(outDir, { recursive: true });

let totalDiskBytes = 0;
let lightVramBytes = 0;
for (const [key, b64] of Object.entries(payload.images)) {
  const buf = Buffer.from(b64, "base64");
  await writeFile(join(outDir, key + ".webp"), buf);
  totalDiskBytes += buf.length;
  const e = payload.entries[key];
  const vram = Math.round(e.atlasW * e.atlasH * 4 * 1.34);
  if (key.endsWith("-light")) lightVramBytes += vram;
  console.log(
    `Baked ${key.padEnd(14)} · ${String(e.atlasW).padStart(4)}×${String(e.atlasH).padEnd(4)} · ` +
    `${(buf.length / 1024).toFixed(1).padStart(5)} KiB WebP · ${(vram / 1048576).toFixed(2)} MiB VRAM · ` +
    `paint ${payload.timings[key]} ms`,
  );
}

await writeFile(join(outDir, "manifest.json"), JSON.stringify(payload.entries, null, 2) + "\n");
console.log(
  `Saved ${species.length * 2} atlases to dist/atlases · ${(totalDiskBytes / 1024).toFixed(1)} KiB WebP · ` +
  `${(lightVramBytes / 1048576).toFixed(2)} MiB light theme VRAM`,
);
