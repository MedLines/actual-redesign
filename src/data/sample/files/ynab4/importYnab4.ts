import type { BudgetContents } from '../BudgetContents';
import { BudgetDraft } from '../BudgetDraft';

import { importBudgets } from './importBudgets';
import { importTransactions } from './importTransactions';
import { readYnab4, ynab4BudgetName } from './readYnab4';
import type { Ynab4Budget } from './types';

const HIDDEN_CATEGORIES = 'Hidden Categories';

type Listed = { sortableIndex: number; isTombstone?: boolean };

const inOrder = <Item extends Listed>(items: readonly Item[]): Item[] =>
  items.toSorted((a, b) => a.sortableIndex - b.sortableIndex);

function importAccounts(draft: BudgetDraft, { accounts }: Ynab4Budget): void {
  for (const account of inOrder(accounts)) {
    if (account.isTombstone) draft.leaveOut('accounts', 'deleted');
    else {
      draft.addAccount(account.entityId, {
        name: account.accountName,
        offbudget: !account.onBudget,
        closed: Boolean(account.hidden),
      });
    }
  }
}

/** A hidden category is called ``Group ` Category ` id``. */
function categoryName(name: string, groupName: string): string {
  return groupName === HIDDEN_CATEGORIES
    ? name.split(' ` ').slice(0, -1).join('/').trim() || name
    : name;
}

function importCategories(
  draft: BudgetDraft,
  { masterCategories }: Ynab4Budget,
): void {
  for (const group of inOrder(masterCategories)) {
    const categories = inOrder(group.subCategories ?? []);
    const live = categories.filter(({ isTombstone }) => !isTombstone);
    if (group.isTombstone) {
      draft.leaveOut('categoryGroups', 'deleted');
      draft.leaveOut('categories', 'deleted', categories.length);
      continue;
    }
    draft.leaveOut('categories', 'deleted', categories.length - live.length);
    if (group.type !== 'OUTFLOW') {
      draft.leaveOut('categories', 'built-in', live.length);
      continue;
    }
    if (live.length === 0) {
      draft.leaveOut('categoryGroups', 'empty');
      continue;
    }
    const groupId = draft.addCategoryGroup(group.entityId, {
      name: group.name,
      hidden: false,
      note: group.note,
    });
    for (const category of live) {
      draft.addCategory(category.entityId, groupId, {
        name: categoryName(category.name, group.name),
        hidden: false,
        note: category.note,
      });
    }
  }
}

function importPayees(draft: BudgetDraft, { payees }: Ynab4Budget): void {
  const live = payees.filter(({ isTombstone }) => !isTombstone);
  draft.leaveOut('payees', 'deleted', payees.length - live.length);
  const isTransfer = ({ targetAccountId }: Ynab4Budget['payees'][number]) =>
    draft.idOf(targetAccountId) !== null;
  draft.addPayees(
    live
      .filter(payee => !isTransfer(payee))
      .map(({ entityId, name }) => ({ id: entityId, name })),
  );
  for (const payee of live.filter(isTransfer)) {
    const transferPayee = draft.transferPayeeOf(payee.targetAccountId);
    if (transferPayee) draft.ids.set(payee.entityId, transferPayee);
  }
  const conditions = live.flatMap(payee => payee.renameConditions ?? []);
  draft.leaveOut(
    'rules',
    'not-supported',
    conditions.filter(({ isTombstone }) => !isTombstone).length,
  );
}

/** Follows doImport in Actual's packages/loot-core/src/server/importers/ynab4.ts. */
export async function importYnab4(
  input: Uint8Array,
  filename: string,
  today: string,
): Promise<BudgetContents> {
  const budget = await readYnab4(input);
  const draft = new BudgetDraft(today);
  importAccounts(draft, budget);
  importCategories(draft, budget);
  importPayees(draft, budget);
  importTransactions(draft, budget);
  importBudgets(draft, budget);
  const schedules = budget.scheduledTransactions ?? [];
  draft.leaveOut(
    'schedules',
    'not-supported',
    schedules.filter(({ isTombstone }) => !isTombstone).length,
  );
  return { name: ynab4BudgetName(filename), ...draft.finish() };
}
