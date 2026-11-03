import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Camera,
  Repeat,
  Sprout,
  Truck,
  MapPin,
  LayoutDashboard,
  Award,
  LogIn,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  Home as HomeIcon,
  Gift,
  Recycle,
  ChevronDown,
  Package,
  Trash2,
  Sun,
  Moon,
  User,
  Compass,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import NotificationCenter from './NotificationCenter';
import BrandLogo from './BrandLogo';

export default function Navbar() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [reuseMenuOpen, setReuseMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const reuseDropdownRef = useRef(null);
  const userDropdownRef = useRef(null);

  const { user, isAuthenticated, logout, getDashboardRoute } = useAuth() || {};
  const { theme, isDark, toggleTheme } = useTheme();

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setReuseMenuOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (reuseDropdownRef.current && !reuseDropdownRef.current.contains(e.target)) {
        setReuseMenuOpen(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const userRole = user?.role || 'GUEST';
  const homePath = isAuthenticated ? getDashboardRoute(user) : '/';

  // Specific 6-item order requested by user:
  // 1. Logo & name only (handled by BrandLogo showTagline={false})
  // 2. Home
  // 3. AI Scan
  // 4. Bins
  // 5. Track Waste Bus
  // 6. Reuse & Recycle (Dropdown)
  const citizenPublicNav = [
    { path: homePath, label: 'Home', icon: HomeIcon },
    { path: '/scan', label: 'AI Scan', icon: Camera },
    { path: '/bins', label: 'Bins', icon: Trash2 },
    { path: '/collection', label: 'Track Waste Bus', icon: Truck },
  ];

  const reuseLinks = [
    {
      path: '/solutions',
      label: 'Waste Solutions Hub',
      desc: 'All household waste reduction & recycling guides',
      icon: Compass,
    },
    {
      path: '/compost',
      label: 'Home Composting Guide',
      desc: 'Turn kitchen peels into garden fertilizer',
      icon: Sprout,
    },
    {
      path: '/exchange',
      label: 'Reuse & Item Exchange',
      desc: 'Give or claim clean reusable items locally',
      icon: Repeat,
    },
    {
      path: '/recyclers',
      label: 'Recycling Centres',
      desc: 'Find verified scrap dealers & drop-off points',
      icon: Recycle,
    },
    {
      path: '/smart-bins',
      label: 'Public Smart Bins Map',
      desc: 'Check live community IoT dustbin fill-levels',
      icon: Trash2,
    },
  ];

  // Staff navs
  const isStaff = ['DRIVER', 'ADMIN', 'SUPER_ADMIN'].includes(userRole);
  let staffNav = [];
  if (userRole === 'DRIVER') {
    staffNav = [
      { path: '/driver', label: 'My Route & Stops', icon: Truck },
      { path: '/collection', label: 'Live Map', icon: MapPin },
      { path: '/smart-bins', label: 'Smart Bins', icon: Trash2 },
    ];
  } else if (userRole === 'ADMIN') {
    staffNav = [
      { path: '/admin', label: 'Admin Hub', icon: LayoutDashboard },
      { path: '/smart-bins', label: 'Smart Bins', icon: Trash2 },
      { path: '/collection', label: 'Collection Fleet', icon: Truck },
      { path: '/reports', label: 'Dumping Reports', icon: MapPin },
    ];
  } else if (userRole === 'SUPER_ADMIN') {
    staffNav = [
      { path: '/super-admin', label: 'Super Admin', icon: ShieldCheck },
      { path: '/admin', label: 'Operations Hub', icon: LayoutDashboard },
      { path: '/smart-bins', label: 'Smart Bins', icon: Trash2 },
      { path: '/collection', label: 'Collection Fleet', icon: Truck },
    ];
  }

  const isReuseActive = ['/solutions', '/exchange', '/compost', '/recyclers', '/smart-bins'].includes(
    location.pathname
  );

  return (
    <header className="sticky top-0 z-50 bg-white/85 dark:bg-[#070D1B]/85 backdrop-blur-md border-b border-[#DCE6DF] dark:border-[#1E2C48] transition-colors duration-150">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-3 sm:gap-4">
          
          {/* 1. Logo and Name ONLY (no tagline to conserve space) */}
          <Link
            to={homePath}
            className="flex items-center flex-shrink-0 rounded-xl focus:outline-none"
            aria-label="Clear Waste Home"
          >
            <BrandLogo showTagline={false} size="md" />
          </Link>

          {/* Desktop Navigation Links */}
          <nav
            aria-label="Main Navigation"
            className="hidden lg:flex items-center gap-1 xl:gap-2"
          >
            {!isStaff ? (
              <>
                {/* 2. Home, 3. AI Scan, 4. Bins, 5. Track Waste Bus */}
                {citizenPublicNav.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    location.pathname === item.path ||
                    (item.path === '/citizen' && location.pathname === '/');
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-[#E5F4E8] dark:bg-[#122A1E] text-[#21834A] dark:text-[#38D37E]'
                          : 'text-[#26372B] dark:text-slate-200 hover:bg-[#F2F7F3] dark:hover:bg-[#18243E] hover:text-[#21834A] dark:hover:text-[#38D37E]'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 ${
                          isActive
                            ? 'text-[#21834A] dark:text-[#38D37E]'
                            : 'text-[#526356] dark:text-slate-400'
                        }`}
                      />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}

                {/* 6. Reuse & Recycle (Dropdown) */}
                <div className="relative" ref={reuseDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setReuseMenuOpen((prev) => !prev)}
                    aria-expanded={reuseMenuOpen}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                      isReuseActive || reuseMenuOpen
                        ? 'bg-[#E5F4E8] dark:bg-[#122A1E] text-[#21834A] dark:text-[#38D37E]'
                        : 'text-[#26372B] dark:text-slate-200 hover:bg-[#F2F7F3] dark:hover:bg-[#18243E] hover:text-[#21834A] dark:hover:text-[#38D37E]'
                    }`}
                  >
                    <Recycle
                      className={`w-4 h-4 ${
                        isReuseActive || reuseMenuOpen
                          ? 'text-[#21834A] dark:text-[#38D37E]'
                          : 'text-[#526356] dark:text-slate-400'
                      }`}
                    />
                    <span>Reuse & Recycle</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        reuseMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {reuseMenuOpen && (
                    <div className="absolute left-0 mt-2 w-80 rounded-2xl bg-white dark:bg-[#121B2F] border border-[#DCE6DF] dark:border-[#1E2C48] shadow-xl p-2 z-50 card-glow-green animate-in fade-in zoom-in-95 duration-100">
                      {reuseLinks.map((sub) => {
                        const SubIcon = sub.icon;
                        const active = location.pathname === sub.path;
                        return (
                          <Link
                            key={sub.path}
                            to={sub.path}
                            className={`flex items-start gap-3 p-2.5 rounded-xl transition-colors ${
                              active
                                ? 'bg-[#E5F4E8] dark:bg-[#182C22] text-[#21834A] dark:text-[#38D37E]'
                                : 'hover:bg-[#F8FAF8] dark:hover:bg-[#18243E] text-[#26372B] dark:text-slate-200'
                            }`}
                          >
                            <div className="p-2 rounded-lg bg-[#E5F4E8] dark:bg-[#122A1E] text-[#21834A] dark:text-[#38D37E] mt-0.5 flex-shrink-0">
                              <SubIcon className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="text-sm font-semibold">{sub.label}</div>
                              <div className="text-xs text-[#526356] dark:text-slate-400 mt-0.5 line-clamp-1">
                                {sub.desc}
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            ) : (
              // Staff Navigation
              staffNav.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#E5F4E8] dark:bg-[#122A1E] text-[#21834A] dark:text-[#38D37E]'
                        : 'text-[#26372B] dark:text-slate-200 hover:bg-[#F2F7F3] dark:hover:bg-[#18243E] hover:text-[#21834A] dark:hover:text-[#38D37E]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })
            )}
          </nav>

          {/* Right Section: Auth/Account + Theme Toggle */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                {/* Citizen Points Pill */}
                {userRole === 'CITIZEN' && (
                  <Link
                    to="/wallet"
                    title="My Eco-Points"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E5F4E8] dark:bg-[#122A1E] hover:bg-[#d4ecd9] dark:hover:bg-[#183928] text-[#21834A] dark:text-[#38D37E] text-xs sm:text-sm font-bold transition-colors"
                  >
                    <Award className="w-4 h-4 text-[#21834A] dark:text-[#38D37E]" />
                    <span>{user?.ecoCredits || 0}</span>
                    <span className="text-[11px] font-medium hidden sm:inline">pts</span>
                  </Link>
                )}

                {/* Notifications */}
                <NotificationCenter />

                {/* User Dropdown */}
                <div className="relative" ref={userDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((prev) => !prev)}
                    className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-2 rounded-xl bg-[#F2F7F3] dark:bg-[#18243E] hover:bg-[#E5F4E8] dark:hover:bg-[#1E2C48] text-sm font-semibold text-[#26372B] dark:text-slate-200 transition-colors"
                    aria-label="User Account Menu"
                    aria-expanded={userMenuOpen}
                  >
                    <div className="w-7 h-7 rounded-full bg-[#21834A] dark:bg-[#2BB366] text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <span className="hidden md:inline max-w-[100px] truncate text-xs sm:text-sm">
                      {user?.name?.split(' ')[0] || 'Account'}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[#526356] dark:text-slate-400 transition-transform ${
                        userMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-[#121B2F] border border-[#DCE6DF] dark:border-[#1E2C48] shadow-xl p-2 z-50 card-glow-green animate-in fade-in duration-100">
                      <div className="p-3 border-b border-[#DCE6DF] dark:border-[#1E2C48] mb-1">
                        <div className="text-sm font-bold text-[#26372B] dark:text-[#F3F6FA] truncate">
                          {user?.name}
                        </div>
                        <div className="text-xs text-[#526356] dark:text-slate-400 truncate">
                          {user?.email}
                        </div>
                        <div className="mt-1 text-[11px] font-semibold text-[#21834A] dark:text-[#38D37E] uppercase tracking-wider">
                          Role: {userRole}
                        </div>
                      </div>

                      {userRole === 'CITIZEN' && (
                        <>
                          <Link
                            to="/citizen"
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#26372B] dark:text-slate-200 hover:bg-[#F2F7F3] dark:hover:bg-[#18243E]"
                          >
                            <HomeIcon className="w-4 h-4 text-[#21834A] dark:text-[#38D37E]" />
                            <span>Citizen Dashboard</span>
                          </Link>
                          <Link
                            to="/collection"
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#26372B] dark:text-slate-200 hover:bg-[#F2F7F3] dark:hover:bg-[#18243E]"
                          >
                            <Truck className="w-4 h-4 text-[#21834A] dark:text-[#38D37E]" />
                            <span>Request Pickup / My Requests</span>
                          </Link>
                          <Link
                            to="/reports"
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#26372B] dark:text-slate-200 hover:bg-[#F2F7F3] dark:hover:bg-[#18243E]"
                          >
                            <MapPin className="w-4 h-4 text-rose-500" />
                            <span>Report Open Dumping</span>
                          </Link>
                          <Link
                            to="/marketplace"
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#26372B] dark:text-slate-200 hover:bg-[#F2F7F3] dark:hover:bg-[#18243E]"
                          >
                            <Gift className="w-4 h-4 text-purple-500" />
                            <span>Rewards & Marketplace</span>
                          </Link>
                          <Link
                            to="/wallet"
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#26372B] dark:text-slate-200 hover:bg-[#F2F7F3] dark:hover:bg-[#18243E]"
                          >
                            <Award className="w-4 h-4 text-amber-500" />
                            <span>Eco-Credits History</span>
                          </Link>
                          <Link
                            to="/orders"
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#26372B] dark:text-slate-200 hover:bg-[#F2F7F3] dark:hover:bg-[#18243E]"
                          >
                            <Package className="w-4 h-4 text-sky-500" />
                            <span>My Redeemed Orders</span>
                          </Link>
                        </>
                      )}

                      <Link
                        to="/profile"
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#26372B] dark:text-slate-200 hover:bg-[#F2F7F3] dark:hover:bg-[#18243E]"
                      >
                        <User className="w-4 h-4 text-[#526356] dark:text-slate-400" />
                        <span>Account Profile</span>
                      </Link>

                      <div className="my-1 border-t border-[#DCE6DF] dark:border-[#1E2C48]" />

                      <button
                        type="button"
                        onClick={logout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              // 7. Login / Signup (unauthenticated)
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#26372B] dark:text-[#F8FAFC] hover:bg-[#F2F7F3] dark:hover:bg-[#14223A] hover:-translate-y-0.5 active:translate-y-0 transition-all whitespace-nowrap"
                >
                  <LogIn className="w-4 h-4 text-[#21834A] dark:text-[#22C55E]" />
                  <span>Sign in</span>
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1 px-3 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs sm:text-sm font-bold shadow-xs dark:shadow-[0_0_16px_-2px_rgba(34,197,94,0.4)] hover:shadow-[0_0_22px_0px_rgba(34,197,94,0.6)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 whitespace-nowrap"
                >
                  <span>Create account</span>
                </Link>
              </div>
            )}

            {/* 8. Light/Dark Theme Toggle Button */}
            <button
              type="button"
              onClick={toggleTheme}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 sm:p-2.5 rounded-xl border border-[#DCE6DF] dark:border-[#1E2C48] bg-white dark:bg-[#121B2F] text-[#526356] dark:text-amber-400 hover:bg-[#F2F7F3] dark:hover:bg-[#18243E] transition-all hover:scale-105"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-[#26372B]" />
              )}
            </button>

            {/* Mobile Menu Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-[#26372B] dark:text-slate-200 hover:bg-[#F2F7F3] dark:hover:bg-[#18243E] transition-colors"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#DCE6DF] dark:border-[#1E2C48] bg-white dark:bg-[#0A0F1D] shadow-2xl transition-colors duration-150">
          <div className="max-w-7xl mx-auto px-4 py-5 space-y-5 max-h-[82vh] overflow-y-auto">
            {isAuthenticated ? (
              <div className="p-4 rounded-2xl bg-[#F8FAF8] dark:bg-[#121B2F] border border-[#DCE6DF] dark:border-[#1E2C48] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#21834A] text-white flex items-center justify-center text-sm font-bold">
                    {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[#26372B] dark:text-[#F3F6FA]">{user?.name}</div>
                    <div className="text-xs text-[#526356] dark:text-slate-400">
                      {user?.wardName ? `Ward: ${user.wardName}` : userRole}
                    </div>
                  </div>
                </div>
                {userRole === 'CITIZEN' && (
                  <Link
                    to="/wallet"
                    className="px-3 py-1.5 rounded-xl bg-[#E5F4E8] dark:bg-[#122A1E] text-[#21834A] dark:text-[#38D37E] text-xs font-bold"
                  >
                    {user?.ecoCredits || 0} pts
                  </Link>
                )}
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-[#E5F4E8] dark:bg-[#122A1E] flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-[#26372B] dark:text-[#F3F6FA]">Welcome to Clear Waste</div>
                  <div className="text-xs text-[#526356] dark:text-slate-300">Smarter waste. Cleaner communities.</div>
                </div>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl bg-[#21834A] text-white text-xs font-bold"
                >
                  Sign in
                </Link>
              </div>
            )}

            {/* Public/Citizen Main Links */}
            {!isStaff ? (
              <div className="space-y-1">
                <div className="text-xs font-bold text-[#526356] dark:text-slate-400 uppercase tracking-wider px-2 mb-2">
                  Navigation
                </div>
                {citizenPublicNav.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`flex items-center gap-3 p-3 rounded-xl text-sm font-semibold transition-colors ${
                        isActive
                          ? 'bg-[#E5F4E8] dark:bg-[#122A1E] text-[#21834A] dark:text-[#38D37E]'
                          : 'text-[#26372B] dark:text-slate-200 hover:bg-[#F8FAF8] dark:hover:bg-[#18243E]'
                      }`}
                    >
                      <Icon className="w-5 h-5 text-[#21834A] dark:text-[#38D37E]" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-1">
                <div className="text-xs font-bold text-[#526356] dark:text-slate-400 uppercase tracking-wider px-2 mb-2">
                  Staff Console
                </div>
                {staffNav.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`flex items-center gap-3 p-3 rounded-xl text-sm font-semibold transition-colors ${
                        isActive
                          ? 'bg-[#E5F4E8] dark:bg-[#122A1E] text-[#21834A] dark:text-[#38D37E]'
                          : 'text-[#26372B] dark:text-slate-200 hover:bg-[#F8FAF8] dark:hover:bg-[#18243E]'
                      }`}
                    >
                      <Icon className="w-5 h-5 text-[#21834A] dark:text-[#38D37E]" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Reuse & Recycling Section */}
            <div className="space-y-1 pt-2 border-t border-[#DCE6DF] dark:border-[#1E2C48]">
              <div className="text-xs font-bold text-[#526356] dark:text-slate-400 uppercase tracking-wider px-2 mb-2">
                Reuse, Compost & Solutions
              </div>
              {reuseLinks.map((sub) => {
                const SubIcon = sub.icon;
                const isActive = location.pathname === sub.path;
                return (
                  <Link
                    key={sub.path}
                    to={sub.path}
                    className={`flex items-center gap-3 p-3 rounded-xl text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#E5F4E8] dark:bg-[#122A1E] text-[#21834A] dark:text-[#38D37E]'
                        : 'text-[#26372B] dark:text-slate-200 hover:bg-[#F8FAF8] dark:hover:bg-[#18243E]'
                    }`}
                  >
                    <SubIcon className="w-5 h-5 text-[#21834A] dark:text-[#38D37E]" />
                    <div>
                      <div>{sub.label}</div>
                      <div className="text-xs font-normal text-[#526356] dark:text-slate-400">{sub.desc}</div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Authenticated Citizen Actions */}
            {isAuthenticated && userRole === 'CITIZEN' && (
              <div className="pt-2 border-t border-[#DCE6DF] dark:border-[#1E2C48] space-y-2">
                <div className="text-xs font-bold text-[#526356] dark:text-slate-400 uppercase tracking-wider px-2">
                  My Citizen Actions
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/reports"
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8FAF8] dark:bg-[#18243E] text-xs font-semibold text-[#26372B] dark:text-slate-200"
                  >
                    <MapPin className="w-4 h-4 text-rose-500" />
                    <span>Report Dumping</span>
                  </Link>
                  <Link
                    to="/marketplace"
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8FAF8] dark:bg-[#18243E] text-xs font-semibold text-[#26372B] dark:text-slate-200"
                  >
                    <Gift className="w-4 h-4 text-purple-500" />
                    <span>My Rewards</span>
                  </Link>
                </div>
              </div>
            )}

            {/* Bottom Account Controls */}
            {isAuthenticated && (
              <div className="pt-3 border-t border-[#DCE6DF] dark:border-[#1E2C48] flex items-center justify-between px-2">
                <Link
                  to="/profile"
                  className="text-sm font-semibold text-[#26372B] dark:text-slate-200 hover:text-[#21834A]"
                >
                  Account Profile
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="text-sm font-semibold text-rose-600 dark:text-rose-400 hover:underline"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
