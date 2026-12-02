import React, { useState } from 'react';
import { BrandIcon } from './BrandIcon';

interface BrandLogoProps {
  size?: number;
  className?: string;
  alt?: string;
}

const CALLIGRAPHY_LOGO_SRC = '/src/assets/images/thawab_emblem_sculptural_1796208592188.jpg';

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 48,
  className = '',
  alt = 'ثواب',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <BrandIcon size={size} className={className} />;
  }

  return (
    <img
      src={CALLIGRAPHY_LOGO_SRC}
      alt={alt}
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={{ width: size, height: size }}
      className={`rounded-2xl border border-[#E5E1D6] bg-[#F9F8F4] object-cover shrink-0 ${className}`}
    />
  );
};
