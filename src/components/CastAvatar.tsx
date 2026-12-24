import React from 'react';
import { CastCharacter } from '../data/aarohanData';

interface CastAvatarProps {
  id: CastCharacter['id'];
  className?: string;
  withAura?: boolean;
}

export const CastAvatar: React.FC<CastAvatarProps> = ({
  id,
  className = 'w-7 h-7',
  withAura = false,
}) => {
  switch (id) {
    case 'elder':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          {withAura && (
            <circle cx="50" cy="54" r="46" fill="rgba(191,238,196,.12)" />
          )}
          <path
            d="M33 68 Q36 90 62 94 Q52 85 58 74 Z"
            fill="#bfeec4"
            opacity={withAura ? 1 : 0}
          />
          <circle cx="50" cy="54" r="27" fill="#d8f3d2" />
          <path
            d="M50 28 Q50 22 51 17"
            stroke="#4C7A4C"
            strokeWidth="3"
            fill="none"
          />
          <ellipse
            cx="44"
            cy="16"
            rx="6.5"
            ry="3.4"
            transform="rotate(-28 44 16)"
            fill="#7cc46a"
          />
          <ellipse
            cx="57.5"
            cy="15"
            rx="6.5"
            ry="3.4"
            transform="rotate(28 57.5 15)"
            fill="#8fd27a"
          />
          <ellipse cx="41" cy="55" rx="3.4" ry="4.2" fill="#10201f" />
          <ellipse cx="59" cy="55" rx="3.4" ry="4.2" fill="#10201f" />
          <path
            d="M45.5 61 Q50 66 54.5 61"
            stroke="#10201f"
            strokeWidth="1.6"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'morel':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          {withAura && (
            <circle cx="50" cy="52" r="48" fill="rgba(138,107,190,.16)" />
          )}
          <rect x="38" y="52" width="24" height="36" rx="8" fill="#e4d9f0" />
          <path
            d="M12 58 Q14 18 50 16 Q86 18 88 58 Q50 66 12 58Z"
            fill="#7a5fae"
          />
          <circle cx="32" cy="34" r="4" fill="#fff" opacity=".7" />
          <circle cx="50" cy="26" r="3.4" fill="#fff" opacity=".7" />
          <circle cx="67" cy="36" r="3.6" fill="#fff" opacity=".7" />
          <circle cx="42" cy="46" r="2.6" fill="#fff" opacity=".7" />
          <ellipse cx="42.5" cy="70" rx="3.2" ry="4" fill="#10201f" />
          <ellipse cx="57.5" cy="70" rx="3.2" ry="4" fill="#10201f" />
          <path
            d="M47 77 Q50 79 53 77"
            stroke="#10201f"
            strokeWidth="1.6"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'inkcap':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          {withAura && (
            <circle cx="50" cy="52" r="48" fill="rgba(127,209,199,.15)" />
          )}
          <rect x="38" y="56" width="24" height="34" rx="8" fill="#dfe8e6" />
          <path
            d="M27 62 Q24 16 50 8 Q76 16 73 62 Q50 67 27 62Z"
            fill="#8f93a3"
          />
          <path
            d="M38 20 Q36 40 34 62 M50 14 V62 M62 20 Q64 40 66 62"
            stroke="#fff"
            strokeOpacity=".22"
            strokeWidth="1.4"
            fill="none"
          />
          <ellipse cx="42.5" cy="73" rx="3.2" ry="4" fill="#10201f" />
          <ellipse cx="57.5" cy="73" rx="3.2" ry="4" fill="#10201f" />
          <path
            d="M47 80 Q50 82 53 80"
            stroke="#10201f"
            strokeWidth="1.6"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'puffball':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          {withAura && (
            <circle cx="50" cy="52" r="48" fill="rgba(242,184,75,.16)" />
          )}
          <rect x="40" y="70" width="20" height="20" rx="8" fill="#e9dcc0" />
          <circle cx="50" cy="52" r="30" fill="#F2B84B" />
          <circle cx="36" cy="36" r="3.2" fill="#fff" opacity=".65" />
          <circle cx="55" cy="30" r="2.6" fill="#fff" opacity=".65" />
          <circle cx="66" cy="44" r="2.2" fill="#fff" opacity=".65" />
          <ellipse cx="41" cy="58" rx="3.2" ry="4" fill="#10201f" />
          <ellipse cx="59" cy="58" rx="3.2" ry="4" fill="#10201f" />
          <path
            d="M45.5 64 Q50 69 54.5 64"
            stroke="#10201f"
            strokeWidth="1.6"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'chanterelle':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          {withAura && (
            <circle cx="50" cy="52" r="48" fill="rgba(232,106,90,.14)" />
          )}
          <rect x="38" y="50" width="24" height="38" rx="8" fill="#f0c27e" />
          <path
            d="M8 36 Q22 28 36 34 Q50 26 64 34 Q78 28 92 36 Q84 52 62 58 L38 58 Q16 52 8 36Z"
            fill="#e0913a"
          />
          <ellipse cx="42.5" cy="69" rx="3.2" ry="4" fill="#10201f" />
          <ellipse cx="57.5" cy="69" rx="3.2" ry="4" fill="#10201f" />
          <path
            d="M46 76 Q50 80 54 76"
            stroke="#10201f"
            strokeWidth="1.6"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'bracket':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          {withAura && (
            <circle cx="50" cy="52" r="48" fill="rgba(214,160,126,.14)" />
          )}
          <rect x="38" y="54" width="24" height="36" rx="8" fill="#d6a07e" />
          <path
            d="M10 50 Q50 30 90 50 Q90 60 50 62 Q10 60 10 50Z M22 36 Q50 18 78 36 Q78 44 50 46 Q22 44 22 36Z"
            fill="#8a5a3a"
          />
          <circle cx="42.5" cy="71" r="3" fill="#10201f" />
          <circle cx="57.5" cy="71" r="3" fill="#10201f" />
          <path
            d="M47 78 Q50 80 53 78"
            stroke="#10201f"
            strokeWidth="1.6"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      );
  }
};
