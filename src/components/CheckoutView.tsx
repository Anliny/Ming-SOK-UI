import {
  Check,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  Smartphone,
  Trash2,
  Utensils,
  Wallet,
} from 'lucide-react';
import { CartItem, DiningMode, PaymentMethod } from '../types/order';
import {
  calculateCartSummary,
  calculateItemTotalCents,
  formatOptionText,
  formatPrice,
} from '../utils/orderLogic';

interface CheckoutViewProps {
  items: CartItem[];
  diningMode: DiningMode;
  tableNumber: string;
  paymentMethod: PaymentMethod;
  validationError: string | null;
  onChangeDiningMode: (mode: DiningMode) => void;
  onChangeTableNumber: (table: string) => void;
  onChangePaymentMethod: (method: PaymentMethod) => void;
  onUpdateQuantity: (lineId: string, delta: number) => void;
  onRemoveItem: (lineId: string) => void;
  onClearCart: () => void;
  onRestoreSample: () => void;
  onContinueOrdering: () => void;
  onProceedToPay: () => void;
}

export function CheckoutView({
  items,
  diningMode,
  tableNumber,
  paymentMethod,
  validationError,
  onChangeDiningMode,
  onChangeTableNumber,
  onChangePaymentMethod,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onRestoreSample,
  onContinueOrdering,
  onProceedToPay,
}: CheckoutViewProps) {
  const summary = calculateCartSummary(items);
  const isEmpty = items.length === 0;

  return (
    <main className="max-w-4xl xl:max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-28 xl:pb-12">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 xl:gap-8 items-start">
        {/* Left Column: Amount Summary Banner + Itemized Order List */}
        <section aria-label="订单金额与商品清单" className="xl:col-span-7 space-y-5">
          {/* Amount Due Summary Banner (clean replacement without billboard above) */}
          <div className="rounded-2xl bg-[#FDF2F0] border border-[#F3D7D3] px-5 py-4 sm:px-6 sm:py-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white border border-[#F5E0DC] flex items-center justify-center text-[#C83E32] shrink-0">
                <Wallet className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-medium text-[#7A5E5B]">应付金额</p>
                <p
                  data-testid="checkout-total-amount"
                  className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E192B] tabular-nums leading-tight mt-0.5"
                >
                  ¥{summary.totalFormatted}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 rounded-lg bg-white/85 border border-[#F5E0DC] flex items-center justify-center text-[#C83E32]">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <span
                data-testid="checkout-item-count"
                className="text-sm font-medium text-[#6B5451] tabular-nums whitespace-nowrap"
              >
                共 {summary.totalItemCount} 件商品
              </span>
            </div>
          </div>

          {/* Itemized List Card */}
          <div className="rounded-2xl bg-white border border-gray-200/90 overflow-hidden">
            <div className="px-5 py-4 sm:px-6 border-b border-gray-100 flex items-center justify-between gap-4">
              <div className="flex items-baseline gap-2.5">
                <h1 className="text-base font-semibold text-gray-950">商品清单</h1>
                <span className="text-xs text-gray-500 tabular-nums">
                  {summary.lineCount} 项明目
                </span>
              </div>

              {!isEmpty ? (
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-xs font-medium text-gray-500 hover:text-[#C83E32] transition-colors cursor-pointer py-1 px-2 -mr-2 rounded-md hover:bg-gray-50 whitespace-nowrap shrink-0"
                >
                  清空清单
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onRestoreSample}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C83E32] hover:text-[#A93127] cursor-pointer py-1 px-2 -mr-2 rounded-md hover:bg-[#FDF2F0] whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>恢复示例点餐</span>
                </button>
              )}
            </div>

            {isEmpty ? (
              <div className="px-6 py-14 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-gray-100 text-gray-400 flex items-center justify-center mx-auto">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="text-base font-semibold text-gray-900">当前清单暂无商品</p>
                  <p className="text-sm text-gray-500">
                    前往点餐菜单选择套餐、汉堡、汤品或饮品。
                  </p>
                </div>
                <div className="flex items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={onContinueOrdering}
                    className="h-11 px-5 rounded-xl bg-[#C83E32] hover:bg-[#B23328] text-white text-sm font-semibold cursor-pointer transition-colors"
                  >
                    去点餐菜单
                  </button>
                  <button
                    type="button"
                    onClick={onRestoreSample}
                    className="h-11 px-4 rounded-xl border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    恢复示例订单
                  </button>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-gray-100" data-testid="checkout-items-list">
                {items.map((item) => {
                  const lineTotalCents = calculateItemTotalCents(item);
                  return (
                    <li
                      key={item.lineId}
                      data-testid="checkout-item-row"
                      className="px-5 py-4 sm:px-6 sm:py-5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-4">
                        <div className="flex items-baseline justify-between gap-3 sm:block min-w-0 flex-1">
                          <div className="flex items-baseline gap-2 flex-wrap">
                            <h2 className="text-[15px] sm:text-base font-semibold text-gray-950">
                              {item.name}
                            </h2>
                            <span className="text-xs text-gray-400 whitespace-nowrap">
                              {item.category}
                            </span>
                          </div>
                          <span className="sm:hidden text-[15px] font-semibold text-[#C83E32] tabular-nums shrink-0">
                            {formatPrice(lineTotalCents)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 shrink-0">
                          {/* Quantity Stepper */}
                          <div className="inline-flex items-center rounded-lg border border-gray-200 bg-gray-50/70 p-0.5">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.lineId, -1)}
                              aria-label={`减少 ${item.name} 数量`}
                              className="w-8 h-8 rounded-md flex items-center justify-center text-gray-600 hover:bg-white hover:text-gray-950 transition-colors cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="min-w-[28px] text-center text-xs sm:text-sm font-semibold text-gray-900 tabular-nums">
                              x{item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.lineId, 1)}
                              aria-label={`增加 ${item.name} 数量`}
                              className="w-8 h-8 rounded-md flex items-center justify-center text-gray-600 hover:bg-white hover:text-gray-950 transition-colors cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="hidden sm:inline-block min-w-[64px] text-right text-base font-semibold text-[#C83E32] tabular-nums">
                            {formatPrice(lineTotalCents)}
                          </span>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.lineId)}
                            aria-label={`移除 ${item.name}`}
                            className="w-8 h-8 -mr-1.5 rounded-lg flex items-center justify-center text-gray-400 hover:text-[#C83E32] hover:bg-gray-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Sub-items breakdown for set meals */}
                      {item.subItems.length > 0 && (
                        <ul className="mt-3 pl-3.5 border-l border-gray-200 space-y-1.5">
                          {item.subItems.map((sub, idx) => {
                            const optText = formatOptionText(sub.options);
                            return (
                              <li
                                key={`${sub.id}-${idx}`}
                                className="flex items-baseline justify-between gap-3 text-xs sm:text-[13px]"
                              >
                                <div className="min-w-0 text-gray-600">
                                  <span className="text-gray-800">{sub.name}</span>
                                  {optText && (
                                    <span className="ml-1.5 text-[#C83E32]/90">
                                      ({optText})
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-4 shrink-0 text-gray-500 tabular-nums">
                                  <span>x{sub.quantity * item.quantity}</span>
                                  <span className="min-w-[44px] text-right">
                                    {formatPrice(sub.unitPriceCents * sub.quantity * item.quantity)}
                                  </span>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      )}

                      {item.note && (
                        <p className="mt-2.5 text-xs text-gray-500">
                          备注：{item.note}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        {/* Right Column: Sticky Dining Mode, Payment Method, and Primary Actions */}
        <aside aria-label="就餐与支付配置" className="xl:col-span-5 xl:sticky xl:top-20 space-y-5">
          {/* Dining Mode Card */}
          <section className="rounded-2xl bg-white border border-gray-200/90 p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-semibold text-gray-950">就餐方式</h2>

            <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="就餐方式">
              <button
                type="button"
                role="radio"
                aria-checked={diningMode === 'dine-in'}
                onClick={() => onChangeDiningMode('dine-in')}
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
                onClick={() => onChangeDiningMode('takeaway')}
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
                  onChange={(e) => onChangeTableNumber(e.target.value)}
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

          {/* Payment Method Card */}
          <section className="rounded-2xl bg-white border border-gray-200/90 p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-semibold text-gray-950">支付方式</h2>

            <div role="radiogroup" aria-label="支付方式">
              <button
                type="button"
                role="radio"
                aria-checked={paymentMethod === 'mobile'}
                onClick={() => onChangePaymentMethod('mobile')}
                className="w-full min-h-[60px] px-4 py-2.5 rounded-xl border border-[#07C160] bg-[#F2FBF6] flex items-center justify-between gap-3 transition-colors cursor-pointer"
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

          {validationError && (
            <div
              role="alert"
              className="rounded-xl bg-[#FDF2F0] border border-[#F3D7D3] px-4 py-3 text-xs font-medium text-[#B23328]"
            >
              {validationError}
            </div>
          )}

          {/* Desktop Action Card */}
          <div className="hidden xl:block rounded-2xl bg-white border border-gray-200/90 p-5 space-y-4">
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-gray-600">
                应付金额（共 {summary.totalItemCount} 件）
              </span>
              <span className="text-xl font-bold text-gray-950 tabular-nums">
                ¥{summary.totalFormatted}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onContinueOrdering}
                className="h-12 px-4 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-sm font-semibold text-gray-900 transition-colors cursor-pointer whitespace-nowrap"
              >
                继续点餐
              </button>
              <button
                type="button"
                onClick={onProceedToPay}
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
            onClick={onContinueOrdering}
            className="h-11 sm:h-13 px-4 rounded-xl border border-gray-300 bg-white active:bg-gray-50 text-sm sm:text-base font-semibold text-gray-900 cursor-pointer whitespace-nowrap"
          >
            继续点餐
          </button>
          <button
            type="button"
            onClick={onProceedToPay}
            disabled={isEmpty}
            className="h-11 sm:h-13 px-4 rounded-xl bg-[#C83E32] active:bg-[#B23328] disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm sm:text-base font-semibold cursor-pointer whitespace-nowrap tabular-nums"
          >
            {isEmpty ? '去支付' : `去支付 · ¥${summary.totalFormatted}`}
          </button>
        </div>
      </div>
    </main>
  );
}
