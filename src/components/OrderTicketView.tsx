import { CheckCircle2, PlusCircle, Receipt } from 'lucide-react';
import { CompletedOrder, PaymentMethod } from '../types/order';
import { calculateItemTotalCents, formatOptionText, formatPrice } from '../utils/orderLogic';

interface OrderTicketViewProps {
  order: CompletedOrder;
  onStartNewOrder: () => void;
  onViewHistory: () => void;
}

const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  mobile: '移动支付',
};

export function OrderTicketView({
  order,
  onStartNewOrder,
  onViewHistory,
}: OrderTicketViewProps) {
  const formattedTime = new Date(order.createdAt).toLocaleString('zh-CN', {
    hour12: false,
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <main className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="rounded-2xl bg-white border border-gray-200/90 overflow-hidden">
        {/* Ticket Header */}
        <div className="px-6 py-7 bg-[#F2FBF6] border-b border-[#D7F2E3] text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-[#07C160] text-white flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <p className="text-xs font-medium text-[#067A3D]">支付成功 · Ming SOK 制作中</p>
          <h1
            data-testid="ticket-pickup-code"
            className="text-4xl font-bold tracking-tight text-gray-950 tabular-nums"
          >
            取餐号 {order.pickupCode}
          </h1>
          <div className="flex items-center justify-center gap-2 text-xs text-gray-600 pt-1">
            <span>
              {order.diningMode === 'dine-in'
                ? order.tableNumber
                  ? `堂食 · 桌号 ${order.tableNumber}`
                  : '堂食'
                : '外带打包'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{PAYMENT_LABEL[order.paymentMethod] ?? '移动支付'}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formattedTime}</span>
          </div>
        </div>

        {/* Receipt Body */}
        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between text-xs text-gray-500 pb-3 border-b border-gray-100">
            <span className="inline-flex items-center gap-1.5 font-medium text-gray-700">
              <Receipt className="w-4 h-4 text-gray-400" />
              <span>订单编号：{order.orderId}</span>
            </span>
            <span className="tabular-nums">共 {order.totalCount} 件商品</span>
          </div>

          <ul className="space-y-3.5">
            {order.items.map((item) => (
              <li key={item.lineId} className="space-y-1">
                <div className="flex items-baseline justify-between gap-4 text-sm">
                  <span className="font-semibold text-gray-900">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-semibold text-gray-950 tabular-nums">
                    ¥{formatPrice(calculateItemTotalCents(item))}
                  </span>
                </div>
                {item.subItems.length > 0 && (
                  <ul className="pl-3 border-l border-gray-200 space-y-0.5 text-xs text-gray-500">
                    {item.subItems.map((sub, idx) => {
                      const opts = formatOptionText(sub.options);
                      return (
                        <li key={`${sub.id}-${idx}`} className="flex justify-between gap-2">
                          <span>
                            {sub.name}
                            {opts ? ` (${opts})` : ''}
                          </span>
                          <span className="tabular-nums">
                            ¥{formatPrice(sub.unitPriceCents * sub.quantity * item.quantity)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            ))}
          </ul>

          {order.orderNote && (
            <p className="text-xs text-gray-600 bg-gray-50 rounded-xl px-3.5 py-2.5 border border-gray-100">
              整单备注：{order.orderNote}
            </p>
          )}

          <div className="pt-4 border-t border-gray-100 flex items-baseline justify-between">
            <span className="text-sm font-medium text-gray-600">实付金额</span>
            <span className="text-2xl font-bold text-[#C83E32] tabular-nums">
              ¥{formatPrice(order.totalCents)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={onViewHistory}
              className="h-11 px-4 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-sm font-semibold text-gray-900 cursor-pointer"
            >
              查看历史订单
            </button>
            <button
              type="button"
              onClick={onStartNewOrder}
              className="h-11 px-4 rounded-xl bg-[#C83E32] hover:bg-[#B23328] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>开始新订单</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
