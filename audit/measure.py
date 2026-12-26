"""Descriptive daylight ink measurements. Requires NumPy and Pillow."""
import json
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ORIGINALS = {
    'sumi': 'dawn-koi-sumi', 'ochre': 'dawn-koi-ochre', 'swallow': 'dawn-swallow',
    'heron': 'style-nihonga-heron', 'crane': 'dawn-crane'
}
CUTS = (.04, .08, .12)


def darkness(file, transparent=False):
    with Image.open(file) as image:
        pixels = np.asarray(image.convert("RGBA"), dtype=float)
    rgb, alpha = pixels[:, :, :3], pixels[:, :, 3:] / 255
    if transparent:
        paper = np.array([245, 241, 232])
        rgb = rgb * alpha + paper * (1 - alpha)
    else:
        ends = (slice(0, 15), slice(-15, None))
        corners = np.array([rgb[y, x] for y in ends for x in ends])
        paper = np.median(corners.reshape(-1, 3), axis=0)
    return (1 - rgb / paper) @ [.2126, .7152, .0722]


def describe(values):
    return [round(float(values[values > cut].mean()) * 100, 2) for cut in CUTS]


def collect(folder):
    stats = {}
    for group, members in json.loads((HERE / 'catalog.json').read_text()).items():
        for key in members:
            code = darkness(folder / (key + '.png'), transparent=True)
            baseline = darkness(HERE / 'baseline' / (key + '.png'), transparent=True)
            assert code.shape == baseline.shape == (506, 506)
            generated = darkness(HERE / 'references' / group / (key + '.png'))
            record = stats[key] = dict(group=group, baseline=describe(baseline),
                                       code=describe(code), generated=describe(generated))
            if key in ORIGINALS:
                original = '../references/nb-' + ORIGINALS[key] + '.png'
                target = darkness(HERE / original)
                assert target.shape == code.shape == (506, 506)
                record.update(original=describe(target), file=original)
                # Same framing only. This includes interior gaps, pale details and individual strokes.
                for name, drawing in [('earlierOverlap', baseline), ('overlap', code)]:
                    record[name] = [round(100 * float(((target > c) & (drawing > c)).sum()) /
                                          ((target > c) | (drawing > c)).sum(), 1) for c in CUTS]
    return stats


if __name__ == '__main__':
    stats = collect(HERE / 'current')
    for mode in ('preferred', 'generated'):
        for run in ('baseline', 'code'):
            differences = np.array([
                np.subtract(r[run], r.get('original', r['generated']) if mode == 'preferred' else r['generated'])
                for r in stats.values()
            ])
            print(mode, run, 'darker', (differences > 0).sum(axis=0),
                  'median', np.median(differences, axis=0).round(3),
                  'median absolute gap', np.median(abs(differences), axis=0).round(3),
                  'largest gap', abs(differences).max(axis=0).round(3))
    (HERE / 'tone.js').write_text('export const tone = ' + json.dumps(stats, indent=2) + ';\n')
