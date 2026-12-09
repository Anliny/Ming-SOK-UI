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
