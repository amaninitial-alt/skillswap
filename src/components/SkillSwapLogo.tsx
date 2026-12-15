import React from 'react';

interface SkillSwapLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export const SkillSwapLogo: React.FC<SkillSwapLogoProps> = ({
  size = 'md',
  showTagline = false,
}) => {
  const iconDim = size === 'sm' ? 34 : size === 'lg' ? 54 : 40;

  return (
    <div className={`ss-logo ss-logo--${size}`}>
      <div className="ss-logo__mark" style={{ width: iconDim, height: iconDim }} aria-hidden="true">
        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="ssCubeTop" x1="8" y1="6" x2="56" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#d4d8e0" />
              <stop offset="100%" stopColor="#8d95a3" />
            </linearGradient>
            <linearGradient id="ssCubeBody" x1="10" y1="10" x2="54" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2c3038" />
              <stop offset="100%" stopColor="#0d0e11" />
            </linearGradient>
            <linearGradient id="ssBevel" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="rgba(255,255,255,0.45)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.06)" />
            </linearGradient>
          </defs>

          {/* Extruded base shadow slab */}
          <rect x="7" y="11" width="50" height="48" rx="14" fill="#060708" />
          {/* 3D depth side */}
          <rect x="7" y="8" width="50" height="48" rx="14" fill="#17191e" stroke="rgba(255,255,255,0.14)" strokeWidth="1.2" />
          {/* Main tactile face */}
          <rect x="7" y="5" width="50" height="47" rx="14" fill="url(#ssCubeBody)" stroke="url(#ssBevel)" strokeWidth="1.5" />

          {/* Interlocking 3D swap chevrons / time-token symbol */}
          <path
            d="M21 23.5H39.5L34.5 18.5"
            stroke="url(#ssCubeTop)"
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M43 33.5H24.5L29.5 38.5"
            stroke="#ffffff"
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Subtle inner core dot representing time credit */}
          <circle cx="32" cy="28.5" r="2.3" fill="#ffffff" />
        </svg>
      </div>

      <div className="ss-logo__text-wrap">
        <span className="ss-logo__wordmark">
          Skill<span className="ss-logo__accent">Swap</span>
        </span>
        {showTagline && (
          <span className="ss-logo__tagline">Time-Credit Skill Exchange</span>
        )}
      </div>
    </div>
  );
};
