export const DAY = 86_400_000;

/** Indian digit grouping without relying on Intl (works on every Hermes build). */
export function inr(n: number): string {
  const neg = n < 0;
  const s = Math.round(Math.abs(n)).toString();
  let last3 = s.slice(-3);
  let rest = s.slice(0, -3);
  if (rest) last3 = ',' + last3;
  rest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return (neg ? '−' : '') + '₹' + rest + last3;
}

export function inrShort(n: number): string {
  const a = Math.abs(n);
  if (a >= 1e7) return (n < 0 ? '−' : '') + '₹' + (a / 1e7).toFixed(2) + ' cr';
  if (a >= 1e5) return (n < 0 ? '−' : '') + '₹' + (a / 1e5).toFixed(2) + ' lakh';
  return inr(n);
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export const startOfDay = (d: Date | number | string = new Date()) => {
  const x = new Date(d);
  return new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
};

/** Whole days from the given date to today (0 = today). */
export const daysAgo = (iso: string) => Math.round((startOfDay() - startOfDay(iso)) / DAY);

/** Whole days from today to the given date (0 = today, negative = past). */
export const daysUntil = (iso: string) => Math.round((startOfDay(iso) - startOfDay()) / DAY);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const fmtDate = (d: string | number | Date) => {
  const x = new Date(d);
  return `${x.getDate()} ${MONTHS[x.getMonth()]}`;
};

export const fmtTime = (d: string | number | Date) => {
  const x = new Date(d);
  const h = x.getHours();
  return `${((h + 11) % 12) + 1}:${String(x.getMinutes()).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};

export const toYMD = (d: Date | number) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};

export const isYMD = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s).getTime());

/** Parses a number typed by the owner; returns 0 for blanks or junk. */
export const num = (s: string) => {
  const v = parseFloat(s.replace(/[^\d.]/g, ''));
  return isFinite(v) ? v : 0;
};

/** WhatsApp wants the country code: assume India for 10-digit numbers. */
export const waPhone = (p: string) => {
  const d = p.replace(/\D/g, '');
  return d.length === 10 ? '91' + d : d;
};
