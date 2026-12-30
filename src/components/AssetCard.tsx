import { Download, Bookmark, Pencil, ShoppingBag, Check } from 'lucide-react';
import { CATEGORY_MAP } from '../data/catalog';
import { formatDownloads, formatRupiah } from '../lib/format';
import type { DigitalAsset, ViewMode } from '../types';
import { CategorySvgPreview } from './CategorySvgPreview';

interface AssetCardProps {
  asset: DigitalAsset;
  viewMode: ViewMode;
  isFavorite: boolean;
  isInCart: boolean;
  isOwnedByUser?: boolean;
  onOpenDetail: (asset: DigitalAsset) => void;
  onToggleFavorite: (asset: DigitalAsset) => void;
  onQuickAddCart: (asset: DigitalAsset) => void;
  onEdit?: (asset: DigitalAsset) => void;
}

export function AssetCard({
  asset,
  viewMode,
  isFavorite,
  isInCart,
  isOwnedByUser = false,
  onOpenDetail,
  onToggleFavorite,
  onQuickAddCart,
  onEdit,
}: AssetCardProps) {
  const cat = CATEGORY_MAP[asset.category];

  if (viewMode === 'list') {
    return (
      <article
        onClick={() => onOpenDetail(asset)}
        className="group flex cursor-pointer flex-col gap-4 rounded-xl border border-slate-200 bg-white p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-500/50 dark:border-white/10 dark:bg-[#0c1218] dark:hover:border-teal-400/40 sm:flex-row sm:items-center sm:p-4"
      >
        {/* Mini SVG Preview */}
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-lg sm:w-44">
          <CategorySvgPreview category={asset.category} />
          <span className="absolute left-2 top-2 rounded bg-black/75 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-100 backdrop-blur-sm">
            {asset.formatLabel}
          </span>
          <span
            className={`absolute bottom-2 right-2 rounded px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
              asset.isFree
                ? 'bg-[#22c55e] text-[#052312]'
                : 'bg-[#f5b82e] text-[#171207]'
            }`}
          >
            {formatRupiah(asset.price)}
          </span>
        </div>

        {/* Info column */}
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold tracking-wide text-teal-700 dark:text-teal-400">
              {cat.shortLabel}
            </span>
            <span className="text-slate-300 dark:text-white/20" aria-hidden="true">·</span>
            <span className="text-slate-500 dark:text-slate-400">{asset.version}</span>
            <span className="text-slate-300 dark:text-white/20" aria-hidden="true">·</span>
            <span className="text-slate-500 dark:text-slate-400">{asset.fileSizeLabel}</span>
            {asset.status === 'draft' && (
              <>
                <span className="text-slate-300 dark:text-white/20" aria-hidden="true">·</span>
                <span className="font-medium text-amber-600 dark:text-amber-400">Draft</span>
              </>
            )}
          </div>

          <h3 className="truncate font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            {asset.title}
          </h3>

          <p className="line-clamp-1 text-sm text-slate-600 dark:text-slate-400">
            {asset.description}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="truncate font-medium text-slate-700 dark:text-slate-300">
              {asset.creatorName}
            </span>
            <span className="inline-flex items-center gap-1 font-mono tabular-nums">
              <Download className="h-3.5 w-3.5" />
              {formatDownloads(asset.downloads)}
            </span>
            <span className="hidden text-slate-300 dark:text-white/20 sm:inline" aria-hidden="true">·</span>
            <span className="hidden text-slate-500 dark:text-slate-400 sm:inline">
              {asset.licenseType}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div
          className="flex shrink-0 items-center justify-end gap-2 sm:flex-col sm:items-end"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-2">
            {isOwnedByUser && onEdit && (
              <button
                type="button"
                onClick={() => onEdit(asset)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-teal-500 hover:text-teal-600 dark:border-white/15 dark:text-slate-300 dark:hover:border-teal-400 dark:hover:text-teal-300"
                title="Edit aset"
                aria-label="Edit aset"
              >
                <Pencil className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onToggleFavorite(asset)}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                isFavorite
                  ? 'border-teal-500/60 bg-teal-500/10 text-teal-600 dark:text-teal-400'
                  : 'border-slate-200 text-slate-500 hover:text-slate-900 dark:border-white/15 dark:text-slate-400 dark:hover:text-white'
              }`}
              title={isFavorite ? 'Hapus dari favorit' : 'Simpan favorit'}
              aria-label={isFavorite ? 'Hapus dari favorit' : 'Simpan favorit'}
            >
              <Bookmark className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => onQuickAddCart(asset)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                isInCart
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : asset.isFree
                  ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                  : 'bg-teal-600 text-white hover:bg-teal-500 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400'
              }`}
            >
              {isInCart ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Di Keranjang
                </>
              ) : asset.isFree ? (
                <>
                  <Download className="h-3.5 w-3.5" />
                  Ambil Gratis
                </>
              ) : (
                <>
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Beli
                </>
              )}
            </button>
          </div>
        </div>
      </article>
    );
  }

  // GRID (KOTAK) MODE — faithful to the Diginurz mobile screenshot
  return (
    <article
      onClick={() => onOpenDetail(asset)}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-500/50 hover:shadow-lg hover:shadow-slate-900/5 dark:border-white/10 dark:bg-[#0c1218] dark:hover:border-teal-400/40 dark:hover:shadow-black/40"
    >
      {/* Animated SVG Preview Box */}
      <div className="relative aspect-[16/11] w-full overflow-hidden">
        <CategorySvgPreview category={asset.category} />

        {/* Format label top-left (exact reference style) */}
        <span className="absolute left-2.5 top-2.5 max-w-[72%] truncate rounded-md bg-black/75 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-100 backdrop-blur-sm">
          {asset.formatLabel}
        </span>

        {/* Bookmark button top-right */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(asset);
          }}
          className={`absolute right-2.5 top-2.5 inline-flex h-7 w-7 items-center justify-center rounded-md backdrop-blur-sm transition-colors ${
            isFavorite
              ? 'bg-teal-500/90 text-slate-950'
              : 'bg-black/55 text-slate-200 opacity-90 hover:bg-black/80 hover:text-white'
          }`}
          title={isFavorite ? 'Hapus dari favorit' : 'Simpan favorit'}
          aria-label={isFavorite ? 'Hapus dari favorit' : 'Simpan favorit'}
        >
          <Bookmark className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} />
        </button>

        {/* Price / GRATIS badge bottom-right (exact reference style) */}
        <span
          className={`absolute bottom-2.5 right-2.5 rounded-md px-2.5 py-1 font-mono text-[11px] font-bold tracking-tight tabular-nums shadow-sm ${
            asset.isFree
              ? 'bg-[#22c55e] text-[#052312]'
              : 'bg-[#f5b82e] text-[#171207]'
          }`}
        >
          {formatRupiah(asset.price)}
        </span>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between gap-2.5 p-3.5">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold tracking-wider text-teal-700 dark:text-teal-400">
              {cat.shortLabel}
            </span>
            {asset.status === 'draft' && (
              <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400">
                Draft
              </span>
            )}
          </div>
          <h3 className="line-clamp-2 font-display text-[15px] font-semibold leading-snug text-slate-900 transition-colors group-hover:text-teal-700 dark:text-slate-50 dark:group-hover:text-teal-300">
            {asset.title}
          </h3>
        </div>

        {/* Footer metadata: creator left, download count right */}
        <div className="flex items-center justify-between gap-2 pt-1 text-xs text-slate-500 dark:text-slate-400">
          <span className="truncate">{asset.creatorName}</span>
          <div className="flex shrink-0 items-center gap-2">
            {isOwnedByUser && onEdit && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(asset);
                }}
                className="text-teal-600 hover:text-teal-500 dark:text-teal-400 dark:hover:text-teal-300"
                title="Edit aset"
                aria-label="Edit aset"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            )}
            <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums">
              <Download className="h-3 w-3" />
              {formatDownloads(asset.downloads)}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
