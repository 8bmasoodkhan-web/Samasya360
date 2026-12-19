import React from 'react';

export function LogoMark({ size = 36, variant = 'dark', className = '' }) {
  const isLight = variant === 'light';
  const uid = React.useId().replace(/:/g, '');
  const gradId = `s360-grad-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="6" y1="34" x2="34" y2="6" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D94E28" />
          <stop offset="100%" stopColor="#F27144" />
        </linearGradient>
      </defs>
      {variant !== 'bare' && (
        <rect
          width="40"
          height="40"
          rx="11"
          fill={isLight ? '#FFFFFF' : '#141A24'}
          stroke={isLight ? '#E4E0D8' : 'rgba(255,255,255,0.08)'}
          strokeWidth="1"
        />
      )}
      <path
        d="M31.25 17.61A11.5 11.5 0 1 1 22.39 8.75"
        stroke={`url(#${gradId})`}
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path
        d="M14.2 20.4l4.4 4.4 9.8-12.4"
        stroke={isLight || variant === 'bare' ? '#141A24' : '#FFFFFF'}
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({ size = 34, showTagline = false, invert = false, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <LogoMark size={size} variant={invert ? 'light' : 'dark'} />
      <span className="flex flex-col text-left leading-none">
        <span
          className={`text-[15px] font-extrabold tracking-[-0.025em] ${invert ? 'text-white' : 'text-ink'}`}
        >
          SAMASYA<span className="text-brand">360</span>
        </span>
        {showTagline && (
          <span className={`mt-1 text-[10px] font-medium tracking-[0.01em] ${invert ? 'text-stone-300' : 'text-stone-500'}`}>
            Every Problem Deserves a Solution
          </span>
        )}
      </span>
    </span>
  );
}

export const LOGO_SVG_MARKUP = `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 40 40" fill="none"><rect width="40" height="40" rx="11" fill="#141A24"/><path d="M31.25 17.61A11.5 11.5 0 1 1 22.39 8.75" stroke="#D94E28" stroke-width="3.6" stroke-linecap="round"/><path d="M14.2 20.4l4.4 4.4 9.8-12.4" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
