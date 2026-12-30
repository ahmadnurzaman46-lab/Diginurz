import { useState } from 'react';
import {
  X,
  Smartphone,
  Download,
  CheckCircle2,
  Copy,
  Check,
  Package,
  Terminal,
  ExternalLink,
} from 'lucide-react';

interface AndroidApkModalProps {
  open: boolean;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onClose: () => void;
  onInstallPwa: () => Promise<boolean>;
}

const CAPACITOR_COMMANDS = `npm install
npm run build
npm install --no-save @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug`;

export function AndroidApkModal({
  open,
  isInstallable,
  isInstalled,
  isIOS,
  onClose,
  onInstallPwa,
}: AndroidApkModalProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [installing, setInstalling] = useState(false);

  if (!open) return null;

  const currentUrl = typeof window !== 'undefined' ? window.location.origin : 'https://www.diginurz.ai.studio';

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard may be unavailable
    }
  };

  const handleInstallClick = async () => {
    setInstalling(true);
    try {
      await onInstallPwa();
    } finally {
      setInstalling(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Format Aplikasi Android APK Diginurz"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#0c1218]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <img
              src="/pwa-192x192.png"
              alt="Ikon Aplikasi Android Diginurz"
              className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 object-cover dark:border-white/10"
            />
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Format Aplikasi Android (APK & WebAPK)
              </h2>
              <p className="mt-0.5 font-mono text-xs text-teal-700 dark:text-teal-400">
                Package ID: studio.ai.diginurz.app
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/10"
            aria-label="Tutup dialog APK"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Readiness checklist */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-white/10 dark:bg-white/[0.03] sm:grid-cols-4">
          {[
            'Manifest Standalone',
            'Ikon 192 & 512 PNG',
            'Service Worker Offline',
            'Capacitor & CI APK',
          ].map((label) => (
            <div key={label} className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
              <span className="truncate">{label}</span>
            </div>
          ))}
        </div>

        <div className="mt-5 space-y-4">
          {/* Option 1: Direct Install on Android / Mobile */}
          <div className="rounded-xl border border-slate-200 p-4 dark:border-white/10">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 font-display text-sm font-bold text-slate-900 dark:text-white">
                  <Smartphone className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                  1. Install Langsung ke HP Android (WebAPK — 1 Klik)
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Android Chrome membungkus Diginurz menjadi aplikasi penuh (WebAPK) di layar utama tanpa bar browser dan mendukung mode offline.
                </p>
              </div>
            </div>

            <div className="mt-3">
              {isInstalled ? (
                <div className="inline-flex items-center gap-2 rounded-lg bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  Diginurz sudah terpasang di perangkat ini
                </div>
              ) : isInstallable ? (
                <button
                  type="button"
                  disabled={installing}
                  onClick={handleInstallClick}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-teal-500 disabled:opacity-50 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                >
                  <Download className="h-4 w-4" />
                  {installing ? 'Memasang Aplikasi...' : 'Install Aplikasi Diginurz Sekarang'}
                </button>
              ) : isIOS ? (
                <div className="rounded-lg bg-slate-100 px-3 py-2.5 text-xs text-slate-700 dark:bg-white/5 dark:text-slate-300">
                  Di Safari iPhone/iPad: tekan tombol <strong>Share (Bagikan)</strong> → pilih{' '}
                  <strong>Add to Home Screen (Tambah ke Layar Utama)</strong>.
                </div>
              ) : (
                <div className="rounded-lg bg-slate-100 px-3 py-2.5 text-xs text-slate-700 dark:bg-white/5 dark:text-slate-300">
                  Buka URL aplikasi publik di <strong>Chrome Android</strong>, lalu ketuk menu titik tiga (⋮) →{' '}
                  <strong>Install app / Tambahkan ke layar utama</strong>.
                </div>
              )}
            </div>
          </div>

          {/* Option 2: Compile real .apk file via GitHub Actions or PWABuilder */}
          <div className="rounded-xl border border-slate-200 p-4 dark:border-white/10">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-slate-900 dark:text-white">
              <Package className="h-4 w-4 text-amber-500" />
              2. Export File .APK Asli (Otomatis via GitHub Actions / PWABuilder)
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Proyek ini sudah menyertakan <code className="font-mono">capacitor.config.ts</code> dan workflow otomatis{' '}
              <code className="font-mono">.github/workflows/build-android-apk.yml</code> untuk membangun file{' '}
              <strong>app-debug.apk</strong> tanpa perlu install Android Studio.
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => copyText(currentUrl, 'url')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
              >
                {copiedKey === 'url' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    URL Disalin
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Salin URL untuk PWABuilder
                  </>
                )}
              </button>

              <a
                href="https://www.pwabuilder.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-teal-500/40 bg-teal-500/10 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-500/20 dark:text-teal-300"
              >
                Buka PWABuilder
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {/* Option 3: Local Capacitor CLI */}
          <div className="rounded-xl border border-slate-200 p-4 dark:border-white/10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-slate-900 dark:text-white">
                <Terminal className="h-4 w-4 text-sky-500" />
                3. Build .APK Lokal via Capacitor CLI
              </div>
              <button
                type="button"
                onClick={() => copyText(CAPACITOR_COMMANDS, 'cmd')}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-200 dark:bg-white/10 dark:text-slate-200"
              >
                {copiedKey === 'cmd' ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-500" />
                    Disalin
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Salin Perintah
                  </>
                )}
              </button>
            </div>
            <pre className="mt-2.5 overflow-x-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] leading-relaxed text-teal-300">
              {CAPACITOR_COMMANDS}
            </pre>
            <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              Hasil file APK akan tersimpan di <code className="font-mono">android/app/build/outputs/apk/debug/app-debug.apk</code>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
