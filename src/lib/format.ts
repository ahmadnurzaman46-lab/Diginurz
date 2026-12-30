export function formatRupiah(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return 'GRATIS';
  return `Rp ${Math.round(amount).toLocaleString('id-ID')}`;
}

export function formatUsdFromIdr(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return '$0.00';
  return `$${(amount / 16000).toFixed(2)}`;
}

export function formatDownloads(count: number): string {
  if (!Number.isFinite(count) || count < 0) return '0';
  return Math.round(count).toLocaleString('id-ID');
}

export function sanitizeId(input: string): string {
  const cleaned = input.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
  return cleaned || `item_${Date.now()}`;
}

export function generateOrderCode(): string {
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  const stamp = Date.now().toString(36).slice(-4).toUpperCase();
  return `DNZ-${stamp}-${rand}`;
}

export function isSafeHttpUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function formatDateTimeId(value: unknown): string {
  if (!value) return 'Baru saja';
  try {
    if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
      return (value as { toDate: () => Date }).toDate().toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    const date = new Date(value as string | number);
    if (Number.isNaN(date.getTime())) return 'Baru saja';
    return date.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Baru saja';
  }
}
