import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import YathraBrandLogo from './YathraBrandLogo';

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

      {/* Centered Logo + Laser Sweep Bar */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center transition-all duration-500 ease-out ${
          isExiting ? 'scale-105 blur-sm opacity-0' : 'scale-100 blur-none opacity-100'
        }`}
      >
        <YathraBrandLogo
          className="h-16 sm:h-20 md:h-24 w-auto filter drop-shadow-[0_0_28px_rgba(6,182,212,0.45)]"
          isSplash={false}
          forceTheme="dark"
        />

        <div className="w-48 sm:w-64 h-[2px] bg-slate-800/80 mt-3.5 relative overflow-hidden rounded-full">
          <div className="absolute top-0 left-0 w-1/2 h-full bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-laser-sweep" />
        </div>
      </div>
    </div>
  );
}
