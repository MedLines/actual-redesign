import { useTranslation } from 'react-i18next';

import { transactionsBehind } from '../../shared/transactionsBehind';
import { useGroupLook } from '../../shared/useGroupLook';
import { useMonthName } from '../../shared/useMonthName';
import { usePeriodNames } from '../../shared/usePeriodNames';

import { accountFlowParts } from './accountFlowParts';
import { type FlowGroup, moneyFlowParts } from './moneyFlowParts';
import { useMoneyFlowNames } from './useMoneyFlowNames';

import { type MoneyFlowReport, type SankeyMeta, useReportPeriod } from '@/data';
import { useCategoryPicture } from '@/features/shared';
import { monthOf } from '@/lib/months';

/** Puts words, colours and addresses to the flow of a period. */
export function useMoneyFlowView(meta: SankeyMeta) {
  const { t } = useTranslation();
  const { data: period } = useReportPeriod(meta.timeFrame);
  const monthName = useMonthName();
  const { describe } = usePeriodNames();
  const nameOf = useMoneyFlowNames();
  const lookOf = useGroupLook();
  const pictureOf = useCategoryPicture();
  const isBudgeted = meta.mode === 'budgeted';

  const sourceLabel = ({ nodes }: MoneyFlowReport): string => {
    const values = {
      period:
        period && period.start.slice(0, 7) === period.end.slice(0, 7)
          ? monthName(monthOf(period.start))
          : describe(meta.timeFrame, 'inSentence'),
    };
    if (isBudgeted) return t('To budget, {{period}}', values);
    return nodes.some(({ kind }) => kind === 'from-savings')
      ? t('Spent, {{period}}', values)
      : t('Came in, {{period}}', values);
  };

  const areAccountsShown = !isBudgeted && meta.groupAccounts === false;
  const groupsOf = (report: MoneyFlowReport): FlowGroup[] => {
    const groups = moneyFlowParts(report, {
      nameOf,
      hueOf: id => lookOf(id).hue,
      iconOf: id => pictureOf(id).icon,
    });
    if (!areAccountsShown) return groups;
    const kept = report.nodes.find(({ kind }) => kind === 'kept');
    return [
      ...accountFlowParts(report.accounts, {
        noCategory: nameOf('uncategorized', null),
        iconOf: id => lookOf(id).icon,
      }),
      ...groups.filter(({ id }) => id === kept?.id),
    ];
  };

  /** Only what was spent has transactions behind it. */
  const hrefOf = (report: MoneyFlowReport, id: string): string | undefined => {
    const conditions = groupsOf(report)
      .flatMap(group => [group, ...(group.parts ?? [])])
      .find(part => part.id === id)?.conditions;
    if (!conditions || !period || isBudgeted) return undefined;
    return transactionsBehind({
      filters: meta,
      conditions,
      start: period.start,
      end: period.end,
    });
  };

  return { areAccountsShown, sourceLabel, hrefOf, groupsOf };
}
