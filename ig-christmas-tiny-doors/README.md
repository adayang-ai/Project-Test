# 布里斯本聖誕小門 IG 輪播圖

1080×1440（3:4）IG 輪播圖產生器，成品在 `output/`，貼文文案在 `caption.txt`。

## 新增或修改小門
1. 把小門照片放進 `assets/`（直式或方形，主體放中間）。
2. 在 `slides.json` 的 `doors` 加一筆：`name`、`location`、`photo`、`fix`、`desc`、`hint`。
3. 執行 `python3 prepare.py`（需要 `pip install opencv-python-headless`），把照片轉正、校正透視並排好位置，存到 `assets/framed/`。
4. 執行 `node build.js`，`output/` 會重新產生全部圖片。

`fix` 是照片校正設定：`rotate` 轉正角度（正值＝照片往逆時針歪）、`keystone` 透視校正角度（正值＝門上寬下窄）、`bbox` 門在原圖的範圍 `[左, 上, 右, 下]`，門會整扇縮放進畫面不被切到。照片太窄時加 `"fill": "blur"`，兩側用模糊背景補，不用鏡像。

今年的新門在那一筆加上 `"new": true`，標題旁會出現戴聖誕帽的紅色「NEW」標籤，結尾合集的縮圖也會戴上聖誕帽並出現說明。

## Post 2: CBD Christmas walk (`post2-christmas-walk/`)
Nine stops (trees, the visitor centre, lunch, public art), a route slide and a closing slide.
Edit `post2-christmas-walk/slides.json` (`pos` sets the photo crop; `tree: true` adds the tree tag;
`inset` adds a polaroid), then run `NODE_PATH=$(npm root -g) node post2-christmas-walk/build.js`.

## Post 3: 布里斯本一個人的晚餐

`post3-dinners/`: same look as post 2. `grade.py` colour-grades the photos in `raw/` into `assets/`
(white balance from the white counter and plates, a little brighter, gentle contrast, more colour, slightly warm).

```bash
python3 post3-dinners/grade.py
NODE_PATH=$(npm root -g) node post3-dinners/build.js
```

Upload set: `ig-upload/post3/` (14 slides, caption, and the graded photos on their own in `graded-photos/`).

## Christmas card (English, for colleagues)

`card/`: a 5 x 7 in card. Front: the 16 tiny doors; inside: the message. Wording is in `card/card.json`.

```bash
NODE_PATH=$(npm root -g) node card/build.js   # output/front.png, output/inside.png (300 dpi)
python3 card/make_pdf.py                       # output/christmas-card.pdf, 2 pages, for printing
# department version (thanks for the three weeks): card-department.json -> output/department/
NODE_PATH=$(npm root -g) node card/build.js card-department.json && python3 card/make_pdf.py department
```
