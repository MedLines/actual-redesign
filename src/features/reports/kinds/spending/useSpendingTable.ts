import { useTranslation } from 'react-i18next';

import type { ReportTableData } from '../../shared/reportTable';

import { type SpendingSplit, useSpendingByPart } from './useSpendingByPart';
import { useSpendingNames } from './useSpendingNames';

import { type SpendingMeta, useSpending } from '@/data';
import { sum } from '@/lib/money';

export function useSpendingTable(
  meta: SpendingMeta,
  split: SpendingSplit,
): ReportTableData | undefined {
  const { t } = useTranslation();
  const namesOf = useSpendingNames();
  const { data: report } = useSpending(meta);
  const parts = useSpendingByPart(meta, report, split);
  if (!report || parts.length === 0) return undefined;

  const names = namesOf(report);
  const spent = sum(parts.map(part => part.spent));
  const comparedWith = sum(parts.map(part => part.comparedWith));
  return {
    label: t('Spending compared'),
    columns: [
      { id: 'name', label: split === 'group' ? t('Group') : t('Category') },
      { id: 'spent', label: names.month },
      { id: 'comparedWith', label: names.comparedWith },
      { id: 'change', label: t('Change') },
    ],
    rows: parts.map(part => ({
      id: part.id,
      cells: {
        name: { text: part.label },
        spent: { amount: part.spent, href: part.href },
        comparedWith: { amount: part.comparedWith, href: part.comparedHref },
        change: { amount: part.spent - part.comparedWith, sign: 'always' },
      },
    })),
    total: {
      id: 'total',
      cells: {
        name: { text: t('Total') },
        spent: { amount: spent },
        comparedWith: { amount: comparedWith },
        change: { amount: spent - comparedWith, sign: 'always' },
      },
    },
  };
}
