import type { Trip, TripsDocument } from '../../types/models';

export function downloadJson(trips: Trip[], filename?: string): void {
  const doc: TripsDocument = { version: 1, trips };
  const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename ?? `travel-book-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/** 匯入並通過基本結構檢查 */
export async function readJsonFile(file: File): Promise<Trip[]> {
  const text = await file.text();
  const doc = JSON.parse(text) as TripsDocument;
  if (!doc || !Array.isArray(doc.trips)) throw new Error('JSON 格式錯誤：缺少 trips 陣列');
  for (const t of doc.trips) {
    if (!t.id || !t.name || !Array.isArray(t.members)) {
      throw new Error(`JSON 內容不完整：行程 ${t.id ?? '(未命名)'}`);
    }
  }
  return doc.trips;
}