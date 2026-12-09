import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  calculateItemLineTotalCents,
  countCodeLines,
  findKotlinFileById,
  formatPriceCents,
  INITIAL_KOTLIN_CART,
  KotlinFileEntry,
} from './kotlinViewerLogic';

const SAMPLE_FILES: KotlinFileEntry[] = [
  {
    id: 'checkout',
    fileName: 'CheckoutScreen.kt',
    packagePath: 'app/src/main/java/com/mingsok/ui/screens/CheckoutScreen.kt',
    summary: '结算页实现',
    code: 'package com.mingsok.ui.screens\n@Composable\nfun CheckoutScreen() {}',
  },
  {
    id: 'models',
    fileName: 'MingSokModels.kt',
    packagePath: 'app/src/main/java/com/mingsok/model/MingSokModels.kt',
    summary: '支付方式移动支付枚举',
    code: 'enum class PaymentMethod { MOBILE }',
  },
];

test('countCodeLines returns exact line counts including empty string', () => {
  assert.equal(countCodeLines(''), 0);
  assert.equal(countCodeLines('single line'), 1);
  assert.equal(countCodeLines('a\nb\nc'), 3);
});

test('findKotlinFileById returns requested entry or falls back to first file', () => {
  assert.equal(findKotlinFileById(SAMPLE_FILES, 'models')?.fileName, 'MingSokModels.kt');
  assert.equal(findKotlinFileById(SAMPLE_FILES, 'unknown')?.fileName, 'CheckoutScreen.kt');
  assert.equal(findKotlinFileById([], 'models'), undefined);
});

test('formatPriceCents and INITIAL_KOTLIN_CART match MingSokModels.kt (217.22)', () => {
  assert.equal(formatPriceCents(100), '1.00');
  assert.equal(formatPriceCents(10810), '108.10');
  assert.equal(formatPriceCents(10812), '108.12');
  assert.equal(calculateItemLineTotalCents(INITIAL_KOTLIN_CART[0]), 100);
  assert.equal(calculateItemLineTotalCents(INITIAL_KOTLIN_CART[1]), 10810);
  assert.equal(calculateItemLineTotalCents(INITIAL_KOTLIN_CART[2]), 10812);

  const totals = calculateCartTotals(INITIAL_KOTLIN_CART);
  assert.equal(totals.totalCents, 21722);
  assert.equal(totals.totalCount, 3);
  assert.equal(formatPriceCents(totals.totalCents), '217.22');
});
