import { useEffect, useState } from 'react';
import { CheckoutView } from './components/CheckoutView';
import { DishCustomizeModal } from './components/DishCustomizeModal';
import { KotlinCodeView } from './components/KotlinCodeView';
import { MenuView } from './components/MenuView';
import { OrderHistoryView } from './components/OrderHistoryView';
import { OrderTicketView } from './components/OrderTicketView';
import { PaymentModal } from './components/PaymentModal';
import { INITIAL_CART_ITEMS } from './data/menuData';
import {
  AppView,
  CartItem,
  CompletedOrder,
  DiningMode,
  MenuItemDefinition,
  PaymentMethod,
} from './types/order';
import {
  addCartItemToOrder,
  calculateCartSummary,
  generatePickupCode,
  removeCartItem,
  updateCartItemQuantity,
  validateCheckout,
} from './utils/orderLogic';
import { getPathForView, getViewFromPath, normalizePathname } from './utils/routeLogic';

const STORAGE_CART_KEY = 'ming_sok_cart_v1';
const STORAGE_HISTORY_KEY = 'ming_sok_orders_v1';

function loadSavedCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_CART_KEY);
    if (!raw) return INITIAL_CART_ITEMS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // ignore invalid localStorage data
  }
  return INITIAL_CART_ITEMS;
}

function loadSavedHistory(): CompletedOrder[] {
  try {
    const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // ignore invalid localStorage data
  }
  return [];
}

function getInitialView(): AppView {
  if (typeof window === 'undefined') return 'checkout';
  const parsed = getViewFromPath(window.location.pathname);
  return parsed === 'ticket' ? 'checkout' : parsed;
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>(getInitialView);
  const [cartItems, setCartItems] = useState<CartItem[]>(loadSavedCart);
  const [orderHistory, setOrderHistory] = useState<CompletedOrder[]>(loadSavedHistory);
  const [diningMode, setDiningMode] = useState<DiningMode>('dine-in');
  const [tableNumber, setTableNumber] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mobile');
  const [orderNote, setOrderNote] = useState<string>('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const [customizingDish, setCustomizingDish] = useState<MenuItemDefinition | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [latestOrder, setLatestOrder] = useState<CompletedOrder | null>(null);

  const navigateToView = (view: AppView) => {
    setActiveView(view);
    if (typeof window !== 'undefined') {
      const nextPath = getPathForView(view);
      if (normalizePathname(window.location.pathname) !== nextPath) {
        window.history.pushState(null, '', nextPath);
      }
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const targetPath = getPathForView(activeView);
    if (normalizePathname(window.location.pathname) !== targetPath) {
      window.history.replaceState(
        null,
        '',
        `${targetPath}${window.location.search}${window.location.hash}`
      );
    }
  }, [activeView]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      const nextView = getViewFromPath(window.location.pathname);
      if (nextView === 'ticket' && !latestOrder) {
        setActiveView('checkout');
        window.history.replaceState(null, '', getPathForView('checkout'));
        return;
      }
      setActiveView(nextView);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [latestOrder]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore storage quota errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(orderHistory));
    } catch {
      // ignore storage quota errors
    }
  }, [orderHistory]);

  const summary = calculateCartSummary(cartItems);

  const handleUpdateQuantity = (lineId: string, delta: number) => {
    setValidationError(null);
    setCartItems((prev) => updateCartItemQuantity(prev, lineId, delta));
  };

  const handleRemoveItem = (lineId: string) => {
    setValidationError(null);
    setCartItems((prev) => removeCartItem(prev, lineId));
  };

  const handleClearCart = () => {
    setValidationError(null);
    setCartItems([]);
  };

  const handleRestoreSample = () => {
    setValidationError(null);
    setCartItems(INITIAL_CART_ITEMS);
  };

  const handleAddItem = (newItem: Omit<CartItem, 'lineId'>) => {
    setValidationError(null);
    setCartItems((prev) => addCartItemToOrder(prev, newItem));
    setCustomizingDish(null);
  };

  const handleProceedToPay = () => {
    const check = validateCheckout({
      items: cartItems,
      diningMode,
      tableNumber,
      paymentMethod,
    });
    if (!check.valid) {
      setValidationError(check.error ?? '请检查订单信息。');
      return;
    }
    setValidationError(null);
    setIsPaymentModalOpen(true);
  };

  const handleConfirmPaid = () => {
    const currentSummary = calculateCartSummary(cartItems);
    const pickupCode = generatePickupCode(orderHistory.length);
    const newOrder: CompletedOrder = {
      orderId: `MS${Date.now().toString().slice(-8)}`,
      pickupCode,
      createdAt: new Date().toISOString(),
      diningMode,
      tableNumber: diningMode === 'dine-in' ? tableNumber.trim() : '',
      paymentMethod,
      items: cartItems,
      totalCents: currentSummary.totalCents,
      totalCount: currentSummary.totalItemCount,
      orderNote: orderNote.trim(),
    };

    setOrderHistory((prev) => [newOrder, ...prev]);
    setLatestOrder(newOrder);
    setCartItems([]);
    setOrderNote('');
    setIsPaymentModalOpen(false);
    navigateToView('ticket');
  };

  const handleReorder = (order: CompletedOrder) => {
    setCartItems(
      order.items.map((it, idx) => ({
        ...it,
        lineId: `reorder-${Date.now()}-${idx}`,
      }))
    );
    setDiningMode(order.diningMode);
    setTableNumber(order.tableNumber);
    setPaymentMethod('mobile');
    setOrderNote(order.orderNote);
    navigateToView('checkout');
  };

  return (
    <div className="min-h-screen bg-[#F6F6F7] text-gray-950">
      {activeView === 'checkout' && (
        <CheckoutView
          items={cartItems}
          diningMode={diningMode}
          tableNumber={tableNumber}
          paymentMethod={paymentMethod}
          validationError={validationError}
          onChangeDiningMode={(mode) => {
            setDiningMode(mode);
            setValidationError(null);
          }}
          onChangeTableNumber={(val) => {
            setTableNumber(val);
            setValidationError(null);
          }}
          onChangePaymentMethod={setPaymentMethod}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onClearCart={handleClearCart}
          onRestoreSample={handleRestoreSample}
          onContinueOrdering={() => navigateToView('menu')}
          onProceedToPay={handleProceedToPay}
        />
      )}

      {activeView === 'menu' && (
        <MenuView
          cartItems={cartItems}
          onQuickAdd={handleAddItem}
          onOpenCustomize={(dish) => setCustomizingDish(dish)}
          onGoToCheckout={() => navigateToView('checkout')}
        />
      )}

      {activeView === 'ticket' && latestOrder && (
        <OrderTicketView
          order={latestOrder}
          onStartNewOrder={() => navigateToView('menu')}
          onViewHistory={() => navigateToView('history')}
        />
      )}

      {activeView === 'history' && (
        <OrderHistoryView
          orders={orderHistory}
          onReorder={handleReorder}
          onGoToMenu={() => navigateToView('menu')}
        />
      )}

      {activeView === 'kotlin' && <KotlinCodeView />}

      <DishCustomizeModal
        dish={customizingDish}
        onClose={() => setCustomizingDish(null)}
        onConfirmAdd={handleAddItem}
      />

      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        onConfirmPaid={handleConfirmPaid}
        totalCents={summary.totalCents}
        totalItemCount={summary.totalItemCount}
        diningMode={diningMode}
        tableNumber={tableNumber}
        paymentMethod={paymentMethod}
      />
    </div>
  );
}
