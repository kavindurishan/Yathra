import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  GraduationCap, Clock, ArrowRight, ShieldCheck, X, Sparkles, Bus
} from 'lucide-react';
import { useLaunchSettings } from '../context/LaunchSettingsContext';

export default function PublicBookingNoticeModal({ onBypassAdmin }) {
  const navigate = useNavigate();
  const { isNoticeModalOpen, closeNoticeModal, settings, isAdmin } = useLaunchSettings();

  if (!isNoticeModalOpen) return null;

  const handleGoToCampus = () => {
    closeNoticeModal();
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    navigate('/sliit-transit');
  };

  const handleAdminBypass = () => {
    closeNoticeModal();
    if (onBypassAdmin) {
      onBypassAdmin();
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fade-in select-none cursor-pointer"
      onClick={closeNoticeModal}
    >
      {/* Dark Dim Backdrop with Glassmorphic Blur */}
      <div 
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-md transition-opacity duration-300 pointer-events-none"
      />

      {/* Main Luxury Obsidian VIP Boarding Pass */}
      <div 
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md md:max-w-2xl max-h-[90vh] overflow-y-auto bg-slate-900/95 text-white border-2 border-cyan-500/60 rounded-2xl sm:rounded-3xl shadow-2xl shadow-cyan-500/20 z-10 transition-all transform scale-100 backdrop-blur-xl cursor-default my-auto"
      >
        {/* Animated Top Glowing Laser Accent Line (Cyan to Indigo) */}
        <div className="h-1.5 sm:h-2 bg-gradient-to-r from-cyan-400 via-sky-500 to-indigo-500 shadow-[0_0_15px_rgba(6,182,212,0.7)] animate-pulse" />

        {/* Ambient Glow Orbs behind the ticket */}
        <div className="absolute -top-24 -right-24 w-56 h-56 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-56 h-56 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Boarding Pass Body (Left Info + Right Tear-off Stub) */}
        <div className="p-4 sm:p-7 flex flex-col md:flex-row items-stretch justify-between gap-4 sm:gap-6 relative">
          
          {/* Perforated Ticket Notches (Cutouts on left & right borders) */}
          <div className="hidden md:block absolute -left-3.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-slate-950 border border-slate-800 shadow-inner z-20" />
          <div className="hidden md:block absolute -right-3.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-slate-950 border border-slate-800 shadow-inner z-20" />

          {/* Left Main Ticket Section */}
          <div className="flex-1 space-y-3 sm:space-y-4">
            
            {/* Top Barcode Header / Ticket Category */}
            <div className="flex items-center justify-between border-b border-dashed border-slate-800 pb-2.5 sm:pb-3">
              <div className="flex items-center space-x-2">
                <span className="px-2 sm:px-2.5 py-0.5 rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 text-slate-950 font-black text-[10px] tracking-wider uppercase font-mono shadow-xs">
                  ★ VIP ACCESS
                </span>
                <span className="hidden sm:inline text-slate-400 font-mono text-xs tracking-wider">
                  YT-LUXURY-2026
                </span>
              </div>

              <div className="flex items-center space-x-1.5 font-mono text-[11px] sm:text-xs font-extrabold text-cyan-400">
                <span className="relative flex h-2 w-2 sm:h-2.5 sm:w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 sm:h-2.5 sm:w-2.5 bg-cyan-500" />
                </span>
                <span>STANDBY MODE</span>
              </div>
            </div>

            {/* Title with Shimmer & Ellipsis Animation */}
            <div className="space-y-1 sm:space-y-1.5">
              <h2 className="text-xl sm:text-3xl font-black tracking-tight leading-snug text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-100 to-sky-300">
                <span>Public Booking Launching Soon</span>
                <span className="inline-block animate-pulse text-cyan-400 ml-0.5">...</span>
              </h2>
              <p className="text-xs sm:text-[13px] text-slate-300 font-medium leading-relaxed">
                {settings?.modalMessage || 'Intercity highway seat reservations are currently undergoing final fleet readiness checks. SLIIT University Shuttle routes are 100% active and booking right now.'}
              </p>
            </div>

            {/* Operational Matrix Status Blocks */}
            <div className="grid grid-cols-2 gap-2 sm:gap-2.5 pt-0.5 sm:pt-1 text-left font-mono">
              <div className="p-2 sm:p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/90 shadow-inner">
                <span className="text-[9px] sm:text-[10px] text-slate-400 block font-sans font-semibold">
                  INTERCITY EXPRESSWAY
                </span>
                <span className="text-[11px] sm:text-xs font-black text-sky-400 flex items-center space-x-1 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse shrink-0" />
                  <span className="truncate">TESTING IN PROGRESS</span>
                </span>
              </div>
              <div className="p-2 sm:p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 shadow-inner">
                <span className="text-[9px] sm:text-[10px] text-emerald-300 block font-sans font-semibold">
                  CAMPUS SHUTTLE
                </span>
                <span className="text-[11px] sm:text-xs font-black text-emerald-400 flex items-center space-x-1 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                  <span className="truncate">100% BOARDING NOW</span>
                </span>
              </div>
            </div>

          </div>

          {/* Dashed Tear-Off Divider */}
          <div className="hidden md:block border-l-2 border-dashed border-slate-800 relative my-1" />

          {/* Right Ticket Stub Section: Campus Boarding Action */}
          <div className="md:w-56 flex flex-row md:flex-col justify-between items-center text-left md:text-center gap-3 p-3 sm:p-4 rounded-2xl bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 border border-slate-800 shadow-inner">
            <div className="flex flex-row md:flex-col items-center gap-2.5 md:gap-2 md:my-auto md:py-2 min-w-0">
              <div className="w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-lg md:shadow-xl shadow-cyan-500/30 text-lg md:text-2xl border border-cyan-400/40 transform hover:rotate-6 transition-transform">
                🎓
              </div>
              <div className="min-w-0">
                <span className="block font-black text-white text-xs sm:text-sm tracking-tight truncate">
                  Gate S-01 Open
                </span>
                <span className="block text-[10px] sm:text-[11px] text-slate-400 font-medium truncate">
                  SLIIT Campus Transit
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoToCampus}
              className="shrink-0 md:w-full py-2.5 md:py-3 px-3.5 md:px-4 rounded-xl bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-xs shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 hover:scale-[1.02] active:scale-[0.99] transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <span>Board Shuttle</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>

        {/* Ticket Barcode Footer Strip */}
        <div className="bg-slate-950/90 border-t border-slate-800/80 py-2 sm:py-2.5 px-4 sm:px-6 flex items-center justify-between text-[10px] sm:text-[11px] text-slate-400 font-mono">
          <span className="text-cyan-400 font-bold flex items-center space-x-1.5">
            <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-cyan-400" />
            <span>YATHRA VIP BOARDING</span>
          </span>
          <span className="hidden sm:inline tracking-widest text-slate-500">
            ||| | |||| || | ||||| | ||
          </span>
          <span className="text-slate-500 text-[10px] font-mono tracking-wider">
            <span className="sm:hidden">TAP OUTSIDE TO CLOSE</span>
            <span className="hidden sm:inline">TAP ANYWHERE OUTSIDE TO DISMISS</span>
          </span>
        </div>

        {/* Discreet Admin Bypass Link (Only for logged-in Admins) */}
        {isAdmin && (
          <div className="bg-slate-950 px-6 py-2 border-t border-slate-800/50 flex items-center justify-center space-x-2 text-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="text-slate-500 font-medium">Admin Mode:</span>
            <button
              type="button"
              onClick={handleAdminBypass}
              className="text-cyan-400 hover:underline font-bold cursor-pointer"
            >
              Bypass restriction for testing →
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
