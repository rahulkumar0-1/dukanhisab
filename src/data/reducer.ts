import type { AppState } from '../domain/types';
import { reduceInventory, type InventoryAction } from './slices/inventory';
import { reduceBilling, type BillingAction } from './slices/billing';
import { reduceKhata, type KhataAction } from './slices/khata';
import { reduceSuppliers, type SuppliersAction } from './slices/suppliers';
import { reduceExpenses, type ExpensesAction } from './slices/expenses';
import { reduceSettings, type SettingsAction } from './slices/settings';

export type StoreAction =
  | { type: 'replace'; state: AppState }
  | InventoryAction
  | BillingAction
  | KhataAction
  | SuppliersAction
  | ExpensesAction
  | SettingsAction;

export function reduceState(state: AppState, action: StoreAction): AppState {
  switch (action.type) {
    case 'replace':
      return action.state;
    case 'saveProduct':
    case 'deleteProduct':
    case 'writeOff':
      return reduceInventory(state, action);
    case 'createBill':
      return reduceBilling(state, action);
    case 'saveCustomer':
    case 'addKhata':
    case 'markReminded':
      return reduceKhata(state, action);
    case 'saveSupplier':
    case 'addPurchase':
    case 'paySupplier':
      return reduceSuppliers(state, action);
    case 'addExpense':
    case 'deleteExpense':
      return reduceExpenses(state, action);
    case 'updateSettings':
      return reduceSettings(state, action);
  }
}
