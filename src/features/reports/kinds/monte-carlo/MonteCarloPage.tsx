import { useTranslation } from 'react-i18next';

import { ReportLayout } from '../../shared/ReportLayout';
import type { ReportPageProps } from '../../shared/reportProps';

import { MonteCarloSettings } from './MonteCarloSettings';
import { MonteCarloView } from './MonteCarloView';
import { useMonteCarloTable } from './useMonteCarloTable';

import type { MonteCarloMeta } from '@/data';

export function MonteCarloPage({
  meta,
  onChange,
  frame,
}: ReportPageProps<MonteCarloMeta>) {
  const { t } = useTranslation();
  const table = useMonteCarloTable(meta);
  return (
    <ReportLayout
      frame={frame}
      settings={<MonteCarloSettings meta={meta} onChange={onChange} />}
      explanation={t(
        'We play out many futures with good and bad years for your savings. Each tick is one in a hundred of them. Full ones still have money after {{count}} years. What you spend and put away is in the money of today.',
        {
          count: meta.years ?? 30,
          defaultValue_one:
            'We play out many futures with good and bad years for your savings. Each tick is one in a hundred of them. Full ones still have money after {{count}} year.',
        },
      )}
      table={table}
    >
      <MonteCarloView meta={meta} size="page" />
    </ReportLayout>
  );
}
