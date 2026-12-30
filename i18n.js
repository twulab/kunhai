// KUNHAI | site-v2-downloads.zip | source, English, Japanese, Korean
(() => {
'use strict';
const rows = [
["B 極限冒險場／C 探索教育場｜遊樂與共融設施","B Extreme adventure / C Exploratory learning · Inclusive play facilities","B 冒険エリア／C 探究学習エリア｜遊具とインクルーシブな遊び場","B 모험 활동장 / C 탐구 교육장 · 놀이 및 통합 시설"],
["設計預覽","Design preview","デザインプレビュー","디자인 미리보기"],
["繁中概念版","Concept in Traditional Chinese","コンセプト版（繁体字中国語）","콘셉트 버전 (번체 중국어)"],
["鯤海遊憩生態教育園區", "鯤海遊憩生態教育園區 · Kunhai Ecological Learning Park", "鯤海遊憩生態教育園區（鯤海自然体験学習公園）", "鯤海遊憩生態教育園區 · 쿤하이 생태 체험 교육 공원"],
["北冥有魚，其名為鯤。", "北冥有魚，其名為鯤。 In the northern sea lives a fish named Kun.", "北冥有魚，其名為鯤。北の大海に魚がいる。その名を鯤という。", "北冥有魚，其名為鯤。 북쪽 바다에 물고기가 한 마리 있는데 그 이름은 곤이다."],
["出自《莊子・逍遙遊》", "From Zhuangzi, “Free and Easy Wandering” (《莊子・逍遙遊》)", "『荘子』逍遥遊篇より（《莊子・逍遙遊》）", "《장자》 소요유 편에서 (《莊子・逍遙遊》)"],
["從海洋啟航，以生態與探索教育開啟孩子的無限想像。", "Our journey begins at sea. Through ecology and hands-on exploration, children discover how far their imagination can take them.", "海から始まる冒険。生きもののつながりを学び、自ら探究する体験が、子どもたちの想像力をどこまでも広げます。", "바다에서 출발해 생태를 배우고 직접 탐험하며 아이들의 상상력을 무한히 펼칩니다."],
["網站目錄", "Site navigation", "サイト案内", "사이트 메뉴"],
["V1 舊版參考", "V1 Archive", "V1 旧版資料", "V1 이전 버전"],
["LEGACY", "Archive", "旧版", "기록"],
["V2 新版 3D", "V2 New 3D models", "V2 新版 3D", "V2 새 3D 모델"],
["REVIEW", "Review", "検討", "검토"],
["圖面下載", "Download drawings", "図面ダウンロード", "도면 다운로드"],
["06 份", "06 files", "06 件", "파일 06개"],
["討論項目", "Discussion", "検討事項", "논의 사항"],
["01 件待確認", "01 pending", "確認待ち 01 件", "확인 대기 01건"],
["V2-001 ｜ 待建築師確認 ｜ 1151230", "V2-001 ｜ Awaiting architect’s confirmation ｜ 1151230", "V2-001 ｜ 建築士に確認中 ｜ 1151230", "V2-001 ｜ 건축사 확인 대기 ｜ 1151230"],
["A 棟餐廳的廚房與尾鰭輪廓以哪張圖為準？", "Which drawing defines the kitchen and tail fin outlines for the restaurant in Building A?", "A棟レストランの厨房と尾びれの輪郭はどの図面に従いますか。", "A동 식당의 주방과 꼬리지느러미 윤곽은 어느 도면을 기준으로 하나요?"],
["A1-02 · 第 04 張 · 1:600 右側全區", "A1-02 · Sheet 04 · 1:600 Site plan, right", "A1-02 · 図面 04 · 1:600 全体配置図右側", "A1-02 · 도면 04 · 1:600 전체 배치도 오른쪽"],
["A2-01 · 第 06 張 · 1:200 壹層餐廳", "A2-01 · Sheet 06 · 1:200 Restaurant ground floor", "A2-01 · 図面 06 · 1:200 レストラン一階", "A2-01 · 도면 06 · 1:200 식당 지상 일층"],
["兩圖的圖框設計日期不同。第 04 張為 115/02/26，第 06 張為 115/07/01。僅憑設計日期無法判定哪一版有效。", "The title blocks show different design dates. Sheet 04 is dated 115/02/26 and sheet 06 is dated 115/07/01. Dates alone cannot establish which version applies.", "図枠の設計日は図面 04 が 115/02/26、図面 06 が 115/07/01 です。日付だけでは有効な版を判断できません。", "표제란의 설계일은 도면 04가 115/02/26, 도면 06이 115/07/01입니다. 날짜만으로 유효한 버전을 판단할 수 없습니다."],
["第 04 張顯示 A 棟位於池體東北側，尾鰭朝東。廚房斜牆與弧形服務區的輪廓，和第 06 張有差異。", "Sheet 04 places Building A northeast of the pond with its tail pointing east. The angled kitchen wall and curved service area differ from sheet 06.", "図面 04 ではA棟は池の北東にあり、尾びれは東向きです。厨房の斜めの壁と曲線状のサービスエリアの輪郭が図面 06 と異なります。", "도면 04에서 A동은 연못 북동쪽에 있고 꼬리는 동쪽을 향합니다. 주방 사선 벽과 곡선형 서비스 구역의 윤곽이 도면 06과 다릅니다."],
["第 06 張僅確認平面軸線為 84.60 × 31.20 m，外殼尺寸與高度仍待確認。", "Sheet 06 confirms only the plan grid dimensions of 84.60 × 31.20 m. Shell dimensions and height remain unconfirmed.", "図面 06 で確認できるのは平面の通り芯寸法 84.60 × 31.20 m のみです。外殻寸法と高さは未確認です。", "도면 06에서 확인된 것은 평면 축선 치수 84.60 × 31.20 m뿐입니다. 외피 치수와 높이는 확인이 필요합니다."],
["北排六跨的平均柱距，從全區圖預覽估算約為 8.67 m，詳圖標示為 8.00 m。第 03、04 張預覽圖以四個共點套合，均方根誤差（RMS）為 0.309 m。預覽估算不可作為施工尺寸。", "The site preview suggests an average column spacing of about 8.67 m across the six northern bays. The detail specifies 8.00 m. Aligning previews 03 and 04 at four shared points gave a root mean square (RMS) error of 0.309 m. Never use preview estimates for construction.", "北側六スパンの平均柱間隔は全体図のプレビューで約 8.67 m、詳細図の記載は 8.00 m です。図面 03、04 のプレビューを四つの共通点で重ねた二乗平均平方根誤差（RMS）は 0.309 m です。推定値は施工に使えません。", "북측 여섯 경간의 평균 기둥 간격은 전체도 미리보기에서 약 8.67 m로 추정되며 상세도에는 8.00 m로 표시됩니다. 도면 03, 04 미리보기를 네 공통점에 맞춘 제곱평균제곱근 오차(RMS)는 0.309 m입니다. 추정치를 시공 치수로 사용하지 마세요."],
["第 25 張 A4-01（115/02/26）軸線 74.50 × 31.72 m，TOP +11.05 m，暫不可套用七月平面。", "Sheet 25 A4-01 (115/02/26) shows a 74.50 × 31.72 m grid and TOP +11.05 m. Do not apply these to the July plan pending confirmation.", "図面 25 A4-01（115/02/26）は通り芯 74.50 × 31.72 m、TOP +11.05 m です。確認が取れるまで七月の平面図には適用できません。", "도면 25 A4-01(115/02/26)의 축선은 74.50 × 31.72 m, TOP +11.05 m입니다. 확인 전에는 7월 평면도에 적용할 수 없습니다."],
["查看 V2-001 與剖面對照", "View V2-001 and compare sections", "V2-001 と断面の比較を見る", "V2-001 및 단면 비교 보기"],
["請建築師確認", "Questions for the architect", "建築士への確認事項", "건축사 확인 요청"],
["各圖的發行日期與修訂版次。", "Issue date and revision of each drawing.", "各図面の発行日と改訂番号。", "각 도면의 발행일과 개정 번호."],
["廚房、尾鰭及服務區的正確輪廓。", "Final outlines of the kitchen, tail fin and service area.", "厨房、尾びれ、サービスエリアの正しい輪郭。", "주방, 꼬리지느러미, 서비스 구역의 정확한 윤곽."],
["定位控制點，以及最新立面圖與剖面圖標示的高度。", "Setting-out control points and heights on the latest elevations and sections.", "位置決めの基準点と最新の立面図・断面図の高さ。", "위치 기준점과 최신 입면도 및 단면도의 높이."],
["請提供與 115/07/01 第 06 張一致、標明 A 棟軸號及定位尺寸的修正版全區圖。", "Please supply a revised site plan matching sheet 06 dated 115/07/01, with grid references and setting-out dimensions for Building A.", "115/07/01 の図面 06 に合わせ、A棟の通り符号と位置決め寸法を示した修正全体図をご提供ください。", "115/07/01 도면 06과 일치하고 A동 축선 번호와 위치 치수를 표시한 수정 전체 배치도를 제공해 주세요."],
["請提供同七月版的 A4-01，標示切線、軸號、GL 與最高點。", "Please provide July’s A4-01 with the cut line, grid references, GL and highest point.", "七月版の A4-01 に切断線、通り符号、GL、最高点を明記してください。", "같은 7월판 A4-01에 절단선, 축선 번호, GL, 최고점을 표시해 주세요."],
["確認前，模型暫不強行套合兩圖。本頁供討論，非施工核定圖。", "The model keeps the drawings separate pending confirmation. For discussion only. This is not an approved construction drawing.", "確認までは両図を無理に重ねません。検討用であり、施工承認図ではありません。", "확인 전까지 두 도면을 따로 표시합니다. 논의용이며 시공 승인 도면이 아닙니다."],
["討論紀錄｜本站免登入閱讀", "Discussion record | Read here without signing in", "検討記録｜ログイン不要で閲覧できます", "논의 기록｜로그인 없이 열람 가능"],

["01　CAD 圖面", "01 CAD drawings", "01 CAD 図面", "01 CAD 도면"],
["申請圖原檔", "Original application drawing", "申請図の原本", "신청 도면 원본"],
["基地平面與剖面", "Site plan and sections", "敷地平面図・断面図", "대지 평면도 및 단면도"],
["各棟立面", "Elevations by building", "各棟の立面図", "동별 입면도"],
["02　PDF 圖冊", "02 PDF drawing set", "02 PDF 図面集", "02 PDF 도면집"],
["34 張圖框合訂本", "34 sheets in one PDF", "全 34 枚の合冊版", "도면 34장 합본"],
["34 份獨立圖面", "34 individual drawings", "個別図面 34 枚", "개별 도면 34장"],
["03　計畫書", "03 Project plan", "03 事業計画書", "03 사업계획서"],
["興辦事業計畫書", "Project development plan", "事業開設計画書", "사업 추진 계획서"],
["基地配置", "Site plan", "配置図", "배치도"],
["鯨魚餐廳", "Whale restaurant", "クジラレストラン", "고래 식당"],
["剖面", "Section", "断面", "단면"],
["討論 01", "Discussion 01", "検討 01", "논의 01"],
["V2　｜　1151230　　討論用・非施工圖", "V2 ｜ 1151230 · For discussion only. Unsuitable for construction.", "V2 ｜ 1151230　検討用・施工図ではありません", "V2 ｜ 1151230　논의용 · 시공 도면 아님"],
["項目說明書　／　範圍與採用基準", "Project brief / Scope and reference drawings", "計画概要／対象範囲と採用基準", "사업 개요 / 범위와 적용 기준"],
["目標", "Objective", "目的", "목표"],
["從海洋啟航，以生態與探索教育開啟孩子的無限想像。這次先檢視池岸與活動區的關係，再看 A 棟親子餐廳的鯨魚造形。", "Our journey begins at sea. Through ecology and hands-on exploration, children discover how far their imagination can take them. First explore how the activity areas relate to the pond, then examine the whale shape of Building A, the family restaurant.", "海から始まる冒険。生きもののつながりを学び、自ら探究する体験が、子どもたちの想像力をどこまでも広げます。まず池畔と活動エリアの関係を見てから、A棟のファミリーレストランのクジラをかたどった外観を検討します。", "바다에서 출발해 생태를 배우고 직접 탐험하며 아이들의 상상력을 무한히 펼칩니다. 먼저 연못가와 활동 구역의 관계를 살펴보고 A동 패밀리 레스토랑의 고래 모양을 검토합니다."],
["圖源與範圍", "Sources and scope", "図面の出典と範囲", "도면 출처와 범위"],
["依建築師申請圖 1151230 合訂本，分開檢視第 03、04 張基地局部、第 06 張七月壹層平面與第 25 張二月剖面。圖號與設計日分列，效力待確認。", "We review the architect’s 1151230 application set separately by topic. Sheets 03 and 04 show parts of the site, 06 the July ground floor and 25 the February section. Drawing IDs and design dates are listed separately. Applicability awaits confirmation.", "建築士の申請図 1151230 合冊版から、図面 03・04 の敷地部分、06 の七月の一階平面、25 の二月の断面を別々に検討します。図番と設計日を分けて示し、有効な版は確認中です。", "건축사 신청 도면 1151230 합본에서 03, 04의 대지 일부, 06의 7월 일층 평면, 25의 2월 단면을 따로 검토합니다. 도면 번호와 설계일을 구분해 표시하며 유효 여부는 확인 중입니다."],
["下一步", "Next steps", "次の作業", "다음 단계"],
["請建築師補齊同版定位、立面與剖面，再核對全基地界線、其他建物及餐廳屋殼。", "Once the architect provides matching setting-out drawings, elevations and sections, check the site boundary, other buildings and restaurant roof shell.", "同じ版の位置図・立面図・断面図を建築士に依頼し、敷地境界、他の建物とレストランの屋根外殻を照合します。", "건축사에게 같은 버전의 위치도, 입면도와 단면도를 받은 뒤 대지 경계, 다른 건물과 식당 지붕 외피를 대조합니다."],
["只供回顧原設計構想。", " is for reviewing the original concept only.", "は当初の構想を振り返るための資料です。", "은 초기 구상 참고용입니다."],
["SITE PLAN　/　A1-02　局部", "Site plan / A1-02 detail", "配置図 / A1-02 部分", "배치도 / A1-02 일부"],
["人工取點示意　｜　展示厚度 1m 非設計高度", "Manually traced · 1m display thickness only, unrelated to design height", "手動で点を抽出した模式図｜1m は表示用の厚みで、設計高さではありません", "수동으로 점을 찍은 개략도｜1m는 표시용 두께이며 설계 높이가 아닙니다"],
["拖曳旋轉模型", "Drag to rotate the model", "ドラッグで模型を回転", "드래그하여 모델 회전"],
["俯視", "Top", "上から", "위에서"],
["旋轉", "Rotate", "回転", "회전"],
["放大", "Zoom in", "拡大", "확대"],
["縮小", "Zoom out", "縮小", "축소"],
["重置", "Reset", "リセット", "초기화"],
["從池岸看向東北", "Looking northeast from the pond", "池畔から北東を見る", "연못가에서 북동쪽 보기"],
["第 03 張取池岸、B、C 區與北側路緣。按「俯視」回到北朝上，拖曳可旋轉，＋／− 可縮放。", "Sheet 03 shows the pond edge, zones B and C and the northern curb. Select Top for north up, drag to rotate and use ＋/− to zoom.", "図面 03 から池畔、B・C区域と北の道路縁を抽出。「上から」で北が上に戻ります。ドラッグで回転、＋／−で拡大・縮小できます。", "도면 03에서 연못가, B·C 구역과 북측 도로 경계를 가져왔습니다. ‘위에서’를 누르면 북쪽이 위로 옵니다. 드래그로 회전하고 ＋/−로 확대·축소하세요."],
["點 A 看餐廳，點 B 或 C 看區域說明。完整配置請對照原圖。", "Select A for the restaurant or B or C for zone details. See the original for the full layout.", "Aでレストラン、B・Cで各区域の説明を表示します。全体配置は原図をご覧ください。", "A는 식당, B와 C는 구역 설명을 보여 줍니다. 전체 배치는 원도를 참조하세요."],
["第 04 張（115/02/26）只借用 A 棟標籤，尾鰭朝東。紙面座標 (270.4, −72.4) m，並非測量定位。", "Only the Building A label comes from sheet 04 (115/02/26). The tail faces east. Drawing coordinates (270.4, −72.4) m are not surveyed positions.", "図面 04（115/02/26）からはA棟のラベルのみを使用。尾びれは東向きです。図上座標 (270.4, −72.4) m は測量位置ではありません。", "도면 04(115/02/26)에서는 A동 표지만 사용했습니다. 꼬리는 동쪽을 향합니다. 도면 좌표 (270.4, −72.4) m는 측량 위치가 아닙니다."],
["A 棟　鯨魚餐廳", "Building A · Whale restaurant", "A棟 クジラレストラン", "A동 고래 식당"],
["03　全區平面圖・左下", "03 Site plan · bottom left", "03 全体配置図・左下", "03 전체 배치도 왼쪽 아래"],
["04　全區平面圖・右側", "04 Site plan · right", "04 全体配置図・右側", "04 전체 배치도 오른쪽"],
["A 棟　/　A2-01　壹層", "Building A / A2-01 ground floor", "A棟 / A2-01 一階", "A동 / A2-01 일층"],
["軸線 84.60 × 31.20 m", "Plan grid 84.60 × 31.20 m", "平面通り芯 84.60 × 31.20 m", "평면 축선 84.60 × 31.20 m"],
["像素校核約 84.59 × 31.21 m。這組尺寸只描述軸線，外殼長寬與高度待確認。", "Pixel check ≈ 84.59 × 31.21 m. These are grid dimensions only. Shell length, width and height await confirmation.", "画素での照合値は約 84.59 × 31.21 m。通り芯のみの寸法で、外殻の長さ・幅・高さは未確認です。", "픽셀 대조값은 약 84.59 × 31.21 m입니다. 축선 치수만 나타내며 외피 길이, 폭, 높이는 미확인입니다."],
["紅色標出弧形服務區與分離的尾鰭。拖曳查看側壁。底色輔助辨識平面範圍，頂面開放，尚未建立屋頂。", "Red marks the curved service area and detached tail fin. Drag to see the sides. Shading shows the footprint. The top is open because the roof has yet to be modeled.", "曲線状のサービスエリアと離れた尾びれを赤で表示。ドラッグで側壁を確認できます。地色は平面範囲を示します。屋根は未作成で上部は開いています。", "곡선형 서비스 구역과 분리된 꼬리지느러미는 빨간색입니다. 드래그하면 측벽이 보입니다. 바탕색은 평면 범위입니다. 지붕은 아직 모델링하지 않아 위가 열려 있습니다."],
["七月平面獨立顯示，未套入二月配置。", "The July plan is shown separately from the February layout.", "七月の平面図は二月の配置に重ねず、単独で表示します。", "7월 평면도는 2월 배치도와 겹치지 않고 따로 표시합니다."],
["06　親子餐廳壹層平面圖", "06 Family restaurant ground floor plan", "06 ファミリーレストラン一階平面図", "06 패밀리 레스토랑 일층 평면도"],
["V2-001　查看圖面差異", "V2-001 Compare drawings", "V2-001 図面の違いを見る", "V2-001 도면 차이 보기"],
["二月剖面對照", "February section comparison", "二月の断面との比較", "2월 단면 비교"],
["A 棟　/　A4-01　剖 3", "Building A / A4-01 section 3", "A棟 / A4-01 断面 3", "A동 / A4-01 단면 3"],
["僅供二月對照　｜　不可套用七月平面", "February reference only · Do not apply to the July plan", "二月の比較用のみ｜七月の平面には適用不可", "2월 비교 전용｜7월 평면도에 적용 금지"],
["正視", "Front", "正面", "정면"],
["軸線 74.50 × 31.72 m", "Grid 74.50 × 31.72 m", "通り芯 74.50 × 31.72 m", "축선 74.50 × 31.72 m"],
["紅色為剖 3 的 A 至 I 軸屋架帶，依內外緣取點呈現 29 個平面網格。可旋轉看切面，無實體厚度，非完整屋殼。", "Red shows the roof truss band between grids A and I in section 3. Points along both edges form 29 flat mesh panels. Rotate to see the cut. The panels have no solid thickness and represent only part of the roof.", "赤は断面 3 のA～I通りの小屋組です。内外縁の点から 29 枚の平面メッシュを作成。回転して切断面を確認できます。厚みはなく、屋根全体は示していません。", "빨간색은 단면 3의 A~I축 지붕 트러스 구간입니다. 안팎 가장자리의 점으로 평면 메시 29개를 만들었습니다. 회전해 단면을 볼 수 있습니다. 두께가 없고 지붕 전체를 나타내지 않습니다."],
["剖 3 頂線另註 RFL+1105，名稱待核。七月版切線與站位未確認。", "The top line of section 3 also reads RFL+1105. The label needs verification. The July cut line and station remain unconfirmed.", "断面 3 の頂線には RFL+1105 とも記載され、呼称は要確認です。七月版の切断線と位置は未確認です。", "단면 3 상단에는 RFL+1105도 적혀 있어 명칭 확인이 필요합니다. 7월판의 절단선과 위치는 미확인입니다."],
["25　親子餐廳剖面圖", "25 Family restaurant section", "25 ファミリーレストラン断面図", "25 패밀리 레스토랑 단면도"],
["V2-001　／　待建築師確認", "V2-001 / Awaiting architect’s confirmation", "V2-001 ／ 建築士に確認中", "V2-001 / 건축사 확인 대기"],
["廚房、尾鰭輪廓及高度以哪版為準？", "Which revision defines the kitchen and tail fin outlines and the height?", "厨房と尾びれの輪郭、高さはどの版に従いますか。", "주방과 꼬리지느러미 윤곽 및 높이는 어느 버전이 기준인가요?"],
["第 03、04 張預覽以四個共點人工套合，均方根誤差 0.309 m。第 04 張廚房斜牆與弧形服務區和第 06 張不同。北排六跨平均柱距從第 04 張預覽估算約 8.67 m，第 06 張標示每跨 8.00 m。", "Manually aligning previews 03 and 04 at four common points gave a root mean square error of 0.309 m. The angled kitchen wall and curved service area on sheet 04 differ from sheet 06. Across six northern bays, preview 04 suggests about 8.67 m average column spacing. Sheet 06 specifies 8.00 m per bay.", "図面 03、04 のプレビューを四つの共通点で手動で重ねた二乗平均平方根誤差は 0.309 m。図面 04 の厨房の斜めの壁と曲線状のサービスエリアは図面 06 と異なります。北側六スパンの平均柱間隔は 04 のプレビューでは推定約 8.67 m、06 の記載は各 8.00 m です。", "미리보기 03, 04를 네 공통점으로 수동 정합한 제곱평균제곱근 오차는 0.309 m입니다. 도면 04의 주방 사선 벽과 곡선형 서비스 구역은 도면 06과 다릅니다. 북측 여섯 경간의 평균 기둥 간격은 04 미리보기에서 약 8.67 m로 추정되며 06에는 각 8.00 m로 표시됩니다."],
["第 25 張軸距較第 06 張短 10.10 m、寬 0.52 m。請建築師確認以下三項後再合併。", "The grid on sheet 25 is 10.10 m shorter and 0.52 m wider than on sheet 06. Before combining them, ask the architect to confirm three points.", "図面 25 の通り芯寸法は図面 06 より長さが 10.10 m 短く、幅が 0.52 m 広くなっています。統合前に次の三点を建築士に確認してください。", "도면 25의 축선은 도면 06보다 길이가 10.10 m 짧고 폭이 0.52 m 넓습니다. 통합 전에 건축사에게 다음 세 가지를 확인하세요."],
["各圖發行日期、修訂版次及廚房、服務區與尾鰭定稿輪廓。", "Issue dates, revision numbers and final kitchen, service area and tail fin outlines.", "発行日、改訂番号と厨房・サービスエリア・尾びれの確定輪郭。", "발행일, 개정 번호와 주방, 서비스 구역, 꼬리지느러미의 최종 윤곽."],
["與 115/07/01 同版的全區圖，標出 A 棟軸號、控制點與定位尺寸。", "A site plan matching 115/07/01 with Building A grid references, control points and setting-out dimensions.", "115/07/01 と同版でA棟の通り符号、基準点、位置決め寸法を示す全体図。", "115/07/01과 같은 버전으로 A동 축선 번호, 기준점과 위치 치수를 표시한 전체 배치도."],
["同版立面及 A4-01 剖面，註明平面切線、軸號、GL 與最高點，並確認二月標高是否沿用。", "Matching elevations and section A4-01 showing the cut line on plan, grid references, GL and highest point. Confirm whether February elevations still apply.", "同版の立面図と A4-01 断面図に平面上の切断線、通り符号、GL、最高点を明記し、二月の標高を引き継ぐか確認。", "같은 버전의 입면도와 A4-01 단면도에 평면 절단선, 축선 번호, GL, 최고점을 표시하고 2월 표고 유지 여부 확인."],


["圖框連結使用合訂本 PDF（23.1 MB）。若瀏覽器直接下載，請依張號翻頁。", "Drawing links open the combined PDF (23.1 MB). If it downloads directly, go to the indicated sheet number.", "図面リンクは合冊 PDF（23.1 MB）を開きます。ダウンロードされた場合は指定の図面番号をご覧ください。", "도면 링크는 합본 PDF(23.1 MB)를 엽니다. 바로 다운로드되면 해당 도면 번호를 찾아보세요."],
["全部原始圖面", "All original drawings", "すべての原図", "모든 원본 도면"],
["回到基地配置", "Back to site plan", "配置図に戻る", "배치도로 돌아가기"],
["鯤海生態遊訓園區｜昭志工業", "V1 Archive · Kunhai Outdoor Learning Park｜昭志工業", "V1 旧版・鯤海生態体験公園｜昭志工業", "V1 기록 · 쿤하이 생태 체험 공원｜昭志工業"],
["V1 舊版參考｜非 1151230 最新建築師版本　新版 Site Plan 與鯨魚餐廳另建中", "V1 archive for planning only. This predates the architect’s 1151230 set. The new site plan and whale restaurant are being developed separately.", "V1 旧版・計画参考用。建築士の最新版 1151230 とは異なります。新しい配置図とクジラレストランは別途作成中です。", "V1 과거 계획 참고용입니다. 건축사 최신본 1151230과 다릅니다. 새 배치도와 고래 식당은 별도로 제작 중입니다."],
["昭志工業｜規劃中", "昭志工業 · In planning", "昭志工業｜計画中", "昭志工業｜계획 중"],
["鯤海生態遊訓園區", "Kunhai Outdoor Learning Park · 鯤海生態遊訓園區", "鯤海生態体験公園（鯤海生態遊訓園區）", "쿤하이 생태 체험 공원 · 鯤海生態遊訓園區"],
["給 12 歲以下孩子的戶外教室，從空中看像一隻浮出水面的鯨魚。", "An outdoor classroom for children aged 12 and under. From above, it looks like a whale surfacing.", "12歳以下の子どものための野外教室。上空から見ると浮上するクジラの姿です。", "12세 이하 어린이를 위한 야외 교실입니다. 위에서 보면 수면 위로 올라오는 고래를 닮았습니다."],
["計畫透視圖，非實景", "Concept rendering, not a photograph", "計画透視図（実景ではありません）", "계획 투시도, 실제 모습 아님"],
["本頁內容", "On this page", "ページ内目次", "페이지 목차"],
["構想", "Concept", "構想", "구상"],
["餐廳 3D", "Restaurant 3D", "レストラン 3D", "식당 3D"],
["設施", "Facilities", "施設", "시설"],
["永續", "Sustainability", "持続可能性", "지속 가능성"],
["課程", "Programs", "プログラム", "교육 과정"],
["時程", "Timeline", "日程", "일정"],
["內部資料", "Team notes", "内部資料", "내부 자료"],
["一隻鯨魚，三個部分", "One whale, three parts", "クジラを形づくる三つの部分", "고래 한 마리, 세 부분"],
["鯤是傳說中的大魚。台南鯤鯓一帶的沙洲，也像一隻隻鯤露出背部，園區因此取名。", "The Kun is a giant fish of legend. The sandbars around Kunshen in Tainan look like the backs of these fish, inspiring the park’s name.", "鯤は伝説の大魚です。台南の鯤鯓一帯の砂州が鯤の背のように見えることが園名の由来です。", "곤은 전설 속 거대한 물고기입니다. 타이난 쿤선 일대 모래톱이 곤의 등을 닮아 공원 이름이 유래했습니다."],
["園區配置示意圖", "Park layout sketch", "園内配置略図", "공원 배치 개요도"],
["魚身", "Body", "胴体", "몸통"],
["魚頭", "Head", "頭", "머리"],
["魚尾", "Tail", "尾", "꼬리"],
["團康活動區", "Group activities", "団体活動広場", "단체 활동장"],
["探索教育場", "Challenge course", "体験学習場", "모험 체험장"],
["生態教育屋", "Ecology classroom", "生態学習館", "생태 학습관"],
["園區管理室", "Park office", "管理事務所", "관리실"],
["停車", "Parking", "駐車場", "주차장"],
["十二佃路", "Shierdian Rd.", "十二佃路", "스얼뎬로"],
["園區三部分", "Three parts of the park", "園内の三つの部分", "공원의 세 부분"],
["極限冒險場", "Adventure arena", "冒険広場", "모험 체험 광장"],
["大屋頂下的探索空間，不怕下雨。有索橋、攀岩、垂降、滑降和空中步道，屋頂裝太陽能板。", "A large roof with solar panels shelters rope bridges, climbing, rappelling, zip lines and a canopy walk even in rain.", "太陽光パネルを備えた大屋根の下で、雨の日も吊り橋、登攀、懸垂下降、ジップライン、空中散歩を体験できます。", "태양광 패널을 설치한 큰 지붕 아래에서 비가 와도 줄다리 건너기, 암벽 등반, 하강, 집라인과 공중 산책을 즐길 수 있습니다."],
["鯤海湖", "Kunhai Lake", "鯤海湖", "쿤하이호"],
["平時是生態湖，大雨時幫忙滯洪。湖邊有人工濕地、魚菜共生平台、觀察步道和生態教育屋。", "The ecology lake also stores stormwater during heavy rain. Along the shore are a constructed wetland, aquaponics platform, observation trail and ecology classroom.", "大雨時には雨水を貯める生態湖です。湖畔には人工湿地、魚と野菜の循環栽培台、観察路、生態学習館があります。", "폭우 때 빗물을 저장하는 생태 호수입니다. 호숫가에 인공 습지, 아쿠아포닉스 시설, 관찰로와 생태 학습관이 있습니다."],
["親子餐廳", "Family restaurant", "ファミリーレストラン", "패밀리 레스토랑"],
["戶外教學的用餐空間，也能辦成果發表和表演，還有學齡前孩子的遊戲區。", "A dining space for field trips that doubles as a venue for presentations and performances, with a play area for preschoolers.", "校外学習の食事や発表、上演に使えるスペースです。幼児の遊び場もあります。", "현장 학습 식사 공간으로 발표와 공연도 열 수 있고 유아 놀이 공간도 있습니다."],
["轉轉看 3D", "Rotate the 3D model", "3D を回して見る", "3D 돌려 보기"],
["地點", "Location", "所在地", "위치"],
["台南市安南區", "Annan District, Tainan", "台南市安南区", "타이난시 안난구"],
["基地", "Site area", "敷地", "부지"],
["約 3.5 公頃", "About 3.5 ha", "約 3.5 ha", "약 3.5 ha"],
["參訪方式", "Visits", "見学方法", "방문 방식"],
["學校團體預約", "School groups by reservation", "学校団体予約制", "학교 단체 예약"],
["景觀綠地、戶外步道和公共休憩空間規劃免費開放。", "Green spaces, trails and public rest areas are planned to be free to enter.", "緑地、遊歩道、公共の休憩場所は無料開放の予定です。", "녹지와 산책로, 공공 휴게 공간은 무료 개방할 계획입니다."],
["親子餐廳 3D", "Family restaurant in 3D", "ファミリーレストラン 3D", "패밀리 레스토랑 3D"],
["白色鋼構外殼，西側是大片拱形玻璃，南側是門廳。", "A white steel shell with a large arched glass wall on the west and the lobby on the south.", "白い鉄骨の外殻に、西側は大きなアーチ窓、南側はエントランスホールです。", "흰 철골 외피에 서쪽은 큰 아치형 유리, 남쪽은 로비입니다."],
["這個瀏覽器無法顯示 3D。", "This browser can't show 3D.", "このブラウザーでは 3D を表示できません。", "이 브라우저에서는 3D를 표시할 수 없습니다."],
["設計模擬，非實景", "Design simulation, not a photo", "設計シミュレーション（実景ではありません）", "설계 시뮬레이션, 실제 모습 아님"],
["單指旋轉｜雙指移動、縮放", "One finger rotates · Two pan and zoom", "一本指で回転｜二本指で移動・拡縮", "한 손가락 회전｜두 손가락 이동·확대·축소"],
["拖曳旋轉｜右鍵拖曳移動", "Drag to rotate · Right-drag to pan", "ドラッグで回転｜右ドラッグで移動", "드래그로 회전｜오른쪽 드래그로 이동"],
["看室內", "See inside", "室内を見る", "실내 보기"],
["視角", "View", "視点", "시점"],
["南", "S", "南", "남"],
["東", "E", "東", "동"],
["北", "N", "北", "북"],
["西", "W", "西", "서"],
["回到起始視角", "Back to the first view", "最初の視点に戻る", "처음 시점으로"],
["放大到全螢幕", "Full screen", "全画面に広げる", "전체 화면"],
["軸線長度", "Grid length", "通り芯の長さ", "축선 길이"],
["軸線深度", "Grid depth", "通り芯の奥行き", "축선 깊이"],
["最高點", "Highest point", "最高点", "최고 높이"],
["外形依設計階段的平面圖與四向立面圖建模，桿件數量、內裝與景觀為示意。", "The shape follows the design-stage plan and four elevations. The number of steel members, interior and planting are illustrative.", "外形は設計段階の平面図と 4 面の立面図をもとに作成しました。部材の数、内装、植栽はイメージです。", "외형은 설계 단계의 평면도와 네 방향 입면도를 바탕으로 만들었습니다. 부재 수, 실내, 조경은 예시입니다."],
["空中步道", "Canopy walk", "空中歩道", "공중 산책로"],
["走在樹梢的高度看湖", "See the lake from treetop height", "木の梢の高さから湖を一望", "나무 꼭대기 높이에서 호수 감상"],
["攀岩與滑降", "Climbing and zip lines", "登攀とジップライン", "암벽 등반과 집라인"],
["在大屋頂下，由教練帶隊", "Coach-led activities under the roof", "大屋根の下で指導員と体験", "큰 지붕 아래 강사와 함께 체험"],
["高空、低空設施，練平衡與合作", "High and low courses build balance and teamwork", "高低のコースでバランスと協力を学ぶ", "높고 낮은 코스에서 균형과 협동 연습"],
["高空設施", "High ropes", "高所コース", "높은 로프 코스"],
["巨人梯、獨木橋、空中擊球", "Giant ladder, balance beam and aerial ball challenge", "巨大はしご、一本橋、空中球打ち", "거인 사다리, 외나무다리, 공중 공 치기"],
["湖邊的小教室，示範零耗能生活", "A lakeside classroom demonstrates net-zero energy living", "湖畔の教室でゼロエネルギーの暮らしを紹介", "호숫가 교실에서 에너지 자립 생활 시연"],
["草地活動與童軍教育", "Lawn activities and scouting", "芝生での活動とスカウト教育", "잔디밭 활동과 스카우트 교육"],
["報到、詢問與集合", "Check-in, information and meeting point", "受付・案内・集合", "접수, 문의 및 집결"],
["西側拱形玻璃與戶外遊戲區", "West-facing arched glass and outdoor play area", "西側のアーチ窓と屋外の遊び場", "서쪽 아치형 유리와 야외 놀이 공간"],
["以上為計畫透視圖與 3D 模擬，非實景。點圖可放大。", "These are concept renderings and 3D simulations, not photographs. Select an image to enlarge it.", "計画透視図と 3D 模擬図で、実景ではありません。画像を押すと拡大できます。", "계획 투시도와 3D 시뮬레이션으로 실제 모습과 다릅니다. 누르면 확대됩니다."],
["永續做法", "Sustainability in practice", "持続可能な取り組み", "지속 가능한 운영 방식"],
["目標是零耗能：電自己發自己用，水循環再用，材料留在園區。", "The goal is net-zero energy. Generate power on site, reuse water and keep materials in the park.", "ゼロエネルギーを目指し、電気は自給、水は循環利用、資材は園内で活用します。", "에너지 자립을 목표로 전기를 직접 생산하고 물과 자재를 공원 안에서 재사용합니다."],
["電", "Power", "電力", "전력"],
["屋頂太陽能", "Rooftop solar", "屋根の太陽光発電", "옥상 태양광"],
["白天供冷氣、照明、廚房", "Daytime cooling, lighting and kitchen use", "昼間の冷房・照明・厨房に給電", "주간 냉방, 조명, 주방에 공급"],
["多的電製冰儲冷", "Surplus power makes ice for cooling", "余剰電力で氷蓄熱", "잉여 전력으로 얼음을 만들어 냉열 저장"],
["放冷供空調", "Stored cooling for air conditioning", "蓄えた冷熱で空調", "저장한 냉열로 냉방"],
["水", "Water", "水", "물"],
["生活廢水", "Domestic wastewater", "生活排水", "생활 하수"],
["處理設施", "Treatment plant", "処理施設", "처리 시설"],
["人工濕地淨化", "Purification in constructed wetlands", "人工湿地で浄化", "인공 습지 정화"],
["澆灌花木", "Irrigate plants", "植栽に散水", "화초와 나무에 물 공급"],
["多的補注鯤海湖", "Surplus replenishes Kunhai Lake", "余りは鯤海湖へ", "남은 물은 쿤하이호로"],
["材料", "Materials", "資材", "자재"],
["廢輪胎做路基", "Used tires for road foundations", "廃タイヤを路盤に", "폐타이어를 도로 기초에 활용"],
["蚵殼與石塊做圍牆", "Oyster shells and stones for walls", "カキ殻と石で塀を築く", "굴 껍데기와 돌로 담장 조성"],
["挖出的土方不外運", "Keep excavated soil on site", "掘削土は敷地内で活用", "굴착토 현장 활용"],
["原有樹木移植保留", "Transplant and preserve existing trees", "既存樹木を移植して保存", "기존 나무 이식 보존"],
["孩子的一天", "A day at the park", "子どもたちの一日", "아이들의 하루"],
["四組同時開始、輪流換場，避免擁擠。", "Four groups start together and rotate to avoid crowding.", "四班が同時に始め、順番に移動して混雑を避けます。", "네 조가 동시에 시작한 뒤 장소를 돌아가며 혼잡을 피합니다."],
["看哪一組", "Select a group", "班を選ぶ", "조 선택"],
["A 組", "Group A", "A班", "A조"],
["B 組", "Group B", "B班", "B조"],
["C 組", "Group C", "C班", "C조"],
["D 組", "Group D", "D班", "D조"],
["競賽", "Games", "競技", "경기"],
["導覽", "Tour", "見学", "견학"],
["手作", "Crafts", "工作", "만들기"],
["遊訓", "Adventure", "体験訓練", "모험 훈련"],
["午餐", "Lunch", "昼食", "점심"],
["回顧分享", "Reflect and share", "振り返りと共有", "소감 나누기"],
["課程主題", "Program themes", "学習テーマ", "학습 주제"],
["濕地觀察", "Wetland observation", "湿地観察", "습지 관찰"],
["生態循環", "Ecological cycles", "生態系の循環", "생태 순환"],
["能源教學", "Energy education", "エネルギー学習", "에너지 교육"],
["水資源", "Water resources", "水資源", "수자원"],
["食農體驗", "Food and farming", "食と農の体験", "먹거리와 농업 체험"],
["探索教育", "Experiential learning", "探究体験", "탐구 교육"],
["一顆豆的旅程", "A soybean’s journey", "一粒の豆の旅", "콩 한 알의 여행"],
["認識黃豆", "Meet the soybean", "大豆を知る", "콩 알아보기"],
["磨成豆漿", "Grind beans for soy milk", "すりつぶして豆乳に", "갈아서 두유 만들기"],
["看豆皮形成", "Watch tofu skin form", "湯葉ができる様子を観察", "유바가 생기는 과정 관찰"],
["做成豆腐", "Make tofu", "豆腐作り", "두부 만들기"],
["目標時程", "Target timeline", "目標日程", "목표 일정"],
["2026 年", "2026", "2026年", "2026년"],
["規劃設計與審查", "Planning, design and review", "計画・設計・審査", "계획, 설계 및 심사"],
["2028 年中", "Mid-2028", "2028年半ば", "2028년 중반"],
["完工、試營運", "Completion and trial operations", "竣工・試験運営", "준공 및 시범 운영"],
["2028 年底", "End of 2028", "2028年末", "2028년 말"],
["正式開放", "Public opening", "正式開園", "정식 개장"],
["日期是計畫書的目標，實際依審查與施工進度調整。", "These targets come from the plan and may change with review and construction progress.", "計画書の目標日程です。審査と工事の進捗に応じて変更されます。", "계획서의 목표 일정으로 심사와 공사 진행에 따라 조정됩니다."],
["計畫內部資料", "Internal project notes", "計画内部資料", "사업 내부 자료"],
["團隊討論用。數字照計畫書 115/07/01 版，都是預估，點開看。", "For team discussion. Expand for estimates from the 115/07/01 plan.", "チーム検討用。115/07/01 版計画書の推定値です。開いてご覧ください。", "팀 논의용입니다. 115/07/01 계획서의 추정치이며 펼쳐 볼 수 있습니다."],
["投資金額與資金來源", "Investment and funding", "投資額と資金源", "투자액 및 재원"],
["2 億 9,488.8 萬元", "NT$294,888,000 (2 億 9,488.8 萬元)", "2 億 9,488.8 万台湾元", "2억 9,488.8만 대만 달러"],
["投資總額 294,888,000 元", "Total investment NT$294,888,000", "投資総額 294,888,000 台湾元", "총 투자액 294,888,000 대만 달러"],
["建築工程", "Building works", "建築工事", "건축 공사"],
["139,740,000 元", "NT$139,740,000", "139,740,000 台湾元", "139,740,000 대만 달러"],
["景觀工程", "Landscaping", "造園工事", "조경 공사"],
["106,480,000 元", "NT$106,480,000", "106,480,000 台湾元", "106,480,000 대만 달러"],
["其他設備", "Other equipment", "その他設備", "기타 설비"],
["42,720,000 元", "NT$42,720,000", "42,720,000 台湾元", "42,720,000 대만 달러"],
["機械設備", "Mechanical equipment", "機械設備", "기계 설비"],
["5,000,000 元", "NT$5,000,000", "5,000,000 台湾元", "5,000,000 대만 달러"],
["停車場工程", "Parking construction", "駐車場工事", "주차장 공사"],
["948,000 元", "NT$948,000", "948,000 台湾元", "948,000 대만 달러"],
["細項", "Item", "内訳", "항목"],
["金額（元）", "Amount (NT$)", "金額（台湾元）", "금액(대만 달러)"],
["極限冒險場風雨棚", "Adventure arena canopy", "冒険広場の大屋根", "모험 광장 차양"],
["團康活動區廁所", "Group activity area restrooms", "団体広場トイレ", "단체 활동장 화장실"],
["廁所三處", "Three restroom blocks", "トイレ三か所", "화장실 세 곳"],
["紀念品販賣部", "Gift shop", "土産物店", "기념품점"],
["太陽能設備", "Solar equipment", "太陽光設備", "태양광 설비"],
["餐廳設備", "Restaurant equipment", "飲食設備", "식당 설비"],
["極限運動設備", "Adventure sports equipment", "冒険スポーツ設備", "모험 스포츠 설비"],
["高低探索教育設施", "High and low challenge courses", "高低の体験設備", "고저 모험 시설"],
["消防設備", "Fire protection", "消防設備", "소방 설비"],
["資金：自有資金 80%、建設期借款 20%，借款分 20 年攤還。不對外募資。", "Funding comprises 80% own funds and 20% construction loans repayable over 20 years. No public fundraising.", "自己資金 80%、建設時借入 20%、返済期間 20 年。外部からの出資募集はありません。", "자체 자금 80%, 건설 대출 20%로 20년 분할 상환합니다. 외부 자금을 모집하지 않습니다."],
["數字不一致", "Conflicting figures", "数値の相違", "수치 불일치"],
["第一次審查回覆寫自有 70%、銀行融資 30%（第 167 頁）。", "The first review response lists 70% own funds and 30% bank financing (p. 167).", "初回審査回答では自己資金 70%、銀行融資 30%（167 頁）。", "첫 심사 답변에는 자체 자금 70%, 은행 융자 30%로 기재됩니다(167쪽)."],
["投資表的太陽能是 724 坪、2,172 萬元；能源章寫屋頂約 2,000 坪、約 800 kW，預計補助可達 2,400 萬元（第 135 頁）。", "The investment table lists 724 ping of solar panels at NT$21,720,000 (2,172 萬元). The energy chapter cites about 2,000 ping of roof, about 800 kW and possible subsidies up to NT$24,000,000 (2,400 萬元) (p. 135).", "投資表の太陽光は 724 坪、2,172 万台湾元。エネルギー章では屋根約 2,000 坪、約 800 kW、補助見込最大 2,400 万台湾元（135 頁）。", "투자표의 태양광은 724평, 2,172만 대만 달러입니다. 에너지 장은 지붕 약 2,000평, 약 800 kW, 예상 보조금 최대 2,400만 대만 달러입니다(135쪽)."],
["出處：計畫書第 123、132 頁。", "Project plan, 123, 132", "事業計画書 123, 132 頁", "사업계획서 123, 132쪽"],
["收入預估（X4 穩定年）", "Projected revenue (stable year X4)", "収入予測（安定年 X4）", "예상 수입(안정기 X4)"],
["7,150 萬元", "NT$71,500,000 (7,150 萬元)", "7,150 万台湾元", "7,150만 대만 달러"],
["年收入 71,500,000 元", "Annual revenue NT$71,500,000", "年間収入 71,500,000 台湾元", "연 수입 71,500,000 대만 달러"],
["團體套裝", "Group packages", "団体プラン", "단체 패키지"],
["20,100,000 元", "NT$20,100,000", "20,100,000 台湾元", "20,100,000 대만 달러"],
["親子餐廳與餐飲", "Family restaurant and catering", "レストラン・飲食", "패밀리 레스토랑 및 식음료"],
["17,400,000 元", "NT$17,400,000", "17,400,000 台湾元", "17,400,000 대만 달러"],
["遊訓活動", "Adventure activities", "体験訓練活動", "모험 훈련 활동"],
["14,700,000 元", "NT$14,700,000", "14,700,000 台湾元", "14,700,000 대만 달러"],
["場租活動", "Venue rentals", "会場貸出", "대관 행사"],
["10,300,000 元", "NT$10,300,000", "10,300,000 台湾元", "10,300,000 대만 달러"],
["紀念品與兒童遊戲區", "Souvenirs and play area", "土産物と遊び場", "기념품 및 놀이 공간"],
["9,000,000 元", "NT$9,000,000", "9,000,000 台湾元", "9,000,000 대만 달러"],
["以全年 300 個營運日估算，X5 起每年成長約 10%。", "Assumes 300 operating days a year and about 10% annual growth from X5.", "年間 300 日営業、X5 から年約 10% 成長を想定。", "연간 300일 운영, X5부터 연 약 10% 성장을 가정합니다."],
["年度人次：財務章寫最高約 10 萬人（第 123 頁），審查回覆寫每年 13 萬人（第 171 頁）。", "The finance chapter projects up to about 100,000 visits a year (10 萬, p. 123). The review response cites 130,000 (13 萬, p. 171).", "年間来園者は財務章で最大約 10 万人（123 頁）、審査回答で 13 万人（171 頁）。", "연 방문객은 재무 장에 최대 약 10만 명(123쪽), 심사 답변에 13만 명(171쪽)입니다."],
["出處：計畫書第 124 至 126 頁。", "Project plan, 124–126", "事業計画書 124–126 頁", "사업계획서 124–126쪽"],
["十年損益與現金", "Ten-year profit and cash", "十年間の損益と現金", "십 년간 손익 및 현금"],
["十年營收與稅後純益", "Ten-year revenue and net profit", "十年間の売上と税引後利益", "십 년간 매출 및 세후 순이익"],
["營收", "Revenue", "売上", "매출"],
["稅後純益（X1、X2 為虧損）", "Net profit (losses in X1 and X2)", "税引後利益（X1、X2 は赤字）", "세후 순이익(X1, X2 적자)"],
["年度", "Year", "年度", "연도"],
["稅後純益", "Net profit after tax", "税引後純利益", "세후 순이익"],
["期末現金", "Closing cash", "期末現金", "기말 현금"],
["單位：新台幣千元。", "In thousands of NT dollars.", "単位は千台湾元。", "단위는 천 대만 달러입니다."],
["出處：計畫書第 128、131 頁。", "Project plan, 128, 131", "事業計画書 128, 131 頁", "사업계획서 128, 131쪽"],
["投資指標", "Investment metrics", "投資指標", "투자 지표"],
["指標", "Metric", "指標", "지표"],
["計畫書結果", "Plan estimate", "計画書の結果", "계획서 결과"],
["淨現值（NPV）", "Net present value (NPV)", "正味現在価値（NPV）", "순현재가치(NPV)"],
["約 1,365 萬元", "Approx. NT$13,650,000 (1,365 萬元)", "約 1,365 万台湾元", "약 1,365만 대만 달러"],
["內部報酬率（IRR）", "Internal rate of return (IRR)", "内部収益率（IRR）", "내부수익률(IRR)"],
["約 4.00%", "About 4.00%", "約 4.00%", "약 4.00%"],
["折現率", "Discount rate", "割引率", "할인율"],
["回收期", "Payback period", "回収期間", "회수 기간"],
["約 8.79 年", "About 8.79 years", "約 8.79 年", "약 8.79년"],
["出處：計畫書第 133 頁。", "Project plan, 133", "事業計画書 133 頁", "사업계획서 133쪽"],
["票價（未定案）", "Proposed prices", "料金（未確定）", "요금(미정)"],
["入園不收門票，採預約制。活動另外計價：", "Free admission by reservation. Activities cost extra.", "入園無料・予約制。体験料は別途。", "무료 입장 예약제이며 체험비는 별도입니다."],
["團體套裝（每人）", "Group package per person", "団体料金（一人分）", "단체 패키지(인당)"],
["報價", "Quote", "提示額", "견적"],
["國小低年級", "Lower elementary grades", "小学校低学年", "초등 저학년"],
["500 元", "NT$500", "500 台湾元", "500 대만 달러"],
["國小中年級", "Middle elementary grades", "小学校中学年", "초등 중학년"],
["650 元", "NT$650", "650 台湾元", "650 대만 달러"],
["國小高年級", "Upper elementary grades", "小学校高学年", "초등 고학년"],
["遊訓活動（每人）", "Adventure activities per person", "体験訓練（一人分）", "모험 훈련(인당)"],
["橫渡索橋、登高攀岩、高空下降", "Rope bridge, rock climbing, high descent", "吊り橋・登攀・高所下降", "줄다리 건너기, 암벽 등반, 고공 하강"],
["各 400 元", "NT$400 each", "各 400 台湾元", "각 400 대만 달러"],
["三項套裝", "All three activities", "三種セット", "세 종목 패키지"],
["1,000 元", "NT$1,000", "1,000 台湾元", "1,000 대만 달러"],
["低空各單項", "Each low course", "低所各種", "저공 개별 종목"],
["200 元", "NT$200", "200 台湾元", "200 대만 달러"],
["高空各單項", "Each high course", "高所各種", "고공 개별 종목"],
["850 元", "NT$850", "850 台湾元", "850 대만 달러"],
["出處：計畫書第 115、118 頁。", "Project plan, 115, 118", "事業計画書 115, 118 頁", "사업계획서 115, 118쪽"],
["人力配置", "Staffing", "人員計画", "인력 배치"],
["41 人", "41 staff", "41人", "41명"],
["各部門相加，不含鐘點教師", "All departments, excluding hourly instructors", "全部門合計、時間講師を除く", "부서 합계, 시간 강사 제외"],
["餐飲部", "Food service", "飲食部", "식음료부"],
["17 人", "17 staff", "17人", "17명"],
["行銷部", "Marketing", "マーケティング部", "마케팅부"],
["11 人", "11 staff", "11人", "11명"],
["安全管理部", "Safety management", "安全管理部", "안전관리부"],
["7 人", "7 staff", "7人", "7명"],
["總經理室", "General manager’s office", "総経理室", "총경리실"],
["4 人", "4 staff", "4人", "4명"],
["會計部", "Accounting", "経理部", "회계부"],
["2 人", "2 staff", "2人", "2명"],
["至少 30% 職缺優先給當地居民，並開放青年實習。", "Local applicants get priority for at least 30% of jobs. Youth internships are also planned.", "少なくとも 30% の求人で地元住民を優先し、若者の実習も受け入れます。", "일자리의 최소 30%는 지역 주민을 우선 채용하며 청년 인턴십도 운영합니다."],
["出處：計畫書第 116、119 頁。", "Project plan, 116, 119", "事業計画書 116, 119 頁", "사업계획서 116, 119쪽"],
["營運方式", "Operations", "運営方法", "운영 방식"],
["對象", "Audience", "対象", "대상"],
["全國 12 歲以下學生的戶外教學，預約制團體為主，不設會員", "Outdoor learning for students aged 12 and under nationwide, mainly reserved groups. No membership.", "全国の 12 歳以下の児童の校外学習。予約団体中心、会員制なし。", "전국 12세 이하 학생의 현장 학습으로 예약 단체 중심이며 회원제는 없습니다."],
["行程", "Itineraries", "行程", "일정"],
["半日、一日、兩天一夜主題行程", "Half-day, full-day and overnight themed trips", "半日・一日・一泊二日のテーマ行程", "반일, 전일, 일박 이일 주제별 일정"],
["淡季", "Off-season", "閑散期", "비수기"],
["寒暑假辦夏令營與主題活動", "Summer camps and themed activities during school breaks", "夏休みと冬休みのキャンプ・テーマ活動", "방학 중 여름 캠프와 주제 행사"],
["合作", "Partners", "連携", "협력"],
["旅行社、學校、教育機構統籌報名與交通", "Travel agencies, schools and educators arrange registration and transport", "旅行会社・学校・教育機関が申込と交通を手配", "여행사, 학교, 교육 기관이 신청과 교통편 조율"],
["睦鄰", "Community", "地域交流", "지역 상생"],
["特定日每次邀安南區 300 位兒童免費入園；每月一次假日農市，場地優先給當地人", "On selected days invite 300 children from Annan free each time. Hold a monthly weekend farmers’ market with priority for locals.", "指定日に毎回安南区の子ども 300 人を無料招待。月一回の休日農産市は地元優先。", "지정일마다 안난구 어린이 300명을 무료 초대합니다. 매월 한 번 주말 농산물 시장은 지역 주민에게 자리를 우선 배정합니다."],
["安全", "Safety", "安全", "안전"],
["高低空設施由受訓教練帶隊；設施定期檢查", "Trained coaches lead high and low courses. Equipment is inspected regularly.", "高低のコースは訓練済みの指導員が引率し、設備を定期点検します。", "훈련된 강사가 고저 코스를 인솔하며 시설을 정기 점검합니다."],
["每日人數：課程安排寫 200 人（第 108 頁），停車檢討用 300 人（第 53 頁），另寫每批可容納 700 人（第 106 頁）。", "Daily attendance varies by source. Programs assume 200 (p. 108), parking assumes 300 (p. 53), and capacity is listed as 700 per group (p. 106).", "一日の人数は授業で 200 人（108 頁）、駐車検討で 300 人（53 頁）、一回の定員は 700 人（106 頁）。", "하루 인원은 교육 과정 200명(108쪽), 주차 검토 300명(53쪽), 회차당 수용 인원은 700명(106쪽)입니다."],
["出處：計畫書第 106 至 121 頁。", "Project plan, 106–121", "事業計画書 106–121 頁", "사업계획서 106–121쪽"],
["面積、停車與滯洪", "Area, parking and stormwater detention", "面積・駐車・雨水貯留", "면적, 주차 및 저류"],
["建物", "Building", "建物", "건물"],
["樓地板面積（㎡）", "Floor area (㎡)", "延床面積（㎡）", "연면적(㎡)"],
["廁所二", "Restroom II", "トイレ二", "화장실 이호"],
["廁所一", "Restroom I", "トイレ一", "화장실 일호"],
["合計", "Total", "合計", "합계"],
["汽車 40、機車 109、遊覽車 8", "40 cars, 109 scooters, 8 coaches", "乗用車 40、二輪 109、観光バス 8", "승용차 40, 오토바이 109, 관광버스 8"],
["滯洪", "Stormwater detention", "雨水貯留", "저류"],
["有效滯洪體積 8,500 立方公尺，不提供水上活動", "Effective storage 8,500 m³. No water activities.", "有効貯留量 8,500 立方メートル。水上活動なし。", "유효 저류량 8,500 m³, 수상 활동 없음."],
["基地面積：35,140.68 ㎡（第 10 頁）與 33,798.34 ㎡（第 54 頁）。", "Site area 35,140.68 ㎡ (p. 10) and 33,798.34 ㎡ (p. 54).", "敷地面積 35,140.68 ㎡（10 頁）と 33,798.34 ㎡（54 頁）。", "부지 면적 35,140.68 ㎡(10쪽)와 33,798.34 ㎡(54쪽)."],
["滯洪池：約 1 公頃（第 48 頁）、3,000 坪（第 92 頁）、約 0.75 公頃（第 137 頁）。", "Detention pond about 1 ha (p. 48), 3,000 ping (p. 92), about 0.75 ha (p. 137).", "調整池は約 1 ha（48 頁）、3,000 坪（92 頁）、約 0.75 ha（137 頁）。", "저류지는 약 1 ha(48쪽), 3,000평(92쪽), 약 0.75 ha(137쪽)."],
["機車位：109（第 53 頁）與 110（第 134 頁）。", "Scooter parking 109 (p. 53) and 110 (p. 134).", "二輪駐車枠 109（53 頁）と 110（134 頁）。", "오토바이 주차 109대(53쪽)와 110대(134쪽)."],
["A 區、B 區名稱在第 87、92、97 頁對調。", "Zone names A and B are reversed on pages 87, 92 and 97.", "87、92、97 頁でA・B区域名が入れ替わっています。", "87, 92, 97쪽에서 A와 B 구역 이름이 뒤바뀝니다."],
["出處：計畫書第 53、57、137 頁。", "Project plan, 53, 57, 137", "事業計画書 53, 57, 137 頁", "사업계획서 53, 57, 137쪽"],
["審查意見與回覆", "Review comments and replies", "審査意見と回答", "심사 의견과 답변"],
["兩次審查的主要意見，依主題整理，不列委員姓名。", "Main points from two reviews by topic, omitting reviewers’ names.", "二回の審査の要点をテーマ別に整理し、委員名は省略しています。", "두 차례 심사의 주요 의견을 주제별로 정리하고 위원 이름은 생략했습니다."],
["用途", "Purpose", "用途", "용도"],
["意見", "Comment", "意見", "의견"],
["以 12 歲以下兒童為主，不能變成以大人為主", "Keep the focus on children aged 12 and under. Adults must remain secondary.", "12 歳以下の子どもを主対象とし、大人中心にはしない。", "12세 이하 어린이가 중심이며 성인 중심으로 바꾸지 말 것."],
["回覆", "Reply", "回答", "답변"],
["不採會員制，以學生戶外教學為主", "No membership. School field trips are the focus.", "会員制なし。児童の校外学習が中心。", "회원제 없이 학생 현장 학습 중심."],
["公益", "Public benefit", "公益", "공익"],
["要有當地居民的優惠與睦鄰措施", "Offer benefits and outreach to local residents", "地域住民への優待・交流策を設ける", "주민 혜택과 지역 상생 방안 마련"],
["入園不收門票、弱勢優先免費、在地就業、假日農市", "Free entry, priority free access for disadvantaged groups, local jobs and weekend markets", "入園無料、福祉対象者の優先無料利用、地元雇用、休日農産市", "무료 입장, 취약 계층 우선 무료 이용, 지역 고용 및 주말 시장"],
["露營", "Camping", "キャンプ", "캠핑"],
["確認是否符合露營場規定", "Verify compliance with campsite rules", "キャンプ場基準への適合を確認", "야영장 규정 충족 여부 확인"],
["不設露營場，改為團康活動區", "Replace camping with a group activity area", "キャンプ場を設けず団体活動広場に変更", "야영장 대신 단체 활동장 조성"],
["攀岩等設施", "Climbing and related facilities", "登攀などの施設", "암벽 등반 등 시설"],
["依專業規範設置與管理", "Install and operate to professional standards", "専門基準に従い整備・管理", "전문 기준에 따른 설치와 관리"],
["由專業團隊規劃設計，教練帶隊", "Specialists design the facilities and coaches lead activities", "専門チームが設計し、指導員が引率", "전문 팀 설계 및 강사 인솔"],
["財務", "Finance", "財務", "재무"],
["收入與成本要說明怎麼算，補投資指標", "Explain revenue and cost calculations and add investment metrics", "収入と費用の算定方法を示し投資指標を追加", "수입과 비용 산출 근거 설명 및 투자 지표 보완"],
["補上計算假設、淨現值、報酬率與回收年限", "Added assumptions, net present value, rate of return and payback period", "算定前提、正味現在価値、収益率、回収期間を追加", "산출 가정, 순현재가치, 수익률, 회수 기간 추가"],
["融資", "Financing", "融資", "자금 조달"],
["銀行貸不下來怎麼辦", "What if bank financing falls through?", "銀行融資が受けられない場合はどうしますか。", "은행 대출이 불가능하면 어떻게 하나요?"],
["先用銀行融資，再用自有資金，工期一年", "Bank loans first, then own funds. Construction takes one year.", "銀行融資を優先し、次に自己資金を使用。工期一年。", "은행 융자 후 자체 자금 사용. 공사 기간 일 년."],
["滯洪與排水", "Detention and drainage", "貯留と排水", "저류와 배수"],
["依出流管制計畫辦理，池水常時有水的部分不能算滯洪量", "Follow the runoff control plan. Exclude permanent pond water from storage capacity.", "流出抑制計画に従い、常時貯水分を除外する", "유출 관리 계획을 따르고 상시 저수량은 제외"],
["常水位以下不計入，有效體積 8,500 立方公尺", "Excluding water below normal level gives 8,500 m³ of effective storage", "常水位以下を除く有効容量 8,500 立方メートル", "상시 수위 이하를 제외한 유효 용량 8,500 m³"],
["污水與水源", "Wastewater and water supply", "汚水と水源", "하수 및 수원"],
["說明污水處理，以及怎麼防地下水鹽化", "Explain wastewater treatment and prevention of groundwater salinization", "汚水処理と地下水の塩水化防止策を説明", "하수 처리 및 지하수 염수화 방지 대책 설명"],
["三套污水處理系統，處理後澆灌與補注湖水", "Three treatment systems supply irrigation and replenish the lake", "三系統で処理し、散水と湖の補給に利用", "세 처리 시스템을 거쳐 관수 및 호수 보충에 활용"],
["地面材料", "Ground materials", "地表材", "바닥 재료"],
["少用人工草皮；廢輪胎與水泥塊要注意載重", "Reduce artificial turf and check loads on used tires and concrete blocks", "人工芝を減らし、廃タイヤとコンクリートブロックの耐荷重に注意", "인조 잔디를 줄이고 폐타이어와 콘크리트 블록의 하중 검토"],
["改種自然草皮，用回收水滴灌；廢輪胎路基排水好、抗重壓", "Natural turf with reclaimed drip irrigation. Tire foundations drain well and withstand heavy loads.", "天然芝に再生水で点滴灌水。廃タイヤ路盤は排水性と耐荷重に優れます。", "천연 잔디에 재생수 점적 관수. 폐타이어 기초는 배수가 잘되고 하중에 강합니다."],
["建蔽與容積", "Site coverage and floor area ratio", "建ぺい率と容積率", "건폐율과 용적률"],
["風雨棚和牌坊旁建物要計入", "Include the canopy and buildings beside the gateway", "大屋根と門脇の建物を算入", "차양과 정문 옆 건물 포함"],
["已計入，在建蔽率 15%、容積率 30% 內", "Included within 15% coverage and 30% floor area ratio", "算入済み。建ぺい率 15%、容積率 30% 以内", "반영 완료. 건폐율 15%, 용적률 30% 이내"],
["出處：計畫書第 167 至 175 頁。", "Project plan, 167–175", "事業計画書 167–175 頁", "사업계획서 167–175쪽"],
["放大圖片", "Enlarge image", "画像を拡大", "이미지 확대"],
["關閉", "Close", "閉じる", "닫기"],
["昭志工業股份有限公司｜台南市仁德區太子路 138 號｜", "昭志工業股份有限公司 · 138 Taizi Rd., Rende District, Tainan ｜", "昭志工業股份有限公司｜台南市仁徳区太子路 138 号｜", "昭志工業股份有限公司｜타이난시 런더구 타이쯔로 138｜"],
["A 棟鯨魚餐廳", "Building A whale restaurant", "A棟クジラレストラン", "A동 고래 식당"],
["B 區說明", "Zone B details", "B区域の説明", "B 구역 설명"],
["C 區說明", "Zone C details", "C区域の説明", "C 구역 설명"],
["B 區｜第 03 張池岸西南側活動區，僅描出局部邊界。", "B · Sheet 03 shows the activity area southwest of the pond. Only part of its boundary is traced.", "B｜図面 03 の池の南西側の活動広場。境界の一部のみを表示。", "B｜도면 03 연못 남서쪽 활동 구역으로 경계 일부만 표시합니다."],
["C 區｜第 03 張池岸東南側區域，尚未核對各棟位置。", "C · Southeast of the pond on sheet 03. Building locations still need verification.", "C｜図面 03 の池の南東側。各棟の位置は未確認です。", "C｜도면 03 연못 남동쪽 구역으로 각 건물의 위치는 미확인입니다."],
["尾鰭", "Tail fin", "尾びれ", "꼬리지느러미"],
["池岸", "Pond edge", "池畔", "연못가"],
["北側道路邊線", "North road edge", "北側道路境界", "북측 도로 경계"],
["離開全螢幕", "Leave full screen", "全画面を終了", "전체 화면 종료"],
["親子餐廳 3D 模型", "3D model of the family restaurant", "ファミリーレストランの 3D モデル", "패밀리 레스토랑 3D 모델"],
["CAD原圖", "Original CAD drawings", "CAD原図", "CAD 원본"],
["34張合訂", "34 sheets combined", "34枚合冊", "34장 합본"],
["34單張PDF", "34 individual PDFs", "個別PDF 34枚", "개별 PDF 34장"],
["計畫書", "Project plan", "事業計画書", "사업계획서"],
["搜尋", "Search", "検索", "검색"],
["圖框編號", "Sheet number", "図面番号", "도면 번호"],
["下載ZIP", "Download ZIP", "ZIPをダウンロード", "ZIP 다운로드"],
["單張PDF", "Individual PDF", "個別PDF", "개별 PDF"],
["下載區", "Downloads", "ダウンロード", "다운로드"],
["下載", "Download", "ダウンロード", "다운로드"],
["找不到符合的圖面", "No matching drawings", "一致する図面がありません", "일치하는 도면이 없습니다"],
["清除搜尋", "Clear search", "検索をクリア", "검색 지우기"],
["檔案下載區", "File downloads", "ファイルダウンロード", "파일 다운로드"],
["6 份原檔・34 張單圖", "6 files · 34 sheets", "原本 6 件・図面 34 枚", "원본 6개 · 도면 34장"],
["快捷下載", "Quick downloads", "クイックダウンロード", "빠른 다운로드"],
["逐張下載 PDF", "Download individual PDFs", "PDF を一枚ずつダウンロード", "개별 PDF 다운로드"],
["34 張", "34 sheets", "34 枚", "34장"],
["首頁", "Home", "ホーム", "홈"],
["V1 舊版", "V1 Archive", "V1 旧版", "V1 이전 버전"],
["V2 圖面", "V2 Drawings", "V2 図面", "V2 도면"],
["討論", "Discussion", "検討事項", "논의"],
["逐張選圖", "Browse sheets", "図面を選ぶ", "도면 선택"],
["原檔與壓縮包", "Original files and archives", "原本と圧縮ファイル", "원본 및 압축 파일"],
["CAD 圖面", "CAD drawings", "CAD 図面", "CAD 도면"],
["PDF 圖冊", "PDF drawing set", "PDF 図面集", "PDF 도면집"],
["單張 PDF", "Individual PDFs", "個別 PDF", "개별 PDF"],
["按圖號、棟別或名稱找圖。點選檔名即可開啟或下載原檔。", "Search by drawing number, building or name. Select a filename to open or download the original.", "図番、棟名、図面名で検索できます。ファイル名を押すと原本を開くかダウンロードできます。", "도면 번호, 건물 또는 이름으로 검색하세요. 파일명을 누르면 원본을 열거나 다운로드할 수 있습니다."],
["搜尋圖面", "Search drawings", "図面を検索", "도면 검색"],
["搜尋，例如 A 棟、餐廳、A4-01", "Building A, restaurant, A4-01", "例：A棟、レストラン、A4-01", "예：A동, 식당, A4-01"],
["全部", "All", "すべて", "전체"],
["基地與面積", "Site and area", "敷地・面積", "대지 및 면적"],
["平面", "Plans", "平面図", "평면도"],
["立面", "Elevations", "立面図", "입면도"],
["沒有符合的圖面，請更換關鍵字或選擇全部分類。", "No matches. Try another keyword or select All.", "該当する図面がありません。検索語を変えるか「すべて」を選んでください。", "일치하는 도면이 없습니다. 검색어를 바꾸거나 전체를 선택하세요."],
["01-05　建築線、面積表與全區平面圖", "01-05 Building lines, area schedule and site plans", "01-05 建築線・面積表・全体配置図", "01-05 건축선, 면적표 및 전체 배치도"],
["06-14　各棟平面圖", "06-14 Floor plans by building", "06-14 各棟の平面図", "06-14 동별 평면도"],
["15-24　各棟立面圖", "15-24 Elevations by building", "15-24 各棟の立面図", "15-24 동별 입면도"],
["25-34　各棟剖面圖", "25-34 Sections by building", "25-34 各棟の断面図", "25-34 동별 단면도"],
["回首頁", "Home", "ホームへ", "홈으로"],
["返回搜尋", "Back to search", "検索に戻る", "검색으로 돌아가기"],
["張", "sheets", "枚", "장"],
["示範專案", "Pilot project", "実証事業", "시범 사업"],
["結構與工法", "Construction", "構造・工法", "구조와 공법"],
["栽培技術", "Cultivation", "栽培技術", "재배 기술"],
["智控與能源", "Controls & energy", "制御・エネルギー", "제어와 에너지"],
["驗證與進度", "Testing & progress", "検証・進捗", "검증과 진행"],
["字級", "Text size", "文字サイズ", "글자 크기"],
["內文字級", "Body text size", "本文の文字サイズ", "본문 글자 크기"],
["小", "S", "小", "소"],
["中", "M", "中", "중"],
["大", "L", "大", "대"],
["目錄", "Menu", "メニュー", "메뉴"],
["企業介紹", "Company", "企業紹介", "회사 소개"],
["進入「企業介紹」", "About the company", "企業紹介を見る", "회사 소개 보기"],
["公司簡介與沿革", "Company profile and history", "会社概要・沿革", "회사 개요 및 연혁"],
["合作與聯絡", "Partnerships and contact", "提携・お問い合わせ", "협력 및 문의"],
["溫室", "Greenhouse", "温室", "온실"],
["研發項目", "Research and development", "研究開発", "연구 개발"],
["規劃中", "In planning", "計画中", "계획 중"],
["進入「鯤海生態遊訓園區」", "View the Kunhai archive", "鯤海旧版を見る", "쿤하이 이전 버전 보기"],
["喜粵樓宴會餐廳", "喜粵樓 Banquet Restaurant", "喜粵樓 宴会レストラン", "喜粵樓 연회 레스토랑"],
["宴會餐廳", "Banquet restaurant", "宴会レストラン", "연회 레스토랑"],
["進入「喜粵樓宴會餐廳」", "Visit 喜粵樓 Banquet Restaurant", "喜粵樓 宴会レストランを見る", "喜粵樓 연회 레스토랑 보기"],
["產學合作提案", "Industry–academic partnership proposal", "産学連携の提案", "산학 협력 제안"],
["洽談中", "In discussion", "協議中", "협의 중"],
["進入「產學合作提案」", "View the partnership proposal", "産学連携の提案を見る", "산학 협력 제안 보기"],
["檔案下載區｜鯤海遊憩生態教育園區", "File downloads｜鯤海遊憩生態教育園區 · Kunhai Ecological Learning Park", "ファイルダウンロード｜鯤海遊憩生態教育園區（鯤海自然体験学習公園）", "파일 다운로드｜鯤海遊憩生態教育園區 · 쿤하이 생태 체험 교육 공원"],
["鯤海遊憩生態教育園區　／　1151230", "鯤海遊憩生態教育園區 · Kunhai Ecological Learning Park　／　1151230", "鯤海遊憩生態教育園區（鯤海自然体験学習公園）　／　1151230", "鯤海遊憩生態教育園區 · 쿤하이 생태 체험 교육 공원　／　1151230"],
["01_建築線指示_現況圖與地籍套繪圖.pdf", "Building line designation, existing conditions and cadastral overlay", "建築線の指定・現況図と地籍重ね図", "건축선 지정, 현황도 및 지적 중첩도"],
["02_A1-02_面積計算表.pdf", "Area calculation schedule", "面積計算表", "면적 산출표"],
["03_A1-02_全區平面圖_左下.pdf", "Site plan, lower left", "全体配置図・左下", "전체 배치도 왼쪽 아래"],
["04_A1-02_全區平面圖_右側.pdf", "Site plan, right", "全体配置図・右側", "전체 배치도 오른쪽"],
["05_A1-02_全區平面圖_左上.pdf", "Site plan, upper left", "全体配置図・左上", "전체 배치도 왼쪽 위"],
["06_A2-01_A棟親子餐廳壹層平面圖.pdf", "Building A · Family restaurant, ground floor plan", "A棟 ファミリーレストラン一階平面図", "A동 가족 식당 일층 평면도"],
["07_A2-02_A棟親子餐廳貳層平面圖.pdf", "Building A · Family restaurant, second floor plan", "A棟 ファミリーレストラン二階平面図", "A동 가족 식당 이층 평면도"],
["08_A2-03_B棟極限冒險場平面圖.pdf", "Building B · Adventure arena plan", "B棟 冒険広場平面図", "B동 모험 체험 광장 평면도"],
["09_A2-04_C棟探索教育場平面圖.pdf", "Building C · Challenge course plan", "C棟 体験学習場平面図", "C동 모험 체험장 평면도"],
["10_A2-05_F棟紀念品販賣部壹層平面圖及G棟牌坊平面圖.pdf", "Building F · Gift shop ground floor plan and Building G · Gateway plan", "F棟 土産物店一階平面図・G棟 ゲート平面図", "F동 기념품점 일층 및 G동 정문 평면도"],
["11_A2-05_D棟生態教育屋壹層平面圖.pdf", "Building D · Ecology classroom, ground floor plan", "D棟 生態学習館一階平面図", "D동 생태 학습관 일층 평면도"],
["12_A2-05_E棟園區管理室壹層平面圖.pdf", "Building E · Park office, ground floor plan", "E棟 管理事務所一階平面図", "E동 관리실 일층 평면도"],
["13_A2-06_J棟團康活動區廁所各層平面圖.pdf", "Building J · Group activity area restrooms, all floor plans", "J棟 団体活動広場トイレ各階平面図", "J동 단체 활동장 화장실 층별 평면도"],
["14_A2-06_H棟廁所一及I棟廁所二壹層平面圖.pdf", "Buildings H and I · Restrooms I and II, ground floor plans", "H棟 トイレ一・I棟 トイレ二の一階平面図", "H동 제1화장실 및 I동 제2화장실 일층 평면도"],
["15_A3-01_A棟親子餐廳各向立面圖.pdf", "Building A · Family restaurant, all elevations", "A棟 ファミリーレストラン各面立面図", "A동 가족 식당 각 방향 입면도"],
["16_A3-02_B棟極限冒險場東西向立面圖.pdf", "Building B · Adventure arena, east and west elevations", "B棟 冒険広場東西立面図", "B동 모험 체험 광장 동서 입면도"],
["17_A3-02_B棟極限冒險場南北向立面圖.pdf", "Building B · Adventure arena, north and south elevations", "B棟 冒険広場南北立面図", "B동 모험 체험 광장 남북 입면도"],
["18_A3-03_C棟探索教育場各向立面圖.pdf", "Building C · Challenge course, all elevations", "C棟 体験学習場各面立面図", "C동 모험 체험장 각 방향 입면도"],
["19_A3-04_D棟生態教育屋各向立面圖.pdf", "Building D · Ecology classroom, all elevations", "D棟 生態学習館各面立面図", "D동 생태 학습관 각 방향 입면도"],
["20_A3-04_G棟牌坊各向立面圖.pdf", "Building G · Gateway, all elevations", "G棟 ゲート各面立面図", "G동 정문 각 방향 입면도"],
["21_A2-05_F棟紀念品販賣部各向立面圖.pdf", "Building F · Gift shop, all elevations", "F棟 土産物店各面立面図", "F동 기념품점 각 방향 입면도"],
["22_A3-05_E棟園區管理室各向立面圖.pdf", "Building E · Park office, all elevations", "E棟 管理事務所各面立面図", "E동 관리실 각 방향 입면도"],
["23_A3-06_J棟團康活動區廁所各向立面圖.pdf", "Building J · Group activity area restrooms, all elevations", "J棟 団体活動広場トイレ各面立面図", "J동 단체 활동장 화장실 각 방향 입면도"],
["24_A3-06_H棟廁所一及I棟廁所二各向立面圖.pdf", "Buildings H and I · Restrooms I and II, all elevations", "H棟 トイレ一・I棟 トイレ二の各面立面図", "H동 제1화장실 및 I동 제2화장실 각 방향 입면도"],
["25_A4-01_A棟親子餐廳剖面圖.pdf", "Building A · Family restaurant section", "A棟 ファミリーレストラン断面図", "A동 가족 식당 단면도"],
["26_A4-02_B棟極限冒險場剖面圖.pdf", "Building B · Adventure arena section", "B棟 冒険広場断面図", "B동 모험 체험 광장 단면도"],
["27_A4-03_C棟探索教育場剖面圖.pdf", "Building C · Challenge course section", "C棟 体験学習場断面図", "C동 모험 체험장 단면도"],
["28_A4-03_E棟園區管理室剖面圖_左.pdf", "Building E · Park office section, left", "E棟 管理事務所断面図・左", "E동 관리실 단면도 왼쪽"],
["29_A4-03_E棟園區管理室剖面圖_右.pdf", "Building E · Park office section, right", "E棟 管理事務所断面図・右", "E동 관리실 단면도 오른쪽"],
["30_A4-03_F棟紀念品販賣部剖面圖.pdf", "Building F · Gift shop section", "F棟 土産物店断面図", "F동 기념품점 단면도"],
["31_A4-03_D棟生態教育屋剖面圖.pdf", "Building D · Ecology classroom section", "D棟 生態学習館断面図", "D동 생태 학습관 단면도"],
["32_A4-04_H棟廁所一剖面圖.pdf", "Building H · Restroom I section", "H棟 トイレ一断面図", "H동 제1화장실 단면도"],
["33_A4-04_I棟廁所二剖面圖.pdf", "Building I · Restroom II section", "I棟 トイレ二断面図", "I동 제2화장실 단면도"],
["34_A4-04_J棟團康活動區廁所剖面圖.pdf", "Building J · Group activity area restrooms section", "J棟 団体活動広場トイレ断面図", "J동 단체 활동장 화장실 단면도"]
];
const langs=['zh-Hant','en','ja','ko'];
rows.push(...[["圖面比對", "Compare drawings", "図面を比較", "도면 비교"], ["鯨魚餐廳圖面比對", "Whale restaurant drawing comparison", "クジラレストランの図面比較", "고래 레스토랑 도면 비교"], ["待建築師確認", "Awaiting architect review", "建築家の確認待ち", "건축가 확인 대기"], ["返回討論", "Back to discussion", "議論に戻る", "논의로 돌아가기"], ["紅框編號對應下方說明。兩張截圖顯示比例不同，請勿直接量測。", "Match the red numbers to the notes below. The crops are shown at different scales. Do not measure from them.", "赤枠の番号は下の解説に対応します。切り抜きの表示倍率が異なるため、画面上で採寸しないでください。", "빨간 상자의 번호는 아래 설명과 연결됩니다. 두 발췌 도면의 표시 배율이 다르므로 화면에서 치수를 재지 마세요."], ["全區平面圖・右側", "Site plan · right side", "全体配置図・右側", "전체 배치도・오른쪽"], ["A 棟親子餐廳壹層平面圖", "Building A · Family restaurant, ground floor", "A棟ファミリーレストラン・1階平面図", "A동 가족 레스토랑 1층 평면도"], ["放大檢視", "Enlarge", "拡大表示", "확대 보기"], ["原圖 PDF", "Source PDF", "原図 PDF", "원본 PDF"], ["顯示紅框", "Show annotations", "赤枠を表示", "빨간 상자 표시"], ["關閉", "Close", "閉じる", "닫기"], ["廚房斜牆", "Kitchen wall", "厨房の斜壁", "주방 사선 벽"], ["第 04 張廚房左牆向右下方傾斜，再轉為水平。第 06 張同側牆線垂直向下。", "On sheet 04 the left kitchen wall slopes down to the right before turning horizontal. On 06 it runs straight down.", "04 の厨房左壁は右下に傾いてから水平に折れます。06 では真下に延びています。", "04의 주방 왼쪽 벽은 오른쪽 아래로 기울다가 수평으로 꺾입니다. 06에서는 수직으로 내려갑니다."], ["弧形服務區", "Curved service area", "曲線状のサービス区画", "곡선형 서비스 구역"], ["沿新娘休息室外緣看弧線。第 04 張的隔牆偏右，第 06 張中央另有小隔間。", "Follow the curve outside the bridal rooms. Sheet 04 shows a partition to the right of centre. Sheet 06 shows a small central enclosure.", "新婦控室の外周の弧に注目してください。04 は中央より右に間仕切りがあり、06 は中央に小区画があります。", "신부 대기실 바깥 곡선을 따라 보세요. 04에는 중심 오른쪽에 칸막이가 있고 06에는 중앙에 작은 구획이 있습니다."], ["尾鰭前方", "In front of the tail fin", "尾びれの手前", "꼬리지느러미 앞부분"], ["第 04 張在尾鰭前畫出圓形外框，第 06 張標有斜向平行線。請確認連接方式及尾鰭定位。", "Sheet 04 shows a circular outline before the fin. Sheet 06 shows parallel diagonal lines. Please confirm the connection and fin position.", "04 では尾びれの手前に円形の外枠があり、06 には斜めの平行線があります。接続方法と尾びれの位置は要確認です。", "04에는 꼬리지느러미 앞에 원형 윤곽이 있고 06에는 비스듬한 평행선이 있습니다. 연결 방식과 꼬리지느러미 위치를 확인해야 합니다."], ["請建築師確認採用版次與定位尺寸。僅供討論，非施工圖。", "The architect should confirm the revision and setting-out dimensions. For discussion only, not for construction.", "採用する版と位置寸法は建築家にご確認ください。検討用であり、施工図ではありません。", "적용할 버전과 위치 치수는 건축가의 확인이 필요합니다. 논의용이며 시공 도면이 아닙니다."]]);
rows.push(...[["網站目錄","Site directory","サイト目次","사이트 목차"],["返回首頁","Home","ホーム","홈"],["全球曲面結構案例庫","Global curved structures","世界の曲面構造事例集","세계 곡면 구조 사례집"],["27 案例 · 67 雙語詞條","27 cases · 67 bilingual terms","27 事例 · 67 の対訳用語","사례 27건 · 이중 언어 용어 67개"],["從莊子的鯤，到建築的誕生","From Zhuangzi’s Kun to architecture","荘子の鯤から建築の誕生へ","장자의 곤에서 건축의 탄생까지"],["進入 V2 互動圖面","Explore V2 drawings","V2 図面を操作する","V2 도면 살펴보기"],["從鯤到 A 棟鯨魚餐廳","From Kun to the whale restaurant in Building A","鯤からA棟のクジラレストランへ","곤에서 A동 고래 레스토랑까지"],["A2-01　/　壹層餐廳","A2-01 / Restaurant · 1F","A2-01 / 1階レストラン","A2-01 / 1층 레스토랑"],["服務區","Service","サービス区画","서비스 구역"],["分離尾鰭","Detached fin","独立した尾びれ","분리된 꼬리지느러미"],["鯤自巨浪中躍起，化為展翅的鵬","Kun rises from the waves and becomes Peng, a bird spreading its wings.","荒波から躍り出た鯤が翼を広げる鵬に変わる。","파도에서 뛰어오른 곤이 날개를 펼친 붕새로 변한다."],["插畫顯示比例，向左揭開七月平面","Illustration percentage. Move left to reveal the July plan.","挿絵の表示割合。左に動かすと7月の平面図が現れます。","삽화 표시 비율. 왼쪽으로 움직이면 7월 평면도가 나타납니다."],["服務區議題","Service area discussion","サービス区画の論点","서비스 구역 논의"],["尾鰭議題","Tail fin discussion","尾びれの論点","꼬리지느러미 논의"],["01　鯤與鵬","01 Origin","01 鯤と鵬","01 곤과 붕"],["02　對照","02 Compare","02 比較","02 비교"],["03　餐廳平面","03 Plan","03 平面図","03 평면도"],["拖曳或選擇視圖","Drag or choose a view","ドラッグまたは表示を選択","드래그하거나 보기 선택"],["01　/　鯤與鵬","01 / Kun and Peng","01 / 鯤と鵬","01 / 곤과 붕"],["02　/　意象與平面","02 / Story and plan","02 / 物語と平面図","02 / 이야기와 평면도"],["03　/　人工取點示意","03 / Hand-traced diagram","03 / 手動トレース概略図","03 / 수동으로 따낸 개략도"],["鯤化為鵬，從海面飛向天空。選「對照」，看看 A 棟親子餐廳如何以鯨魚為形。","Kun becomes Peng and takes flight. Choose Compare to see the whale shape of Building A’s family restaurant.","鯤は鵬となり、海から空へ。「比較」でA棟のファミリーレストランのクジラの形をご覧ください。","곤이 붕새로 변해 바다에서 날아오릅니다. 비교를 눌러 A동 가족 레스토랑의 고래 형상을 살펴보세요."],["向左拖曳，揭開 A 棟鯨魚餐廳的七月平面。紅色輪廓標出分離的尾鰭。圖形為人工取點示意，尚未定案。","Drag left to reveal the July plan of Building A. The detached tail fin is outlined in red. This hand-traced diagram is provisional.","左にドラッグするとA棟の7月の平面図が現れます。赤い輪郭は独立した尾びれです。手動で点を拾った未確定の概略図です。","왼쪽으로 드래그하면 A동 7월 평면도가 나타납니다. 분리된 꼬리지느러미는 빨간색으로 표시됩니다. 수동으로 점을 찍은 미확정 개략도입니다."],["點 ＋ 看議題。七月 A2-01 軸線 84.60 × 31.20 m。二月全區與立剖待建築師確認，未套合。","Select + to discuss. July A2-01 grid: 84.60 × 31.20 m. February site and elevation/section drawings are shown separately pending architect review.","＋で論点を表示。7月のA2-01の通り芯は84.60 × 31.20 m。2月の配置・立面・断面図は建築家の確認待ちで重ねていません。","＋로 논의를 확인하세요. 7월 A2-01 축선은 84.60 × 31.20 m입니다. 2월 배치도와 입면도·단면도는 건축가 확인 전이라 겹치지 않았습니다."],["檢視 A 棟","View Building A","A棟を見る","A동 보기"],["協作資源","Project resources","プロジェクト資料","프로젝트 자료"],["● 待建築師確認","● Architect review pending","● 建築家の確認待ち","● 건축가 확인 대기"],["A 棟廚房與尾鰭，以哪張圖為準？","Which plan governs the kitchen and tail fin?","厨房と尾びれはどの図面が基準ですか？","주방과 꼬리지느러미의 기준 도면은 무엇인가요?"],["關閉 ×","Close ×","閉じる ×","닫기 ×"],["廚房與尾鰭的輪廓","Kitchen and tail fin outlines","厨房と尾びれの輪郭","주방과 꼬리지느러미 윤곽"],["七月 A2-01 的 DWG 與 PDF 軸線抽查相符（84.60 × 31.20 m）。此圖為人工取點示意。二月全區、立面與剖面屬不同版本，輪廓與高度待建築師確認。","Spot checks of July A2-01 found matching grid dimensions in the DWG and PDF (84.60 × 31.20 m). This diagram was traced by hand. The February site plan, elevations and sections are a different revision. The architect must confirm outlines and heights.","7月のA2-01はDWGとPDFの通り芯寸法が抜き取り確認で一致（84.60 × 31.20 m）。この図は手動トレースの概略です。2月の配置・立面・断面図は別版で、輪郭と高さは建築家の確認待ちです。","7월 A2-01 DWG와 PDF의 축선 치수는 표본 확인 결과 일치했습니다(84.60 × 31.20 m). 이 그림은 수동으로 따낸 개략도입니다. 2월 배치도·입면도·단면도는 다른 버전으로 윤곽과 높이는 건축가의 확인이 필요합니다."],["查看議題與剖面對照","Review the issue and sections","論点と断面図を見る","논의 및 단면 비교"],["圖面比對與討論","Drawing evidence and discussion","図面比較と議論","도면 비교 및 논의"]],...(window.atlasTerms||[]));
rows.push(['向下探索','Explore','下へ進む','둘러보기'],['鯨魚穿過灑入海中的陽光','A whale glides through sunbeams underwater','海中に差し込む光の中を泳ぐクジラ','바다에 비치는 햇살 사이로 헤엄치는 고래'])
const theme=document.createElement('link')
if(!document.querySelector('link[href="/ocean-theme.css"]')){
 theme.rel='stylesheet';theme.href='/ocean-theme.css';document.head.append(theme)
}
rows.push(...[["屋頂與採光", "Roof and daylight", "屋根と採光", "지붕과 채광"], ["重點討論", "Priority discussion", "重点協議", "우선 논의"], ["置頂 · 業主偏好", "Pinned · Client preference", "固定 · 施主の希望", "고정 · 발주자 선호안"], ["拱形骨架、光電屋頂與通透立面", "Arched frames, solar roof and glazed façades", "アーチ架構・太陽光発電屋根・ガラス外壁", "아치 골조와 태양광 지붕, 유리 외벽"], ["業主提供的空間參考圖，屋架與光電配置尚待確認。", "Client reference. Roof structure and PV layout are under review.", "施主提供の参考イメージ。架構とパネル配置は検討中です。", "발주자 제공 참고 이미지입니다. 골조와 태양광 배치는 검토 중입니다."], ["放大參考圖", "Enlarge reference", "参考画像を拡大", "참고 이미지 확대"], ["白色拱架、屋面光電板與兩側落地玻璃", "White arches, roof solar panels and full-height glass on both sides", "白いアーチ、屋根の太陽光パネルと両側のガラス壁", "흰색 아치, 지붕 태양광 패널과 양쪽 전면 유리"], ["拱架落點能否避開用餐動線、出入口與廚房？", "Can the supports clear dining aisles, entrances and the kitchen?", "支柱は客席動線、出入口、厨房を避けられますか。", "지지대가 식사 동선과 출입구, 주방을 피할 수 있을까요?"], ["哪些區域要保留自然採光？請比較屋脊與兩側採光帶的遮陽、眩光和維修方式。", "Where is daylight needed? Compare ridge and side roof lights for shade, glare and maintenance access.", "自然光をどこに入れますか。棟と両側の採光帯で日射遮蔽、まぶしさ、保守動線を比較します。", "자연광이 필요한 곳은 어디인가요? 용마루와 양쪽 채광대의 차양, 눈부심과 유지보수 동선을 비교합니다."], ["請建築師提供同版立剖面，再確認淨高、支承、排水與玻璃安全。", "Use matching elevations and sections to review clearance, supports, drainage and glazing safety.", "同一版の立面・断面図で有効高さ、支持部、排水とガラスの安全性を確認します。", "같은 버전의 입면과 단면으로 유효 높이, 지지부, 배수와 유리 안전성을 검토합니다."], ["查看餐廳圖台", "Open plan viewer", "平面図を開く", "평면도 열기"], ["餐廳圖台", "Restaurant plan", "レストラン平面図", "식당 평면도"], ["02 件討論", "2 topics", "2 件の議題", "논의 2건"], ["平面軸距", "Grid extents", "通り芯間寸法", "축선 간격"], ["主體與尾鰭包絡", "Overall extents incl. fin", "尾びれを含む外形", "꼬리지느러미 포함 외곽"], ["尾鰭水平間隔", "Fin gap along X", "尾びれとの水平間隔", "꼬리지느러미 수평 간격"], ["圖面索引", "Plan index", "図面索引", "도면 색인"], ["全部範圍", "Fit plan", "全体表示", "전체 보기"], ["主餐廳", "Dining hall", "客席", "식당 홀"], ["廚房", "Kitchen", "厨房", "주방"], ["弧形服務區", "Curved service area", "曲面サービスエリア", "곡선 서비스 구역"], ["分離尾鰭", "Detached fin", "独立した尾びれ", "분리된 꼬리지느러미"], ["軸線", "Grid", "通り芯", "축선"], ["尺寸", "Dimensions", "寸法", "치수"], ["外廓", "Outline", "外形", "외곽"], ["定位點", "Markers", "基準点", "기준점"], ["模擬範圍", "Study area", "検討範囲", "검토 영역"], ["旋轉檢視", "Orbit view", "回転表示", "회전 보기"], ["七月平面", "July plan", "7月平面図", "7월 평면도"], ["線位依 A2-01 擷取。圖中軸號與 P1–P5 為校核索引，部分圖塊未展開。", "Lines extracted from A2-01. Grid labels and P1–P5 are review IDs. Some blocks are omitted.", "A2-01 から線を抽出。軸番号と P1–P5 は照合用で、一部ブロックは省略しています。", "A2-01에서 추출한 선입니다. 축 번호와 P1–P5는 대조용이며 일부 블록은 생략했습니다."], ["拖曳移動，選區放大。尺寸以公尺表示。", "Drag to pan or select a zone to zoom. Dimensions in metres.", "ドラッグで移動、部位を選んで拡大。単位はメートルです。", "드래그로 이동하거나 영역을 선택해 확대하세요. 치수 단위는 미터입니다."], ["試排範圍 48.00 × 18.30 m，僅供討論。", "Study area 48.00 × 18.30 m, for discussion only.", "検討範囲 48.00 × 18.30 m。協議用です。", "검토 범위 48.00 × 18.30 m, 논의용입니다."], ["軸距與外廓分列。展示厚度不代表樓高，尚未核定屋頂。", "Grid and outline dimensions are separate. Display thickness is illustrative. Roof pending approval.", "通り芯と外形寸法を区別しています。表示厚は階高を表しません。屋根は未確定です。", "축선과 외곽 치수를 구분했습니다. 표시 두께는 층고와 무관하며 지붕은 미확정입니다."], ["原圖及討論", "Drawings and discussion", "原図と協議", "원본 및 논의"], ["七月原圖", "July drawing", "7月原図", "7월 원본"], ["向左拖曳，對照七月餐廳平面。橘色為分離尾鰭。", "Drag left to reveal the July plan. Orange marks the detached fin.", "左に動かすと7月平面図が現れます。オレンジは独立した尾びれです。", "왼쪽으로 밀어 7월 평면도를 확인하세요. 주황색은 분리된 꼬리지느러미입니다."], ["03　/　七月平面", "03　/　July plan", "03　/　7月平面図", "03　/　7월 평면도"], ["七月軸距 84.60 × 31.20 m，橘色為分離尾鰭。", "July grid 84.60 × 31.20 m. The detached fin is orange.", "7月の通り芯寸法は 84.60 × 31.20 m。オレンジは尾びれです。", "7월 축간 거리 84.60 × 31.20 m. 분리된 꼬리지느러미는 주황색입니다."], ["屋頂與高度待同版立剖面確認。", "Roof and heights require matching elevations and sections.", "屋根と高さは同一版の立面・断面で確認します。", "지붕과 높이는 같은 버전의 입면과 단면으로 확인해야 합니다."], ["圖面比對與待確認事項", "Drawing comparison and open questions", "図面比較と確認事項", "도면 비교와 확인 사항"], ["列印圖面", "Print plan", "図面を印刷", "도면 인쇄"], ["停車與交通動線", "Parking & circulation", "駐車場・交通動線", "주차 및 교통 동선"], ["露營區", "Camping area", "キャンプエリア", "캠핑 구역"], ["遊樂設施", "Play facilities", "遊戯施設", "놀이 시설"], ["收合", "Close", "閉じる", "접기"], ["切換討論區", "Switch section", "項目の切替", "섹션 변경"], ["原始 PDF", "Source PDF", "原図 PDF", "원본 PDF"], ["兩點量測", "Measure", "2点計測", "두 점 측정"], ["放大圖台", "Expand", "拡大表示", "크게 보기"], ["縮回圖台", "Exit full view", "元に戻す", "축소"], ["工程討論", "Design questions", "設計協議", "설계 논의"], ["圖源與校核", "Sources and checks", "出典と照合", "출처와 대조"], ["PDF 04 與 PDF 06 的廚房及尾鰭輪廓不一致，請建築師確認。", "The kitchen and fin differ between sheets 04 and 06. Architect confirmation needed.", "04と06で厨房と尾びれの形が異なります。設計者に確認してください。", "04와 06의 주방 및 꼬리 윤곽이 다릅니다. 건축가 확인이 필요합니다."], ["北側道路", "North road", "北側道路", "북쪽 도로"], ["池岸與牌坊", "Pond and gateway", "池岸と門", "연못과 출입문"], ["南側基地", "South site", "南側敷地", "남측 부지"], ["基地界線與出入口如何銜接北側道路？請確認西側計畫道路開闢時程。", "How do the boundary and access points meet the north road? Confirm timing for the planned western road.", "境界と出入口は北側道路にどう接続しますか。西側計画道路の整備時期を確認してください。", "대지 경계와 출입구는 북측 도로와 어떻게 연결되나요? 서측 계획 도로의 개설 시기를 확인하세요."], ["請確認池岸退縮、地坪高差及無障礙路徑，並提供同版建築定位。", "Confirm pond setbacks, level changes and accessible paths. Supply building coordinates for this revision.", "池岸の後退距離、段差とバリアフリー経路を確認し、同版の建物位置を示してください。", "연못 이격 거리, 단차와 무장애 경로를 확인하고 동일 버전 건물 위치를 제공하세요."], ["西側停車", "West parking", "西側駐車場", "서측 주차"], ["東側停車", "East parking", "東側駐車場", "동측 주차"], ["入口與牌坊", "Entry and gateway", "入口と門", "입구와 문"], ["請確認車行、人行、落客與無障礙路徑。尖峰時段的交會點在哪裡？", "Confirm vehicle, pedestrian, drop-off and accessible routes. Where do they cross at peak times?", "車両、歩行者、乗降、バリアフリー経路を確認。混雑時の交錯点はどこですか。", "차량, 보행자, 하차 및 무장애 동선을 확인하세요. 혼잡 시간에 어디서 교차하나요?"], ["請核對消防救援與物流通道、轉彎範圍及車位尺寸。車位數與法規符合性待核。", "Check emergency and delivery access, turning paths and stall dimensions. Capacity and compliance are unverified.", "消防・搬入動線、旋回範囲と駐車寸法を確認。台数と法令適合は未確認です。", "소방·물류 통로, 회전 범위와 주차면 치수를 확인하세요. 대수와 법규 적합성은 미확인입니다."], ["尾鰭是造型標誌，還是要提供遮陽、親子活動或通行空間？用途與連接方式待確認。", "Is the fin a visual landmark, shade, family activity space or a walkway? Use and connections remain open.", "尾びれはシンボル、日よけ、親子の活動空間、通路のどれですか。用途と接続方法は未定です。", "꼬리 부분은 상징, 차양, 가족 활동 공간 또는 통로인가요? 용도와 연결 방식은 미정입니다."], ["請比較獨立支承與連接主體兩案。跨度、側向穩定及抗風耐候由建築師與結構技師檢核。", "Compare independent supports with a connection to the main structure. Have the architect and engineer check spans, lateral stability and weather exposure.", "独立支持と本体接続を比較し、スパン、水平安定性、耐風・耐候性を設計者と構造技術者が確認します。", "독립 지지와 본체 연결을 비교하고 건축가와 구조 기술자가 경간, 횡안정성, 내풍·내후성을 검토합니다."], ["排水、防水、伸縮縫、施工吊裝與維修動線如何安排？請確認兒童防墜及夾傷風險。", "How will drainage, waterproofing, movement joints, lifts and maintenance access work? Review fall and pinch hazards for children.", "排水、防水、伸縮目地、揚重、保守動線の計画と、子供の転落や挟まれの危険を確認します。", "배수, 방수, 신축 이음, 양중과 유지보수 동선은 어떻게 계획하나요? 어린이 추락과 끼임 위험을 확인하세요."], ["J 團康活動區", "J Group activities", "J 団体活動", "J 단체 활동"], ["D 生態教育屋", "D Ecology houses", "D 生態教育棟", "D 생태 교육관"], ["七月圖標示 J 團康活動區，舊版回覆不設露營場。請先確認是否變更用途，營位與數量均未定。", "July shows J as group activities. The earlier response excluded camping. Confirm any change of use before planning pitches or quantities.", "7月図のJは団体活動用で、以前の回答ではキャンプ場なし。用途変更の有無を先に確認。区画や数は未定です。", "7월 도면의 J는 단체 활동 구역이며 이전 답변에는 캠핑장이 없습니다. 용도 변경 여부를 먼저 확인하세요. 캠핑 위치와 수량은 미정입니다."], ["若改設露營區，車行與人行如何分流？請核對排水、供電、衛生、無障礙及消防條件。", "If camping is proposed, how will paths and vehicles be separated? Check drainage, power, sanitation, accessibility and fire access.", "キャンプ場に変更する場合、歩車分離、排水、電源、衛生、バリアフリーと消防条件を確認します。", "캠핑장으로 변경 시 보행자와 차량 분리, 배수, 전력, 위생, 무장애 및 소방 조건을 확인하세요."], ["B 極限冒險場", "B Adventure zone", "B 冒険広場", "B 모험 구역"], ["C 探索教育場", "C Discovery learning", "C 探索学習広場", "C 탐구 교육장"], ["請依 B、C 區確認遊具種類、數量、適用年齡與陪同動線。", "Confirm play equipment, quantities, ages and caregiver paths for B and C.", "B・Cの遊具の種類、数、対象年齢と付き添い動線を確認します。", "B와 C의 놀이 기구 종류, 수량, 이용 연령과 보호자 동선을 확인하세요."], ["請核對安全淨距、落地緩衝、池岸防護、救援路徑與維護方式。", "Review clearances, fall surfaces, pond protection, rescue routes and maintenance.", "安全距離、衝撃吸収、池岸保護、救助経路、維持管理を確認します。", "안전거리, 바닥 완충, 연못 보호, 구조 동선과 유지보수를 검토하세요."], ["DWG ↔ PDF 06　·　65 點最大偏差 0.061 mm，尾鰭 294 點單向抽查最大 1.041 mm。", "DWG ↔ PDF 06 · 65 checks, max 0.061 mm. Fin, 294 one-way samples, max 1.041 mm.", "DWG ↔ PDF 06 · 65点の最大差 0.061 mm。尾びれ294点の片方向最大差 1.041 mm。", "DWG ↔ PDF 06 · 65점 최대 편차 0.061 mm. 꼬리 294점 단방향 최대 1.041 mm."], ["PDF 03 原向量圖，北向依圖示。紙面距離換算公尺，未套疊 KML。", "PDF 03 vectors. North as drawn. Paper distances in metres. No KML registration.", "PDF 03のベクトル原図。北は図示どおり。図上距離をメートルに換算。KML未整合。", "PDF 03 벡터 원본. 북쪽은 도면 기준이며 도상 거리는 미터 환산값입니다. KML 미정합."], ["03、04 舊預覽四點配準 RMS 0.309 m，並非實測精度。現僅顯示 03，未核現地座標。", "Prior 03/04 preview registration, four points, RMS 0.309 m. Only 03 shown. Survey coordinates unverified.", "旧03・04の4点合わせは RMS 0.309 m。表示は03のみ。現地座標は未確認。", "이전 03·04 미리보기의 4점 정합 RMS 0.309 m. 03만 표시합니다. 현장 좌표 미확인."], ["尚待同版三維資料。", "Matching 3D data pending.", "同版の3D資料待ちです。", "동일 버전 3D 자료 대기 중입니다."], ["全區平面圖・左下", "Site plan, lower left", "全体平面図・左下", "전체 평면도 왼쪽 하단"], ["北側停車與道路，出入口方向待確認。", "North parking and roads. Access directions pending.", "北側駐車場と道路。出入口方向は未定。", "북측 주차와 도로. 진출입 방향 미정."], ["J 團康活動區，露營為討論選項。", "J Group activities. Camping is a proposal.", "J 団体活動。キャンプは検討案です。", "J 단체 활동. 캠핑은 논의안입니다."], ["B 極限冒險場與 C 探索教育場。", "B Adventure and C Discovery learning.", "B 冒険広場と C 探索学習広場。", "B 모험 구역 및 C 탐구 교육장."], ["精密平面", "CAD plan", "CAD 平面図", "CAD 평면도"], ["疊圖", "Overlay", "重ね合わせ", "겹쳐 보기"], ["3D 浮雕", "3D relief", "3D レリーフ", "3D 부조"], ["局部", "Detail", "部分図", "상세"], ["全張", "Full sheet", "全図", "전체 도면"], ["北向圖例", "North arrow", "方位記号", "방위표"], ["載入中", "Loading", "読込中", "로딩 중"], ["請開啟原始 PDF 或下載模型。", "Open the original PDF or download the model.", "原図 PDF を開くかモデルをダウンロードしてください。", "원본 PDF를 열거나 모델을 다운로드하세요."], ["選取兩點，讀值僅供討論。", "Select two points. Indicative only.", "2点を選択。参考値です。", "두 점을 선택하세요. 참고값입니다."], ["七月 A2-01 的 DWG 與 PDF 軸線抽查相符（84.60 × 31.20 m）。二月全區、立面與剖面屬不同版本，輪廓與高度待建築師確認。", "July grid checked at 84.60 × 31.20 m. February drawings differ. Outline and height pending.", "7月図の軸間寸法は84.60 × 31.20 m。2月図は別版。外形と高さは未確認。", "7월 축 간격은 84.60 × 31.20 m. 2월은 별도 버전입니다. 외곽과 높이 미확정."], ["業主需求｜二樓觀景瞭望層（概念提案，未核准）", "Client request · Second-floor lookout (concept, unapproved)", "施主希望｜2階展望フロア（構想・未承認）", "발주자 요청｜2층 전망 공간 (개념안, 미승인)"], ["樓層、景觀視線、無障礙與逃生、風雨防護、欄杆及結構待建築師與技師確認。", "The architect and engineers must review levels, sightlines, accessibility, escape, weather protection, guardrails and structure.", "階高、眺望、バリアフリー、避難、風雨対策、手すりと構造は設計者・技術者の確認待ちです。", "층 구성, 조망, 무장애·피난, 비바람 대책, 난간 및 구조는 건축가와 기술자의 확인이 필요합니다."], ["沿海條件下，優先比較常規主結構與獨立防水圍護。混凝土、鋼構或混合系統如何選擇？", "For this coastal site, study a conventional structure with an independent weather envelope. Compare concrete, steel and hybrid systems.", "沿岸条件に適した一般架構と独立防水外皮を優先検討。RC・鉄骨・混構造をどう選びますか。", "해안 환경을 고려해 일반 주구조와 독립 방수 외피를 우선 검토합니다. 콘크리트, 철골, 혼합 구조 중 무엇이 적합한가요?"], ["比較完整雙曲主架、標準鋼構加分片外皮、局部觀景平台加非步行屋頂。開放範圍與結構可行性待審。", "Compare a double-curved primary frame, standard steel with segmented cladding, and a lookout with a non-walkable roof. Access and feasibility need review.", "双曲面主架構、標準鉄骨と分割外皮、局部展望台と歩行不可の屋根を比較。開放範囲と構造は未定。", "이중 곡면 주골조, 표준 철골과 분할 외피, 부분 전망대와 보행 금지 지붕을 비교합니다. 개방 범위와 구조는 검토가 필요합니다."], ["鯨形可用輕鋼次骨架（LGS／CFS）分片成形。風震、吸拔、固定、防墜、鹽害與防水維護如何檢核？", "Segmented light-gauge steel (LGS/CFS) could shape the whale. Check wind, seismic action, uplift, fixings, falls, salt exposure and waterproofing.", "鯨形の分割外皮に軽量鉄骨（LGS／CFS）を検討。風・地震、吹上げ、固定、落下、塩害、防水保守をどう検証しますか。", "경량 철골(LGS/CFS)로 고래 외피를 분할 구성할 수 있습니다. 풍하중, 지진, 들림, 고정, 추락, 염해와 방수를 검토하세요."], ["地主希望導入光電。可評估非步行區建築整合光電（BIPV）、光電車棚與發電教學展示。", "The landowner wants solar power. Consider BIPV on non-walkable areas, solar carports and an educational generation display.", "地権者は太陽光発電を希望。非歩行部のBIPV、ソーラーカーポート、発電学習展示を検討。", "토지 소유자가 태양광을 희망합니다. 비보행 구역 BIPV, 태양광 주차장 및 발전 교육 전시를 검토하세요."], ["步行屋面、護欄及光電不得依賴未驗證的裝飾架。請依臺灣規範核對載重、法定容量及維修條件。", "Do not support roof access, rails or PV on unverified decorative framing. Check loads, statutory capacity and maintenance under Taiwan rules.", "未検証の装飾架構に歩行面、手すり、太陽光を支持させず、台湾の規定で荷重・法定容量・保守を確認。", "미검증 장식 골조에 보행 지붕, 난간, 태양광을 지지하지 마세요. 대만 규정에 따른 하중, 법정 용량 및 유지보수를 확인하세요."], ["挪威安德內斯的 The Whale 預定 2027 年 6 月開放。其步行屋頂採鋼梁與混凝土雙曲複合結構，僅供案例比較。", "The Whale in Andenes, Norway, is scheduled to open in June 2027. Its walkable, doubly curved composite roof uses steel beams and concrete. Reference only.", "ノルウェー・アンデネスの The Whale は2027年6月開業予定。歩行可能な二方向曲面の鉄骨梁・コンクリート合成屋根は比較事例です。", "노르웨이 안데네스 The Whale은 2027년 6월 개장 예정입니다. 보행 가능한 이중 곡면 철골보·콘크리트 합성 지붕은 비교 사례입니다."], ["結構型冷成型鋼（Structural Cold-Formed Steel Framing）可否與重鋼或 RC 主架搭配？承重樓板、牆架與屋架由技師計算，裝飾型 LGS 另列。", "Could structural cold-formed steel framing work with a steel or RC frame? Engineers must size load-bearing floors, walls and trusses separately from decorative LGS.", "構造用冷間成形鋼と重量鉄骨・RCの併用を検討。床・耐力壁・屋根は技術者が計算し、装飾用LGSと区別します。", "구조용 냉간 성형강과 중량 철골 또는 RC 주골조의 조합을 검토합니다. 내력 바닥·벽·지붕은 기술자가 계산하고 장식용 LGS와 구분합니다."], ["AISI S220 非結構型、S240 結構型，僅供分類參考。臺灣規範、荷重及接點另核。", "AISI S220 covers nonstructural framing and S240 structural framing. Verify Taiwan codes, loads and connections separately.", "AISI S220は非構造用、S240は構造用の参考区分。台湾の基準、荷重、接合部は別途確認。", "AISI S220은 비구조용, S240은 구조용 분류 참고 자료입니다. 대만 규정, 하중, 접합부는 별도 검토합니다."], ["外皮與承重結構", "Envelope and structure", "外皮と構造", "외피와 구조"], ["尾鰭與使用安全", "Fin and user safety", "尾びれと安全", "꼬리와 이용 안전"], ["案例與技術資料", "References", "事例と技術資料", "사례와 기술 자료"]]);
rows.push(["全球鯨魚意象建築","Whale-inspired Architecture","世界のクジラ建築","세계의 고래 건축"],["8 個案例","8 cases","8 事例","사례 8건"]);
const dict=new Map(rows.map(r=>[r[0],r]));
const key='kunhai.lang';
const credit='Powered by 昭志工業股份有限公司';
function start(){
 if(document.getElementById('kh-language'))return;
 const body=document.body;
 const url=new URL(location.href);
 let saved;
 try{saved=localStorage.getItem(key)}catch{}
 let lang=[url.searchParams.get('lang'),saved,'zh-Hant'].find(v=>langs.includes(v));
 const bar=document.createElement('label'),select=document.createElement('select');
 bar.id='kh-language';bar.lang='en';bar.append('Language ',select);
 langs.forEach((v,i)=>{
  const option=new Option(['繁中','English','日本語','한국어'][i],v);
  option.lang=v;select.add(option);
 });
 body.querySelector('nav#site #lang[data-noi18n]')?.remove();
 const slot=document.querySelector('#language-slot');if(slot)slot.replaceWith(bar);else body.prepend(bar);
 const style=document.createElement('style');
 style.textContent=`
 .kh-sheet{display:block;font-weight:400;color:#525652} #kh-language{display:flex;justify-content:flex-end;align-items:center;gap:9px;padding:6px 4%;font:600 14px/1.4 Arial,sans-serif;letter-spacing:normal;position:relative}
 #kh-language select{font:normal 16px/1.4 system-ui;color:#202521;background:white;border:1px solid #929792;border-radius:6px;padding:0 10px;min-height:44px;cursor:pointer}
 #kh-language select:focus-visible{outline:3px solid #2180d7;outline-offset:2px}
 #kh-credit{display:block;box-sizing:border-box;position:static;margin:24px auto 0;padding:12px 0;width:100%;white-space:nowrap;text-align:center;color:#686c70;background:#fafaf8;font:400 13px/1.6 Arial,sans-serif;letter-spacing:normal;text-transform:none}
 html:not(:lang(zh)) body{overflow-wrap:anywhere}
 html:not(:lang(zh)) .view .tools,html:not(:lang(zh)) #rest3d .ctl{flex-wrap:wrap}
 html:not(:lang(zh)) main a small{white-space:normal}
 html:not(:lang(zh)) .view .tools button{height:auto;min-height:44px;padding:4px 8px}
 html:not(:lang(zh)) .grid>*{min-width:0}
 @media(max-width:520px){html:not(:lang(zh)) .view .tools button{font-size:14px;padding:4px}}
 `;
 document.head.append(style);
 body.querySelectorAll('footer .pw,#kh-credit').forEach(el=>{
  if(el.textContent.trim().startsWith('Powered by'))el.remove();
 });
 const foot=document.createElement('div');foot.id='kh-credit';foot.textContent=credit;body.append(foot);
 function fit(){
  foot.style.fontSize='';
  const size=parseFloat(getComputedStyle(foot).fontSize);
  if(foot.clientWidth&&foot.scrollWidth>foot.clientWidth)
   foot.style.fontSize=(size*(foot.clientWidth-3)/foot.scrollWidth)+'px';
 }
 addEventListener('resize',fit);
 if(document.fonts)document.fonts.ready.then(fit);
 const cache=new WeakMap();
 const translate=k=>dict.get(k)?.[langs.indexOf(lang)]??k;
 function update(n,attr=''){
  if(!attr&&n.parentElement?.closest('[translate=no]'))return;
  const value=attr?n.getAttribute(attr):n.data;
  if(!value)return;
  const memo=cache.get(n)||{};
  const prev=memo[attr];
  const src=prev&&prev.out===value?prev.src:value;
  const k=src.trim();
  if(!dict.has(k))return;
  const out=src.replace(k,()=>translate(k));
  memo[attr]={src,out};cache.set(n,memo);
  if(value!==out){
   if(attr)n.setAttribute(attr,out);
   else n.data=out;
  }
 }
 const skip='script,style,noscript,template,code,pre,textarea,[translate=no],#kh-language,#kh-credit';
 function scan(root){
  if(root.nodeType===3){if(!root.parentElement?.closest(skip))update(root);return}
  if(root.nodeType!==1||root.closest(skip))return;
  for(const attr of ['aria-label','alt','title','placeholder'])if(root.hasAttribute(attr))update(root,attr);
  if(root.matches('a[href]:not([download])')&&!root.getAttribute('href').startsWith('#')){
   let u;
   try{u=new URL(root.href,document.baseURI)}catch{return}
   if(u.origin===location.origin&&/^\/(?:legacy\/|review\/|review\/issues\/v2-001\/|downloads\/|preview\/|directory\/|review\/structures\/|review\/play-facilities\/|review\/whale-architecture\/)?(?:index\.html)?$/.test(u.pathname)){
    u.searchParams.set('lang',lang);
    root.setAttribute('href',u.pathname+u.search+u.hash);
   }
  }
  for(const child of root.childNodes)scan(child);
 }
 const observer=new MutationObserver(records=>{
  for(const r of records){
   if(r.type==='attributes')update(r.target,r.attributeName);
   else if(r.type==='characterData')scan(r.target);
   else if(r.target.localName==='svg'){
    if(lang!=='zh-Hant')r.target.querySelectorAll('text').forEach(scan);
   }else r.addedNodes.forEach(scan);
  }
 });
 function render(){
  observer.disconnect();
  select.value=lang;document.documentElement.lang=lang;
  for(const span of body.querySelectorAll('#sheets .group a > span')){
   const filename=span.firstChild.data;
   if(!dict.has(filename))continue;
   span.translate=false;
   span.dataset.search=dict.get(filename).join(' ');
   let hint=span.querySelector('.kh-sheet');
   if(!hint){hint=document.createElement('span');hint.className='kh-sheet';span.append(hint)}
   hint.textContent=lang==='zh-Hant'?'':translate(filename);
  }
  scan(body);
  document.querySelector('#sheets input')?.dispatchEvent(new Event('input'));const title=document.querySelector('title');if(title)scan(title);
  if(body.querySelector('#whale')&&document.title===translate(rows[0][0]))document.title='V2 · '+document.title;
  else if(body.querySelector('#whale')&&document.title.startsWith('V2 · '))document.title='V2 · '+translate(rows[0][0]);
  fit();document.dispatchEvent(new Event("kunhai-language"));
  observer.observe(body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','placeholder','title','alt']});
 }
 function set(v,write){
  if(!langs.includes(v))return;
  lang=v;
  if(write){
   try{localStorage.setItem(key,lang)}catch{}
   const u=new URL(location.href);u.searchParams.set('lang',lang);
   try{history.replaceState(history.state,'',u)}catch{}
  }
  render();
 }
 select.onchange=()=>set(select.value,true);
 window.KunhaiI18n={t:translate,setLanguage:v=>set(v,true),get language(){return lang}};
 set(lang,false);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
