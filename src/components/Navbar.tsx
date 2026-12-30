import { useState, useRef, useEffect } from 'react';
import type { User } from 'firebase/auth';
import {
  Menu,
  ChevronDown,
  ShoppingCart,
  ReceiptText,
  Sparkles,
  Upload,
  LogOut,
  UserCheck,
  Briefcase,
} from 'lucide-react';
import type { ContributorProfile, RoleMode } from '../types';

interface NavbarProps {
  user: User | null;
  roleMode: RoleMode;
  contributorProfile: ContributorProfile | null;
  cartCount: number;
  orderCount: number;
  activeTab: 'catalog' | 'studio' | 'skills';
  onGoHome: () => void;
  onOpenMenuDrawer: () => void;
  onOpenContributorSignup: () => void;
  onOpenSkillsBrowser: () => void;
  onOpenStudio: () => void;
  onOpenOrders: () => void;
  onOpenCart: () => void;
  onOpenAuth: (initialTab: 'login' | 'register', targetRole?: RoleMode) => void;
  onSwitchRole: (role: RoleMode) => void;
  onSignOut: () => void;
}

export function Navbar({
  user,
  roleMode,
  contributorProfile,
  cartCount,
  orderCount,
  activeTab,
  onGoHome,
  onOpenMenuDrawer,
  onOpenContributorSignup,
  onOpenSkillsBrowser,
  onOpenStudio,
  onOpenOrders,
  onOpenCart,
  onOpenAuth,
  onSwitchRole,
  onSignOut,
}: NavbarProps) {
  const [collectorOpen, setCollectorOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const collectorRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (collectorRef.current && !collectorRef.current.contains(event.target as Node)) {
        setCollectorOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-white/10 dark:bg-[#070a0d]/85">
      <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: 3-line Menu Panel trigger + Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenMenuDrawer}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10"
            aria-label="Buka menu pengaturan"
            title="Pengaturan, Tema & Kontak"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-2 whitespace-nowrap font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            Diginurz
          </button>
        </div>

        {/* Center: Clean single-line navigation links */}
        <nav className="hidden items-center gap-7 md:flex">
          <button
            type="button"
            onClick={onGoHome}
            className={`whitespace-nowrap text-sm font-medium transition-colors ${
              activeTab === 'catalog'
                ? 'text-teal-700 dark:text-teal-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            Katalog
          </button>

          {/* Collector Dropdown with requested sub-menus */}
          <div className="relative" ref={collectorRef}>
            <button
              type="button"
              onClick={() => setCollectorOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1 whitespace-nowrap text-sm font-medium transition-colors ${
                activeTab === 'skills'
                  ? 'text-teal-700 dark:text-teal-400'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
              aria-expanded={collectorOpen}
            >
              Collector
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-150 ${
                  collectorOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {collectorOpen && (
              <div className="absolute left-0 top-full mt-2.5 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10 dark:border-white/10 dark:bg-[#0f161d] dark:shadow-black/50">
                <button
                  type="button"
                  onClick={() => {
                    setCollectorOpen(false);
                    onOpenContributorSignup();
                  }}
                  className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-slate-100 dark:hover:bg-white/5"
                >
                  <Upload className="mt-0.5 h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Daftar sebagai Kontributor
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Upload & jual aset digital gratis atau premium
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCollectorOpen(false);
                    onOpenSkillsBrowser();
                  }}
                  className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-slate-100 dark:hover:bg-white/5"
                >
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Berdasarkan keahlian
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Telusuri kreator & aset per skill spesifik
                    </div>
                  </div>
                </button>
              </div>
            )}
          </div>

          {user && contributorProfile && roleMode === 'contributor' && (
            <button
              type="button"
              onClick={onOpenStudio}
              className={`whitespace-nowrap text-sm font-medium transition-colors ${
                activeTab === 'studio'
                  ? 'text-teal-700 dark:text-teal-400'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              Studio Kontributor
            </button>
          )}
        </nav>

        {/* Right: Orders icon, Cart icon, Login / Daftar or Profile */}
        <div className="flex items-center gap-2 shrink-0 sm:gap-2.5">
          {/* Icon Pesanan */}
          <button
            type="button"
            onClick={onOpenOrders}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10"
            aria-label="Pesanan saya"
            title="Pesanan & Unduhan"
          >
            <ReceiptText className="h-[18px] w-[18px]" />
            {orderCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-teal-600 px-1 font-mono text-[10px] font-bold text-white dark:bg-teal-400 dark:text-slate-950">
                {orderCount}
              </span>
            )}
          </button>

          {/* Icon Keranjang */}
          <button
            type="button"
            onClick={onOpenCart}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10"
            aria-label="Keranjang belanja"
            title="Keranjang Belanja"
          >
            <ShoppingCart className="h-[18px] w-[18px]" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#f5b82e] px-1 font-mono text-[10px] font-bold text-[#171207]">
                {cartCount}
              </span>
            )}
          </button>

          {!user ? (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="hidden whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10 sm:inline-flex"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="inline-flex h-10 items-center whitespace-nowrap rounded-lg bg-teal-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-teal-500 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
              >
                Daftar
              </button>
            </>
          ) : (
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-left transition-colors hover:border-teal-500/50 dark:border-white/10 dark:bg-white/5 dark:hover:border-teal-400/40"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Akun Diginurz'}
                    referrerPolicy="no-referrer"
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">
                    {(user.displayName || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="hidden max-w-[110px] truncate text-xs font-semibold text-slate-900 dark:text-slate-100 sm:inline">
                  {roleMode === 'contributor' ? 'Kontributor' : 'Kolektor'}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10 dark:border-white/10 dark:bg-[#0f161d] dark:shadow-black/50">
                  <div className="border-b border-slate-100 px-3 py-2.5 dark:border-white/10">
                    <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {user.displayName || 'Pengguna Diginurz'}
                    </div>
                    <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {user.email}
                    </div>
                    <div className="mt-1.5 text-[11px] font-medium text-teal-700 dark:text-teal-400">
                      Mode aktif: {roleMode === 'contributor' ? 'Kontributor' : 'Pembeli / Kolektor'}
                    </div>
                  </div>

                  <div className="py-1">
                    {roleMode === 'buyer' ? (
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          if (contributorProfile) {
                            onSwitchRole('contributor');
                          } else {
                            onOpenContributorSignup();
                          }
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/5"
                      >
                        <Briefcase className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                        {contributorProfile ? 'Beralih ke Mode Kontributor' : 'Daftar sebagai Kontributor'}
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            onOpenStudio();
                          }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/5"
                        >
                          <Upload className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                          Buka Studio Kontributor
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            onSwitchRole('buyer');
                          }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/5"
                        >
                          <UserCheck className="h-4 w-4 text-amber-500" />
                          Beralih ke Pembeli / Kolektor
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onSignOut();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                    >
                      <LogOut className="h-4 w-4" />
                      Keluar
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
