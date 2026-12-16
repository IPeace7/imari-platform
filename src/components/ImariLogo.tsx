import React from 'react';
import { ASSETS } from '../data/imariData';

interface ImariLogoProps {
  variant?: 'default' | 'auth-dark-bg' | 'light-vector';
  size?: 'md' | 'lg';
  className?: string;
}

export const ImariLogo: React.FC<ImariLogoProps> = ({
  variant = 'default',
  size = 'md',
  className = '',
}) => {
  if (variant === 'auth-dark-bg' || variant === 'light-vector') {
    const isLarge = size === 'lg';
    const isDarkBg = variant === 'auth-dark-bg';
    return (
      <div
        className={`inline-flex items-center select-none ${
          isLarge ? 'gap-3.5' : 'gap-2.5'
        } ${className}`}
      >
        <svg
          width={isLarge ? 64 : 42}
          height={isLarge ? 64 : 42}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className={`shrink-0 ${
            isDarkBg ? 'drop-shadow-[0_4px_12px_rgba(34,197,94,0.22)]' : ''
          }`}
        >
          <defs>
            <linearGradient
              id={`imariLeaf-${variant}`}
              x1="6"
              y1="56"
              x2="58"
              y2="6"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#059669" />
              <stop offset="50%" stopColor="#22C55E" />
              <stop offset="100%" stopColor="#84CC16" />
            </linearGradient>
          </defs>
          <path
            d="M55 7C34 7 15 17 10 37C8.4 43 8.8 49.5 6 57.5C11.5 50 15.8 42.5 22 36.2C18.5 41.8 16.5 47.4 16 52C27.5 53 41.8 47.2 49.5 34C55 24.4 56 14.5 55 7Z"
            fill={`url(#imariLeaf-${variant})`}
          />
          <path
            d="M27.2 33.2C27.2 29.4 30.8 25.8 36.5 24.8C36 29.5 32.8 32.6 27.2 33.2Z"
            fill={isDarkBg ? '#043D1A' : '#0B4624'}
          />
          <rect
            x="26.5"
            y="36"
            width="6.8"
            height="14.5"
            rx="1.6"
            fill={isDarkBg ? '#043D1A' : '#0B4624'}
          />
          <path
            d="M21.5 53.5C33.5 56.5 49.5 48.2 53.6 30.8"
            stroke={isDarkBg ? '#34D399' : '#16A34A'}
            strokeWidth="3.4"
            strokeLinecap="round"
          />
        </svg>
        <span
          className={`font-extrabold tracking-[0.04em] leading-none flex items-center ${
            isDarkBg ? 'text-[#22D366]' : 'text-[#0F5A2E]'
          } ${isLarge ? 'text-[44px] sm:text-[48px]' : 'text-[30px] sm:text-[34px]'}`}
        >
          IM
          <svg
            width={isLarge ? 35 : 26}
            height={isLarge ? 33 : 24}
            viewBox="0 0 24 22"
            fill="none"
            className="mx-[1px]"
            aria-hidden="true"
          >
            <path d="M12 1L23 21H17.6L12 10.2L6.4 21H1L12 1Z" fill="currentColor" />
          </svg>
          RI
        </span>
      </div>
    );
  }

  return (
    <img
      src={ASSETS.logo}
      alt="IMARI"
      className={`h-8 w-auto object-contain select-none mix-blend-multiply ${className}`}
    />
  );
};
