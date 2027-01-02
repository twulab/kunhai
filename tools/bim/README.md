# 爆炸圖、BIM、資訊空間：怎麼做出來的

頁面在 `/bim/`（`bim/index.html`）。大檔（程式 `app.js`、模型、光影、高畫質圖）放在分支 `kunhai-bim` 的 `kunhai-bim/site/`，頁面從 GitHub 讀，版本寫在 `bim/index.html` 的 `khBim.at`。

## 一份模型，兩種用法
1. `assets.py` 取四組：A 圓弧餐廳、S 神社（含兩座鳥居、洗手台）、T 鯨尾、G 全園淺色模型。都來自 `models/` 和「鯨尾人力互動」的設計模型，沒有另外做第二套。
2. `bake.py <A|S|T|G> <取樣數>`：在 Blender（Cycles）算每個頂點的天光和燈光，合起來、拆開各一份。太陽和影子由網頁即時算。
3. `web.py <A|S|T|G>`：壓成 `X.bin.gz`＋`X.json`，每個構件有自己的編號、位置、大小。
4. `stills.py <名稱> <取樣數> <寬> <高>`：同一份模型的高畫質圖。

需要 Python 套件 `bpy`（5.x）、numpy、scipy、Pillow。`G` 的樹由 `trees.mjs` 先整理成 `trees.json`。

## 網頁程式（`web/`）
- `engine.js`：three.js，材質、光、剖切、透視、點選。
- `app.js`：三種模式、鏡頭、名稱標籤、說明卡、網址。
- `text.js`：四種語言的字、分層、系統、狀態、地點、待核項目。
- 用 esbuild 打包成一個 `app.js`（three 0.188）。

## 網址
`/bim/?m=space|explode|bim&k=A|S|T`，另有 `part`（構件編號）、`place`（地點）、`open`（展開 0–1）、`only`（只看一種）、`lang`。

## 換鯨尾的大小
`elementsT.py` 的 `SPAN`（現在 28，TONY 2027-01-02 決定），再跑 `bake.py T`、`web.py T`，全園的影子要準就再跑 `G`。單車和鞦韆不會跟著放大。

## 規則
- 構件資料只寫有依據的，標「已知、假設、待核」；沒有依據的尺寸不寫。
- 離線測試在 `test/`（沒有畫面的 WebGL），不代表真機。
