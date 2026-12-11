import { useEffect, useState } from 'react';
import { getInitials } from '../utils/storage';

interface ShopLogoProps {
  src?: string;
  name: string;
  accentColor: string;
  size?: 'sm' | 'md' | 'lg';
}

export function ShopLogo({ src, name, accentColor, size = 'md' }: ShopLogoProps) {
  const [failed, setFailed] = useState(!src);

  useEffect(() => {
    setFailed(!src);
  }, [src]);

  const sizeClasses =
    size === 'sm'
      ? 'h-9 w-9 text-xs rounded-xl'
      : size === 'lg'
        ? 'h-16 w-16 text-xl rounded-2xl'
        : 'h-12 w-12 text-sm rounded-2xl';

  if (failed || !src) {
    return (
      <div
        aria-label={name}
        className={`${sizeClasses} shrink-0 flex items-center justify-center font-display font-bold tracking-tight text-white shadow-xs select-none`}
        style={{ backgroundColor: accentColor }}
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <div
      className={`${sizeClasses} shrink-0 overflow-hidden bg-neutral-100 border border-neutral-200/80 flex items-center justify-center`}
    >
      <img
        src={src}
        alt={`${name} logo`}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
