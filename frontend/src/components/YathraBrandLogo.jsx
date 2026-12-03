import React, { useMemo } from 'react';
import yathraBlueLogo from '../assets/Yathra_Blue_Logo.png';

// Global session start anchor so all instances animate in 100% lockstep sync
if (typeof window !== 'undefined' && !window.__YATHRA_ANIM_SYNC_BASE) {
  window.__YATHRA_ANIM_SYNC_BASE = Date.now();
}

export default function YathraBrandLogo({
  className = 'h-11 sm:h-13',
  isSplash = false,
  showTagline = false,
  animated = true,
  forceTheme = null, // 'light' | 'dark' | null (auto)
}) {
  const syncStyle = useMemo(() => {
    if (typeof window === 'undefined') return undefined;
    const base = window.__YATHRA_ANIM_SYNC_BASE || Date.now();
    const elapsedSec = ((Date.now() - base) / 1000).toFixed(4);
    return {
      '--yathra-sync-delay': `-${elapsedSec}s`,
      animationDelay: `-${elapsedSec}s`,
    };
  }, []);

  const themeFilter =
    forceTheme === 'dark'
      ? 'brightness-0 invert'
      : forceTheme === 'light'
      ? ''
      : 'dark:brightness-0 dark:invert';

  return (
    <div
      className="inline-flex flex-col items-start select-none group cursor-pointer"
      style={animated ? syncStyle : undefined}
    >
      <div
        className={`relative inline-flex items-center justify-center transition-transform duration-300 group-hover:scale-[1.03] ${
          isSplash ? 'p-1' : ''
        } ${animated ? 'animate-yathra-glide' : ''}`}
      >
        <img
          src={yathraBlueLogo}
          alt="YATHRA Logo"
          draggable={false}
          className={`${className} w-auto object-contain select-none ${themeFilter}`}
        />

        {/* Continuous 2.4s Sweeping Color Wave Masked to the Logo Shape */}
        {animated && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{
              maskImage: `url(${yathraBlueLogo})`,
              WebkitMaskImage: `url(${yathraBlueLogo})`,
              maskSize: 'contain',
              WebkitMaskSize: 'contain',
              maskRepeat: 'no-repeat',
              WebkitMaskRepeat: 'no-repeat',
              maskPosition: 'center',
              WebkitMaskPosition: 'center',
            }}
          >
            <div className="h-full w-1/2 bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent animate-yathra-wave" />
          </div>
        )}

        {/* Highway Pulse & GPS Pin Radar Overlay (aligned to 1774x887 logo) */}
        {animated && (
          <svg
            viewBox="0 0 1774 887"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
          >
            {/* Animated Highway Pulse along the curved road */}
            <path
              d="M 145 732 C 350 708, 565 555, 865 300"
              stroke="#06b6d4"
              strokeWidth="12"
              strokeDasharray="95 540"
              strokeLinecap="round"
              fill="none"
              opacity="0.9"
            >
              <animate
                attributeName="stroke-dashoffset"
                from="635"
                to="0"
                dur="2.2s"
                repeatCount="indefinite"
              />
            </path>

            {/* GPS Pin Radar Ping & Subtle Beacon Glow */}
            <circle
              cx="755"
              cy="155"
              r="34"
              fill="none"
              stroke="#06b6d4"
              strokeWidth="7"
              className="animate-yathra-radar"
              style={{ transformOrigin: '755px 155px' }}
            />
            <circle
              cx="755"
              cy="155"
              r="18"
              className="fill-cyan-300/80 animate-pulse"
            />
          </svg>
        )}
      </div>

      {showTagline && (
        <span className="mt-1 text-[10px] font-semibold tracking-[0.24em] text-slate-500 dark:text-slate-400 uppercase">
          Smart Intercity Mobility
        </span>
      )}
    </div>
  );
}
