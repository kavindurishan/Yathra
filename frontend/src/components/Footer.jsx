import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import YathraBrandLogo from './YathraBrandLogo';
import WeAcceptPaymentStrip from './PaymentLogos';
import { FacebookIcon, WhatsAppIcon, LinkedInIcon, InstagramIcon, YouTubeIcon } from './SocialIcons';
import { api } from '../services/api';
import { useLaunchSettings } from '../context/LaunchSettingsContext';
import { 
  Phone, Mail, MapPin, Clock, ShieldCheck, 
  Bus, Compass, Heart, ArrowRight, Shield, X, 
  Lock, Navigation, Sparkles, CheckCircle2, ChevronRight
} from 'lucide-react';

export default function Footer() {
  const { isBookingAllowed, openNoticeModal } = useLaunchSettings();
  const [activePolicy, setActivePolicy] = useState(null);

  const handleGuardedLinkClick = (e) => {
    if (!isBookingAllowed) {
      e.preventDefault();
      openNoticeModal();
    }
  };
  const [popularRoutes, setPopularRoutes] = useState([
    { startingLocation: 'Colombo', destination: 'Kandy' },
    { startingLocation: 'Colombo', destination: 'Galle' },
    { startingLocation: 'Colombo', destination: 'Matara' },
    { startingLocation: 'Colombo', destination: 'Anuradhapura' },
    { startingLocation: 'Colombo', destination: 'Badulla' },
    { startingLocation: 'Colombo', destination: 'Jaffna' }
  ]);

  // Load dynamically ranked routes based on real passenger booking counts
  useEffect(() => {
    let isMounted = true;
    api.routes.getPopular()
      .then(res => {
        if (isMounted && res && res.success && res.routes && res.routes.length > 0) {
          setPopularRoutes(res.routes);
        }
      })
      .catch(() => {
        // Fallback default list remains active
      });
    return () => { isMounted = false; };
  }, []);

  const policyContents = {
    'Terms of Service': {
      title: 'Terms of Service',
      titleSi: 'සේවා කොන්දේසි (Terms of Service)',
      content: (
        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <p>Welcome to Yathra. By accessing or reserving bus seats via our digital mobility platform, you agree to comply with these terms.</p>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-400">
            <li>Seat reservations are verified and confirmed in real time with authorized bus operators.</li>
            <li>Passengers must present their digital QR ticket or valid PNR reference along with identification prior to boarding.</li>
            <li>Yathra facilitates seat reservations and schedule telemetry in compliance with Sri Lankan National Transport Commission (NTC) and Provincial Transport Authorities guidelines.</li>
          </ul>
        </div>
      )
    },
    'Privacy Policy': {
      title: 'Privacy Policy',
      titleSi: 'පෞද්ගලිකත්ව ප්‍රතිපත්තිය (Privacy Policy)',
      content: (
        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <p>Yathra is dedicated to safeguarding passenger privacy and personal data protection.</p>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-400">
            <li>Contact information (phone number, email) is strictly used for ticket dispatch, SMS booking confirmation, and conductor live trip updates.</li>
            <li>All electronic payment transactions are encrypted using bank-grade protocols. Yathra never stores raw credit or debit card data.</li>
            <li>Real-time GPS coordinates are broadcast solely for live transit tracking and route telemetry during designated trips.</li>
          </ul>
        </div>
      )
    },
    'Cookie Policy': {
      title: 'Cookie Policy',
      titleSi: 'කුකීස් ප්‍රතිපත්තිය (Cookie Policy)',
      content: (
        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <p>Yathra uses local session storage and essential cookies to provide a smooth, secure reservation journey.</p>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-400">
            <li>Session Authentication: Safely keeps you signed in across schedule selections and checkout screens.</li>
            <li>Preferences: Retains your selected theme (dark/light) and recent travel corridor selections.</li>
            <li>We do not sell passenger search information or deploy third-party intrusive tracking scripts.</li>
          </ul>
        </div>
      )
    },
    'Ticket Policy': {
      title: 'Ticket Policy',
      titleSi: 'ප්‍රවේශපත්‍ර ප්‍රතිපත්තිය (Ticket Policy)',
      content: (
        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <p>Official ticketing rules applicable to all Expressway and Intercity coach services:</p>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-400">
            <li>Passengers are requested to be present at the terminal or highway interchange halt at least <strong>15 minutes</strong> before scheduled departure.</li>
            <li>Digital boarding passes with QR codes displayed on smartphones are 100% valid. Physical printouts are not mandatory.</li>
            <li><strong>Women Priority Seats:</strong> Designated seats are reserved for female travelers to guarantee passenger safety and comfort on long-distance routes.</li>
          </ul>
        </div>
      )
    },
    'Refund Policy': {
      title: 'Refund & Cancellation Policy',
      titleSi: 'මුදල් ආපසු ගෙවීම් සහ අවලංගු කිරීමේ ප්‍රතිපත්තිය',
      content: (
        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <p>Transparent cancellation tiers based on hours remaining before scheduled coach departure:</p>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-400">
            <li><strong>More than 24 hours prior to departure:</strong> 90% refund.</li>
            <li><strong>12 to 24 hours prior to departure:</strong> 75% refund.</li>
            <li><strong>3 to 12 hours prior to departure:</strong> 50% refund.</li>
            <li><strong>Less than 3 hours prior to departure:</strong> Non-refundable.</li>
            <li><strong>Free Rescheduling:</strong> Change journey date or time within 5 minutes without any deduction.</li>
          </ul>
        </div>
      )
    }
  };

  const policyLinks = [
    'Terms of Service',
    'Privacy Policy',
    'Cookie Policy',
    'Ticket Policy',
    'Refund Policy'
  ];

  return (
    <footer className="relative w-full no-print bg-[#060b17] text-slate-300 border-t border-slate-800/80 overflow-hidden font-sans">
      
      {/* Subtle Expressway Road Grid & Ambient Glow Pattern */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.035] bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px]" 
        aria-hidden="true"
      />
      <div 
        className="absolute -top-32 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" 
        aria-hidden="true"
      />
      <div 
        className="absolute -bottom-32 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" 
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-24 sm:pt-12 md:pb-12">

        {/* ========================================================== */}
        {/* 5-COLUMN BALANCED CONTENT GRID                             */}
        {/* ========================================================== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 xl:gap-8 pb-10 border-b border-slate-800/80">
          
          {/* Column 1: Brand Logo & We Accept Payment Badges */}
          <div className="space-y-4">
            <div>
              <Link to="/" className="inline-flex items-center group overflow-visible">
                <YathraBrandLogo 
                  className="h-12 sm:h-14 md:h-16 w-auto filter drop-shadow-sm group-hover:scale-[1.03] transition-transform duration-200" 
                  forceTheme="dark" 
                  animated={true} 
                />
              </Link>
            </div>

            {/* "We accept" payment strip placed directly under the logo */}
            <div className="pt-1">
              <WeAcceptPaymentStrip showTitle={true} />
            </div>
          </div>

          {/* Column 2: Popular Transit Corridors (Ranked dynamically by customer booking count) */}
          <div className="space-y-3">
            <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-widest block">
              Popular Express Corridors
            </span>
            <ul className="space-y-2 text-xs">
              {popularRoutes.map((route) => (
                <li key={route._id || `${route.startingLocation}-${route.destination}`}>
                  <Link 
                    to={`/schedules?from=${encodeURIComponent(route.startingLocation)}&to=${encodeURIComponent(route.destination)}`} 
                    onClick={handleGuardedLinkClick}
                    className="text-slate-400 hover:text-cyan-300 transition-colors inline-block py-0.5 cursor-pointer"
                  >
                    {route.startingLocation} ⇄ {route.destination}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Quick Navigation & Passenger Tools */}
          <div className="space-y-3">
            <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-widest block">
              Passenger Links
            </span>
            <ul className="space-y-2 text-xs">
              <li>
                <Link 
                  to="/" 
                  onClick={handleGuardedLinkClick}
                  className="text-slate-400 hover:text-cyan-300 transition-colors inline-block py-0.5 cursor-pointer"
                >
                  Find Available Buses
                </Link>
              </li>
              <li>
                <Link 
                  to="/schedules" 
                  onClick={handleGuardedLinkClick}
                  className="text-slate-400 hover:text-cyan-300 transition-colors inline-block py-0.5 cursor-pointer"
                >
                  Live Timetables
                </Link>
              </li>
              <li>
                <Link 
                  to="/bookings" 
                  onClick={handleGuardedLinkClick}
                  className="text-slate-400 hover:text-cyan-300 transition-colors inline-block py-0.5 cursor-pointer"
                >
                  My Bookings
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-slate-400 hover:text-cyan-300 transition-colors inline-block py-0.5">
                  About Yathra
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-slate-400 hover:text-cyan-300 transition-colors inline-block py-0.5">
                  Contact &amp; Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Connect With Us (Social Networks in same row) */}
          <div className="space-y-3">
            <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-widest block">
              Connect With Us
            </span>
            <p className="text-xs text-slate-400 leading-relaxed">
              Follow Yathra on official networks for live expressway alerts, route additions &amp; notices.
            </p>

            {/* Proper Official Social Media Icons */}
            <div className="flex items-center space-x-2 pt-1 flex-wrap gap-y-2">
              <a 
                href="https://facebook.com" 
                target="_blank" 
                rel="noreferrer" 
                className="w-9 h-9 rounded-xl bg-slate-900/90 hover:bg-[#1877F2]/20 border border-slate-800 hover:border-[#1877F2]/60 text-slate-400 hover:text-[#1877F2] flex items-center justify-center transition-all duration-200 hover:scale-110 shadow-xs"
                title="Facebook"
              >
                <FacebookIcon className="w-4 h-4" />
              </a>
              <a 
                href="https://wa.me/94778277802?text=Hello%20Yathra%20Support%2C%20I%20would%20like%20to%20inquire%20about%20bus%20services." 
                target="_blank" 
                rel="noreferrer" 
                className="w-9 h-9 rounded-xl bg-slate-900/90 hover:bg-[#25D366]/20 border border-slate-800 hover:border-[#25D366]/60 text-slate-400 hover:text-[#25D366] flex items-center justify-center transition-all duration-200 hover:scale-110 shadow-xs"
                title="WhatsApp (+94 77 827 7802)"
              >
                <WhatsAppIcon className="w-4 h-4" />
              </a>
              <a 
                href="https://linkedin.com" 
                target="_blank" 
                rel="noreferrer" 
                className="w-9 h-9 rounded-xl bg-slate-900/90 hover:bg-[#0A66C2]/20 border border-slate-800 hover:border-[#0A66C2]/60 text-slate-400 hover:text-[#0A66C2] flex items-center justify-center transition-all duration-200 hover:scale-110 shadow-xs"
                title="LinkedIn"
              >
                <LinkedInIcon className="w-4 h-4" />
              </a>
              <a 
                href="https://instagram.com" 
                target="_blank" 
                rel="noreferrer" 
                className="w-9 h-9 rounded-xl bg-slate-900/90 hover:bg-[#E1306C]/20 border border-slate-800 hover:border-[#E1306C]/60 text-slate-400 hover:text-[#E1306C] flex items-center justify-center transition-all duration-200 hover:scale-110 shadow-xs"
                title="Instagram"
              >
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a 
                href="https://youtube.com" 
                target="_blank" 
                rel="noreferrer" 
                className="w-9 h-9 rounded-xl bg-slate-900/90 hover:bg-[#FF0000]/20 border border-slate-800 hover:border-[#FF0000]/60 text-slate-400 hover:text-[#FF0000] flex items-center justify-center transition-all duration-200 hover:scale-110 shadow-xs"
                title="YouTube"
              >
                <YouTubeIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 5: 24/7 Transit Support Desk & All Contacts */}
          <div className="space-y-3">
            <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-widest block">
              24/7 Transit Support Desk
            </span>
            <p className="text-xs text-slate-400 leading-relaxed">
              Assisting passengers islandwide with coach schedules, cancellations &amp; live tracking.
            </p>

            <div className="space-y-2.5 pt-1 text-xs">
              <a 
                href="tel:+94778277802" 
                className="flex items-center space-x-2.5 p-2 rounded-xl bg-slate-900/80 hover:bg-slate-850 border border-slate-800 hover:border-cyan-700/60 text-slate-300 hover:text-white transition-all group"
              >
                <div className="w-7 h-7 rounded-lg bg-cyan-950 border border-cyan-800/60 flex items-center justify-center text-cyan-400 shrink-0">
                  <Phone className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-500 block">Call Hotline • Tap to Call</span>
                  <span className="font-mono font-bold text-xs text-cyan-400 group-hover:text-cyan-300">+94 77 827 7802</span>
                </div>
              </a>

              <a 
                href="https://wa.me/94778277802?text=Hello%20Yathra%20Support%2C%20I%20would%20like%20to%20inquire%20about%20bus%20services." 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center space-x-2.5 p-2 rounded-xl bg-slate-900/80 hover:bg-slate-850 border border-slate-800 hover:border-emerald-700/60 text-slate-300 hover:text-white transition-all group"
              >
                <div className="w-7 h-7 rounded-lg bg-emerald-950 border border-emerald-800/60 flex items-center justify-center text-emerald-400 shrink-0">
                  <WhatsAppIcon className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-500 block">WhatsApp Desk • Chat Now</span>
                  <span className="font-mono font-bold text-xs text-emerald-400 group-hover:text-emerald-300">+94 77 827 7802</span>
                </div>
              </a>

              <a 
                href="mailto:krmgroup.sl@gmail.com"
                className="flex items-center space-x-2.5 p-2 rounded-xl bg-slate-900/80 hover:bg-slate-850 border border-slate-800 hover:border-sky-700/60 text-slate-300 hover:text-white transition-all group"
              >
                <div className="w-7 h-7 rounded-lg bg-sky-950 border border-sky-800/60 flex items-center justify-center text-sky-400 shrink-0">
                  <Mail className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[9px] uppercase font-bold text-slate-500 block">Email Support</span>
                  <span className="font-mono text-xs text-slate-300 group-hover:text-sky-300 truncate block">krmgroup.sl@gmail.com</span>
                </div>
              </a>

              <a 
                href="https://www.google.com/maps/search/?api=1&query=166%2F5%2C+Stanley+Tilakaratne+Mawatha%2C+Nugegoda%2C+Sri+Lanka"
                target="_blank"
                rel="noreferrer"
                className="flex items-start space-x-2.5 p-2 rounded-xl bg-slate-900/80 hover:bg-slate-850 border border-slate-800 hover:border-amber-700/60 text-slate-300 hover:text-white transition-all group"
              >
                <div className="w-7 h-7 rounded-lg bg-amber-950/90 border border-amber-800/60 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
                  <MapPin className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[9px] uppercase font-bold text-slate-500 block">Office Location • Open in Maps ↗</span>
                  <span className="text-[11px] font-semibold text-slate-300 group-hover:text-amber-300 leading-snug block">166/5, Stanely Thilakaratna Mawatha, Nugegoda</span>
                </div>
              </a>
            </div>
          </div>

        </div>

        {/* ========================================================== */}
        {/* POLICY LINKS (Exact words from user's image)               */}
        {/* ========================================================== */}
        <div className="py-5 flex flex-wrap items-center gap-x-6 sm:gap-x-8 gap-y-2 border-b border-slate-800/80">
          {policyLinks.map((policy) => (
            <button
              key={policy}
              type="button"
              onClick={() => setActivePolicy(policy)}
              className="text-xs sm:text-sm font-medium text-slate-300 hover:text-cyan-400 transition-colors cursor-pointer text-left"
            >
              {policy}
            </button>
          ))}
        </div>

        {/* ========================================================== */}
        {/* BOTTOM COPYRIGHT & CREDITS (Exact words from user's image)  */}
        {/* ========================================================== */}
        <div className="pt-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs sm:text-sm">
          <div className="space-y-1">
            <p className="text-slate-400 font-normal">
              &copy; 2026 Yathra. All Rights Reserved.
            </p>
            <p className="text-[11px] sm:text-xs text-slate-500 font-normal">
              A Technology Division of KRM Group
            </p>
          </div>

          <div className="sm:text-right">
            <p className="text-slate-300 font-normal flex items-center flex-wrap gap-1">
              <span>Designed &amp; Developed with</span>
              <span className="text-rose-500 font-bold inline-block mx-0.5">♡</span>
              <span>by</span>
              <a 
                href="#krm" 
                onClick={(e) => { e.preventDefault(); }}
                className="text-sky-400 hover:text-sky-300 font-semibold hover:underline"
              >
                KRM Technologies
              </a>
            </p>
          </div>
        </div>

      </div>

      {/* ========================================================== */}
      {/* INTERACTIVE POLICY DRAWER MODAL                            */}
      {/* ========================================================== */}
      {activePolicy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="max-w-lg w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-4 text-white relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Shield className="w-4 h-4 text-cyan-400" />
                  <span>{policyContents[activePolicy]?.title}</span>
                </h3>
                <span className="text-[10px] text-slate-400">{policyContents[activePolicy]?.titleSi}</span>
              </div>
              <button
                type="button"
                onClick={() => setActivePolicy(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto pr-1">
              {policyContents[activePolicy]?.content}
            </div>

            <div className="pt-2 flex justify-end border-t border-slate-800">
              <button
                type="button"
                onClick={() => setActivePolicy(null)}
                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </footer>
  );
}
