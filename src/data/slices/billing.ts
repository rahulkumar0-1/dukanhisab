import type { AppState, Bill } from '../../domain/types';

export type BillingAction =
  | { type: 'createBill'; bill: Bill; entryId: string };

export function reduceBilling(s: AppState, a: BillingAction): AppState {
  const b = a.bill;
  const sold = new Map<string, number>();
  b.items.forEach((i) => sold.set(i.productId, (sold.get(i.productId) ?? 0) + i.qty));
  const khata =
    b.mode === 'udhar' && b.customerId
      ? [...s.khata, { id: a.entryId, customerId: b.customerId, date: b.date, type: 'credit' as const, amount: b.total, note: `Bill #${b.no}`, billId: b.id }]
      : s.khata;
  return {
    ...s,
    products: s.products.map((p) => (sold.has(p.id) ? { ...p, stock: p.stock - sold.get(p.id)! } : p)),
    bills: [...s.bills, b],
    khata,
    settings: { ...s.settings, nextBillNo: Math.max(s.settings.nextBillNo, b.no + 1) },
  };
}
