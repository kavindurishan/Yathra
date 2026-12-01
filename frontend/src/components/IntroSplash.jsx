import React, { useState, useEffect, useCallback } from 'react';
import YathraBrandLogo from './YathraBrandLogo';

/**
 * Minimal Methum-Construction-inspired Split-Curtain Intro Splash.
 * Shows only the frameless Yathra brand logo centered over a dark-indigo split curtain.
 */
export default function IntroSplash({ onComplete }) {
  const [phase, setPhase] = useState('loading'); // 'loading' | 'splitting'

  const triggerExit = useCallback(() => {
    setPhase((prev) => {
      if (prev === 'splitting') return prev;
      setTimeout(() => {
        onComplete?.();
      }, 720);
      return 'splitting';
    });
  }, [onComplete]);

  useEffect(() => {
    const timer = setTimeout(() => {
      triggerExit();
    }, 1350);

    return () => clearTimeout(timer);
  }, [triggerExit]);

  const isSplitting = phase === 'splitting';

  return (
    <div
      className={`fixed inset-0 z-[100] overflow-hidden select-none ${
        isSplitting ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
      aria-label="Yathra loading intro"
    >
      {/* Top Split Curtain */}
      <div
        className={`absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-slate-950 via-slate-900 to-[#151754] transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.175,1)] ${
          isSplitting ? '-translate-y-full' : 'translate-y-0'
        }`}
      />

      {/* Bottom Split Curtain */}
      <div
        className={`absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-slate-950 via-slate-900 to-[#151754] transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.175,1)] ${
          isSplitting ? 'translate-y-full' : 'translate-y-0'
        }`}
      />

      {/* Centered Frameless Logo Only */}
      <div
        className={`relative z-10 h-full w-full flex items-center justify-center px-6 transition-all duration-300 ${
          isSplitting ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
        }`}
      >
        <div className="relative flex items-center justify-center animate-fade-in-up">
          <div className="absolute w-64 h-64 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none" />
          <YathraBrandLogo
            className="h-24 sm:h-32 md:h-36 w-auto filter drop-shadow-[0_12px_36px_rgba(79,102,255,0.4)]"
            isSplash={false}
            forceTheme="dark"
          />
        </div>
      </div>
    </div>
  );
}
