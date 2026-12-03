import type { AppState, Purchase, Supplier } from '../../domain/types';
import { upsert } from './upsert';

export type SuppliersAction =
  | { type: 'saveSupplier'; supplier: Supplier }
  | { type: 'addPurchase'; purchase: Purchase; entryId: string }
  | { type: 'paySupplier'; supplierId: string; amount: number; date: string; entryId: string };

export function reduceSuppliers(s: AppState, a: SuppliersAction): AppState {
  switch (a.type) {
    case 'saveSupplier':
      return { ...s, suppliers: upsert(s.suppliers, a.supplier) };
    case 'addPurchase': {
      const pu = a.purchase;
      const got = new Map(pu.items.map((i) => [i.productId, i]));
      return {
        ...s,
        products: s.products.map((p) => {
          const i = got.get(p.id);
          return i ? { ...p, stock: p.stock + i.qty, cost: i.cost, supplierId: pu.supplierId } : p;
        }),
        purchases: [...s.purchases, pu],
        supplierPayments: pu.paid > 0 ? [...s.supplierPayments, { id: a.entryId, supplierId: pu.supplierId, date: pu.date, amount: pu.paid }] : s.supplierPayments,
      };
    }
    case 'paySupplier': {
      // Settle the oldest bills from this supplier first.
      let left = a.amount;
      const purchases = [...s.purchases]
        .sort((x, y) => x.date.localeCompare(y.date))
        .map((p) => {
          if (p.supplierId !== a.supplierId || left <= 0) return p;
          const owe = p.total - p.paid;
          if (owe <= 0) return p;
          const pay = Math.min(owe, left);
          left -= pay;
          return { ...p, paid: p.paid + pay };
        });
      return { ...s, purchases, supplierPayments: [...s.supplierPayments, { id: a.entryId, supplierId: a.supplierId, date: a.date, amount: a.amount }] };
    }
  }
}
