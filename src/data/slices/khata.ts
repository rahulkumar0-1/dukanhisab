import type { AppState, Customer, KhataEntry } from '../../domain/types';
import { upsert } from './upsert';

export type KhataAction =
  | { type: 'saveCustomer'; customer: Customer }
  | { type: 'addKhata'; entry: KhataEntry }
  | { type: 'markReminded'; customerId: string; date: string };

export function reduceKhata(s: AppState, a: KhataAction): AppState {
  switch (a.type) {
    case 'saveCustomer':
      return { ...s, customers: upsert(s.customers, a.customer) };
    case 'addKhata':
      return { ...s, khata: [...s.khata, a.entry] };
    case 'markReminded':
      return { ...s, customers: s.customers.map((c) => (c.id === a.customerId ? { ...c, lastReminded: a.date } : c)) };
  }
}
