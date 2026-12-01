import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showWordmark = true,
}) => {
  const iconDim =
    size === 'lg' ? 'w-16 h-16' : size === 'md' ? 'w-9 h-9' : 'w-8 h-8';
  const textSize =
    size === 'lg'
      ? 'text-3xl sm:text-4xl tracking-tight'
      : size === 'md'
        ? 'text-lg tracking-tight'
        : 'text-base tracking-tight';

  return (
    <div className="inline-flex items-center gap-3 select-none shrink-0">
      <div className={`relative ${iconDim} shrink-0`}>
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-[0_4px_16px_rgba(56,189,248,0.28)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="manaGradOuter"
              x1="6"
              y1="6"
              x2="58"
              y2="58"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="50%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
            <linearGradient
              id="manaGradInner"
              x1="18"
              y1="14"
              x2="46"
              y2="50"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="55%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#A78BFA" />
            </linearGradient>
          </defs>
          {/* Midnight octagon shield */}
          <rect
            x="4"
            y="4"
            width="56"
            height="56"
            rx="16"
            fill="#091026"
            stroke="url(#manaGradOuter)"
            strokeWidth="2.5"
          />
          {/* Geometric M / Compass Prism */}
          <path
            d="M17 44V21L32 35L47 21V44"
            stroke="url(#manaGradInner)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Crown diamond point */}
          <path
            d="M32 13L36.5 19.5L32 26L27.5 19.5L32 13Z"
            fill="url(#manaGradOuter)"
          />
          {/* Base reflection line */}
          <path
            d="M23 47H41"
            stroke="#38BDF8"
            strokeOpacity="0.65"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {showWordmark && (
        <span
          className={`font-display font-extrabold whitespace-nowrap text-white ${textSize}`}
        >
          MANA{' '}
          <span className="bg-gradient-to-r from-sky-400 via-blue-400 to-violet-400 bg-clip-text text-transparent">
            ENTELO
          </span>
        </span>
      )}
    </div>
  );
};
