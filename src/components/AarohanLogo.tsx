import React, { useState } from 'react';

interface AarohanLogoProps {
  className?: string;
  alt?: string;
}

const LOGO_SRC = '/src/assets/images/aarohan_org_gamified_logo_1797424426510.jpg';

export const AarohanLogo: React.FC<AarohanLogoProps> = ({
  className = 'h-10 w-10',
  alt = 'AAROHAN emblem',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        aria-label={alt}
        className={`inline-grid place-items-center rounded-xl border border-[#F2B544]/40 bg-[#050A18] p-1.5 ${className}`}
      >
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full" aria-hidden="true">
          <polygon
            points="32,6 54,19 54,45 32,58 10,45 10,19"
            stroke="#D6B47B"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path
            d="M20 42 H28 V34 H36 V26 H44"
            stroke="#D6B47B"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="44" cy="20" r="3" fill="#D6B47B" />
        </svg>
      </span>
    );
  }

  return (
    <img
      src={LOGO_SRC}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`rounded-xl border border-[#F2B544]/30 bg-[#050A18] object-cover ${className}`}
    />
  );
};
