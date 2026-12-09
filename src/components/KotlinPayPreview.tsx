import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  Smartphone,
  Trash2,
  Utensils,
  Wallet,
} from 'lucide-react';
import {
  calculateCartTotals,
  calculateItemLineTotalCents,
  formatPriceCents,
  INITIAL_KOTLIN_CART,
  KotlinCartItem,
} from '../utils/kotlinViewerLogic';

interface KotlinPayPreviewProps {
  onOpenMenuKotlinCode: () => void;
}

/**
 * 1:1 Web preview of app/src/main/java/com/mingsok/ui/screens/CheckoutScreen.kt
 * Calibrated for 1080x1920 portrait Ming SOK kiosk terminals (/pay).
 */
export function KotlinPayPreview({ onOpenMenuKotlinCode }: KotlinPayPreviewProps) {
  const [cartItems, setCartItems] = useState<KotlinCartItem[]>(INITIAL_KOTLIN_CART);
  const [diningMode, setDiningMode] = useState<'dine-in' | 'takeaway'>('dine-in');
  const [tableNumber, setTableNumber] = useState('');
  const [pickupDialogCode, setPickupDialogCode] = useState<string | null>(null);

  const { totalCents, totalCount } = calculateCartTotals(cartItems);
  const totalFormatted = formatPriceCents(totalCents);
  const isEmpty = cartItems.length === 0;

  const handleUpdateQty = (lineId: string, delta: number) => {
    setCartItems((prev) =>
      prev.flatMap((item) => {
        if (item.lineId !== lineId) return [item];
        const nextQty = item.quantity + delta;
        return nextQty <= 0 ? [] : [{ ...item, quantity: nextQty }];
      })
    );
  };

  const handleRemove = (lineId: string) => {
    setCartItems((prev) => prev.filter((item) => item.lineId !== lineId));
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-6 pb-28 xl:pb-14">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 xl:gap-8 items-start">
        {/* Left Column: Amount Summary & Item List */}
        <section aria-label="订单金额与商品清单" className="xl:col-span-7 space-y-5">
          {/* AmountSummaryCard */}
          <div className="rounded-2xl bg-[#FDF2F0] border border-[#F3D7D3] px-5 py-4 sm:px-6 sm:py-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white border border-[#F5E0DC] flex items-center justify-center shrink-0">
                <Wallet className="w-5 h-5 sm:w-6 sm:h-6 text-[#C83E32]" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#7A5E5B]">应付金额</p>
                <p
                  data-testid="amount-total"
                  className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E192B] tabular-nums leading-tight"
                >
                  ¥{totalFormatted}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <span className="w-9 h-9 rounded-lg bg-white/90 border border-[#F5E0DC] flex items-center justify-center">
                <ShoppingBag className="w-4 h-4 text-[#C83E32]" />
              </span>
              <span className="text-xs sm:text-sm font-medium text-[#6B5451] tabular-nums">
                共{totalCount}件商品
              </span>
            </div>
          </div>

          {/* ItemListSection */}
          <div className="rounded-2xl bg-white border border-gray-200/90 overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-gray-100 flex items-center justify-between gap-4">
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
              <div className="py-14 px-6 text-center space-y-3">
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
              <ul className="divide-y divide-gray-100">
                {cartItems.map((item) => {
                  const lineTotalFormatted = formatPriceCents(
                    calculateItemLineTotalCents(item)
                  );
                  return (
                    <li key={item.lineId} className="px-5 sm:px-6 py-4 sm:py-5 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                        <div className="flex items-baseline justify-between gap-2 min-w-0">
                          <div className="flex items-baseline gap-2 min-w-0">
                            <h2 className="text-[15px] font-semibold text-gray-950 truncate">
                              {item.name}
                            </h2>
                            <span className="text-xs text-gray-400 shrink-0">
                              {item.category}
                            </span>
                          </div>
                          <span className="sm:hidden text-[15px] font-semibold text-[#C83E32] tabular-nums shrink-0">
                            {lineTotalFormatted}
                          </span>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                          <div className="inline-flex items-center rounded-lg border border-gray-200 bg-gray-50/70">
                            <button
                              type="button"
                              onClick={() => handleUpdateQty(item.lineId, -1)}
                              aria-label={`减少 ${item.name} 数量`}
                              className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-gray-950 cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="min-w-7 text-center text-xs font-semibold text-gray-900 tabular-nums">
                              x{item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleUpdateQty(item.lineId, 1)}
                              aria-label={`增加 ${item.name} 数量`}
                              className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-gray-950 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="hidden sm:inline-block min-w-[60px] text-right text-[15px] font-semibold text-[#C83E32] tabular-nums">
                            {lineTotalFormatted}
                          </span>

                          <button
                            type="button"
                            onClick={() => handleRemove(item.lineId)}
                            aria-label={`移除 ${item.name}`}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-[#C83E32] hover:bg-[#FDF2F0] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {item.subItems.length > 0 && (
                        <ul className="pl-3.5 border-l border-gray-200 space-y-1.5">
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
                                  <span className="min-w-[40px] text-right">{subTotal}</span>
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

        {/* Right Column: Dining Mode, Payment Method, Actions */}
        <aside aria-label="就餐与支付配置" className="xl:col-span-5 xl:sticky xl:top-6 space-y-5">
          {/* DiningModeCard */}
          <section className="rounded-2xl bg-white border border-gray-200/90 p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-semibold text-gray-950">就餐方式</h2>

            <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="就餐方式">
              <button
                type="button"
                role="radio"
                aria-checked={diningMode === 'dine-in'}
                onClick={() => setDiningMode('dine-in')}
                className={`min-h-[48px] px-4 rounded-xl border flex items-center justify-center gap-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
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
                className={`min-h-[48px] px-4 rounded-xl border flex items-center justify-center gap-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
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
                  className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#C83E32]"
                />
              </div>
            ) : (
              <p className="text-xs text-gray-600 bg-gray-50 rounded-xl px-4 py-3 border border-gray-100">
                外带打包出餐 · 支付完成后凭取餐号于 Ming SOK 取餐台领取。
              </p>
            )}
          </section>

          {/* PaymentMethodCard */}
          <section className="rounded-2xl bg-white border border-gray-200/90 p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-semibold text-gray-950">支付方式</h2>

            <div role="radiogroup" aria-label="支付方式">
              <button
                type="button"
                role="radio"
                aria-checked="true"
                className="w-full min-h-[60px] px-4 py-2.5 rounded-xl border border-[#07C160] bg-[#F2FBF6] flex items-center justify-between gap-3 cursor-pointer"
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
      </div>

      {/* Portrait Kiosk (1080x1920) & Mobile Sticky Bottom Action Bar */}
      <div className="xl:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-gray-200 px-4 sm:px-6 py-3">
        <div className="max-w-4xl mx-auto grid grid-cols-2 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={onOpenMenuKotlinCode}
            className="h-11 sm:h-13 px-4 rounded-xl border border-gray-300 bg-white active:bg-gray-50 text-sm sm:text-base font-semibold text-gray-900 cursor-pointer whitespace-nowrap"
          >
            继续点餐
          </button>
          <button
            type="button"
            onClick={() => setPickupDialogCode('M048')}
            disabled={isEmpty}
            className="h-11 sm:h-13 px-4 rounded-xl bg-[#C83E32] active:bg-[#B23328] disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm sm:text-base font-semibold cursor-pointer whitespace-nowrap tabular-nums"
          >
            {isEmpty ? '去支付' : `去支付 · ¥${totalFormatted}`}
          </button>
        </div>
      </div>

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
            <p className="text-sm text-gray-600">Ming SOK 后厨制作中，请留意叫号。</p>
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
    </main>
  );
}
