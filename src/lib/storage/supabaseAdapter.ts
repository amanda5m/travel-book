import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Trip } from '../../types/models';
import type { StorageAdapter } from './StorageAdapter';

interface TripRow {
  id: string;
  data: Trip;
}

export class SupabaseAdapter implements StorageAdapter {
  readonly mode = 'supabase' as const;
  private client: SupabaseClient;

  constructor(url: string, anonKey: string) {
    this.client = createClient(url, anonKey);
  }

  async loadAll(): Promise<Trip[]> {
    const { data, error } = await this.client.from('trips').select('id, data');
    if (error) throw new Error(`Supabase loadAll: ${error.message}`);
    return (data ?? []).map((row) => (row as TripRow).data);
  }

  async saveTrip(trip: Trip): Promise<void> {
    const { error } = await this.client
      .from('trips')
      .upsert({ id: trip.id, data: trip, updated_at: new Date().toISOString() });
    if (error) throw new Error(`Supabase saveTrip: ${error.message}`);
  }

  async removeTrip(id: string): Promise<void> {
    const { error } = await this.client.from('trips').delete().eq('id', id);
    if (error) throw new Error(`Supabase removeTrip: ${error.message}`);
  }

  subscribe(onRemoteChange: () => void): () => void {
    const channel = this.client
      .channel('travel-book-trips')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'trips' },
        () => onRemoteChange(),
      )
      .subscribe();
    return () => {
      this.client.removeChannel(channel);
    };
  }
}

export function createStorageAdapter(): StorageAdapter {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (url && key) {
    try {
      return new SupabaseAdapter(url, key);
    } catch {
      // env 格式錯誤時退回本地模式
    }
  }
  // 延遲 import 避免 SSR/測試環境問題
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  return localAdapterLazy();
}

import { localAdapter } from './localAdapter';
function localAdapterLazy(): StorageAdapter {
  return localAdapter;
}