import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

interface TripShape {
  id: string;
  slug: string;
  name: string;
  status: string;
  shareCode: string;
  editPin: string;
  theme: Record<string, string>;
  startDate: string;
  endDate: string;
  settings: { exchangeRate: number };
  members: unknown[];
  stays: unknown[];
  itinerary: unknown[];
  expenses: unknown[];
  transport: unknown[];
  packing: unknown[];
  spots: unknown[];
  travelNotes: string;
  activity: unknown[];
  meta: Record<string, unknown>;
}

const REQUIRED_KEYS: (keyof TripShape)[] = [
  'id',
  'slug',
  'name',
  'status',
  'shareCode',
  'editPin',
  'theme',
  'startDate',
  'endDate',
  'settings',
  'members',
  'stays',
  'itinerary',
  'expenses',
  'transport',
  'packing',
  'spots',
  'travelNotes',
  'activity',
  'meta',
];

const THEME_KEYS = [
  'primary',
  'primaryDeep',
  'ice',
  'snow',
  'dusk',
  'duskDeep',
  'accent',
  'ink',
  'inkSoft',
  'paper',
];

describe('trip-template.json 結構', () => {
  const tpl = JSON.parse(
    readFileSync(resolve(process.cwd(), 'trip-template.json'), 'utf-8'),
  ) as { trip: TripShape };

  it('包含 Trip 所有必要欄位', () => {
    for (const key of REQUIRED_KEYS) {
      expect(tpl.trip).toHaveProperty(key as string);
    }
  });

  it('Theme Token 完整（可換風格）', () => {
    for (const key of THEME_KEYS) {
      expect(tpl.trip.theme).toHaveProperty(key);
    }
  });

  it('status 為合法枚舉', () => {
    expect(['planning', 'active', 'archived']).toContain(tpl.trip.status);
  });
});