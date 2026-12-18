import React from 'react';

interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark';
}

export default function Logo({ className = 'h-11 w-auto', variant = 'light' }: LogoProps) {
  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 ${
        variant === 'dark' ? 'bg-white/95 rounded-xl px-2 py-1 shadow-xs' : ''
      }`}
    >
      <img
        src="/assets/aistudio/LOGO_BARU-DIPAKAI_YG_INI-removebg-preview_5fff7375.png"
        alt="Logo Pradina Pustaka"
        className={`${className} object-contain select-none`}
      />
    </div>
  );
}
