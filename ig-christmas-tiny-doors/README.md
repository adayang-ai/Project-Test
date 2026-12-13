# 布里斯本聖誕小門 IG 輪播圖

1080×1440（3:4）IG 輪播圖產生器，成品在 `output/`，貼文文案在 `caption.txt`。

## 新增或修改小門
1. 把小門照片放進 `assets/`（直式或方形，主體放中間）。
2. 在 `slides.json` 的 `doors` 加一筆：`name`、`location`、`photo`、`desc`、`hint`。
3. 執行 `node build.js`，`output/` 會重新產生全部圖片。

沒有照片的門可改用 `"illustration": "cottage"` 或 `"vangogh"`，圖上會自動標示「示意插畫」。
