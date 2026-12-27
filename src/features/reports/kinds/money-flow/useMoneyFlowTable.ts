import { useTranslation } from 'react-i18next';

import { formatPercent } from '../../shared/percent';
import type { ReportTableData } from '../../shared/reportTable';

import { useMoneyFlowView } from './useMoneyFlowView';

import { type SankeyMeta, useMoneyFlow } from '@/data';

export function useMoneyFlowTable(
  meta: SankeyMeta,
): ReportTableData | undefined {
  const { t } = useTranslation();
  const { data: report } = useMoneyFlow(meta);
  const { areAccountsShown, groupsOf, hrefOf } = useMoneyFlowView(meta);
  if (!report) return undefined;
  return {
    label: t('Where the money went'),
    columns: [
      {
        id: 'part',
        label: areAccountsShown ? t('Group') : t('Category'),
      },
      {
        id: 'whole',
        label: areAccountsShown ? t('Account') : t('Group'),
        isWideOnly: !areAccountsShown,
        isText: true,
      },
      {
        id: 'amount',
        label: meta.mode === 'budgeted' ? t('Budgeted') : t('Spent'),
      },
      { id: 'share', label: t('Share') },
    ],
    rows: groupsOf(report).flatMap(group =>
      (group.parts ?? [group]).map(part => ({
        id: part.id,
        cells: {
          part: { text: part.label },
          whole: { text: group.parts ? group.label : '' },
          amount: { amount: part.value, href: hrefOf(report, part.id) },
          share: { text: formatPercent(part.value / report.total) },
        },
      })),
    ),
  };
}
