import type { BudgetDocument, BudgetTable } from '../../sample/document';
import type { LeftOut, SavingsGoal, SyncedPreferences } from '../../types';
import type { Engine } from '../engine';
import type { BudgetRow, EngineTables } from '../engineTypes';

import { readConditions, readRule } from './conditions';
import { readReport, readWidgets } from './reports';

/** Goals by month and category. Only what to save up to has a place here. */
export type GoalTable = ReadonlyMap<string, ReadonlyMap<string, SavingsGoal>>;

export type ActualBudget = {
  document: BudgetDocument;
  months: string[];
  goals: GoalTable;
  /** What the file has and no screen shows. */
  leftOut: LeftOut[];
};

/** `202612` as `2026-12`. */
function readMonth(month: number): string {
  const digits = String(month);
  return `${digits.slice(0, 4)}-${digits.slice(4)}`;
}

function readBudgets(rows: readonly BudgetRow[]): BudgetTable {
  const table: Record<string, BudgetTable[string]> = {};
  for (const { month, category, amount, carryover } of rows) {
    const key = readMonth(month);
    table[key] = {
      ...table[key],
      [category]: { amount: amount ?? 0, carryover: Boolean(carryover) },
    };
  }
  return table;
}

function readGoals(rows: readonly BudgetRow[]): GoalTable {
  const goals = new Map<string, Map<string, SavingsGoal>>();
  for (const { month, category, goal, long_goal } of rows) {
    if (goal === null || long_goal !== 1) continue;
    const key = readMonth(month);
    const row = goals.get(key) ?? new Map<string, SavingsGoal>();
    goals.set(key, row.set(category, { amount: goal }));
  }
  return goals;
}

/** The names each way of budgeting had in older versions of Actual. */
const budgetTypes: Record<string, SyncedPreferences['budgetType']> = {
  rollover: 'envelope',
  envelope: 'envelope',
  report: 'tracking',
  tracking: 'tracking',
};

function readPreferences(
  rows: readonly EngineTables['preferences'][],
): SyncedPreferences {
  const values = Object.fromEntries(
    rows.flatMap(({ id, value }) => (value === null ? [] : [[id, value]])),
  );
  const { budgetType, ...others } = values;
  return { ...others, budgetType: budgetTypes[budgetType ?? ''] ?? 'envelope' };
}

function byName(a: { name: string }, b: { name: string }): number {
  return a.name.trim().localeCompare(b.name.trim());
}

function countLeftOut(
  categories: readonly EngineTables['categories'][],
  goals: GoalTable,
  { cardCount, linkCount }: { cardCount: number; linkCount: number },
): LeftOut[] {
  const shown = new Set([...goals.values()].flatMap(row => [...row.keys()]));
  const count = categories.filter(
    ({ id, goal_def }) => goal_def && goal_def !== '[]' && !shown.has(id),
  ).length;
  const reason = 'not-supported';
  const all: LeftOut[] = [
    { what: 'goals', reason, count },
    { what: 'reportCards', reason, count: cardCount },
    { what: 'bankLinks', reason, count: linkCount },
  ];
  return all.filter(({ count: left }) => left > 0);
}

/** What is known already and need not be read again. */
type Known = Pick<
  BudgetDocument,
  'transactions' | 'deletedImports' | 'heldForNextMonth'
>;

/** Actual leaves the id of what was deleted where it was used. */
function onlyIn(rows: readonly { id: string }[]) {
  const ids = new Set(rows.map(({ id }) => id));
  return (id: string | null) => (id !== null && ids.has(id) ? id : null);
}

/** Reads the budget that is open in the engine, whole or without what is known. */
export async function readActualBudget(
  engine: Engine,
  known?: Known,
): Promise<ActualBudget> {
  const [
    accounts,
    accountGroups,
    categoryGroups,
    categories,
    transactions,
    payees,
    rules,
    schedules,
    tags,
    notes,
    filters,
    reports,
    dashboardPages,
    widgets,
    preferences,
    envelopeRows,
    trackingRows,
    months,
  ] = await Promise.all([
    engine.readTable('accounts'),
    engine.readTable('account_groups'),
    engine.readTable('category_groups'),
    engine.readTable('categories'),
    known ? [] : engine.readTable('transactions'),
    engine.readTable('payees'),
    engine.getRules(),
    engine.readTable('schedules'),
    engine.getTags(),
    engine.readTable('notes'),
    engine.readTable('transaction_filters'),
    engine.readTable('custom_reports'),
    engine.readTable('dashboard_pages'),
    engine.readTable('dashboard'),
    engine.readTable('preferences'),
    engine.readTable('zero_budgets'),
    engine.readTable('reflect_budgets'),
    engine.getBudgetMonths(),
  ]);
  const read = readPreferences(preferences);
  const goals = readGoals(
    read.budgetType === 'tracking' ? trackingRows : envelopeRows,
  );
  const [deletedImports, heldForNextMonth] = known
    ? [known.deletedImports, known.heldForNextMonth]
    : await Promise.all([
        engine.readDeletedImports(),
        read.budgetType === 'tracking' ? {} : engine.readHeld(months),
      ]);
  const [payeeIn, categoryIn, scheduleIn] = [
    onlyIn(payees),
    onlyIn(categories),
    onlyIn(schedules),
  ];
  const document: BudgetDocument = {
    accounts: accounts.map(account => ({
      id: account.id,
      name: account.name,
      offbudget: account.offbudget,
      closed: account.closed,
      account_group_id: account.account_group_id,
      last_reconciled: account.last_reconciled,
      // Banks are reached through a server, which a budget here does not have.
      account_sync_source: null,
      account_id: null,
      bankName: null,
      mask: null,
      balance_current: null,
      last_sync: null,
      bank_sync_status: null,
    })),
    accountGroups: accountGroups.map(({ id, name }) => ({ id, name })),
    categoryGroups: categoryGroups.map(({ id, name, is_income, hidden }) => ({
      ...{ id, name, is_income, hidden },
    })),
    categories: categories.map(({ id, name, is_income, hidden, group }) => ({
      ...{ id, name, is_income, hidden },
      group_id: group,
      goal: null,
    })),
    transactions:
      known?.transactions ??
      transactions.map(row => ({
        id: row.id,
        account: row.account,
        date: row.date,
        amount: row.amount,
        payee: payeeIn(row.payee),
        category: categoryIn(row.category),
        notes: row.notes,
        cleared: row.cleared,
        reconciled: row.reconciled,
        imported_id: row.imported_id,
        imported_payee: row.imported_payee,
        transfer_id: row.transfer_id,
        schedule: scheduleIn(row.schedule),
        starting_balance_flag: row.starting_balance_flag,
        sort_order: row.sort_order,
        is_parent: row.is_parent,
        is_child: row.is_child,
        parent_id: row.parent_id,
      })),
    deletedImports,
    payees: payees.map(payee => ({
      id: payee.id,
      name: payee.name,
      transfer_acct: payee.transfer_acct,
      favorite: payee.favorite,
      learn_categories: payee.learn_categories,
    })),
    rules: rules.map(readRule),
    schedules: schedules.map(({ _date, next_date, ...schedule }) => ({
      id: schedule.id,
      name: schedule.name,
      rule: schedule.rule,
      next_date:
        next_date ??
        (typeof _date === 'string' ? _date : (_date?.start ?? '1970-01-01')),
      completed: schedule.completed,
      posts_transaction: schedule.posts_transaction,
      custom_upcoming_length: schedule.custom_upcoming_length,
    })),
    tags: tags.map(({ id, tag, color, description, hidden }) => ({
      ...{ id, tag },
      color: color ?? null,
      description: description ?? null,
      hidden: hidden ?? false,
    })),
    notes: Object.fromEntries(
      notes.filter(({ note }) => note).map(({ id, note }) => [id, note]),
    ),
    filters: filters
      .map(({ id, name, conditions, conditions_op }) => ({
        id,
        name: name ?? '',
        conditions: readConditions(conditions),
        conditionsOp: conditions_op ?? ('and' as const),
      }))
      .toSorted(byName),
    reports: reports.map(readReport).toSorted(byName),
    dashboardPages: dashboardPages.map(({ id, name }) => ({ id, name })),
    dashboardWidgets: readWidgets(widgets),
    preferences: read,
    envelopeBudgets: readBudgets(envelopeRows),
    trackingBudgets: readBudgets(trackingRows),
    heldForNextMonth,
  };
  return {
    document,
    months,
    goals,
    leftOut: countLeftOut(categories, goals, {
      cardCount: widgets.length - document.dashboardWidgets.length,
      linkCount: accounts.filter(
        ({ account_sync_source }) => account_sync_source !== null,
      ).length,
    }),
  };
}
