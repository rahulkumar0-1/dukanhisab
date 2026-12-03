import type { AppState, Bill, Customer, Expense, KhataEntry, Product, Purchase, Settings, Supplier } from '../domain/types';

export type StoreAction =
  | { type: 'replace'; state: AppState }
  | { type: 'saveProduct'; product: Product }
  | { type: 'deleteProduct'; id: string }
  | { type: 'writeOff'; productId: string; qty: number; date: string; entryId: string }
  | { type: 'createBill'; bill: Bill; entryId: string }
  | { type: 'saveCustomer'; customer: Customer }
  | { type: 'addKhata'; entry: KhataEntry }
  | { type: 'markReminded'; customerId: string; date: string }
  | { type: 'saveSupplier'; supplier: Supplier }
  | { type: 'addPurchase'; purchase: Purchase; entryId: string }
  | { type: 'paySupplier'; supplierId: string; amount: number; date: string; entryId: string }
  | { type: 'addExpense'; expense: Expense }
  | { type: 'deleteExpense'; id: string }
  | { type: 'updateSettings'; patch: Partial<Settings> };

const upsert = <T extends { id: string }>(list: T[], item: T) =>
  list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item];

export function reduceState(s: AppState, a: StoreAction): AppState {
  switch (a.type) {
    case 'replace':
      return a.state;
    case 'saveProduct':
      return { ...s, products: upsert(s.products, a.product) };
    case 'deleteProduct':
      return { ...s, products: s.products.filter((p) => p.id !== a.id) };
    case 'writeOff': {
      const p = s.products.find((x) => x.id === a.productId);
      if (!p || a.qty <= 0) return s;
      return {
        ...s,
        products: s.products.map((x) => (x.id === p.id ? { ...x, stock: x.stock - a.qty } : x)),
        expenses: [...s.expenses, { id: a.entryId, date: a.date, category: 'Stock loss', amount: a.qty * p.cost, note: `${p.name} ×${a.qty} expired or damaged` }],
      };
    }
    case 'createBill': {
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
    case 'saveCustomer':
      return { ...s, customers: upsert(s.customers, a.customer) };
    case 'addKhata':
      return { ...s, khata: [...s.khata, a.entry] };
    case 'markReminded':
      return { ...s, customers: s.customers.map((c) => (c.id === a.customerId ? { ...c, lastReminded: a.date } : c)) };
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
    case 'addExpense':
      return { ...s, expenses: [...s.expenses, a.expense] };
    case 'deleteExpense':
      return { ...s, expenses: s.expenses.filter((e) => e.id !== a.id) };
    case 'updateSettings':
      return { ...s, settings: { ...s.settings, ...a.patch } };
  }
}
