import React, { useEffect, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { CartItem, MenuItemDefinition } from '../types/order';
import { buildCartItemFromSelection, calculateItemUnitPriceCents, formatPrice } from '../utils/orderLogic';

interface DishCustomizeModalProps {
  dish: MenuItemDefinition | null;
  onClose: () => void;
  onConfirmAdd: (item: Omit<CartItem, 'lineId'>) => void;
}

export function DishCustomizeModal({
  dish,
  onClose,
  onConfirmAdd,
}: DishCustomizeModalProps) {
  const [selectedByGroup, setSelectedByGroup] = useState<Record<string, string[]>>({});
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!dish) return;
    const defaults: Record<string, string[]> = {};
    dish.optionGroups?.forEach((group) => {
      defaults[group.id] = [...group.defaultChoiceIds];
    });
    setSelectedByGroup(defaults);
    setQuantity(1);
    setNote('');
  }, [dish]);

  if (!dish) return null;

  const previewCartItem: CartItem = {
    lineId: 'preview',
    ...buildCartItemFromSelection(dish, selectedByGroup, quantity, note),
  };
  const unitPriceCents = calculateItemUnitPriceCents(previewCartItem);
  const totalPriceCents = unitPriceCents * quantity;

  const handleToggleChoice = (groupId: string, choiceId: string, multiSelect?: boolean) => {
    setSelectedByGroup((prev) => {
      const current = prev[groupId] ?? [];
      if (multiSelect) {
        const exists = current.includes(choiceId);
        return {
          ...prev,
          [groupId]: exists
            ? current.filter((id) => id !== choiceId)
            : [...current, choiceId],
        };
      }
      return {
        ...prev,
        [groupId]: [choiceId],
      };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const itemToAdd = buildCartItemFromSelection(dish, selectedByGroup, quantity, note);
    onConfirmAdd(itemToAdd);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-modal-title"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-gray-500">{dish.category}</p>
            <h2 id="customize-modal-title" className="text-lg font-bold text-gray-950 mt-0.5">
              {dish.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭规格选择"
            className="w-10 h-10 -mr-2 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-gray-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="px-6 py-5 overflow-y-auto space-y-6 flex-1">
            <p className="text-sm text-gray-600 leading-relaxed">{dish.description}</p>

            {dish.optionGroups?.map((group) => {
              const selectedIds = selectedByGroup[group.id] ?? [];
              return (
                <fieldset key={group.id} className="space-y-2.5">
                  <legend className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                    <span>{group.title}</span>
                    <span className="text-xs font-normal text-gray-500">
                      {group.multiSelect ? '可多选' : group.required ? '必选' : '可选'}
                    </span>
                  </legend>
                  <div className="grid grid-cols-1 gap-2">
                    {group.choices.map((choice) => {
                      const isSelected = selectedIds.includes(choice.id);
                      return (
                        <button
                          key={choice.id}
                          type="button"
                          onClick={() =>
                            handleToggleChoice(group.id, choice.id, group.multiSelect)
                          }
                          aria-pressed={isSelected}
                          className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                            isSelected
                              ? 'border-[#C83E32] bg-[#FDF3F2] text-gray-950'
                              : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                isSelected
                                  ? 'border-[#C83E32] bg-[#C83E32] text-white'
                                  : 'border-gray-300 bg-white'
                              }`}
                            >
                              {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            </span>
                            <span className="text-sm font-medium truncate">
                              {choice.label}
                            </span>
                          </div>
                          <span className="text-xs font-medium text-gray-600 tabular-nums shrink-0">
                            {choice.extraCents > 0
                              ? `+¥${formatPrice(choice.extraCents)}`
                              : '¥0.00'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              );
            })}

            <div>
              <label
                htmlFor="dish-note-input"
                className="block text-sm font-semibold text-gray-900 mb-2"
              >
                单品备注（选填）
              </label>
              <input
                id="dish-note-input"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={60}
                placeholder="例如：分装酱料、不要葱蒜"
                className="w-full h-11 px-3.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#C83E32]"
              />
            </div>
          </div>

          <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/80 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="减少添加份数"
                className="w-10 h-10 rounded-lg border border-gray-200 bg-white flex items-center justify-center text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center text-sm font-semibold tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="增加添加份数"
                className="w-10 h-10 rounded-lg border border-gray-200 bg-white flex items-center justify-center text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="submit"
              className="flex-1 h-11 px-5 rounded-xl bg-[#C83E32] hover:bg-[#B23328] text-white text-sm font-semibold transition-colors cursor-pointer tabular-nums"
            >
              加入清单 · ¥{formatPrice(totalPriceCents)}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
