export interface KotlinFileEntry {
  id: string;
  fileName: string;
  packagePath: string;
  summary: string;
  code: string;
}

export interface KotlinSubItem {
  id: string;
  name: string;
  options: string[];
  quantity: number;
  unitPriceCents: number;
}

export interface KotlinCartItem {
  lineId: string;
  menuId: string;
  name: string;
  category: string;
  quantity: number;
  basePriceCents: number;
  subItems: KotlinSubItem[];
}

export const INITIAL_KOTLIN_CART: KotlinCartItem[] = [
  {
    lineId: 'seed-beef-burger',
    menuId: 'beef-burger',
    name: '牛肉堡',
    category: '主食汉堡',
    quantity: 1,
    basePriceCents: 100,
    subItems: [],
  },
  {
    lineId: 'seed-steak-combo-1',
    menuId: 'steak-combo',
    name: '香煎牛排套餐',
    category: '招牌套餐',
    quantity: 1,
    basePriceCents: 10800,
    subItems: [
      {
        id: 'steak',
        name: '牛排',
        options: ['微微辣', '少盐', '不加'],
        quantity: 1,
        unitPriceCents: 0,
      },
      {
        id: 'mushroom-soup',
        name: '奶油蘑菇汤',
        options: [],
        quantity: 1,
        unitPriceCents: 0,
      },
      {
        id: 'tiramisu',
        name: '提拉米苏',
        options: [],
        quantity: 1,
        unitPriceCents: 0,
      },
      {
        id: 'berry-smoothie',
        name: '莓果冰沙',
        options: ['多冰'],
        quantity: 1,
        unitPriceCents: 10,
      },
    ],
  },
  {
    lineId: 'seed-steak-combo-2',
    menuId: 'steak-combo',
    name: '香煎牛排套餐',
    category: '招牌套餐',
    quantity: 1,
    basePriceCents: 10800,
    subItems: [
      {
        id: 'steak',
        name: '牛排',
        options: ['微微辣', '少盐', '不加'],
        quantity: 1,
        unitPriceCents: 0,
      },
      {
        id: 'borscht',
        name: '罗宋汤',
        options: ['少盐', '不加', '微微辣'],
        quantity: 1,
        unitPriceCents: 0,
      },
      {
        id: 'tiramisu',
        name: '提拉米苏',
        options: [],
        quantity: 1,
        unitPriceCents: 0,
      },
      {
        id: 'berry-smoothie',
        name: '莓果冰沙',
        options: ['多冰'],
        quantity: 1,
        unitPriceCents: 10,
      },
      {
        id: 'sticker',
        name: '贴纸',
        options: [],
        quantity: 1,
        unitPriceCents: 2,
      },
    ],
  },
];

export function formatPriceCents(cents: number): string {
  const safe = Math.max(0, Math.round(cents));
  const yuan = Math.floor(safe / 100);
  const fen = safe % 100;
  return `${yuan}.${fen.toString().padStart(2, '0')}`;
}

export function calculateItemLineTotalCents(item: KotlinCartItem): number {
  const subTotal = item.subItems.reduce(
    (sum, sub) => sum + sub.unitPriceCents * sub.quantity,
    0
  );
  return (item.basePriceCents + subTotal) * item.quantity;
}

export function calculateCartTotals(items: KotlinCartItem[]): {
  totalCents: number;
  totalCount: number;
} {
  return items.reduce(
    (acc, item) => ({
      totalCents: acc.totalCents + calculateItemLineTotalCents(item),
      totalCount: acc.totalCount + item.quantity,
    }),
    { totalCents: 0, totalCount: 0 }
  );
}

export function countCodeLines(code: string): number {
  if (!code) return 0;
  return code.split('\n').length;
}

export function findKotlinFileById(
  files: KotlinFileEntry[],
  id: string
): KotlinFileEntry | undefined {
  if (files.length === 0) return undefined;
  return files.find((file) => file.id === id) ?? files[0];
}

export type MemberLookupMode = 'phone' | 'code';

export interface MemberCardInfo {
  id: string;
  name: string;
  cardTypeLabel: string;
  tierLabel: string;
  iconKind: 'personal' | 'enterprise';
  discountRate: number; // e.g. 0.8 for 8折, 0.5 for 5折
  discountLabel: string;
  balanceCents: number;
  points: number | null;
  validityLabel: string | null;
}

export interface MemberCouponInfo {
  id: string;
  badgeTitle: string;
  badgeSubtitle: string;
  title: string;
  thresholdLabel: string;
  validityPeriod: string;
  deductionCents: number;
}

export interface MemberProfile {
  id: string;
  name: string;
  countryCode: string;
  rawPhone: string;
  maskedPhone: string;
  memberTierTitle: string;
  cards: MemberCardInfo[];
  couponTotalCount: number;
  coupons: MemberCouponInfo[];
}

export const DEMO_MEMBER_PROFILE: MemberProfile = {
  id: 'member-zhuo-0054',
  name: '卓代丰',
  countryCode: '+86',
  rawPhone: '16602330054',
  maskedPhone: '166****0054',
  memberTierTitle: '会员卡会员',
  cards: [
    {
      id: 'card-personal-1',
      name: '个人专享卡1',
      cardTypeLabel: '个人卡',
      tierLabel: 'V3 玫瑰红',
      iconKind: 'personal',
      discountRate: 0.8,
      discountLabel: '8折',
      balanceCents: 1,
      points: 194,
      validityLabel: null,
    },
    {
      id: 'card-enterprise-tencent',
      name: '腾讯科技会员卡',
      cardTypeLabel: '企业卡',
      tierLabel: 'v4 耀黑',
      iconKind: 'enterprise',
      discountRate: 0.5,
      discountLabel: '5折',
      balanceCents: 96759,
      points: null,
      validityLabel: '2026-11-17 - 2029-05-31',
    },
  ],
  couponTotalCount: 82,
  coupons: [
    {
      id: 'coupon-exchange-1',
      badgeTitle: '兑换',
      badgeSubtitle: '兑换券',
      title: '兑换券',
      thresholdLabel: '无门槛',
      validityPeriod: '2026-11-17 至 2026-12-17',
      deductionCents: 0,
    },
    {
      id: 'coupon-exchange-2',
      badgeTitle: '兑换',
      badgeSubtitle: '兑换券',
      title: '兑换券',
      thresholdLabel: '无门槛',
      validityPeriod: '2026-11-17 至 2026-12-17',
      deductionCents: 0,
    },
    {
      id: 'coupon-exchange-3',
      badgeTitle: '兑换',
      badgeSubtitle: '兑换券',
      title: '兑换券',
      thresholdLabel: '无门槛',
      validityPeriod: '2026-11-17 至 2026-12-17',
      deductionCents: 0,
    },
    {
      id: 'coupon-exchange-4',
      badgeTitle: '兑换',
      badgeSubtitle: '兑换券',
      title: '兑换券',
      thresholdLabel: '无门槛',
      validityPeriod: '2026-11-17 至 2026-12-17',
      deductionCents: 0,
    },
  ],
};

export function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length >= 7) {
    return `${digits.slice(0, 3)}****${digits.slice(-4)}`;
  }
  return digits;
}

export interface MemberLookupResult {
  ok: boolean;
  member: MemberProfile | null;
  errorMessage: string | null;
}

export function lookupMemberProfile(params: {
  mode: MemberLookupMode;
  countryCode: string;
  query: string;
}): MemberLookupResult {
  const trimmed = params.query.trim();
  if (!trimmed) {
    return {
      ok: false,
      member: null,
      errorMessage:
        params.mode === 'phone' ? '请输入会员手机号' : '请扫描或输入会员码',
    };
  }

  if (params.mode === 'phone') {
    const digits = trimmed.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 11) {
      return {
        ok: false,
        member: null,
        errorMessage: '请输入有效的7-11位手机号',
      };
    }
    if (digits === DEMO_MEMBER_PROFILE.rawPhone && params.countryCode === '+86') {
      return { ok: true, member: DEMO_MEMBER_PROFILE, errorMessage: null };
    }
    return {
      ok: true,
      member: {
        ...DEMO_MEMBER_PROFILE,
        id: `member-${digits}`,
        countryCode: params.countryCode,
        rawPhone: digits,
        maskedPhone: maskPhoneNumber(digits),
      },
      errorMessage: null,
    };
  }

  if (trimmed.length < 4) {
    return {
      ok: false,
      member: null,
      errorMessage: '会员码格式不正确，请重新扫描',
    };
  }

  return {
    ok: true,
    member: DEMO_MEMBER_PROFILE,
    errorMessage: null,
  };
}

export interface MemberPayableSummary {
  subtotalCents: number;
  cardDiscountCents: number;
  couponDeductionCents: number;
  discountedCents: number;
  memberSavingsCents: number;
  balanceUsedCents: number;
  payableCents: number;
}

export function calculateMemberPayableSummary(params: {
  subtotalCents: number;
  selectedCard: MemberCardInfo | null;
  selectedCoupon: MemberCouponInfo | null;
  useBalancePayment: boolean;
}): MemberPayableSummary {
  const safeSubtotal = Math.max(0, Math.round(params.subtotalCents));
  if (!params.selectedCard) {
    return {
      subtotalCents: safeSubtotal,
      cardDiscountCents: 0,
      couponDeductionCents: 0,
      discountedCents: safeSubtotal,
      memberSavingsCents: 0,
      balanceUsedCents: 0,
      payableCents: safeSubtotal,
    };
  }

  const afterCardCents = Math.round(safeSubtotal * params.selectedCard.discountRate);
  const cardDiscountCents = Math.max(0, safeSubtotal - afterCardCents);
  const rawCouponDeduction = Math.max(0, params.selectedCoupon?.deductionCents ?? 0);
  const couponDeductionCents = Math.min(afterCardCents, rawCouponDeduction);
  const discountedCents = Math.max(0, afterCardCents - couponDeductionCents);
  const memberSavingsCents = cardDiscountCents + couponDeductionCents;
  const balanceUsedCents = params.useBalancePayment
    ? Math.min(discountedCents, Math.max(0, params.selectedCard.balanceCents))
    : 0;
  const payableCents = Math.max(0, discountedCents - balanceUsedCents);

  return {
    subtotalCents: safeSubtotal,
    cardDiscountCents,
    couponDeductionCents,
    discountedCents,
    memberSavingsCents,
    balanceUsedCents,
    payableCents,
  };
}


