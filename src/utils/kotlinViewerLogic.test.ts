import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  calculateItemLineTotalCents,
  calculateMemberPayableSummary,
  countCodeLines,
  DEMO_MEMBER_PROFILE,
  findKotlinFileById,
  formatPriceCents,
  INITIAL_KOTLIN_CART,
  KotlinFileEntry,
  lookupMemberProfile,
  maskPhoneNumber,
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

test('maskPhoneNumber and lookupMemberProfile handle phone and member code modes', () => {
  assert.equal(maskPhoneNumber('16602330054'), '166****0054');

  const emptyPhone = lookupMemberProfile({
    mode: 'phone',
    countryCode: '+86',
    query: '   ',
  });
  assert.equal(emptyPhone.ok, false);
  assert.equal(emptyPhone.member, null);

  const invalidPhone = lookupMemberProfile({
    mode: 'phone',
    countryCode: '+86',
    query: '123',
  });
  assert.equal(invalidPhone.ok, false);

  const demoPhone = lookupMemberProfile({
    mode: 'phone',
    countryCode: '+86',
    query: '16602330054',
  });
  assert.equal(demoPhone.ok, true);
  assert.equal(demoPhone.member?.name, '卓代丰');
  assert.equal(demoPhone.member?.maskedPhone, '166****0054');
  assert.equal(demoPhone.member?.cards.length, 2);
  assert.equal(demoPhone.member?.couponTotalCount, 82);

  const customPhone = lookupMemberProfile({
    mode: 'phone',
    countryCode: '+852',
    query: '13800138000',
  });
  assert.equal(customPhone.ok, true);
  assert.equal(customPhone.member?.countryCode, '+852');
  assert.equal(customPhone.member?.maskedPhone, '138****8000');

  const codeLookup = lookupMemberProfile({
    mode: 'code',
    countryCode: '+86',
    query: 'MSOK-889900',
  });
  assert.equal(codeLookup.ok, true);
  assert.equal(codeLookup.member?.name, '卓代丰');
});

test('calculateMemberPayableSummary computes card discounts and balance deduction accurately', () => {
  const noMember = calculateMemberPayableSummary({
    subtotalCents: 21722,
    selectedCard: null,
    selectedCoupon: null,
    useBalancePayment: true,
  });
  assert.equal(noMember.cardDiscountCents, 0);
  assert.equal(noMember.couponDeductionCents, 0);
  assert.equal(noMember.balanceUsedCents, 0);
  assert.equal(noMember.payableCents, 21722);

  const personalCard = DEMO_MEMBER_PROFILE.cards[0]; // 8折, 余额 1 fen
  const personalNoBalance = calculateMemberPayableSummary({
    subtotalCents: 21722,
    selectedCard: personalCard,
    selectedCoupon: DEMO_MEMBER_PROFILE.coupons[0],
    useBalancePayment: false,
  });
  assert.equal(personalNoBalance.cardDiscountCents, 4344);
  assert.equal(personalNoBalance.couponDeductionCents, 0);
  assert.equal(personalNoBalance.discountedCents, 17378);
  assert.equal(personalNoBalance.balanceUsedCents, 0);
  assert.equal(personalNoBalance.payableCents, 17378);

  const personalWithBalance = calculateMemberPayableSummary({
    subtotalCents: 21722,
    selectedCard: personalCard,
    selectedCoupon: null,
    useBalancePayment: true,
  });
  assert.equal(personalWithBalance.cardDiscountCents, 4344);
  assert.equal(personalWithBalance.balanceUsedCents, 1);
  assert.equal(personalWithBalance.payableCents, 17377);

  const enterpriseCard = DEMO_MEMBER_PROFILE.cards[1]; // 5折, 余额 96759 fen
  const enterpriseWithBalance = calculateMemberPayableSummary({
    subtotalCents: 21722,
    selectedCard: enterpriseCard,
    selectedCoupon: { ...DEMO_MEMBER_PROFILE.coupons[0], deductionCents: 1000 },
    useBalancePayment: true,
  });
  assert.equal(enterpriseWithBalance.cardDiscountCents, 10861);
  assert.equal(enterpriseWithBalance.couponDeductionCents, 1000);
  assert.equal(enterpriseWithBalance.discountedCents, 9861);
  assert.equal(enterpriseWithBalance.balanceUsedCents, 9861);
  assert.equal(enterpriseWithBalance.payableCents, 0);
});

