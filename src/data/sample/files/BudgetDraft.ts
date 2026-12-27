import type { LeftOut, NewSchedule, RuleAction, Tag } from '../../types';
import { createAccount } from '../accounts/createAccount';
import { budgetMonths } from '../budget/activity';
import { createId, uniqueName } from '../collections';
import type { BudgetDocument, CategoryBudget } from '../document';
import { newBudget } from '../newBudget';
import { createSchedule } from '../schedules/createSchedule';
import { learnCategories } from '../transactions/learnCategories';

import type { BudgetContents } from './BudgetContents';
import { type DraftTransaction, storeTransactions } from './draftTransactions';

type DraftCategory = { name: string; hidden: boolean; note?: string | null };

/** A new budget that is filled from the file of another app. */
export class BudgetDraft {
  readonly today: string;
  /** The ids things have here, by the ids they have in the file. */
  readonly ids = new Map<string, string>();
  readonly incomeCategoryId: string;
  readonly startingBalancesId: string;
  readonly #leftOut = new Map<string, LeftOut>();
  readonly #budgetedMonths = new Set<string>();
  readonly #starter: Pick<BudgetDocument, 'categoryGroups' | 'categories'>;
  #document: BudgetDocument;

  constructor(today: string) {
    const budget = newBudget({ today });
    this.today = today;
    this.#starter = {
      categoryGroups: budget.categoryGroups.filter(group => group.is_income),
      categories: budget.categories.filter(category => category.is_income),
    };
    this.#document = { ...budget, ...this.#starter };
    this.incomeCategoryId = this.#starterCategory('Income');
    this.startingBalancesId = this.#starterCategory('Starting Balances');
  }

  #starterCategory(name: string): string {
    const category = this.#starter.categories.find(
      candidate => candidate.name === name,
    );
    if (!category) throw new Error(`A new budget has no category ${name}`);
    return category.id;
  }

  #newId(fileId: string): string {
    const id = createId();
    this.ids.set(fileId, id);
    return id;
  }

  /** The id of something that came in, `null` for what did not. */
  idOf(fileId: string | null | undefined): string | null {
    return (fileId && this.ids.get(fileId)) || null;
  }

  leaveOut(what: LeftOut['what'], reason: LeftOut['reason'], count = 1): void {
    if (count === 0) return;
    const key = `${what} ${reason}`;
    const before = this.#leftOut.get(key)?.count ?? 0;
    this.#leftOut.set(key, { what, reason, count: before + count });
  }

  addAccount(
    fileId: string,
    {
      name,
      offbudget,
      closed,
    }: Record<'offbudget' | 'closed', boolean> & {
      name: string;
    },
  ): string {
    const id = this.#newId(fileId);
    const created = createAccount(
      this.#document,
      id,
      { name, offbudget },
      0,
      this.today,
    );
    this.#document = {
      ...created,
      accounts: created.accounts.map(account =>
        account.id === id ? { ...account, closed } : account,
      ),
    };
    return id;
  }

  /** The payee that moves money to an account of the file. */
  transferPayeeOf(accountFileId: string | null | undefined): string | null {
    const account = this.idOf(accountFileId);
    return (
      this.#document.payees.find(
        ({ transfer_acct }) =>
          transfer_acct !== null && transfer_acct === account,
      )?.id ?? null
    );
  }

  /** Income stays the last group. */
  addCategoryGroup(
    fileId: string,
    { name, hidden, note }: DraftCategory,
  ): string {
    const id = this.#newId(fileId);
    const groups = this.#document.categoryGroups;
    const group = {
      id,
      name: uniqueName(name, groups),
      is_income: false,
      hidden,
    };
    this.#document = {
      ...this.#document,
      categoryGroups: [
        ...groups.slice(0, -this.#starter.categoryGroups.length),
        group,
        ...this.#starter.categoryGroups,
      ],
    };
    this.setNote(id, note);
    return id;
  }

  addCategory(
    fileId: string,
    group_id: string,
    { name, hidden, note }: DraftCategory,
  ): void {
    const id = this.#newId(fileId);
    const { categories } = this.#document;
    const siblings = categories.filter(other => other.group_id === group_id);
    const category = {
      id,
      name: uniqueName(name, siblings),
      group_id,
      is_income: false,
      hidden,
      goal: null,
    };
    this.#document = {
      ...this.#document,
      categories: [...categories, category],
    };
    this.setNote(id, note);
  }

  addPayees(payees: readonly { id: string; name: string }[]): void {
    const added = payees.map(({ id, name }) => ({
      id: this.#newId(id),
      name,
      transfer_acct: null,
      favorite: false,
      learn_categories: true,
    }));
    this.#document = {
      ...this.#document,
      payees: [...this.#document.payees, ...added],
    };
  }

  addTags(tags: readonly Omit<Tag, 'id' | 'hidden'>[]): void {
    this.#document = {
      ...this.#document,
      tags: tags.map(tag => ({ ...tag, id: createId(), hidden: false })),
    };
  }

  setNote(id: string, note: string | null | undefined): void {
    if (!note) return;
    const { notes } = this.#document;
    this.#document = { ...this.#document, notes: { ...notes, [id]: note } };
  }

  /** Every transaction at once. The first one of a day goes on top. */
  addTransactions(transactions: readonly DraftTransaction[]): void {
    const document = {
      ...this.#document,
      transactions: storeTransactions(transactions, this.#document.accounts),
    };
    const ids = document.transactions.map(({ id }) => id);
    this.#document = learnCategories(document, ids);
  }

  addSchedule(schedule: NewSchedule, actions: readonly RuleAction[]): void {
    const name = schedule.name?.trim();
    this.#document = createSchedule(
      this.#document,
      createId(),
      {
        ...schedule,
        name: name ? uniqueName(name, this.#document.schedules) : null,
      },
      this.today,
      actions,
    );
  }

  /** What was budgeted in a month, by the id of the category. */
  setBudgets(month: string, budgets: Record<string, CategoryBudget>): void {
    this.#budgetedMonths.add(month);
    this.#fillMonth(month, budgets);
  }

  #fillMonth(month: string, budgets: Record<string, CategoryBudget>): void {
    const { envelopeBudgets } = this.#document;
    this.#document = {
      ...this.#document,
      envelopeBudgets: { ...envelopeBudgets, [month]: budgets },
    };
  }

  /** Keeps overspending in these categories in the months after `lastMonth`. */
  carryOverspendingAfter(
    lastMonth: string,
    categoryIds: ReadonlySet<string>,
  ): void {
    if (categoryIds.size === 0) return;
    const cell = { amount: 0, carryover: true };
    const budgets = Object.fromEntries(
      Array.from(categoryIds, id => [id, cell]),
    );
    for (const month of budgetMonths(this.#document, this.today)) {
      if (month > lastMonth) this.#fillMonth(month, budgets);
    }
  }

  finish(): Omit<BudgetContents, 'name'> {
    const document = this.#document;
    const { categoryGroups, categories } = this.#starter;
    return {
      document,
      counts: {
        accounts: document.accounts.length,
        categoryGroups: document.categoryGroups.length - categoryGroups.length,
        categories: document.categories.length - categories.length,
        payees: document.payees.length - document.accounts.length,
        transactions: document.transactions.filter(({ is_child }) => !is_child)
          .length,
        budgetMonths: this.#budgetedMonths.size,
        // Its rules were made here, from the transactions and the schedules.
        rules: 0,
        schedules: document.schedules.length,
        tags: document.tags.length,
      },
      leftOut: [...this.#leftOut.values()],
    };
  }
}
