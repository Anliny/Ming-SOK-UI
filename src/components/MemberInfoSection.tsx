import { useRef } from 'react';
import {
  Briefcase,
  CheckCircle2,
  CreditCard,
  Landmark,
  QrCode,
  Search,
  UserRound,
  UserSearch,
  X,
} from 'lucide-react';
import {
  formatPriceCents,
  MemberLookupMode,
  MemberProfile,
} from '../utils/kotlinViewerLogic';

interface MemberInfoSectionProps {
  mode: MemberLookupMode;
  countryCode: string;
  query: string;
  errorMessage: string | null;
  memberProfile: MemberProfile | null;
  selectedCardId: string | null;
  selectedCouponId: string | null;
  useBalancePayment: boolean;
  balanceUsedCents: number;
  onChangeMode: (mode: MemberLookupMode) => void;
  onChangeCountryCode: (code: string) => void;
  onChangeQuery: (value: string) => void;
  onSubmitLookup: () => void;
  onClearQuery: () => void;
  onClearMember: () => void;
  onSelectCard: (cardId: string) => void;
  onToggleCoupon: (couponId: string) => void;
  onToggleBalancePayment: (enabled: boolean) => void;
}

const COUNTRY_CODES = ['+86', '+852', '+853', '+886'];

export function MemberInfoSection({
  mode,
  countryCode,
  query,
  errorMessage,
  memberProfile,
  selectedCardId,
  selectedCouponId,
  useBalancePayment,
  balanceUsedCents,
  onChangeMode,
  onChangeCountryCode,
  onChangeQuery,
  onSubmitLookup,
  onClearQuery,
  onClearMember,
  onSelectCard,
  onToggleCoupon,
  onToggleBalancePayment,
}: MemberInfoSectionProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedCard =
    memberProfile?.cards.find((c) => c.id === selectedCardId) ??
    memberProfile?.cards[0] ??
    null;

  const hasQuery = query.trim().length > 0;

  const handleActivateScanner = () => {
    onChangeMode('code');
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  };

  return (
    <section
      aria-label="会员信息"
      className="rounded-2xl bg-white border border-gray-200/90 p-4 sm:p-5 space-y-3.5"
    >
      {/* Header Row: 1. 会员信息 + 手机号/会员码 tabs + 等待识别/已识别 */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-1.5">
            <UserSearch className="w-4 h-4 text-[#C83E32] shrink-0" />
            <h2 className="text-[15px] font-semibold text-gray-950">
              1. 会员信息
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="会员查询方式"
            className="flex items-center gap-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'phone'}
              onClick={() => onChangeMode('phone')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'phone'
                  ? 'bg-[#FDF2F0] text-[#C83E32] font-semibold'
                  : 'bg-[#F1F1F3] text-gray-600 hover:bg-gray-200'
              }`}
            >
              手机号
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'code'}
              onClick={() => {
                onChangeMode('code');
                requestAnimationFrame(() => inputRef.current?.focus());
              }}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'code'
                  ? 'bg-[#FDF2F0] text-[#C83E32] font-semibold'
                  : 'bg-[#F1F1F3] text-gray-600 hover:bg-gray-200'
              }`}
            >
              会员码
            </button>
          </div>
        </div>

        <span
          data-testid="member-status-badge"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F3F3F5] text-xs font-medium text-gray-600 shrink-0"
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              memberProfile ? 'bg-[#07C160]' : 'bg-gray-400'
            }`}
          />
          <span>{memberProfile ? '已识别' : '等待识别'}</span>
        </span>
      </div>

      {/* Lookup Input Row */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmitLookup();
        }}
        className="flex items-center gap-2"
      >
        {mode === 'phone' && (
          <div className="shrink-0">
            <label htmlFor="member-country-code" className="sr-only">
              国家或地区区号
            </label>
            <select
              id="member-country-code"
              value={countryCode}
              onChange={(e) => onChangeCountryCode(e.target.value)}
              className="h-11 px-2.5 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-900 focus:outline-none focus:border-[#C83E32] cursor-pointer tabular-nums"
            >
              {COUNTRY_CODES.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </div>
        )}

        <div
          className={`flex-1 min-w-0 h-11 px-3 rounded-xl border bg-white flex items-center gap-2 transition-colors ${
            mode === 'code'
              ? 'border-[#C83E32]'
              : 'border-gray-300 focus-within:border-[#C83E32]'
          }`}
        >
          {mode === 'phone' ? (
            <Search className="w-4 h-4 text-gray-500 shrink-0" />
          ) : (
            <QrCode className="w-4 h-4 text-gray-700 shrink-0" />
          )}

          <label htmlFor="member-lookup-input" className="sr-only">
            {mode === 'phone' ? '会员手机号' : '会员码'}
          </label>
          <input
            ref={inputRef}
            id="member-lookup-input"
            type={mode === 'phone' ? 'tel' : 'text'}
            inputMode={mode === 'phone' ? 'tel' : 'text'}
            value={query}
            onChange={(e) => onChangeQuery(e.target.value)}
            placeholder={
              mode === 'phone' ? '请输入手机号' : '等待扫码枪扫描会员码'
            }
            className="flex-1 min-w-0 bg-transparent text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none tabular-nums"
          />

          {hasQuery && (
            <button
              type="button"
              onClick={onClearQuery}
              aria-label="清除输入内容"
              className="w-6 h-6 rounded-full hover:bg-gray-100 text-gray-500 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={!hasQuery}
          className={`h-11 px-4 sm:px-5 rounded-xl text-sm font-semibold transition-colors shrink-0 whitespace-nowrap ${
            hasQuery
              ? 'bg-[#C83E32] hover:bg-[#B23328] text-white cursor-pointer'
              : 'bg-[#E5E5E7] text-gray-400 cursor-not-allowed'
          }`}
        >
          精确识别
        </button>
      </form>

      {errorMessage && (
        <p role="alert" className="text-xs text-[#C83E32] font-medium">
          {errorMessage}
        </p>
      )}

      {/* Default State: Scan Member Card OR Identified State: Member Profile + Cards + Coupons + Balance */}
      {!memberProfile ? (
        <button
          type="button"
          onClick={handleActivateScanner}
          className="w-full rounded-xl border border-gray-200 bg-[#F3F3F5] hover:bg-[#ECECEE] py-5 px-4 flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <QrCode className="w-7 h-7 text-[#C83E32]" />
          <span className="text-sm font-semibold text-gray-900">
            扫码识别会员
          </span>
          <span className="text-xs text-gray-500">
            点击后使用扫码枪扫描会员码
          </span>
        </button>
      ) : (
        <div className="space-y-3.5 pt-0.5">
          {/* Member Identity Summary Bar */}
          <div className="rounded-xl bg-[#EFEFF1] px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#C83E32] text-white text-sm font-semibold flex items-center justify-center shrink-0">
                {memberProfile.name.slice(0, 1)}
              </div>
              <div className="min-w-0">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-gray-950">
                    {memberProfile.name}
                  </span>
                  <span className="text-xs text-gray-600 tabular-nums">
                    {memberProfile.countryCode} {memberProfile.maskedPhone}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  {memberProfile.memberTierTitle}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClearMember}
              aria-label="解除已识别会员"
              className="w-7 h-7 rounded-lg hover:bg-gray-200/80 text-gray-600 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 2. 选择会员卡 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="w-1 h-3.5 rounded-full bg-[#C83E32]" />
                <CreditCard className="w-3.5 h-3.5 text-[#C83E32]" />
                <h3 className="text-xs sm:text-sm font-semibold text-gray-900">
                  2. 选择会员卡
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-[#FDF2F0] text-[#C83E32] text-[11px] font-medium tabular-nums">
                {memberProfile.cards.length} 张
              </span>
            </div>

            <div
              role="radiogroup"
              aria-label="选择会员卡"
              className="grid grid-cols-2 gap-2.5"
            >
              {memberProfile.cards.map((card) => {
                const isSelected = selectedCard?.id === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onSelectCard(card.id)}
                    className={`text-left rounded-xl border p-2.5 space-y-1.5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#C83E32] bg-[#FDF2F0]'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <span
                        className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                          card.iconKind === 'personal'
                            ? 'bg-[#C83E32] text-white'
                            : 'bg-gray-600 text-white'
                        }`}
                      >
                        {card.iconKind === 'personal' ? (
                          <UserRound className="w-3.5 h-3.5" />
                        ) : (
                          <Briefcase className="w-3.5 h-3.5" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-[13px] font-semibold text-gray-950 truncate">
                          {card.name}
                        </p>
                        <p className="text-[11px] text-gray-500 truncate">
                          {card.cardTypeLabel} · {card.tierLabel}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-baseline justify-between gap-2 text-[11px] tabular-nums">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-bold text-[#C83E32]">
                          {card.discountLabel}
                        </span>
                        <span className="text-gray-600">
                          余额 {formatPriceCents(card.balanceCents)}
                        </span>
                      </div>
                      {card.points !== null && (
                        <span className="text-gray-600 shrink-0">
                          积分 {card.points}
                        </span>
                      )}
                    </div>

                    {card.validityLabel && (
                      <p className="text-[10px] text-gray-500 tabular-nums truncate">
                        有效期 {card.validityLabel}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. 优惠券 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="w-1 h-3.5 rounded-full bg-[#C83E32]" />
                <CheckCircle2 className="w-3.5 h-3.5 text-[#C83E32]" />
                <h3 className="text-xs sm:text-sm font-semibold text-gray-900">
                  3. 优惠券
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-[#FDF2F0] text-[#C83E32] text-[11px] font-medium tabular-nums">
                {memberProfile.couponTotalCount} 张
              </span>
            </div>

            <div
              data-testid="member-coupon-scroll"
              className="rounded-xl border border-gray-200 p-2 max-h-[144px] overflow-y-auto no-scrollbar overscroll-contain space-y-1.5"
            >
              {memberProfile.coupons.map((coupon) => {
                const isSelected = selectedCouponId === coupon.id;
                return (
                  <button
                    key={coupon.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onToggleCoupon(coupon.id)}
                    className={`w-full text-left rounded-xl border px-3 py-2 flex items-center gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#C83E32] bg-[#ECECEE]'
                        : 'border-gray-200 bg-white hover:bg-gray-50'
                    }`}
                  >
                    <div className="w-12 shrink-0 flex flex-col items-center justify-center text-center">
                      <span className="text-sm font-bold text-[#C83E32] leading-tight">
                        {coupon.badgeTitle}
                      </span>
                      <span className="mt-0.5 px-1.5 py-0.5 rounded bg-[#FDF2F0] text-[#C83E32] text-[10px] font-medium leading-none">
                        {coupon.badgeSubtitle}
                      </span>
                    </div>

                    <span className="w-px h-8 bg-gray-200 shrink-0" />

                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="text-xs font-semibold text-gray-950 truncate">
                        {coupon.title}
                      </p>
                      <p className="text-[11px] text-[#C83E32] font-medium">
                        {coupon.thresholdLabel}
                      </p>
                      <p className="text-[11px] text-gray-500 tabular-nums truncate">
                        {coupon.validityPeriod}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. 会员卡余额支付 */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5">
              <span className="w-1 h-3.5 rounded-full bg-[#C83E32]" />
              <Landmark className="w-3.5 h-3.5 text-[#C83E32]" />
              <h3 className="text-xs sm:text-sm font-semibold text-gray-900">
                4. 会员卡余额支付
              </h3>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Landmark className="w-4 h-4 text-[#C83E32] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-gray-950">
                    会员卡余额支付
                  </p>
                  <p
                    data-testid="member-balance-summary"
                    className="text-[11px] text-gray-500 tabular-nums mt-0.5"
                  >
                    可用 ¥{formatPriceCents(selectedCard?.balanceCents ?? 0)} · 本单使用 ¥
                    {formatPriceCents(balanceUsedCents)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={useBalancePayment}
                aria-label="会员卡余额支付"
                onClick={() => onToggleBalancePayment(!useBalancePayment)}
                className={`w-12 h-7 rounded-full p-0.5 transition-colors flex items-center shrink-0 cursor-pointer ${
                  useBalancePayment
                    ? 'bg-[#C83E32] justify-end'
                    : 'bg-[#E5E5E7] border border-gray-400/60 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-xs border border-gray-300/60 block" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
