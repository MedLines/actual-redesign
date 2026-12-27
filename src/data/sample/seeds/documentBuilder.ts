import { readRows } from '../../import/readRows';
import type { Account, Payee, SavingsGoal } from '../../types';
import { notLinked } from '../accounts/createAccount';
import {
  type BudgetDocument,
  type BudgetTable,
  type CategoryBudget,
  type StoredTransaction,
} from '../document';
import { PayeeNames } from '../transactions/payeeNames';
import { TransactionEditor } from '../transactions/TransactionEditor';

import { parseLooseAmount, toCents } from '@/lib/money';

/** Makes an id that reads like the name, and stays the same every time. */
export function idFromName(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '');
}

type SeedCategory = string | { name: string; goal: SavingsGoal };

export type SeedGroup = {
  name: string;
  is_income?: boolean;
  categories: SeedCategory[];
};

export function withCategories(
  document: BudgetDocument,
  groups: readonly SeedGroup[],
): BudgetDocument {
  const nameOf = (category: SeedCategory) =>
    typeof category === 'string' ? category : category.name;
  return {
    ...document,
    categoryGroups: groups.map(({ name, is_income = false }) => ({
      id: `group-${idFromName(name)}`,
      name,
      is_income,
      hidden: false,
    })),
    categories: groups.flatMap(
      ({ name: group, is_income = false, categories }) =>
        categories.map(category => ({
          id: idFromName(nameOf(category)),
          name: nameOf(category),
          group_id: `group-${idFromName(group)}`,
          is_income,
          hidden: false,
          goal: typeof category === 'string' ? null : category.goal,
        })),
    ),
  };
}

export type SeedAccount = Pick<Account, 'name'> & Partial<Account>;

export function withAccounts(
  document: BudgetDocument,
  accounts: readonly SeedAccount[],
): BudgetDocument {
  const added = accounts.map((account): Account => ({
    id: idFromName(account.name),
    offbudget: false,
    closed: false,
    account_group_id: null,
    last_reconciled: null,
    ...notLinked,
    ...account,
  }));
  return {
    ...document,
    accounts: added,
    payees: added.map(({ id }): Payee => ({
      id: `transfer-${id}`,
      name: '',
      transfer_acct: id,
      favorite: false,
      learn_categories: true,
    })),
  };
}

export type SeedTransaction = {
  date: string;
  account: string;
  /** The name of an account makes it a transfer. */
  payee: string;
  notes?: string;
  category?: string;
  amount: number;
  imported_payee?: string;
  status?: string;
  /** Belongs to the last transaction before it that is not a part. */
  isPart?: boolean;
};

/** Adds transactions, oldest first, with what they name by name. */
export function withTransactions(
  document: BudgetDocument,
  rows: readonly SeedTransaction[],
): BudgetDocument {
  const payees = new PayeeNames(document);
  const payeeIds = rows.map(({ payee }) => payees.idFor(payee));
  const editor = new TransactionEditor(payees.addUsed(document, payeeIds));
  rows.forEach((row, index) => {
    if (row.isPart) return;
    const next = rows.findIndex((other, at) => at > index && !other.isPart);
    const parts = rows.slice(index + 1, next === -1 ? rows.length : next);
    const state = {
      cleared: row.status !== '',
      reconciled: row.status === 'reconciled',
    };
    const fields: Omit<StoredTransaction, 'id' | 'sort_order'> = {
      account: idFromName(row.account),
      date: row.date,
      amount: row.amount,
      payee: payeeIds[index] ?? null,
      category: row.category ? idFromName(row.category) : null,
      notes: row.notes || null,
      ...state,
      imported_id: null,
      imported_payee: row.imported_payee || null,
      transfer_id: null,
      schedule: null,
      starting_balance_flag: row.payee === 'Starting Balance',
      is_parent: false,
      is_child: false,
      parent_id: null,
    };
    const id = editor.insert(
      fields,
      parts.map(({ amount, category = '', notes }) => ({
        amount,
        category: idFromName(category),
        notes: notes || null,
      })),
    );
    const { transfer_id: otherHalf } = editor.get(id);
    if (otherHalf) editor.update(otherHalf, state);
  });
  return editor.finish();
}

export function readTransactionsCsv(text: string): SeedTransaction[] {
  return readRows(text)
    .slice(1)
    .map(
      ([
        date = '',
        account = '',
        payee = '',
        notes = '',
        category = '',
        amount = '',
        imported_payee = '',
        status = '',
        part = '',
      ]) => ({
        date,
        account,
        payee,
        notes,
        category,
        amount: toCents(Number(amount)),
        imported_payee,
        status,
        isPart: part !== '',
      }),
    );
}

/** Reads a table with a line for each category and a column for each month. */
export function readBudgetsCsv(text: string): BudgetTable {
  const [header = [], ...lines] = readRows(text);
  const table: Record<string, Record<string, CategoryBudget>> = {};
  header.forEach((month, column) => {
    if (column === 0) return;
    table[month] = Object.fromEntries(
      lines.map(line => [
        idFromName(line[0] ?? ''),
        {
          amount: toCents(parseLooseAmount(line[column] ?? '') ?? 0),
          carryover: false,
        },
      ]),
    );
  });
  return table;
}
