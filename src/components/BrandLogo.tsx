import React, { useId } from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZES = {
  sm: 34,
  md: 44,
  lg: 56,
} as const;

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'sm', className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const dim = SIZES[size];
  const crimsonId = `elt_crimson_${uid}`;
  const zariId = `elt_zari_${uid}`;

  return (
    <svg
      width={dim}
      height={dim}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={crimsonId} x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9F1239" />
          <stop offset="100%" stopColor="#6B0F2B" />
        </linearGradient>
        <linearGradient id={zariId} x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="50%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>

      <path
        d="M32 3.5 C36.2 3.5 38.8 6.4 42.6 7.9 C46.4 9.4 50.2 8.7 52.8 11.3 C55.4 13.9 54.7 17.7 56.2 21.5 C57.7 25.3 60.5 27.8 60.5 32 C60.5 36.2 57.7 38.8 56.2 42.6 C54.7 46.4 55.4 50.2 52.8 52.8 C50.2 55.4 46.4 54.7 42.6 56.2 C38.8 57.7 36.2 60.5 32 60.5 C27.8 60.5 25.3 57.7 21.5 56.2 C17.7 54.7 13.9 55.4 11.3 52.8 C8.7 50.2 9.4 46.4 7.9 42.6 C6.4 38.8 3.5 36.2 3.5 32 C3.5 27.8 6.4 25.3 7.9 21.5 C9.4 17.7 8.7 13.9 11.3 11.3 C13.9 8.7 17.7 9.4 21.5 7.9 C25.3 6.4 27.8 3.5 32 3.5 Z"
        fill={`url(#${crimsonId})`}
        stroke={`url(#${zariId})`}
        strokeWidth="2"
      />
      <circle
        cx="32"
        cy="32"
        r="22.5"
        stroke="#FDE68A"
        strokeOpacity="0.55"
        strokeWidth="1"
        strokeDasharray="2.4 2.4"
      />
      <path d="M32 10.5 C33.4 12.6 33.4 14.4 32 15.6 C30.6 14.4 30.6 12.6 32 10.5 Z" fill="#FDE68A" />
      <circle cx="27.5" cy="14" r="1" fill="#FDE68A" />
      <circle cx="36.5" cy="14" r="1" fill="#FDE68A" />
      <path
        d="M15.5 41.5 C19.5 48.5 32 49.5 40 42.5 C46.5 36.8 48.5 25.5 43.5 18.5"
        stroke={`url(#${zariId})`}
        strokeWidth="1.65"
        strokeLinecap="round"
      />
      <path
        d="M23.5 21.5 H37.5 M25.5 21.5 V42.5 M23.5 42.5 H38.5 M25.5 31.8 H34.5"
        stroke="#FAF9F7"
        strokeWidth="2.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M37.5 21.5 V24 M38.5 42.5 V40"
        stroke="#FAF9F7"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M46.8 17.2 L34.2 38.2"
        stroke="#FDE68A"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <ellipse
        cx="45.6"
        cy="19.2"
        rx="1.1"
        ry="2.2"
        transform="rotate(31 45.6 19.2)"
        fill="#6B0F2B"
        stroke="#FDE68A"
        strokeWidth="1"
      />
    </svg>
  );
};
