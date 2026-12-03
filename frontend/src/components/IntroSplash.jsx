import React, { useState, useEffect, useRef } from 'react';
import yImage from '../assets/Y_image.png';

/**
 * Clean frosted-glass Intro Overlay matching the user's reference video:
 * Translucent dark blur over the landing page with centered Yathra logo + laser sweep bar.
 */
export default function IntroSplash({ onComplete }) {
  const [isExiting, setIsExiting] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const exitTimer = setTimeout(() => {
      setIsExiting(true);
    }, 1500);

    const doneTimer = setTimeout(() => {
      onCompleteRef.current?.();
    }, 2050);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[100] bg-[#070b14]/90 backdrop-blur-md text-white flex flex-col items-center justify-center p-6 select-none transition-all duration-500 ease-out ${
        isExiting
          ? 'opacity-0 backdrop-blur-none scale-105 pointer-events-none'
          : 'opacity-100 scale-100 pointer-events-auto'
      }`}
      aria-label="Yathra loading intro"
    >
      {/* Subtle Central Glow */}
      <div
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/20 rounded-full blur-[110px] pointer-events-none transition-all duration-500 ease-out ${
          isExiting ? 'scale-150 opacity-0' : 'scale-100 opacity-100'
        }`}
      />

      {/* Centered Y Emblem */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center text-center px-4 transition-all duration-500 ease-out ${
          isExiting ? 'scale-105 blur-sm opacity-0' : 'scale-100 blur-none opacity-100'
        }`}
      >
        <div className="relative inline-flex items-center justify-center animate-yathra-glide">
          <img
            src={yImage}
            alt="Yathra"
            draggable={false}
            className="h-40 sm:h-48 md:h-56 lg:h-64 w-auto object-contain select-none filter drop-shadow-[0_0_36px_rgba(6,182,212,0.5)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{
              maskImage: `url(${yImage})`,
              WebkitMaskImage: `url(${yImage})`,
              maskSize: 'contain',
              WebkitMaskSize: 'contain',
              maskRepeat: 'no-repeat',
              WebkitMaskRepeat: 'no-repeat',
              maskPosition: 'center',
              WebkitMaskPosition: 'center',
            }}
          >
            <div className="h-full w-1/2 bg-gradient-to-r from-transparent via-cyan-300/60 to-transparent animate-yathra-wave" />
          </div>
        </div>
      </div>
    </div>
  );
}
