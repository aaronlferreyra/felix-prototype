import React from 'react';

export function FelixAvatar({ size = 40 }: { size?: number }) {
  return (
    <div
      className="relative shrink-0 select-none"
      style={{ width: size, height: size }}
    >
      <div className="w-full h-full rounded-full bg-[#0EF5E6] flex items-center justify-center shadow-sm">
        <svg
          viewBox="0 0 36 36"
          className="w-[62%] h-[62%]"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M11 8.5C11 7.67157 11.6716 7 12.5 7H25.5C26.3284 7 27 7.67157 27 8.5V11.5C27 12.3284 26.3284 13 25.5 13H17.5V16.5H23.5C24.3284 16.5 25 17.1716 25 18V20.5C25 21.3284 24.3284 22 23.5 22H17.5V27.5C17.5 28.3284 16.8284 29 16 29H12.5C11.6716 29 11 28.3284 11 27.5V8.5Z"
            fill="#05281F"
          />
          <circle cx="14.5" cy="9.5" r="2.2" fill="#05281F" />
        </svg>
      </div>
      <span
        className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#1C2428] border border-[#2C363C] flex items-center justify-center"
        aria-hidden="true"
      >
        <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 text-white" fill="none">
          <path
            d="M4.5 3L7.5 6L4.5 9"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </div>
  );
}

export function FelixWordmark({
  className = 'text-[#05281F]',
}: {
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center font-display font-extrabold tracking-[-0.04em] text-[26px] leading-none select-none ${className}`}
      aria-label="Félix"
    >
      <span>F</span>
      <span className="relative inline-block">
        e
        <span
          className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-2 h-1 bg-current -rotate-12 rounded-full"
          aria-hidden="true"
        />
      </span>
      <span>lix</span>
    </span>
  );
}

export function PaymentLinkIllustration() {
  return (
    <div className="w-full h-36 bg-[#EAE8E1] rounded-t-xl flex items-center justify-center overflow-hidden px-4 pt-3 pb-2">
      <svg
        viewBox="0 0 280 125"
        className="w-full max-w-[250px] h-full"
        fill="none"
        aria-hidden="true"
      >
        {/* Left cyan card */}
        <g transform="translate(24, 14) skewY(-8)">
          <rect
            x="0"
            y="0"
            width="28"
            height="80"
            rx="3"
            fill="#9AF4FA"
            stroke="#05281F"
            strokeWidth="1.4"
          />
          <line x1="6" y1="12" x2="6" y2="54" stroke="#05281F" strokeWidth="1" strokeDasharray="2 2" />
          <line x1="18" y1="8" x2="18" y2="66" stroke="#05281F" strokeWidth="2.5" opacity="0.35" />
        </g>

        {/* Beige thin card */}
        <g transform="translate(64, 12)">
          <rect
            x="0"
            y="0"
            width="8"
            height="72"
            rx="2"
            fill="#C9A882"
            stroke="#05281F"
            strokeWidth="1.2"
          />
        </g>

        {/* Green slim card */}
        <g transform="translate(88, 10) skewY(6)">
          <rect
            x="0"
            y="0"
            width="18"
            height="78"
            rx="3"
            fill="#28B953"
            stroke="#05281F"
            strokeWidth="1.4"
          />
          <rect x="4" y="6" width="4" height="66" fill="#A5EFA8" opacity="0.6" />
        </g>

        {/* Orange Padlock in center */}
        <g transform="translate(115, 16)">
          <path
            d="M14 28V16C14 7.5 21 2 29 2C37 2 44 7.5 44 16V28"
            stroke="#05281F"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            d="M14 28V16C14 7.5 21 2 29 2C37 2 44 7.5 44 16V28"
            stroke="#D6D3CB"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <rect
            x="6"
            y="26"
            width="46"
            height="48"
            rx="6"
            fill="#F4A259"
            stroke="#05281F"
            strokeWidth="1.5"
          />
          <rect x="6" y="26" width="11" height="48" rx="3" fill="#E08B3E" opacity="0.7" />
        </g>

        {/* Peach card behind yellow */}
        <g transform="translate(160, 18) rotate(12)">
          <rect
            x="0"
            y="0"
            width="36"
            height="68"
            rx="4"
            fill="#F7D0B5"
            stroke="#05281F"
            strokeWidth="1.4"
          />
          <rect x="7" y="4" width="6" height="60" fill="#05281F" />
        </g>

        {/* Foreground Lime Yellow Card */}
        <g transform="translate(174, 34) rotate(22)">
          <rect
            x="0"
            y="0"
            width="46"
            height="74"
            rx="5"
            fill="#DBFF14"
            stroke="#05281F"
            strokeWidth="1.5"
          />
          <text
            x="9"
            y="22"
            transform="rotate(90 9 22)"
            fill="#05281F"
            fontSize="6.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            XXX XXXX XXXX XX
          </text>
          <rect x="33" y="8" width="5" height="58" rx="1" fill="#A6C400" opacity="0.35" />
        </g>

        {/* Bottom Dark Pine Card */}
        <g transform="translate(46, 78) rotate(-3)">
          <rect
            x="0"
            y="0"
            width="92"
            height="34"
            rx="4"
            fill="#1D5C54"
            stroke="#05281F"
            strokeWidth="1.5"
          />
          <rect x="6" y="6" width="80" height="4" rx="1" fill="#0A302B" opacity="0.55" />
          <text
            x="10"
            y="25"
            fill="#0A302B"
            fontSize="6.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            XXX XXXX XXXX XX
          </text>
        </g>
      </svg>
    </div>
  );
}

export function SpinningCoin() {
  return (
    <div className="relative w-24 h-36 flex items-center justify-center perspective-[600px]">
      <div className="animate-coin-spin relative w-20 h-32">
        <svg viewBox="0 0 96 144" className="w-full h-full drop-shadow-lg" aria-hidden="true">
          {/* 3D thickness edge */}
          <ellipse cx="52" cy="72" rx="38" ry="64" fill="#B5DB00" stroke="#05281F" strokeWidth="1.5" />
          {/* Front face */}
          <ellipse cx="44" cy="72" rx="38" ry="64" fill="#DCFF00" stroke="#05281F" strokeWidth="1.5" />
          {/* Dollar sign */}
          <text
            x="44"
            y="91"
            textAnchor="middle"
            fill="#05281F"
            fontSize="56"
            fontWeight="800"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            $
          </text>
        </svg>
      </div>
    </div>
  );
}

export function CardAddedIllustration() {
  return (
    <svg viewBox="0 0 180 130" className="w-40 h-28" fill="none" aria-hidden="true">
      <circle cx="90" cy="65" r="50" fill="#09C4B8" opacity="0.45" />
      <g transform="translate(46, 26) rotate(-10)">
        <rect
          x="0"
          y="0"
          width="96"
          height="62"
          rx="8"
          fill="#62F8EF"
          stroke="#05281F"
          strokeWidth="1.5"
        />
      </g>
      <g transform="translate(36, 36) rotate(-3)">
        <rect
          x="0"
          y="0"
          width="98"
          height="64"
          rx="8"
          fill="#DCFF00"
          stroke="#05281F"
          strokeWidth="1.5"
        />
        {/* EMV Chip */}
        <rect x="12" y="14" width="18" height="14" rx="2.5" fill="#F2B880" stroke="#05281F" strokeWidth="1.2" />
        <line x1="18" y1="14" x2="18" y2="28" stroke="#05281F" strokeWidth="1" />
        <line x1="24" y1="14" x2="24" y2="28" stroke="#05281F" strokeWidth="1" />
        <line x1="12" y1="21" x2="30" y2="21" stroke="#05281F" strokeWidth="1" />
        {/* Card lines */}
        <rect x="12" y="42" width="52" height="5" rx="2.5" fill="#FFFFFF" stroke="#05281F" strokeWidth="1" />
        <rect x="12" y="51" width="38" height="4" rx="2" fill="#FFFFFF" stroke="#05281F" strokeWidth="1" />
      </g>
      {/* Check badge */}
      <circle cx="122" cy="92" r="16" fill="#DCFF00" stroke="#05281F" strokeWidth="1.5" />
      <path
        d="M115 92.5L120 97.5L130 86.5"
        stroke="#05281F"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BankAddedIllustration() {
  return (
    <svg viewBox="0 0 180 130" className="w-40 h-28" fill="none" aria-hidden="true">
      <circle cx="90" cy="65" r="50" fill="#09C4B8" opacity="0.45" />
      <g transform="translate(46, 22) rotate(-6)">
        <rect
          x="0"
          y="0"
          width="88"
          height="74"
          rx="10"
          fill="#62F8EF"
          stroke="#05281F"
          strokeWidth="1.5"
        />
      </g>
      <g transform="translate(42, 26)">
        <rect
          x="0"
          y="0"
          width="88"
          height="74"
          rx="10"
          fill="#DCFF00"
          stroke="#05281F"
          strokeWidth="1.5"
        />
        {/* Classical US bank pediment & columns */}
        <path
          d="M20 28L44 15L68 28H20Z"
          fill="#FFFFFF"
          stroke="#05281F"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <rect x="24" y="31" width="6" height="22" rx="1.5" fill="#FFFFFF" stroke="#05281F" strokeWidth="1.3" />
        <rect x="41" y="31" width="6" height="22" rx="1.5" fill="#FFFFFF" stroke="#05281F" strokeWidth="1.3" />
        <rect x="58" y="31" width="6" height="22" rx="1.5" fill="#FFFFFF" stroke="#05281F" strokeWidth="1.3" />
        <rect x="18" y="55" width="52" height="6" rx="2" fill="#05281F" />
      </g>
      {/* Check badge */}
      <circle cx="124" cy="92" r="16" fill="#DCFF00" stroke="#05281F" strokeWidth="1.5" />
      <path
        d="M117 92.5L122 97.5L132 86.5"
        stroke="#05281F"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PaymentRejectedIllustration() {
  return (
    <svg viewBox="0 0 180 150" className="w-40 h-32" fill="none" aria-hidden="true">
      {/* 3D shadow triangle */}
      <path
        d="M100 18L158 118C162 125 157 134 148 134H44C35 134 30 125 34 118L92 18C94 14 98 14 100 18Z"
        fill="#A81E0B"
        stroke="#05281F"
        strokeWidth="1.5"
      />
      {/* Front red triangle */}
      <path
        d="M93 16L149 112C153 119 148 128 139 128H35C26 128 21 119 25 112L81 16C84 11 90 11 93 16Z"
        fill="#F04321"
        stroke="#05281F"
        strokeWidth="1.5"
      />
      {/* 3D X */}
      <path
        d="M71 58L113 102M113 58L71 102"
        stroke="#05281F"
        strokeWidth="19"
        strokeLinecap="round"
      />
      <path
        d="M71 58L113 102M113 58L71 102"
        stroke="#FFFFFF"
        strokeWidth="15"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PaymentApprovedIllustration() {
  return (
    <svg viewBox="0 0 160 140" className="w-36 h-32" fill="none" aria-hidden="true">
      <circle cx="80" cy="70" r="54" fill="#0EF5E6" opacity="0.22" />
      <circle cx="84" cy="74" r="42" fill="#05281F" />
      <circle cx="80" cy="70" r="42" fill="#0EF5E6" stroke="#05281F" strokeWidth="2.5" />
      <path
        d="M61 71L74 84L101 55"
        stroke="#05281F"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PaymentPendingIllustration() {
  return (
    <svg viewBox="0 0 180 150" className="w-40 h-32" fill="none" aria-hidden="true">
      {/* 3D shadow circle */}
      <circle cx="96" cy="78" r="54" fill="#1E40AF" stroke="#05281F" strokeWidth="1.5" />
      {/* Front blue badge */}
      <circle cx="88" cy="72" r="54" fill="#2563EB" stroke="#05281F" strokeWidth="1.5" />
      {/* Hourglass top and bottom caps */}
      <rect x="59" y="37" width="58" height="8" rx="3" fill="#93C5FD" stroke="#05281F" strokeWidth="1.5" />
      <rect x="59" y="99" width="58" height="8" rx="3" fill="#93C5FD" stroke="#05281F" strokeWidth="1.5" />
      {/* Hourglass glass body */}
      <path
        d="M66 45H110V52C110 62 96 68 94 72C96 76 110 82 110 92V99H66V92C66 82 80 76 82 72C80 68 66 62 66 52V45Z"
        fill="#FFFFFF"
        stroke="#05281F"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Top & bottom blue sand */}
      <path
        d="M72 53H104C102 60 93 65 88 68C83 65 74 60 72 53Z"
        fill="#60A5FA"
      />
      <path
        d="M72 95C75 88 83 84 88 84C93 84 101 88 104 95H72Z"
        fill="#3B82F6"
      />
      <line x1="88" y1="70" x2="88" y2="85" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function ColombiaFlag({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className="rounded-full shrink-0 border border-black/10"
      aria-label="Bandera de Colombia"
    >
      <clipPath id="co-flag-clip">
        <circle cx="12" cy="12" r="12" />
      </clipPath>
      <g clipPath="url(#co-flag-clip)">
        <rect x="0" y="0" width="24" height="12" fill="#FCD116" />
        <rect x="0" y="12" width="24" height="6" fill="#003893" />
        <rect x="0" y="18" width="24" height="6" fill="#CE1126" />
      </g>
    </svg>
  );
}

export function UsFlag({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className="rounded-full shrink-0 border border-black/10"
      aria-label="Bandera de Estados Unidos"
    >
      <clipPath id="us-flag-clip">
        <circle cx="12" cy="12" r="12" />
      </clipPath>
      <g clipPath="url(#us-flag-clip)">
        <rect width="24" height="24" fill="#FFFFFF" />
        <rect y="0" width="24" height="3.5" fill="#B22234" />
        <rect y="7" width="24" height="3.5" fill="#B22234" />
        <rect y="14" width="24" height="3.5" fill="#B22234" />
        <rect y="20.5" width="24" height="3.5" fill="#B22234" />
        <rect width="12" height="13" fill="#3C3B6E" />
      </g>
    </svg>
  );
}
