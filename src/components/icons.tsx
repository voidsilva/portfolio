import type { ReactNode } from 'react';

function Icon({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <svg className={`ico ${className}`.trim()} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

export const OutIcon = () => <Icon className="ico--out"><path d="M6.5 13.5 13.5 6.5M7.5 6.5h6v6" /></Icon>;
export const DownIcon = () => <Icon><path d="M10 4.5v11M5.5 11l4.5 4.5 4.5-4.5" /></Icon>;
export const UpIcon = () => <Icon><path d="M10 15.5v-11M5.5 9 10 4.5 14.5 9" /></Icon>;
export const NextIcon = () => <Icon><path d="M4.5 10h11M11 5.5l4.5 4.5-4.5 4.5" /></Icon>;
export const BackIcon = () => <Icon><path d="M15.5 10h-11M9 5.5 4.5 10 9 14.5" /></Icon>;
export const CloseIcon = () => <Icon><path d="m5.5 5.5 9 9M14.5 5.5l-9 9" /></Icon>;
export const CheckIcon = () => <Icon><path pathLength={1} d="m4.5 10.5 3.5 3.5 7.5-8" /></Icon>;

export const HalfIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <circle cx="10" cy="10" r="6.2" />
    <path d="M10 3.8a6.2 6.2 0 0 1 0 12.4Z" fill="currentColor" />
  </svg>
);

export const Mark = () => (
  <svg className="mark" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path pathLength={1} d="M33 18H19a7 7 0 0 0 0 14h8a7 7 0 0 1 0 14H11" />
    <path pathLength={1} d="M36 12h1a20 20 0 0 1 0 40h-1" opacity=".4" />
  </svg>
);
