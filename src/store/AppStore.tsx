import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { ID, Trip } from '../types/models';
import { createStorageAdapter } from '../lib/storage/supabaseAdapter';
import type { StorageAdapter } from '../lib/storage/StorageAdapter';
import { createSeedTrip } from '../data/seedTokyo';
import { uid } from '../lib/id';

export interface AppContextValue {
  loading: boolean;
  error: string | null;
  adapterMode: 'local' | 'supabase';
  trips: Trip[];
  activeTrip: Trip | null;
  activeTripId: ID | null;
  setActiveTripId: (id: ID | null) => void;
  currentMemberId: ID | null;
  setCurrentMemberId: (id: ID | null) => void;
  patchTrip: (tripId: ID, updater: (t: Trip) => Trip, message?: string) => void;
  createTrip: (trip: Trip) => void;
  removeTrip: (id: ID) => void;
  importTrips: (trips: Trip[]) => void;
  refresh: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const adapterRef = useRef<StorageAdapter | null>(null);
  if (!adapterRef.current) adapterRef.current = createStorageAdapter();
  const adapter = adapterRef.current;

  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTripId, setActiveTripIdState] = useState<ID | null>(
    () => localStorage.getItem('tb:activeTrip'),
  );
  const [currentMemberId, setCurrentMemberIdState] = useState<ID | null>(
    () => localStorage.getItem('tb:member'),
  );
  const memberRef = useRef<ID | null>(currentMemberId);
  useEffect(() => {
    memberRef.current = currentMemberId;
  }, [currentMemberId]);

  const refresh = useCallback(async () => {
    try {
      const list = await adapter.loadAll();
      if (list.length === 0 && !localStorage.getItem('tb:seeded')) {
        localStorage.setItem('tb:seeded', '1');
        const seed = createSeedTrip();
        await adapter.saveTrip(seed);
        setTrips([seed]);
      } else {
        setTrips(list);
      }
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [adapter]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(
    () =>
      adapter.subscribe(() => {
        void refresh();
      }),
    [adapter, refresh],
  );

  const setActiveTripId = useCallback((id: ID | null) => {
    setActiveTripIdState(id);
    if (id) localStorage.setItem('tb:activeTrip', id);
    else localStorage.removeItem('tb:activeTrip');
  }, []);

  const setCurrentMemberId = useCallback((id: ID | null) => {
    setCurrentMemberIdState(id);
    if (id) localStorage.setItem('tb:member', id);
    else localStorage.removeItem('tb:member');
  }, []);

  const patchTrip = useCallback(
    (tripId: ID, updater: (t: Trip) => Trip, message?: string) => {
      setTrips((prev) => {
        const idx = prev.findIndex((t) => t.id === tripId);
        if (idx < 0) return prev;
        const by = memberRef.current;
        let next = updater(prev[idx]);
        next = {
          ...next,
          meta: {
            ...next.meta,
            updatedAt: new Date().toISOString(),
            lastEditedBy: by,
          },
          activity: message
            ? [
                ...(next.activity ?? []),
                {
                  id: uid('act'),
                  at: new Date().toISOString(),
                  by,
                  message,
                },
              ].slice(-50)
            : (next.activity ?? []),
        };
        const out = [...prev];
        out[idx] = next;
        void adapter.saveTrip(next);
        return out;
      });
    },
    [adapter],
  );

  const createTrip = useCallback(
    (trip: Trip) => {
      setTrips((prev) => [...prev, trip]);
      void adapter.saveTrip(trip);
    },
    [adapter],
  );

  const removeTrip = useCallback(
    (id: ID) => {
      setTrips((prev) => prev.filter((t) => t.id !== id));
      if (activeTripId === id) setActiveTripId(null);
      void adapter.removeTrip(id);
    },
    [adapter, activeTripId, setActiveTripId],
  );

  const importTrips = useCallback(
    (incoming: Trip[]) => {
      setTrips((prev) => {
        const map = new Map(prev.map((t) => [t.id, t]));
        for (const t of incoming) map.set(t.id, t);
        const out = [...map.values()];
        return out;
      });
      for (const t of incoming) void adapter.saveTrip(t);
    },
    [adapter],
  );

  const activeTrip = trips.find((t) => t.id === activeTripId) ?? null;

  const value: AppContextValue = {
    loading,
    error,
    adapterMode: adapter.mode,
    trips,
    activeTrip,
    activeTripId,
    setActiveTripId,
    currentMemberId,
    setCurrentMemberId,
    patchTrip,
    createTrip,
    removeTrip,
    importTrips,
    refresh,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}