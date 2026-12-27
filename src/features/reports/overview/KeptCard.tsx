import { useTranslation } from 'react-i18next';

import { formatPercent } from '../shared/percent';
import { useMonthName } from '../shared/useMonthName';
import { useRangeName } from '../shared/usePeriodNames';

import type { OverviewFigures } from './overviewOf';

import { useDates } from '@/data';
import { AmountSummary, Card, Facts, Stack, useIsPhone } from '@/design-system';
import { monthOf } from '@/lib/months';

type KeptCardProps = {
  figures: OverviewFigures;
  start: string;
  end: string;
  isFiltered: boolean;
};

/** How much of the income is left over, and what it is made of. */
export function KeptCard({ figures, start, end, isFiltered }: KeptCardProps) {
  const { t } = useTranslation();
  const { today } = useDates();
  const isPhone = useIsPhone();
  const monthName = useMonthName();
  const rangeName = useRangeName();
  const { income, spent, monthCount } = figures;
  const kept = income - spent;
  // Filters mostly leave the income out, and then nothing was kept.
  const isOnlySpent = isFiltered && income === 0;

  const period = () => {
    if (start === end) return t('in {{month}}', { month: monthName(end) });
    return end === monthOf(today)
      ? t('since {{month}}', { month: monthName(start) })
      : t('from {{range}}', { range: rangeName(start, end) });
  };
  const values = {
    share: formatPercent(Math.max(0, kept / Math.max(1, income)), 0),
    period: period(),
  };
  const detail = () => {
    if (income > 0) return t('{{share}} of what came in {{period}}', values);
    if (spent !== 0) return t('Nothing came in {{period}}', values);
    return isFiltered
      ? t('Nothing matches the filters')
      : t('No transactions in this period');
  };
  const aMonth = (amount: number) => Math.round(amount / monthCount);
  const isSeveral = monthCount > 1;

  const facts = isOnlySpent
    ? [{ id: 'month', label: t('A month'), value: aMonth(spent) }]
    : [
        { id: 'in', label: t('Came in'), value: income },
        { id: 'spent', label: t('Spent'), value: spent },
        ...(isSeveral
          ? [{ id: 'kept', label: t('Kept a month'), value: aMonth(kept) }]
          : []),
      ];
  return (
    <Card>
      <Stack gap={12}>
        {isOnlySpent ? (
          <AmountSummary
            title={t('Spent')}
            value={spent}
            detail={t('With the filters, {{period}}', values)}
          />
        ) : (
          <AmountSummary
            title={
              kept < 0
                ? t('Spent more than came in')
                : t('Kept from your income')
            }
            value={kept}
            tone="negative"
            detail={detail()}
          />
        )}
        {(!isOnlySpent || isSeveral) && (
          <Facts
            facts={facts}
            layout={isPhone ? 'rows' : 'columns'}
            fraction="hide"
          />
        )}
      </Stack>
    </Card>
  );
}
