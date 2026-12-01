import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLaunchSettings } from '../context/LaunchSettingsContext';
import { api } from '../services/api';
import YathraBrandLogo from './YathraBrandLogo';
import { 
  Sun, Moon, Bell, LogOut, User as UserIcon, 
  Menu, X, Calendar, Compass, ShieldAlert, Award, ArrowLeft
} from 'lucide-react';

export default function Navbar() {
  const { user, adminUser, isAdminUnlocked, isAdmin, logout, lockAdmin } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const { settings, isBookingAllowed, openNoticeModal } = useLaunchSettings();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const isAdminPath = location.pathname.startsWith('/admin');
  const displayUser = isAdminPath ? (adminUser || user) : user;

  // Refs for click-outside detection
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Close dropdowns when clicking anywhere outside on the screen
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifDropdownOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (displayUser) {
      loadNotifications();
      const interval = setInterval(loadNotifications, 10000);
      return () => clearInterval(interval);
    }
  }, [displayUser]);

  const loadNotifications = async () => {
    try {
      const data = await api.notifications.getAll();
      if (data.success) {
        setNotifications(data.notifications);
      }
    } catch (err) {
      console.warn('Could not load notifications');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.notifications.markAllRead();
      loadNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    if (isAdminPath) {
      lockAdmin();
      setProfileDropdownOpen(false);
      navigate('/admin');
      return;
    }
    if (user) logout();
    setProfileDropdownOpen(false);
    navigate('/login');
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleGoBack = () => {
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      if (location.pathname.startsWith('/schedules/')) {
        navigate('/schedules');
      } else if (location.pathname.startsWith('/payment/')) {
        navigate(-1);
      } else {
        navigate('/');
      }
    }
  };

  return (
    <nav className="sticky top-0 z-40 w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/50 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-18 sm:h-20 items-center">
          {/* Logo and Brand */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center group py-1 overflow-visible">
              <YathraBrandLogo className="h-12 sm:h-14 md:h-16 w-auto filter drop-shadow-sm group-hover:scale-[1.03] transition-transform duration-200" />
            </Link>

            {/* Premium Mode Switcher: Public Intercity vs Campus Transit */}
            <div className="hidden sm:inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800/90 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs ml-4 lg:ml-6">
              <button
                type="button"
                onClick={() => {
                  if (location.pathname !== '/') {
                    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                    navigate('/');
                  }
                }}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold flex items-center space-x-1.5 transition-all cursor-pointer ${
                  location.pathname !== '/sliit-transit'
                    ? 'bg-white dark:bg-slate-900 text-primary-600 dark:text-primary-400 shadow-sm font-black'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>🚌</span>
                <span>Public Travel</span>
                {!settings?.publicBookingActive && (
                  <span className="text-[10px] bg-amber-500/15 text-amber-600 dark:text-amber-400 font-extrabold px-1.5 py-0.5 rounded-md border border-amber-500/20">
                    Staging
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (location.pathname !== '/sliit-transit') {
                    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                    navigate('/sliit-transit');
                  }
                }}
                className={`relative px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold flex items-center space-x-1.5 transition-all cursor-pointer ${
                  location.pathname === '/sliit-transit'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25 font-black'
                    : 'text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400'
                }`}
              >
                <span>🎓</span>
                <span>Campus Mode</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse ml-0.5" />
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-black px-1.5 py-0.5 rounded-md">
                  LIVE
                </span>
              </button>
            </div>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex ml-4 lg:ml-6 space-x-1">
              <Link 
                to="/" 
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${location.pathname === '/' ? 'text-primary-600 dark:text-primary-400 bg-primary-50/50 dark:bg-primary-950/20' : 'text-slate-600 hover:text-primary-600 dark:text-slate-300 dark:hover:text-primary-400'}`}
              >
                Find Buses
              </Link>
              {user && !isAdminPath && (
                <Link 
                  to="/bookings" 
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${location.pathname === '/bookings' ? 'text-primary-600 dark:text-primary-400 bg-primary-50/50 dark:bg-primary-950/20' : 'text-slate-600 hover:text-primary-600 dark:text-slate-300 dark:hover:text-primary-400'}`}
                >
                  My Journeys
                </Link>
              )}
              <Link 
                to="/about" 
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${location.pathname === '/about' ? 'text-primary-600 dark:text-primary-400 bg-primary-50/50 dark:bg-primary-950/20' : 'text-slate-600 hover:text-primary-600 dark:text-slate-300 dark:hover:text-primary-400'}`}
              >
                About Us
              </Link>
              <Link 
                to="/contact" 
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${location.pathname === '/contact' ? 'text-primary-600 dark:text-primary-400 bg-primary-50/50 dark:bg-primary-950/20' : 'text-slate-600 hover:text-primary-600 dark:text-slate-300 dark:hover:text-primary-400'}`}
              >
                Contact
              </Link>
            </div>
          </div>

          {/* Right Action Bar */}
          <div className="flex items-center space-x-2">
            {/* Theme Toggle */}
            <button 
              onClick={toggleDarkMode}
              className="p-2 rounded-lg text-slate-500 hover:text-primary-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-primary-400 dark:hover:bg-slate-800/50 transition-all"
              title="Toggle Theme"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Admin Quick Entry (Only visible in an Admin-unlocked session) */}
            {isAdmin && !isAdminPath && (
              <Link 
                to="/admin" 
                className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-accent-emerald dark:bg-emerald-950/20 dark:text-emerald-400 text-xs font-semibold border border-emerald-200/50 dark:border-emerald-800/30 hover:scale-[1.02] transition-transform"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Admin Panel</span>
              </Link>
            )}

            {displayUser && (
              <>

                {/* Notifications Bell */}
                <div ref={notifRef} className="relative">
                  <button 
                    onClick={() => {
                      setNotifDropdownOpen(!notifDropdownOpen);
                      setProfileDropdownOpen(false);
                    }}
                    className="p-2 rounded-lg text-slate-500 hover:text-primary-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-primary-400 dark:hover:bg-slate-800/50 transition-all relative"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-accent-rose text-white text-[9px] font-bold rounded-full flex items-center justify-center animate-bounce">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Notifications Dropdown */}
                  {notifDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-80 rounded-xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200/60 dark:border-slate-800/60 overflow-hidden transform origin-top-right transition-all duration-200 scale-100">
                      <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
                        <span className="font-bold text-sm text-slate-800 dark:text-slate-200">Notifications</span>
                        {unreadCount > 0 && (
                          <button 
                            onClick={handleMarkAllRead}
                            className="text-xs font-semibold text-primary-500 hover:text-primary-600"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-64 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="p-6 text-center text-slate-400 text-xs">
                            No notifications yet
                          </div>
                        ) : (
                          notifications.map((notif) => (
                            <div 
                              key={notif._id} 
                              className={`p-3 border-b border-slate-100 dark:border-slate-800/50 last:border-0 hover:bg-slate-50/40 dark:hover:bg-slate-800/10 ${!notif.read ? 'bg-primary-50/20 dark:bg-primary-950/5' : ''}`}
                            >
                              <div className="flex justify-between items-start mb-0.5">
                                <span className={`text-xs font-semibold ${!notif.read ? 'text-primary-600 dark:text-primary-400' : 'text-slate-700 dark:text-slate-300'}`}>
                                  {notif.title}
                                </span>
                                <span className="text-[9px] text-slate-400">
                                  {new Date(notif.createdAt || notif.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                                {notif.message}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Profile Trigger */}
                <div ref={profileRef} className="relative">
                  <button 
                    onClick={() => {
                      setProfileDropdownOpen(!profileDropdownOpen);
                      setNotifDropdownOpen(false);
                    }}
                    className="flex items-center space-x-1.5 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-all focus:outline-none"
                  >
                    <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center font-bold text-sm border border-primary-200/20">
                      {displayUser.fullName ? displayUser.fullName[0].toUpperCase() : 'Y'}
                    </div>
                    <span className="hidden sm:inline text-sm font-semibold text-slate-700 dark:text-slate-300">
                      {displayUser.fullName ? displayUser.fullName.split(' ')[0] : 'User'}
                    </span>
                    {Boolean(displayUser?.isSliitStudent || (displayUser?.email && (displayUser.email.endsWith('@my.sliit.lk') || displayUser.email.endsWith('@sliit.lk')))) && (
                      <span className="hidden md:inline-flex px-1.5 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-[10px] font-black">
                        🎓 SLIIT
                      </span>
                    )}
                  </button>

                  {/* Profile Dropdown */}
                  {profileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-52 rounded-xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200/60 dark:border-slate-800/60 overflow-hidden py-1">
                      <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800/60">
                        <p className="text-xs font-semibold text-slate-400">Signed in as</p>
                        <p className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">{displayUser.email}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <p className="text-[10px] text-primary-500 font-bold bg-primary-50 dark:bg-primary-950/30 px-1.5 py-0.5 rounded uppercase tracking-wider">{displayUser.role}</p>
                          {Boolean(displayUser?.isSliitStudent || (displayUser?.email && (displayUser.email.endsWith('@my.sliit.lk') || displayUser.email.endsWith('@sliit.lk')))) && (
                            <p className="text-[10px] text-blue-600 dark:text-blue-400 font-black bg-blue-50 dark:bg-blue-950/40 px-1.5 py-0.5 rounded">🎓 SLIIT</p>
                          )}
                        </div>
                      </div>
                      <Link 
                        to={isAdminPath ? "/admin" : "/bookings"} 
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center space-x-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/50"
                      >
                        <UserIcon className="w-4 h-4" />
                        <span>{isAdminPath ? 'Admin Console' : 'My Account'}</span>
                      </Link>
                      {isAdminPath && (
                        <Link
                          to="/"
                          onClick={() => setProfileDropdownOpen(false)}
                          className="flex items-center space-x-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/50"
                        >
                          <Compass className="w-4 h-4" />
                          <span>View Customer Site</span>
                        </Link>
                      )}
                      {isAdminUnlocked && user && !isAdminPath && (
                        <button
                          onClick={() => {
                            lockAdmin();
                            setProfileDropdownOpen(false);
                          }}
                          className="flex items-center space-x-2 w-full text-left px-4 py-2 text-sm text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/20"
                        >
                          <ShieldAlert className="w-4 h-4" />
                          <span>Lock Admin Session</span>
                        </button>
                      )}
                      <button 
                        onClick={handleLogout}
                        className="flex items-center space-x-2 w-full text-left px-4 py-2 text-sm text-accent-rose hover:bg-rose-50 dark:hover:bg-rose-950/20"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>{isAdminPath && !user ? 'Lock Admin & Exit' : 'Log Out'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}

            {!displayUser && (
              <div className="hidden sm:flex items-center space-x-1.5">
                <Link 
                  to="/login"
                  onClick={(e) => {
                    if (!isBookingAllowed) {
                      e.preventDefault();
                      openNoticeModal();
                    }
                  }}
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors cursor-pointer"
                >
                  Log In
                </Link>
                <Link 
                  to="/register"
                  onClick={(e) => {
                    if (!isBookingAllowed) {
                      e.preventDefault();
                      openNoticeModal();
                    }
                  }}
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 shadow-md shadow-primary-500/10 hover:shadow-primary-500/20 transition-all cursor-pointer"
                >
                  Register
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-slate-500 hover:text-primary-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/50 transition-all"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Collapsed Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200/50 dark:border-slate-800/50 bg-white dark:bg-slate-900 px-4 pt-2 pb-4 space-y-1">
          {location.pathname !== '/' && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                handleGoBack();
              }}
              className="w-full flex items-center space-x-2 px-3 py-2.5 rounded-xl text-sm font-bold text-primary-600 dark:text-primary-400 bg-primary-50/70 dark:bg-primary-950/40 mb-2 border border-primary-200/60 dark:border-primary-800/50 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Go Back (ආපසු යන්න)</span>
            </button>
          )}
          {/* Mobile Mode Switcher (Public vs Campus Mode) */}
          <div className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 mb-3 shadow-inner">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (location.pathname !== '/') {
                  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                  navigate('/');
                }
              }}
              className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
                location.pathname !== '/sliit-transit'
                  ? 'bg-white dark:bg-slate-900 text-primary-600 dark:text-primary-400 shadow-sm font-black'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <span>🚌</span>
              <span>Public Travel</span>
              {!settings?.publicBookingActive && (
                <span className="text-[9px] bg-amber-500/20 text-amber-600 dark:text-amber-400 font-extrabold px-1 rounded">
                  Staging
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (location.pathname !== '/sliit-transit') {
                  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                  navigate('/sliit-transit');
                }
              }}
              className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
                location.pathname === '/sliit-transit'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm font-black'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <span>🎓</span>
              <span>Campus Mode</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-bold px-1 rounded">
                LIVE
              </span>
            </button>
          </div>

          <Link 
            to="/" 
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50"
          >
            Find Buses
          </Link>
          {user && !isAdminPath && (
            <Link 
              to="/bookings" 
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-base font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50"
            >
              My Journeys
            </Link>
          )}
          <Link 
            to="/about" 
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50"
          >
            About Us
          </Link>
          <Link 
            to="/contact" 
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50"
          >
            Contact
          </Link>
          {isAdmin && !isAdminPath && (
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center space-x-2 px-3 py-2 rounded-lg text-base font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/30"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Admin Panel</span>
            </Link>
          )}
          {!displayUser && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col space-y-2">
              <Link 
                to="/login"
                onClick={(e) => {
                  setMobileMenuOpen(false);
                  if (!isBookingAllowed) {
                    e.preventDefault();
                    openNoticeModal();
                  }
                }}
                className="w-full text-center px-4 py-2 rounded-lg text-base font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 cursor-pointer"
              >
                Log In
              </Link>
              <Link 
                to="/register"
                onClick={(e) => {
                  setMobileMenuOpen(false);
                  if (!isBookingAllowed) {
                    e.preventDefault();
                    openNoticeModal();
                  }
                }}
                className="w-full text-center px-4 py-2 rounded-lg text-base font-semibold text-white bg-primary-600 hover:bg-primary-700 cursor-pointer"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
