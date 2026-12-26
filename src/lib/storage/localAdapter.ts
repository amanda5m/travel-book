import type { Trip, TripsDocument } from '../../types/models';
import type { StorageAdapter } from './StorageAdapter';

const KEY = 'travel-book:v1';
const CHANGE_EVENT = 'tb-local-change';

function readDoc(): TripsDocument {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { version: 1, trips: [] };
    const doc = JSON.parse(raw) as TripsDocument;
    if (!Array.isArray(doc.trips)) return { version: 1, trips: [] };
    return doc;
  } catch {
    return { version: 1, trips: [] };
  }
}

function writeDoc(doc: TripsDocument): void {
  localStorage.setItem(KEY, JSON.stringify(doc));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export class LocalAdapter implements StorageAdapter {
  readonly mode = 'local' as const;

  async loadAll(): Promise<Trip[]> {
    return readDoc().trips;
  }

  async saveTrip(trip: Trip): Promise<void> {
    const doc = readDoc();
    const idx = doc.trips.findIndex((t) => t.id === trip.id);
    if (idx >= 0) doc.trips[idx] = trip;
    else doc.trips.push(trip);
    writeDoc(doc);
  }

  async removeTrip(id: string): Promise<void> {
    const doc = readDoc();
    doc.trips = doc.trips.filter((t) => t.id !== id);
    writeDoc(doc);
  }

  subscribe(onRemoteChange: () => void): () => void {
    const handler = () => onRemoteChange();
    window.addEventListener(CHANGE_EVENT, handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener(CHANGE_EVENT, handler);
      window.removeEventListener('storage', handler);
    };
  }

  /** 匯入用：整份文件合併（同 id 覆蓋） */
  mergeDocument(incoming: Trip[]): void {
    const doc = readDoc();
    for (const t of incoming) {
      const idx = doc.trips.findIndex((x) => x.id === t.id);
      if (idx >= 0) doc.trips[idx] = t;
      else doc.trips.push(t);
    }
    writeDoc(doc);
  }
}

export const localAdapter = new LocalAdapter();