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

    return (
      <>
        {adminDrawerOpen && (
          <>
            <div
              className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-sm lg:hidden"
              onClick={() => setAdminDrawerOpen(false)}
              aria-hidden="true"
            />
            <div className="fixed bottom-[calc(4.25rem+env(safe-area-inset-bottom))] left-2 right-2 z-40 lg:hidden bg-slate-900 border border-slate-700/80 rounded-2xl p-3 shadow-2xl text-slate-200 space-y-3 animate-fade-in">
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

        <nav
          aria-label="Admin Mobile Navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 no-print bg-slate-900/95 backdrop-blur-xl border-t border-slate-800 shadow-[0_-8px_30px_rgba(0,0,0,0.45)] pb-[env(safe-area-inset-bottom)]"
        >
          <div className="grid grid-cols-5 items-center max-w-lg mx-auto px-1.5 h-16">
            {adminQuickTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => goTo(tab.path)}
                  className="relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-2xl transition-all duration-200 active:scale-95 cursor-pointer"
                >
                  {tab.isActive && (
                    <span
                      className={`absolute top-0 w-7 h-0.5 rounded-full ${
                        tab.isCampus ? 'bg-blue-400' : 'bg-primary-400'
                      }`}
                    />
                  )}
                  <span
                    className={`relative flex items-center justify-center transition-all duration-200 ${
                      tab.isCampus && tab.isActive
                        ? 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/30 px-3 py-1 rounded-xl -translate-y-0.5'
                        : tab.isActive
                        ? 'bg-primary-600/20 text-primary-400 px-3 py-1 rounded-xl -translate-y-0.5'
                        : 'text-slate-400 hover:text-slate-200 px-3 py-1'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.isCampus && (
                      <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                      </span>
                    )}
                  </span>
                  <span
                    className={`text-[10px] leading-tight tracking-tight ${
                      tab.isActive ? 'font-black text-white' : 'font-semibold text-slate-400'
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
              {adminDrawerOpen && (
                <span className="absolute top-0 w-7 h-0.5 rounded-full bg-cyan-400" />
              )}
              <span
                className={`flex items-center justify-center px-3 py-1 rounded-xl transition-all duration-200 ${
                  adminDrawerOpen
                    ? 'bg-cyan-600/25 text-cyan-300 -translate-y-0.5'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {adminDrawerOpen ? <X className="w-4 h-4" /> : <LayoutGrid className="w-4 h-4" />}
              </span>
              <span
                className={`text-[10px] leading-tight tracking-tight ${
                  adminDrawerOpen ? 'font-black text-cyan-300' : 'font-semibold text-slate-400'
                }`}
              >
                Menu
              </span>
            </button>
          </div>
        </nav>
      </>
    );
  }

  // =========================================================================
  // CUSTOMER MOBILE BOTTOM NAVIGATION (< md)
  // =========================================================================
  const customerTabs = [
    {
      key: 'public',
      label: 'Public',
      path: '/',
      icon: Bus,
      isActive: location.pathname === '/' || location.pathname.startsWith('/schedules')
    },
    {
      key: 'campus',
      label: 'Campus',
      path: '/sliit-transit',
      icon: GraduationCap,
      isActive: location.pathname === '/sliit-transit',
      isCampus: true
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

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 no-print bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-slate-200/80 dark:border-slate-800/80 shadow-[0_-8px_30px_rgba(15,23,42,0.08)] dark:shadow-[0_-8px_30px_rgba(0,0,0,0.45)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 items-center max-w-lg mx-auto px-1.5 h-16">
        {customerTabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => goTo(tab.path, tab.requireBookingGuard)}
              className="relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-2xl transition-all duration-200 active:scale-95 cursor-pointer"
            >
              {tab.isActive && (
                <span
                  className={`absolute top-0 w-7 h-0.5 rounded-full ${
                    tab.isCampus
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-500'
                      : tab.isAdminTab
                      ? 'bg-emerald-500'
                      : 'bg-primary-600 dark:bg-primary-400'
                  }`}
                />
              )}

              <span
                className={`relative flex items-center justify-center transition-all duration-200 ${
                  tab.isCampus && tab.isActive
                    ? 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/30 px-3 py-1 rounded-xl -translate-y-0.5'
                    : tab.isActive
                    ? 'bg-primary-50 dark:bg-primary-950/60 text-primary-600 dark:text-primary-400 px-3 py-1 rounded-xl -translate-y-0.5'
                    : tab.isAdminTab
                    ? 'text-emerald-600 dark:text-emerald-400 px-3 py-1'
                    : 'text-slate-500 dark:text-slate-400 px-3 py-1'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.isCampus && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                )}
              </span>

              <span
                className={`text-[10px] leading-tight tracking-tight ${
                  tab.isActive
                    ? tab.isCampus
                      ? 'font-black text-blue-600 dark:text-blue-400'
                      : 'font-black text-primary-600 dark:text-primary-400'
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
  );
}
