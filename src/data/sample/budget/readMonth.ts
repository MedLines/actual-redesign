import { BudgetSourceError } from '../../BudgetSourceError';
import type {
  BudgetMonth,
  CategoryGroupMonth,
  EnvelopeBudgetMonth,
  TrackingBudgetMonth,
} from '../../types';
import type { BudgetDocument, StoredCategory } from '../document';

import {
  type Activity,
  activityByMonth,
  budgetMonths,
  budgetTypeOf,
} from './activity';
import { type EnvelopeSheet, envelopeSheet } from './envelope';
import { type TrackingSheet, trackingSheet } from './tracking';

import { sum } from '@/lib/money';

type Sheets = {
  months: string[];
  envelope: Map<string, EnvelopeSheet>;
  tracking: Map<string, TrackingSheet>;
};

const nothing: ReadonlyMap<string, number> = new Map();
const sheetsByDocument = new WeakMap<BudgetDocument, Sheets>();

function calculateSheets(document: BudgetDocument, today: string): Sheets {
  const months = budgetMonths(document, today);
  const { categories } = document;
  const activity: Activity = activityByMonth(document);
  const envelope = new Map<string, EnvelopeSheet>();
  const tracking = new Map<string, TrackingSheet>();
  let lastEnvelope: EnvelopeSheet | null = null;
  let lastTracking: TrackingSheet | null = null;
  for (const month of months) {
    const moved = activity.get(month) ?? nothing;
    lastEnvelope = envelopeSheet(
      {
        categories,
        budgets: document.envelopeBudgets[month] ?? {},
        activity: moved,
        held: document.heldForNextMonth[month] ?? 0,
      },
      lastEnvelope,
    );
    lastTracking = trackingSheet(
      {
        categories,
        budgets: document.trackingBudgets[month] ?? {},
        activity: moved,
      },
      lastTracking,
    );
    envelope.set(month, lastEnvelope);
    tracking.set(month, lastTracking);
  }
  return { months, envelope, tracking };
}

function sheetsOf(document: BudgetDocument, today: string): Sheets {
  const known = sheetsByDocument.get(document);
  if (known) return known;
  const sheets = calculateSheets(document, today);
  sheetsByDocument.set(document, sheets);
  return sheets;
}

function outOfRange(month: string): never {
  throw new BudgetSourceError('not-found', `${month} cannot be budgeted yet`);
}

export function readEnvelopeSheet(
  document: BudgetDocument,
  month: string,
  today: string,
): EnvelopeSheet {
  return sheetsOf(document, today).envelope.get(month) ?? outOfRange(month);
}

type CategoryCells = {
  budgeted: number;
  activity: number;
  balance: number;
  carryover: boolean;
};

/** Puts the numbers of each category into its group and adds them up. */
function categoryGroups(
  document: BudgetDocument,
  cellsOf: (category: StoredCategory) => CategoryCells,
  counts: (category: StoredCategory) => boolean,
): CategoryGroupMonth[] {
  return document.categoryGroups.map(({ is_income, ...group }) => {
    const categories = document.categories
      .filter(({ group_id }) => group_id === group.id)
      .map(category => ({ category, cells: cellsOf(category) }));
    const counted = categories.filter(({ category }) => counts(category));
    const total = (field: 'budgeted' | 'activity' | 'balance') =>
      sum(counted.map(({ cells }) => cells[field]));
    const totals = { budgeted: total('budgeted'), balance: total('balance') };

    return is_income
      ? {
          ...group,
          ...totals,
          is_income,
          received: total('activity'),
          categories: categories.map(({ category, cells }) => {
            const { goal: _goal, ...rest } = category;
            const { activity: received, ...numbers } = cells;
            return { ...rest, ...numbers, received, is_income };
          }),
        }
      : {
          ...group,
          ...totals,
          is_income,
          spent: total('activity'),
          categories: categories.map(({ category, cells }) => {
            const { activity: spent, ...numbers } = cells;
            return { ...category, ...numbers, spent, is_income };
          }),
        };
  });
}

function envelopeMonth(
  document: BudgetDocument,
  month: string,
  sheet: EnvelopeSheet,
): EnvelopeBudgetMonth {
  const { expenses, income, ...totals } = sheet;
  return {
    type: 'envelope',
    month,
    ...totals,
    categoryGroups: categoryGroups(
      document,
      ({ id }) => {
        const received = income.get(id);
        if (received) {
          const { received: activity, carryover } = received;
          return { budgeted: 0, activity, balance: 0, carryover };
        }
        const cells = expenses.get(id);
        return {
          budgeted: cells?.budgeted ?? 0,
          activity: cells?.spent ?? 0,
          balance: cells?.balance ?? 0,
          carryover: cells?.carryover ?? false,
        };
      },
      () => true,
    ),
  };
}

/** Hidden categories do not count in a tracking budget. */
function trackingMonth(
  document: BudgetDocument,
  month: string,
  sheet: TrackingSheet,
): TrackingBudgetMonth {
  const groups = categoryGroups(
    document,
    ({ id }) =>
      sheet.get(id) ?? {
        budgeted: 0,
        activity: 0,
        balance: 0,
        carryover: false,
      },
    ({ hidden }) => !hidden,
  );
  let totalBudgeted = 0;
  let totalSpent = 0;
  let totalBalance = 0;
  let totalIncome = 0;
  let budgetedIncome = 0;
  for (const group of groups) {
    if (group.is_income) {
      totalIncome += group.received;
      budgetedIncome += group.budgeted;
    } else if (!group.hidden) {
      totalBudgeted += group.budgeted;
      totalSpent += group.spent;
      totalBalance += group.balance;
    }
  }
  return {
    type: 'tracking',
    month,
    totalBudgeted,
    totalIncome,
    totalSpent,
    totalBalance,
    budgetedIncome,
    projectedSavings: budgetedIncome - totalBudgeted,
    savings: totalIncome + totalSpent,
    categoryGroups: groups,
  };
}

export function readBudgetMonth(
  document: BudgetDocument,
  month: string,
  today: string,
): BudgetMonth {
  const { envelope, tracking } = sheetsOf(document, today);
  return budgetTypeOf(document) === 'tracking'
    ? trackingMonth(document, month, tracking.get(month) ?? outOfRange(month))
    : envelopeMonth(document, month, envelope.get(month) ?? outOfRange(month));
}

export function readBudgetMonths(
  document: BudgetDocument,
  today: string,
): string[] {
  return sheetsOf(document, today).months;
}
