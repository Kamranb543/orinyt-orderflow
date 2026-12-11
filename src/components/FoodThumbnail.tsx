import { useEffect, useState } from 'react';
import { Utensils } from 'lucide-react';

interface FoodThumbnailProps {
  src?: string;
  alt: string;
  accentColor: string;
  className?: string;
  soldOut?: boolean;
}

export function FoodThumbnail({
  src,
  alt,
  accentColor,
  className = 'w-24 h-24 sm:w-28 sm:h-28 rounded-2xl',
  soldOut = false,
}: FoodThumbnailProps) {
  const [failed, setFailed] = useState(!src);

  useEffect(() => {
    setFailed(!src);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        aria-hidden="true"
        className={`${className} shrink-0 relative overflow-hidden flex items-center justify-center border border-neutral-200/70 ${
          soldOut ? 'grayscale opacity-70' : ''
        }`}
        style={{
          background: `linear-gradient(135deg, ${accentColor}18 0%, ${accentColor}33 100%)`,
        }}
      >
        <Utensils
          className="h-7 w-7 opacity-65"
          style={{ color: accentColor }}
        />
      </div>
    );
  }

  return (
    <div
      className={`${className} shrink-0 relative overflow-hidden bg-neutral-100 border border-neutral-200/70 ${
        soldOut ? 'grayscale opacity-75' : ''
      }`}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
