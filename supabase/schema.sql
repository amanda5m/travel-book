-- Travel Book × Supabase 協作資料表（免費層即可）
-- 使用方式：Supabase Dashboard → SQL Editor → 貼上執行。

-- 每個行程一份 jsonb 文件（members/stays/itinerary/expenses/transport/packing/spots
-- 等所有子資料都在 data 內；record 級的最後修改人/時間存於 jsonb 內的
-- updatedBy/updatedAt，變更紀錄存於 activity 陣列）。
-- 選 jsonb-per-trip 的原因：資料量小（數百 KB）、即時同步與合併邏輯最簡單、
-- 不需 migration 即可擴充欄位。
create table if not exists public.trips (
  id text primary key,
  share_code text not null default '',
  data jsonb not null,
  updated_at timestamptz not null default now()
);

comment on column public.trips.data is
  '完整 trip 文件，結構見 src/types/models.ts 與 trip-template.json';

-- 權限控管：本專案不使用 Supabase Auth（旅伴身分＝暱稱＋PIN，由前端控管），
-- 因此 RLS 先採寬鬆 policy；分級編輯權限（核心骨架還原、確認碼解鎖、封存唯讀）
-- 由前端實作。若要收緊，可改為以 share_code 或自訂 JWT 約束。
alter table public.trips enable row level security;

drop policy if exists tb_select on public.trips;
create policy tb_select on public.trips for select using (true);
drop policy if exists tb_insert on public.trips;
create policy tb_insert on public.trips for insert with check (true);
drop policy if exists tb_update on public.trips;
create policy tb_update on public.trips for update using (true);
drop policy if exists tb_delete on public.trips;
create policy tb_delete on public.trips for delete using (true);

-- Realtime：讓旅伴的編輯即時推送給其他人
alter publication supabase_realtime add table public.trips;

-- 免費層備註：
-- 500MB 資料庫、約 5GB/月流量、2 個專案；本用途遠低於上限。
-- 注意：免費層專案連續一週無活動會自動暫停（資料保留），
-- 到 Dashboard 按 Restore 一鍵恢復即可。