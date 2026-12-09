export type DiningMode = 'dine-in' | 'takeaway';

export type PaymentMethod = 'mobile';

export type AppView = 'checkout' | 'menu' | 'ticket' | 'history' | 'kotlin';

export type MenuCategory = '全部' | '招牌套餐' | '主食汉堡' | '汤品小食' | '甜品饮品';

export interface OrderSubItem {
  id: string;
  name: string;
  options?: string[];
  quantity: number;
  /** Price per unit in cents (fen) */
  unitPriceCents: number;
}

export interface CartItem {
  /** Unique line item id (distinguishes same dish with different customizations) */
  lineId: string;
  menuId: string;
  name: string;
  category: Exclude<MenuCategory, '全部'>;
  quantity: number;
  /** Base item price per unit in cents (fen), excluding subItems */
  basePriceCents: number;
  subItems: OrderSubItem[];
  note?: string;
}

export interface OptionChoice {
  id: string;
  label: string;
  extraCents: number;
  options?: string[];
}

export interface OptionGroup {
  id: string;
  title: string;
  required: boolean;
  multiSelect?: boolean;
  defaultChoiceIds: string[];
  choices: OptionChoice[];
}

export interface MenuItemDefinition {
  id: string;
  name: string;
  category: Exclude<MenuCategory, '全部'>;
  description: string;
  /** Base price in cents (fen) */
  basePriceCents: number;
  visualTone: 'steak' | 'burger' | 'soup' | 'dessert' | 'drink' | 'side';
  optionGroups?: OptionGroup[];
}

export interface CompletedOrder {
  orderId: string;
  pickupCode: string;
  createdAt: string;
  diningMode: DiningMode;
  tableNumber: string;
  paymentMethod: PaymentMethod;
  items: CartItem[];
  totalCents: number;
  totalCount: number;
  orderNote: string;
}
