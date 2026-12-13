# Colour-grade the raw dinner photos: neutral whites, a touch brighter, gentle contrast, more colour, slightly warm.
# Usage: python3 grade.py   (reads raw/*.jpg, writes assets/*.jpg)
import glob, os
import numpy as np
from PIL import Image, ImageOps

def grade(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32) / 255
    lum = a @ np.array([.299, .587, .114], np.float32)
    # white balance from the bright, low-saturation pixels (white counter / plates)
    sat = a.max(2) - a.min(2)
    m = (lum > np.percentile(lum, 80)) & (sat < 0.12)
    if m.sum() > 500:
        ref = a[m].mean(0)
        gain = ref.mean() / ref
        a = a * (1 + 0.7 * (gain - 1))
    # exposure: bright whites near 0.96
    lum = a @ np.array([.299, .587, .114], np.float32)
    p = np.percentile(lum, 97)
    a = a * min(1.35, max(1.0, 0.96 / max(p, 1e-3)))
    # lift shadows slightly, gentle S-curve
    a = np.clip(a, 0, 1)
    a = a + 0.06 * a * (1 - a) ** 2 * 4
    a = np.clip(a, 0, 1)
    a = a + 0.10 * (a - 0.5) * (1 - np.abs(2 * a - 1))
    # vibrance: push less-saturated colours more
    lum = (a @ np.array([.299, .587, .114], np.float32))[..., None]
    sat = (a.max(2) - a.min(2))[..., None]
    a = lum + (a - lum) * (1 + 0.32 * (1 - np.clip(sat * 2, 0, 1)) + 0.08)
    # slight warmth
    a = a * np.array([1.025, 1.0, 0.965], np.float32)
    return Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))

here = os.path.dirname(os.path.abspath(__file__))
for f in sorted(glob.glob(os.path.join(here, 'raw', '*.jpg'))):
    out = grade(ImageOps.exif_transpose(Image.open(f)))
    out.save(os.path.join(here, 'assets', os.path.basename(f)), quality=93)
    print(os.path.basename(f))
