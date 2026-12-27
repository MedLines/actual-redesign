import { useTranslation } from 'react-i18next';

import { ReportLayout } from '../../shared/ReportLayout';
import type { ReportPageProps } from '../../shared/reportProps';

import { SpendingByDay } from './SpendingByDay';
import { SpendingSettings } from './SpendingSettings';
import { SpendingView } from './SpendingView';
import { useSpendingNames } from './useSpendingNames';
import { useSpendingTable } from './useSpendingTable';

import {
  type SpendingMeta,
  type SpendingReport,
  useDates,
  useSpending,
} from '@/data';
import { monthOf } from '@/lib/months';
import { useAddressState } from '@/navigation';

export function SpendingPage({
  meta,
  onChange,
  frame,
}: ReportPageProps<SpendingMeta>) {
  const { t } = useTranslation();
  const { today } = useDates();
  const namesOf = useSpendingNames();
  const [splitInAddress, setSplit] = useAddressState('split');
  const split = splitInAddress === 'category' ? 'category' : 'group';
  const { data: report } = useSpending(meta);
  const table = useSpendingTable(meta, split);

  const explain = (shown: SpendingReport): string => {
    const { month, comparedWith } = namesOf(shown);
    const isNow = shown.month === monthOf(today);
    if (shown.mode === 'budget') {
      return t(
        'The bar is what you spent in {{month}}. The small line is its budget.',
        { month },
      );
    }
    if (shown.mode === 'average') {
      return isNow
        ? t(
            'The bar is what you spent in {{month}} so far. The small line is the average of the months before it, up to the same day.',
            { month },
          )
        : t(
            'The bar is what you spent in {{month}}. The small line is the average of the months before it.',
            { month },
          );
    }
    return isNow
      ? t(
          'The bar is what you spent in {{month}} so far. The small line is {{comparedWith}}, up to the same day.',
          { month, comparedWith },
        )
      : t(
          'The bar is what you spent in {{month}}. The small line is {{comparedWith}}.',
          { month, comparedWith },
        );
  };

  return (
    <ReportLayout
      frame={frame}
      filters={{ value: meta, onChange }}
      settings={
        <SpendingSettings
          meta={meta}
          report={report}
          split={split}
          onChange={onChange}
          onSplitChange={value => setSplit(value === 'category' ? value : null)}
        />
      }
      explanation={report ? explain(report) : ''}
      more={<SpendingByDay meta={meta} />}
      table={table}
    >
      <SpendingView meta={meta} size="page" split={split} />
    </ReportLayout>
  );
}
