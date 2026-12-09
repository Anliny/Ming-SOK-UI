import { AppView } from '../types/order';
import { formatPrice } from '../utils/orderLogic';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  totalItemCount: number;
  totalCents: number;
  historyCount: number;
}

export function Header({
  activeView,
  onNavigate,
  totalItemCount,
  totalCents,
  historyCount,
}: HeaderProps) {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'checkout', label: '结算确认' },
    { id: 'menu', label: '点餐菜单' },
    { id: 'history', label: historyCount > 0 ? `历史订单 (${historyCount})` : '历史订单' },
    { id: 'kotlin', label: 'Kotlin UI' },
  ];

  const handlePrimaryAction = () => {
    if (activeView === 'menu') {
      onNavigate('checkout');
    } else {
      onNavigate('menu');
    }
  };

  return (
    <header className="xl:sticky xl:top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-gray-200/90">
      <div className="max-w-4xl xl:max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('checkout')}
          className="text-lg font-bold tracking-tight text-gray-950 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83E32] rounded-sm"
        >
          Ming SOK
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="主导航"
          className="flex items-center gap-4 sm:gap-7 overflow-x-auto"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1.5 text-[13px] sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83E32] ${
                  isActive
                    ? 'text-[#C83E32]'
                    : 'text-gray-600 hover:text-gray-950'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#C83E32]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="hidden sm:flex items-center shrink-0">
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer bg-gray-950 text-white hover:bg-gray-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-950 tabular-nums"
          >
            {activeView === 'menu'
              ? `去结算 · ¥${formatPrice(totalCents)} (${totalItemCount})`
              : '继续点餐'}
          </button>
        </div>
      </div>
    </header>
  );
}
