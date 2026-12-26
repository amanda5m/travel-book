import type {
  Expense,
  ItineraryItem,
  PackingItem,
  Spot,
  Stay,
  TransportLeg,
  Trip,
} from '../types/models';

const START = '2027-02-14';
const END = '2027-02-25';
const NOW = '2026-12-26T00:00:00.000Z';

export const WINTER_FUJI_THEME = {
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

export const MEMBER_LYLA = 'm-lyla';
export const MEMBER_COMPANION = 'm-companion';

type ItemOpts = Partial<
  Pick<
    ItineraryItem,
    | 'time'
    | 'area'
    | 'transport'
    | 'transportNote'
    | 'stayMinutes'
    | 'lodging'
    | 'participantIds'
    | 'category'
    | 'note'
    | 'rainPlan'
  >
> & { order?: number };

function item(id: string, date: string, title: string, opts: ItemOpts = {}): ItineraryItem {
  const base: ItineraryItem = {
    id,
    date,
    time: opts.time ?? '',
    title,
    area: opts.area ?? '',
    transport: opts.transport ?? null,
    transportNote: opts.transportNote ?? '',
    stayMinutes: opts.stayMinutes ?? null,
    lodging: opts.lodging ?? '',
    participantIds: opts.participantIds ?? [],
    category: opts.category ?? 'sight',
    note: opts.note ?? '',
    rainPlan: opts.rainPlan ?? '',
    isCore: true,
    order: opts.order ?? 0,
  };
  base.baseline = { ...base };
  return base;
}

function stay(
  id: string,
  startDate: string,
  endDate: string,
  hotel: string,
  area: string,
  nights: number,
  opts: Partial<Stay> = {},
): Stay {
  const base: Stay = {
    id,
    startDate,
    endDate,
    hotel,
    area,
    nights,
    status: opts.status ?? 'booked',
    priceJpy: opts.priceJpy ?? null,
    priceTwd: opts.priceTwd ?? null,
    confirmationCode: opts.confirmationCode ?? '',
    pin: opts.pin ?? '',
    checkIn: opts.checkIn ?? '',
    checkOut: opts.checkOut ?? '',
    notes: opts.notes ?? '',
    isCore: true,
  };
  base.baseline = { ...base };
  return base;
}

function leg(
  id: string,
  date: string,
  from: string,
  to: string,
  mode: TransportLeg['mode'],
  detail: string,
  bookingStatus: TransportLeg['bookingStatus'],
  opts: Partial<TransportLeg> = {},
): TransportLeg {
  const base: TransportLeg = {
    id,
    date,
    from,
    to,
    mode,
    detail,
    bookingStatus,
    personalOwner: opts.personalOwner ?? null,
    participantIds: opts.participantIds ?? [],
    note: opts.note ?? '',
    isCore: true,
  };
  base.baseline = { ...base };
  return base;
}

function mapsUrl(name: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}`;
}

function spot(
  id: string,
  name: string,
  category: Spot['category'],
  area: string,
  date: string | null,
  opts: Partial<Spot> = {},
): Spot {
  return {
    id,
    name,
    category,
    area,
    date,
    visited: opts.visited ?? false,
    note: opts.note ?? '',
    mustSee: opts.mustSee ?? '',
    bestTime: opts.bestTime ?? '',
    closedAndQueue: opts.closedAndQueue ?? '',
    bookingStatus: opts.bookingStatus ?? 'none',
    bookingNote: opts.bookingNote ?? '',
    rainPlan: opts.rainPlan ?? '',
    mapsUrl: opts.mapsUrl ?? mapsUrl(name),
    albumUrl: opts.albumUrl ?? '',
    photoData: opts.photoData ?? '',
  };
}

function packing(
  id: string,
  scope: PackingItem['scope'],
  label: string,
  opts: Partial<PackingItem> = {},
): PackingItem {
  return {
    id,
    scope,
    ownerId: opts.ownerId ?? null,
    label,
    category: opts.category ?? '通用',
    note: opts.note ?? '',
    checkedBy: opts.checkedBy ?? [],
  };
}

function expense(
  id: string,
  date: string,
  itemName: string,
  category: Expense['category'],
  amountJpy: number,
  opts: Partial<Expense> = {},
): Expense {
  return {
    id,
    date,
    item: itemName,
    category,
    customCategory: opts.customCategory ?? '',
    amount: amountJpy,
    currency: opts.currency ?? 'JPY',
    payerId: opts.payerId ?? MEMBER_LYLA,
    participantIds: opts.participantIds ?? [MEMBER_LYLA],
    scope: opts.scope ?? 'group',
    ownerId: opts.ownerId ?? null,
    isPaid: opts.isPaid ?? true,
    note: opts.note ?? '',
  };
}

export function createSeedTrip(): Trip {
  const stays: Stay[] = [
    stay('stay-1', '2027-02-14', '2027-02-17', 'APA 飯店-山手大塚站塔', '豐島區 大塚', 4, {
      priceJpy: 48404,
      priceTwd: 10649,
      confirmationCode: '5900738622',
      pin: '5877',
      checkIn: '15:00',
      checkOut: '10:00',
    }),
    stay('stay-2', '2027-02-18', '2027-02-19', 'Hotel Mystays Kanda', '千代田區 神田', 2, {
      priceJpy: 22451,
      priceTwd: 4939,
      confirmationCode: '5257556030',
      pin: '5143',
      checkIn: '15:00',
      checkOut: '11:00',
    }),
    stay('stay-3', '2027-02-20', '2027-02-21', 'Okubo Hotei Hawaii', '澀谷', 2, {
      priceJpy: 29000,
      priceTwd: 6380,
      confirmationCode: '5616769282',
      pin: '6731',
      checkIn: '16:00',
      notes: '16:00 後才可入住',
    }),
    stay('stay-4', '2027-02-22', '2027-02-23', '東橫 INN 富士河口湖大橋', '河口湖町', 2, {
      priceJpy: 26980,
      priceTwd: 5936,
      notes: '預計 15:00–16:00 到達；記得東橫 INN 會員卡',
    }),
    stay('stay-5', '2027-02-24', '2027-02-24', 'APA 飯店 上野御徒町 駅前', '台東區 上野御徒町', 1, {
      status: 'to-book',
      notes: '資料標記「02/24 待訂」',
    }),
  ];

  const itinerary: ItineraryItem[] = [
    // D1 02/14
    item('it-d1-1', '2027-02-14', 'IT280 小港 08:00 → 成田 12:10', {
      time: '08:00',
      area: '小港→成田',
      transport: 'plane',
      category: 'transfer',
    }),
    item('it-d1-2', '2027-02-14', '成田 → 日暮里 → 大塚', {
      area: '成田→日暮里→大塚',
      transport: null,
      transportNote: '待確認',
      category: 'transfer',
      note: '交通方式待確認',
    }),
    item('it-d1-3', '2027-02-14', 'APA 飯店-山手大塚站塔 入住', {
      time: '15:00',
      lodging: 'APA 大塚',
      category: 'transfer',
      note: '15:00 入住／隔日 10:00 退房',
    }),
    item('it-d1-4', '2027-02-14', '巢鴨地藏通商店街', { area: '豐島', category: 'sight' }),
    item('it-d1-5', '2027-02-14', '西友超市', { area: '豐島', category: 'shopping' }),
    // D2 02/15
    item('it-d2-1', '2027-02-15', '川越冰川神社', { area: '川越', category: 'sight' }),
    item('it-d2-2', '2027-02-15', '菓子屋橫丁', { area: '川越', category: 'sight' }),
    item('it-d2-3', '2027-02-15', '一番街藏造老屋街道', { area: '川越', category: 'sight' }),
    // D3 02/16
    item('it-d3-1', '2027-02-16', '谷中銀座', {
      area: '台東',
      category: 'sight',
      rainPlan: '雨備：東京國家博物館',
    }),
    item('it-d3-2', '2027-02-16', '湯島天滿宮', {
      area: '文京',
      category: 'sight',
      rainPlan: '雨備：東京國家博物館',
    }),
    // D4 02/17
    item('it-d4-1', '2027-02-17', '飛鳥山公園', { area: '北', category: 'sight' }),
    item('it-d4-2', '2027-02-17', '王子神社／王子稻荷神社', { area: '北', category: 'sight' }),
    item('it-d4-3', '2027-02-17', '都電荒川線', {
      area: '北',
      transport: 'other',
      transportNote: '都電荒川線',
      category: 'sight',
    }),
    // D5 02/18
    item('it-d5-1', '2027-02-18', '搬運行李至 Hotel Mystays Kanda', {
      area: '大塚→千代田',
      category: 'transfer',
      note: 'APA 10:00 退房／Mystays 15:00 入住',
    }),
    item('it-d5-2', '2027-02-18', '神田明神', { area: '千代田', category: 'sight' }),
    item('it-d5-3', '2027-02-18', '小石川後樂園', { area: '文京', category: 'sight' }),
    item('it-d5-4', '2027-02-18', '東京巨蛋', {
      area: '文京',
      category: 'sight',
      rainPlan: '雨備：Dome City',
    }),
    // D6 02/19
    item('it-d6-1', '2027-02-19', '烏森神社', { area: '千代田', category: 'sight' }),
    item('it-d6-2', '2027-02-19', '赤坂冰川神社', { area: '千代田', category: 'sight' }),
    item('it-d6-3', '2027-02-19', '臺場海濱／DiverCity', { area: '港', category: 'sight' }),
    // D7 02/20
    item('it-d7-1', '2027-02-20', '明治神宮', { area: '新宿', category: 'sight' }),
    item('it-d7-2', '2027-02-20', '澀谷 PARCO／109', { area: '澀谷', category: 'shopping' }),
    item('it-d7-3', '2027-02-20', 'Okubo Hotei Hawaii 入住', {
      time: '16:00',
      lodging: 'Okubo Hotei Hawaii',
      category: 'transfer',
      note: '16:00 後才可入住',
    }),
    // D8 02/21
    item('it-d8-1', '2027-02-21', '三鷹之森吉卜力美術館', {
      area: '三鷹',
      category: 'sight',
      note: '需預約，票況待確認',
    }),
    item('it-d8-2', '2027-02-21', '井之頭池', { area: '武藏野', category: 'sight' }),
    item('it-d8-3', '2027-02-21', '吉祥寺商店街', { area: '武藏野', category: 'shopping' }),
    // D9 02/22
    item('it-d9-1', '2027-02-22', '新倉山淺間公園', { area: '河口湖', category: 'sight' }),
    item('it-d9-2', '2027-02-22', '遊覽船／纜車', { area: '河口湖', category: 'sight' }),
    item('it-d9-3', '2027-02-22', 'ほうとう 不動', { area: '富士吉田', category: 'food' }),
    item('it-d9-4', '2027-02-22', '租腳踏車', {
      area: '河口湖',
      transport: 'bike',
      category: 'other',
    }),
    // D10 02/23
    item('it-d10-1', '2027-02-23', '北口本宮富士淺間神社', { area: '富士吉田', category: 'sight' }),
    item('it-d10-2', '2027-02-23', '富士急樂園', {
      area: '富士吉田',
      category: 'sight',
      note: '門票待確認',
    }),
    item('it-d10-3', '2027-02-23', '金鳥居', { area: '富士吉田', category: 'sight' }),
    // D11 02/24
    item('it-d11-1', '2027-02-24', '河口湖 → 上野（搬運）', {
      area: '河口湖→上野',
      transport: null,
      transportNote: '待確認',
      category: 'transfer',
    }),
    item('it-d11-2', '2027-02-24', '上野東照宮', { area: '上野', category: 'sight' }),
    item('it-d11-3', '2027-02-24', '上野公園', { area: '上野', category: 'sight' }),
    item('it-d11-4', '2027-02-24', '阿美橫丁', { area: '上野', category: 'shopping' }),
    item('it-d11-5', '2027-02-24', '根津神社', { area: '上野', category: 'sight' }),
    // D12 02/25
    item('it-d12-1', '2027-02-25', 'Skyliner 上野 → 成田 T2', {
      time: '10:30',
      area: '上野→成田',
      transport: 'train',
      transportNote: 'Skyliner',
      category: 'transfer',
      note: '¥2,570／人，尚未訂票',
    }),
    item('it-d12-2', '2027-02-25', 'IT281 成田 13:00 → 小港 16:40', {
      time: '13:00',
      area: '成田→小港',
      transport: 'plane',
      category: 'transfer',
    }),
  ];

  const transport: TransportLeg[] = [
    leg('tl-1', '2027-02-14', '小港', '成田', 'plane', 'IT280 08:00 → 12:10', 'booked'),
    leg('tl-2', '2027-02-14', '成田', '市區', 'train', '交通方式待確認', 'unknown', {
      note: '可補充同行人自己的進出機場方式',
    }),
    leg('tl-3', '2027-02-25', '上野', '成田 T2', 'train', 'Skyliner 10:30，¥2,570／人', 'to-book'),
    leg('tl-4', '2027-02-25', '成田', '小港', 'plane', 'IT281 13:00 → 16:40', 'booked'),
  ];

  const expenses: Expense[] = [
    expense('ex-1', '2027-02-14', 'APA 飯店-山手大塚站塔（4 夜）', 'stay', 48404, {
      participantIds: [MEMBER_LYLA],
      note: '已付；02/14–17',
    }),
    expense('ex-2', '2027-02-18', 'Hotel Mystays Kanda（2 夜）', 'stay', 22451, {
      participantIds: [MEMBER_LYLA, MEMBER_COMPANION],
      note: '已付；02/18–19',
    }),
    expense('ex-3', '2027-02-20', 'Okubo Hotei Hawaii（2 夜）', 'stay', 29000, {
      participantIds: [MEMBER_LYLA, MEMBER_COMPANION],
      note: '已付；02/20–21',
    }),
    expense('ex-4', '2027-02-22', '東橫 INN 富士河口湖大橋（2 夜）', 'stay', 26980, {
      participantIds: [MEMBER_LYLA],
      note: '已付；02/22–23',
    }),
    expense('ex-5', '2027-02-24', 'APA 飯店 上野御徒町 駅前（待訂）', 'stay', 0, {
      isPaid: false,
      participantIds: [MEMBER_LYLA],
      note: '價格待確認',
    }),
    expense('ex-6', '2027-02-25', 'Skyliner 上野→成田（尚未訂票）', 'transport', 2570, {
      isPaid: false,
      participantIds: [MEMBER_LYLA],
      note: '¥2,570／人',
    }),
  ];

  const packingItems: PackingItem[] = [
    packing('pk-1', 'shared', '行動電源', { category: '電子' }),
    packing('pk-2', 'shared', '萬能轉接頭（日本燈座）', { category: '電子' }),
    packing('pk-3', 'shared', '常備藥品', { category: '通用' }),
    packing('pk-4', 'personal', '護照＋簽證資料', { ownerId: MEMBER_LYLA, category: '證件' }),
    packing('pk-5', 'personal', '皮夾與現金', { ownerId: MEMBER_LYLA, category: '通用' }),
  ];

  const spots: Spot[] = [
    spot('sp-1', '巢鴨地藏通商店街', 'sight', '豐島', '2027-02-14', {
      mustSee: '老商店街風情、地瓜名店',
      bestTime: '下午順遊',
    }),
    spot('sp-2', '川越冰川神社', 'sight', '川越', '2027-02-15', { mustSee: '緣結神社、境內散步' }),
    spot('sp-3', '菓子屋橫丁', 'food', '川越', '2027-02-15', {
      mustSee: '昭和老街小吃',
      bestTime: '上午人潮較少',
    }),
    spot('sp-4', '一番街藏造老屋街道', 'sight', '川越', '2027-02-15', { mustSee: '藏造老屋街景' }),
    spot('sp-5', '谷中銀座', 'sight', '台東', '2027-02-16', { rainPlan: '雨備：東京國家博物館' }),
    spot('sp-6', '湯島天滿宮', 'sight', '文京', '2027-02-16', {}),
    spot('sp-7', '東京國家博物館', 'backup', '上野', '2027-02-16', {
      note: 'D3 雨備方案',
      closedAndQueue: '公休與排隊提醒待確認',
    }),
    spot('sp-8', '飛鳥山公園', 'sight', '北', '2027-02-17', {}),
    spot('sp-9', '王子稻荷神社', 'sight', '北', '2027-02-17', { mustSee: '狐雕像群' }),
    spot('sp-10', '神田明神', 'sight', '千代田', '2027-02-18', {}),
    spot('sp-11', '小石川後樂園', 'sight', '文京', '2027-02-18', {}),
    spot('sp-12', '東京巨蛋', 'sight', '文京', '2027-02-18', { rainPlan: '雨備：Dome City' }),
    spot('sp-13', '烏森神社', 'sight', '千代田', '2027-02-19', {}),
    spot('sp-14', '赤坂冰川神社', 'sight', '千代田', '2027-02-19', {}),
    spot('sp-15', '臺場海濱／DiverCity', 'sight', '港', '2027-02-19', { mustSee: '独角兽鋼彈、海灣步道' }),
    spot('sp-16', '明治神宮', 'sight', '新宿', '2027-02-20', {}),
    spot('sp-17', '澀谷 PARCO／109', 'shopping', '澀谷', '2027-02-20', {}),
    spot('sp-18', '三鷹之森吉卜力美術館', 'sight', '三鷹', '2027-02-21', {
      bookingStatus: 'needed',
      bookingNote: '需預約；售票規則與票況待確認（官方網站）',
      mustSee: '館內美術館場景、屋頂小丑',
      bestTime: '場次準時入場',
    }),
    spot('sp-19', '井之頭池', 'sight', '武藏野', '2027-02-21', {}),
    spot('sp-20', '吉祥寺商店街', 'food', '武藏野', '2027-02-21', {}),
    spot('sp-21', '新倉山淺間公園', 'sight', '河口湖', '2027-02-22', {
      mustSee: '五重塔＋富士山經典視角',
      bestTime: '上午光線、避開人群',
      closedAndQueue: '層疊階梯排隊提示待確認',
    }),
    spot('sp-22', '河口湖遊覽船／纜車', 'sight', '河口湖', '2027-02-22', {}),
    spot('sp-23', 'ほうとう 不動', 'food', '富士吉田', '2027-02-22', {
      mustSee: '必點：ほうとう（麵味噌）',
      closedAndQueue: '排隊提醒待確認',
    }),
    spot('sp-24', '北口本宮富士淺間神社', 'sight', '富士吉田', '2027-02-23', {}),
    spot('sp-25', '富士急樂園', 'sight', '富士吉田', '2027-02-23', {
      bookingStatus: 'needed',
      bookingNote: '門票與開放設施待確認',
      rainPlan: '雨備：室內設施為主，待確認',
    }),
    spot('sp-26', '金鳥居', 'sight', '富士吉田', '2027-02-23', {}),
    spot('sp-27', '上野東照宮', 'sight', '上野', '2027-02-24', {}),
    spot('sp-28', '上野公園', 'sight', '上野', '2027-02-24', {}),
    spot('sp-29', '阿美橫丁', 'food', '上野', '2027-02-24', {}),
    spot('sp-30', '根津神社', 'sight', '上野', '2027-02-24', {}),
  ];

  return {
    id: 'trip-tokyo-2027',
    slug: 'tokyo-2027',
    name: '2027 東京冬季自由行',
    status: 'active',
    shareCode: 'TOKYO27',
    editPin: '0214',
    theme: { ...WINTER_FUJI_THEME },
    startDate: START,
    endDate: END,
    settings: { exchangeRate: 0.22 },
    members: [
      {
        id: MEMBER_LYLA,
        nickname: 'Lyla',
        pin: '1234',
        color: '#f0956b',
        participation: { start: START, end: END },
        isOrganizer: true,
      },
      {
        id: MEMBER_COMPANION,
        nickname: '旅伴（示例）',
        pin: '5678',
        color: '#79c1e4',
        participation: { start: '2027-02-18', end: '2027-02-21' },
        isOrganizer: false,
      },
    ],
    stays,
    itinerary,
    expenses,
    transport,
    packing: packingItems,
    spots,
    travelNotes:
      'IC 卡（Suica／Pasmo）購買與儲值提醒：待確認；東京市区移動以地鐵／JR 為主，詳細票券待確認。',
    activity: [
      {
        id: 'act-seed',
        at: NOW,
        by: null,
        message: '匯入預設行程資料（2027 東京冬季自由行）',
      },
    ],
    meta: {
      createdAt: NOW,
      updatedAt: NOW,
      lastEditedBy: null,
    },
  };
}