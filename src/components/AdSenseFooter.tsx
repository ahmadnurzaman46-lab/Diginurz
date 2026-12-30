import { useEffect } from 'react';
import { ShieldCheck, Mail, Globe } from 'lucide-react';
import { DEVELOPER_CONTACT } from '../data/catalog';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function AdSenseFooter() {
  const clientId = import.meta.env.VITE_ADSENSE_CLIENT_ID as string | undefined;
  const slotId = import.meta.env.VITE_ADSENSE_SLOT_ID as string | undefined;
  const hasLiveAdSense = Boolean(clientId && slotId);

  useEffect(() => {
    if (!hasLiveAdSense || !clientId) return;
    try {
      const existingScript = document.querySelector('script[data-diginurz-adsense="true"]');
      if (!existingScript) {
        const script = document.createElement('script');
        script.async = true;
        script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
        script.crossOrigin = 'anonymous';
        script.setAttribute('data-diginurz-adsense', 'true');
        document.head.appendChild(script);
      }
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense blocked or unavailable in sandbox
    }
  }, [hasLiveAdSense, clientId]);

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white/60 dark:border-white/10 dark:bg-[#06090c]">
      {/* Non-intrusive Google AdSense Bottom Slot */}
      <div className="mx-auto max-w-[1380px] px-4 pt-8 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-4 text-center dark:border-white/10 dark:bg-white/[0.02]">
          <div className="mb-2 text-[10px] font-medium tracking-widest text-slate-400 uppercase">
            Iklan · Google AdSense
          </div>
          {hasLiveAdSense ? (
            <ins
              className="adsbygoogle block min-h-[90px] w-full"
              data-ad-client={clientId}
              data-ad-slot={slotId}
              data-ad-format="auto"
              data-full-width-responsive="true"
            />
          ) : (
            <div className="flex min-h-[68px] flex-col items-center justify-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <span>Ruang Banner Google AdSense (posisi bawah, tidak mengganggu kenyamanan katalog)</span>
              <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                Hubungkan VITE_ADSENSE_CLIENT_ID &amp; VITE_ADSENSE_SLOT_ID untuk menayangkan iklan aktif
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Main Footer */}
      <div className="mx-auto flex max-w-[1380px] flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="space-y-1.5">
          <div className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Diginurz
          </div>
          <p className="max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Menghubungkan kreator dan kolektor aset digital secara aman dan terpercaya. Pembayaran mendukung DANA, GoPay, QRIS, PayPal, dan SeaBank.
          </p>
        </div>

        <div className="flex flex-col gap-2 text-xs text-slate-600 dark:text-slate-400 sm:flex-row sm:items-center sm:gap-6">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-teal-600 dark:text-teal-400" />
            Developer: <strong className="font-semibold text-slate-900 dark:text-slate-200">{DEVELOPER_CONTACT.name}</strong>
          </span>
          <a
            href={`mailto:${DEVELOPER_CONTACT.email}`}
            className="inline-flex items-center gap-1.5 hover:text-teal-600 dark:hover:text-teal-400"
          >
            <Mail className="h-3.5 w-3.5" />
            {DEVELOPER_CONTACT.email}
          </a>
          <span className="inline-flex items-center gap-1.5 font-mono">
            <Globe className="h-3.5 w-3.5" />
            {DEVELOPER_CONTACT.website}
          </span>
        </div>
      </div>
    </footer>
  );
}
