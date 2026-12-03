import type { AppState, Expense } from '../../domain/types';

export type ExpensesAction =
  | { type: 'addExpense'; expense: Expense }
  | { type: 'deleteExpense'; id: string };

export function reduceExpenses(s: AppState, a: ExpensesAction): AppState {
  switch (a.type) {
    case 'addExpense':
      return { ...s, expenses: [...s.expenses, a.expense] };
    case 'deleteExpense':
      return { ...s, expenses: s.expenses.filter((e) => e.id !== a.id) };
  }
}
