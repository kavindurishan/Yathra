import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Bus, MapPin, Compass, Navigation, Phone, 
  Clock, Shield, AlertTriangle, CheckCircle2, RefreshCw, 
  Layers, ExternalLink, Sparkles, ChevronRight, ChevronDown, Play, Eye, EyeOff,
  CreditCard, ArrowLeft, Radio, GraduationCap, LogIn, ShieldCheck,
  Tag, Bookmark, Check, Wrench, BellRing, AlertOctagon, ShieldAlert, X
} from 'lucide-react';
import { WhatsAppIcon } from '../components/SocialIcons';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { DEFAULT_SLIIT_SHUTTLES } from '../data/sliitTransitData';
import SliitCustomRouteMap from '../components/SliitCustomRouteMap';

export default function SliitTransitHub() {
  const navigate = useNavigate();
  const [shuttles, setShuttles] = useState(DEFAULT_SLIIT_SHUTTLES);
  const [selectedShuttleId, setSelectedShuttleId] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const r = params.get('route');
      if (r) return r;
    }
    return 'sliit-panadura';
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Test Mode & Simulation State
  const { user, isAdmin, login } = useAuth();
  const [fastLoginLoading, setFastLoginLoading] = useState(false);

  const isSliitStudent = Boolean(
    user?.isSliitStudent || 
    (user?.email && (user.email.toLowerCase().endsWith('@my.sliit.lk') || user.email.toLowerCase().endsWith('@sliit.lk')))
  );

  const handleQuickStudentLogin = async () => {
    setFastLoginLoading(true);
    try {
      await login('it21004567@my.sliit.lk', 'sliit123');
    } catch (e) {
      console.error(e);
    } finally {
      setFastLoginLoading(false);
    }
  };

  const [forceWindowActive, setForceWindowActive] = useState(false);
  // Helper to determine if map should be displayed (6am-8am Sri Lanka time)
  const isMapEnabled = () => {
    const now = new Date();
    // Convert to Sri Lanka local time (already local on client)
    const hour = now.getHours();
    return hour >= 6 && hour < 8;
  };
  const [mapEnabled, setMapEnabled] = useState(isMapEnabled());
  // Update mapEnabled every minute
  useEffect(() => {
    const timer = setInterval(() => setMapEnabled(isMapEnabled()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Map Engine & Layer: 'custom' (Leaflet manual road polyline) | 'google' (Google Directions) | 'satellite' (Esri World Imagery)
  const [mapEngine, setMapEngine] = useState('custom'); 
  const [inspectedStop, setInspectedStop] = useState(null);
  const [serverTimeInfo, setServerTimeInfo] = useState(null);
  const [focusBusKey, setFocusBusKey] = useState(0);
  const [isLiveStreaming, setIsLiveStreaming] = useState(true);
  const [isBusPhotoModalOpen, setIsBusPhotoModalOpen] = useState(false);
  const [showAllHalts, setShowAllHalts] = useState(false);
  const [mobileSectionTab, setMobileSectionTab] = useState('map');

  // Active Shuttle (declared before useEffects and handlers)
  const activeShuttle = shuttles.find(s => (s.routeId === selectedShuttleId || s._id === selectedShuttleId)) || shuttles[0] || DEFAULT_SLIIT_SHUTTLES[0];
  const loc = activeShuttle?.currentLocation || {};
  const hasHardwareGpsConfigured = Boolean(activeShuttle?.gpsDeviceImei && activeShuttle.gpsDeviceImei.trim().length > 0);
  const isHardwareGpsLive = Boolean(
    loc.source === 'hardware' &&
    loc.lastUpdated &&
    (Date.now() - new Date(loc.lastUpdated).getTime() < 10 * 60 * 1000)
  );

  // Selected Boarding Stop for Stage Fare Calculator
  const [selectedBoardingStop, setSelectedBoardingStop] = useState('');

  // Handler to switch corridor & sync with URL
  const handleSelectShuttle = (routeId) => {
    setSelectedShuttleId(routeId);
    setInspectedStop(null);
    setSelectedBoardingStop('');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('route', routeId);
      window.history.replaceState({}, '', url.toString());
    }
  };

  // Listen to popstate (back/forward in browser)
  useEffect(() => {
    const onPop = () => {
      const params = new URLSearchParams(window.location.search);
      const r = params.get('route');
      if (r) setSelectedShuttleId(r);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Helper: Find category and exact fare for any given stop or halt
  const getStopFareInfo = (stopName, shuttle = activeShuttle) => {
    if (!shuttle) return { fare: 180, categoryName: 'Stage Fare', categoryNameSi: '', monthlyPassFare: 4500 };
    const cleanName = String(stopName || '').toLowerCase().trim();

    // 1. Direct match on stop's own fare property
    const stopObj = shuttle.stops?.find(s => s && s.name && String(s.name).toLowerCase().trim() === cleanName);
    if (stopObj && typeof stopObj.fare === 'number' && stopObj.fare > 0) {
      return {
        fare: stopObj.fare,
        categoryName: stopObj.fareCategory || 'Stage Fare',
        categoryNameSi: '',
        monthlyPassFare: Math.round(stopObj.fare * 25)
      };
    }

    // 2. Match against category intermediateStops or fromStop
    if (shuttle.fareCategories && shuttle.fareCategories.length > 0) {
      const match = shuttle.fareCategories.find(c => 
        (c.fromStop && String(c.fromStop).toLowerCase().trim() === cleanName) ||
        (Array.isArray(c.intermediateStops) && c.intermediateStops.some(is => is && String(is).toLowerCase().trim() === cleanName))
      );
      if (match) {
        return {
          fare: match.fare,
          categoryName: match.categoryName,
          categoryNameSi: match.categoryNameSi || '',
          monthlyPassFare: match.monthlyPassFare || Math.round(match.fare * 25),
          category: match
        };
      }
      // Fallback to first category
      const firstCat = shuttle.fareCategories[0];
      if (firstCat) {
        return {
          fare: firstCat.fare || 180,
          categoryName: firstCat.categoryName || 'Stage Fare',
          categoryNameSi: firstCat.categoryNameSi || '',
          monthlyPassFare: firstCat.monthlyPassFare || Math.round((firstCat.fare || 180) * 25),
          category: firstCat
        };
      }
    }

    return {
      fare: shuttle.fare || 180,
      categoryName: 'Standard Shuttle Fare',
      categoryNameSi: '',
      monthlyPassFare: shuttle.monthlyPassFare || 4500
    };
  };

  // Compile full set of boarding stops including intermediate stops
  const allBoardingStops = React.useMemo(() => {
    if (!activeShuttle) return [];
    const set = new Set();
    (activeShuttle.stops || []).forEach(s => {
      if (s && s.name && !String(s.name).includes('SLIIT')) set.add(String(s.name));
    });
    (activeShuttle.fareCategories || []).forEach(c => {
      if (c && c.fromStop && !String(c.fromStop).includes('SLIIT')) set.add(String(c.fromStop));
      if (Array.isArray(c?.intermediateStops)) {
        c.intermediateStops.forEach(is => {
          if (is && !String(is).includes('SLIIT')) set.add(String(is));
        });
      }
    });
    return Array.from(set);
  }, [activeShuttle]);

  const currentBoarding = selectedBoardingStop || allBoardingStops[0] || activeShuttle?.origin || 'Panadura';
  const currentFareInfo = getStopFareInfo(currentBoarding, activeShuttle);

  const loadShuttles = async (showLoadingSpinner = false) => {
    if (showLoadingSpinner) setLoading(true);
    setError('');
    try {
      const res = await api.campus.getAll(isAdmin || forceWindowActive, isAdmin ? 'admin' : '');
      if (res && res.success && res.shuttles && res.shuttles.length > 0) {
        // Ensure all shuttles have valid coordinates & latest stops from defaults if missing
        const enhanced = res.shuttles.map(s => {
          const def = DEFAULT_SLIIT_SHUTTLES.find(d => d.routeId === s.routeId);
          let item = { ...s };
          if (def && (!s.stops || s.stops.length === 0 || typeof s.stops[0]?.lat !== 'number')) {
            item = {
              ...def,
              ...item,
              stops: def.stops,
              currentLocation: item.currentLocation || def.currentLocation
            };
          }
          if (def && (!item.fareCategories || item.fareCategories.length === 0)) {
            item.fareCategories = def.fareCategories;
          }
          return item;
        });
        setShuttles(enhanced);
        if (res.timeInfo) {
          setServerTimeInfo(res.timeInfo);
        }
      }
    } catch (err) {
      console.warn('Backend live telemetry fetch warning:', err);
      // Fallback to DEFAULT_SLIIT_SHUTTLES
    } finally {
      if (showLoadingSpinner) setLoading(false);
    }
  };

  // Handle Simulation Step (advances the virtual bus forward)
  const handleAdvanceSimulation = async (shouldFocusMap = false) => {
    if (!activeShuttle) return;
    try {
      const res = await api.campus.simulateStep(activeShuttle._id || activeShuttle.routeId, 'next');
      if (res && res.success) {
        loadShuttles(false);
        if (shouldFocusMap) {
          setFocusBusKey(prev => prev + 1);
        }
      }
    } catch (e) {
      console.error('Error advancing simulation:', e);
      // Local step advance fallback
      if (activeShuttle.stops && activeShuttle.stops.length > 0) {
        setShuttles(prev => prev.map(sh => {
          if (sh.routeId === activeShuttle.routeId || sh._id === activeShuttle._id) {
            const curIdx = (sh.currentLocation?.simulationIndex || 0) + 1;
            const nextIdx = curIdx % sh.stops.length;
            const stop = sh.stops[nextIdx];
            const nextStop = sh.stops[(nextIdx + 1) % sh.stops.length];
            return {
              ...sh,
              currentLocation: {
                ...sh.currentLocation,
                simulationIndex: nextIdx,
                lat: stop.lat,
                lng: stop.lng,
                currentHalt: stop.name,
                nextHalt: nextStop ? nextStop.name : 'SLIIT Campus',
                speed: Math.floor(35 + Math.random() * 20),
                isLive: true
              }
            };
          }
          return sh;
        }));
        if (shouldFocusMap) {
          setFocusBusKey(prev => prev + 1);
        }
      }
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    loadShuttles(false);
    
    // Auto-poll live coordinates faster (5s) when Hardware GPS is active/configured, else 8s
    const pollMs = (isHardwareGpsLive || hasHardwareGpsConfigured) ? 5000 : 8000;
    const interval = setInterval(() => {
      loadShuttles(false);
    }, pollMs);
    return () => clearInterval(interval);
  }, [forceWindowActive, isAdmin, isHardwareGpsLive, hasHardwareGpsConfigured]);

  // Continuous Live GPS Simulation Stream (Auto-paused whenever real Hardware GPS is live/configured)
  useEffect(() => {
    if (!isLiveStreaming || isHardwareGpsLive || hasHardwareGpsConfigured) return;
    const streamTimer = setInterval(() => {
      handleAdvanceSimulation(false); // false = never hijack map zoom level!
    }, 5000);
    return () => clearInterval(streamTimer);
  }, [isLiveStreaming, isHardwareGpsLive, hasHardwareGpsConfigured, activeShuttle?.routeId, activeShuttle?._id]);

  const handleStopClick = (stopName) => {
    if (inspectedStop === stopName) {
      setInspectedStop(null);
    } else {
      setInspectedStop(stopName);
    }
  };

  // Build embedded Google Maps Directions URL with authentic waypoints
  const buildShuttleMapUrl = (shuttle, stopToInspect) => {
    if (!shuttle) return '';

    if (stopToInspect) {
      const stopObj = (shuttle.stops || []).find(s => s.name === stopToInspect);
      if (stopObj && stopObj.lat && stopObj.lng) {
        return `https://maps.google.com/maps?q=${stopObj.lat},${stopObj.lng}&z=16&output=embed`;
      }
      return `https://maps.google.com/maps?q=${encodeURIComponent(stopToInspect + ' Bus Stand Sri Lanka')}&z=15&output=embed`;
    }

    const origin = (shuttle.stops && shuttle.stops[0]?.lat)
      ? `${shuttle.stops[0].lat},${shuttle.stops[0].lng}`
      : encodeURIComponent(shuttle.origin + ', Sri Lanka');

    const destination = (shuttle.stops && shuttle.stops[shuttle.stops.length - 1]?.lat)
      ? `${shuttle.stops[shuttle.stops.length - 1].lat},${shuttle.stops[shuttle.stops.length - 1].lng}`
      : encodeURIComponent(shuttle.destination + ', Sri Lanka');

    // Include ALL intermediate stops using exact Lat/Lng coordinates so Google Maps cannot skip the custom route!
    let waypointsParam = '';
    if (shuttle.stops && shuttle.stops.length > 2) {
      const middleStops = shuttle.stops.slice(1, -1);
      const chosen = middleStops.map(s => (s.lat && s.lng) ? `${s.lat},${s.lng}` : encodeURIComponent(s.name + ', Sri Lanka'));
      waypointsParam = chosen.map(w => `to:${w}`).join('+');
    }

    const daddr = waypointsParam ? `${waypointsParam}+to:${destination}` : destination;
    return `https://maps.google.com/maps?saddr=${origin}&daddr=${daddr}&output=embed`;
  };

  const isLive = Boolean(isAdmin || forceWindowActive || activeShuttle?.isWithinOperatingWindow);

  const isMaintenance = activeShuttle?.status === 'Maintenance';
  const isInactive = activeShuttle?.status === 'Inactive';
  const isMaintenanceOrInactive = Boolean(isMaintenance || isInactive);
  const noticeLower = String(activeShuttle?.delayNotice || '').toLowerCase();
  const hasUrgentNotice = Boolean(
    activeShuttle?.delayNotice &&
    !noticeLower.includes('normal traffic') &&
    !noticeLower.includes('operating smoothly')
  );
  const isEveningNotice = noticeLower.includes('evening') || noticeLower.includes('pm') || noticeLower.includes('05:30');
  const isTomorrowNotice = noticeLower.includes('tomorrow');
  const isCancellation = noticeLower.includes('cancel') || noticeLower.includes('not operate') || noticeLower.includes('no service') || noticeLower.includes('suspended');

  const showAlertBanner = Boolean(isMaintenanceOrInactive || hasUrgentNotice);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 select-none">
      
      {/* Top Back Navigation Bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            if (window.history.length > 1) {
              navigate(-1);
            } else {
              navigate('/');
            }
          }}
          className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 hover:text-blue-600 transition-all shadow-xs cursor-pointer group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Go Back</span>
        </button>

        <div className="flex items-center space-x-2 text-xs">
          <span className="hidden sm:inline text-slate-500 dark:text-slate-400 font-medium">SLIIT Campus Fleet Telemetry</span>
          <span className="px-2.5 py-1 rounded-lg bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 font-black font-mono">
            LIVE v2.5 • Custom Road Engine
          </span>
        </div>
      </div>

      {/* ============================================================== */}
      {/* HERO SECTION: SLIIT Official Brand Aesthetics & Shuttle Radar   */}
      {/* ============================================================== */}
      <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 border border-blue-900/40 p-4 sm:p-10 shadow-2xl text-white text-center">
        
        {/* Glow Orb Overlays */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center space-y-2.5 sm:space-y-4">
          
          {/* Top Pill Badges */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center space-x-2 px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-blue-500/20 border border-blue-400/40 text-blue-300 text-[11px] sm:text-xs font-black uppercase tracking-wider shadow-inner">
              <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
              <span>SLIIT Malabe Campus Transit Hub</span>
            </span>

            <span className="hidden sm:inline-flex items-center space-x-1.5 text-xs font-bold text-amber-300 bg-amber-950/60 border border-amber-800/40 px-3 py-1 rounded-full shadow-inner">
              <span>🎓</span>
              <span>Exclusive Student Fleet</span>
            </span>

            <span className="hidden sm:inline-flex items-center space-x-1.5 text-xs font-bold text-emerald-300 bg-emerald-950/60 border border-emerald-800/40 px-3 py-1 rounded-full shadow-inner">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Live GPS Telemetry Active</span>
            </span>
          </div>

          {/* Main Headline */}
          <h1 className="text-2xl sm:text-5xl font-black tracking-tight leading-tight">
            SLIIT Shuttle <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-300 to-indigo-300">Live GPS Radar</span>
          </h1>

          {/* Description */}
          <p className="hidden sm:block text-xs sm:text-sm text-blue-200/90 font-medium leading-relaxed max-w-2xl mx-auto">
            Official SLIIT Malabe university bus route paths, real-time live GPS telemetry, stage fares, driver contact details, and complete halt guides.
          </p>

        </div>

      </div>

      {/* ============================================================== */}
      {/* DEDICATED SHUTTLE CORRIDOR SELECTOR & MULTI-BROWSER LAUNCHER   */}
      {/* ============================================================== */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm space-y-3 sm:space-y-4">
        
        <div className="flex flex-row items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-2.5 sm:pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl sm:rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-black">
              <Bus className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>Select Shuttle Corridor</span>
              </h2>
              <p className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400">
                Select a shuttle route below to track real-time live GPS location, fares, and scheduled stops.
              </p>
            </div>
          </div>

          <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-2.5 py-1 rounded-xl shrink-0">
            {shuttles.length} Corridors
          </span>
        </div>

        {/* Corridor Cards Grid (Horizontal swipe on mobile, grid on sm+) */}
        <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 py-1.5 px-1 sm:p-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-3.5">
          {shuttles.map((shuttle) => {
            const isSelected = (shuttle.routeId === selectedShuttleId || shuttle._id === selectedShuttleId);
            const minFare = shuttle.fareCategories?.length > 0 ? Math.min(...shuttle.fareCategories.map(c => c.fare)) : shuttle.fare;
            const maxFare = shuttle.fareCategories?.length > 0 ? Math.max(...shuttle.fareCategories.map(c => c.fare)) : shuttle.fare;

            return (
              <div
                key={shuttle._id || shuttle.routeId}
                onClick={() => handleSelectShuttle(shuttle.routeId || shuttle._id)}
                className={`shrink-0 w-56 sm:w-auto snap-start p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-2.5 sm:space-y-3 relative group ${
                  isSelected
                    ? 'bg-blue-50/90 dark:bg-blue-950/40 border-blue-500 ring-2 ring-blue-500/30 shadow-md sm:scale-[1.01]'
                    : 'bg-slate-50/70 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:border-blue-400 hover:bg-white dark:hover:bg-slate-900'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-1.5">
                    <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                      isSelected
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}>
                      {shuttle.routeId?.replace('sliit-', '').toUpperCase()}
                    </span>
                    {shuttle.status === 'Maintenance' && (
                      <span className="px-1.5 py-0.5 rounded-md bg-rose-600 text-white text-[9px] font-black uppercase tracking-wider animate-pulse flex items-center gap-1 shadow-xs">
                        <span>🔧</span>
                        <span>Maintenance</span>
                      </span>
                    )}
                    {shuttle.status === 'Inactive' && (
                      <span className="px-1.5 py-0.5 rounded-md bg-slate-700 text-white text-[9px] font-black uppercase tracking-wider">
                        <span>🔴 Suspended</span>
                      </span>
                    )}
                  </div>

                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
                    )}
                  </div>

                  <h3 className="font-black text-sm text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                    {shuttle.routeName}
                  </h3>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
                    <span>🚍 {shuttle.busNumber}</span>
                    <span>• Dep: <strong className="text-emerald-600 dark:text-emerald-400">{shuttle.departureTimeMorning}</strong></span>
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between text-[11px]">
                  <span className="font-extrabold text-slate-700 dark:text-slate-300">
                    {shuttle.fareCategories && shuttle.fareCategories.length > 1
                      ? `Rs. ${minFare} - Rs. ${maxFare}`
                      : `Rs. ${shuttle.fare}`}
                  </span>
                  <span className={`text-[10px] font-black flex items-center gap-1 ${
                    isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'
                  }`}>
                    {isSelected ? '● Selected Active' : 'Select Corridor ➔'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* ============================================================== */}
      {/* SLIIT STUDENT AUTHENTICATION BANNER                             */}
      {/* ============================================================== */}
      <div className={`rounded-3xl p-5 border transition-all ${
        isSliitStudent 
          ? 'bg-gradient-to-r from-emerald-500/10 via-blue-500/10 to-teal-500/10 border-emerald-500/30 dark:bg-emerald-950/20 dark:border-emerald-800/50' 
          : 'bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-900 dark:to-blue-950/40 border-blue-200 dark:border-blue-900/60 shadow-md'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start space-x-3.5">
            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
              isSliitStudent 
                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' 
                : 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
            }`}>
              {isSliitStudent ? <CheckCircle2 className="w-6 h-6" /> : <GraduationCap className="w-6 h-6" />}
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-black text-slate-900 dark:text-white">
                  {isSliitStudent ? 'SLIIT Student Verified ✅' : 'SLIIT Student Email Login'}
                </span>
                <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                  isSliitStudent 
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300' 
                    : 'bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-300'
                }`}>
                  {isSliitStudent ? 'Authorized Student Access' : 'Exclusive Access System'}
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {isSliitStudent ? (
                  <span>
                    Welcome, <strong>{user?.fullName || 'SLIIT Student'}</strong> ({user?.email || 'Student'}). Your verified Student ID: <strong className="font-mono text-blue-600 dark:text-blue-400">{user?.studentId || 'IT21004567'}</strong>. Full real-time GPS telemetry and campus transit services are unlocked.
                  </span>
                ) : (
                  <span>
                    To access real-time shuttle tracking and student amenities, sign in with your official <strong>@my.sliit.lk</strong> or <strong>@sliit.lk</strong> email.
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isSliitStudent ? (
              <div className="flex items-center space-x-2">
                <span className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-black">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>Student ID Verified</span>
                </span>
              </div>
            ) : (
              <>
                <Link
                  to="/login?type=sliit"
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs transition-all shadow-sm flex items-center space-x-1.5 cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>🎓 SLIIT Login</span>
                </Link>

                <Link
                  to="/register?type=sliit"
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-extrabold text-xs transition-all border border-slate-300 dark:border-slate-700 flex items-center space-x-1.5 cursor-pointer"
                >
                  <span>📝 Student Register</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {activeShuttle && (
        <div className="space-y-6">

            {/* ============================================================== */}
            {/* PROMINENT ANIMATED RED OPERATIONAL ALERT BANNER (HIGH PRIORITY)  */}
            {/* ============================================================== */}
            {showAlertBanner && (
              <div className={`rounded-3xl border-2 p-5 sm:p-6 shadow-2xl transition-all relative overflow-hidden ${
                isMaintenanceOrInactive || isCancellation
                  ? 'bg-gradient-to-r from-red-600 via-rose-600 to-red-700 border-red-300 dark:border-red-500 shadow-red-600/30 ring-4 ring-red-500/25'
                  : 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 border-amber-300 shadow-amber-500/30'
              }`}>
                
                {/* Background animated caution stripes */}
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
                
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-white">
                  
                  <div className="flex items-start space-x-4">
                    {/* Pulsing Animated Icon */}
                    <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md border border-white/40 flex items-center justify-center shrink-0 shadow-lg relative">
                      <span className="w-4 h-4 rounded-full bg-white animate-ping absolute -top-1 -right-1" />
                      {isMaintenanceOrInactive ? (
                        <Wrench className="w-7 h-7 text-white animate-pulse" />
                      ) : (
                        <AlertTriangle className="w-7 h-7 text-white animate-bounce" />
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-white text-red-700 text-[10px] font-black uppercase tracking-wider shadow-sm flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
                          <span>{isMaintenanceOrInactive ? 'Vehicle Under Maintenance' : 'Urgent Operational Notice'}</span>
                        </span>

                        {isEveningNotice && (
                          <span className="px-2.5 py-0.5 rounded-full bg-black/40 text-amber-200 text-[10px] font-extrabold border border-amber-300/40">
                            🌙 Evening Shuttle Service
                          </span>
                        )}

                        {isTomorrowNotice && (
                          <span className="px-2.5 py-0.5 rounded-full bg-black/40 text-sky-200 text-[10px] font-extrabold border border-sky-300/40">
                            📅 Effective for Tomorrow
                          </span>
                        )}

                        {isCancellation && (
                          <span className="px-2.5 py-0.5 rounded-full bg-black/40 text-white text-[10px] font-extrabold border border-white/30">
                            🚫 No Service / Cancelled
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg sm:text-xl font-black text-white tracking-tight leading-snug">
                        {activeShuttle.delayNotice || (isMaintenance ? 'Bus is temporarily placed under scheduled maintenance.' : 'Special service notice active for this corridor.')}
                      </h3>

                      <p className="text-xs text-white/90 font-medium">
                        {isMaintenanceOrInactive
                          ? 'This shuttle has been placed under technical maintenance. Live map telemetry is temporarily offline. Please contact the driver for urgent inquiries.'
                          : 'Student Notice: Please adjust your travel plans according to the special service advisory above.'}
                      </p>
                    </div>
                  </div>

                  {/* Immediate Action Buttons */}
                  <div className="flex items-center space-x-2 shrink-0 self-stretch sm:self-auto justify-end">
                    <a
                      href={`tel:${activeShuttle.driverPhone}`}
                      className="px-4 py-2.5 rounded-2xl bg-white text-red-700 hover:bg-red-50 font-black text-xs transition-all shadow-md flex items-center space-x-1.5 cursor-pointer"
                    >
                      <Phone className="w-3.5 h-3.5 text-red-600" />
                      <span>Call Driver ({activeShuttle.driverPhone})</span>
                    </a>
                  </div>

                </div>
              </div>
            )}

          {/* Mobile Section Switcher Tabs (Hidden on Desktop md+) */}
          <div className="md:hidden grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm sticky top-20 z-30">
            <button
              type="button"
              onClick={() => setMobileSectionTab('map')}
              className={`py-2 px-2 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 ${
                mobileSectionTab === 'map'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Live Map</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileSectionTab('fares')}
              className={`py-2 px-2 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 ${
                mobileSectionTab === 'fares'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Fares</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileSectionTab('bus')}
              className={`py-2 px-2 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 ${
                mobileSectionTab === 'bus'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Bus className="w-3.5 h-3.5" />
              <span>Bus &amp; Call</span>
            </button>
          </div>
          
                    {/* ============================================================== */}
          {/* EXECUTIVE LANDSCAPE DECK (DESIGN B): Fares, Coach, Schedule    */}
          {/* ============================================================== */}
          <div className={mobileSectionTab === 'bus' ? 'block' : 'hidden md:block'}>
          {(() => {
            const fares = activeShuttle.fareCategories || [];
            const fareGridClass = fares.length === 1 ? 'grid-cols-1' : fares.length === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3';
            const isPanadura = activeShuttle?.routeId === 'sliit-panadura' || String(activeShuttle?.origin || '').toLowerCase().includes('panadura');
            const morningStart = isPanadura ? '06:10 AM' : (activeShuttle.departureTimeMorning || '06:10 AM');
            const morningEnd = isPanadura ? '08:00 AM' : (activeShuttle.arrivalTimeMorning || '08:00 AM');
            const weekdayReturn = isPanadura ? '05:40 PM' : (activeShuttle.departureTimeEvening || '05:40 PM');
            const saturdayReturn = isPanadura ? '08:10 PM' : (activeShuttle.arrivalTimeEvening || '08:10 PM');
            const originLabel = isPanadura ? 'Panadura' : (activeShuttle.origin?.split(' ')[0] || 'Origin');
            const cleanWa = String(activeShuttle.driverWhatsapp || '94778277802').replace(/[^0-9]/g, '');

            return (
              <div className="relative rounded-3xl overflow-hidden border border-slate-200/90 dark:border-blue-500/25 bg-white dark:bg-gradient-to-br dark:from-slate-950 dark:via-blue-950/90 dark:to-slate-900 shadow-lg shadow-slate-200/60 dark:shadow-2xl dark:shadow-blue-950/40 transition-all duration-300">
                {/* Ambient Corner Glow Orbs */}
                <div className="absolute -top-20 -left-16 w-56 h-56 rounded-full bg-blue-500/10 dark:bg-blue-500/15 blur-3xl pointer-events-none" />
                <div className="absolute -bottom-20 -right-16 w-56 h-56 rounded-full bg-indigo-500/10 dark:bg-indigo-500/15 blur-3xl pointer-events-none" />

                {/* Top Specular Gradient Accent Strip */}
                <div className="h-[2.5px] w-full bg-gradient-to-r from-blue-600 via-sky-400 to-indigo-600 relative overflow-hidden">
                  <div className="animate-deck-sweep absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/80 to-transparent" />
                </div>

                <div className="relative z-10 p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-0 items-center">

                  {/* Column 1: Ticket Fares */}
                  <div className="lg:col-span-4 lg:pr-5 flex flex-col justify-between gap-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-sky-400 flex items-center justify-center border border-blue-200/70 dark:border-sky-500/25">
                          <CreditCard className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-blue-200/80">
                          Ticket Fares
                        </span>
                      </div>
                    </div>

                    {fares.length > 0 ? (
                      <div className={`grid ${fareGridClass} gap-2`}>
                        {fares.map((cat, cIdx) => {
                          const townName = cat.fromStop || (cat.categoryName ? cat.categoryName.replace(/\s*to\s*SLIIT.*$/i, '').trim() : `Stage ${cIdx + 1}`);
                          return (
                            <div
                              key={cat.id || cIdx}
                              className="group p-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-900/70 border border-slate-200/80 dark:border-blue-500/20 hover:-translate-y-0.5 hover:border-blue-500/60 hover:shadow-md hover:shadow-blue-500/10 transition-all duration-300 cursor-default"
                            >
                              <div className="text-[10px] font-bold text-blue-600 dark:text-sky-400 uppercase tracking-wider">
                                Stage {cIdx + 1}
                              </div>
                              <div className="text-base sm:text-lg font-black tabular-nums text-slate-900 dark:text-white leading-tight mt-0.5">
                                Rs. {cat.fare}
                              </div>
                              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                {townName}
                              </div>
                              <div className="h-[2px] w-4 group-hover:w-full bg-gradient-to-r from-blue-500 to-sky-400 rounded-full transition-all duration-300 mt-1.5" />
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="p-3 rounded-xl bg-slate-50/90 dark:bg-slate-900/70 border border-slate-200/80 dark:border-blue-500/20 flex items-baseline space-x-1.5">
                        <span className="text-xl font-black tabular-nums text-slate-900 dark:text-white">
                          Rs. {activeShuttle.fare}
                        </span>
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">/ single ride</span>
                      </div>
                    )}

                    <span className="text-[11px] text-slate-400 dark:text-slate-400/90 font-medium">
                      Direct daily cash payment to bus conductor.
                    </span>
                  </div>

                  {/* Column 2: Square Coach Photo + Coach Identity + Driver Contact */}
                  <div className="lg:col-span-4 lg:px-5 lg:border-x border-slate-200/80 dark:border-slate-800/80 pt-4 lg:pt-0 border-t lg:border-t-0 flex items-center gap-4">
                    <div
                      onClick={() => setIsBusPhotoModalOpen(true)}
                      className="p-[2px] rounded-2xl bg-gradient-to-br from-blue-500/75 via-sky-400/60 to-indigo-500/75 shadow-lg shadow-blue-500/15 hover:shadow-blue-500/30 transition-all duration-300 shrink-0 cursor-pointer group"
                      title="Click to inspect full bus photo"
                    >
                      <div className="w-24 h-24 sm:w-28 sm:h-28 aspect-square rounded-[14px] overflow-hidden bg-slate-100 dark:bg-slate-950">
                        <img
                          src={activeShuttle.busImage || activeShuttle.image || '/krm_express_bus.jpg'}
                          alt={activeShuttle.busName || activeShuttle.busNumber}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                          onError={(e) => { e.currentTarget.src = '/krm_express_bus.jpg'; }}
                        />
                      </div>
                    </div>

                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div>
                        <div className="flex items-center space-x-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-blue-200/70">
                            Shuttle Coach
                          </span>
                        </div>
                        <h4 className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate mt-0.5">
                          {activeShuttle.busName || 'SLIIT Campus Express'}
                        </h4>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-sky-300 border border-blue-200/80 dark:border-sky-500/25 font-mono text-[11px] font-bold">
                          {activeShuttle.busNumber}
                        </span>
                      </div>

                      <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                            {activeShuttle.driverName || 'Campus Driver'}
                          </div>
                          <div className="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400 truncate">
                            {activeShuttle.driverPhone || '+94 77 123 4567'}
                          </div>
                        </div>

                        <div className="flex items-center space-x-1.5 shrink-0">
                          <a
                            href={`tel:${activeShuttle.driverPhone}`}
                            className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-sm shadow-blue-500/25 hover:scale-105 transition-all cursor-pointer"
                          >
                            <Phone className="w-3 h-3" />
                            <span>Call</span>
                          </a>
                          <a
                            href={`https://wa.me/${cleanWa}?text=Hello%20Driver,%20I%20am%20waiting%20for%20the%20SLIIT%20Shuttle`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center p-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white shadow-sm shadow-emerald-500/25 hover:scale-105 transition-all cursor-pointer"
                            title="WhatsApp Driver"
                          >
                            <WhatsAppIcon className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Column 3: Animated Bus Schedule */}
                  <div className="lg:col-span-4 lg:pl-5 pt-4 lg:pt-0 border-t lg:border-t-0 flex flex-col justify-between gap-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-sky-400 flex items-center justify-center border border-blue-200/70 dark:border-sky-500/25">
                          <Clock className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-blue-200/80">
                          Bus Schedule
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        Mon – Sat
                      </span>
                    </div>

                    {/* Animated Morning Track */}
                    <div className="px-3 py-2 rounded-xl bg-slate-50/90 dark:bg-slate-900/70 border border-slate-200/80 dark:border-blue-500/20 space-y-1">
                      <div className="flex items-center justify-between text-xs sm:text-sm font-black tabular-nums text-slate-900 dark:text-white">
                        <span>{morningStart}</span>
                        <div className="relative flex-1 mx-2.5 h-[2px] rounded-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                          <div className="animate-route-pulse w-1/3 h-full rounded-full bg-gradient-to-r from-transparent via-sky-400 to-blue-500" />
                        </div>
                        <span>{morningEnd}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        <span>{originLabel}</span>
                        <span>SLIIT Malabe</span>
                      </div>
                    </div>

                    {/* Return Rows & Sunday Notice */}
                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center justify-between py-1 border-b border-slate-200/70 dark:border-slate-800/80">
                        <span className="text-slate-500 dark:text-slate-400 font-semibold">Weekdays (From Uni)</span>
                        <span className="font-bold tabular-nums text-slate-900 dark:text-white">{weekdayReturn}</span>
                      </div>
                      <div className="flex items-center justify-between py-1 border-b border-slate-200/70 dark:border-slate-800/80">
                        <span className="text-slate-500 dark:text-slate-400 font-semibold">Saturday (From Uni)</span>
                        <span className="font-bold tabular-nums text-slate-900 dark:text-white">{saturdayReturn}</span>
                      </div>
                      <div className="flex items-center justify-between pt-0.5">
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Weekdays &amp; Saturday</span>
                        <span className="font-black text-[11px] text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/15 px-2 py-0.5 rounded-md border border-rose-200 dark:border-rose-500/35">
                          No Bus on Sunday
                        </span>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            );
          })()}
          </div>

{/* Operational notice moved to high-visibility top red banner */}

          {/* ============================================================== */}
          {/* LIVE GPS RADAR MAP CANVAS OR MAINTENANCE LOCKOUT DISPLAY       */}
          {/* ============================================================== */}
          <div className={mobileSectionTab === 'map' ? 'block' : 'hidden md:block'}>
          {!mapEnabled && !isAdmin && !isMaintenanceOrInactive ? (
            /* Outside operating window: Pattern 4 – Blue Neon Scan Lines */
            <div className="relative rounded-3xl overflow-hidden border-2 shadow-2xl h-[440px] sm:h-[500px] w-full flex flex-col items-center justify-center p-6 text-center"
              style={{ background: '#020814', borderColor: 'rgba(59,130,246,0.4)', boxShadow: '0 0 40px rgba(59,130,246,0.1)' }}>

              {/* Radial glow */}
              <div className="absolute inset-0 pointer-events-none rounded-3xl"
                style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(59,130,246,0.09) 0%, transparent 65%)' }} />

              {/* Animated horizontal scan lines */}
              <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none" style={{ opacity: 0.25 }}>
                <div style={{
                  position:'absolute', height:'1px', width:'100%', top:'20%',
                  background:'linear-gradient(90deg,transparent 0%,#3b82f6 40%,#60a5fa 50%,#3b82f6 60%,transparent 100%)',
                  animation:'scanline-move 3s linear infinite'
                }}/>
                <div style={{
                  position:'absolute', height:'1px', width:'100%', top:'50%',
                  background:'linear-gradient(90deg,transparent 0%,#2563eb 40%,#3b82f6 50%,#2563eb 60%,transparent 100%)',
                  animation:'scanline-move 4s linear infinite', animationDelay:'1s'
                }}/>
                <div style={{
                  position:'absolute', height:'1px', width:'100%', top:'78%',
                  background:'linear-gradient(90deg,transparent 0%,#3b82f6 40%,#93c5fd 50%,#3b82f6 60%,transparent 100%)',
                  animation:'scanline-move 3.5s linear infinite', animationDelay:'0.5s'
                }}/>
                {/* Vertical lines */}
                <div style={{
                  position:'absolute', width:'1px', height:'100%', left:'25%',
                  background:'linear-gradient(180deg,transparent,rgba(59,130,246,0.4),transparent)'
                }}/>
                <div style={{
                  position:'absolute', width:'1px', height:'100%', left:'50%',
                  background:'linear-gradient(180deg,transparent,rgba(59,130,246,0.4),transparent)'
                }}/>
                <div style={{
                  position:'absolute', width:'1px', height:'100%', left:'75%',
                  background:'linear-gradient(180deg,transparent,rgba(59,130,246,0.4),transparent)'
                }}/>
              </div>

              {/* Keyframes injected via style tag */}
              <style>{`
                @keyframes scanline-move {
                  from { transform: translateX(-100%); }
                  to   { transform: translateX(100%); }
                }
                @keyframes icon-float {
                  0%,100% { transform: translateY(0); }
                  50%     { transform: translateY(-8px); }
                }
              `}</style>

              {/* Content */}
              <div className="relative z-10 max-w-lg space-y-5">

                {/* Floating icon */}
                <div style={{ animation: 'icon-float 3s ease-in-out infinite' }} className="mx-auto">
                  <div className="w-20 h-20 rounded-3xl mx-auto flex items-center justify-center"
                    style={{
                      background: 'rgba(59,130,246,0.12)',
                      border: '1.5px solid rgba(59,130,246,0.45)',
                      boxShadow: '0 0 28px rgba(59,130,246,0.3)'
                    }}>
                    <span className="text-4xl">🗺️</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider"
                    style={{ background:'rgba(59,130,246,0.12)', border:'1px solid rgba(59,130,246,0.35)', color:'#93c5fd' }}>
                    <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                    <span>Live Map Unavailable</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                    Map Access Window Closed
                  </h3>
                  <p className="text-xs sm:text-sm font-semibold leading-relaxed max-w-sm mx-auto" style={{ color:'rgba(148,163,184,0.8)' }}>
                    Live GPS map is only available during morning shuttle operating hours.
                    <br />
                    <span className="text-blue-300 font-bold">Live location will be available again tomorrow morning.</span>
                  </p>
                </div>


              </div>
            </div>
          ) : isMaintenanceOrInactive ? (
            /* Maintenance Lockout Notice replacing the interactive map */
            <div className="relative rounded-3xl overflow-hidden border-2 border-rose-500/80 dark:border-rose-600 shadow-2xl h-[440px] sm:h-[500px] w-full bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
              
              {/* Radial gradient background */}
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-rose-950/40 via-slate-950 to-slate-950 pointer-events-none" />
              <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#f43f5e_1px,transparent_1px),linear-gradient(to_bottom,#f43f5e_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

              <div className="relative z-10 max-w-lg space-y-4">
                
                {/* Big Animated Icon */}
                <div className="relative mx-auto w-20 h-20 rounded-3xl bg-rose-600/20 border-2 border-rose-500 flex items-center justify-center text-rose-400 shadow-2xl shadow-rose-600/40">
                  <span className="absolute -inset-1 rounded-3xl bg-rose-500/30 animate-ping opacity-75" />
                  <Wrench className="w-10 h-10 text-rose-500 animate-pulse relative z-10" />
                </div>

                <div className="space-y-1.5">
                  <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-400 text-xs font-black uppercase tracking-wider">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                    <span>{isMaintenance ? '🔧 Vehicle Under Scheduled Maintenance' : '🚫 Shuttle Service Suspended'}</span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                    Live GPS Radar Offline
                  </h3>

                  <p className="text-xs sm:text-sm text-rose-200 font-semibold leading-relaxed">
                    {activeShuttle.delayNotice || 'This shuttle bus is currently placed under maintenance. Live GPS tracking is temporarily unavailable.'}
                  </p>
                </div>

                {/* Helpful Contact Box */}
                <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 space-y-2 backdrop-blur-md text-left">
                  <div className="flex items-center justify-between text-[11px] font-bold border-b border-slate-800 pb-2">
                    <span>Corridor: <strong className="text-white">{activeShuttle.routeName}</strong></span>
                    <span className="font-mono text-rose-400 font-bold">{activeShuttle.busNumber}</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Please contact the driver directly for service resumption times or alternate transit options.
                  </p>
                  <div className="flex items-center justify-center space-x-2 pt-1">
                    <a
                      href={`tel:${activeShuttle.driverPhone}`}
                      className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs transition-all shadow-md flex items-center justify-center space-x-1.5 cursor-pointer"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call Driver ({activeShuttle.driverPhone})</span>
                    </a>
                    <a
                      href={`https://wa.me/${activeShuttle.driverWhatsapp || '94778277802'}?text=Hello%20Driver,%20is%20the%20SLIIT%20Shuttle%20operating%20today?`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-all cursor-pointer"
                      title="WhatsApp Driver"
                    >
                      <WhatsAppIcon className="w-4 h-4" />
                    </a>
                  </div>
                </div>

              </div>
            </div>
          ) : (
            /* Normal Interactive GPS Radar Map Card (Clean 3-Section Stack: Controls | Unobstructed Map | Live Telemetry) */
            <div className="rounded-3xl overflow-hidden border-2 border-slate-200 dark:border-slate-800 shadow-2xl bg-slate-950">

              {/* 1. Top Map Control Bar (Above Canvas - Never Covers Roads) */}
              <div className="bg-slate-900 border-b border-slate-800 px-3 py-2.5 sm:px-4 flex flex-wrap items-center justify-between gap-2">
                {/* Left Group: Live GPS Status + Optional Admin Step + Inspected Stop Reset */}
                <div className="flex items-center flex-wrap gap-1.5 sm:gap-2">
                  {isHardwareGpsLive ? (
                    <span
                      className="px-2.5 py-1 rounded-xl bg-emerald-600 text-white border border-emerald-400 font-black text-[11px] shadow-md flex items-center gap-1.5"
                      title="Receiving real-time hardware GPS telemetry from bus tracker"
                    >
                      <span className="w-2 h-2 rounded-full bg-emerald-300 animate-ping" />
                      <span className="sm:hidden">🛰️ GPS Live</span>
                      <span className="hidden sm:inline">🛰️ Hardware GPS Live</span>
                    </span>
                  ) : hasHardwareGpsConfigured ? (
                    <span
                      className="px-2.5 py-1 rounded-xl bg-slate-800 text-amber-300 border border-amber-500/40 font-black text-[11px] shadow-md flex items-center gap-1.5"
                      title="Hardware GPS tracker registered for this shuttle; awaiting next telemetry ping"
                    >
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                      <span className="sm:hidden">📡 GPS Standby</span>
                      <span className="hidden sm:inline">📡 GPS Standby (Awaiting Signal)</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsLiveStreaming(prev => !prev)}
                      className={`px-2.5 py-1 rounded-xl font-black text-[11px] shadow-md flex items-center gap-1.5 transition-all cursor-pointer ${
                        isLiveStreaming
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-600'
                      }`}
                      title={isLiveStreaming ? 'Click to Pause live telemetry streaming' : 'Click to Resume live GPS streaming'}
                    >
                      <span className={`w-2 h-2 rounded-full ${isLiveStreaming ? 'bg-emerald-300 animate-ping' : 'bg-slate-400'}`} />
                      <span className="sm:hidden">{isLiveStreaming ? '🔴 LIVE GPS' : '⏸️ Paused'}</span>
                      <span className="hidden sm:inline">{isLiveStreaming ? '🔴 LIVE GPS Active' : '⏸️ Stream Paused'}</span>
                    </button>
                  )}

                  {/* Manual Step Button (Hidden from students when Hardware GPS is configured; hidden altogether while live hardware signal is active) */}
                  {(!isHardwareGpsLive && (!hasHardwareGpsConfigured || isAdmin)) && (
                    <button
                      type="button"
                      onClick={() => handleAdvanceSimulation(false)}
                      className="px-2.5 py-1 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-[11px] shadow-md flex items-center gap-1 transition-all cursor-pointer"
                      title="Simulate advancing bus forward along its route"
                    >
                      <Play className="w-3 h-3 fill-white" />
                      <span>Step</span>
                    </button>
                  )}

                  {/* Inspected Stop Pill & Reset */}
                  {inspectedStop && (
                    <button
                      type="button"
                      onClick={() => setInspectedStop(null)}
                      className="px-2.5 py-1 rounded-xl bg-cyan-950/90 hover:bg-cyan-900 border border-cyan-500/40 text-white font-bold text-[11px] shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
                      title="Reset map to full route view"
                    >
                      <span>📍</span>
                      <span className="text-cyan-300 font-black max-w-[110px] sm:max-w-none truncate">{inspectedStop}</span>
                      <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-black text-[10px]">
                        Rs. {getStopFareInfo(inspectedStop, activeShuttle).fare}
                      </span>
                      <span className="text-cyan-300 font-black text-xs pl-0.5">✕</span>
                      <span className="hidden sm:inline text-cyan-200 font-semibold">Full Route</span>
                    </button>
                  )}
                </div>

                {/* Right Group: Compact 3-Engine Switcher (+ Locate Bus only in Google Directions iframe mode) */}
                <div className="flex items-center gap-1.5">
                  <div className="inline-flex p-0.5 bg-slate-950 border border-slate-700/90 rounded-xl text-[11px] font-bold shadow-inner">
                    <button
                      type="button"
                      onClick={() => setMapEngine('custom')}
                      className={`px-2 sm:px-2.5 py-1 rounded-lg flex items-center space-x-1 transition-all cursor-pointer ${
                        mapEngine === 'custom'
                          ? 'bg-blue-600 text-white font-black shadow-sm'
                          : 'text-slate-400 hover:text-white'
                      }`}
                      title="Authentic Google Maps Road View with Real Road-Snapped Bus Route"
                    >
                      <span>🛣️</span>
                      <span className="sm:hidden">Roads</span>
                      <span className="hidden sm:inline">Google Roads</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setMapEngine('satellite')}
                      className={`px-2 sm:px-2.5 py-1 rounded-lg flex items-center space-x-1 transition-all cursor-pointer ${
                        mapEngine === 'satellite'
                          ? 'bg-blue-600 text-white font-black shadow-sm'
                          : 'text-slate-400 hover:text-white'
                      }`}
                      title="Real Google Satellite Aerial View"
                    >
                      <span>🛰️</span>
                      <span className="sm:hidden">Satellite</span>
                      <span className="hidden sm:inline">Google Satellite</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setMapEngine('google')}
                      className={`px-2 sm:px-2.5 py-1 rounded-lg flex items-center space-x-1 transition-all cursor-pointer ${
                        mapEngine === 'google'
                          ? 'bg-blue-600 text-white font-black shadow-sm'
                          : 'text-slate-400 hover:text-white'
                      }`}
                      title="Google Maps Driving Directions Navigation"
                    >
                      <span>🗺️</span>
                      <span className="sm:hidden">Maps</span>
                      <span className="hidden sm:inline">Google Directions</span>
                    </button>
                  </div>

                  {mapEngine === 'google' && (
                    <button
                      type="button"
                      onClick={() => {
                        setInspectedStop(null);
                        setFocusBusKey(prev => prev + 1);
                      }}
                      className="px-2.5 py-1 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[11px] shadow-md flex items-center gap-1 transition-all cursor-pointer"
                      title="Focus map directly on the live bus position"
                    >
                      <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
                      <span className="sm:hidden">🎯 Bus</span>
                      <span className="hidden sm:inline">🎯 Locate Bus</span>
                    </button>
                  )}
                </div>
              </div>

              {/* 2. Pure Unobstructed Map Canvas */}
              <div className="relative h-[420px] sm:h-[500px] w-full bg-slate-950">
                {mapEngine === 'google' ? (
                  <iframe
                    key={`${activeShuttle.routeId}-${inspectedStop || 'full'}-google-${loc.simulationIndex || 0}`}
                    title={`SLIIT Shuttle GPS Radar - ${activeShuttle.routeName}`}
                    src={buildShuttleMapUrl(activeShuttle, inspectedStop)}
                    className="w-full h-full border-0 filter brightness-[0.96] contrast-[1.02]"
                    loading="lazy"
                    allowFullScreen=""
                  />
                ) : (
                  <SliitCustomRouteMap
                    key={`${activeShuttle.routeId}-${mapEngine}`}
                    shuttle={activeShuttle}
                    inspectedStop={inspectedStop}
                    mapLayerType={mapEngine}
                    isLive={isLive}
                    onStopClick={handleStopClick}
                    focusBusKey={focusBusKey}
                  />
                )}
              </div>

              {/* 3. Live Telemetry Strip (Below Canvas - Zero Map Obstruction) */}
              <div className="bg-slate-900 border-t border-slate-800 px-3.5 py-3 sm:px-5 sm:py-3.5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-start sm:items-center space-x-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400 shrink-0 mt-0.5 sm:mt-0">
                    <Bus className="w-5 h-5 animate-pulse" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-black text-xs sm:text-sm text-white truncate">{activeShuttle.routeName}</span>
                      <span className="font-mono text-[10px] bg-blue-950 text-blue-300 border border-blue-800 px-2 py-0.5 rounded font-extrabold shrink-0">
                        {activeShuttle.busNumber}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                      {isLive ? (
                        <>
                          <span>Now: <strong className="text-emerald-400">{loc.currentHalt || activeShuttle.origin}</strong></span>
                          <span className="text-slate-500">➔</span>
                          <span>Next: <strong className="text-cyan-300">{loc.nextHalt || 'SLIIT Campus'}</strong></span>
                          <span className="px-1.5 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-bold text-[10px]">
                            {loc.nextHaltEta || '--'}
                          </span>
                        </>
                      ) : (
                        <>Parked at SLIIT Campus • Next morning departure: <strong className="text-emerald-400">{activeShuttle.departureTimeMorning}</strong></>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t border-slate-800/80 sm:border-t-0 text-xs shrink-0">
                  <div className="sm:text-right">
                    <span className="text-[10px] text-slate-400 uppercase block font-bold">Speed</span>
                    <span className="font-mono font-black text-emerald-400">{isLive ? `${loc.speed ?? (isHardwareGpsLive ? 0 : 38)} km/h` : '0 km/h (Parked)'}</span>
                  </div>
                  <div className="text-right sm:pl-4 sm:border-l sm:border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase block font-bold">SLIIT Arrival ETA</span>
                    <span className="font-extrabold text-blue-300">{activeShuttle.arrivalTimeMorning}</span>
                  </div>
                </div>
              </div>

            </div>
          )}
          </div>

          {/* ============================================================== */}
          {/* STUDENT STAGE-BASED FARE CATEGORIES & BOARDING CALCULATOR      */}
          {/* ============================================================== */}
          <div id="fare-stages" className={`${mobileSectionTab === 'fares' ? 'block' : 'hidden md:block'} bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-7 shadow-sm space-y-6`}>
            
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800/80 pb-4">
              <div>
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-black uppercase tracking-wider mb-1">
                  <Tag className="w-3.5 h-3.5" />
                  <span>Student Stage Fares</span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                  Shuttle Fare Categories & Boarding Halts
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Shuttle fares are calculated based on your designated boarding stage. Select your boarding stop below to verify applicable fares and intermediate halts.
                </p>
              </div>

              {/* Quick Boarding Selector */}
              <div className="w-full md:w-auto flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2 bg-slate-50 dark:bg-slate-950 p-2 sm:p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800">
                <span className="text-[11px] font-black text-slate-600 dark:text-slate-300 px-1 sm:pl-2 whitespace-nowrap">
                  📍 Boarding From:
                </span>
                <select
                  value={currentBoarding}
                  onChange={(e) => {
                    setSelectedBoardingStop(e.target.value);
                    handleStopClick(e.target.value);
                  }}
                  className="w-full sm:w-auto min-w-0 px-3 py-2 sm:py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-black text-slate-900 dark:text-white cursor-pointer shadow-2xs focus:ring-2 focus:ring-blue-500"
                >
                  {(allBoardingStops || []).map((stopName, idx) => {
                    const stopFare = getStopFareInfo(stopName, activeShuttle);
                    return (
                      <option key={idx} value={stopName}>
                        {stopName} (Rs. {stopFare.fare})
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            {/* Personalized Fare Banner / HUD */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-blue-500/10 border-2 border-amber-400/50 dark:border-amber-600/50 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-start space-x-3.5">
                <div className="w-12 h-12 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-black shrink-0 shadow-md shadow-amber-500/30">
                  <span className="text-lg">Rs</span>
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs uppercase font-black tracking-wider text-amber-700 dark:text-amber-300">
                      Your Calculated Fare
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-800 text-[10px] font-mono font-black text-slate-800 dark:text-slate-200">
                      Boarding at: <strong>{currentBoarding}</strong>
                    </span>
                  </div>
                  <div className="flex items-baseline space-x-2 mt-1">
                    <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                      Rs. {currentFareInfo.fare}
                    </span>
                    <span className="text-xs text-slate-500 font-bold">
                      one-way to SLIIT Malabe Campus
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 font-medium">
                    Category: <strong className="text-amber-600 dark:text-amber-400">{currentFareInfo.categoryName}</strong>
                    {' '}• Payment: <strong className="text-amber-600 dark:text-amber-400 font-bold">Daily cash payment directly to bus conductor</strong>
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2 self-start md:self-auto shrink-0">
                <span className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 shadow-2xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Student ID Validated</span>
                </span>
              </div>
            </div>

            {/* Categories Comparison Grid */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>All Configured Fare Stages for {activeShuttle.routeName}</span>
                <span className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold">Click any halt to select</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {(activeShuttle.fareCategories || []).map((cat, idx) => {
                  const isCatActive = currentFareInfo.categoryName === cat.categoryName;
                  return (
                    <div
                      key={cat.id || idx}
                      onClick={() => {
                        setSelectedBoardingStop(cat.fromStop || cat.intermediateStops?.[0] || '');
                      }}
                      className={`p-4 rounded-2xl transition-all border flex flex-col justify-between space-y-3 cursor-pointer group ${
                        isCatActive
                          ? 'bg-gradient-to-br from-amber-50/90 via-white to-amber-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-amber-950/30 border-amber-500 ring-2 ring-amber-500/30 shadow-md scale-[1.01]'
                          : 'bg-slate-50/80 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:border-blue-400'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                            isCatActive 
                              ? 'bg-amber-500 text-slate-950 font-black' 
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}>
                            Stage #{idx + 1}
                          </span>
                          <span className="text-base font-black text-slate-900 dark:text-white">
                            Rs. {cat.fare}
                          </span>
                        </div>

                        <div>
                          <h4 className="font-black text-sm text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {cat.categoryName}
                          </h4>
                          {cat.categoryNameSi && (
                            <p className="text-[11px] text-slate-500 font-medium">
                              {cat.categoryNameSi}
                            </p>
                          )}
                          <p className="text-[10px] font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                            Daily Fare: Rs. {cat.fare}
                          </p>
                        </div>

                        {cat.description && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                            {cat.description}
                          </p>
                        )}
                      </div>

                      {/* Intermediate Halts in this Category */}
                      <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 space-y-1.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Intermediate Boarding Stops:
                        </span>
                        {cat.intermediateStops && cat.intermediateStops.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {cat.intermediateStops.map((halt, hIdx) => {
                              const isHaltSelected = currentBoarding?.toLowerCase() === halt?.toLowerCase();
                              return (
                                <button
                                  key={hIdx}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedBoardingStop(halt);
                                    handleStopClick(halt);
                                  }}
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                                    isHaltSelected
                                      ? 'bg-blue-600 text-white shadow-xs font-black'
                                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                                  }`}
                                  title={`Click to select ${halt} and view on map`}
                                >
                                  {halt}
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400 italic">From {cat.fromStop} directly to SLIIT</span>
                        )}
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* ============================================================== */}
          {/* INTERACTIVE WAYPOINT HALTS STEPPER (COLLAPSIBLE ACCORDION)     */}
          {/* ============================================================== */}
          <div className={`${mobileSectionTab === 'map' ? 'block' : 'hidden md:block'} bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-4 sm:p-5 shadow-sm transition-all`}>
            
            <button
              type="button"
              onClick={() => setShowAllHalts(prev => !prev)}
              aria-expanded={showAllHalts}
              className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left cursor-pointer group"
            >
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-blue-500 shrink-0" />
                  <span>Route Halts &amp; Stopping Waypoints ({activeShuttle.stops?.length || 0} Towns)</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {showAllHalts
                    ? 'Click on any halt to zoom in and inspect its location on the map.'
                    : 'Click to view all route halts, distances, and stop fares.'}
                </p>
              </div>

              <span className={`inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all shrink-0 self-start sm:self-auto ${
                showAllHalts
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  : 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800/60 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/50'
              }`}>
                <span>{showAllHalts ? 'Hide Stops' : 'View All Stops'}</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${showAllHalts ? 'rotate-180' : ''}`} />
              </span>
            </button>

            {/* Stepper Grid (Rendered only when expanded) */}
            {showAllHalts && (
              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800/80 animate-fade-in">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
                  {(activeShuttle.stops || []).map((stop, sIdx) => {
                    const isFirst = sIdx === 0;
                    const isLast = sIdx === (activeShuttle.stops.length - 1);
                    const isInspected = inspectedStop === stop.name;
                    const stopFareInfo = getStopFareInfo(stop.name, activeShuttle);

                    return (
                      <button
                        key={sIdx}
                        type="button"
                        onClick={() => {
                          handleStopClick(stop.name);
                          setSelectedBoardingStop(stop.name);
                        }}
                        className={`p-3 rounded-2xl text-left transition-all border flex flex-col justify-between group cursor-pointer ${
                          isInspected
                            ? 'bg-blue-50 dark:bg-blue-950/80 border-blue-500 ring-2 ring-blue-500/40 shadow-md'
                            : isFirst
                            ? 'bg-slate-50 dark:bg-slate-950 border-emerald-300 dark:border-emerald-800 hover:border-emerald-500'
                            : isLast
                            ? 'bg-slate-50 dark:bg-slate-950 border-blue-300 dark:border-blue-800 hover:border-blue-500'
                            : 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:border-blue-400'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className={`text-[10px] font-mono font-black px-1.5 py-0.2 rounded ${
                              isFirst ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' :
                              isLast ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300' :
                              'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                            }`}>
                              #{sIdx + 1}
                            </span>
                            {!isLast && stopFareInfo?.fare ? (
                              <span className="text-[10px] font-black px-1.5 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300/60 dark:border-amber-800/60">
                                Rs. {stopFareInfo.fare}
                              </span>
                            ) : stop.timeOffset ? (
                              <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400 font-bold">
                                {stop.timeOffset}
                              </span>
                            ) : null}
                          </div>

                          <p className="font-extrabold text-xs text-slate-900 dark:text-white leading-tight group-hover:text-blue-500">
                            {stop.name}
                          </p>
                          {stop.nameSi && (
                            <p className="text-[10px] text-slate-400 font-semibold truncate mt-0.5">
                              {stop.nameSi}
                            </p>
                          )}
                        </div>

                        <div className="pt-2 mt-2 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-[10px]">
                          <span className="text-slate-400 font-semibold">{stop.km ? `${stop.km} km` : ''}</span>
                          <span className={`font-bold ${isInspected ? 'text-blue-600 dark:text-blue-400 underline' : 'text-slate-400 group-hover:text-blue-500'}`}>
                            {isInspected ? 'Active' : 'Inspect'} ➔
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

          </div>

        </div>
      )}

      {/* Full-Size Shuttle Bus Photo Lightbox Modal */}
      {isBusPhotoModalOpen && activeShuttle && (
        <div
          onClick={() => setIsBusPhotoModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-2xl"
          >
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <span className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-mono font-black text-xs">
                  {activeShuttle.busNumber}
                </span>
                <div>
                  <h4 className="font-black text-sm text-slate-900 dark:text-white">
                    {activeShuttle.busName || 'SLIIT Campus Express'}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">
                    {activeShuttle.busNumber} • {activeShuttle.routeName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsBusPhotoModalOpen(false)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="aspect-square max-h-[75vh] w-full bg-slate-950 flex items-center justify-center">
              <img
                src={activeShuttle.busImage || activeShuttle.image || '/krm_express_bus.jpg'}
                alt={activeShuttle.busName || activeShuttle.busNumber}
                className="w-full h-full object-contain"
                onError={(e) => { e.currentTarget.src = '/krm_express_bus.jpg'; }}
              />
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
