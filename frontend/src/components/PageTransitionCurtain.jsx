import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import YathraBrandLogo from './YathraBrandLogo';

/**
 * Methum-style full-screen logo curtain triggered on Navbar & route changes.
 * Slides in from bottom with only the frameless Yathra logo, then sweeps upward.
 */
export default function PageTransitionCurtain({ disabled = false }) {
  const location = useLocation();
  const prevPathRef = useRef(location.pathname);
  const [phase, setPhase] = useState('idle'); // 'idle' | 'entering' | 'in' | 'out'

  useEffect(() => {
    if (disabled) {
      prevPathRef.current = location.pathname;
      return;
    }

    if (prevPathRef.current === location.pathname) return;
    prevPathRef.current = location.pathname;

    setPhase('entering');

    const rafId = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setPhase('in');
      });
    });

    const holdTimer = setTimeout(() => {
      setPhase('out');
    }, 950);

    const endTimer = setTimeout(() => {
      setPhase('idle');
    }, 1650);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(holdTimer);
      clearTimeout(endTimer);
    };
  }, [location.pathname, disabled]);

  if (phase === 'idle') return null;

  const translateClass =
    phase === 'entering'
      ? 'translate-y-full'
      : phase === 'in'
      ? 'translate-y-0'
      : '-translate-y-full';

  return (
    <div
      className={`fixed inset-0 z-[90] flex items-center justify-center bg-gradient-to-br from-slate-950 via-[#151754] to-[#23278f] pointer-events-none select-none transition-transform ease-[cubic-bezier(0.77,0,0.175,1)] ${translateClass}`}
      style={{ transitionDuration: '650ms' }}
      aria-hidden="true"
    >
      <div className="absolute w-72 h-72 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />

      <div className="relative z-10 flex items-center justify-center px-6">
        <YathraBrandLogo
          className="h-14 sm:h-16 w-auto filter drop-shadow-[0_10px_30px_rgba(6,182,212,0.35)]"
          isSplash={false}
          forceTheme="dark"
        />
      </div>
    </div>
  );
}
