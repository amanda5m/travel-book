// 資料模型：所有行程資料皆以此結構存儲（localStorage / Supabase jsonb / JSON 匯入匯出共用）

export type ID = string;

/** ISO 日期字串，格式 YYYY-MM-DD */
export type ISODate = string;

export type TripStatus = 'planning' | 'active' | 'archived';

export interface ThemeTokens {
  primary: string;
  primaryDeep: string;
  ice: string;
  snow: string;
  dusk: string;
  duskDeep: string;
  accent: string;
  ink: string;
  inkSoft: string;
  paper: string;
}

export interface ParticipationRange {
  start: ISODate;
  end: ISODate;
}

export interface Member {
  id: ID;
  nickname: string;
  /** 4 位數簡易 PIN，僅防誤改，非安全機制 */
  pin: string;
  /** 成員標籤颜色 */
  color: string;
  /** null = 全程參與 */
  participation: ParticipationRange | null;
  isOrganizer: boolean;
}

export interface Stay {
  id: ID;
  startDate: ISODate;
  endDate: ISODate;
  hotel: string;
  area: string;
  nights: number;
  status: 'booked' | 'to-book' | 'cancelled';
  priceJpy: number | null;
  priceTwd: number | null;
  confirmationCode: string;
  pin: string;
  checkIn: string;
  checkOut: string;
  notes: string;
  /** 核心骨架：訂房/航班等重要資料，旅伴修改會標記並可還原 */
  isCore: boolean;
  baseline?: Partial<Stay>;
  updatedBy?: ID;
  updatedAt?: string;
}

export type TransportMode =
  | 'plane'
  | 'train'
  | 'metro'
  | 'bus'
  | 'taxi'
  | 'walk'
  | 'car'
  | 'bike'
  | 'ferry'
  | 'other';

export interface ItineraryItem {
  id: ID;
  date: ISODate;
  /** HH:mm，可空（資料未提供時顯示「待確認」） */
  time: string;
  title: string;
  area: string;
  transport: TransportMode | null;
  transportNote: string;
  /** 預計停留分鐘數，可空 */
  stayMinutes: number | null;
  lodging: string;
  /** 空陣列 = 全員 */
  participantIds: ID[];
  category: 'sight' | 'food' | 'shopping' | 'transfer' | 'rain' | 'other';
  note: string;
  rainPlan: string;
  isCore: boolean;
  baseline?: Partial<ItineraryItem>;
  /** 局部編輯區自訂卡片排序 */
  order: number;
  updatedBy?: ID;
  updatedAt?: string;
}

export type ExpenseCategory =
  | 'food'
  | 'stay'
  | 'ticket'
  | 'souvenir'
  | 'transport'
  | 'custom';

export interface Expense {
  id: ID;
  date: ISODate;
  item: string;
  category: ExpenseCategory;
  customCategory: string;
  amount: number;
  currency: 'JPY' | 'TWD';
  payerId: ID;
  /** 分攤對象（空陣列＝不分攤，僅記帳） */
  participantIds: ID[];
  /** group＝共同分攤；personal＝個人自付 */
  scope: 'group' | 'personal';
  ownerId: ID | null;
  isPaid: boolean;
  note: string;
  updatedBy?: ID;
  updatedAt?: string;
}

export interface TransportLeg {
  id: ID;
  date: ISODate;
  from: string;
  to: string;
  mode: TransportMode;
  /** 班次/票價/備註等自由文字；未提供者標「待確認」 */
  detail: string;
  bookingStatus: 'booked' | 'to-book' | 'unknown';
  /** 個人补充腿（自己的進出機場/新幹線班次） */
  personalOwner: ID | null;
  participantIds: ID[];
  note: string;
  isCore: boolean;
  baseline?: Partial<TransportLeg>;
  updatedBy?: ID;
  updatedAt?: string;
}

export interface PackingItem {
  id: ID;
  scope: 'shared' | 'personal';
  ownerId: ID | null;
  label: string;
  category: string;
  note: string;
  /** 已勾選的成員 */
  checkedBy: ID[];
  updatedBy?: ID;
  updatedAt?: string;
}

export type SpotCategory = 'sight' | 'food' | 'shopping' | 'backup';

export interface Spot {
  id: ID;
  name: string;
  category: SpotCategory;
  area: string;
  /** 建議日期，可空 */
  date: ISODate | null;
  visited: boolean;
  /** 簡短心得 */
  note: string;
  // --- 景點攻略欄位（列表保持清爽，點開才展開） ---
  /** 必點／必拍重點 */
  mustSee: string;
  /** 建議時段 */
  bestTime: string;
  /** 公休與排隊提醒 */
  closedAndQueue: string;
  bookingStatus: 'none' | 'needed' | 'booked';
  bookingNote: string;
  rainPlan: string;
  mapsUrl: string;
  /** 外部共享相簿連結（如 Google 相簿） */
  albumUrl: string;
  /** 手繪風格踩點印章替代上傳原圖；代表圖限 1 張（前端壓縮 WebP） */
  photoData: string;
  updatedBy?: ID;
  updatedAt?: string;
}

export interface ActivityEntry {
  id: ID;
  at: string;
  by: ID | null;
  message: string;
}

export interface TripSettings {
  /** 1 日幣＝多少台幣，可隨時修改 */
  exchangeRate: number;
}

export interface Trip {
  id: ID;
  slug: string;
  name: string;
  status: TripStatus;
  shareCode: string;
  editPin: string;
  theme: ThemeTokens;
  startDate: ISODate;
  endDate: ISODate;
  settings: TripSettings;
  members: Member[];
  stays: Stay[];
  itinerary: ItineraryItem[];
  expenses: Expense[];
  transport: TransportLeg[];
  packing: PackingItem[];
  spots: Spot[];
  /** IC 卡／票券提醒等自由文字 */
  travelNotes: string;
  activity: ActivityEntry[];
  meta: {
    createdAt: string;
    updatedAt: string;
    lastEditedBy: ID | null;
  };
}

export interface TripsDocument {
  version: 1;
  trips: Trip[];
}