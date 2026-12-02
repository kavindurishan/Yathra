import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLaunchSettings } from '../context/LaunchSettingsContext';
import {
  Bus,
  GraduationCap,
  Ticket,
  Info,
  Phone,
  LogIn,
  ShieldAlert,
  LayoutDashboard,
  ClipboardList,
  LayoutGrid,
  X,
  Users,
  Route as RouteIcon,
  Calendar,
  CreditCard,
  Tag,
  Star,
  ArrowLeft,
  LogOut
} from 'lucide-react';

// Gliding top laser beam + downward holographic spotlight cone
function SpotlightBeam({ activeIndex, tabCount }) {
  if (activeIndex < 0 || tabCount <= 0) return null;

  return (
    <div className="absolute inset-y-0 left-1.5 right-1.5 pointer-events-none">
      <div
        className="absolute top-0 bottom-0 flex flex-col items-center pointer-events-none transition-transform duration-300"
        style={{
          width: `${100 / tabCount}%`,
          transform: `translateX(${activeIndex * 100}%)`,
          transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)'
        }}
      >
        <div className="w-9 h-[3px] rounded-b-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 shadow-[0_0_12px_rgba(56,189,248,0.95)]" />
        <div
          className="w-16 flex-1"
          style={{
            background:
              'linear-gradient(180deg, rgba(59,130,246,0.26) 0%, rgba(56,189,248,0.07) 68%, transparent 100%)',
            clipPath: 'polygon(18% 0%, 82% 0%, 100% 100%, 0% 100%)'
          }}
        />
      </div>
    </div>
  );
}

export default function MobileBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin, lockAdmin } = useAuth();
  const { isBookingAllowed, openNoticeModal } = useLaunchSettings();
  const [adminDrawerOpen, setAdminDrawerOpen] = useState(false);

  const isAdminPath = location.pathname.startsWith('/admin');

  // Hide on Admin PIN gate screen
  if (isAdminPath && !isAdmin) {
    return null;
  }

  const goTo = (path, requireBookingGuard = false) => {
    if (requireBookingGuard && !isBookingAllowed) {
      openNoticeModal();
      return;
    }
    setAdminDrawerOpen(false);
    if (location.pathname !== path) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      navigate(path);
    }
  };

  // =========================================================================
  // ADMIN MOBILE / TABLET BOTTOM NAVIGATION (< lg)
  // =========================================================================
  if (isAdminPath && isAdmin) {
    const adminQuickTabs = [
      {
        key: 'dashboard',
        label: 'Dashboard',
        path: '/admin',
        icon: LayoutDashboard,
        isActive: location.pathname === '/admin'
      },
      {
        key: 'sliit',
        label: 'SLIIT Hub',
        path: '/admin/sliit-transit',
        icon: GraduationCap,
        isActive: location.pathname === '/admin/sliit-transit',
        isCampus: true
      },
      {
        key: 'buses',
        label: 'Buses',
        path: '/admin/buses',
        icon: Bus,
        isActive: location.pathname === '/admin/buses'
      },
      {
        key: 'bookings',
        label: 'Bookings',
        path: '/admin/bookings',
        icon: ClipboardList,
        isActive: location.pathname === '/admin/bookings'
      }
    ];

    const adminDrawerLinks = [
      { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
      { name: 'SLIIT Transit', path: '/admin/sliit-transit', icon: GraduationCap },
      { name: 'Manage Users', path: '/admin/users', icon: Users },
      { name: 'Manage Buses', path: '/admin/buses', icon: Bus },
      { name: 'Manage Routes', path: '/admin/routes', icon: RouteIcon },
      { name: 'Manage Schedules', path: '/admin/schedules', icon: Calendar },
      { name: 'Manage Bookings', path: '/admin/bookings', icon: ClipboardList },
      { name: 'Manage Payments', path: '/admin/payments', icon: CreditCard },
      { name: 'Manage Offers', path: '/admin/offers', icon: Tag },
      { name: 'Reviews', path: '/admin/reviews', icon: Star }
    ];

    const adminActiveIndex = adminDrawerOpen
      ? 4
      : adminQuickTabs.findIndex((t) => t.isActive);

    return (
      <>
        {adminDrawerOpen && (
          <>
            <div
              className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-sm lg:hidden"
              onClick={() => setAdminDrawerOpen(false)}
              aria-hidden="true"
            />
            <div className="fixed bottom-[calc(4.9rem+max(0.6rem,env(safe-area-inset-bottom)))] left-2.5 right-2.5 z-40 lg:hidden max-w-lg mx-auto bg-slate-900 border border-slate-700/80 rounded-2xl p-3 shadow-2xl text-slate-200 space-y-3 animate-fade-in">
              <div className="flex items-center justify-between px-1 pb-2 border-b border-slate-800">
                <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                  Admin Quick Navigation
                </span>
                <button
                  type="button"
                  onClick={() => setAdminDrawerOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                  aria-label="Close admin menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 max-h-[55vh] overflow-y-auto">
                {adminDrawerLinks.map((item) => {
                  const Icon = item.icon;
                  const active = location.pathname === item.path;
                  return (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => goTo(item.path)}
                      className={`flex items-center space-x-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer text-left ${
                        active
                          ? 'bg-primary-600 text-white shadow-md shadow-primary-500/20'
                          : 'bg-slate-800/70 text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => goTo('/')}
                  className="flex items-center justify-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-primary-400 text-xs font-bold transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Exit to Main Site</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAdminDrawerOpen(false);
                    lockAdmin();
                    navigate('/admin');
                  }}
                  className="flex items-center justify-center space-x-1.5 px-3 py-2 rounded-xl bg-rose-950/70 hover:bg-rose-900/80 border border-rose-800/60 text-rose-300 text-xs font-bold transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Lock Admin</span>
                </button>
              </div>
            </div>
          </>
        )}

        <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 no-print px-2.5 pb-[max(0.6rem,env(safe-area-inset-bottom))] pointer-events-none">
          <nav
            aria-label="Admin Mobile Navigation"
            className="pointer-events-auto relative max-w-lg mx-auto h-16 px-1.5 rounded-[24px] overflow-hidden backdrop-blur-xl bg-slate-900/95 border border-slate-700/80 shadow-[0_16px_38px_-6px_rgba(0,0,0,0.72),0_1px_0_rgba(255,255,255,0.08)_inset]"
          >
            <SpotlightBeam activeIndex={adminActiveIndex} tabCount={5} />

            <div className="relative z-10 grid grid-cols-5 items-center h-full">
              {adminQuickTabs.map((tab) => {
                const Icon = tab.icon;
                const active = tab.isActive && !adminDrawerOpen;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => goTo(tab.path)}
                    className="relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-2xl transition-all duration-200 active:scale-95 cursor-pointer"
                  >
                    <span
                      className={`relative flex items-center justify-center transition-all duration-300 ${
                        active
                          ? '-translate-y-0.5 scale-110 text-sky-400 drop-shadow-[0_0_8px_rgba(56,189,248,0.5)]'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {tab.isCampus && (
                        <span className="absolute -top-0.5 -right-1 flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                        </span>
                      )}
                    </span>
                    <span
                      className={`text-[10px] leading-tight tracking-tight ${
                        active ? 'font-black text-sky-400' : 'font-semibold text-slate-400'
                      }`}
                    >
                      {tab.label}
                    </span>
                  </button>
                );
              })}

              {/* More / Menu Drawer Toggle */}
              <button
                type="button"
                onClick={() => setAdminDrawerOpen((prev) => !prev)}
                className="relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-2xl transition-all duration-200 active:scale-95 cursor-pointer"
              >
                <span
                  className={`flex items-center justify-center transition-all duration-300 ${
                    adminDrawerOpen
                      ? '-translate-y-0.5 scale-110 text-sky-400 drop-shadow-[0_0_8px_rgba(56,189,248,0.5)]'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {adminDrawerOpen ? <X className="w-4 h-4" /> : <LayoutGrid className="w-4 h-4" />}
                </span>
                <span
                  className={`text-[10px] leading-tight tracking-tight ${
                    adminDrawerOpen ? 'font-black text-sky-400' : 'font-semibold text-slate-400'
                  }`}
                >
                  Menu
                </span>
              </button>
            </div>
          </nav>
        </div>
      </>
    );
  }

  // =========================================================================
  // CUSTOMER MOBILE BOTTOM NAVIGATION (< md)
  // =========================================================================
  const customerTabs = [
    {
      key: 'campus',
      label: 'SLIIT',
      path: '/',
      icon: GraduationCap,
      isActive: location.pathname === '/' || location.pathname === '/sliit-transit',
      isCampus: true
    },
    {
      key: 'public',
      label: 'Public',
      path: '/public',
      icon: Bus,
      isActive: location.pathname === '/public' || location.pathname.startsWith('/schedules')
    },
    ...(user && isAdmin
      ? [
          {
            key: 'bookings',
            label: 'Journeys',
            path: '/bookings',
            icon: Ticket,
            isActive: location.pathname === '/bookings'
          },
          {
            key: 'contact',
            label: 'Contact',
            path: '/contact',
            icon: Phone,
            isActive: location.pathname === '/contact'
          },
          {
            key: 'admin',
            label: 'Admin',
            path: '/admin',
            icon: ShieldAlert,
            isActive: false,
            isAdminTab: true
          }
        ]
      : user && !isAdmin
      ? [
          {
            key: 'bookings',
            label: 'Journeys',
            path: '/bookings',
            icon: Ticket,
            isActive: location.pathname === '/bookings'
          },
          {
            key: 'about',
            label: 'About',
            path: '/about',
            icon: Info,
            isActive: location.pathname === '/about'
          },
          {
            key: 'contact',
            label: 'Contact',
            path: '/contact',
            icon: Phone,
            isActive: location.pathname === '/contact'
          }
        ]
      : isAdmin && !user
      ? [
          {
            key: 'about',
            label: 'About',
            path: '/about',
            icon: Info,
            isActive: location.pathname === '/about'
          },
          {
            key: 'contact',
            label: 'Contact',
            path: '/contact',
            icon: Phone,
            isActive: location.pathname === '/contact'
          },
          {
            key: 'admin',
            label: 'Admin',
            path: '/admin',
            icon: ShieldAlert,
            isActive: false,
            isAdminTab: true
          }
        ]
      : [
          {
            key: 'about',
            label: 'About',
            path: '/about',
            icon: Info,
            isActive: location.pathname === '/about'
          },
          {
            key: 'contact',
            label: 'Contact',
            path: '/contact',
            icon: Phone,
            isActive: location.pathname === '/contact'
          },
          {
            key: 'login',
            label: 'Log In',
            path: '/login',
            icon: LogIn,
            isActive: location.pathname === '/login' || location.pathname === '/register',
            requireBookingGuard: true
          }
        ])
  ];

  const activeIndex = customerTabs.findIndex((t) => t.isActive);

  return (
    <div className="md:hidden fixed inset-x-0 bottom-0 z-40 no-print px-2.5 pb-[max(0.6rem,env(safe-area-inset-bottom))] pointer-events-none">
      <nav
        aria-label="Mobile Navigation"
        className="pointer-events-auto relative max-w-lg mx-auto h-16 px-1.5 rounded-[24px] overflow-hidden backdrop-blur-xl bg-white/95 dark:bg-slate-900/95 border border-slate-200/90 dark:border-slate-700/80 shadow-[0_12px_32px_-6px_rgba(15,23,42,0.18),0_1px_0_rgba(255,255,255,0.85)_inset] dark:shadow-[0_16px_38px_-6px_rgba(0,0,0,0.72),0_1px_0_rgba(255,255,255,0.08)_inset]"
      >
        <SpotlightBeam activeIndex={activeIndex} tabCount={customerTabs.length} />

        <div className="relative z-10 grid grid-cols-5 items-center h-full">
          {customerTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => goTo(tab.path, tab.requireBookingGuard)}
                className="relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-2xl transition-all duration-200 active:scale-95 cursor-pointer"
              >
                <span
                  className={`relative flex items-center justify-center transition-all duration-300 ${
                    tab.isActive
                      ? '-translate-y-0.5 scale-110 text-blue-600 dark:text-sky-400 drop-shadow-[0_0_8px_rgba(56,189,248,0.45)]'
                      : tab.isAdminTab
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.isCampus && (
                    <span className="absolute -top-0.5 -right-1 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                    </span>
                  )}
                </span>

                <span
                  className={`text-[10px] leading-tight tracking-tight ${
                    tab.isActive
                      ? 'font-black text-blue-600 dark:text-sky-400'
                      : tab.isAdminTab
                      ? 'font-bold text-emerald-600 dark:text-emerald-400'
                      : 'font-semibold text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
