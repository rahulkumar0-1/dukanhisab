import type { AppState, Product } from '../../domain/types';
import { upsert } from './upsert';

export type InventoryAction =
  | { type: 'saveProduct'; product: Product }
  | { type: 'deleteProduct'; id: string }
  | { type: 'writeOff'; productId: string; qty: number; date: string; entryId: string };

export function reduceInventory(s: AppState, a: InventoryAction): AppState {
  switch (a.type) {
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
  }
}
