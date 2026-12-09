import { useMemo, useState } from 'react';
import { ArrowRight, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { MENU_CATALOG, MENU_CATEGORIES } from '../data/menuData';
import { CartItem, MenuCategory, MenuItemDefinition } from '../types/order';
import { buildCartItemFromSelection, calculateCartSummary, formatPrice } from '../utils/orderLogic';
import { DishIllustration } from './DishIllustration';

interface MenuViewProps {
  cartItems: CartItem[];
  onQuickAdd: (item: Omit<CartItem, 'lineId'>) => void;
  onOpenCustomize: (dish: MenuItemDefinition) => void;
  onGoToCheckout: () => void;
}

export function MenuView({
  cartItems,
  onQuickAdd,
  onOpenCustomize,
  onGoToCheckout,
}: MenuViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>('全部');
  const [searchQuery, setSearchQuery] = useState('');
  const [recentAddedId, setRecentAddedId] = useState<string | null>(null);

  const summary = calculateCartSummary(cartItems);

  const filteredMenu = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return MENU_CATALOG.filter((dish) => {
      const matchesCat =
        selectedCategory === '全部' || dish.category === selectedCategory;
      const matchesSearch =
        !query ||
        dish.name.toLowerCase().includes(query) ||
        dish.description.toLowerCase().includes(query);
      return matchesCat && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const handleDishAction = (dish: MenuItemDefinition) => {
    if (dish.optionGroups && dish.optionGroups.length > 0) {
      onOpenCustomize(dish);
      return;
    }
    const item = buildCartItemFromSelection(dish, {}, 1);
    onQuickAdd(item);
    setRecentAddedId(dish.id);
    window.setTimeout(() => {
      setRecentAddedId((prev) => (prev === dish.id ? null : prev));
    }, 900);
  };

  const countInCartForDish = (menuId: string) =>
    cartItems
      .filter((item) => item.menuId === menuId)
      .reduce((sum, item) => sum + item.quantity, 0);

  return (
    <main className="max-w-4xl xl:max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-28 xl:pb-12 space-y-6">
      {/* Toolbar: Title, Search, and Category Filter */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-950">
            点餐菜单
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Ming SOK 现点现制 · 选择餐品或定制套餐规格
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search
              className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="menu-search-input" className="sr-only">
              搜索菜品
            </label>
            <input
              id="menu-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索菜品名称或口味..."
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#C83E32]"
            />
          </div>

          <button
            type="button"
            onClick={onGoToCheckout}
            className="hidden xl:inline-flex items-center gap-2 h-11 px-4 rounded-xl bg-gray-950 hover:bg-gray-800 text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            <span>返回结算 · ¥{summary.totalFormatted} ({summary.totalItemCount})</span>
          </button>
        </div>
      </div>

      {/* Category Filter Segmented Bar */}
      <div
        role="tablist"
        aria-label="菜品分类"
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        {MENU_CATEGORIES.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedCategory(category)}
              className={`h-10 px-4 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-gray-950 text-white'
                  : 'bg-white border border-gray-200 text-gray-700 hover:border-gray-300'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Dish Grid */}
      {filteredMenu.length === 0 ? (
        <div className="rounded-2xl bg-white border border-gray-200 py-14 px-6 text-center space-y-3">
          <p className="text-base font-semibold text-gray-900">未找到匹配菜品</p>
          <p className="text-sm text-gray-500">请尝试更换关键词或切换全部分类。</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('全部');
              setSearchQuery('');
            }}
            className="h-10 px-4 rounded-xl border border-gray-300 bg-white text-sm font-medium text-gray-800 hover:bg-gray-50 cursor-pointer"
          >
            查看全部菜品
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMenu.map((dish) => {
            const hasOptions = Boolean(dish.optionGroups && dish.optionGroups.length > 0);
            const inCartQty = countInCartForDish(dish.id);
            const isJustAdded = recentAddedId === dish.id;

            return (
              <article
                key={dish.id}
                className="rounded-2xl bg-white border border-gray-200/90 p-4 flex flex-col justify-between transition-shadow hover:shadow-sm"
              >
                <div>
                  <DishIllustration tone={dish.visualTone} title={dish.name} />
                  <div className="mt-4 flex items-center justify-between gap-2 text-xs text-gray-500">
                    <span>{dish.category}</span>
                    {inCartQty > 0 && (
                      <span className="font-semibold text-[#C83E32] tabular-nums">
                        已选 {inCartQty} 份
                      </span>
                    )}
                  </div>
                  <h2 className="text-base font-semibold text-gray-950 mt-1">
                    {dish.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1.5 leading-relaxed line-clamp-2">
                    {dish.description}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between gap-3">
                  <span className="text-lg font-bold text-gray-950 tabular-nums">
                    ¥{formatPrice(dish.basePriceCents)}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleDishAction(dish)}
                    className={`h-10 px-4 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isJustAdded
                        ? 'bg-[#07C160] text-white'
                        : 'bg-[#C83E32] hover:bg-[#B23328] text-white'
                    }`}
                  >
                    {hasOptions ? (
                      <>
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>选规格</span>
                      </>
                    ) : isJustAdded ? (
                      <span>已加入</span>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        <span>加入清单</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Portrait Kiosk & Mobile Sticky Bottom Checkout Bar */}
      <div className="xl:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-gray-200 px-4 sm:px-6 py-3">
        <button
          type="button"
          onClick={onGoToCheckout}
          className="max-w-4xl mx-auto w-full h-11 sm:h-13 px-5 rounded-xl bg-gray-950 text-white text-sm sm:text-base font-semibold flex items-center justify-between cursor-pointer tabular-nums"
        >
          <span>共 {summary.totalItemCount} 件商品 · ¥{summary.totalFormatted}</span>
          <span className="inline-flex items-center gap-1">
            <span>去结算</span>
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>
      </div>
    </main>
  );
}
