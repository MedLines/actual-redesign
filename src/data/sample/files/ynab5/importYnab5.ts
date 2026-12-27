import type { BudgetContents } from '../BudgetContents';
import { BudgetDraft } from '../BudgetDraft';

import { Flags } from './flags';
import { importCategories } from './importCategories';
import { importSchedules } from './importSchedules';
import { importTransactions, toCentsFromYnab } from './importTransactions';
import { readYnab5 } from './readYnab5';
import type { Ynab5Budget } from './types';

import { monthOf } from '@/lib/months';

function importAccounts(draft: BudgetDraft, { accounts }: Ynab5Budget): void {
  for (const { id, name, on_budget, closed, deleted, note } of accounts) {
    if (deleted) {
      draft.leaveOut('accounts', 'deleted');
      continue;
    }
    const account = draft.addAccount(id, {
      name,
      offbudget: !on_budget,
      closed,
    });
    draft.setNote(`account-${account}`, note);
  }
}

function importPayees(
  draft: BudgetDraft,
  { payees, payee_locations }: Ynab5Budget,
): void {
  const ordinary = payees.filter(
    ({ transfer_account_id }) => !transfer_account_id,
  );
  const live = ordinary.filter(({ deleted }) => !deleted);
  draft.addPayees(live);
  draft.leaveOut('payees', 'deleted', ordinary.length - live.length);
  draft.leaveOut(
    'payeeLocations',
    'not-supported',
    payee_locations.filter(({ deleted }) => !deleted).length,
  );
}

function importBudgets(draft: BudgetDraft, { months }: Ynab5Budget): void {
  for (const { month: firstDay, note, deleted, categories } of months) {
    if (deleted) {
      draft.leaveOut('budgetMonths', 'deleted');
      continue;
    }
    const month = monthOf(firstDay);
    draft.setNote(`budget-${month}`, note);
    draft.setBudgets(
      month,
      Object.fromEntries(
        categories.flatMap(({ id: fileId, budgeted }) => {
          const id = draft.idOf(fileId);
          return id && id !== draft.incomeCategoryId
            ? [[id, { amount: toCentsFromYnab(budgeted), carryover: false }]]
            : [];
        }),
      ),
    );
  }
}

/** Follows doImport in Actual's packages/loot-core/src/server/importers/ynab5.ts. */
export function importYnab5(
  input: Uint8Array,
  filename: string,
  today: string,
): BudgetContents {
  const budget = readYnab5(input);
  const draft = new BudgetDraft(today);
  const flags = new Flags(budget);
  importAccounts(draft, budget);
  importCategories(draft, budget);
  importPayees(draft, budget);
  draft.addTags(flags.tags);
  importTransactions(draft, budget, flags);
  importSchedules(draft, budget, flags);
  importBudgets(draft, budget);
  return {
    name: budget.budget_name || budget.name || filename.replace(/\.[^.]+$/, ''),
    ...draft.finish(),
  };
}
