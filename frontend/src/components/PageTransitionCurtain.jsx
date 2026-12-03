import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import yImage from '../assets/Y_image.png';

/**
 * Translucent frosted-glass page transition matching the user's reference video:
 * Blurs the underlying UI softly, centers the glowing Yathra logo + laser sweep bar,
 * and fades out smoothly.
 */
export default function PageTransitionCurtain({ disabled = false }) {
  const location = useLocation();
  const prevPathRef = useRef(location.pathname);
  const [visible, setVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (disabled) {
      prevPathRef.current = location.pathname;
      return;
    }

    if (prevPathRef.current === location.pathname) return;
    prevPathRef.current = location.pathname;

    setVisible(true);
    setIsExiting(false);

    const exitTimer = setTimeout(() => {
      setIsExiting(true);
    }, 900);

    const doneTimer = setTimeout(() => {
      setVisible(false);
    }, 1400);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [location.pathname, disabled]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] bg-[#070b14]/88 backdrop-blur-md text-white flex flex-col items-center justify-center p-6 select-none transition-all duration-500 ease-out ${
        isExiting
          ? 'opacity-0 backdrop-blur-none scale-105 pointer-events-none'
          : 'opacity-100 scale-100 pointer-events-auto'
      }`}
      aria-hidden="true"
    >
      {/* Subtle Central Glow */}
      <div
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-cyan-500/15 rounded-full blur-[90px] pointer-events-none transition-all duration-500 ${
          isExiting ? 'scale-150 opacity-0' : 'scale-100 opacity-100'
        }`}
      />

      {/* Centered Y Emblem */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center transition-all duration-500 ease-out ${
          isExiting ? 'scale-105 blur-sm opacity-0' : 'scale-100 blur-none opacity-100'
        }`}
      >
        <div className="relative inline-flex items-center justify-center animate-yathra-glide">
          <img
            src={yImage}
            alt="Yathra"
            draggable={false}
            className="h-36 sm:h-44 md:h-52 lg:h-56 w-auto object-contain select-none filter drop-shadow-[0_0_30px_rgba(6,182,212,0.5)]"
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
