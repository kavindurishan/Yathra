import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import YathraBrandLogo from './YathraBrandLogo';
import heroBusImg from '../assets/hero_bus.jpg';

/**
 * Exact Methum-Construction-style Navbar / Route Transition Overlay:
 * Matches IntroSplash visually with 750ms hold + 500ms blur/scale/opacity fade-out (1250ms total).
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
    }, 1350);

    const doneTimer = setTimeout(() => {
      setVisible(false);
    }, 2050);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [location.pathname, disabled]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] bg-[#070b14] text-white flex flex-col items-center justify-center p-6 select-none transition-all duration-700 ease-out ${
        isExiting
          ? 'opacity-0 blur-lg scale-105 pointer-events-none'
          : 'opacity-100 blur-none scale-100 pointer-events-auto'
      }`}
      aria-hidden="true"
    >
      {/* Background Video + Animated Poster Fallback */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <img
          src={heroBusImg}
          alt=""
          className="w-full h-full object-cover filter brightness-[0.24] contrast-125 animate-slow-ken-burns"
        />
        <video
          autoPlay
          loop
          muted
          playsInline
          poster={heroBusImg}
          className="absolute inset-0 w-full h-full object-cover filter brightness-[0.24] contrast-125 scale-105 transition duration-700"
        >
          <source src="/hero-video.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-[#070b14]/70 backdrop-blur-[1.5px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(7,11,20,0.8)_65%,#070b14_100%)]" />
      </div>

      {/* Central Glow Orb */}
      <div
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] sm:w-[600px] h-[480px] sm:h-[600px] bg-indigo-500/20 rounded-full blur-[130px] pointer-events-none transition-all duration-700 ease-out z-0 ${
          isExiting ? 'scale-150 opacity-0' : 'scale-100 opacity-100'
        }`}
      />

      {/* Subtle Dot Grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.05] bg-[radial-gradient(#06b6d4_1px,transparent_1px)] [background-size:24px_24px] z-0"
        aria-hidden="true"
      />

      {/* Centered Logo + Laser Sweep Bar */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center text-center px-4 transition-all duration-700 ease-out ${
          isExiting ? 'scale-110 blur-md opacity-0' : 'scale-100 blur-none opacity-100'
        }`}
      >
        <YathraBrandLogo
          className="h-14 sm:h-16 md:h-20 w-auto filter drop-shadow-[0_0_35px_rgba(6,182,212,0.5)]"
          isSplash={false}
          forceTheme="dark"
        />

        <div className="w-56 sm:w-72 md:w-80 h-[2px] bg-slate-800 mt-4 relative overflow-hidden rounded-full">
          <div className="absolute top-0 left-0 w-1/2 h-full bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-laser-sweep" />
        </div>
      </div>
    </div>
  );
}
