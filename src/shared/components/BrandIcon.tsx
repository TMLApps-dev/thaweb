import React from 'react';

interface BrandIconProps {
  size?: number;
  className?: string;
}

/**
 * Thaweb icon: deep green rounded square (#14513E) with an open book inside
 * an eight-pointed star (Rub el Hizb) in cream (#F9F8F4) and soft gold (#B08A3E).
 * Strictly geometric — no text, no calligraphy.
 */
export const BrandIcon: React.FC<BrandIconProps> = ({ size = 40, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="120" height="120" rx="28" fill="#14513E" />
      {/* Eight-pointed star formed by two rotated squares */}
      <rect
        x="26"
        y="26"
        width="68"
        height="68"
        rx="6"
        stroke="#B08A3E"
        strokeWidth="3.2"
      />
      <rect
        x="26"
        y="26"
        width="68"
        height="68"
        rx="6"
        transform="rotate(45 60 60)"
        stroke="#B08A3E"
        strokeWidth="3.2"
      />
      {/* Open Book in Cream */}
      <path
        d="M60 46C53.5 41.5 44.5 41.5 36 44V74C44.5 71.5 53.5 72 60 76.5C66.5 72 75.5 71.5 84 74V44C75.5 41.5 66.5 41.5 60 46Z"
        fill="#F9F8F4"
        stroke="#B08A3E"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Center Spine */}
      <line x1="60" y1="46" x2="60" y2="76.5" stroke="#14513E" strokeWidth="2.2" strokeLinecap="round" />
      {/* Subtle Page Lines */}
      <line x1="42" y1="53" x2="54" y2="54.5" stroke="#14513E" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.45" />
      <line x1="42" y1="61" x2="54" y2="62.5" stroke="#14513E" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.45" />
      <line x1="66" y1="54.5" x2="78" y2="53" stroke="#14513E" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.45" />
      <line x1="66" y1="62.5" x2="78" y2="61" stroke="#14513E" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.45" />
    </svg>
  );
};
