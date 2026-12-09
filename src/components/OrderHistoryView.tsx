import { Receipt, RotateCcw } from 'lucide-react';
import { CompletedOrder, PaymentMethod } from '../types/order';
import { formatPrice } from '../utils/orderLogic';

interface OrderHistoryViewProps {
  orders: CompletedOrder[];
  onReorder: (order: CompletedOrder) => void;
  onGoToMenu: () => void;
}

const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  mobile: '移动支付',
};

export function OrderHistoryView({
  orders,
  onReorder,
  onGoToMenu,
}: OrderHistoryViewProps) {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-950">历史订单</h1>
        <p className="text-sm text-gray-500 mt-1">
          已提交的 Ming SOK 订单记录，支持一键再来一单。
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl bg-white border border-gray-200 py-14 px-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-gray-100 text-gray-400 flex items-center justify-center mx-auto">
            <Receipt className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <p className="text-base font-semibold text-gray-900">暂无已支付订单</p>
            <p className="text-sm text-gray-500">
              完成一次结算支付后，订单票据将自动保存于此。
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToMenu}
            className="h-11 px-5 rounded-xl bg-[#C83E32] hover:bg-[#B23328] text-white text-sm font-semibold cursor-pointer"
          >
            前往点餐
          </button>
        </div>
      ) : (
        <ul className="space-y-4" data-testid="order-history-list">
          {orders.map((order) => {
            const timeLabel = new Date(order.createdAt).toLocaleString('zh-CN', {
              hour12: false,
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <li
                key={order.orderId}
                className="rounded-2xl bg-white border border-gray-200/90 p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-base font-bold text-gray-950 tabular-nums">
                      取餐号 {order.pickupCode}
                    </span>
                    <span className="text-xs text-gray-400" aria-hidden="true">·</span>
                    <span className="text-xs text-gray-600">
                      {order.diningMode === 'dine-in'
                        ? order.tableNumber
                          ? `堂食 · 桌号 ${order.tableNumber}`
                          : '堂食'
                        : '外带'}
                    </span>
                    <span className="text-xs text-gray-400" aria-hidden="true">·</span>
                    <span className="text-xs text-gray-600">
                      {PAYMENT_LABEL[order.paymentMethod] ?? '移动支付'}
                    </span>
                  </div>

                  <span className="text-xs text-gray-500 tabular-nums">{timeLabel}</span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="text-sm text-gray-700 space-y-1">
                    <p className="font-medium text-gray-900">
                      {order.items.map((it) => `${it.name} ×${it.quantity}`).join('、')}
                    </p>
                    <p className="text-xs text-gray-500 tabular-nums">
                      订单号 {order.orderId} · 共 {order.totalCount} 件商品
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                    <span className="text-lg font-bold text-[#C83E32] tabular-nums">
                      ¥{formatPrice(order.totalCents)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onReorder(order)}
                      className="h-10 px-4 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-900 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>再来一单</span>
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
