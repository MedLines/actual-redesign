import {
  isTransfer,
  moneyIn,
  moneyOut,
  transactionsBehind,
} from '../shared/transactionsBehind';

import type { CustomReportRow, NewCustomReport, RuleCondition } from '@/data';

type Row = Pick<CustomReportRow, 'id' | 'kind' | 'tags'>;

/** What the transactions of a row have in common, `null` when no filter says it. */
function conditionsOfRow({ id, kind, tags }: Row): RuleCondition[] | null {
  switch (kind) {
    case 'category':
      return [{ field: 'category', op: 'is', value: id }];
    case 'category-group':
      return [{ field: 'category_group', op: 'is', value: id }];
    case 'payee':
      return [{ field: 'payee', op: 'is', value: id }];
    case 'account':
      return [{ field: 'account', op: 'is', value: id }];
    case 'tags':
      return [
        {
          field: 'notes',
          op: 'hasTags',
          value: (tags ?? []).map(tag => `#${tag}`).join(' '),
        },
      ];
    case 'uncategorized':
      return [{ field: 'category', op: 'is', value: null }, isTransfer(false)];
    case 'transfers':
      return [isTransfer(true)];
    case 'off-budget':
      return [{ field: 'account', op: 'offBudget', value: null }];
    case 'untagged':
    case 'other-money':
      return null;
  }
}

const conditionsOfBalance: Partial<
  Record<NewCustomReport['balanceType'], RuleCondition[]>
> = { Payment: [moneyOut], Deposit: [moneyIn] };

type Period = { start: string; end: string };

/** The address of the transactions of a row, or of all rows without one. */
export function transactionsOfRow(
  report: NewCustomReport,
  row: Row | null,
  { start, end }: Period,
): string | undefined {
  if (report.balanceType === 'Budgeted') return undefined;
  const ofRow = row ? conditionsOfRow(row) : [];
  const isByCategory =
    row?.kind === 'category' ||
    row?.kind === 'category-group' ||
    row?.kind === 'uncategorized';
  const leavesCategoriesOut =
    !report.showHiddenCategories || !report.showUncategorized;
  if (ofRow === null || (leavesCategoriesOut && !isByCategory)) {
    return undefined;
  }
  return transactionsBehind({
    filters: report,
    scope: report.showOffBudget ? 'all' : 'on-budget',
    conditions: [...ofRow, ...(conditionsOfBalance[report.balanceType] ?? [])],
    start,
    end,
  });
}
