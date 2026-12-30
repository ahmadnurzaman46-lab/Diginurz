import { useState } from 'react';
import {
  X,
  Download,
  ShoppingBag,
  Bookmark,
  Play,
  Pause,
  ExternalLink,
  Pencil,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { CATEGORY_MAP } from '../data/catalog';
import { formatDownloads, formatRupiah, formatUsdFromIdr, isSafeHttpUrl } from '../lib/format';
import type { DigitalAsset } from '../types';
import { CategorySvgPreview } from './CategorySvgPreview';

interface AssetDetailModalProps {
  asset: DigitalAsset | null;
  isFavorite: boolean;
  isInCart: boolean;
  isOwnedByUser: boolean;
  isPurchased: boolean;
  onClose: () => void;
  onToggleFavorite: (asset: DigitalAsset) => void;
  onAddToCart: (asset: DigitalAsset) => void;
  onFreeDownload: (asset: DigitalAsset) => void;
  onEdit: (asset: DigitalAsset) => void;
}

export function AssetDetailModal({
  asset,
  isFavorite,
  isInCart,
  isOwnedByUser,
  isPurchased,
  onClose,
  onToggleFavorite,
  onAddToCart,
  onFreeDownload,
  onEdit,
}: AssetDetailModalProps) {
  const [animPaused, setAnimPaused] = useState(false);

  if (!asset) return null;
  const cat = CATEGORY_MAP[asset.category];
  const safeUrl = isSafeHttpUrl(asset.fileUrl) ? asset.fileUrl : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={asset.title}
      onClick={onClose}
    >
      <div
        className="grid max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#0c1218] lg:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Large Animated SVG Preview */}
        <div className="relative flex flex-col justify-between bg-[#060b0f] lg:col-span-7">
          <div className="relative aspect-[16/11] w-full overflow-hidden lg:aspect-auto lg:h-full lg:min-h-[380px]">
            <CategorySvgPreview category={asset.category} paused={animPaused} />

            <span className="absolute left-4 top-4 rounded-md bg-black/75 px-2.5 py-1 font-mono text-xs font-medium text-slate-100 backdrop-blur-sm">
              {asset.formatLabel}
            </span>

            <button
              type="button"
              onClick={() => setAnimPaused((prev) => !prev)}
              className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-lg bg-black/70 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-black/90"
            >
              {animPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              {animPaused ? 'Putar Animasi' : 'Jeda Animasi'}
            </button>

            <span
              className={`absolute bottom-4 right-4 rounded-lg px-3 py-1.5 font-mono text-sm font-bold tabular-nums shadow-md ${
                asset.isFree
                  ? 'bg-[#22c55e] text-[#052312]'
                  : 'bg-[#f5b82e] text-[#171207]'
              }`}
            >
              {formatRupiah(asset.price)}
            </span>
          </div>
        </div>

        {/* Right: Contiguous Purchase & Detail Module */}
        <div className="flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="font-mono text-xs font-semibold tracking-wider text-teal-700 dark:text-teal-400">
                {cat.label}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/10"
                aria-label="Tutup preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h2 className="mt-2 font-display text-xl font-bold leading-snug text-slate-900 dark:text-white">
              {asset.title}
            </h2>

            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Oleh <strong className="font-semibold text-slate-800 dark:text-slate-200">{asset.creatorName}</strong></span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                <Download className="h-3.5 w-3.5" />
                {formatDownloads(asset.downloads)} unduhan
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {asset.description}
            </p>

            {asset.previewNote && (
              <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                {asset.previewNote}
              </div>
            )}

            {/* Metadata Specs Grid */}
            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-slate-100 py-4 text-xs dark:border-white/10">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Format</dt>
                <dd className="mt-0.5 font-mono font-medium text-slate-900 dark:text-slate-100">
                  {asset.formatLabel}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Ukuran File</dt>
                <dd className="mt-0.5 font-mono font-medium text-slate-900 dark:text-slate-100">
                  {asset.fileSizeLabel || '-'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Versi</dt>
                <dd className="mt-0.5 font-mono font-medium text-slate-900 dark:text-slate-100">
                  {asset.version || 'v1.0'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Lisensi</dt>
                <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                  {asset.licenseType}
                </dd>
              </div>
            </dl>

            {/* Skills tags as clean unboxed text */}
            {asset.skillTags.length > 0 && (
              <div className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                Keahlian:{' '}
                <span className="text-slate-700 dark:text-slate-300">
                  {asset.skillTags.join(' · ')}
                </span>
              </div>
            )}
          </div>

          {/* Primary Actions */}
          <div className="mt-6 space-y-3">
            {!asset.isFree && (
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400">Harga</span>
                <div className="text-right">
                  <div className="font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                    {formatRupiah(asset.price)}
                  </div>
                  <div className="font-mono text-[11px] text-slate-500 tabular-nums">
                    ≈ {formatUsdFromIdr(asset.price)} via PayPal
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              {asset.isFree || isPurchased || isOwnedByUser ? (
                <button
                  type="button"
                  onClick={() => onFreeDownload(asset)}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-500"
                >
                  <Download className="h-4 w-4" />
                  {isPurchased ? 'Unduh Aset Anda' : 'Download Gratis'}
                  {safeUrl && <ExternalLink className="h-3.5 w-3.5 opacity-80" />}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onAddToCart(asset)}
                  className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors ${
                    isInCart
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-teal-600 text-white hover:bg-teal-500 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400'
                  }`}
                >
                  {isInCart ? (
                    <>
                      <Check className="h-4 w-4" />
                      Sudah di Keranjang
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      Tambah ke Keranjang
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => onToggleFavorite(asset)}
                className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                  isFavorite
                    ? 'border-teal-500 bg-teal-500/10 text-teal-600 dark:text-teal-400'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/10'
                }`}
                aria-label="Simpan favorit"
                title={isFavorite ? 'Tersimpan di favorit' : 'Simpan favorit'}
              >
                <Bookmark className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
              </button>

              {isOwnedByUser && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEdit(asset);
                  }}
                  className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
              Dukung DANA · GoPay · QRIS · PayPal · SeaBank
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
