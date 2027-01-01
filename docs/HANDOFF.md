# th-severance-pay 接手紀錄

## 專案定位與地區標記
- **產品名稱**：TH Severance Pay 6-Tier（中文：泰國法定遣散費 6 級試算 / 泰文：คำนวณค่าชดเชยเลิกจ้าง 6 ระดับ）
- **Slug / Repo（預計）**：`th-severance-pay` / `peterkuo/th-severance-pay`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`TH`**（公開清單 `webApps` 標記 `data-region="TH"`）。
- **語系政策**：依 `webapp-kit/languages.md` (A) 類規則，Beta 期產品內文 UI 支援 `th` + `en`（其餘首選語系自動回退 `en`）；`tools/directory-names.json` 已填齊全部 18 語系簡短在地名稱並註明適用泰國（TH）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）精確白名單，含完整 MIT License。

## 本機預覽、測試與共用庫閘門指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs th-severance-pay --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs th-severance-pay
```

## GitHub 建倉與發布狀態（GH 單線解耦）
- **狀態**：已完成本機獨立 Git 初始化（`main` 分支）、完整驗收與乾淨提交，並登記 Local 測試清單（`catalog.mjs --add`）。
- **待辦**：**待 GH 發布員統一建倉、推送 `origin/main`、啟用 GitHub Pages（`https://peterkuo.github.io/th-severance-pay/`）並投遞 `directory-queue`（標註 `data-region="TH"` 與 `Beta` 標籤）**。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`app-192.png`、`app-512.png`）
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步產出 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` LPA §118 6 級與 119d/120d/1y/20y 日曆邊界、400d/600k 免稅上限與退休排除測試、`(A)` 類 `th`+`en` 語系回退、18 語 `directory-names.json`、雙導流 `#moreApps`+`#share` 位置與離線白名單、SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs th-severance-pay --strict`：PASS（0 error(s), 0 warn(s)）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs th-severance-pay`（受 `concurrency-gate.mjs` 槽位保護執行）：PASS（5/5 gates：clean-load、corrupt-storage、viewports-overflow、offline-mode、rapid-clicks）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 法規依據（2025–2026 年度）：
  1. Thailand Labour Protection Act B.E. 2541 (1998) & Amendment (No. 7) B.E. 2562 (2019), Section 118：120d–<1y = 30d、1y–<3y = 90d、3y–<6y = 180d、6y–<10y = 240d、10y–<20y = 300d、20y+ = 400d；月薪 ÷ 30 換算日薪率（Section 68）。
  2. Thai Revenue Department Ministerial Regulation No. 394 (B.E. 2567 / 2024)：非自願解雇法定遣散費免徵個人所得稅上限為 400 天工資且不超過 600,000 THB（取較低者；自 2023 課稅年度起適用）；退休與定期契約期滿不適用此免稅條款（「？」內亦提供舊制 300 天 / 300,000 THB 對照）。

## 已知限制與下一步
- 本試算不含「預告期代通知金（Payment in Lieu of Advance Notice）」與「未休年假折現」，已於「？」說明頁註記。
- 待轉正（移除 `Beta`）前補齊全 18 語系 UI 翻譯、5 角色黑盒假人驗貨（Persona QA）與實機 Safari / Chrome 安裝測試。

- 2026-12-27 (v001): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

## 2026-12-28 · v001 Beta · TH 首發前修繕（待獨立複驗與 GH 發布員）

- 泰國資遣費按日期試算，缺日期或逆序時隱藏結果與級距並停用複製。以 2026 元旦起算，4/29 與 4/30 分別為 119、120 天。
- 語言選單移至說明，修正手機安全區、欄寬與桌機配置。年度資料見 calc.js 的 LAW_META，依 UTC+7 判斷複查日期，到期顯示黃條並保留試算。
- verify 與 regression 共 22 項通過，嚴格 lint 0 錯誤 0 警告，smoke 8/8。Edge 桌機 1280×800、手機 390×844 模擬與操作截圖評審 2.1 得 93/100，零 P0／P1。R203 見下。
- R105、R110、R099、R053、R203 通過。改薪資或級距即算。切日薪、重新載入再切回，保留換算前月薪及試算金額。
- 保留原始 docs/REVIEW.md 作為早期設計紀錄。維持雙語 Beta、公開名稱 18 語，僅本機交付，待同一提交獨立通過後由 GH 發布員處理。

## 2027-01-01 · v002 Beta · A 軌 `calculator-kit` 同位取代完成

- **基準 SHA**：`d34514002852dd328934f5b403b74e791cb20ece`（保留既有 UI、純 SVG 6 級互動階梯圖、`th`+`en` 雙語 Beta、18 語 `directory-names.json`、R110/R053 導流與 `th-severance-pay.state.v1` 儲存鍵；詳見 [PARITY-MATRIX.md](PARITY-MATRIX.md)）。
- **單一引擎換代**：編譯安裝 16 個自包含 `calculator-kit` 檔案（`calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/*`、`tools/oracles/index.json`、`tools/batch-profile.json`、`tools/batch-probes.mjs`），並以精簡 `calc.js` 轉接器直接呼叫 `CalculatorKit.createCalculatorEngine(CalculatorDescriptor)`（322 個 BigInt DAG 節點，含 `1900-01-01`..`9999-12-31` 精確含首尾日曆年資與閏年 2/29 夾限，零浮點、零重複公式）。
- **修復舊版浮點缺陷**：`normalizeConfig()` 改採精確 BigInt `divRoundBigInt(..., 30n, 'HALF_UP')` 核驗 `monthlyBasis`，修復 `1142115.15 / 30 * 100 = 3807050.4999999995` 在舊版誤丟棄基準薪資導致少／多算 ฿1.50 之缺陷（已納入 Oracle `TH-LPA-FLOAT-BUG-1142115-15` 與 `regression.test.mjs`）。
- **法規覆核日說明**：依遷移規範 Step 5 **未順延** `LAW_META.reviewDue`（維持 `2026-12-31` / `Asia/Bangkok` UTC+7，`2027-01-01` 起正常顯示非阻擋黃條 `#lawWarning`）；另註記 `docs/LAW-SPEC.md` 目前涵蓋 LPA §118（`reviewDue: 2027-01-15`），尚未補列部級法規第 394 號（400 天／฿600k 免稅）與舊制第 126 號，建議下次 R0 年度法規覆核時一併對齊並查核 2027 年度最新公告。
- **全套驗收（全綠）**：
  - `check-law-spec.mjs th-severance-pay --require-r0-verified`：PASS（`R0-VERIFIED`）
  - 三方對拍（舊引擎 × `calculator-kit` × 獨立 Oracle）：2,549 組（含 38 筆獨立 Oracle + 邊界日曆 + 1,500 組隨機種子 + 異常極值），0 回歸、0 未決差異、7,647 項守恆／不變量全過、修正 2 筆舊浮點誤差案例
  - 突變測試：7/7 注入缺陷全數攔截
  - `node --test tools/verify.mjs tools/regression.test.mjs`：24/24 PASS（含 `state.v1` 升級→編輯→回退→再升級無損演練）
  - `verify-calc-app.mjs th-severance-pay --require-law-spec --smoke`：PASS（`oracleCount: 38`、`r230Checks: 5`、`stability-lint --strict` 0 error / 0 warn、`stability-smoke` 8/8）
  - `prepare-preview.mjs`：進版為 `v002`，重建 `offline.html`（`sw.js` 同步預快取 `calc-kit.js` / `calc-descriptor.js`）
  - Chrome 無頭截圖自評（桌機 `1280×800` 一屏 header 44px、手機 `390×844` header 44px、0 溢位、0 小按鈕、0 `[hidden]` 違規、TH/EN 與日期模式與 `?` 彈窗實拍）：評審 2.1 自評 **94/100（0 P0 / 0 P1、R203 最短路徑通過）**。
