# 鯤海網站交接（2026-12-31，首頁 2.2.0）

線上：https://kunhai.pages.dev ｜ 程式：分支 `review-v2` ｜ 改版前備份：分支 `review-v2-backup-20261231-784c732`

## 這次改了什麼
- **首頁重寫**：`index.html`、`home.css`、`home.js`。不再載入 `ocean-theme.css`、`folio.css`、`mobile-wayfinding.*`，樣式都在 `home.css`。
  - `index.html` 裡的 `<link rel="x-own-theme" href="/ocean-theme.css">` 要保留。少了它，`i18n.js` 會自動把舊主題塞回來，首頁會全部跑版。
  - 入口分三組：看園區、看圖面、開會討論。寬 1141px 以上三組並排，以下變成分頁。
  - 自動導覽共 10 站，資料在 `home.js` 的 `S`。時鐘就是進度條的 CSS 動畫，暫停動畫就是暫停導覽。`/?tour=1` 會直接開始。
  - 四種語言的新句子都在 `home.js` 的 `T`（繁中、英、日、韓）。
- **全園漫遊**（`mobile-wayfinding.js` 最後一段）：配置圖加關閉鍵、全螢幕、飛行「回正」、語言選單；`/park/?tour=1` 會自動巡遊。
- **連結帶語言**：載入 `mobile-wayfinding.js` 的頁面，站內連結點下去會自動帶 `lang`。
- **水岸長鏡頭**（`voyage/index.html`）：加首頁、上一段、下一段、全螢幕、鍵盤左右鍵。

## 還沒做
- `tour/`、`control/`、`review/earth-zoom/`、`review/spatial-review/` 沒有動。
- 已知問題：`review/earth-zoom/` 手機橫式時，右側縮放的「−」被時間軸切到一半。
- `voyage/`、`meeting/`、`park/lake/` 只有繁中。
- 真機沒測過：iPhone、iPad、LINE 內建瀏覽器。

## 上線方式
Cloudflare Pages 專案 `kunhai` 是直接上傳，不會因為 push 自動更新。上線前先看有沒有更新的部署，從線上那一版往下改。
改首頁時，請把 `index.html` 的 `kh-version` 往上加，開著舊頁的人切回來時會自動換新版。

## 檢查尺寸
320×568、360×740、375×667、390×844、430×932、568×320、667×375、844×390、932×430、744×1133、768×1024、820×1180、1024×768、1133×744、1180×820、1024×1366、1366×1024、1280×720、1366×768、1440×900、1920×1080、2560×1440。
按鈕至少 44px，不重疊、不超出畫面、首頁第一屏不捲動就看得到全部入口。
