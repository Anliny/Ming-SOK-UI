import { ReactNode, useState } from 'react';
import {
  Check,
  CheckCircle2,
  RotateCcw,
  ShoppingBag,
  Smartphone,
  Utensils,
  Wallet,
} from 'lucide-react';
import {
  calculateCartTotals,
  calculateItemLineTotalCents,
  calculateMemberPayableSummary,
  formatPriceCents,
  INITIAL_KOTLIN_CART,
  KotlinCartItem,
  lookupMemberProfile,
  MemberLookupMode,
  MemberProfile,
} from '../utils/kotlinViewerLogic';
import { MemberInfoSection } from './MemberInfoSection';

interface KotlinPayPreviewProps {
  onOpenMenuKotlinCode: () => void;
  switcherBar?: ReactNode;
}

/**
 * 1:1 Web preview of app/src/main/java/com/mingsok/ui/screens/CheckoutScreen.kt
 * Calibrated for 1080x1920 portrait Ming SOK kiosk terminals (/pay):
 * - No outer page scrollbar (viewport-locked on 1080x1920)
 * - Item list scrolls smoothly inside the card when items overflow
 */
export function KotlinPayPreview({
  onOpenMenuKotlinCode,
  switcherBar,
}: KotlinPayPreviewProps) {
  const [cartItems, setCartItems] = useState<KotlinCartItem[]>(INITIAL_KOTLIN_CART);
  const [diningMode, setDiningMode] = useState<'dine-in' | 'takeaway'>('dine-in');
  const [tableNumber, setTableNumber] = useState('');
  const [pickupDialogCode, setPickupDialogCode] = useState<string | null>(null);

  const [memberMode, setMemberMode] = useState<MemberLookupMode>('phone');
  const [countryCode, setCountryCode] = useState('+86');
  const [memberQuery, setMemberQuery] = useState('');
  const [memberError, setMemberError] = useState<string | null>(null);
  const [memberProfile, setMemberProfile] = useState<MemberProfile | null>(null);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [selectedCouponId, setSelectedCouponId] = useState<string | null>(null);
  const [useBalancePayment, setUseBalancePayment] = useState(false);

  const { totalCents: subtotalCents, totalCount } = calculateCartTotals(cartItems);
  const selectedCard =
    memberProfile?.cards.find((c) => c.id === selectedCardId) ??
    memberProfile?.cards[0] ??
    null;
  const selectedCoupon =
    memberProfile?.coupons.find((c) => c.id === selectedCouponId) ?? null;

  const payableSummary = calculateMemberPayableSummary({
    subtotalCents,
    selectedCard,
    selectedCoupon,
    useBalancePayment,
  });

  const totalFormatted = formatPriceCents(payableSummary.payableCents);
  const isEmpty = cartItems.length === 0;

  const handleLookupMember = () => {
    const result = lookupMemberProfile({
      mode: memberMode,
      countryCode,
      query: memberQuery,
    });
    if (!result.ok || !result.member) {
      setMemberError(result.errorMessage ?? '未查询到该会员信息');
      return;
    }
    setMemberError(null);
    setMemberProfile(result.member);
    setSelectedCardId(result.member.cards[0]?.id ?? null);
    setSelectedCouponId(null);
    setUseBalancePayment(false);
  };

  const handleClearMember = () => {
    setMemberProfile(null);
    setSelectedCardId(null);
    setSelectedCouponId(null);
    setUseBalancePayment(false);
    setMemberError(null);
  };

  const handleClearQuery = () => {
    setMemberQuery('');
    setMemberError(null);
  };

  return (
    <div className="h-dvh overflow-hidden flex flex-col xl:h-auto xl:min-h-screen xl:overflow-visible">
      <main className="flex-1 min-h-0 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-3 sm:pt-5 sm:pb-4 flex flex-col gap-4 xl:grid xl:grid-cols-12 xl:gap-8 xl:items-start xl:py-8">
        {/* Left Column: Bounded Item List */}
        <section
          aria-label="商品清单"
          className="flex-initial min-h-0 flex flex-col gap-4 xl:col-span-7"
        >
          {/* ItemListSection: bounded height on 1080x1920, scrolls internally without scrollbar */}
          <div className="flex-initial min-h-0 flex flex-col rounded-2xl bg-white border border-gray-200/90 overflow-hidden">
            <div className="shrink-0 px-5 sm:px-6 py-3.5 border-b border-gray-100 flex items-center justify-between gap-4">
              <div className="flex items-baseline gap-2.5">
                <h1 className="text-base font-semibold text-gray-950">商品清单</h1>
                <span className="text-xs text-gray-500 tabular-nums">
                  {cartItems.length} 项明目
                </span>
              </div>

              {isEmpty ? (
                <button
                  type="button"
                  onClick={() => setCartItems(INITIAL_KOTLIN_CART)}
                  className="text-xs font-medium text-[#C83E32] hover:text-[#B23328] inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>恢复示例</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCartItems([])}
                  className="text-xs font-medium text-gray-500 hover:text-gray-800 cursor-pointer"
                >
                  清空清单
                </button>
              )}
            </div>

            {isEmpty ? (
              <div className="py-12 px-6 text-center space-y-3">
                <p className="text-sm font-medium text-gray-800">清单暂无商品</p>
                <p className="text-xs text-gray-500">可点击恢复示例商品或前往查看点餐页面源码。</p>
                <button
                  type="button"
                  onClick={() => setCartItems(INITIAL_KOTLIN_CART)}
                  className="h-10 px-4 rounded-xl bg-[#C83E32] hover:bg-[#B23328] text-white text-xs font-semibold cursor-pointer"
                >
                  恢复示例订单
                </button>
              </div>
            ) : (
              <ul
                data-testid="item-list-scroll"
                className="flex-1 min-h-0 overflow-y-auto no-scrollbar overscroll-contain divide-y divide-gray-100 xl:max-h-[calc(100dvh-230px)]"
              >
                {cartItems.map((item) => {
                  const lineTotalFormatted = formatPriceCents(
                    calculateItemLineTotalCents(item)
                  );
                  return (
                    <li key={item.lineId} className="px-5 sm:px-6 py-3.5 sm:py-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <h2 className="text-[15px] font-semibold text-gray-950 truncate min-w-0">
                          {item.name}
                        </h2>

                        <div className="flex items-center gap-4 shrink-0">
                          <span className="text-xs sm:text-sm font-medium text-gray-500 tabular-nums">
                            x{item.quantity}
                          </span>

                          <span className="min-w-[52px] text-right text-[15px] font-semibold text-[#C83E32] tabular-nums">
                            {lineTotalFormatted}
                          </span>
                        </div>
                      </div>

                      {item.subItems.length > 0 && (
                        <ul className="pl-3.5 border-l border-gray-200 space-y-1">
                          {item.subItems.map((sub, idx) => {
                            const subQty = sub.quantity * item.quantity;
                            const subTotal = formatPriceCents(
                              sub.unitPriceCents * subQty
                            );
                            return (
                              <li
                                key={`${sub.id}-${idx}`}
                                className="flex items-baseline justify-between gap-4 text-[13px]"
                              >
                                <span className="text-gray-600 min-w-0">
                                  <span>{sub.name}</span>
                                  {sub.options.length > 0 && (
                                    <span className="text-[#C83E32]">
                                      ({sub.options.join(' / ')})
                                    </span>
                                  )}
                                </span>
                                <span className="shrink-0 flex items-baseline gap-4 text-xs text-gray-500 tabular-nums">
                                  <span>x{subQty}</span>
                                  <span className="min-w-[52px] text-right">{subTotal}</span>
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        {/* Right Column: Member Info, Amount Summary, Dining Mode, Payment Method, Actions */}
        <aside
          aria-label="会员信息、金额明细与就餐支付配置"
          className="shrink-0 max-h-[64dvh] overflow-y-auto no-scrollbar space-y-4 xl:max-h-none xl:overflow-visible xl:col-span-5 xl:sticky xl:top-6"
        >
          {/* MemberInfoCard */}
          <MemberInfoSection
            mode={memberMode}
            countryCode={countryCode}
            query={memberQuery}
            errorMessage={memberError}
            memberProfile={memberProfile}
            selectedCardId={selectedCardId}
            selectedCouponId={selectedCouponId}
            useBalancePayment={useBalancePayment}
            balanceUsedCents={payableSummary.balanceUsedCents}
            onChangeMode={(nextMode) => {
              setMemberMode(nextMode);
              setMemberError(null);
            }}
            onChangeCountryCode={setCountryCode}
            onChangeQuery={(value) => {
              setMemberQuery(value);
              if (memberError) setMemberError(null);
            }}
            onSubmitLookup={handleLookupMember}
            onClearQuery={handleClearQuery}
            onClearMember={handleClearMember}
            onSelectCard={(cardId) => setSelectedCardId(cardId)}
            onToggleCoupon={(couponId) =>
              setSelectedCouponId((prev) => (prev === couponId ? null : couponId))
            }
            onToggleBalancePayment={(enabled) => setUseBalancePayment(enabled)}
          />

          {/* AmountSummaryCard (placed right above DiningModeCard with 4 breakdown metrics) */}
          <section
            aria-label="金额明细"
            data-testid="amount-summary-card"
            className="rounded-2xl bg-[#FDF2F0] border border-[#F3D7D3] p-4 sm:p-5 space-y-3"
          >
            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <div className="rounded-xl bg-white/85 border border-[#F5E0DC] px-3 py-2">
                <p className="text-[11px] text-[#7A5E5B]">会员卡折扣</p>
                <p
                  data-testid="amount-card-discount"
                  className="mt-0.5 font-semibold text-[#C83E32] tabular-nums"
                >
                  -¥{formatPriceCents(payableSummary.cardDiscountCents)}
                </p>
              </div>

              <div className="rounded-xl bg-white/85 border border-[#F5E0DC] px-3 py-2">
                <p className="text-[11px] text-[#7A5E5B]">优惠券抵扣</p>
                <p
                  data-testid="amount-coupon-deduction"
                  className="mt-0.5 font-semibold text-[#C83E32] tabular-nums"
                >
                  -¥{formatPriceCents(payableSummary.couponDeductionCents)}
                </p>
              </div>

              <div className="rounded-xl bg-white/85 border border-[#F5E0DC] px-3 py-2">
                <p className="text-[11px] text-[#7A5E5B]">会员余额抵扣</p>
                <p
                  data-testid="amount-balance-deduction"
                  className="mt-0.5 font-semibold text-[#C83E32] tabular-nums"
                >
                  -¥{formatPriceCents(payableSummary.balanceUsedCents)}
                </p>
              </div>
            </div>

            <div className="pt-2.5 border-t border-[#F1D5D0] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white border border-[#F5E0DC] flex items-center justify-center shrink-0">
                  <Wallet className="w-5 h-5 text-[#C83E32]" />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#7A5E5B]">应付金额</p>
                  <p className="text-[11px] text-[#8B6F6B] tabular-nums">
                    共{totalCount}件商品 · 原价 ¥{formatPriceCents(payableSummary.subtotalCents)}
                  </p>
                </div>
              </div>

              <p
                data-testid="amount-total"
                className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E192B] tabular-nums shrink-0"
              >
                ¥{totalFormatted}
              </p>
            </div>
          </section>

          {/* DiningModeCard */}
          <section className="rounded-2xl bg-white border border-gray-200/90 p-4 sm:p-5 space-y-3.5">
            <h2 className="text-[15px] font-semibold text-gray-950">就餐方式</h2>

            <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="就餐方式">
              <button
                type="button"
                role="radio"
                aria-checked={diningMode === 'dine-in'}
                onClick={() => setDiningMode('dine-in')}
                className={`min-h-[44px] px-4 rounded-xl border flex items-center justify-center gap-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  diningMode === 'dine-in'
                    ? 'border-[#C83E32] bg-[#FDF2F0] text-[#C83E32] font-semibold'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                }`}
              >
                <Utensils className="w-4 h-4 shrink-0" />
                <span>堂食</span>
                {diningMode === 'dine-in' && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={diningMode === 'takeaway'}
                onClick={() => setDiningMode('takeaway')}
                className={`min-h-[44px] px-4 rounded-xl border flex items-center justify-center gap-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  diningMode === 'takeaway'
                    ? 'border-[#C83E32] bg-[#FDF2F0] text-[#C83E32] font-semibold'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                }`}
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span>外带</span>
                {diningMode === 'takeaway' && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            </div>

            {diningMode === 'dine-in' ? (
              <div>
                <label htmlFor="table-number-input" className="sr-only">
                  桌号（选填）
                </label>
                <input
                  id="table-number-input"
                  type="text"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  maxLength={16}
                  placeholder="桌号（选填）"
                  className="w-full h-10 px-4 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#C83E32]"
                />
              </div>
            ) : (
              <p className="text-xs text-gray-600 bg-gray-50 rounded-xl px-4 py-2.5 border border-gray-100">
                外带打包出餐 · 支付完成后凭取餐号于 Ming SOK 取餐台领取。
              </p>
            )}
          </section>

          {/* PaymentMethodCard */}
          <section className="rounded-2xl bg-white border border-gray-200/90 p-4 sm:p-5 space-y-3">
            <h2 className="text-[15px] font-semibold text-gray-950">支付方式</h2>

            <div role="radiogroup" aria-label="支付方式">
              <button
                type="button"
                role="radio"
                aria-checked="true"
                className="w-full min-h-[56px] px-4 py-2 rounded-xl border border-[#07C160] bg-[#F2FBF6] flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-center gap-3 text-left">
                  <span className="w-9 h-9 rounded-lg bg-[#07C160] text-white flex items-center justify-center shrink-0">
                    <Smartphone className="w-4 h-4" />
                  </span>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-gray-950 leading-snug">
                      移动支付
                    </span>
                    <span className="text-xs text-gray-500 leading-snug mt-0.5">
                      微信、支付宝
                    </span>
                  </div>
                </div>
                <span className="w-5 h-5 rounded-full bg-[#07C160] text-white flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
              </button>
            </div>
          </section>

          {/* Desktop Action Card */}
          <div className="hidden xl:block rounded-2xl bg-white border border-gray-200/90 p-5 space-y-4">
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-gray-600">应付金额（共 {totalCount} 件）</span>
              <span className="text-xl font-bold text-gray-950 tabular-nums">
                ¥{totalFormatted}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onOpenMenuKotlinCode}
                className="h-12 px-4 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-sm font-semibold text-gray-900 transition-colors cursor-pointer whitespace-nowrap"
              >
                继续点餐
              </button>
              <button
                type="button"
                onClick={() => setPickupDialogCode('M048')}
                disabled={isEmpty}
                className="h-12 px-4 rounded-xl bg-[#C83E32] hover:bg-[#B23328] disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                去支付
              </button>
            </div>
          </div>
        </aside>
      </main>

      {switcherBar && (
        <div className="shrink-0 w-full max-w-7xl mx-auto px-4 sm:px-6 pb-2.5 flex justify-end xl:hidden">
          {switcherBar}
        </div>
      )}

      {/* Portrait Kiosk (1080x1920) & Mobile Bottom Action Bar */}
      <footer className="xl:hidden shrink-0 bg-white/95 backdrop-blur-md border-t border-gray-200 px-4 sm:px-6 py-3">
        <div className="max-w-4xl mx-auto grid grid-cols-2 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={onOpenMenuKotlinCode}
            className="h-11 sm:h-12 px-4 rounded-xl border border-gray-300 bg-white active:bg-gray-50 text-sm sm:text-base font-semibold text-gray-900 cursor-pointer whitespace-nowrap"
          >
            继续点餐
          </button>
          <button
            type="button"
            onClick={() => setPickupDialogCode('M048')}
            disabled={isEmpty}
            className="h-11 sm:h-12 px-4 rounded-xl bg-[#C83E32] active:bg-[#B23328] disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm sm:text-base font-semibold cursor-pointer whitespace-nowrap tabular-nums"
          >
            {isEmpty ? '去支付' : `去支付 · ¥${totalFormatted}`}
          </button>
        </div>
      </footer>

      {/* AlertDialog matching MainActivity.kt */}
      {pickupDialogCode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-[#07C160] text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </span>
              <div>
                <h3 className="text-base font-bold text-gray-950">
                  支付成功 · 取餐号 {pickupDialogCode}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  移动支付（微信、支付宝） · ¥{totalFormatted}
                </p>
              </div>
            </div>
            <p className="text-sm text-gray-600">
              {memberProfile
                ? `会员 ${memberProfile.name} 积分与消费记录已更新，Ming SOK 后厨制作中。`
                : 'Ming SOK 后厨制作中，请留意叫号。'}
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPickupDialogCode(null)}
                className="h-10 px-4 rounded-xl border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                保留商品
              </button>
              <button
                type="button"
                onClick={() => {
                  setPickupDialogCode(null);
                  setCartItems([]);
                }}
                className="h-10 px-5 rounded-xl bg-[#C83E32] hover:bg-[#B23328] text-white text-sm font-semibold cursor-pointer"
              >
                完成
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

