import React from 'react';

export const PiggyBankBrandIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 44,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="piggyBodyGrad" x1="50" y1="28" x2="50" y2="78" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#22B55A" />
        <stop offset="100%" stopColor="#149A48" />
      </linearGradient>
    </defs>
    {/* Gold coin dropping into slot */}
    <circle cx="50" cy="22" r="13" fill="#F5B400" stroke="#D99400" strokeWidth="3" />
    <text
      x="50"
      y="26.5"
      textAnchor="middle"
      fill="#78350F"
      fontSize="12"
      fontWeight="800"
      fontFamily="sans-serif"
    >
      ₹
    </text>
    {/* Legs */}
    <rect x="28" y="68" width="14" height="18" rx="5" fill="#0D7C39" />
    <rect x="56" y="68" width="14" height="18" rx="5" fill="#0D7C39" />
    {/* Ear */}
    <path d="M28 36L24 21L40 30Z" fill="#0D7C39" />
    {/* Body */}
    <ellipse cx="50" cy="53" rx="34" ry="25" fill="url(#piggyBodyGrad)" />
    {/* Snout */}
    <rect x="9" y="44" width="14" height="18" rx="6" fill="#22B55A" />
    <circle cx="14" cy="50" r="1.6" fill="#0A2E16" />
    <circle cx="14" cy="56" r="1.6" fill="#0A2E16" />
    {/* Slot */}
    <rect x="40" y="31" width="20" height="4.5" rx="2.2" fill="#0D7C39" />
    {/* Eye */}
    <circle cx="28" cy="44" r="3.4" fill="#0A2E16" />
    <circle cx="27" cy="43" r="1.1" fill="#FFFFFF" />
  </svg>
);

export const WelcomePiggyIllustration: React.FC<{ className?: string }> = ({
  className = 'w-28 h-24',
}) => (
  <svg
    viewBox="0 0 112 104"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="pinkPigGrad" x1="56" y1="34" x2="56" y2="82" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FBC4CD" />
        <stop offset="100%" stopColor="#F6A6B2" />
      </linearGradient>
    </defs>

    {/* Subtle sparkle accents */}
    <circle cx="96" cy="24" r="4" fill="#FDE68A" fillOpacity="0.85" />
    <circle cx="18" cy="30" r="2.5" fill="#86EFAC" fillOpacity="0.85" />

    {/* Gold rupee coin */}
    <circle cx="57" cy="23" r="15" fill="#F5B400" />
    <circle cx="57" cy="23" r="11" stroke="#FDE68A" strokeWidth="2" />
    <text
      x="57"
      y="27.5"
      textAnchor="middle"
      fill="#78350F"
      fontSize="13"
      fontWeight="800"
      fontFamily="sans-serif"
    >
      ₹
    </text>

    {/* Piggy legs */}
    <rect x="31" y="75" width="14" height="17" rx="5" fill="#E58293" />
    <rect x="64" y="75" width="14" height="17" rx="5" fill="#E58293" />

    {/* Ear */}
    <path d="M33 41L31 26L47 35Z" fill="#E58293" />

    {/* Body */}
    <ellipse cx="56" cy="57" rx="40" ry="25" fill="url(#pinkPigGrad)" />

    {/* Snout */}
    <ellipse cx="14" cy="59" rx="9" ry="9" fill="#F79EAE" />
    <circle cx="11" cy="57" r="1.5" fill="#9D174D" fillOpacity="0.55" />
    <circle cx="11" cy="62" r="1.5" fill="#9D174D" fillOpacity="0.55" />

    {/* Coin slot */}
    <rect x="46" y="36" width="22" height="4.5" rx="2.2" fill="#9D174D" fillOpacity="0.45" />

    {/* Eye */}
    <circle cx="30" cy="49" r="3.6" fill="#1F2937" />
    <circle cx="29" cy="48" r="1.2" fill="#FFFFFF" />
  </svg>
);
