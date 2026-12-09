import { MenuItemDefinition } from '../types/order';

interface DishIllustrationProps {
  tone: MenuItemDefinition['visualTone'];
  title: string;
}

export function DishIllustration({ tone, title }: DishIllustrationProps) {
  const palette: Record<
    MenuItemDefinition['visualTone'],
    { bg: string; accent: string; sub: string }
  > = {
    steak: {
      bg: 'from-[#F9F4F2] to-[#F2E7E4]',
      accent: '#C83E32',
      sub: '#78350F',
    },
    burger: {
      bg: 'from-[#FAF6EE] to-[#F3E9D8]',
      accent: '#B45309',
      sub: '#7C2D12',
    },
    soup: {
      bg: 'from-[#F5F6F4] to-[#EAECE8]',
      accent: '#4D7C0F',
      sub: '#3F6212',
    },
    dessert: {
      bg: 'from-[#F7F4F6] to-[#EDE6EB]',
      accent: '#9D174D',
      sub: '#500724',
    },
    drink: {
      bg: 'from-[#FDF2F4] to-[#F8E3E7]',
      accent: '#BE123C',
      sub: '#881337',
    },
    side: {
      bg: 'from-[#FAF7F0] to-[#F0EAD8]',
      accent: '#A16207',
      sub: '#713F12',
    },
  };

  const style = palette[tone];

  return (
    <div
      className={`w-full aspect-[16/10] rounded-xl bg-gradient-to-br ${style.bg} flex items-center justify-center relative overflow-hidden border border-black/[0.04]`}
      role="img"
      aria-label={title}
    >
      <svg
        viewBox="0 0 120 80"
        className="w-28 h-20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Minimalist architectural plate */}
        <ellipse cx="60" cy="48" rx="42" ry="18" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
        <ellipse cx="60" cy="48" rx="30" ry="11" stroke="#F3F4F6" strokeWidth="1" />

        {tone === 'steak' && (
          <>
            <path
              d="M36 45C36 37 47 33 62 34C77 35 84 41 82 48C80 54 68 57 54 56C41 55 36 51 36 45Z"
              fill={style.accent}
              fillOpacity="0.88"
            />
            <path d="M46 41L56 50M55 38L66 49M65 38L74 47" stroke="#FDF2F2" strokeWidth="1.6" strokeLinecap="round" opacity="0.65" />
            <circle cx="78" cy="39" r="3.5" fill="#15803D" fillOpacity="0.8" />
          </>
        )}

        {tone === 'burger' && (
          <>
            <path d="M38 42C38 30 82 30 82 42H38Z" fill="#D97706" fillOpacity="0.85" />
            <rect x="36" y="43" width="48" height="5" rx="2.5" fill="#78350F" />
            <path d="M37 48H83L79 52H41L37 48Z" fill="#FACC15" />
            <rect x="39" y="52" width="42" height="5" rx="2.5" fill="#B45309" fillOpacity="0.85" />
          </>
        )}

        {tone === 'soup' && (
          <>
            <path d="M35 42H85C83 54 74 59 60 59C46 59 37 54 35 42Z" fill="#FFFFFF" stroke="#D1D5DB" strokeWidth="1.5" />
            <ellipse cx="60" cy="42" rx="22" ry="6" fill={style.accent} fillOpacity="0.22" />
            <path d="M52 33C52 29 55 29 55 25M62 31C62 27 65 27 65 23" stroke="#9CA3AF" strokeWidth="1.4" strokeLinecap="round" />
          </>
        )}

        {tone === 'dessert' && (
          <>
            <rect x="42" y="34" width="36" height="20" rx="4" fill="#FDE68A" />
            <rect x="42" y="34" width="36" height="6" rx="2" fill={style.sub} fillOpacity="0.85" />
            <rect x="42" y="44" width="36" height="3" fill={style.sub} fillOpacity="0.4" />
            <circle cx="60" cy="30" r="3.5" fill={style.accent} />
          </>
        )}

        {tone === 'drink' && (
          <>
            <path d="M46 28H74L70 56C70 58 68 59 66 59H54C52 59 50 58 50 56L46 28Z" fill={style.accent} fillOpacity="0.2" stroke={style.accent} strokeWidth="1.5" />
            <path d="M48 36H72L70 55H50L48 36Z" fill={style.accent} fillOpacity="0.65" />
            <path d="M64 20L59 42" stroke="#374151" strokeWidth="2" strokeLinecap="round" />
          </>
        )}

        {tone === 'side' && (
          <>
            <rect x="44" y="32" width="6" height="22" rx="2" transform="rotate(-10 44 32)" fill="#EAB308" />
            <rect x="54" y="29" width="6" height="24" rx="2" fill="#FACC15" />
            <rect x="64" y="31" width="6" height="22" rx="2" transform="rotate(9 64 31)" fill="#CA8A04" />
          </>
        )}
      </svg>
    </div>
  );
}
