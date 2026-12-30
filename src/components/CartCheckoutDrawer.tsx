import { useState } from 'react';
import {
  X,
  Trash2,
  ShieldCheck,
  Copy,
  Check,
  ArrowLeft,
  ArrowRight,
  ShoppingCart,
} from 'lucide-react';
import { PAYMENT_METHODS } from '../data/catalog';
import { formatRupiah, formatUsdFromIdr } from '../lib/format';
import type { CartItem, PaymentMethod } from '../types';
import { CategorySvgPreview } from './CategorySvgPreview';

interface CartCheckoutDrawerProps {
  open: boolean;
  items: CartItem[];
  isSignedIn: boolean;
  submitting: boolean;
  onClose: () => void;
  onRemoveItem: (assetId: string) => void;
  onRequestLogin: () => void;
  onConfirmOrder: (payload: {
    paymentMethod: PaymentMethod;
    paymentReference: string;
    totalAmount: number;
    currency: 'IDR' | 'USD';
  }) => Promise<void>;
}

/** Deterministic decorative QR matrix SVG for QRIS payment display */
function QrisSvg() {
  const cells: Array<{ x: number; y: number }> = [];
  const seed = 'DIGINURZ-QRIS-ID1024-998271';
  const size = 15;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTL = r < 4 && c < 4;
      const inTR = r < 4 && c >= size - 4;
      const inBL = r >= size - 4 && c < 4;
      if (inTL || inTR || inBL) continue;
      const idx = (r * size + c) % seed.length;
      const val = (seed.charCodeAt(idx) + r * 7 + c * 11) % 3;
      if (val !== 0) cells.push({ x: c, y: r });
    }
  }
  return (
    <svg
      viewBox="0 0 15 15"
      className="h-36 w-36 rounded-lg bg-white p-2 shadow-sm"
      role="img"
      aria-label="Kode QRIS Diginurz"
    >
      {/* Finder patterns */}
      <rect x="0" y="0" width="4" height="4" rx="0.4" fill="#0f172a" />
      <rect x="0.7" y="0.7" width="2.6" height="2.6" rx="0.2" fill="#ffffff" />
      <rect x="1.25" y="1.25" width="1.5" height="1.5" fill="#0f172a" />

      <rect x="11" y="0" width="4" height="4" rx="0.4" fill="#0f172a" />
      <rect x="11.7" y="0.7" width="2.6" height="2.6" rx="0.2" fill="#ffffff" />
      <rect x="12.25" y="1.25" width="1.5" height="1.5" fill="#0f172a" />

      <rect x="0" y="11" width="4" height="4" rx="0.4" fill="#0f172a" />
      <rect x="0.7" y="11.7" width="2.6" height="2.6" rx="0.2" fill="#ffffff" />
      <rect x="1.25" y="12.25" width="1.5" height="1.5" fill="#0f172a" />

      {cells.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x + 0.08}
          y={cell.y + 0.08}
          width="0.84"
          height="0.84"
          rx="0.12"
          fill="#0f172a"
        />
      ))}
    </svg>
  );
}

export function CartCheckoutDrawer({
  open,
  items,
  isSignedIn,
  submitting,
  onClose,
  onRemoveItem,
  onRequestLogin,
  onConfirmOrder,
}: CartCheckoutDrawerProps) {
  const [step, setStep] = useState<'cart' | 'payment'>('cart');
  const [selectedMethod, setSelectedMethod] = useState<Exclude<PaymentMethod, 'GRATIS'>>('QRIS');
  const [referenceNote, setReferenceNote] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!open) return null;

  const totalIdr = items.reduce((sum, item) => sum + (item.asset.isFree ? 0 : item.asset.price), 0);
  const methodInfo = PAYMENT_METHODS.find((m) => m.id === selectedMethod) || PAYMENT_METHODS[0];
  const isFreeOrder = totalIdr <= 0;

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard may be blocked in some contexts; fail silently
    }
  };

  const handleProceed = () => {
    if (!isSignedIn) {
      onRequestLogin();
      return;
    }
    setStep('payment');
  };

  const handleSubmitOrder = async () => {
    await onConfirmOrder({
      paymentMethod: isFreeOrder ? 'GRATIS' : selectedMethod,
      paymentReference: referenceNote.trim().slice(0, 120),
      totalAmount: totalIdr,
      currency: !isFreeOrder && selectedMethod === 'PayPal' ? 'USD' : 'IDR',
    });
    setStep('cart');
    setReferenceNote('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang dan Pembayaran"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#0b1016]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            {step === 'payment' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10"
                aria-label="Kembali ke keranjang"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {step === 'cart' ? `Keranjang (${items.length})` : 'Pilih Pembayaran'}
              </h2>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {step === 'cart'
                  ? 'Aset digital siap diunduh setelah transaksi'
                  : 'DANA · GoPay · QRIS · PayPal · SeaBank'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10"
            aria-label="Tutup keranjang"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-white/5">
                <ShoppingCart className="h-6 w-6" />
              </div>
              <p className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
                Keranjang masih kosong
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
                Pilih aset digital dari katalog Diginurz untuk mulai membeli atau mengunduh.
              </p>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-3">
              {items.map(({ asset }) => (
                <div
                  key={asset.id}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg">
                    <CategorySvgPreview category={asset.category} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {asset.title}
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {asset.formatLabel} · {asset.creatorName}
                    </div>
                    <div
                      className={`mt-1 font-mono text-xs font-bold tabular-nums ${
                        asset.isFree
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {formatRupiah(asset.price)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(asset.id)}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                    aria-label="Hapus dari keranjang"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-5">
              {isFreeOrder ? (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-50 p-4 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">
                  Seluruh aset di keranjang Anda <strong>GRATIS</strong>. Klik tombol di bawah untuk langsung mencatat pesanan dan mengakses tautan unduhan.
                </div>
              ) : (
                <>
                  {/* Method Grid */}
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {PAYMENT_METHODS.map((method) => {
                      const active = selectedMethod === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() => setSelectedMethod(method.id)}
                          className={`rounded-xl border px-3 py-2.5 text-left transition-all ${
                            active
                              ? 'border-teal-500 bg-teal-500/10 ring-1 ring-teal-500/40'
                              : 'border-slate-200 hover:border-slate-300 dark:border-white/10 dark:hover:border-white/25'
                          }`}
                        >
                          <div className="font-display text-sm font-bold text-slate-900 dark:text-white">
                            {method.name}
                          </div>
                          <div className="mt-0.5 truncate text-[10px] text-slate-500 dark:text-slate-400">
                            {method.feeNote}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Payment Instructions */}
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-display text-base font-bold text-slate-900 dark:text-white">
                          {methodInfo.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {methodInfo.subtitle}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-sm font-bold tabular-nums text-teal-700 dark:text-teal-400">
                          {selectedMethod === 'PayPal'
                            ? formatUsdFromIdr(totalIdr)
                            : formatRupiah(totalIdr)}
                        </div>
                        {selectedMethod === 'PayPal' && (
                          <div className="font-mono text-[10px] text-slate-500 tabular-nums">
                            {formatRupiah(totalIdr)}
                          </div>
                        )}
                      </div>
                    </div>

                    {selectedMethod === 'QRIS' && (
                      <div className="my-4 flex flex-col items-center gap-2">
                        <QrisSvg />
                        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          NMID: {methodInfo.accountNumber}
                        </span>
                      </div>
                    )}

                    <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 dark:border-white/10 dark:bg-[#0c1218]">
                      <div className="min-w-0">
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          {methodInfo.accountLabel} · {methodInfo.accountHolder}
                        </div>
                        <div className="truncate font-mono text-sm font-semibold text-slate-900 dark:text-white">
                          {methodInfo.accountNumber}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(methodInfo.accountNumber, methodInfo.id)}
                        className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-slate-100 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 dark:bg-white/10 dark:text-slate-200"
                      >
                        {copiedKey === methodInfo.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                            Disalin
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Salin
                          </>
                        )}
                      </button>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {methodInfo.instructions}
                    </p>
                  </div>

                  {/* Optional Reference */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Nomor Referensi / Catatan Pembayaran (opsional)
                    </label>
                    <input
                      type="text"
                      value={referenceNote}
                      onChange={(e) => setReferenceNote(e.target.value)}
                      placeholder="Contoh: Transfer dari a.n. Budi"
                      maxLength={120}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-white/15 dark:bg-white/5 dark:text-white"
                    />
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer Totals & CTA */}
        {items.length > 0 && (
          <div className="space-y-3 border-t border-slate-200 bg-slate-50/70 p-5 dark:border-white/10 dark:bg-[#080d12]">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600 dark:text-slate-400">Total Pembayaran</span>
              <div className="text-right">
                <div className="font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                  {formatRupiah(totalIdr)}
                </div>
                {totalIdr > 0 && (
                  <div className="font-mono text-[11px] text-slate-500 tabular-nums">
                    ≈ {formatUsdFromIdr(totalIdr)} USD
                  </div>
                )}
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={handleProceed}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-500 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
              >
                {isSignedIn ? 'Lanjut ke Pembayaran' : 'Login Pembeli untuk Checkout'}
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmitOrder}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 disabled:opacity-50"
              >
                {submitting
                  ? 'Memproses Pesanan...'
                  : isFreeOrder
                  ? 'Konfirmasi & Unduh Gratis'
                  : `Konfirmasi Bayar (${selectedMethod})`}
              </button>
            )}

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              Transaksi tersimpan aman di Firebase Firestore
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
