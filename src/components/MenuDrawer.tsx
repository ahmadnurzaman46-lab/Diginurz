import {
  X,
  Sun,
  Moon,
  LayoutGrid,
  List,
  Mail,
  Globe,
  User as UserIcon,
  RotateCcw,
  Star,
  ChevronRight,
  Upload,
  Sparkles,
  Smartphone,
  Download,
} from 'lucide-react';
import { DEVELOPER_CONTACT } from '../data/catalog';
import { formatRupiah } from '../lib/format';
import type { DigitalAsset, ThemeMode, ViewMode } from '../types';

interface MenuDrawerProps {
  open: boolean;
  theme: ThemeMode;
  viewMode: ViewMode;
  animationsEnabled: boolean;
  isInstallable: boolean;
  isInstalled: boolean;
  recommendedAssets: DigitalAsset[];
  onClose: () => void;
  onToggleTheme: () => void;
  onChangeViewMode: (mode: ViewMode) => void;
  onToggleAnimations: () => void;
  onResetFilters: () => void;
  onSelectRecommended: (asset: DigitalAsset) => void;
  onOpenContributorSignup: () => void;
  onOpenSkillsBrowser: () => void;
  onOpenApkModal: () => void;
  onInstallPwa: () => Promise<boolean>;
}

export function MenuDrawer({
  open,
  theme,
  viewMode,
  animationsEnabled,
  isInstallable,
  isInstalled,
  recommendedAssets,
  onClose,
  onToggleTheme,
  onChangeViewMode,
  onToggleAnimations,
  onResetFilters,
  onSelectRecommended,
  onOpenContributorSignup,
  onOpenSkillsBrowser,
  onOpenApkModal,
  onInstallPwa,
}: MenuDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex bg-slate-950/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Panel menu Diginurz"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-sm flex-col overflow-y-auto border-r border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#0b1016]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-white/10">
          <div>
            <div className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Diginurz
            </div>
            <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              {DEVELOPER_CONTACT.website}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10"
            aria-label="Tutup panel menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 p-5">
          {/* Quick Collector Navigation (helpful on mobile) */}
          <section className="space-y-2 md:hidden">
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Menu Collector
            </h3>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenContributorSignup();
              }}
              className="flex w-full items-center gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-left text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-white/10 dark:text-slate-100 dark:hover:bg-white/5"
            >
              <Upload className="h-4 w-4 text-teal-600 dark:text-teal-400" />
              Daftar sebagai Kontributor
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSkillsBrowser();
              }}
              className="flex w-full items-center gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-left text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-white/10 dark:text-slate-100 dark:hover:bg-white/5"
            >
              <Sparkles className="h-4 w-4 text-amber-500" />
              Berdasarkan keahlian
            </button>
          </section>

          {/* Tema Gelap / Terang */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Tampilan & Tema
            </h3>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 dark:bg-white/5">
              <button
                type="button"
                onClick={() => theme === 'light' && onToggleTheme()}
                className={`inline-flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors ${
                  theme === 'dark'
                    ? 'bg-[#0f172a] text-white shadow-sm dark:bg-teal-500 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                Tema Gelap
              </button>
              <button
                type="button"
                onClick={() => theme === 'dark' && onToggleTheme()}
                className={`inline-flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors ${
                  theme === 'light'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                Tema Terang
              </button>
            </div>
          </section>

          {/* Pengaturan */}
          <section className="space-y-3 border-t border-slate-200 pt-5 dark:border-white/10">
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Pengaturan Katalog
            </h3>

            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-slate-700 dark:text-slate-200">Mode Preview Default</span>
              <div className="flex rounded-lg bg-slate-100 p-0.5 dark:bg-white/5">
                <button
                  type="button"
                  onClick={() => onChangeViewMode('grid')}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-white/15 dark:text-white'
                      : 'text-slate-500'
                  }`}
                  aria-label="Mode kotak"
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onChangeViewMode('list')}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                    viewMode === 'list'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-white/15 dark:text-white'
                      : 'text-slate-500'
                  }`}
                  aria-label="Mode list"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-slate-700 dark:text-slate-200">Animasi Preview SVG</span>
              <button
                type="button"
                onClick={onToggleAnimations}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  animationsEnabled ? 'bg-teal-600 dark:bg-teal-500' : 'bg-slate-300 dark:bg-white/15'
                }`}
                role="switch"
                aria-checked={animationsEnabled}
                aria-label="Aktifkan animasi SVG"
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    animationsEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onResetFilters();
                onClose();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Semua Filter & Pencarian
            </button>
          </section>

          {/* Rekomendasikan yang bagus */}
          <section className="space-y-3 border-t border-slate-200 pt-5 dark:border-white/10">
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-amber-500" />
              <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Rekomendasi Pilihan Terbaik
              </h3>
            </div>
            <div className="space-y-2">
              {recommendedAssets.slice(0, 4).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectRecommended(item);
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-left transition-colors hover:border-teal-500/50 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-teal-400/40"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {item.title}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      <span>{item.formatLabel}</span>
                      <span>·</span>
                      <span className={item.isFree ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}>
                        {formatRupiah(item.price)}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                </button>
              ))}
            </div>
          </section>

          {/* Aplikasi Android / APK */}
          <section className="space-y-2.5 border-t border-slate-200 pt-5 dark:border-white/10">
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Aplikasi Android (APK)
            </h3>
            <div className="space-y-2">
              {isInstallable && !isInstalled && (
                <button
                  type="button"
                  onClick={() => {
                    void onInstallPwa();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-teal-500 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                >
                  <Download className="h-4 w-4" />
                  Install Aplikasi Diginurz
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenApkModal();
                }}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left text-xs font-semibold text-slate-800 transition-colors hover:border-teal-500/50 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-100 dark:hover:border-teal-400/40"
              >
                <span className="inline-flex items-center gap-2">
                  <Smartphone className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                  Format APK &amp; Panduan Build Android
                </span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </button>
            </div>
          </section>

          {/* Kontak Developer */}
          <section className="space-y-3 border-t border-slate-200 pt-5 dark:border-white/10">
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Kontak Developer
            </h3>
            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm dark:border-white/10 dark:bg-white/[0.03]">
              <div className="flex items-center gap-2.5 text-slate-900 dark:text-white">
                <UserIcon className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Developer</div>
                  <div className="font-semibold">{DEVELOPER_CONTACT.name}</div>
                </div>
              </div>
              <a
                href={`mailto:${DEVELOPER_CONTACT.email}`}
                className="flex items-center gap-2.5 text-slate-700 hover:text-teal-600 dark:text-slate-200 dark:hover:text-teal-400"
              >
                <Mail className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                <div className="min-w-0">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Email</div>
                  <div className="truncate font-mono text-xs">{DEVELOPER_CONTACT.email}</div>
                </div>
              </a>
              <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200">
                <Globe className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Alamat Web</div>
                  <div className="font-mono text-xs">{DEVELOPER_CONTACT.website}</div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}
