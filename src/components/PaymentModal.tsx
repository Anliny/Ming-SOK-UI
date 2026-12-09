import { CheckCircle2, QrCode, Smartphone, X } from 'lucide-react';
import { DiningMode, PaymentMethod } from '../types/order';
import { formatPrice } from '../utils/orderLogic';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmPaid: () => void;
  totalCents: number;
  totalItemCount: number;
  diningMode: DiningMode;
  tableNumber: string;
  paymentMethod: PaymentMethod;
}

const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  mobile: '移动支付',
};

export function PaymentModal({
  isOpen,
  onClose,
  onConfirmPaid,
  totalCents,
  totalItemCount,
  diningMode,
  tableNumber,
  paymentMethod,
}: PaymentModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
    >
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 id="payment-modal-title" className="text-base font-bold text-gray-950">
            确认支付 · Ming SOK
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="取消支付"
            className="w-10 h-10 -mr-2 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-gray-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="text-center py-3 rounded-xl bg-gray-50 border border-gray-100">
            <p className="text-xs text-gray-500">应付金额（共 {totalItemCount} 件商品）</p>
            <p className="text-3xl font-bold text-gray-950 mt-1 tabular-nums">
              ¥{formatPrice(totalCents)}
            </p>
            <p className="text-xs text-gray-600 mt-1.5">
              {diningMode === 'dine-in'
                ? tableNumber.trim()
                  ? `堂食 · 桌号 ${tableNumber.trim()}`
                  : '堂食 · 未填桌号（出餐后叫号）'
                : '外带 · 凭取餐号自提'}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 bg-[#07C160]/10 text-[#07C160]">
              <QrCode className="w-6 h-6" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-gray-950">
                {PAYMENT_LABEL[paymentMethod] ?? '移动支付'}
              </p>
              <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                <Smartphone className="w-3.5 h-3.5 shrink-0" />
                <span>微信、支付宝 · 扫码确认扣款后点击下方完成</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-11 rounded-xl border border-gray-300 bg-white text-sm font-semibold text-gray-800 hover:bg-gray-50 cursor-pointer"
            >
              返回修改
            </button>
            <button
              type="button"
              onClick={onConfirmPaid}
              className="flex-1 h-11 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer transition-colors bg-[#07C160] hover:bg-[#06AE56]"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>确认已完成支付</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
