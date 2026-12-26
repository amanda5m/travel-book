import type { ThemeTokens } from '../types/models';

export const WINTER_FUJI: ThemeTokens = {
  primary: '#79c1e4',
  primaryDeep: '#2e7ea6',
  ice: '#eaf6fc',
  snow: '#f8fcfe',
  dusk: '#8d8198',
  duskDeep: '#5d5470',
  accent: '#f0956b',
  ink: '#3a4552',
  inkSoft: '#7b8794',
  paper: '#f2f7fa',
};

export const SAKURA: ThemeTokens = {
  primary: '#f2a8c0',
  primaryDeep: '#c25e83',
  ice: '#fdeef4',
  snow: '#fffafc',
  dusk: '#a08a94',
  duskDeep: '#6d5a64',
  accent: '#f0956b',
  ink: '#4a3d44',
  inkSoft: '#8d7d85',
  paper: '#fbf4f7',
};

export const MINT: ThemeTokens = {
  primary: '#8fd6c5',
  primaryDeep: '#379680',
  ice: '#e9f8f4',
  snow: '#f9fdfc',
  dusk: '#8a98a0',
  duskDeep: '#5c6a72',
  accent: '#f0956b',
  ink: '#3c4a46',
  inkSoft: '#7d8a86',
  paper: '#f2faf8',
};

export const THEME_PRESETS = [
  { id: 'winter-fuji', label: '冬季富士（冰藍・雪白・暮色灰紫）', theme: WINTER_FUJI },
  { id: 'sakura', label: '櫻花粉', theme: SAKURA },
  { id: 'mint', label: '薄荷綠', theme: MINT },
];