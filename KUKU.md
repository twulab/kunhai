# KŪKŪ（KŪᴬᴵ、小酷）：怎麼用這隻小鯨魚

KŪKŪ 是首頁那隻大鯨魚的孩子，一隻小座頭鯨。身體是玻璃，後面的海會透過來、彎過去；海面的光網落在牠背上。以後牠是這個網站的解說員。
給 Claude、GPT、Grok 和任何要用牠的人。不用先看別的檔案，照這一份就能做。

## 檔案

| 檔案 | 是什麼 |
|---|---|
| `/kuku.js` | 角色本身：身體、玻璃質感、18 根骨頭、12 種動作、泡泡、撞到螢幕的漣漪、朗讀。一個檔案，不用下載模型或圖，也不用別的程式庫 |
| `/kuku/kuku.glb` | 同一隻 KŪKŪ 的 3D 模型，含骨架和 12 段動作。給 Blender、Unity、Unreal、three.js、AR 用 |
| `/kuku/still.webp` | 靜止圖，透明背景。裝置畫不出 3D 時用 |
| `/kuku-home.js`、`/kuku.css` | 首頁專用：牠在哪裡、解說視窗、八站的解說稿（四種語言） |
| `tools/kuku/` | `export.mjs` 由 `kuku.js` 重新做出 GLB；`replay.cjs` 和 `replay.py` 在沒有顯示卡的電腦上看牠 |

## 放到別的頁面

```html
<div id="sea" style="position:relative;height:60vh"></div>
<script src="/kuku.js"></script>
<script>
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  try {
    const k = KUKU.mount(document.querySelector('#sea'), {size: 150, calm, lost: still,
      whims: n => ['wave', 'roll', 'ring', 'nap'][n % 4]});       // 沒人理牠的時候，輪流做這些
    k.rest = {at: [0, 0, 0], yaw: 150, pitch: 0, roll: 0};         // 平常待的地方
    k.play('wave');
  } catch { still(); }
  function still() { document.querySelector('#sea').innerHTML = '<img src="/kuku/still.webp" alt="KŪKŪ" style="width:220px">'; }
</script>
```

- 外框要有 `position` 和高度。畫布不擋手指，底下的按鈕照樣能按。
- 座標：外框正中央是 `[0, 0, 0]`，x 往右、y 往上、z 往觀眾，單位是像素。
- `yaw`：0 朝右，90 正對觀眾，180 朝左。`pitch`：正的抬頭。

`mount` 的設定，都可以不給：

| 名稱 | 做什麼 |
|---|---|
| `size` | 身長（像素），或 `(寬, 高) => 身長` |
| `sea(ctx, w, h)` | 把牠背後的畫面畫上去，玻璃才彎得到背景，撞到螢幕才有漣漪。不給就是單純半透明，深色淺色底都能用 |
| `veil(ctx, w, h)` | 把牠可以躲到後面的東西畫成白色，z 小於 0 時就會被遮住 |
| `whims(n)` | 第 n 次無聊時做什麼：動作名稱，或 `[名稱, 設定]`。不給就安靜待著 |
| `calm` | `true` 只畫一張，不動 |
| `lost()` | 這台裝置畫不出來時叫你 |

## 動作
`k.play(名稱, 設定)`，做完會回傳 Promise；連續叫兩次，新的會接手。第三個參數給 `true` 就排隊。

| 名稱 | 樣子 | 設定 |
|---|---|---|
| `go` | 游到一個地方 | `{to: [x, y, z], speed}` |
| `wave` | 轉向觀眾，揮鰭 | |
| `roll` | 翻一圈 | `{turns}` |
| `loop` | 整個翻跟斗 | |
| `bump` | 太晚看到玻璃，側過臉輕輕撞上螢幕，壓扁、閉眼、滑下來一點，甩甩頭，眨兩下，歪頭看旁邊，再不好意思地游開 | `{at: [x, y]}` |
| `orbit` | 繞一大圈，會游到後面 | `{path: [[x, y, z], …]}` |
| `nuzzle` | 靠過去磨蹭，閉眼 | `{at, yaw}` |
| `ring` | 吐一圈泡泡，再游過去 | |
| `nap` | 直立著睡一下 | `{s: 秒數}` |
| `nod` | 點頭 | |
| `point` | 轉過去，用鰭指 | `{at}` |
| `dive` | 往下潛再上來 | |

- **首頁打開後約 10 秒撞一次螢幕**（TONY 20:08：「改成 10 秒就撞」）：在 `kuku-home.js` 的 `first()`。從 KŪKŪ 出現算起，5.7 秒出發（`SETOFF`），約 10 秒碰到玻璃，每次打開或重新整理都會撞一次。有人正在碰畫面、開著選單或視窗、按了暫停、往下捲，就等安靜 1.2 秒（`QUIET`）再撞。撞完以後才會自己揮鰭、遨游、翻滾。「減少動態效果」打開時不撞。改了 `bump` 的長度，`SETOFF` 要重量一次。
- 看哪裡：`k.want.look = [左右, 上下]`（-1 到 1）。講話時胸口的光：`k.want.talk = 0 到 1`。
- 聽事件：`k.on('bump', f)`、`'start'`、`'end'`、`'frame'`。`k.spot()` 是牠現在在畫面上的位置。
- 停住：`k.freeze(true)`。背景換了：`k.repaint()`。拿掉：`k.remove()`。
- 自己加動作：`KUKU.MOVES.名稱 = function* (k, 設定) {…}`，照 `kuku.js` 第 6 段的寫法。

## 讓牠講話
- 朗讀用瀏覽器自己的聲音：`await KUKU.voice.say('文字', 'zh-Hant', k)`，光會跟著講話的節奏。沒有那個語言的聲音會回傳 `false`。一定要使用者先按過，才能出聲。
- 首頁的解說稿在 `kuku-home.js` 的 `STOPS`，一站一行，四種語言。改字只要改那裡。

## 以後接 AI
現在**沒有**接任何 AI，頁面上講的都是寫好的稿子，不要說牠是即時 AI。要接的時候：

```js
KUKU.brain = async (question, {lang, stop}) => '回答';   // 自己接服務，金鑰放在後端，不可以寫在網頁裡
KUKU.home.ask('餐廳有多高？');                            // KŪKŪ 會把回答顯示出來、念出來
```

## 不要做的事
- 不要改成卡通：沒有描邊、沒有大頭大眼、沒有粉色腮紅。牠和大鯨魚是同一種光、同一種皮膚。
- 不要蓋住按鈕和文字。平常在文字下面一層，只有靠近螢幕那一下才到前面。
- 使用者按了暫停、系統設定「減少動態」、頁面在背景時，牠要停。
- 名字寫 **KŪKŪ** 或 **KŪᴬᴵ**，中文叫**小酷**。
- 不要另外複製一份 `kuku.js` 來改。改原本那一份，版本號在檔案最後一行，再跑 `node tools/kuku/export.mjs`。

## GLB 的差別
GLB 用標準的玻璃材質，在 Blender 或遊戲引擎裡會照那邊的光來算，所以沒有首頁的光網、彎曲的海、眼皮、泡泡和漣漪。尺寸是身長 2 單位，x 朝前、y 朝上。用 Khronos 的檢查程式看過，0 個錯誤。
