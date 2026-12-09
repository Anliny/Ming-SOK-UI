import {
  CartItem,
  DiningMode,
  MenuItemDefinition,
  OrderSubItem,
  PaymentMethod,
} from '../types/order';

/**
 * Formats integer cents (fen) into a fixed 2-decimal yuan string, e.g. 21722 -> "217.22".
 */
export function formatPrice(cents: number): string {
  const safeCents = Math.max(0, Math.round(cents));
  const yuan = Math.floor(safeCents / 100);
  const fen = safeCents % 100;
  return `${yuan}.${fen.toString().padStart(2, '0')}`;
}

/**
 * Formats sub-item customization options cleanly, e.g. ["微微辣", "少盐"] -> "微微辣 / 少盐".
 */
export function formatOptionText(options?: string[]): string {
  if (!options || options.length === 0) return '';
  return options.join(' / ');
}

/**
 * Computes the unit price in cents for a single CartItem (base price + sum of sub-item unit prices * sub-item qty).
 */
export function calculateItemUnitPriceCents(item: CartItem): number {
  const subTotal = item.subItems.reduce(
    (sum, sub) => sum + sub.unitPriceCents * sub.quantity,
    0
  );
  return item.basePriceCents + subTotal;
}

/**
 * Computes the line total in cents for a CartItem (unit price * item quantity).
 */
export function calculateItemTotalCents(item: CartItem): number {
  return calculateItemUnitPriceCents(item) * item.quantity;
}

export interface CartSummary {
  totalCents: number;
  totalFormatted: string;
  totalItemCount: number;
  lineCount: number;
}

/**
 * Aggregates total payable cents and total quantity count across all cart lines.
 */
export function calculateCartSummary(items: CartItem[]): CartSummary {
  const totalCents = items.reduce((sum, item) => sum + calculateItemTotalCents(item), 0);
  const totalItemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    totalCents,
    totalFormatted: formatPrice(totalCents),
    totalItemCount,
    lineCount: items.length,
  };
}

/**
 * Returns a new cart array with the specified line's quantity updated.
 * If delta brings quantity <= 0, the line is removed.
 */
export function updateCartItemQuantity(
  items: CartItem[],
  lineId: string,
  delta: number
): CartItem[] {
  return items
    .map((item) => {
      if (item.lineId !== lineId) return item;
      const nextQty = item.quantity + delta;
      if (nextQty <= 0) return null;
      return { ...item, quantity: nextQty };
    })
    .filter((item): item is CartItem => item !== null);
}

/**
 * Removes a line item by lineId.
 */
export function removeCartItem(items: CartItem[], lineId: string): CartItem[] {
  return items.filter((item) => item.lineId !== lineId);
}

/**
 * Builds a signature string for a menu item + its subItems + note so identical configurations merge cleanly.
 */
export function buildItemSignature(
  menuId: string,
  subItems: OrderSubItem[],
  note?: string
): string {
  const subSig = subItems
    .map(
      (s) =>
        `${s.name}:${(s.options ?? []).join(',')}:${s.quantity}:${s.unitPriceCents}`
    )
    .sort()
    .join('|');
  return `${menuId}::${subSig}::${(note ?? '').trim()}`;
}

/**
 * Adds a CartItem to the order, merging quantities if an identical customization already exists.
 */
export function addCartItemToOrder(
  items: CartItem[],
  newItem: Omit<CartItem, 'lineId'> & { lineId?: string }
): CartItem[] {
  const newSig = buildItemSignature(newItem.menuId, newItem.subItems, newItem.note);
  const existingIndex = items.findIndex(
    (item) => buildItemSignature(item.menuId, item.subItems, item.note) === newSig
  );

  if (existingIndex >= 0) {
    return items.map((item, idx) =>
      idx === existingIndex
        ? { ...item, quantity: item.quantity + newItem.quantity }
        : item
    );
  }

  const lineId =
    newItem.lineId ??
    `${newItem.menuId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  return [...items, { ...newItem, lineId }];
}

/**
 * Converts a MenuItemDefinition + selected choice map into a CartItem ready to add.
 */
export function buildCartItemFromSelection(
  menuItem: MenuItemDefinition,
  selectedChoicesByGroup: Record<string, string[]>,
  quantity = 1,
  note?: string
): Omit<CartItem, 'lineId'> {
  const subItems: OrderSubItem[] = [];

  if (menuItem.optionGroups) {
    for (const group of menuItem.optionGroups) {
      const selectedIds = selectedChoicesByGroup[group.id] ?? group.defaultChoiceIds;
      for (const choiceId of selectedIds) {
        const choice = group.choices.find((c) => c.id === choiceId);
        if (!choice) continue;

        // Clean label without parenthetical duplicate when options exist
        const cleanName = choice.label.replace(/（.*?）|\(.*?\)/g, '').trim();
        subItems.push({
          id: choice.id,
          name: cleanName || choice.label,
          options: choice.options,
          quantity: 1,
          unitPriceCents: choice.extraCents,
        });
      }
    }
  }

  return {
    menuId: menuItem.id,
    name: menuItem.name,
    category: menuItem.category,
    quantity: Math.max(1, quantity),
    basePriceCents: menuItem.basePriceCents,
    subItems,
    note: note?.trim() || undefined,
  };
}

export interface CheckoutValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates whether an order is ready for payment.
 */
export function validateCheckout(params: {
  items: CartItem[];
  diningMode: DiningMode;
  tableNumber: string;
  paymentMethod: PaymentMethod;
}): CheckoutValidationResult {
  if (params.items.length === 0) {
    return { valid: false, error: '当前商品清单为空，请先选择餐品。' };
  }
  const summary = calculateCartSummary(params.items);
  if (summary.totalCents <= 0) {
    return { valid: false, error: '订单金额异常，请检查商品数量。' };
  }
  if (params.diningMode === 'dine-in' && params.tableNumber.trim().length > 16) {
    return { valid: false, error: '桌号长度不能超过 16 个字符。' };
  }
  return { valid: true };
}

/**
 * Generates a deterministic-looking kiosk pickup code like "M048".
 */
export function generatePickupCode(existingOrderCount: number): string {
  const num = 48 + existingOrderCount;
  return `M${num.toString().padStart(3, '0')}`;
}
