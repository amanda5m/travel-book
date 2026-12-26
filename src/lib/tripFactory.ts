import type { ThemeTokens, Trip } from '../types/models';
import { shareCode, uid } from './id';

/** 新行程空白範本：不影響既有行程資料 */
export function blankTrip(
  name: string,
  theme: ThemeTokens,
  startDate: string,
  endDate: string,
): Trip {
  const id = uid('trip');
  const now = new Date().toISOString();
  return {
    id,
    slug: id,
    name,
    status: 'planning',
    shareCode: shareCode(),
    editPin: '0000',
    theme,
    startDate,
    endDate,
    settings: { exchangeRate: 0.22 },
    members: [],
    stays: [],
    itinerary: [],
    expenses: [],
    transport: [],
    packing: [],
    spots: [],
    travelNotes: '',
    activity: [{ id: uid('act'), at: now, by: null, message: '建立新行程' }],
    meta: { createdAt: now, updatedAt: now, lastEditedBy: null },
  };
}