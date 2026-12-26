import { useEffect, useState } from 'react';

export interface Route {
  /** 'trips' | 'join' | 'trip' */
  kind: 'trips' | 'join' | 'trip';
  /** join 的分享碼 */
  code?: string;
  /** trip 的 tripId */
  tripId?: string;
  /** trip 的分頁 */
  page?: string;
}

export function parseHash(hash: string): Route {
  const clean = hash.replace(/^#\/?/, '');
  const parts = clean.split('/').filter(Boolean);
  if (parts[0] === 'join' && parts[1]) return { kind: 'join', code: parts[1].toUpperCase() };
  if (parts[0] === 't' && parts[1]) {
    return { kind: 'trip', tripId: parts[1], page: parts[2] ?? 'day' };
  }
  return { kind: 'trips' };
}

export function navigate(path: string): void {
  window.location.hash = path.startsWith('#') ? path : `#/${path}`;
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const handler = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, []);
  return route;
}