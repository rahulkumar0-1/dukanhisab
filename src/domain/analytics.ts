import { AppState, Bill, Customer, Product, Supplier } from './types';
import { DAY, daysAgo, daysUntil, startOfDay } from '../shared/format';

const VELOCITY_WINDOW = 14;
const DEFAULT_LEAD = 2;

export const billsBetween = (s: AppState, from: number, to: number) =>
  s.bills.filter((b) => {
    const t = new Date(b.date).getTime();
    return t >= from && t < to;
  });

export function summarise(bills: Bill[]) {
  let sales = 0, cogs = 0, gst = 0;
  const byMode = { cash: 0, upi: 0, card: 0, udhar: 0 };
  for (const b of bills) {
    sales += b.total;
    byMode[b.mode] += b.total;
    for (const i of b.items) {
      cogs += i.qty * i.cost;
      gst += (i.qty * i.price * i.gstRate) / (100 + i.gstRate);
    }
  }
  return { sales, cogs, gst, count: bills.length, byMode };
}

/** Units sold per day for each product, over the last two weeks of bills. */
export function velocities(s: AppState) {
  const from = startOfDay() - (VELOCITY_WINDOW - 1) * DAY;
  const recent = s.bills.filter((b) => new Date(b.date).getTime() >= from);
  const first = recent.reduce((m, b) => Math.min(m, startOfDay(b.date)), Infinity);
  const days = isFinite(first) ? Math.max(1, Math.round((startOfDay() - first) / DAY) + 1) : 1;
  const m = new Map<string, number>();
  for (const b of recent) for (const i of b.items) m.set(i.productId, (m.get(i.productId) ?? 0) + i.qty);
  m.forEach((q, k) => m.set(k, q / days));
  return m;
}

export type StockStatus = 'low' | 'watch' | 'ok';

export interface StockInsight {
  product: Product;
  supplier?: Supplier;
  perDay: number;
  daysLeft: number;
  status: StockStatus;
  suggestQty: number;
  runOut?: number;
  expiresIn?: number;
}

export function stockInsights(s: AppState): StockInsight[] {
  const v = velocities(s);
  return s.products.map((p) => {
    const supplier = s.suppliers.find((x) => x.id === p.supplierId);
    const lead = supplier?.leadDays ?? DEFAULT_LEAD;
    const perDay = v.get(p.id) ?? 0;
    const stock = Math.max(0, p.stock);
    const daysLeft = perDay > 0 ? stock / perDay : Infinity;
    const low = stock <= 0 || stock <= p.reorderLevel || daysLeft <= lead + 1;
    const watch = !low && daysLeft <= lead + 5;
    const status: StockStatus = low ? 'low' : watch ? 'watch' : 'ok';
    // Order enough to cover the lead time plus a week, and at least back to twice the reorder level.
    const target = Math.max(Math.ceil(perDay * (lead + 7)), p.reorderLevel * 2);
    const suggestQty = status === 'ok' ? 0 : Math.max(0, Math.ceil(target - stock));
    const expiresIn = p.expiry ? daysUntil(p.expiry) : undefined;
    return {
      product: p,
      supplier,
      perDay,
      daysLeft,
      status,
      suggestQty,
      runOut: isFinite(daysLeft) ? startOfDay() + Math.floor(daysLeft) * DAY : undefined,
      expiresIn,
    };
  });
}

export const isExpiringSoon = (i: StockInsight) => i.expiresIn !== undefined && i.expiresIn <= 7 && i.product.stock > 0;

export interface CustomerBalance {
  customer: Customer;
  balance: number;
  /** Days since the oldest unpaid udhar. */
  oldestDays: number;
  lastPayment?: { date: string; amount: number };
}

export function customerBalances(s: AppState): CustomerBalance[] {
  return s.customers
    .map((customer) => {
      const entries = s.khata.filter((k) => k.customerId === customer.id).sort((a, b) => a.date.localeCompare(b.date));
      let paid = entries.filter((e) => e.type === 'payment').reduce((x, e) => x + e.amount, 0);
      const credit = entries.filter((e) => e.type === 'credit').reduce((x, e) => x + e.amount, 0);
      let oldestDays = 0;
      for (const e of entries) {
        if (e.type !== 'credit') continue;
        if (paid >= e.amount) {
          paid -= e.amount;
          continue;
        }
        oldestDays = daysAgo(e.date);
        break;
      }
      const payments = entries.filter((e) => e.type === 'payment');
      const lp = payments[payments.length - 1];
      const balance = Math.round(credit - entries.filter((e) => e.type === 'payment').reduce((x, e) => x + e.amount, 0));
      return { customer, balance, oldestDays: balance > 0 ? oldestDays : 0, lastPayment: lp && { date: lp.date, amount: lp.amount } };
    })
    .sort((a, b) => b.balance - a.balance);
}

export interface SupplierDue {
  supplier: Supplier;
  due: number;
  nextDueDate?: string;
  overdue: boolean;
}

export function supplierDues(s: AppState): SupplierDue[] {
  return s.suppliers
    .map((supplier) => {
      const open = s.purchases
        .filter((p) => p.supplierId === supplier.id && p.total - p.paid > 0.5)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
      const due = Math.round(open.reduce((x, p) => x + p.total - p.paid, 0));
      const nextDueDate = open[0]?.dueDate;
      return { supplier, due, nextDueDate, overdue: !!nextDueDate && daysUntil(nextDueDate) < 0 };
    })
    .sort((a, b) => (a.nextDueDate ?? '9').localeCompare(b.nextDueDate ?? '9'));
}

/** Last price each supplier charged for a product. */
export function supplierPrices(s: AppState, productId: string) {
  const m = new Map<string, { supplier: Supplier; cost: number; date: string }>();
  [...s.purchases]
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach((pu) => {
      const it = pu.items.find((i) => i.productId === productId);
      const sup = s.suppliers.find((x) => x.id === pu.supplierId);
      if (it && sup) m.set(sup.id, { supplier: sup, cost: it.cost, date: pu.date });
    });
  return [...m.values()].sort((a, b) => a.cost - b.cost);
}

/** Products where another supplier last charged less than the current one. */
export function cheaperSupplierHints(s: AppState) {
  const out: { product: Product; current: Supplier; cheaper: Supplier; save: number; cost: number }[] = [];
  for (const p of s.products) {
    const prices = supplierPrices(s, p.id);
    if (prices.length < 2 || !p.supplierId) continue;
    const cur = prices.find((x) => x.supplier.id === p.supplierId);
    const best = prices[0];
    if (cur && best.supplier.id !== cur.supplier.id && best.cost < cur.cost) {
      out.push({ product: p, current: cur.supplier, cheaper: best.supplier, save: cur.cost - best.cost, cost: best.cost });
    }
  }
  return out;
}

export function profitFor(s: AppState, from: number, to: number) {
  const sum = summarise(billsBetween(s, from, to));
  const expenses = s.expenses
    .filter((e) => {
      const t = new Date(e.date).getTime();
      return t >= from && t < to;
    })
    .reduce((x, e) => x + e.amount, 0);
  const gross = sum.sales - sum.cogs;
  return { ...sum, gross, expenses, profit: gross - expenses };
}

export function marginByProduct(s: AppState, from: number, to: number) {
  const m = new Map<string, { name: string; sales: number; cost: number; qty: number }>();
  for (const b of billsBetween(s, from, to))
    for (const i of b.items) {
      const r = m.get(i.productId) ?? { name: i.name, sales: 0, cost: 0, qty: 0 };
      r.sales += i.qty * i.price;
      r.cost += i.qty * i.cost;
      r.qty += i.qty;
      m.set(i.productId, r);
    }
  return [...m.values()]
    .map((r) => ({ ...r, gross: r.sales - r.cost, margin: r.sales ? ((r.sales - r.cost) / r.sales) * 100 : 0 }))
    .sort((a, b) => b.margin - a.margin);
}

export function cashFlow(s: AppState, from: number, to: number) {
  const inRange = (d: string) => {
    const t = new Date(d).getTime();
    return t >= from && t < to;
  };
  const sum = summarise(billsBetween(s, from, to));
  const salesIn = sum.byMode.cash + sum.byMode.upi + sum.byMode.card;
  const udharIn = s.khata.filter((k) => k.type === 'payment' && inRange(k.date)).reduce((x, k) => x + k.amount, 0);
  const supplierOut = s.supplierPayments.filter((p) => inRange(p.date)).reduce((x, p) => x + p.amount, 0);
  const expenseOut = s.expenses.filter((e) => inRange(e.date) && e.category !== 'Stock loss').reduce((x, e) => x + e.amount, 0);
  const receivable = customerBalances(s).reduce((x, c) => x + Math.max(0, c.balance), 0);
  const payable = supplierDues(s).reduce((x, d) => x + d.due, 0);
  return { salesIn, udharIn, supplierOut, expenseOut, net: salesIn + udharIn - supplierOut - expenseOut, receivable, payable };
}

export const stockValue = (s: AppState) => s.products.reduce((x, p) => x + Math.max(0, p.stock) * p.cost, 0);
