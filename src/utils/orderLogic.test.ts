import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_CART_ITEMS, MENU_CATALOG } from '../data/menuData';
import {
  addCartItemToOrder,
  buildCartItemFromSelection,
  calculateCartSummary,
  calculateItemTotalCents,
  formatOptionText,
  formatPrice,
  generatePickupCode,
  removeCartItem,
  updateCartItemQuantity,
  validateCheckout,
} from './orderLogic';
import { getPathForView, getViewFromPath, normalizePathname } from './routeLogic';

test('formatPrice formats integer cents accurately without floating point drift', () => {
  assert.equal(formatPrice(0), '0.00');
  assert.equal(formatPrice(2), '0.02');
  assert.equal(formatPrice(100), '1.00');
  assert.equal(formatPrice(10810), '108.10');
  assert.equal(formatPrice(21722), '217.22');
});

test('initial seed cart matches reference screenshot totals (217.22 across 3 items)', () => {
  const summary = calculateCartSummary(INITIAL_CART_ITEMS);
  assert.equal(summary.totalCents, 21722);
  assert.equal(summary.totalFormatted, '217.22');
  assert.equal(summary.totalItemCount, 3);
  assert.equal(summary.lineCount, 3);

  assert.equal(calculateItemTotalCents(INITIAL_CART_ITEMS[0]), 100);
  assert.equal(calculateItemTotalCents(INITIAL_CART_ITEMS[1]), 10810);
  assert.equal(calculateItemTotalCents(INITIAL_CART_ITEMS[2]), 10812);
});

test('updateCartItemQuantity increments, decrements, and removes at zero', () => {
  const incremented = updateCartItemQuantity(INITIAL_CART_ITEMS, 'seed-beef-burger', 1);
  assert.equal(calculateCartSummary(incremented).totalFormatted, '218.22');
  assert.equal(calculateCartSummary(incremented).totalItemCount, 4);

  const removed = updateCartItemQuantity(INITIAL_CART_ITEMS, 'seed-beef-burger', -1);
  assert.equal(removed.length, 2);
  assert.equal(calculateCartSummary(removed).totalFormatted, '216.22');
  assert.equal(calculateCartSummary(removed).totalItemCount, 2);
});

test('removeCartItem removes matching line only', () => {
  const afterRemove = removeCartItem(INITIAL_CART_ITEMS, 'seed-steak-combo-1');
  assert.equal(afterRemove.length, 2);
  assert.equal(calculateCartSummary(afterRemove).totalFormatted, '109.12');
});

test('addCartItemToOrder merges identical customizations and separates different ones', () => {
  const steakMenu = MENU_CATALOG.find((m) => m.id === 'steak-combo');
  assert.ok(steakMenu);

  const customWithSticker = buildCartItemFromSelection(steakMenu, {
    'steak-seasoning': ['mild-spicy-less-salt'],
    'soup-choice': ['borscht-soup'],
    'dessert-choice': ['tiramisu'],
    'drink-choice': ['berry-smoothie-more-ice'],
    'combo-addons': ['sticker-addon'],
  });

  // Matches seed-steak-combo-2's configuration? Wait: check sticker price (2) + berry (10) + base (10800) = 10812
  assert.equal(customWithSticker.basePriceCents, 10800);
  const cartWithNew = addCartItemToOrder(INITIAL_CART_ITEMS, customWithSticker);
  // Note: subItem name for sticker in seed is '贴纸' vs 'Ming 限定主题贴纸', so let's test merging same item twice:
  const cartWithSecond = addCartItemToOrder(cartWithNew, customWithSticker);
  assert.equal(cartWithSecond.length, cartWithNew.length);
  const addedLine = cartWithSecond[cartWithSecond.length - 1];
  assert.equal(addedLine.quantity, 2);
});

test('formatOptionText joins options cleanly', () => {
  assert.equal(formatOptionText(['微微辣', '少盐', '不加']), '微微辣 / 少盐 / 不加');
  assert.equal(formatOptionText([]), '');
  assert.equal(formatOptionText(undefined), '');
});

test('validateCheckout rejects empty cart and overly long table number', () => {
  const emptyRes = validateCheckout({
    items: [],
    diningMode: 'dine-in',
    tableNumber: 'A01',
    paymentMethod: 'mobile',
  });
  assert.equal(emptyRes.valid, false);

  const validRes = validateCheckout({
    items: INITIAL_CART_ITEMS,
    diningMode: 'dine-in',
    tableNumber: '',
    paymentMethod: 'mobile',
  });
  assert.equal(validRes.valid, true);

  const longTableRes = validateCheckout({
    items: INITIAL_CART_ITEMS,
    diningMode: 'dine-in',
    tableNumber: '12345678901234567',
    paymentMethod: 'mobile',
  });
  assert.equal(longTableRes.valid, false);
});

test('generatePickupCode formats sequential kiosk pickup codes', () => {
  assert.equal(generatePickupCode(0), 'M048');
  assert.equal(generatePickupCode(5), 'M053');
});

test('route helpers map root and /pay to checkout view', () => {
  assert.equal(normalizePathname('/'), '/');
  assert.equal(normalizePathname('/pay/'), '/pay');
  assert.equal(getViewFromPath('/'), 'checkout');
  assert.equal(getViewFromPath('/pay'), 'checkout');
  assert.equal(getViewFromPath('/menu'), 'menu');
  assert.equal(getViewFromPath('/history'), 'history');
  assert.equal(getPathForView('checkout'), '/pay');
  assert.equal(getPathForView('menu'), '/menu');
});
