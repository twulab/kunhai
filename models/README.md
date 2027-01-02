# 共用模型 / shared models

全站只有一套園區模型。要改、要拆解、要算圖，都從這裡拿，不要再另外做一份。

**來源**：`park/mesh-f2bd928672fb.bin`（全園漫遊的網格）＋ `whale.js`（第一座鳥居、會動的鯨尾）。單位公尺，x 向東、y 向北、z 向上，所有檔案同一個原點，疊起來就對。

## 檔案（`node models/export.mjs` 產生，約 3 秒）

| 檔案 | 內容 | 層數 |
|---|---|---|
| `tail.glb` | 鯨尾（寬 28 公尺）：尾柄、尾翼、桅桿和叉臂、兩組配重、底座、單車和鞦韆、燈線、鋪面、植栽圈 | 12 |
| `shrine.glb` | 神社、洗手台 | 9 |
| `torii.glb` | 第一座鳥居、第二座鳥居 | 5 |
| `restaurant.glb` | 圓弧親子餐廳：鋼構、光電板、玻璃、量體與室內、燈具、鋪面、植栽 | 10 |
| `ground.glb` | 基地、湖、道路（沒有樹；要樹加 `--plants`，約 150 MB） | 7 |
| `others.glb` | B、C、D、E、H、I、J 各區 | 33 |

每一層都有中文名，例如「鯨尾｜尾翼（關節 B）」，`extras` 裡有 `id`（`T/flukes`）、`zone`、英文名。`tail.glb` 的根節點另有兩個關節的座標和轉軸。
餐廳要拆到單一構件，用 `/meeting/v3/base.glb`（圓弧屋頂，構件編號 STR、SEC、PV、GLS、TUB）。

## 在網頁裡直接用

```js
// 頁面先載入 /whale.js
const groups = await khWhale.park();          // 下載園區網格
const layers = khWhale.parts(groups);         // [{id, name, en, zone, kind, groups}]，已含第一座鳥居和鯨尾
const raw = khWhale.bytes(layers[0].groups[0]); // 每 16 bytes 一點：x y z（float32）＋ 顏色 RGBA
khWhale.TAIL                                  // 鯨尾的位置、大小、關節、曲線。寬度是 whale.js 的 SPAN
khWhale.PLACES                                // 七個地方的名稱、說明（四種語言）、座標、鏡位、連結
```

## 不開瀏覽器看 3D 頁

`tools/render/rec.js` 和 `play.py` 用網頁自己的程式和光影算圖，一張不到一秒。用法寫在 `rec.js` 開頭。
