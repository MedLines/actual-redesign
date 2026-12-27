import { useTranslation } from 'react-i18next';

import { transactionsBehind } from '../../shared/transactionsBehind';
import { useOpenPath } from '../../shared/useOpenPath';

import { readSubject } from './summarySubject';
import { useSubjectNames } from './useSubjectNames';

import { type FilterConditions, type SummaryMeta, useSummary } from '@/data';
import { Facts } from '@/design-system';

/** The two halves of the number: what is added up, and what it is divided by. */
export function SummaryFacts({ meta }: { meta: SummaryMeta }) {
  const { t } = useTranslation();
  const openPath = useOpenPath();
  const { isSpent } = useSubjectNames();
  const { data: report } = useSummary(meta);
  if (!report) return null;

  const { type, start, end, dividend, divisor } = report;
  const { content } = meta;
  const shown = (amount: number, filters: Partial<FilterConditions>) => {
    const { subject } = readSubject(filters.conditions, filters.conditionsOp);
    return isSpent(subject) && amount !== 0 ? -amount : amount;
  };
  const open = (filters: Partial<FilterConditions>, isAllTime = false) =>
    openPath(
      transactionsBehind({
        filters,
        scope: 'all',
        ...(isAllTime ? {} : { start, end }),
      }),
    );
  const counts = {
    avgPerDay: t('Days'),
    avgPerMonth: t('Months'),
    avgPerYear: t('Years'),
    avgPerTransact: t('Transactions'),
  };
  const sum = {
    id: 'sum',
    label: t('Sum'),
    value: shown(dividend, meta),
    onPress: () => open(meta),
  };
  if (content?.type === 'percentage') {
    const filters = {
      conditions: content.divisorConditions,
      conditionsOp: content.divisorConditionsOp,
    };
    return (
      <Facts
        facts={[
          sum,
          {
            id: 'divisor',
            label: t('Out of'),
            value: shown(divisor, filters),
            onPress: () => open(filters, content.divisorAllTimeDateRange),
          },
        ]}
      />
    );
  }
  return (
    <Facts
      facts={
        type === 'sum' || type === 'percentage'
          ? [sum]
          : [
              sum,
              {
                id: 'divisor',
                label: counts[type],
                value: String(Number(divisor.toFixed(2))),
              },
            ]
      }
    />
  );
}
