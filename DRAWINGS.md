# 圖面清單

基準是 `WHALE.md` 的新構圖。**舊圖不要引用。** 能換的已經換掉，不能換或要留著當過程的都掛上標籤。

## 標籤：同一個家族，全站一樣
透明玻璃、圓角、細的工程紅框，都放在圖的左下角。每個標籤都是連結，點了到 `/whale/` 看那一處現在的樣子，再按「回到剛才那一頁」回來。程式在 `mark.js`。

| 形狀 | 字 | 意思 |
|---|---|---|
| 圓角長方形 | 過程圖，以新構圖為準 | 以前的版本，留著當過程 |
| 圓角長方形 | 原始圖，以新構圖為準 | 建築師的圖，我們不改 |
| 圓形 | 缺圖，待補 | 圖裡少了東西，之後補上 |
| 菱形 | 待確認 | 還沒有定案 |

## 已經換成新圖
舊網址會自動帶到新圖（`_redirects`），所以別的網站或舊連結也會看到新的。

| 舊圖 | 哪裡用到 | 錯在哪裡 | 換成 | 連到哪個新設計 |
|---|---|---|---|---|
| `/park/aerial.webp`、`-full` | 首頁導覽、全園漫遊圖集、會議 | 尾巴很小、少第一座鳥居 | `whale/all.webp` | 整體構圖 |
| `/tour/aerial.webp`、`/tour/cover.webp` | 18 站導覽、目錄 | 同上 | `whale/all.webp` | 整體構圖 |
| `/review/basin-tail.png` | 首頁對照、互動圖面 | 湖寫成鯨身、餐廳寫成鯨尾 | `whale/all.webp` | 整體構圖 |
| `/park/water.webp`、`-full`、`/tour/lens.webp` | 圖集、會議、導覽 | 少第一座鳥居、沒有新鯨尾 | `whale/water.webp` | 第二座鳥居 |
| `/park/sunset.webp`、`-full` | 首頁、圖集、會議 | 同上 | `whale/sunset.webp` | 第二座鳥居 |
| `/worlds/ad/A-tail.webp` | 首頁、A–D 空間 | 舊的翹尾 | `whale/tail.webp`，掛「待確認」 | 鯨尾 |
| `/worlds/ad/A-shore.webp` | A–D 空間 | 舊的翹尾 | `whale/rest.webp` | 餐廳 |
| `/voyage/cover.jpg` | 水岸長鏡頭 | 沒有新鯨尾 | `whale/evening.webp` | 鯨尾 |
| `/review/owner-a2.png`、`/review/restaurant-model/A2-owner.png` | 餐廳結構 | 尖頂 | `/park/entrance.webp` | 餐廳 |
| `/review/issues/v2-002/owner.jpg` | 重點討論 | 早期室內 | `/worlds/ad/A-inside.webp` | 餐廳 |

3D 也一起換了：全園漫遊、環池 3D、18 站導覽、飛行長鏡頭都有新鯨尾、兩座鳥居、神社和洗手台；A–D 空間有新鯨尾。

## 留著，掛標籤
| 圖或影片 | 哪裡 | 標籤 | 連到哪個新設計 |
|---|---|---|---|
| `/tour/old_aerial.webp`、`old_gallery.webp`、`18-stops.mp4`、`travelling.mp4` | 18 站導覽的影像室 | 過程圖 | 整體構圖、餐廳 |
| `/voyage/waterfront.mp4` | 水岸長鏡頭 | 過程圖 | 鯨尾 |
| `/park/shore.mp4` | 全園漫遊的巡遊片段 | 缺圖，待補 | 第一座鳥居 |
| `/review/tail-side.png` | 互動圖面的側面草圖 | 過程圖 | 鯨尾 |
| `/review/restaurant-model/restaurant_A.png` | 餐廳結構 | 過程圖 | 餐廳 |
| `/ar/7309.png` | 桌上 AR | 過程圖 | 餐廳 |
| `/legacy/` 整頁 | V1 舊版 | 過程圖 | 整體構圖 |

## 建築師的原始圖，我們不改
| 圖 | 哪裡 | 標籤 |
|---|---|---|
| `/plates/*.jpg`、`/review/03.pdf`、`06.pdf`、DWG 和 PDF 下載 | 圖面下載、互動圖面 | 原始圖 |
| `/review/issues/v2-001/` 的 04、06 | 圖面比對 | 原始圖，連到餐廳 |

## 待重新算圖（給高階算圖那條線）
- `/voyage/waterfront.mp4`、`/park/shore.mp4`、18 站的兩支影片
- `/ar/7309.png` 和桌上 AR 的 `.glb`、`.usdz` 模型：餐廳旁邊還是舊的小鯨尾
- `/park/entrance.webp`、`/worlds/ad/A-inside.webp`：餐廳是對的，遠處看得到一點舊的小鯨尾
- `/meeting/v3/`、`/control/` 的平面圖：沒有畫鳥居和新鯨尾的位置
- `/og-kunhai.jpg`（分享到 LINE 的封面）還沒有看過是不是新構圖

## 待確認
1. 鯨尾的實際高度、寬度和基礎。網站先用高約 34 公尺、寬約 48 公尺。
2. 兩座鳥居和神社的正確位置、間距。建築師圖上只有一座牌坊（G）。
3. 洗手台的樣式和大小。模型用神社旁邊原本的手水舍。
4. 圖號 A2-01 的鯨尾輪廓和新的動力鯨尾不同，要請建築師更新。
5. 互動圖面、控制中心的分區平面圖上，要不要把七個地方的新編號也標上去。
