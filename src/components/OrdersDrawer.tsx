import { X, ReceiptText, Download, ExternalLink, CheckCircle2, Clock } from 'lucide-react';
import { formatDateTimeId, formatRupiah, isSafeHttpUrl } from '../lib/format';
import type { OrderRecord } from '../types';

interface OrdersDrawerProps {
  open: boolean;
  isSignedIn: boolean;
  orders: OrderRecord[];
  loading: boolean;
  onClose: () => void;
  onRequestLogin: () => void;
  onMarkPaid: (order: OrderRecord) => Promise<void>;
}

export function OrdersDrawer({
  open,
  isSignedIn,
  orders,
  loading,
  onClose,
  onRequestLogin,
  onMarkPaid,
}: OrdersDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Pesanan saya"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#0b1016]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-white/10">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Pesanan & Unduhan
            </h2>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Riwayat transaksi & akses file digital Anda
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10"
            aria-label="Tutup pesanan"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {!isSignedIn ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-white/5">
                <ReceiptText className="h-6 w-6" />
              </div>
              <p className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
                Login untuk melihat pesanan
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
                Masuk sebagai Pembeli / Kolektor agar semua riwayat transaksi dan tautan unduhan Anda tersimpan aman.
              </p>
              <button
                type="button"
                onClick={onRequestLogin}
                className="mt-5 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-500 dark:bg-teal-500 dark:text-slate-950"
              >
                Login dengan Google
              </button>
            </div>
          ) : loading ? (
            <div className="space-y-3">
              {[1, 2].map((n) => (
                <div key={n} className="h-28 animate-pulse rounded-xl bg-slate-100 dark:bg-white/5" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-white/5">
                <ReceiptText className="h-6 w-6" />
              </div>
              <p className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
                Belum ada pesanan
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
                Aset gratis maupun berbayar yang Anda checkout akan muncul di sini.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                        {order.orderCode}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {formatDateTimeId(order.createdAt)} · {order.paymentMethod}
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 font-mono text-[11px] font-semibold ${
                        order.paymentStatus === 'paid'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {order.paymentStatus === 'paid' ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Lunas
                        </>
                      ) : (
                        <>
                          <Clock className="h-3.5 w-3.5" />
                          Menunggu
                        </>
                      )}
                    </span>
                  </div>

                  {/* Line items */}
                  {order.items && order.items.length > 0 && (
                    <div className="mt-3 space-y-2 border-t border-slate-200/80 pt-3 dark:border-white/10">
                      {order.items.map((item, idx) => {
                        const safeUrl = isSafeHttpUrl(item.fileUrl) ? item.fileUrl : null;
                        return (
                          <div
                            key={`${order.id}-${item.assetId}-${idx}`}
                            className="flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="truncate font-medium text-slate-800 dark:text-slate-100">
                                {item.title}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                {item.formatLabel} · {formatRupiah(item.price)}
                              </div>
                            </div>
                            {order.paymentStatus === 'paid' && safeUrl && (
                              <a
                                href={safeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-teal-500 dark:bg-teal-500 dark:text-slate-950"
                              >
                                <Download className="h-3 w-3" />
                                Unduh
                                <ExternalLink className="h-2.5 w-2.5" />
                              </a>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="mt-3 flex items-center justify-between border-t border-slate-200/80 pt-3 text-xs dark:border-white/10">
                    <span className="text-slate-500 dark:text-slate-400">
                      Total ({order.itemCount} item)
                    </span>
                    <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                      {formatRupiah(order.totalAmount)}
                    </span>
                  </div>

                  {order.paymentStatus === 'pending' && (
                    <button
                      type="button"
                      onClick={() => onMarkPaid(order)}
                      className="mt-3 w-full rounded-lg bg-emerald-600 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                    >
                      Saya Sudah Bayar — Buka Akses Unduhan
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
