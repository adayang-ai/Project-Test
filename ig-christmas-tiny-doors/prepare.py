"""Straighten and frame each door photo for its slide.

For every door in slides.json this reads assets/door-XX.jpg and writes
assets/framed/door-XX.jpg (1080x1090, the photo area of a door slide):
  1. rotate by `fix.rotate` degrees (the photo's tilt; + = content leans counter-clockwise)
  2. correct vertical keystone by `fix.keystone` degrees (+ = object narrower at the bottom)
  3. scale and place the whole door (`fix.bbox`, in original pixels) inside the safe area,
     so nothing is cut off by the frame edge, the header or the text below.
Edges that fall outside the original photo are filled by mirroring the wall,
or with a blurred copy of the photo when `fix.fill` is "blur".

Usage: python3 prepare.py   (needs opencv-python-headless and numpy)
"""
import json
import math
import os

import cv2
import numpy as np

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT_W, OUT_H = 1080, 1090
SAFE = (50, 112, 1030, 985)   # x0, y0, x1, y1 the door must stay inside


def transform(img, rotate, keystone, cx):
    h, w = img.shape[:2]
    M = np.eye(3)
    if keystone:
        d = h * math.tan(math.radians(keystone))
        a = w * 0.3
        src = np.float32([[cx - a, 0], [cx + a, 0], [cx - a + d, h], [cx + a - d, h]])
        dst = np.float32([[cx - a, 0], [cx + a, 0], [cx - a, h], [cx + a, h]])
        M = cv2.getPerspectiveTransform(src, dst) @ M
    if rotate:
        R = cv2.getRotationMatrix2D((w / 2, h / 2), -rotate, 1.0)
        M = np.vstack([R, [0, 0, 1]]) @ M
    return M


def main():
    data = json.load(open(os.path.join(ROOT, 'slides.json'), encoding='utf-8'))
    os.makedirs(os.path.join(ROOT, 'assets', 'framed'), exist_ok=True)
    for d in data['doors']:
        src_path = os.path.join(ROOT, d['photo'])
        img = cv2.imread(src_path)
        h, w = img.shape[:2]
        fix = d.get('fix', {})
        x0, y0, x1, y1 = fix['bbox']
        M = transform(img, fix.get('rotate', 0), fix.get('keystone', 0), (x0 + x1) / 2)

        # where the door's bounding box ends up after the correction
        pts = np.float32([[x0, y0], [x1, y0], [x0, y1], [x1, y1]]).reshape(-1, 1, 2)
        p = cv2.perspectiveTransform(pts, M).reshape(-1, 2)
        bx0, by0 = p.min(0)
        bx1, by1 = p.max(0)
        bw, bh = bx1 - bx0, by1 - by0

        sx0, sy0, sx1, sy1 = SAFE
        s = min((sx1 - sx0) / bw, (sy1 - sy0) / bh)
        win_w, win_h = OUT_W / s, OUT_H / s

        def place(b0, b1, lo, hi, win, size):
            # window origin keeping the door centred in the safe band,
            # then nudged toward real photo pixels while the door stays inside the band
            want = (b0 + b1) / 2 - ((lo + hi) / 2) / s
            ok_lo, ok_hi = b1 - hi / s, b0 - lo / s
            img_lo, img_hi = 0, size - win
            if img_lo <= img_hi:
                want = min(max(want, img_lo), img_hi)
            return min(max(want, ok_lo), ok_hi)

        wx = place(bx0, bx1, sx0, sx1, win_w, w)
        wy = place(by0, by1, sy0, sy1, win_h, h)

        # output pixel -> corrected photo -> original photo, in one warp
        # render at 2x with bilinear sampling, then downsample with area averaging
        T = np.array([[1 / (2 * s), 0, wx], [0, 1 / (2 * s), wy], [0, 0, 1]])
        full = np.linalg.inv(M) @ T
        size2 = (OUT_W * 2, OUT_H * 2)
        if fix.get('fill') == 'blur':
            # photo too narrow to mirror cleanly: sit it on a blurred, darkened copy of itself
            out = cv2.warpPerspective(img, full, size2, flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP,
                                      borderMode=cv2.BORDER_CONSTANT)
            mask = cv2.warpPerspective(np.full((h, w), 255, np.uint8), full, size2,
                                       flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderValue=0)
            k = max(size2[0] / w, size2[1] / h)
            bg = cv2.resize(img, (int(w * k) + 1, int(h * k) + 1), interpolation=cv2.INTER_AREA)
            oy, ox = (bg.shape[0] - size2[1]) // 2, (bg.shape[1] - size2[0]) // 2
            bg = cv2.GaussianBlur(bg[oy:oy + size2[1], ox:ox + size2[0]], (0, 0), 45) * 0.5
            m = cv2.GaussianBlur(cv2.erode(mask, np.ones((9, 9), np.uint8)), (0, 0), 6)[..., None] / 255.0
            out = (out * m + bg * (1 - m)).astype(np.uint8)
        else:
            out = cv2.warpPerspective(img, full, size2, flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP,
                                      borderMode=cv2.BORDER_REFLECT)
        out = cv2.resize(out, (OUT_W, OUT_H), interpolation=cv2.INTER_AREA)
        name = os.path.basename(d['photo'])
        cv2.imwrite(os.path.join(ROOT, 'assets', 'framed', name), out, [cv2.IMWRITE_JPEG_QUALITY, 93])
        print(f"{name}: rotate {fix.get('rotate', 0):+.1f}°, keystone {fix.get('keystone', 0):+.1f}°, scale {s:.2f}")


if __name__ == '__main__':
    main()
