import { tagsInText } from '../tags/tagText';
import type {
  NewCustomReport,
  ReportGroupBy,
  Tag,
  Transaction,
} from '../types';

import { allowsCategory, categoriesForReport } from './categoryFilter';
import { isOnBudget, type ReportData, transferAccountOf } from './reportData';

export type ReportRowKind =
  | 'category'
  | 'category-group'
  | 'payee'
  | 'account'
  | 'tags'
  | 'untagged'
  /** On the budget and still without a category. */
  | 'uncategorized'
  | 'transfers'
  | 'off-budget'
  /** The three above together, when the report groups by category group. */
  | 'other-money';

export type ReportRowHead = {
  id: string;
  kind: ReportRowKind;
  /** `null` for the kinds that say what they are themselves. */
  name: string | null;
  /** The tags all transactions of the row have. */
  tags?: string[];
};

/** Which row money belongs to, and which rows are there without any. */
export type ReportGrouping = {
  rowOf: (transaction: Transaction) => ReportRowHead | null;
  /** For budgets, which have a category and nothing else. */
  rowOfCategory?: (id: string) => ReportRowHead | null;
  /** In the order of the budget. */
  allRows: ReportRowHead[];
};

const uncategorized: ReportRowHead = {
  id: 'uncategorized',
  kind: 'uncategorized',
  name: null,
};
const transfers: ReportRowHead = {
  id: 'transfers',
  kind: 'transfers',
  name: null,
};
const offBudget: ReportRowHead = {
  id: 'off-budget',
  kind: 'off-budget',
  name: null,
};
const otherMoney: ReportRowHead = {
  id: 'other-money',
  kind: 'other-money',
  name: null,
};
const untagged: ReportRowHead = {
  id: 'untagged',
  kind: 'untagged',
  name: null,
  tags: [],
};

type Named = { id: string; name: string };

function headsOf(
  kind: ReportRowKind,
  items: readonly Named[],
): ReportRowHead[] {
  return items.map(({ id, name }) => ({ id, kind, name }));
}

/** Groups by something every transaction has at most one of. */
function groupByField(
  field: 'account' | 'payee',
  items: readonly Named[],
): ReportGrouping {
  const allRows = headsOf(field, items);
  const rowsById = byId(allRows);
  return {
    rowOf: transaction => rowsById.get(transaction[field] ?? '') ?? null,
    allRows,
  };
}

function byId(rows: readonly ReportRowHead[]): Map<string, ReportRowHead> {
  return new Map(rows.map(row => [row.id, row]));
}

/** Rows that conditions rule out never come back as empty rows. */
function allowedCategories(report: NewCustomReport, data: ReportData) {
  const { conditions, conditionsOp } = report;
  const isAlsoAboutOthers =
    conditionsOp === 'or' &&
    conditions.some(
      ({ field }) => field !== 'category' && field !== 'category_group',
    );
  const allows = (id: string | null) =>
    isAlsoAboutOthers || allowsCategory(id, report, data);
  const categories = categoriesForReport(data, {
    kind: 'all',
    includeHidden: report.showHiddenCategories,
  }).filter(({ id }) => allows(id));
  const others = [
    ...(report.showUncategorized && allows(null)
      ? [uncategorized, transfers]
      : []),
    ...(report.showOffBudget ? [offBudget] : []),
  ];
  return { categories, others };
}

function otherRowOf(transaction: Transaction, data: ReportData): ReportRowHead {
  if (!isOnBudget(transaction, data)) return offBudget;
  return transferAccountOf(transaction, data) ? transfers : uncategorized;
}

function groupByCategory(
  report: NewCustomReport,
  data: ReportData,
): ReportGrouping {
  const { categories, others } = allowedCategories(report, data);
  const rows = headsOf('category', categories);
  const rowsById = byId(rows);
  const rowOfCategory = (id: string) => rowsById.get(id) ?? null;
  return {
    rowOf: transaction =>
      transaction.category && isOnBudget(transaction, data)
        ? rowOfCategory(transaction.category)
        : otherRowOf(transaction, data),
    rowOfCategory,
    allRows: [...rows, ...others],
  };
}

function groupByCategoryGroup(
  report: NewCustomReport,
  data: ReportData,
): ReportGrouping {
  const { categories, others } = allowedCategories(report, data);
  const groupOf = new Map(categories.map(({ id, group_id }) => [id, group_id]));
  const used = new Set(groupOf.values());
  const rows = headsOf(
    'category-group',
    data.categoryGroups.filter(({ id }) => used.has(id)),
  );
  const rowsById = byId(rows);
  const rowOfCategory = (id: string) =>
    rowsById.get(groupOf.get(id) ?? '') ?? null;
  return {
    rowOf: transaction =>
      transaction.category && isOnBudget(transaction, data)
        ? rowOfCategory(transaction.category)
        : otherMoney,
    rowOfCategory,
    allRows: [...rows, ...(others.length > 0 ? [otherMoney] : [])],
  };
}

const tagOrder = new Intl.Collator('en', { numeric: true });

function rowOfTags(tags: readonly Tag[]): ReportRowHead {
  if (tags.length === 0) return untagged;
  const sorted = tags.toSorted((a, b) => tagOrder.compare(a.tag, b.tag));
  const names = sorted.map(({ tag }) => tag);
  return {
    id: `tags/${sorted.map(({ id }) => id).join(':')}`,
    kind: 'tags',
    name: names.map(name => `#${name}`).join(' + '),
    tags: names,
  };
}

/** Every combination of tags is a row, so that no amount counts twice. */
function groupByTags(
  { tagScope }: NewCustomReport,
  { tags }: ReportData,
): ReportGrouping {
  const inScope = tags.filter(
    ({ id }) => tagScope.mode === 'all' || tagScope.tagIds.includes(id),
  );
  return {
    rowOf: ({ notes }) => {
      const used = tagsInText(notes);
      return rowOfTags(inScope.filter(({ tag }) => used.includes(tag)));
    },
    allRows: [...inScope.map(tag => rowOfTags([tag])), untagged],
  };
}

export function createGrouping(
  groupBy: Exclude<ReportGroupBy, 'Interval'>,
  report: NewCustomReport,
  data: ReportData,
): ReportGrouping {
  switch (groupBy) {
    case 'Category':
      return groupByCategory(report, data);
    case 'Group':
    case 'CategoryGroup':
      return groupByCategoryGroup(report, data);
    case 'Tag':
      return groupByTags(report, data);
    case 'Payee':
      return groupByField('payee', data.payees);
    case 'Account':
      return groupByField('account', data.accounts);
  }
}
