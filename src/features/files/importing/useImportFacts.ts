import { useTranslation } from 'react-i18next';

import type { ImportedBudget, LeftOut, LeftOutReason } from '@/data';
import type { Fact } from '@/design-system';

/** What came in with a budget, and what the file had that did not. */
export function useImportFacts({ counts, leftOut }: ImportedBudget) {
  const { t, i18n } = useTranslation();
  const number = new Intl.NumberFormat(i18n.language);
  const names: Record<LeftOut['what'], string> = {
    accounts: t('Accounts'),
    categoryGroups: t('Category groups'),
    categories: t('Categories'),
    payees: t('Payees'),
    transactions: t('Transactions'),
    budgetMonths: t('Budgeted months'),
    rules: t('Rules'),
    schedules: t('Schedules'),
    tags: t('Tags'),
    bankLinks: t('Bank links'),
    goals: t('Goals'),
    payeeLocations: t('Places of payees'),
    reportCards: t('Report cards'),
  };
  const reasons: Record<LeftOutReason, (count: string) => string> = {
    deleted: count => t('{{count}} deleted before', { count }),
    'account-deleted': count =>
      t('{{count}} in accounts that were deleted', { count }),
    'built-in': count => t('{{count}} that only YNAB needs', { count }),
    hidden: count => t('{{count}} hidden in YNAB', { count }),
    empty: count => t('{{count}} without categories', { count }),
    incomplete: count => t('{{count}} without an account or payee', { count }),
    'not-supported': count => t('{{count}} not possible here yet', { count }),
  };
  const cameIn: Fact[] = (
    [
      'accounts',
      'transactions',
      'categories',
      'categoryGroups',
      'budgetMonths',
      'payees',
      'schedules',
      'rules',
      'tags',
    ] as const
  )
    .filter(what => counts[what] > 0)
    .map(what => ({
      id: what,
      label: names[what],
      value: number.format(counts[what]),
    }));
  const stayedBehind: Fact[] = leftOut.map(({ what, reason, count }) => ({
    id: `${what}-${reason}`,
    label: names[what],
    value: reasons[reason](number.format(count)),
  }));
  return { cameIn, stayedBehind };
}
