# Travel Book．多人協作旅遊手冊

可愛手繪風格的旅遊手冊網站：支援手機與桌機、多人協作、局部參與、多行程擴充與封存回憶。
預設內建「2027 東京冬季自由行」（02/14–02/25，12 天）完整資料。

## 功能

- **航班住宿**：去回程航班、全部住宿、入住/退房時間；確認碼/PIN 預設遮蔽、點擊顯示、一鍵複製；「你這段住哪裡」依參與區間標示
- **總支出與個人花費**：總預算、已付/未付、每人應付（依參與區間自動分攤）、全團/單人視角切換、匯率可調
- **每日行程**：日期時間軸切換、交通方式/停留時間/住宿/參與人員標籤、新增/編輯/刪除/排序、個人備註、雨備方案、「只看我參與的／看完整行程」一鍵篩選
- **交通總覽**：跨區移動彙整、IC 卡/票券提醒、訂票狀態、個人班次補充
- **記帳**：新增花費（分類/幣別/付款人/分攤對象）、依設定匯率自動換算加總、共同分攤 vs 個人自付
- **行李準備**：共用/個人清單、各自勾選狀態、多人共編
- **必拍景點＆美食**：類別/日期/區域篩選、已踩點印章＋心得、攻略展開（必拍重點/建議時段/公休排隊/預約/雨備/Maps 連結）、外部共享相簿連結、代表圖限 1 張自動壓縮 WebP ≤800px
- **多人協作**：暱稱＋PIN 免註冊、參與起訖日期、分級編輯權限（核心骨架「已由旅伴調整」＋「還原預設」、確認碼解鎖、封存唯讀）、每筆修改記錄人與時間＋變更紀錄、離線可浏览（localStorage）
- **多行程**：資料驅動、獨立 tripId/主題色系/分享碼/編輯 PIN/狀態；新增行程不覆蓋舊資料；封存行程保留所有紀錄供回顧

## 快速開始

需求：Node 18+（開發環境建議 20+）。

```bash
npm install
npm run dev        # 本機開發（預設 http://localhost:5173）
npm run build      # 型別檢查＋產出 dist/
npm run preview    # 預覽 dist/
npm test           # Vitest 單元測試（分攤/匯率/日期/seed/範本結構）
npm run smoke      # 煙霧測試：驗證 build 產出結構（需先 build）
```

## 網站使用方式

1. **進入與身分**：首頁為行程總覽。點進行程後選擇既有身分（暱稱＋4 位 PIN）或「新旅伴報到」建立暱稱＋PIN＋**參與起訖日期**。
2. **局部參與**：只參與部分天數的旅伴，設定區間後——頂部「只看我參與的」篩選、住宿「你這段住這裡」、記帳預設分攤對象都會依區間自動計算。
3. **分享連結給旅伴**：設定頁 → 分享連結（`#/join/<分享碼>`）→ 複製給旅伴。旅伴開啟後選擇/建立身分即可加入。
4. **分級編輯權限**：
   - 核心骨架（預設行程/住宿/航班）：旅伴可改但會標記「已由旅伴調整」，並可「還原預設」
   - 確認碼/PIN：預設唯讀，輸入行程「編輯 PIN」解鎖後才可改
   - 局部編輯區：自己參與日期內可新增卡片、記帳、行李
   - 封存行程：全站唯讀防誤改（設定頁可改回進行中）
5. **離線**：預設本地模式（localStorage），開過的行程與確認碼離線可浏览；JSON 匯出/匯入作為備份或換裝置。

## 新增新行程與匯入資料

- **新增行程**：首頁「＋ 新增行程」→ 名稱/起訖/主題色系（Theme Token 可換風格）。新行程有獨立 `tripId`、分享碼、編輯 PIN，不影響舊行程。
- **標準化範本**：`trip-template.json`（含 `_fieldNotes` 欄位說明；TypeScript interface 見 `src/types/models.ts`）。
- **匯入**：設定頁「匯入 JSON」→ 選檔案（同 id 覆蓋、不同 id 新增）。支援整份 `{"version":1,"trips":[...]}` 文件或單行程。
- **封存回憶**：設定頁狀態改「已封存」→ 該行程所有頁面唯讀，但行程/花費/踩點紀錄完整保留。

## 雲端協作（Supabase，選填）

未設定時以 localStorage 本地模式運作；設定後自動切換雲端即時同步（Realtime）。

1. 到 [supabase.com](https://supabase.com) 建立免費專案（不需信用卡）。
2. 複製 `.env.example` 為 `.env`，填入 `VITE_SUPABASE_URL` 與 `VITE_SUPABASE_ANON_KEY`（Project Settings → API）。
3. 到 SQL Editor 執行 `supabase/schema.sql`（建表＋RLS＋Realtime publication）。
4. GitHub Pages 部署時於 repo Secrets 設定同名變數（見 deploy workflow）。

### 協作資料表設計

- 單一 `trips` 表：`id`（pk）、`share_code`、`data`（jsonb＝完整行程文件）、`updated_at`。
- 选 jsonb-per-trip 原因：資料量小、即時同步與合併最簡單、擴充欄位免 migration。
- Record 級 meta（最後修改人/時間、變更紀錄）存於 jsonb 內（`updatedBy`/`updatedAt`/`activity`）。

### 權限控管方式

- **前端分級權限**（如上「分級編輯權限」）；身分＝暱稱＋PIN，不使用 Supabase Auth。
- **RLS**：schema 內為寬鬆 policy（anon 可讀寫）；收緊方式見 schema.sql 註解。

### 免費層限制

500MB 資料庫、約 5GB/月流量、2 個專案——本用途遠低於上限。**注意**：免費層專案一週無活動會自動暫停（資料保留），Dashboard 按 Restore 一鍵恢復。

## 部署（GitHub Pages）

1. GitHub 新建 repo（例：`travel-book`）並 push：
   ```bash
   git remote add origin https://github.com/amanda5m/travel-book.git
   git push -u origin main
   ```
2. repo → Settings → Pages → Source 選 **GitHub Actions**。
3. push 後 `.github/workflows/deploy.yml` 自動 build＋部署；網址為 `https://<帳號>.github.io/travel-book/`。
4. 若接 Supabase：repo → Settings → Secrets and variables → Actions，新增 `VITE_SUPABASE_URL`、`VITE_SUPABASE_ANON_KEY`。

## 專案結構

```
src/
  types/models.ts        # 資料模型（interface）
  data/seedTokyo.ts      # 東京預設資料
  data/themes.ts         # Theme Token 預設色系
  lib/                   # split 分攤 / currency / dates / image 壓縮 / labels / id
  lib/storage/           # StorageAdapter 抽象層（local / supabase / JSON 備份）
  store/                 # AppStore（狀態＋同步）、useHashRoute
  components/            # AppShell / IdentityGate / UI 元件
  pages/                 # 各分頁
supabase/schema.sql      # 建表腳本
trip-template.json       # 標準化範本（含欄位說明）
tests/                   # Vitest 單元測試
scripts/smoke.mjs        # 煙霧測試
```

## 測試腳本說明

- `npm test`：18 個單元測試——分攤計算（參與區間）、匯率換算、日期工具、seed 完整性（12 天/5 住宿/核心 baseline）、`trip-template.json` 結構驗證。
- `npm run smoke`：驗證 `dist/` 產出（index.html、#root、相對路徑 assets、JS/CSS bundle）。