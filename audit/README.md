# Living Ink daylight studies

Open [the review](index.html) to see each painting, the earlier drawing and the revision together. Choose **Inspect** for a larger view. Use the left and right arrow keys to move through the filtered results. The **Rig** and **Stroke by stroke** links open that subject in the studio.

[Four examples](examples.png) · [Daylight](../previews/menagerie.png) · [Nocturne](../previews/nocturne.png) · [Eight habitats](../previews/habitats.png) · [Motion samples](motion.png)

## What changed

The review at `e9d81bc` identified five drawings for small changes, 16 for repainting and 15 for changes of form. All 36 have been revised. **First review** keeps that earlier assessment under the matching study. [Revision notes](revisions.js) describe the work on each subject.

- **Water.** Look at the pale outer fin rays on the sumi koi, the folded veil on the betta and the small dark joints in the translucent shrimp. The shell plates on the turtle and the broad wings of the manta have softer edges.
- **Air.** The swallow returns to a white throat and grey wings. The crane has more open paper above its back. The sparrow and kingfisher have longer bodies and separately tapered flight feathers. The moth’s streamers trail the hindwings.
- **Garden.** The fawn’s folded knees, the hare’s shoulder and the fox’s muzzle have new profiles. The frog blinks behind its muzzle. Two worn bamboo canes, paired cattails and eight willow shoots vary the shape and weight of the foliage.
- **Botanical.** Compare the angle of the two poppies, the divided fern fronds and the twisted grain of the pine. Each lily pad has a notch in its own rim. Branch forks follow their parent stems, and kelp follows the water current.

**Overlay earlier** fades the updated drawing over the earlier rendering in the same drawing square. Some subjects changed pose or direction. For the five registered paintings, choose **Yubai original**, then **Overlay original** to check alignment. Generated studies stay side by side because framing, anatomy and pose can differ.

## Sources

- [Earlier](baseline/) and [updated](current/) transparent PNGs capture the ordered layers from `LivingInk.paint(id)`. Each is a 506 × 506 px composite of 2× brush layers before motion, habitat effects or look presets. Daylight uses wet 0.68, dry 0.55, grain 0.46 on studio paper #f5f1e8.
- The [five Yubai daylight paintings](../references/) take priority for the two koi, barn swallow, grey heron and red-crowned crane. The nocturne heron is a separate pose.
- The image generator used [Yubai’s reference sheet](../references/reference-sheet.png) and [pose and palette prompts](prompts.md) to produce the [water](references/water.png), [air](references/air.png), [garden](references/garden.png) and [botanical](references/flora.png) sheets. Each 3 × 3 sheet was inspected and sliced with imgtool.py in line detection mode. Each folder contains nine crops and their bounds.
- These studies guide color and form for the 31 subjects without original paintings. The other five are available as alternative interpretations in **Inspect**. For instance, the generated swallow has rust and blue where the original is nearly monochrome. All procedural layers are drawn in code. The studio loads no audit images.

## Visible ink

[measure.py](measure.py) estimates the loss of brightness relative to the paper. For each channel, it takes one minus the encoded RGB value divided by the paper value, then combines the channels with weights 0.2126, 0.7152 and 0.0722. It estimates paper color from four 15 × 15 corner patches on opaque paintings and composites transparent renderings on studio paper. It works at each file’s native resolution.

The gallery reports the mean loss × 100 over pixels more than 8% darker than paper. The **gap** is the absolute difference between this value for a drawing and its preferred reference. The median below gives each subject equal weight. The same calculation at two other thresholds checks sensitivity to pale marks.

| Threshold | Earlier median gap | Updated median gap | Earlier darker than reference | Updated darker than reference |
| --- | ---: | ---: | ---: | ---: |
| 4% | 13.83 | 1.51 | 35 of 36 | 30 of 36 |
| 8% | 13.70 | 1.30 | 35 of 36 | 30 of 36 |
| 12% | 13.77 | 1.22 | 35 of 36 | 31 of 36 |

At 8%, all 36 gaps decreased. The largest remaining gap is 2.81 points. Using only the generated references, the median gap falls from 14.18 to 1.52 points. These numbers describe mark darkness under a specific cutoff. Paper grain, mark size, color, coverage and the chosen crop affect them. The references guided the work, so these are comparisons against known targets.

For the five originals, **ink overlap** is the intersection divided by the union of the visible marks on the registered 506 px grid. It includes gaps and interior detail. Here are the values at the 8% threshold.

| Painting | Earlier overlap | Updated overlap |
| --- | ---: | ---: |
| Sumi koi | 79.2% | 82.0% |
| Ochre koi | 79.4% | 82.6% |
| Barn swallow | 86.4% | 89.7% |
| Grey heron | 73.1% | 77.7% |
| Red-crowned crane | 63.3% | 72.1% |

Neither measure scores artistic quality. The crane has a small tone gap and still differs along individual primaries. Judge the shape, spacing, color and character of the brushwork in the enlarged images.

## Motion and limits

The [motion sheet](motion.png) samples six subjects with a fixed camera in Canvas 2D. It shows three ambient frames including the frog and cat blink at 2.17 seconds, a turn, a dart and a perch pose. The frog now has a separate far iris and socket, and the two lids close together. The cat’s tail sweep is narrower. Flight checks cover the kingfisher’s far wing, swallowtail eyespots and luna moth streamers. The [habitat sheet](../previews/habitats.png) shows a separate sample of each interactive scene.

The studio exposes the full motion and both palettes. The numerical comparisons cover daylight at rest only. Pose samples cannot rule out a brief occlusion in another frame, look preset or interaction.

## Refresh the review

From the project root, `node audit/capture.mjs` writes 36 proofs to a fresh temporary directory and prints the path. It uses the built ESM and an isolated headless Chrome profile. Set `CHROME_PATH` for a different installation. To replace the saved proofs and preview sheets, recompute measurements with NumPy and Pillow, and rebuild the offline review, run the following commands in order.

```sh
npm run build
node audit/capture.mjs --refresh
python3 audit/measure.py
node audit/build-gallery.mjs
node test/review.mjs
```

The capture preserves `baseline/` and the paintings. Check the revised images, [per-subject notes](revisions.js) and the tables in this document when updating a drawing. The review generator embeds its CSS, images, notes and controls in one HTML file. Static previews show all 36 comparisons with scripts disabled. Studio and drawing-source links use the surrounding repository.
