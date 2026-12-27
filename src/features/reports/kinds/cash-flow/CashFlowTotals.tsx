import { useTranslation } from 'react-i18next';

import { useOpenPath } from '../../shared/useOpenPath';

import { cashFlowPart } from './cashFlowPart';

import type { CashFlowReport, FilterConditions } from '@/data';
import { Facts } from '@/design-system';

type CashFlowTotalsProps = {
  report: CashFlowReport;
  filters: Partial<FilterConditions>;
};

/** What the colours mean, with what each adds up to. A press opens its transactions. */
export function CashFlowTotals({ report, filters }: CashFlowTotalsProps) {
  const { t } = useTranslation();
  const openPath = useOpenPath();
  const parts = [
    { id: 'income', label: t('Income'), hue: 'leaf' },
    { id: 'expenses', label: t('Expenses'), hue: 'amber' },
    { id: 'transfers', label: t('Transfers'), hue: 'plum' },
  ] as const;
  const start = report.points[0]?.interval;
  const end = report.points.at(-1)?.interval;
  return (
    <Facts
      layout="columns"
      facts={parts.map(part => ({
        ...part,
        value: report[part.id],
        onPress:
          report[part.id] === 0
            ? undefined
            : () =>
                openPath(cashFlowPart({ filters, part: part.id, start, end })),
      }))}
    />
  );
}
