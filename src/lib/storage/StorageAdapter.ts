import type { Trip } from '../../types/models';

/**
 * 抽象化資料層：網站所有存取都走這個介面。
 * - LocalAdapter：localStorage（預設、離線可用）
 * - SupabaseAdapter：設定 env 後啟用，雲端即時同步
 * 兩者介面相同，上層不感知差異。
 */
export interface StorageAdapter {
  readonly mode: 'local' | 'supabase';
  loadAll(): Promise<Trip[]>;
  saveTrip(trip: Trip): Promise<void>;
  removeTrip(id: string): Promise<void>;
  /** 其他裝置/旅伴修改時的通知；回傳取消訂閱函式 */
  subscribe(onRemoteChange: () => void): () => void;
}