import React, { useId, useMemo } from 'react';

// Global session start anchor so all instances animate in 100% lockstep sync
if (typeof window !== 'undefined' && !window.__YATHRA_ANIM_SYNC_BASE) {
  window.__YATHRA_ANIM_SYNC_BASE = Date.now();
}

export default function YathraBrandLogo({
  className = 'h-8 sm:h-10',
  isSplash = false,
  showTagline = false,
  animated = true,
  forceTheme = null, // 'light' | 'dark' | null (auto)
}) {
  const uid = useId().replace(/:/g, '');

  const syncStyle = useMemo(() => {
    if (typeof window === 'undefined') return undefined;
    const base = window.__YATHRA_ANIM_SYNC_BASE || Date.now();
    const elapsedSec = ((Date.now() - base) / 1000).toFixed(4);
    return {
      '--yathra-sync-delay': `-${elapsedSec}s`,
      animationDelay: `-${elapsedSec}s`,
    };
  }, []);

  const baseColor =
    forceTheme === 'dark'
      ? '#ffffff'
      : forceTheme === 'light'
      ? '#0c1427'
      : 'var(--yathra-logo-base, #0c1427)';

  const pinId = `yathra-pin-grad-${uid}`;
  const sweepId = `yathra-letter-sweep-${uid}`;
  const maskEnId = `yathra-mask-en-${uid}`;

  return (
    <div
      className="inline-flex flex-col items-start select-none group cursor-pointer"
      style={animated ? syncStyle : undefined}
    >
      <div
        className={`relative inline-flex items-center justify-center transition-transform duration-300 group-hover:scale-[1.03] ${
          isSplash ? 'p-1' : ''
        }`}
      >
        <svg
          viewBox="0 -14 456 128"
          className={`${className} w-auto overflow-visible`}
          role="img"
          aria-label="YATHRA Logo"
        >
          <defs>
            <linearGradient id={pinId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3b45f5" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>

            {/* Sweeping Color Wave Through the Letters (wear inhouse style) */}
            <linearGradient
              id={sweepId}
              x1="-100%"
              y1="0%"
              x2="0%"
              y2="0%"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={baseColor} />
              <stop offset="30%" stopColor="#3b45f5" />
              <stop offset="50%" stopColor="#06b6d4" />
              <stop offset="70%" stopColor="#3b45f5" />
              <stop offset="100%" stopColor={baseColor} />
              {animated && (
                <>
                  <animate
                    attributeName="x1"
                    values="-450;460"
                    dur="2.4s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="x2"
                    values="-50;860"
                    dur="2.4s"
                    repeatCount="indefinite"
                  />
                </>
              )}
            </linearGradient>

            {/* Negative-Space Cutout Mask for Pro Logo 1 */}
            <mask id={maskEnId}>
              <rect y="-14" width="456" height="128" fill="white" />
              {/* Curving Highway Cutout inside Y */}
              <path
                d="M36 88 C42 54, 60 32, 92 14 L100 14 C72 34, 60 56, 56 88 Z"
                fill="black"
              />
              {/* Highway Center Dashed Line */}
              <path
                d="M46 86 C52 55, 68 35, 95 16"
                stroke="white"
                strokeWidth="3.2"
                strokeDasharray="7 6"
                strokeLinecap="round"
                fill="none"
              />
              {/* Luxury Express Bus Front Cutout inside 1st A */}
              <rect x="115" y="40" width="24" height="33" rx="6" fill="black" />
              <rect x="110" y="47" width="4" height="8" rx="1.5" fill="black" />
              <rect x="140" y="47" width="4" height="8" rx="1.5" fill="black" />
              <rect x="119" y="45" width="16" height="12" rx="2.5" fill="white" />
              <rect x="122" y="61" width="10" height="2" rx="1" fill="white" />
              {/* R counter cutout */}
              <rect x="307" y="30" width="17" height="15" rx="4" fill="black" />
              {/* Final A center cutout for GPS Pin */}
              <polygon points="396,36 382,76 410,76" fill="black" />
            </mask>
          </defs>

          {/* Bold Architectural Block Letters "YATHRA" with In-Letter Sweep Fill */}
          <g
            mask={`url(#${maskEnId})`}
            fill={animated ? `url(#${sweepId})` : baseColor}
          >
            <path d="M12 14 H36 L52 44 L76 14 H102 L65 56 V88 H34 V56 L12 14 Z" />
            <path d="M84 88 L112 14 H142 L170 88 H148 L142 71 H112 L106 88 H84 Z" />
            <path d="M168 14 H228 V31 H208 V88 H188 V31 H168 V14 Z" />
            <path d="M234 14 H254 V42 H278 V14 H298 V88 H278 V59 H254 V88 H234 V14 Z" />
            <path d="M288 14 H326 C341 14 350 22 350 36 C350 46 344 53 335 56 L352 88 H330 L317 60 H307 V88 H288 V14 Z" />
            <path d="M356 88 L384 14 H412 L440 88 H418 L412 71 H384 L378 88 H356 Z" />
          </g>

          {/* Animated Highway Pulse inside Y */}
          {animated && (
            <path
              d="M46 86 C52 55, 68 35, 95 16"
              stroke="#06b6d4"
              strokeWidth="2.4"
              strokeDasharray="10 70"
              strokeLinecap="round"
              fill="none"
            >
              <animate
                attributeName="stroke-dashoffset"
                from="80"
                to="0"
                dur="2.2s"
                repeatCount="indefinite"
              />
            </path>
          )}

          {/* Bus Headlights Subtle Glow inside 1st A */}
          <circle
            cx="120"
            cy="67.5"
            r="1.9"
            className={animated ? 'fill-cyan-400 animate-pulse' : 'fill-cyan-500'}
          />
          <circle
            cx="134"
            cy="67.5"
            r="1.9"
            className={animated ? 'fill-cyan-400 animate-pulse' : 'fill-cyan-500'}
          />

          {/* Vibrant Blue-Cyan GPS Pin inside Final A */}
          <g className={animated ? 'animate-yathra-pin' : ''} style={{ transformOrigin: '398px 54px' }}>
            <path
              d="M398 34 C388.6 34 381 41.6 381 51 C381 63.5 398 79 398 79 C398 79 415 63.5 415 51 C415 41.6 407.4 34 398 34 Z"
              fill={`url(#${pinId})`}
            />
            <circle cx="398" cy="51" r="5.8" fill="#ffffff" />
          </g>
        </svg>
      </div>

      {showTagline && (
        <span className="mt-1 text-[10px] font-semibold tracking-[0.24em] text-slate-500 dark:text-slate-400 uppercase">
          Smart Intercity Mobility
        </span>
      )}
    </div>
  );
}
