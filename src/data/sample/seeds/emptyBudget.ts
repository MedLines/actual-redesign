import { createAccount } from '../accounts/createAccount';
import type { BudgetDocument } from '../document';
import { newBudget } from '../newBudget';

/** A budget on its first day: one account, and nothing planned yet. */
export function emptyBudget(today: string): BudgetDocument {
  return createAccount(
    newBudget({ today, preferences: { defaultCurrencyCode: 'USD' } }),
    'checking',
    { name: 'Checking' },
    214000,
    today,
  );
}
